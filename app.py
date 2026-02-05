
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from passlib.context import CryptContext
import joblib
import json

from database.db import get_db, create_tables

app = FastAPI(title="Toxic Shield AI")

# --- CORS (React + Extension) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Labels for multi-label classification ---
LABELS = [
    "toxic",
    "severe_toxic",
    "obscene",
    "threat",
    "insult",
    "identity_hate"
]

# --- Password hashing ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    return pwd_context.verify(password, hashed)


# --- Load ML artifacts ---
try:
    model = joblib.load("model/toxicity_model.pkl")
    vectorizer = joblib.load("model/vectorizer.pkl")
except Exception as e:
    raise RuntimeError(f"Failed to load model/vectorizer: {e}")


# --- Schemas ---
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    age: int
    blur_threshold: float = 0.5
    rewrite_threshold: float = 0.9


class LoginRequest(BaseModel):
    email: str
    password: str


class UpdateSettingsRequest(BaseModel):
    blur_threshold: float
    rewrite_threshold: float


class CommentRequest(BaseModel):
    user_id: int
    text: str


# --- Startup: Ensure DB tables exist ---
@app.on_event("startup")
def on_startup():
    create_tables()


@app.get("/")
def root():
    return {"message": "Toxic Shield AI API is running. Go to /docs"}


# ---------------------------
# AUTH
# ---------------------------
@app.post("/auth/register")
def register(req: RegisterRequest):
    if req.rewrite_threshold < req.blur_threshold:
        raise HTTPException(status_code=400, detail="rewrite_threshold must be >= blur_threshold")

    if not (0 <= req.blur_threshold <= 1 and 0 <= req.rewrite_threshold <= 1):
        raise HTTPException(status_code=400, detail="Thresholds must be between 0 and 1")

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM users WHERE email=?", (req.email,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(req.password)

    cursor.execute("""
        INSERT INTO users (name, email, password, age)
        VALUES (?, ?, ?, ?)
    """, (req.name, req.email, hashed, req.age))

    user_id = cursor.lastrowid

    cursor.execute("""
        INSERT INTO user_settings (user_id, blur_threshold, rewrite_threshold)
        VALUES (?, ?, ?)
    """, (user_id, req.blur_threshold, req.rewrite_threshold))

    conn.commit()
    conn.close()

    return {"message": "Account created successfully", "user_id": user_id}


@app.post("/auth/login")
def login(req: LoginRequest):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT id, password FROM users WHERE email=?", (req.email,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(req.password, row["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {"message": "Login successful", "user_id": row["id"]}


# ---------------------------
# USER SETTINGS
# ---------------------------
@app.get("/user/settings/{user_id}")
def get_user_settings(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT blur_threshold, rewrite_threshold
        FROM user_settings
        WHERE user_id=?
    """, (user_id,))

    row = cursor.fetchone()
    conn.close()

    if not row:
        raise HTTPException(status_code=404, detail="Settings not found")

    return {
        "blur_threshold": float(row["blur_threshold"]),
        "rewrite_threshold": float(row["rewrite_threshold"])
    }


@app.put("/user/settings/{user_id}")
def update_user_settings(user_id: int, req: UpdateSettingsRequest):
    if req.rewrite_threshold < req.blur_threshold:
        raise HTTPException(status_code=400, detail="rewrite_threshold must be >= blur_threshold")

    if not (0 <= req.blur_threshold <= 1 and 0 <= req.rewrite_threshold <= 1):
        raise HTTPException(status_code=400, detail="Thresholds must be between 0 and 1")

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE user_settings
        SET blur_threshold=?, rewrite_threshold=?, updated_at=CURRENT_TIMESTAMP
        WHERE user_id=?
    """, (req.blur_threshold, req.rewrite_threshold, user_id))

    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Settings not found")

    conn.commit()
    conn.close()

    return {"message": "Settings updated"}


# ---------------------------
# PREDICT (USER-BASED)
# ---------------------------
@app.post("/predict")
def predict(request: CommentRequest):
    user_id = request.user_id
    text = request.text.strip()

    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    conn = get_db()
    cursor = conn.cursor()

    # Fetch user thresholds
    cursor.execute("""
        SELECT blur_threshold, rewrite_threshold
        FROM user_settings
        WHERE user_id=?
    """, (user_id,))
    settings = cursor.fetchone()

    if not settings:
        conn.close()
        raise HTTPException(status_code=404, detail="User settings not found")

    blur_th = float(settings["blur_threshold"])
    rewrite_th = float(settings["rewrite_threshold"])

    # Model inference
    try:
        X = vectorizer.transform([text])
        probs = model.predict_proba(X)[0]
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=f"Prediction failed: {e}")

    scores = dict(zip(LABELS, probs))
    active_labels = [k for k, v in scores.items() if float(v) > 0.5]
    toxicity_score = float(max(probs))

    # Decide action based on user thresholds
    action = "allow"
    rewritten_text = None  # later you can fill when you implement rewriting

    if toxicity_score >= rewrite_th:
        action = "rewrite"
    elif toxicity_score >= blur_th:
        action = "blur"

    # Store in DB
    cursor.execute("""
        INSERT INTO comment_logs (user_id, text, toxicity_score, labels, action, rewritten_text)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        text,
        toxicity_score,
        json.dumps(active_labels),
        action,
        rewritten_text
    ))

    conn.commit()
    conn.close()

    return {
        "toxicity_score": round(toxicity_score, 2),
        "action": action,
        "all_scores": {k: round(float(v), 4) for k, v in scores.items()},
        "labels": active_labels
    }


# ---------------------------
# LOGS (USER-BASED)
# ---------------------------
@app.get("/logs/{user_id}")
def get_logs(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT text, toxicity_score, labels, action, created_at, rewritten_text
        FROM comment_logs
        WHERE user_id=?
        ORDER BY created_at DESC
        LIMIT 200
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [
        {
            "text": r["text"],
            "toxicity_score": round(float(r["toxicity_score"]), 2),
            "labels": json.loads(r["labels"]) if r["labels"] else [],
            "action": r["action"],
            "rewritten_text": r["rewritten_text"],
            "created_at": r["created_at"],
        }
        for r in rows
    ]


# ---------------------------
# STATS (USER-BASED)
# ---------------------------
@app.get("/stats/summary/{user_id}")
def summary(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM comment_logs WHERE user_id=?", (user_id,))
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM comment_logs WHERE user_id=? AND action='blur'", (user_id,))
    blurred = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM comment_logs WHERE user_id=? AND action='rewrite'", (user_id,))
    rewritten = cursor.fetchone()[0]

    conn.close()

    return {
        "total_comments": total,
        "blurred_comments": blurred,
        "rewritten_comments": rewritten,
        "allowed_comments": total - blurred - rewritten
    }


@app.get("/stats/categories/{user_id}")
def category_stats(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT labels
        FROM comment_logs
        WHERE user_id=?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    category_count = {}
    for r in rows:
        try:
            labels = json.loads(r["labels"]) if r["labels"] else []
        except Exception:
            labels = []
        for label in labels:
            category_count[label] = category_count.get(label, 0) + 1

    return category_count


@app.get("/stats/timeline/{user_id}")
def timeline(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT DATE(created_at) as d,
               SUM(CASE WHEN action='blur' THEN 1 ELSE 0 END) as blurred_count,
               SUM(CASE WHEN action='rewrite' THEN 1 ELSE 0 END) as rewritten_count
        FROM comment_logs
        WHERE user_id=?
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at)
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return [
        {"date": r[0], "blurred": r[1], "rewritten": r[2]}
        for r in rows
    ]

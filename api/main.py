from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI(title="Toxic Shield AI")

# Load trained model and vectorizer
model = joblib.load("../model/toxicity_model.pkl")
vectorizer = joblib.load("../model/vectorizer.pkl")

labels = [
    "toxic",
    "severe_toxic",
    "obscene",
    "threat",
    "insult",
    "identity_hate"
]

class TextInput(BaseModel):
    text: str

@app.post("/predict")
def predict_toxicity(data: TextInput):
    text = data.text

    X = vectorizer.transform([text])
    probs = model.predict_proba(X)[0]

    scores = dict(zip(labels, probs))

    max_label = max(scores, key=scores.get)
    toxicity_score = round(scores[max_label] * 100, 2)

    return {
        "category": max_label,
        "toxicity_score": toxicity_score,
        "all_scores": scores
    }

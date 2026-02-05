import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.multiclass import OneVsRestClassifier
import joblib

from preprocess import clean_text

# Load dataset
df = pd.read_csv("../data/toxic_comments.csv")

# Clean text
df["comment_text"] = df["comment_text"].astype(str).apply(clean_text)

# Features and labels
X = df["comment_text"]

labels = [
    "toxic",
    "severe_toxic",
    "obscene",
    "threat",
    "insult",
    "identity_hate"
]

y = df[labels]

# Vectorization
vectorizer = TfidfVectorizer(
    max_features=20000,
    ngram_range=(1, 2)
)

X_vec = vectorizer.fit_transform(X)

# Model
model = OneVsRestClassifier(
    LogisticRegression(
        max_iter=1000,
        n_jobs=-1
    )
)

model.fit(X_vec, y)

# Save model and vectorizer
joblib.dump(model, "../model/toxicity_model.pkl")
joblib.dump(vectorizer, "../model/vectorizer.pkl")

print("Model and vectorizer saved successfully")

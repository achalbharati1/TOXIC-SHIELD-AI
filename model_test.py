from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

MODEL = "unitary/toxic-bert"

tokenizer = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForSequenceClassification.from_pretrained(MODEL)

labels = ["toxic", "severe_toxic", "obscene", "threat", "insult", "identity_hate"]

def predict(text):
    inputs = tokenizer(text, return_tensors="pt", truncation=True, padding=True)
    with torch.no_grad():
        output = model(**inputs)

    probs = torch.sigmoid(output.logits)[0].tolist()
    scores = dict(zip(labels, probs))

    category = max(scores, key=scores.get)
    score = round(scores[category] * 100, 2)

    return category, score, scores

print(predict("You are an idiot and useless"))

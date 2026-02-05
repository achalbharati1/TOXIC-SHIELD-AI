import re

def clean_text(text):
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)   # remove URLs
    text = re.sub(r"[^a-zA-Z\s]", "", text)      # remove special chars
    text = re.sub(r"\s+", " ", text).strip()     # extra spaces
    return text

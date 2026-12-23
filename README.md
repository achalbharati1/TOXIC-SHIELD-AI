# 🛡️ ToxicShield AI
### A Real-Time Toxic Comment Detection and Rewriting Platform Using AI & Machine Learning

ToxicShield AI is an AI-powered platform designed to detect, analyze, and mitigate toxic content in online conversations. It uses Natural Language Processing (NLP) and Machine Learning to identify harmful comments, classify different types of toxicity, and help users transform toxic language into more respectful communication.

The platform provides real-time toxicity detection, automatic comment blurring, AI-powered comment rewriting, and an interactive analytics dashboard.

---

## 🚀 Key Features

- **Real-Time Toxicity Detection:** Analyzes text and identifies potentially harmful comments.
- **Multi-Label Classification:** Detects multiple categories of toxicity.
- **Toxicity Scoring:** Provides category-wise confidence scores.
- **Automatic Comment Blurring:** Blurs potentially harmful content based on configurable thresholds.
- **AI-Powered Comment Rewriting:** Helps rewrite toxic comments into more respectful language.
- **User Authentication:** Supports individual user accounts.
- **Personalized Settings:** Allows users to configure toxicity detection and blurring thresholds.
- **Analytics Dashboard:** Displays toxicity statistics and detection history.
- **Chrome Extension:** Designed to detect and manage toxic comments directly on supported web pages.

## 🧠 Toxicity Categories

The machine learning model identifies the following six categories:

| Category | Description |
|---|---|
| Toxic | Generally harmful or abusive language |
| Severe Toxic | Extremely harmful or aggressive language |
| Obscene | Obscene or inappropriate language |
| Threat | Threatening or intimidating language |
| Insult | Insulting or offensive language |
| Identity Hate | Hate directed toward identity groups |

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | SQLite |
| Machine Learning | Scikit-learn |
| NLP | TF-IDF Vectorization |
| Classification | One-vs-Rest Logistic Regression |
| Data Visualization | Recharts |
| Browser Extension | Chrome Extension Manifest V3 |

## ⚙️ Machine Learning Approach

ToxicShield AI uses a Natural Language Processing and Machine Learning pipeline to classify text into multiple toxicity categories.

**Model Architecture:**

1. Text Preprocessing – Prepares input text for analysis.
2. TF-IDF Vectorization – Converts text into numerical feature representations.
3. Feature Extraction – Uses unigrams and bigrams to capture meaningful text patterns.
4. Multi-Label Classification – Uses One-vs-Rest Logistic Regression.
5. Prediction – Generates category-wise toxicity scores.

**Model Configuration:**

```python
TfidfVectorizer(
    max_features=20000,
    ngram_range=(1, 2)
)

OneVsRestClassifier(
    LogisticRegression()
)
```

The trained model and vectorizer are stored as serialized files:

```text
toxicity_model.pkl
vectorizer.pkl
```

## 🏗️ Project Architecture

```text
ToxicShield-AI/
│
├── backend/
│   ├── app.py
│   ├── toxic_shield.db
│   ├── toxicity_model.pkl
│   ├── vectorizer.pkl
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── extension/
│   ├── manifest.json
│   ├── content.js
│   ├── background.js
│   └── popup.html
│
└── README.md
```

*Note: Adjust the folder structure above to match the actual repository.*

## 💻 Getting Started

### Prerequisites

Make sure you have installed:

- Python 3.10 or later
- Node.js and npm
- Git
- Google Chrome (for the browser extension)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ToxicShield-AI.git

cd ToxicShield-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

### 4. Chrome Extension Setup

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable Developer Mode.
4. Click **Load unpacked**.
5. Select the project's extension directory.
6. Ensure the backend server is running.

The extension can then be tested on supported web pages.

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/predict` | POST | Analyzes text and returns toxicity predictions |
| `/stats` | GET | Retrieves dashboard statistics |
| `/logs` | GET | Retrieves prediction history |
| `/auth` | POST | Handles authentication |
| `/settings` | GET/POST | Manages user settings |

*Refer to the FastAPI Swagger documentation for the exact request and response schemas.*

## 📊 Dashboard

The interactive dashboard provides:

- Total comments analyzed.
- Toxic and non-toxic comment statistics.
- Category-wise toxicity distribution.
- Recent detection activity.
- Historical toxicity trends.

## 🔮 Future Enhancements

- Integration with advanced Transformer-based NLP models.
- Support for multiple languages.
- Improved contextual toxicity detection.
- Enhanced browser compatibility.
- Real-time moderation for additional social media platforms.
- Advanced AI-powered rewriting and sentiment preservation.
- Continuous model evaluation and improvement.

## 🎯 Project Objective

The primary objective of ToxicShield AI is to encourage safer and healthier online communication by identifying harmful language and helping users communicate more respectfully.

Rather than simply detecting toxic content, the platform aims to provide practical tools that support responsible digital interactions.

## 👨‍💻 Development Team

**Project Team:**

- Omkar Sayaji Dabade
- Achal Omprakash Bharti
- Jay Anil Lokhande
- Prajwal Bharat Butte

**Project Guide:** Prof. Dr. Vijay A. Kotkar

## 📄 License

This project was developed for academic purposes. Licensing and reuse permissions can be specified here.

---

⭐ If you find this project interesting, consider giving the repository a star!

**ToxicShield AI – Making Online Conversations Safer, One Comment at a Time.**

# SpamGuard — Spam Email Detection & Management System

A full-stack web application for detecting and managing spam emails using Machine Learning.

**Assignment Submission — 21.06.2026**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│  React Frontend (Vite, port 5173)                        │
│  • Auth pages (Login / Register)                         │
│  • Dashboard with stats + donut chart                    │
│  • Email CRUD with search/filter                         │
│  • ML prediction banner + confidence bar                 │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API (JSON + JWT)
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Flask Backend (Python, port 5000)                       │
│  • JWT authentication                                    │
│  • Email CRUD + auto-classification                      │
│  • ML service (loads trained model)                      │
└──────────┬───────────────────────┬──────────────────────┘
           │                       │
           ▼                       ▼
    SQLite Database         scikit-learn Model
    (SQLAlchemy ORM)        (TF-IDF + Naive Bayes)
```

---

## ⚡ Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Train the ML Model

```bash
cd backend
pip install -r requirements.txt
python ml_model/train.py
```

This downloads the SMS Spam Collection dataset (~5,574 samples) and trains the model. Expected accuracy: **~98.7%**.

### 2. Start the Backend

```bash
cd backend
python run.py
```

Backend runs at **http://localhost:5000**

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

### 4. Open the App

Navigate to **http://localhost:5173**, register an account, and start classifying emails!

---

## 🤖 Machine Learning

### Dataset
**SMS Spam Collection** (UCI ML Repository)
- 5,574 labeled messages
- 747 spam (13.4%), 4,825 ham (86.6%)
- Source: https://archive.ics.uci.edu/dataset/228/sms+spam+collection

### Pipeline
1. **Preprocessing** — lowercase, remove URLs → `url`, digits → `num`, punctuation removed
2. **TF-IDF Vectorizer** — 5,000 features, unigrams + bigrams, English stop words removed
3. **Multinomial Naive Bayes** — α=0.1, trained on combined subject + body text

### Performance
| Metric | Score |
|--------|-------|
| Accuracy | **98.74%** |
| Precision | 97.87% |
| Recall | 92.62% |
| F1 Score | 95.17% |

### Training Notebook
See `notebooks/spam_model_training.ipynb` for a full walkthrough with visualizations.

---

## 🔌 API Documentation

**Base URL:** `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login, returns JWT | ❌ |
| GET | `/auth/me` | Get current user | ✅ |

**POST /auth/register**
```json
{ "username": "john", "email": "john@example.com", "password": "pass123" }
```
Response: `201 { "token": "...", "user": {...} }`

**POST /auth/login**
```json
{ "email": "john@example.com", "password": "pass123" }
```
Response: `200 { "token": "...", "user": {...} }`

---

### Emails (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/emails` | List all emails |
| POST | `/emails` | Create + classify email |
| GET | `/emails/:id` | Get email detail |
| PUT | `/emails/:id` | Update + re-classify |
| DELETE | `/emails/:id` | Delete email |
| GET | `/emails/stats` | Dashboard stats |

**GET /emails** — Query params:
- `search` — filter by subject (case-insensitive)
- `filter` — `all` | `spam` | `not_spam`

**POST /emails**
```json
{ "subject": "Win a prize!", "sender": "noreply@promo.com", "body": "Click here to claim your FREE reward!" }
```
Response:
```json
{
  "email": { "id": 1, "is_spam": true, "confidence": 0.9998, ... },
  "prediction": { "is_spam": true, "confidence": 0.9998, "label": "Spam" }
}
```

---

## 🗄️ Database Schema

### users
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK, auto |
| username | VARCHAR(80) | Unique |
| email | VARCHAR(120) | Unique |
| password_hash | VARCHAR(256) | bcrypt |
| created_at | DATETIME | |

### emails
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK, auto |
| user_id | INTEGER | FK → users |
| subject | VARCHAR(255) | |
| sender | VARCHAR(120) | |
| body | TEXT | |
| is_spam | BOOLEAN | ML prediction |
| confidence | FLOAT | 0.0 – 1.0 |
| created_at | DATETIME | |
| updated_at | DATETIME | |

---

## 🧰 Technology Choices

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend | React 18 + Vite | Fast HMR, component model, specified by requirement |
| Backend | Flask 3 | Minimal, flexible; excellent Python ML library integration |
| Auth | Flask-JWT-Extended | Stateless JWT; secure, industry-standard |
| Database | SQLite + SQLAlchemy | Zero-config, portable, perfect for single-server deployment |
| ML | scikit-learn (NB + TF-IDF) | Proven for text classification; fast training and inference |
| Styling | Vanilla CSS | Full control over design system; no Tailwind dependency |

---

## 📂 Project Structure

```
spam-detection/
├── backend/
│   ├── app/
│   │   ├── __init__.py       # Flask app factory
│   │   ├── config.py         # Configuration
│   │   ├── models/           # SQLAlchemy models
│   │   ├── routes/           # API blueprints
│   │   ├── services/         # Business logic + ML service
│   │   └── schemas/          # Validation schemas
│   ├── ml_model/
│   │   ├── train.py          # Training script
│   │   ├── spam_model.pkl    # Trained model (generated)
│   │   └── vectorizer.pkl    # TF-IDF vectorizer (generated)
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   └── src/
│       ├── api/              # Axios client + API methods
│       ├── components/       # Reusable UI components
│       ├── context/          # Auth context (JWT state)
│       ├── pages/            # Route-level page components
│       ├── styles/           # Global CSS design system
│       └── utils/            # Form validators
├── notebooks/
│   └── spam_model_training.ipynb
└── README.md
```

---

## 🔮 Areas for Future Improvement

1. **Model Improvements** — Try SVM, BERT fine-tuning, or ensemble methods for higher recall on spam
2. **Real Email Integration** — IMAP/SMTP integration to scan actual email inboxes
3. **Active Learning** — Allow users to correct predictions and retrain the model incrementally
4. **Rate Limiting** — Add Flask-Limiter for API rate limiting
5. **PostgreSQL Migration** — Switch from SQLite for multi-user production deployments
6. **Email Threading** — Group related emails into conversation threads
7. **Bulk Operations** — Select and classify/delete multiple emails at once
8. **Dark/Light Mode Toggle** — User-selectable theme preference

---

## 📋 Assignment Deliverables Checklist

- [x] Complete source code
- [x] README with setup instructions
- [x] ML training script (`backend/ml_model/train.py`)
- [x] Training notebook (`notebooks/spam_model_training.ipynb`)
- [x] API documentation (this README)
- [x] Architecture explanation

---

*Built for the Spam Email Detection assignment — June 2026*

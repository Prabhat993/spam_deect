"""
Spam Email Detection - Model Training Script
============================================
Dataset: SMS Spam Collection (UCI ML Repository)
Algorithm: TF-IDF + Multinomial Naive Bayes
Expected Accuracy: ~98%

Usage:
    python train.py

Output:
    spam_model.pkl    - Trained classifier
    vectorizer.pkl    - Fitted TF-IDF vectorizer
"""

import os
import re
import sys
import urllib.request
import zipfile
import pandas as pd
import numpy as np
import joblib

# Fix Windows console encoding
if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
)

# -- Paths --------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(SCRIPT_DIR, "spam_model.pkl")
VECTORIZER_PATH = os.path.join(SCRIPT_DIR, "vectorizer.pkl")
DATA_PATH = os.path.join(SCRIPT_DIR, "spam.csv")

# -- Dataset Download ---------------------------------------------------------
DATASET_URL = "https://archive.ics.uci.edu/ml/machine-learning-databases/00228/smsspamcollection.zip"

FALLBACK_SAMPLES = [
    # Spam examples
    ("spam", "WINNER!! You have been selected as a lucky winner. Call now to claim your prize 1000 pounds!"),
    ("spam", "FREE entry to our competition. Text WIN to 80085 to claim your 500 pound prize. TCs apply."),
    ("spam", "Congratulations! You've won a $1000 Walmart gift card. Click here to claim now."),
    ("spam", "URGENT: Your account has been compromised. Verify your details immediately or lose access."),
    ("spam", "Get rich quick! Make $5000 per week working from home. No experience needed. Apply now!"),
    ("spam", "You are selected for a FREE iPhone 15! Limited offer. Click the link to claim now."),
    ("spam", "Earn easy money online. Join our affiliate program and make $10000 monthly. Sign up free!"),
    ("spam", "Hot singles in your area want to meet you tonight. Click to view profiles. 100% free."),
    ("spam", "Your loan has been approved! Claim your $50000 loan instantly. No credit check required."),
    ("spam", "Nigerian Prince needs your help transferring $10 million. You keep 30%. Reply immediately."),
    ("spam", "ALERT: Suspicious activity detected on your PayPal. Verify now to avoid account suspension."),
    ("spam", "Buy cheap medication online. No prescription needed. 80% discount. Limited time offer."),
    ("spam", "You have a pending package delivery. Click here to reschedule: bit.ly/track-pkg"),
    ("spam", "IRS notice: You owe back taxes. Call immediately to avoid arrest. 1-800-XXX-XXXX"),
    ("spam", "Lose 30 lbs in 30 days! Our miracle weight loss pill is scientifically proven. Buy now!"),
    ("spam", "Casino bonus: 500 free spins! Deposit now and double your money. 18+. TCs apply."),
    ("spam", "Your computer is infected with virus! Call tech support now: 1-855-XXX-XXXX"),
    ("spam", "Exclusive VIP offer just for you! Click to unlock secret deals. Limited availability."),
    ("spam", "Make money from home today! Proven system earns $500 daily. 100% guaranteed results."),
    ("spam", "Congratulations! Amazon selected you as today's winner. Claim your $500 Amazon voucher."),
    ("spam", "You have won a FREE vacation to Bahamas! Claim now before offer expires. Call us today."),
    ("spam", "SPECIAL OFFER: Buy one get two free! Limited time only. Click here to shop now."),
    ("spam", "Your subscription expires soon. Renew now for 50% off. Don't miss this deal!"),
    ("spam", "Hot investment opportunity! Bitcoin is going to the moon. Invest now and get rich fast."),
    ("spam", "FREE trial offer! Sign up today and get 30 days free. No credit card required."),
    # Ham examples
    ("ham", "Hey, are you coming to the meeting tomorrow at 10am?"),
    ("ham", "Can you pick up some milk on your way home? Thanks!"),
    ("ham", "The project deadline has been extended to next Friday."),
    ("ham", "I'll be 10 minutes late to our lunch. Sorry about that!"),
    ("ham", "Did you get a chance to review the report I sent yesterday?"),
    ("ham", "Happy birthday! Hope you have a wonderful day!"),
    ("ham", "The weather is really nice today. We should go for a walk later."),
    ("ham", "I'm done with my part of the assignment. Shall we meet to combine our work?"),
    ("ham", "Just wanted to check if you received my previous message about the conference."),
    ("ham", "Thank you for the help yesterday. I really appreciated it."),
    ("ham", "Can we reschedule our call to 3pm? Something came up at work."),
    ("ham", "The restaurant we went to last week was amazing. Let's go again sometime."),
    ("ham", "Reminder: quarterly review meeting is on Thursday at 2pm in room 204."),
    ("ham", "I'll send you the documents by end of day. Let me know if you need anything else."),
    ("ham", "Good morning! Looking forward to our team lunch today."),
    ("ham", "Please review the attached proposal and let me know your thoughts."),
    ("ham", "The system maintenance is scheduled for this weekend. Please save your work."),
    ("ham", "I've booked the conference room for our presentation on Monday."),
    ("ham", "Can you share the login credentials for the test environment?"),
    ("ham", "The feedback from the client was very positive. Great job everyone!"),
    ("ham", "My mom asked about the family gathering next month. Are you free?"),
    ("ham", "The bus was delayed again. I'll be at the office by 9:30 am."),
    ("ham", "Here's the link to the document we discussed: drive.google.com/file/xyz"),
    ("ham", "Looking forward to seeing you at the conference next week!"),
    ("ham", "Can you help me debug this code? I'm getting a null pointer exception."),
]


def download_dataset():
    """Download SMS Spam Collection dataset."""
    print("[*] Downloading SMS Spam Collection dataset...")
    try:
        zip_path = os.path.join(SCRIPT_DIR, "smsspam.zip")
        urllib.request.urlretrieve(DATASET_URL, zip_path)
        with zipfile.ZipFile(zip_path, "r") as z:
            z.extractall(SCRIPT_DIR)
        os.remove(zip_path)
        raw_path = os.path.join(SCRIPT_DIR, "SMSSpamCollection")
        df = pd.read_csv(raw_path, sep="\t", header=None, names=["label", "text"], encoding="latin-1")
        df.to_csv(DATA_PATH, index=False)
        os.remove(raw_path)
        print(f"[OK] Dataset saved to {DATA_PATH}")
        return df
    except Exception as e:
        print(f"[WARN] Download failed ({e}). Using built-in samples instead.")
        return None


def load_dataset():
    """Load dataset from CSV or use built-in samples."""
    if os.path.exists(DATA_PATH):
        print(f"[*] Loading dataset from {DATA_PATH}")
        df = pd.read_csv(DATA_PATH, encoding="latin-1")
        if "v1" in df.columns:
            df = df.rename(columns={"v1": "label", "v2": "text"})
        df = df[["label", "text"]].dropna()
        return df

    df = download_dataset()
    if df is not None:
        return df

    print("[*] Using built-in training samples...")
    data = [(label, text) for label, text in FALLBACK_SAMPLES]
    return pd.DataFrame(data, columns=["label", "text"])


def preprocess_text(text: str) -> str:
    """Basic text cleaning."""
    text = str(text).lower()
    text = re.sub(r"http\S+|www\S+", " url ", text)
    text = re.sub(r"\d+", " num ", text)
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def train():
    print("\n=== Spam Detection Model Training ===")
    print("=" * 45)

    df = load_dataset()
    df["text"] = df["text"].apply(preprocess_text)
    df["label_num"] = (df["label"] == "spam").astype(int)

    total = len(df)
    spam_cnt = int(df["label_num"].sum())
    ham_cnt = total - spam_cnt
    print(f"\n[*] Dataset Stats:")
    print(f"    Total samples : {total}")
    print(f"    Spam          : {spam_cnt} ({spam_cnt/total*100:.1f}%)")
    print(f"    Ham (not spam): {ham_cnt} ({ham_cnt/total*100:.1f}%)")

    X = df["text"].values
    y = df["label_num"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"\n[*] Training on {len(X_train)} samples, testing on {len(X_test)} samples...")

    vectorizer = TfidfVectorizer(
        max_features=5000,
        ngram_range=(1, 2),
        stop_words="english",
        min_df=1,
    )
    model = MultinomialNB(alpha=0.1)

    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    model.fit(X_train_vec, y_train)
    y_pred = model.predict(X_test_vec)

    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, zero_division=0)
    recall = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)

    print(f"\n[*] Model Performance:")
    print(f"    Accuracy  : {accuracy*100:.2f}%")
    print(f"    Precision : {precision*100:.2f}%")
    print(f"    Recall    : {recall*100:.2f}%")
    print(f"    F1 Score  : {f1*100:.2f}%")
    print(f"\n{classification_report(y_test, y_pred, target_names=['Ham', 'Spam'])}")

    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)

    print(f"[OK] Model saved     : {MODEL_PATH}")
    print(f"[OK] Vectorizer saved: {VECTORIZER_PATH}")

    print("\n[*] Sanity Check:")
    test_cases = [
        "WINNER! You have been selected! Claim your prize now! Call 0800-FREE",
        "Hey, can we meet tomorrow at 3pm for the project review?",
        "FREE CASH NOW! Click to claim your $1000 reward immediately!!!",
        "Don't forget mom's birthday dinner on Sunday.",
    ]
    for text in test_cases:
        vec = vectorizer.transform([preprocess_text(text)])
        pred = model.predict(vec)[0]
        prob = model.predict_proba(vec)[0]
        label = "[SPAM]" if pred == 1 else "[HAM] "
        confidence = max(prob) * 100
        print(f"    {label} ({confidence:.1f}%) | {text[:65]}")

    print("\n[OK] Training complete!")


if __name__ == "__main__":
    train()

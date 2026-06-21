import os
from datetime import timedelta


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "spam-detect-secret-key-change-in-prod")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", "sqlite:///spam_detection.db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-secret-spam-key")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    ML_MODEL_PATH = os.path.join(
        os.path.dirname(os.path.dirname(__file__)), "ml_model", "spam_model.pkl"
    )
    VECTORIZER_PATH = os.path.join(
        os.path.dirname(os.path.dirname(__file__)), "ml_model", "vectorizer.pkl"
    )

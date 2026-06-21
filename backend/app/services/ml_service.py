import os
import joblib
import numpy as np


class MLService:
    """Loads the trained spam classifier and exposes a predict method."""

    _instance = None
    _model = None
    _vectorizer = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        self._load_model()

    def _load_model(self):
        from flask import current_app

        model_path = current_app.config["ML_MODEL_PATH"]
        vectorizer_path = current_app.config["VECTORIZER_PATH"]

        if os.path.exists(model_path) and os.path.exists(vectorizer_path):
            self._model = joblib.load(model_path)
            self._vectorizer = joblib.load(vectorizer_path)
        else:
            self._model = None
            self._vectorizer = None

    def predict(self, text: str) -> dict:
        """Classify text as spam or not spam.

        Returns:
            dict with keys: is_spam (bool), confidence (float), label (str)
        """
        if self._model is None or self._vectorizer is None:
            return {"is_spam": False, "confidence": 0.5, "label": "Model not loaded"}

        features = self._vectorizer.transform([text])
        prediction = self._model.predict(features)[0]
        probabilities = self._model.predict_proba(features)[0]

        is_spam = bool(prediction == 1)
        # confidence = probability of the predicted class
        confidence = float(np.max(probabilities))

        return {
            "is_spam": is_spam,
            "confidence": confidence,
            "label": "Spam" if is_spam else "Not Spam",
        }

    def predict_from_email(self, subject: str, body: str) -> dict:
        """Combine subject + body for richer classification."""
        combined_text = f"{subject} {body}"
        return self.predict(combined_text)


def get_ml_service() -> MLService:
    return MLService.get_instance()

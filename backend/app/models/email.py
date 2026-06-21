from datetime import datetime, timezone
from app import db


class Email(db.Model):
    __tablename__ = "emails"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    subject = db.Column(db.String(255), nullable=False)
    sender = db.Column(db.String(120), nullable=False)
    body = db.Column(db.Text, nullable=False)
    is_spam = db.Column(db.Boolean, default=False, nullable=False)
    confidence = db.Column(db.Float, default=0.0, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "user_id": self.user_id,
            "subject": self.subject,
            "sender": self.sender,
            "body": self.body,
            "is_spam": self.is_spam,
            "confidence": round(self.confidence, 4),
            "label": "Spam" if self.is_spam else "Not Spam",
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

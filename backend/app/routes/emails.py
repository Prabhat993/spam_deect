from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timezone
from app import db
from app.models.email import Email
from app.services.ml_service import get_ml_service

emails_bp = Blueprint("emails", __name__)


def _get_current_user_id() -> int:
    return int(get_jwt_identity())


@emails_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_stats():
    user_id = _get_current_user_id()
    total = Email.query.filter_by(user_id=user_id).count()
    spam_count = Email.query.filter_by(user_id=user_id, is_spam=True).count()
    not_spam_count = total - spam_count
    spam_pct = round((spam_count / total * 100), 1) if total > 0 else 0.0

    return jsonify({
        "total": total,
        "spam": spam_count,
        "not_spam": not_spam_count,
        "spam_percentage": spam_pct,
    }), 200


@emails_bp.route("", methods=["GET"])
@jwt_required()
def list_emails():
    user_id = _get_current_user_id()
    search = request.args.get("search", "").strip()
    filter_by = request.args.get("filter", "all").strip().lower()

    query = Email.query.filter_by(user_id=user_id)

    if search:
        query = query.filter(Email.subject.ilike(f"%{search}%"))

    if filter_by == "spam":
        query = query.filter_by(is_spam=True)
    elif filter_by == "not_spam":
        query = query.filter_by(is_spam=False)

    emails = query.order_by(Email.created_at.desc()).all()
    return jsonify({"emails": [e.to_dict() for e in emails], "count": len(emails)}), 200


@emails_bp.route("", methods=["POST"])
@jwt_required()
def create_email():
    user_id = _get_current_user_id()
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    subject = data.get("subject", "").strip()
    sender = data.get("sender", "").strip()
    body = data.get("body", "").strip()

    if not subject or not sender or not body:
        return jsonify({"error": "subject, sender, and body are required"}), 400

    ml = get_ml_service()
    prediction = ml.predict_from_email(subject, body)

    email = Email(
        user_id=user_id,
        subject=subject,
        sender=sender,
        body=body,
        is_spam=prediction["is_spam"],
        confidence=prediction["confidence"],
    )
    db.session.add(email)
    db.session.commit()

    return jsonify({
        "message": "Email created and classified",
        "email": email.to_dict(),
        "prediction": prediction,
    }), 201


@emails_bp.route("/<int:email_id>", methods=["GET"])
@jwt_required()
def get_email(email_id: int):
    user_id = _get_current_user_id()
    email = Email.query.filter_by(id=email_id, user_id=user_id).first()
    if not email:
        return jsonify({"error": "Email not found"}), 404
    return jsonify({"email": email.to_dict()}), 200


@emails_bp.route("/<int:email_id>", methods=["PUT"])
@jwt_required()
def update_email(email_id: int):
    user_id = _get_current_user_id()
    email = Email.query.filter_by(id=email_id, user_id=user_id).first()
    if not email:
        return jsonify({"error": "Email not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    subject = data.get("subject", email.subject).strip()
    sender = data.get("sender", email.sender).strip()
    body = data.get("body", email.body).strip()

    if not subject or not sender or not body:
        return jsonify({"error": "subject, sender, and body cannot be empty"}), 400

    ml = get_ml_service()
    prediction = ml.predict_from_email(subject, body)

    email.subject = subject
    email.sender = sender
    email.body = body
    email.is_spam = prediction["is_spam"]
    email.confidence = prediction["confidence"]
    email.updated_at = datetime.now(timezone.utc)

    db.session.commit()

    return jsonify({
        "message": "Email updated and re-classified",
        "email": email.to_dict(),
        "prediction": prediction,
    }), 200


@emails_bp.route("/<int:email_id>", methods=["DELETE"])
@jwt_required()
def delete_email(email_id: int):
    user_id = _get_current_user_id()
    email = Email.query.filter_by(id=email_id, user_id=user_id).first()
    if not email:
        return jsonify({"error": "Email not found"}), 404

    db.session.delete(email)
    db.session.commit()
    return jsonify({"message": "Email deleted successfully"}), 200

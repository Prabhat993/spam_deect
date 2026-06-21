import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { emailsAPI } from '../api/client';
import SpamBadge from '../components/SpamBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import toast from 'react-hot-toast';

export default function EmailDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    emailsAPI.get(id)
      .then((res) => setEmail(res.data.email))
      .catch(() => { toast.error('Email not found'); navigate('/emails'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!confirm('Delete this email permanently?')) return;
    setDeleting(true);
    try {
      await emailsAPI.delete(id);
      toast.success('Email deleted');
      navigate('/emails');
    } catch {
      toast.error('Failed to delete');
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="loading-screen"><div className="spinner spinner-lg" /></div>;
  }
  if (!email) return null;

  const confidence = Math.round((email.confidence || 0) * 100);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(-1)}
          id="back-btn"
        >
          ← Back
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ fontSize: '1.5rem' }}>{email.subject}</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            to={`/emails/${email.id}/edit`}
            className="btn btn-ghost btn-sm"
            id="edit-email-btn"
          >
            Edit
          </Link>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleDelete}
            disabled={deleting}
            id="delete-email-btn"
          >
            {deleting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Delete'}
          </button>
        </div>
      </div>

      {/* ML Prediction Banner */}
      <div className={`prediction-banner ${email.is_spam ? 'spam' : 'ham'}`}>
        <div className="prediction-icon">{email.is_spam ? '⚠️' : '✅'}</div>
        <div style={{ flex: 1 }}>
          <div className="prediction-label">{email.is_spam ? 'Spam Detected' : 'Not Spam'}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            ML Confidence: {confidence}% — Classified by TF-IDF + Naive Bayes model
          </div>
        </div>
        <SpamBadge isSpam={email.is_spam} />
      </div>

      {/* Confidence Meter */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Prediction Confidence
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: email.is_spam ? 'var(--amber-400)' : 'var(--emerald-400)' }}>
            {confidence}%
          </span>
        </div>
        <ConfidenceBar confidence={email.confidence} isSpam={email.is_spam} />
      </div>

      {/* Email Metadata */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="email-meta">
          <span className="email-meta-key">From</span>
          <span className="email-meta-value">{email.sender}</span>
          <span className="email-meta-key">Subject</span>
          <span className="email-meta-value">{email.subject}</span>
          <span className="email-meta-key">Created</span>
          <span className="email-meta-value">
            {new Date(email.created_at).toLocaleString('en-US', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </span>
          {email.updated_at && email.updated_at !== email.created_at && (
            <>
              <span className="email-meta-key">Updated</span>
              <span className="email-meta-value">
                {new Date(email.updated_at).toLocaleString('en-US', {
                  year: 'numeric', month: 'short', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Email Body */}
      <div className="email-body-card">
        <div className="email-body-label">Message Body</div>
        <div className="email-body-text">{email.body}</div>
      </div>
    </div>
  );
}

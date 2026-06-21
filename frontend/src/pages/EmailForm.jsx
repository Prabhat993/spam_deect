import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { emailsAPI } from '../api/client';
import { validate, validators } from '../utils/validators';
import SpamBadge from '../components/SpamBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import toast from 'react-hot-toast';

const RULES = {
  subject: [validators.required, validators.maxLength(255)],
  sender: [validators.sender],
  body: [validators.required],
};

const SPAM_EXAMPLES = [
  { label: 'Spam Example', subject: 'You have WON $1,000,000!', sender: 'winner@prizes-unlimited.net', body: 'CONGRATULATIONS! You have been selected as the lucky winner of our monthly sweepstakes! CLAIM your $1,000,000 prize NOW by clicking the link below. This offer expires in 24 hours! FREE money waiting for you!' },
  { label: 'Ham Example', subject: 'Team meeting at 3pm tomorrow', sender: 'manager@company.com', body: 'Hi team, just a reminder that we have our weekly sync tomorrow at 3pm in room 4B. Please come prepared with your weekly updates. See you then!' },
];

export default function EmailForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ subject: '', sender: '', body: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [prediction, setPrediction] = useState(null);
  const [classifying, setClassifying] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    emailsAPI.get(id)
      .then((res) => {
        const { subject, sender, body } = res.data.email;
        setForm({ subject, sender, body });
        setPrediction({ is_spam: res.data.email.is_spam, confidence: res.data.email.confidence });
      })
      .catch(() => { toast.error('Email not found'); navigate('/emails'); })
      .finally(() => setFetching(false));
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: null }));
    setPrediction(null); // reset preview on change
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(RULES, form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setClassifying(true);

    try {
      let res;
      if (isEdit) {
        res = await emailsAPI.update(id, form);
        toast.success('Email updated and re-classified!');
      } else {
        res = await emailsAPI.create(form);
        toast.success('Email created and classified!');
      }
      setPrediction(res.data.prediction);
      setClassifying(false);

      // Brief pause to show result, then navigate
      setTimeout(() => navigate(`/emails/${res.data.email.id}`), 1200);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save email';
      toast.error(msg);
      setLoading(false);
      setClassifying(false);
    }
  };

  const loadExample = (ex) => {
    setForm({ subject: ex.subject, sender: ex.sender, body: ex.body });
    setPrediction(null);
    setErrors({});
  };

  if (fetching) {
    return <div className="loading-screen"><div className="spinner spinner-lg" /></div>;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '720px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} id="form-back-btn">
          ← Back
        </button>
        <h1 className="page-title" style={{ fontSize: '1.5rem' }}>
          {isEdit ? 'Edit Email' : 'New Email'}
        </h1>
      </div>

      {/* Quick load examples */}
      {!isEdit && (
        <div className="card" style={{ marginBottom: '24px', padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Try an example:
            </span>
            {SPAM_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                id={`load-example-${i}-btn`}
                className="btn btn-ghost btn-sm"
                onClick={() => loadExample(ex)}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="email-subject">Subject</label>
            <input
              id="email-subject"
              name="subject"
              type="text"
              className={`form-input${errors.subject ? ' error' : ''}`}
              placeholder="Enter email subject..."
              value={form.subject}
              onChange={handleChange}
              autoFocus={!isEdit}
            />
            {errors.subject && <span className="form-error">⚠ {errors.subject}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-sender">Sender Email</label>
            <input
              id="email-sender"
              name="sender"
              type="email"
              className={`form-input${errors.sender ? ' error' : ''}`}
              placeholder="sender@example.com"
              value={form.sender}
              onChange={handleChange}
            />
            {errors.sender && <span className="form-error">⚠ {errors.sender}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email-body">Message Body</label>
            <textarea
              id="email-body"
              name="body"
              className={`form-textarea${errors.body ? ' error' : ''}`}
              placeholder="Enter the email message content..."
              value={form.body}
              onChange={handleChange}
              style={{ minHeight: '180px' }}
            />
            {errors.body && <span className="form-error">⚠ {errors.body}</span>}
            <span className="form-hint">The ML model analyzes subject + body combined for higher accuracy</span>
          </div>
        </div>

        {/* ML Prediction Result */}
        {(classifying || prediction) && (
          <div className="card" style={{ marginBottom: '16px', animation: 'fadeIn 0.3s ease' }}>
            {classifying ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                <div className="spinner" />
                <span>Analyzing email with ML model...</span>
              </div>
            ) : prediction ? (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  ML Classification Result
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                  <SpamBadge isSpam={prediction.is_spam} />
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {prediction.is_spam
                      ? 'This email has been flagged as spam'
                      : 'This email appears to be legitimate'}
                  </span>
                </div>
                <ConfidenceBar confidence={prediction.confidence} isSpam={prediction.is_spam} />
              </div>
            ) : null}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            id="submit-email-btn"
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading
              ? <><span className="spinner" /> {isEdit ? 'Updating...' : 'Classifying...'}</>
              : isEdit ? 'Update & Re-classify' : 'Create & Classify'
            }
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-lg"
            onClick={() => navigate(-1)}
            id="cancel-form-btn"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

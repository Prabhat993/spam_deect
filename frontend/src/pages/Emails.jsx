import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { emailsAPI } from '../api/client';
import SpamBadge from '../components/SpamBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import toast from 'react-hot-toast';

const FILTERS = ['all', 'not_spam', 'spam'];
const FILTER_LABELS = { all: 'All', not_spam: 'Not Spam', spam: 'Spam' };

export default function Emails() {
  const navigate = useNavigate();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);

  const fetchEmails = useCallback(() => {
    setLoading(true);
    emailsAPI.list({ search, filter })
      .then((res) => setEmails(res.data.emails))
      .catch(() => toast.error('Failed to load emails'))
      .finally(() => setLoading(false));
  }, [search, filter]);

  useEffect(() => {
    const id = setTimeout(fetchEmails, search ? 300 : 0);
    return () => clearTimeout(id);
  }, [fetchEmails, search]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this email?')) return;
    setDeleting(id);
    try {
      await emailsAPI.delete(id);
      setEmails((prev) => prev.filter((em) => em.id !== id));
      toast.success('Email deleted');
    } catch {
      toast.error('Failed to delete email');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Emails</h1>
          <p className="page-subtitle">Manage and classify all your emails</p>
        </div>
        <Link to="/emails/new" className="btn btn-primary" id="create-email-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Email
        </Link>
      </div>

      {/* Search + Filter Bar */}
      <div className="email-actions-bar">
        <div className="search-input-wrapper">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            id="email-search-input"
            type="text"
            className="form-input search-input"
            placeholder="Search by subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {FILTERS.map((f) => (
            <button
              key={f}
              id={`filter-${f}-tab`}
              className={`filter-tab${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Email Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : emails.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p className="empty-title">
              {search ? `No results for "${search}"` : 'No emails yet'}
            </p>
            <p className="empty-desc">
              {search ? 'Try a different search term' : 'Create your first email to get started'}
            </p>
            {!search && (
              <Link to="/emails/new" className="btn btn-primary btn-sm" style={{ marginTop: '16px' }}>
                Create Email
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Sender</th>
                  <th>Status</th>
                  <th>Confidence</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {emails.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => navigate(`/emails/${email.id}`)}
                    style={{ cursor: 'pointer' }}
                    id={`email-row-${email.id}`}
                  >
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {email.subject}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{email.sender}</td>
                    <td><SpamBadge isSpam={email.is_spam} /></td>
                    <td style={{ minWidth: '140px' }}>
                      <ConfidenceBar confidence={email.confidence} isSpam={email.is_spam} />
                    </td>
                    <td className="email-date">
                      {new Date(email.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          id={`edit-email-${email.id}-btn`}
                          onClick={() => navigate(`/emails/${email.id}/edit`)}
                          title="Edit"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          id={`delete-email-${email.id}-btn`}
                          onClick={(e) => handleDelete(e, email.id)}
                          disabled={deleting === email.id}
                          title="Delete"
                        >
                          {deleting === email.id
                            ? <span className="spinner" style={{ width: 12, height: 12 }} />
                            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6l-1 14H6L5 6"/>
                                <path d="M10 11v6"/><path d="M14 11v6"/>
                                <path d="M9 6V4h6v2"/>
                              </svg>
                          }
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && emails.length > 0 && (
        <div style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
          Showing {emails.length} email{emails.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}

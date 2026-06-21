import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { emailsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import SpamBadge from '../components/SpamBadge';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentEmails, setRecentEmails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([emailsAPI.stats(), emailsAPI.list({ filter: 'all' })])
      .then(([statsRes, emailsRes]) => {
        setStats(statsRes.data);
        setRecentEmails(emailsRes.data.emails.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner spinner-lg" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const chartData = {
    labels: ['Not Spam', 'Spam'],
    datasets: [{
      data: [stats?.not_spam || 0, stats?.spam || 0],
      backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(245, 158, 11, 0.8)'],
      borderColor: ['rgba(16, 185, 129, 0.3)', 'rgba(245, 158, 11, 0.3)'],
      borderWidth: 2,
      hoverOffset: 6,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#8a9bb5',
          padding: 20,
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: '#1a2438',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f4ff',
        bodyColor: '#8a9bb5',
      },
    },
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, <strong>{user?.username}</strong>. Here's your email intelligence overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          label="Total Emails"
          value={stats?.total || 0}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          }
          iconClass="stat-icon-indigo"
          sub="All processed emails"
          delay={0}
        />
        <StatCard
          label="Spam Detected"
          value={stats?.spam || 0}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          }
          iconClass="stat-icon-amber"
          sub="Flagged as spam"
          delay={60}
        />
        <StatCard
          label="Not Spam"
          value={stats?.not_spam || 0}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          }
          iconClass="stat-icon-emerald"
          sub="Legitimate emails"
          delay={120}
        />
        <StatCard
          label="Spam Rate"
          value={`${stats?.spam_percentage || 0}%`}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          }
          iconClass="stat-icon-red"
          sub="Of total processed"
          delay={180}
        />
      </div>

      <div className="dashboard-grid">
        {/* Recent Emails */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Emails</h2>
            <Link to="/emails" className="btn btn-ghost btn-sm" id="view-all-emails-link">
              View All →
            </Link>
          </div>

          {recentEmails.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-icon">📭</div>
              <p className="empty-title">No emails yet</p>
              <p className="empty-desc">Create your first email to see the ML classifier in action</p>
              <Link to="/emails/new" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>
                Add Email
              </Link>
            </div>
          ) : (
            <div>
              {recentEmails.map((email) => (
                <div
                  key={email.id}
                  className="email-row"
                  onClick={() => navigate(`/emails/${email.id}`)}
                  style={{ cursor: 'pointer', gridTemplateColumns: '1fr auto auto' }}
                >
                  <div>
                    <div className="email-subject">{email.subject}</div>
                    <div className="email-sender">{email.sender}</div>
                  </div>
                  <SpamBadge isSpam={email.is_spam} />
                  <span className="email-date">
                    {new Date(email.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Donut Chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Spam Distribution</h2>
          {stats?.total === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-icon">📊</div>
              <p className="empty-title">No data yet</p>
            </div>
          ) : (
            <div style={{ position: 'relative', height: '260px' }}>
              <Doughnut data={chartData} options={chartOptions} />
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -60%)',
                textAlign: 'center', pointerEvents: 'none',
              }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Space Grotesk' }}>
                  {stats?.total}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Total
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

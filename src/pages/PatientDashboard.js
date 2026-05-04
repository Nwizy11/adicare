import React, { useState, useEffect } from 'react';
import { useAuth, API } from '../context/AuthContext';

const statusColors = {
  Active: { bg: '#eafaf1', color: '#27ae60', icon: '💚' },
  Discharged: { bg: '#f5f5f5', color: '#7f8c8d', icon: '🏠' },
  Critical: { bg: '#fdecea', color: '#c0392b', icon: '🔴' },
  'Under Observation': { bg: '#fef3e6', color: '#e67e22', icon: '👁️' },
  Recovered: { bg: '#e8f4f0', color: '#1a4a3a', icon: '✅' },
};

const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchRecord(); }, []);

  const fetchRecord = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/patients/${user.id}`);
      setRecord(res.data);
    } catch (err) {
      setError('Failed to load your record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-2)' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 16px', borderTopColor: 'var(--primary)' }}/>
        <p style={{ color: 'var(--text-3)' }}>Loading your records...</p>
      </div>
    </div>
  );

  const statusStyle = record ? (statusColors[record.currentStatus] || statusColors.Active) : statusColors.Active;

  return (
    <div style={styles.page}>
      {/* Top navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLeft}>
          <div style={styles.navLogo}>
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="14" fill="#c8a96e"/>
              <path d="M16 7v18M7 16h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={styles.navBrand}>AdiCare</span>
          <span style={styles.navSub}>Patient Portal</span>
        </div>
        <div style={styles.navRight}>
          <span style={{ fontSize: 14, color: 'var(--text-2)' }}>Welcome, {record?.name || user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign Out</button>
        </div>
      </nav>

      {/* Content */}
      <div style={styles.content}>
        {error && <div className="alert alert-error">{error}</div>}

        {record && (
          <>
            {/* Hero card */}
            <div style={styles.heroCard}>
              <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={styles.photo}>
                  {record.passportPhoto
                    ? <img src={record.passportPhoto} alt={record.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                    : <span style={{ fontSize: 48, color: 'white' }}>👤</span>
                  }
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'white' }}>{record.name}</h1>
                    <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500 }}>
                      {statusStyle.icon} {record.currentStatus}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                    <div style={styles.heroStat}>
                      <div style={styles.heroStatLabel}>Phone</div>
                      <div style={styles.heroStatValue}>{record.phone}</div>
                    </div>
                    <div style={styles.heroStat}>
                      <div style={styles.heroStatLabel}>Date of Entry</div>
                      <div style={styles.heroStatValue}>{fmt(record.dateOfEntry)}</div>
                    </div>
                    <div style={styles.heroStat}>
                      <div style={styles.heroStatLabel}>Duration</div>
                      <div style={styles.heroStatValue}>
                        {record.daysInCare < 30
                          ? `${record.daysInCare} days`
                          : `${record.monthsInCare} month${record.monthsInCare !== 1 ? 's' : ''}`}
                      </div>
                    </div>
                  </div>
                </div>
                <div style={styles.daysBubble}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 700, color: 'var(--accent)' }}>{record.daysInCare}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Days in Care</div>
                </div>
              </div>
            </div>

            {/* Financial cards */}
            <div style={styles.grid2}>
              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8, fontWeight: 500 }}>💰 WALLET BALANCE</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, color: 'var(--success)' }}>
                  ₦{(record.walletBalance || 0).toLocaleString()}
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>Your current wallet funds</p>

                {record.walletTransactions?.length > 0 && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                      Recent Transactions
                    </div>
                    {record.walletTransactions.slice(-3).reverse().map((t, i) => (
                      <MiniTransaction key={i} t={t}/>
                    ))}
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 8, fontWeight: 500 }}>🧾 FEE BALANCE</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, color: record.feeBalance > 0 ? 'var(--danger)' : 'var(--success)' }}>
                  ₦{(record.feeBalance || 0).toLocaleString()}
                </div>
                {record.feeBalance > 0 ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--danger-light)', color: 'var(--danger)', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, marginTop: 4 }}>
                    ⚠️ Outstanding balance due
                  </div>
                ) : (
                  <p style={{ fontSize: 13, color: 'var(--success)', marginTop: 4 }}>✅ No outstanding balance</p>
                )}

                {record.feeTransactions?.length > 0 && (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                      Payment History
                    </div>
                    {record.feeTransactions.slice(-3).reverse().map((t, i) => (
                      <MiniTransaction key={i} t={t}/>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Medical & Notes */}
            <div style={styles.grid2}>
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)', marginBottom: 12 }}>📋 Medical Report</h3>
                <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                  {record.medicalReport || <span style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>No medical report on file yet</span>}
                </p>
              </div>

              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)', marginBottom: 12 }}>📝 Additional Notes</h3>
                <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                  {record.others || <span style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>No additional notes on file</span>}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MiniTransaction({ t }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
      <div>
        <div style={{ color: 'var(--text-2)' }}>{t.note || 'Transaction'}</div>
        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{new Date(t.date).toLocaleDateString()}</div>
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <span style={{ fontWeight: 600, color: 'var(--primary)' }}>₦{t.amount?.toLocaleString()}</span>
        {t.receipt && <a href={t.receipt} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--primary-light)' }}>📎</a>}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: 'var(--surface-2)' },
  nav: {
    background: 'var(--primary)', padding: '0 32px', height: 60,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    position: 'sticky', top: 0, zIndex: 100
  },
  navLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  navLogo: { width: 34, height: 34, background: 'rgba(200,169,110,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(200,169,110,0.3)' },
  navBrand: { fontFamily: 'var(--font-display)', fontSize: 18, color: 'white', fontWeight: 700 },
  navSub: { fontSize: 12, color: 'rgba(255,255,255,0.4)', paddingLeft: 8, borderLeft: '1px solid rgba(255,255,255,0.2)', marginLeft: 4 },
  navRight: { display: 'flex', alignItems: 'center', gap: 16 },
  content: { maxWidth: 1000, margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 20 },
  heroCard: {
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
    borderRadius: 16, padding: 28,
    boxShadow: '0 8px 32px rgba(26,74,58,0.2)'
  },
  photo: {
    width: 90, height: 90, borderRadius: 16, overflow: 'hidden',
    background: 'rgba(255,255,255,0.15)', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '2px solid rgba(255,255,255,0.2)'
  },
  heroStat: { marginRight: 0 },
  heroStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  heroStatValue: { fontSize: 14, color: 'white', fontWeight: 500, marginTop: 2 },
  daysBubble: { textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: 12, padding: '12px 20px', flexShrink: 0 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
};

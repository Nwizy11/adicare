import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('admin');
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginAdmin, loginPatient } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (activeTab === 'admin') {
        await loginAdmin(form.username, form.password);
        navigate('/admin');
      } else {
        await loginPatient(form.username, form.password);
        navigate('/patient');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background decoration */}
      <div style={styles.bgDecor}/>
      <div style={styles.bgDecor2}/>

      <div style={styles.container}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="#c8a96e"/>
              <path d="M16 7v18M7 16h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1 style={styles.logoName}>AdiCare</h1>
            <p style={styles.logoTagline}>Patient Management Portal</p>
          </div>
        </div>

        {/* Card */}
        <div style={styles.card}>
          {/* Tabs */}
          <div style={styles.tabs}>
            {['admin', 'patient'].map(tab => (
              <button
                key={tab}
                style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
                onClick={() => { setActiveTab(tab); setError(''); setForm({ username: '', password: '' }); }}
              >
                {tab === 'admin' ? '⚕️ Admin' : '🏥 Patient'}
              </button>
            ))}
          </div>

          <div style={styles.cardBody}>
            <h2 style={styles.heading}>
              {activeTab === 'admin' ? 'Admin Sign In' : 'Patient Sign In'}
            </h2>
            <p style={styles.subtext}>
              {activeTab === 'admin'
                ? 'Access your administrative dashboard'
                : 'View your health records and progress'}
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder={activeTab === 'admin' ? 'Enter admin username' : 'Enter your username'}
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {activeTab === 'admin' && (
              <p style={styles.hint}>Default: username <b>admin</b> / password <b>admin123</b></p>
            )}
          </div>
        </div>

        <p style={styles.footer}>© 2024 AdiCare • Secure Patient Portal</p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a4a3a 0%, #0d2e22 50%, #1a3a2a 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 20, position: 'relative', overflow: 'hidden'
  },
  bgDecor: {
    position: 'absolute', top: '-100px', right: '-100px',
    width: 400, height: 400, borderRadius: '50%',
    background: 'rgba(200,169,110,0.07)', pointerEvents: 'none'
  },
  bgDecor2: {
    position: 'absolute', bottom: '-80px', left: '-80px',
    width: 300, height: 300, borderRadius: '50%',
    background: 'rgba(200,169,110,0.05)', pointerEvents: 'none'
  },
  container: { width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32, justifyContent: 'center' },
  logoIcon: {
    width: 56, height: 56, background: 'rgba(200,169,110,0.15)',
    borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(200,169,110,0.3)'
  },
  logoName: { fontFamily: 'var(--font-display)', fontSize: 28, color: 'white', fontWeight: 700 },
  logoTagline: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  card: {
    background: 'white', borderRadius: 16,
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)', overflow: 'hidden'
  },
  tabs: { display: 'flex', borderBottom: '1px solid var(--border)' },
  tab: {
    flex: 1, padding: '16px 20px', background: 'var(--surface-3)',
    border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)',
    fontSize: 14, fontWeight: 500, color: 'var(--text-2)', transition: 'all 0.2s'
  },
  tabActive: { background: 'white', color: 'var(--primary)' },
  cardBody: { padding: 32 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--primary)', marginBottom: 6 },
  subtext: { fontSize: 14, color: 'var(--text-3)', marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  hint: { textAlign: 'center', fontSize: 12, color: 'var(--text-3)', marginTop: 16 },
  footer: { textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 24 }
};

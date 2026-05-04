import React, { useState, useEffect } from 'react';
import { useAuth, API } from '../context/AuthContext';
import PatientList from '../components/PatientList';
import PatientForm from '../components/PatientForm';
import PatientDetail from '../components/PatientDetail';

// ─── Mobile hook ────────────────────────────────────────────────────────────
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < breakpoint);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [breakpoint]);
  return isMobile;
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editPatient, setEditPatient] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => { fetchStats(); }, []);

  // Close sidebar when switching to desktop
  useEffect(() => { if (!isMobile) setSidebarOpen(false); }, [isMobile]);

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/dashboard');
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const handleUpgrade = async () => {
    if (window.confirm('Upgrade to Paid Plan? (In production, this would process payment)')) {
      try {
        await API.post('/admin/upgrade');
        fetchStats();
        alert('✅ Plan upgraded to Paid successfully!');
      } catch (err) { alert('Upgrade failed'); }
    }
  };

  const handleDowngrade = async () => {
    if (window.confirm('Downgrade to Free Plan?')) {
      try {
        await API.post('/admin/downgrade');
        fetchStats();
        alert('Downgraded to Free plan');
      } catch (err) { alert('Downgrade failed'); }
    }
  };

  const navigate = (viewId) => {
    setView(viewId);
    setSelectedPatient(null);
    setSidebarOpen(false);
  };

  return (
    <div style={styles.shell}>
      {/* ── Mobile overlay ───────────────────────────────────────────── */}
      {isMobile && sidebarOpen && (
        <div style={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ──────────────────────────────────────────────────── */}
      <aside style={{
        ...styles.sidebar,
        ...(isMobile ? {
          position: 'fixed',
          left: sidebarOpen ? 0 : -280,
          top: 0,
          zIndex: 200,
          transition: 'left 0.28s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: sidebarOpen ? '4px 0 24px rgba(0,0,0,0.25)' : 'none',
        } : {}),
      }}>
        <div style={styles.sidebarTop}>
          <div style={styles.sidebarLogo}>
            <div style={styles.logoIcon}>
              <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="#c8a96e"/>
                <path d="M16 7v18M7 16h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div style={styles.sidebarLogoName}>AdiCare</div>
              <div style={styles.sidebarRole}>Admin Portal</div>
            </div>
          </div>

          <nav style={styles.nav}>
            {[
              { id: 'dashboard', icon: '📊', label: 'Dashboard' },
              { id: 'patients',  icon: '👥', label: 'Patients'  },
            ].map(item => (
              <button
                key={item.id}
                style={{ ...styles.navItem, ...(view === item.id ? styles.navItemActive : {}) }}
                onClick={() => navigate(item.id)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div style={styles.sidebarBottom}>
          {stats && (
            <div style={styles.planBadge}>
              <div style={styles.planLabel}>Current Plan</div>
              <div style={styles.planName}>{stats.plan === 'paid' ? '⭐ Paid' : '🆓 Free'}</div>
              <div style={styles.planUsage}>
                {stats.totalPatients} / {stats.limit} patients
              </div>
              {stats.plan === 'free' ? (
                <button
                  className="btn btn-accent btn-sm"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                  onClick={handleUpgrade}
                >
                  Upgrade to Paid
                </button>
              ) : (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: 11 }}
                  onClick={handleDowngrade}
                >
                  Downgrade (Test)
                </button>
              )}
            </div>
          )}

          <div style={styles.userInfo}>
            <div style={styles.userAvatar}>{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div style={styles.userName}>{user?.username}</div>
              <div style={styles.userRole}>Administrator</div>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            onClick={logout}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Right column (topbar + main) ─────────────────────────────── */}
      <div style={{ ...styles.rightCol, ...(isMobile ? {} : {}) }}>

        {/* ── Mobile topbar ─────────────────────────────────────────── */}
        {isMobile && (
          <header style={styles.topbar}>
            <button style={styles.hamburger} onClick={() => setSidebarOpen(o => !o)} aria-label="Open menu">
              <span style={styles.hamburgerLine} />
              <span style={styles.hamburgerLine} />
              <span style={styles.hamburgerLine} />
            </button>
            <div style={styles.topbarLogo}>
              <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2z" fill="#c8a96e"/>
                <path d="M16 7v18M7 16h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
              <span style={styles.topbarLogoText}>AdiCare</span>
            </div>
            <div style={styles.topbarAvatar}>{user?.username?.[0]?.toUpperCase()}</div>
          </header>
        )}

        {/* ── Main content ──────────────────────────────────────────── */}
        <main style={styles.main}>
          {view === 'dashboard' && stats && (
            <DashboardHome
              stats={stats}
              isMobile={isMobile}
              onViewPatients={() => navigate('patients')}
              onAddPatient={() => setShowAddForm(true)}
            />
          )}

          {view === 'patients' && !selectedPatient && (
            <PatientList
              onSelect={p => { setSelectedPatient(p); setView('detail'); }}
              onAdd={() => setShowAddForm(true)}
              onEdit={p => setEditPatient(p)}
              onRefresh={fetchStats}
            />
          )}

          {view === 'detail' && selectedPatient && (
            <PatientDetail
              patient={selectedPatient}
              onBack={() => { setSelectedPatient(null); setView('patients'); }}
              onEdit={() => setEditPatient(selectedPatient)}
              onRefresh={async () => {
                try {
                  const res = await API.get(`/patients/${selectedPatient._id}`);
                  setSelectedPatient(res.data);
                } catch(e) {}
              }}
            />
          )}

          {showAddForm && (
            <PatientForm
              onClose={() => setShowAddForm(false)}
              onSuccess={() => { setShowAddForm(false); fetchStats(); }}
            />
          )}

          {editPatient && (
            <PatientForm
              patient={editPatient}
              onClose={() => setEditPatient(null)}
              onSuccess={async () => {
                setEditPatient(null);
                fetchStats();
                if (selectedPatient && selectedPatient._id === editPatient._id) {
                  const res = await API.get(`/patients/${editPatient._id}`);
                  setSelectedPatient(res.data);
                }
              }}
            />
          )}
        </main>

        {/* ── Mobile bottom nav ─────────────────────────────────────── */}
        {isMobile && (
          <nav style={styles.bottomNav}>
            {[
              { id: 'dashboard', icon: '📊', label: 'Dashboard' },
              { id: 'patients',  icon: '👥', label: 'Patients'  },
            ].map(item => (
              <button
                key={item.id}
                style={{ ...styles.bottomNavItem, ...(view === item.id ? styles.bottomNavItemActive : {}) }}
                onClick={() => navigate(item.id)}
              >
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                <span style={{ fontSize: 11, marginTop: 2 }}>{item.label}</span>
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

// ─── Dashboard Home ───────────────────────────────────────────────────────────
function DashboardHome({ stats, isMobile, onViewPatients, onAddPatient }) {
  return (
    <div style={{ padding: isMobile ? '20px 16px 100px' : '32px' }}>
      <div style={{ marginBottom: isMobile ? 20 : 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: isMobile ? 22 : 28, color: 'var(--primary)' }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--text-3)', marginTop: 4, fontSize: isMobile ? 13 : 14 }}>
          Overview of your rehabilitation center
        </p>
      </div>

      <div style={{ ...gridStyles.statGrid, gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        <StatCard icon="👥" label="Total Patients" value={stats.totalPatients} color="var(--primary)" sub={`Limit: ${stats.limit}`} isMobile={isMobile} />
        <StatCard icon="💚" label="Active"          value={stats.activePatients}    color="var(--success)"  isMobile={isMobile} />
        <StatCard icon="🏠" label="Discharged"      value={stats.dischargedPatients} color="var(--text-2)"  isMobile={isMobile} />
        <StatCard icon={stats.plan === 'paid' ? '⭐' : '🆓'} label="Plan" value={stats.plan === 'paid' ? 'Paid' : 'Free'} color="var(--accent)" isMobile={isMobile} />
      </div>

      {!stats.canAddMore && (
        <div className="alert alert-warning" style={{ marginTop: 16, fontSize: isMobile ? 13 : 14 }}>
          ⚠️ You've reached the free tier limit of 10 patients. Upgrade to paid for unlimited patients.
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: isMobile ? 20 : 32, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" style={{ flex: isMobile ? 1 : 'unset', justifyContent: 'center' }} onClick={onViewPatients}>
          View All Patients
        </button>
        <button className="btn btn-accent" style={{ flex: isMobile ? 1 : 'unset', justifyContent: 'center' }} onClick={onAddPatient} disabled={!stats.canAddMore}>
          + Add New Patient
        </button>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, sub, isMobile }) {
  return (
    <div className="card" style={{ padding: isMobile ? 16 : 24 }}>
      <div style={{ fontSize: isMobile ? 22 : 28, marginBottom: isMobile ? 8 : 12 }}>{icon}</div>
      <div style={{ fontSize: isMobile ? 26 : 32, fontWeight: 700, color, fontFamily: 'var(--font-display)' }}>{value}</div>
      <div style={{ fontSize: isMobile ? 12 : 14, color: 'var(--text-2)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: isMobile ? 11 : 12, color: 'var(--text-3)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const gridStyles = {
  statGrid: { display: 'grid', gap: 12 },
};

const styles = {
  // Outermost flex row
  shell: { display: 'flex', minHeight: '100vh' },

  // ── Sidebar ──
  sidebar: {
    width: 260,
    background: 'var(--primary)',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    height: '100vh',
    flexShrink: 0,
    overflowY: 'auto',
  },
  sidebarTop: { padding: 20 },
  sidebarLogo: {
    display: 'flex', alignItems: 'center', gap: 12,
    marginBottom: 32, paddingBottom: 20,
    borderBottom: '1px solid rgba(255,255,255,0.1)',
  },
  logoIcon: {
    width: 40, height: 40,
    background: 'rgba(200,169,110,0.2)',
    borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid rgba(200,169,110,0.3)',
    flexShrink: 0,
  },
  sidebarLogoName: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 },
  sidebarRole: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4 },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 14px', borderRadius: 8,
    background: 'transparent', border: 'none',
    color: 'rgba(255,255,255,0.65)', cursor: 'pointer',
    fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500,
    transition: 'all 0.2s', textAlign: 'left', width: '100%',
    minHeight: 44, // touch-friendly
  },
  navItemActive: { background: 'rgba(255,255,255,0.12)', color: 'white' },
  sidebarBottom: { padding: 20, borderTop: '1px solid rgba(255,255,255,0.1)' },
  planBadge: { background: 'rgba(255,255,255,0.07)', borderRadius: 10, padding: 14, marginBottom: 16 },
  planLabel: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  planName: { fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginTop: 4 },
  planUsage: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 },
  userAvatar: {
    width: 36, height: 36,
    background: 'var(--accent)', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 16, fontWeight: 700, color: 'white', flexShrink: 0,
  },
  userName: { fontSize: 14, fontWeight: 500 },
  userRole: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },

  // ── Right column ──
  rightCol: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0, // prevent flex overflow
    minHeight: '100vh',
  },

  // ── Main ──
  main: {
    flex: 1,
    background: 'var(--surface-2)',
    overflow: 'auto',
  },

  // ── Overlay (mobile) ──
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.45)',
    zIndex: 199,
    backdropFilter: 'blur(2px)',
  },

  // ── Mobile topbar ──
  topbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 16px',
    height: 56,
    background: 'var(--primary)',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  hamburger: {
    display: 'flex', flexDirection: 'column', gap: 5,
    background: 'transparent', border: 'none', cursor: 'pointer',
    padding: '8px 4px',
    minWidth: 44, minHeight: 44, justifyContent: 'center',
  },
  hamburgerLine: {
    display: 'block', width: 22, height: 2,
    background: 'white', borderRadius: 2,
  },
  topbarLogo: {
    display: 'flex', alignItems: 'center', gap: 8,
    color: 'white',
  },
  topbarLogoText: {
    fontFamily: 'var(--font-display)',
    fontSize: 18, fontWeight: 700,
    color: 'white',
  },
  topbarAvatar: {
    width: 32, height: 32,
    background: 'var(--accent)', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 14, fontWeight: 700, color: 'white',
  },

  // ── Mobile bottom nav ──
  bottomNav: {
    display: 'flex',
    position: 'fixed',
    bottom: 0, left: 0, right: 0,
    height: 64,
    background: 'var(--primary)',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    zIndex: 100,
    paddingBottom: 'env(safe-area-inset-bottom)',
  },
  bottomNavItem: {
    flex: 1,
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'transparent', border: 'none',
    color: 'rgba(255,255,255,0.55)',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)', fontWeight: 500,
    transition: 'color 0.2s',
    padding: '8px 0',
    minHeight: 44,
  },
  bottomNavItemActive: {
    color: 'white',
  },
};
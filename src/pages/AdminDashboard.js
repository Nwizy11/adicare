import React, { useState, useEffect } from 'react';
import { useAuth, API } from '../context/AuthContext';
import PatientList from '../components/PatientList';
import PatientForm from '../components/PatientForm';
import PatientDetail from '../components/PatientDetail';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editPatient, setEditPatient] = useState(null);

  useEffect(() => { fetchStats(); }, []);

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

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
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
              { id: 'patients', icon: '👥', label: 'Patients' },
            ].map(item => (
              <button key={item.id}
                style={{ ...styles.navItem, ...(view === item.id ? styles.navItemActive : {}) }}
                onClick={() => { setView(item.id); setSelectedPatient(null); }}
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
                <button className="btn btn-accent btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={handleUpgrade}>
                  Upgrade to Paid
                </button>
              ) : (
                <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 8, fontSize: 11 }} onClick={handleDowngrade}>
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
          <button className="btn btn-ghost btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={logout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        {view === 'dashboard' && stats && (
          <DashboardHome stats={stats} onViewPatients={() => setView('patients')} onAddPatient={() => setShowAddForm(true)} />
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
            onSuccess={() => { setShowAddForm(false); fetchStats(); if (view === 'patients') {} }}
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
    </div>
  );
}

function DashboardHome({ stats, onViewPatients, onAddPatient }) {
  return (
    <div style={{ padding: '32px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--primary)' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-3)', marginTop: 4 }}>Overview of your rehabilitation center</p>
      </div>

      <div style={gridStyles.statGrid}>
        <StatCard icon="👥" label="Total Patients" value={stats.totalPatients} color="var(--primary)" sub={`Limit: ${stats.limit}`} />
        <StatCard icon="💚" label="Active" value={stats.activePatients} color="var(--success)" />
        <StatCard icon="🏠" label="Discharged" value={stats.dischargedPatients} color="var(--text-2)" />
        <StatCard icon={stats.plan === 'paid' ? '⭐' : '🆓'} label="Plan" value={stats.plan === 'paid' ? 'Paid' : 'Free'} color="var(--accent)" />
      </div>

      {!stats.canAddMore && (
        <div className="alert alert-warning" style={{ marginTop: 16 }}>
          ⚠️ You've reached the free tier limit of 10 patients. Upgrade to paid for unlimited patients.
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
        <button className="btn btn-primary" onClick={onViewPatients}>View All Patients</button>
        <button className="btn btn-accent" onClick={onAddPatient} disabled={!stats.canAddMore}>+ Add New Patient</button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ fontSize: 28, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color, fontFamily: 'var(--font-display)' }}>{value}</div>
      <div style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

const gridStyles = {
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }
};

const styles = {
  shell: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: 260, background: 'var(--primary)', color: 'white',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    position: 'sticky', top: 0, height: '100vh', flexShrink: 0
  },
  sidebarTop: { padding: 20 },
  sidebarLogo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32, paddingBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.1)' },
  logoIcon: { width: 40, height: 40, background: 'rgba(200,169,110,0.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(200,169,110,0.3)' },
  sidebarLogoName: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 },
  sidebarRole: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4 },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 8, background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.65)', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500, transition: 'all 0.2s', textAlign: 'left', width: '100%' },
  navItemActive: { background: 'rgba(255,255,255,0.12)', color: 'white' },
  sidebarBottom: { padding: 20, borderTop: '1px solid rgba(255,255,255,0.1)' },
  planBadge: { background: 'rgba(255,255,255,0.07)', borderRadius: 10, padding: 14, marginBottom: 16 },
  planLabel: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  planName: { fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginTop: 4 },
  planUsage: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 },
  userAvatar: { width: 36, height: 36, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'white', flexShrink: 0 },
  userName: { fontSize: 14, fontWeight: 500 },
  userRole: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },
  main: { flex: 1, background: 'var(--surface-2)', overflow: 'auto', minHeight: '100vh' }
};

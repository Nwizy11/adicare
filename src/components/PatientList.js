import React, { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';

const statusBadge = (status) => {
  const map = { Active: 'badge-active', Discharged: 'badge-discharged', Critical: 'badge-critical', 'Under Observation': 'badge-observation', Recovered: 'badge-recovered' };
  return <span className={`badge ${map[status] || 'badge-active'}`}>{status}</span>;
};

const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function PatientList({ onSelect, onAdd, onEdit, onRefresh }) {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPatients(); }, [search]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await API.get('/patients', { params: { search } });
      setPatients(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete patient "${name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/patients/${id}`);
      fetchPatients();
      onRefresh();
    } catch (err) { alert('Delete failed'); }
  };

  const getDuration = (p) => {
    const days = p.daysInCare ?? 0;
    if (days < 30) return `${days}d`;
    return `${p.monthsInCare ?? 0}mo`;
  };

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--primary)' }}>Patients</h1>
          <p style={{ color: 'var(--text-3)', marginTop: 4 }}>{patients.length} total patients</p>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>+ Add Patient</button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <input
          className="form-input"
          type="text"
          placeholder="🔍 Search by patient name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-3)' }}>Loading patients...</div>
        ) : patients.length === 0 ? (
          <div style={{ padding: 64, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
            <p style={{ color: 'var(--text-2)', fontSize: 16 }}>{search ? 'No patients found matching your search' : 'No patients yet. Add your first patient!'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Wallet</th>
                  <th>Fee Balance</th>
                  <th>Duration</th>
                  <th>Date of Entry</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p._id} style={{ cursor: 'pointer' }} onClick={() => onSelect(p)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={styles.avatar}>
                          {p.passportPhoto
                            ? <img src={p.passportPhoto} alt="" style={styles.avatarImg}/>
                            : <span style={{ fontSize: 16 }}>{p.name[0]}</span>
                          }
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>@{p.username}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{p.phone}</td>
                    <td>{statusBadge(p.currentStatus)}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 500 }}>₦{(p.walletBalance || 0).toLocaleString()}</td>
                    <td>
                      <span style={{ color: p.feeBalance > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 500 }}>
                        ₦{(p.feeBalance || 0).toLocaleString()}
                        {p.feeBalance > 0 && <span style={{ fontSize: 11, marginLeft: 4 }}>⚠️</span>}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{getDuration(p)}</td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{formatDate(p.dateOfEntry)}</td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(p)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id, p.name)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  avatar: { width: 36, height: 36, background: 'var(--primary-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 600, overflow: 'hidden', flexShrink: 0 },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' }
};

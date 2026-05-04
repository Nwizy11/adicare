import React, { useState } from 'react';
import { API } from '../context/AuthContext';

const statusBadge = (status) => {
  const map = { Active: 'badge-active', Discharged: 'badge-discharged', Critical: 'badge-critical', 'Under Observation': 'badge-observation', Recovered: 'badge-recovered' };
  return <span className={`badge ${map[status] || 'badge-active'}`}>{status}</span>;
};

const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtFull = (d) => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function getDuration(p) {
  const days = p.daysInCare ?? 0;
  const months = p.monthsInCare ?? 0;
  if (days < 30) return { primary: `${days} days`, secondary: 'in care' };
  return { primary: `${months} month${months !== 1 ? 's' : ''}`, secondary: `(${days} days) in care` };
}

export default function PatientDetail({ patient, onBack, onEdit, onRefresh }) {
  const [walletModal, setWalletModal] = useState(false);
  const [feeModal, setFeeModal] = useState(false);
  const dur = getDuration(patient);

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back</button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--primary)' }}>{patient.name}</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 2 }}>Patient Profile</p>
        </div>
        <button className="btn btn-primary" onClick={onEdit}>✏️ Edit Patient</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Profile Card */}
        <div className="card" style={{ padding: 24, gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            <div style={{ width: 100, height: 100, borderRadius: 16, overflow: 'hidden', background: 'var(--primary-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '3px solid var(--border)' }}>
              {patient.passportPhoto
                ? <img src={patient.passportPhoto} alt={patient.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                : <span style={{ fontSize: 40, color: 'var(--primary)' }}>👤</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--primary)' }}>{patient.name}</h2>
                {statusBadge(patient.currentStatus)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px 24px' }}>
                <InfoPair label="Phone" value={patient.phone}/>
                <InfoPair label="Username" value={`@${patient.username}`}/>
                <InfoPair label="Date of Entry" value={fmt(patient.dateOfEntry)}/>
                <InfoPair label="Duration" value={`${dur.primary} ${dur.secondary}`}/>
              </div>
            </div>
            <div style={{ textAlign: 'center', background: 'var(--primary)', color: 'white', borderRadius: 12, padding: '16px 20px', flexShrink: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 700, color: 'var(--accent)' }}>{patient.daysInCare ?? 0}</div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>Days in Care</div>
            </div>
          </div>
        </div>

        {/* Wallet Card */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)' }}>💰 Patient Wallet</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setWalletModal(true)}>+ Add Funds</button>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--success)', marginBottom: 4 }}>
            ₦{(patient.walletBalance || 0).toLocaleString()}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-3)' }}>Current wallet balance</p>

          {patient.walletTransactions?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Transactions</div>
              {patient.walletTransactions.slice(-5).reverse().map((t, i) => (
                <TransactionRow key={i} t={t} type="wallet"/>
              ))}
            </div>
          )}
        </div>

        {/* Fee Balance Card */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)' }}>🧾 Fee Balance</h3>
            <button className="btn btn-accent btn-sm" onClick={() => setFeeModal(true)}>Record Payment</button>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'var(--font-display)', color: patient.feeBalance > 0 ? 'var(--danger)' : 'var(--success)', marginBottom: 4 }}>
            ₦{(patient.feeBalance || 0).toLocaleString()}
          </div>
          {patient.feeBalance > 0
            ? <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ background: 'var(--danger-light)', color: 'var(--danger)', fontSize: 12, padding: '3px 8px', borderRadius: 20, fontWeight: 500 }}>⚠️ Outstanding Balance</span></div>
            : <p style={{ fontSize: 13, color: 'var(--success)' }}>✅ No outstanding balance</p>
          }

          {patient.feeTransactions?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Payment History</div>
              {patient.feeTransactions.slice(-5).reverse().map((t, i) => (
                <TransactionRow key={i} t={t} type="fee"/>
              ))}
            </div>
          )}
        </div>

        {/* Medical Report */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)', marginBottom: 12 }}>📋 Medical Report</h3>
          <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {patient.medicalReport || <span style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>No medical report on file</span>}
          </p>
        </div>

        {/* Others */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--primary)', marginBottom: 12 }}>📝 Additional Notes</h3>
          <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {patient.others || <span style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>No additional notes</span>}
          </p>
        </div>
      </div>

      {walletModal && (
        <TransactionModal
          title="Add Wallet Funds"
          label="Amount to add (₦)"
          endpoint={`/patients/${patient._id}/wallet`}
          onClose={() => setWalletModal(false)}
          onSuccess={() => { setWalletModal(false); onRefresh(); }}
        />
      )}

      {feeModal && (
        <TransactionModal
          title="Record Fee Payment"
          label="Amount paid (₦)"
          endpoint={`/patients/${patient._id}/fee`}
          onClose={() => setFeeModal(false)}
          onSuccess={() => { setFeeModal(false); onRefresh(); }}
        />
      )}
    </div>
  );
}

function InfoPair({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: 14, color: 'var(--text)', fontWeight: 500, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function TransactionRow({ t }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
      <div>
        <div style={{ color: 'var(--text-2)' }}>{t.note || 'Transaction'}</div>
        <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{new Date(t.date).toLocaleDateString()}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontWeight: 600, color: 'var(--primary)' }}>₦{t.amount?.toLocaleString()}</span>
        {t.receipt && (
          <a href={t.receipt} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--primary-light)', textDecoration: 'none' }}>📎</a>
        )}
      </div>
    </div>
  );
}

function TransactionModal({ title, label, endpoint, onClose, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) { setError('Enter a valid amount'); return; }
    setLoading(true);
    setError('');
    try {
      const data = new FormData();
      data.append('amount', amount);
      if (note) data.append('note', note);
      if (receipt) data.append('receipt', receipt);
      await API.post(endpoint, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">{label} *</label>
              <input className="form-input" type="number" min="1" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required/>
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Note (optional)</label>
              <input className="form-input" placeholder="e.g. Monthly fee, deposit..." value={note} onChange={e => setNote(e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Receipt Image (optional)</label>
              <label className="file-upload-area" style={{ cursor: 'pointer' }}>
                <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={e => setReceipt(e.target.files[0])}/>
                {receipt ? <div>📎 {receipt.name}</div> : <div>📤 Upload receipt image or PDF</div>}
              </label>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Record'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

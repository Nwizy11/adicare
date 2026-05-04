import React, { useState } from 'react';
import { API } from '../context/AuthContext';

const statusOptions = ['Active', 'Under Observation', 'Critical', 'Recovered', 'Discharged'];

export default function PatientForm({ patient, onClose, onSuccess }) {
  const isEdit = !!patient;
  const [form, setForm] = useState({
    name: patient?.name || '',
    phone: patient?.phone || '',
    currentStatus: patient?.currentStatus || 'Active',
    medicalReport: patient?.medicalReport || '',
    others: patient?.others || '',
    username: patient?.username || '',
    password: '',
    walletBalance: patient?.walletBalance || 0,
    feeBalance: patient?.feeBalance || 0,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(patient?.passportPhoto || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '' && v !== null) data.append(k, v); });
      if (photoFile) data.append('passportPhoto', photoFile);

      if (isEdit) {
        await API.put(`/patients/${patient._id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await API.post('/patients', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Patient' : 'Add New Patient'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            {/* Photo */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Passport Photograph</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 80, height: 80, borderRadius: 12, overflow: 'hidden', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {photoPreview
                    ? <img src={photoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                    : <span style={{ fontSize: 32 }}>👤</span>
                  }
                </div>
                <label className="file-upload-area" style={{ flex: 1, cursor: 'pointer' }}>
                  <input type="file" accept="image/*" onChange={handlePhoto}/>
                  <div>📸 Click to upload photo</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>JPG, PNG (max 5MB)</div>
                </label>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" required placeholder="Patient's full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})}/>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="form-input" required placeholder="+234..." value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}/>
              </div>
              <div className="form-group">
                <label className="form-label">Username *</label>
                <input className="form-input" required placeholder="Login username" value={form.username} onChange={e => setForm({...form, username: e.target.value})}/>
              </div>
              <div className="form-group">
                <label className="form-label">{isEdit ? 'New Password (leave blank to keep)' : 'Password *'}</label>
                <input className="form-input" type="password" required={!isEdit} placeholder={isEdit ? 'Leave blank to keep current' : 'Set login password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})}/>
              </div>
              <div className="form-group">
                <label className="form-label">Current Status</label>
                <select className="form-select" value={form.currentStatus} onChange={e => setForm({...form, currentStatus: e.target.value})}>
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Wallet Balance (₦)</label>
                <input className="form-input" type="number" min="0" value={form.walletBalance} onChange={e => setForm({...form, walletBalance: e.target.value})}/>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Fee Balance Outstanding (₦)</label>
                <input className="form-input" type="number" min="0" value={form.feeBalance} onChange={e => setForm({...form, feeBalance: e.target.value})}/>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 16 }}>
              <label className="form-label">Medical Report</label>
              <textarea className="form-textarea" placeholder="Enter medical report details..." value={form.medicalReport} onChange={e => setForm({...form, medicalReport: e.target.value})}/>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Others / Additional Notes</label>
              <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Any other relevant information..." value={form.others} onChange={e => setForm({...form, others: e.target.value})}/>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Patient' : 'Add Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

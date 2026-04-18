'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function RoleRequestPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    requestedRole: 'employer',
    message: '',
  });
  
  const [files, setFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user || user.role !== 'citizen') {
    return (
      <div style={{ maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: 20, color: 'var(--text)' }}>Not Available</h2>
        <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>Only standard Citizens can request role upgrades.</p>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    Array.from(selectedFiles).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFiles(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/role-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, files: JSON.stringify(files) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess('Your request has been filed with Central Administration. Please await assessment.');
      setFormData({ requestedRole: 'employer', message: '' });
      setFiles([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
        Authority Elevation Request
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Citizens may petition the Administration to upgrade their clearance level to Employer (Job Recruiter) or Publisher (Media Outlet).
      </p>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)', padding: 12, borderRadius: 8, color: '#fca5a5', fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}
      
      {success && (
        <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid var(--success)', padding: 12, borderRadius: 8, color: 'var(--success)', fontSize: 13, marginBottom: 20 }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="cyber-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={labelStyle}>REQUESTED CLASSIFICATION</label>
          <div style={{ display: 'flex', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', color: formData.requestedRole === 'employer' ? 'var(--cyan)' : 'var(--text)' }}>
              <input type="radio" value="employer" checked={formData.requestedRole === 'employer'} onChange={e => setFormData({...formData, requestedRole: e.target.value})} />
              Employer (Job Recruiter)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', color: formData.requestedRole === 'publisher' ? 'var(--indigo)' : 'var(--text)' }}>
              <input type="radio" value="publisher" checked={formData.requestedRole === 'publisher'} onChange={e => setFormData({...formData, requestedRole: e.target.value})} />
              Publisher (Media Outlet)
            </label>
          </div>
        </div>

        <div>
           <label style={labelStyle}>STATEMENT OF INTENT</label>
           <textarea required className="dash-input" rows={4} placeholder="Why are you requesting this clearance level? Provide details on your organization or intent." value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} style={{...inputStyle, resize: 'vertical'}} />
        </div>

        <div>
           <label style={labelStyle}>EVIDENCE (PDF RESUME / WORK IMAGES)</label>
           <input type="file" accept="image/*,application/pdf" multiple onChange={handleFileChange} style={{...inputStyle, background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)', border: '1px dashed var(--border)'}} />
           <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            {files.map((file, i) => (
              <div key={i} style={{ position: 'relative', width: 60, height: 60, borderRadius: 4, overflow: 'hidden', border: '1px solid var(--border)', background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {file.startsWith('data:image') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={file} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 10, color: 'var(--cyan)' }}>PDF</span>
                )}
                <button type="button" onClick={() => setFiles(files.filter((_, idx) => idx !== i))} style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.8)', color: 'white', border: 'none', width: 16, height: 16, fontSize: 10, cursor: 'pointer' }}>×</button>
              </div>
            ))}
          </div>
           <span style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 4, display: 'block' }}>Upload your supporting documents as images or PDFs.</span>
        </div>

        <button type="submit" disabled={loading} className="btn-cyber" style={{ marginTop: 10 }}>
          {loading ? 'Transmitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' };
const inputStyle = { padding: '12px 14px', width: '100%', boxSizing: 'border-box' as any };

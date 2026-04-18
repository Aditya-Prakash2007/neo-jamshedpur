'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PostJobPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Tech',
    budget: '',
    deadline: '',
    location: '',
    isRemote: false,
    skills: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      };

      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post job');

      router.push(`/dashboard/jobs/${data._id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6, color: 'var(--cyan)' }}>
        Post New Task
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Broadcast a job to the Employment Grid.
      </p>

      <form onSubmit={handleSubmit} className="cyber-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)', padding: 12, borderRadius: 8, color: '#fca5a5', fontSize: 13 }}>
            {error}
          </div>
        )}

        <div>
          <label style={labelStyle}>JOB TITLE</label>
          <input required type="text" className="dash-input" placeholder="e.g. Server Room Maintenance" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>DESCRIPTION</label>
          <textarea required className="dash-input" rows={5} placeholder="Task details..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{...inputStyle, resize: 'vertical'}} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={labelStyle}>CATEGORY</label>
            <select className="dash-input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={inputStyle}>
              <option value="Tech">Tech</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Security">Security</option>
              <option value="Delivery">Delivery</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>BUDGET (₹)</label>
            <input required type="number" min="0" className="dash-input" placeholder="5000" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} style={inputStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={labelStyle}>DEADLINE</label>
            <input required type="datetime-local" className="dash-input" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>SECTOR / LOCATION</label>
            <input required={!formData.isRemote} disabled={formData.isRemote} type="text" className="dash-input" placeholder="Sector 7" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} style={{...inputStyle, opacity: formData.isRemote ? 0.5 : 1}} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" id="remote" checked={formData.isRemote} onChange={e => setFormData({...formData, isRemote: e.target.checked})} />
          <label htmlFor="remote" style={{ fontSize: 13, color: 'var(--text)', cursor: 'pointer' }}>This is a remote/digital task</label>
        </div>

        <div>
          <label style={labelStyle}>REQUIRED SKILLS (COMMAS SEPARATED)</label>
          <input type="text" className="dash-input" placeholder="React, Node.js, Hardware Repair" value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} style={inputStyle} />
        </div>

        <button type="submit" className="btn-cyber" disabled={loading} style={{ marginTop: 10 }}>
          {loading ? 'Transmitting...' : 'Post to Grid'}
        </button>
      </form>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' };
const inputStyle = { padding: '12px 14px', width: '100%', boxSizing: 'border-box' as any };

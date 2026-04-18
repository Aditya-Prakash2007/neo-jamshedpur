'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phoneNumber: '',
    sector: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If somehow they get here fully onboarded
  if (user?.isOnboarded) {
    router.replace('/dashboard');
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/users/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Force reload to refresh context wrapper session
      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="cyber-card" style={{ maxWidth: 460, width: '100%', padding: 40 }}>
        
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--cyan)', marginBottom: 8 }}>
            Identify Verification Requirements
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Welcome to Neo-Jamshedpur. To access the terminal, please complete your Citizen Profile.
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)', padding: 12, borderRadius: 8, color: '#fca5a5', fontSize: 13, marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>FULL NAME</label>
            <input required type="text" className="dash-input" placeholder="Your designated name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>TERMINAL CONTACT (PHONE)</label>
            <input required type="tel" className="dash-input" placeholder="+91 9876543210" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>CURRENT SECTOR / ZONE</label>
            <select required className="dash-input" value={formData.sector} onChange={e => setFormData({...formData, sector: e.target.value})} style={inputStyle}>
              <option value="" disabled>Select your sector...</option>
              <option value="Sector 1 (Industrial)">Sector 1 (Industrial)</option>
              <option value="Sector 2 (Commercial)">Sector 2 (Commercial)</option>
              <option value="Sector 3 (Residential)">Sector 3 (Residential)</option>
              <option value="Sector 4 (Outskirts)">Sector 4 (Outskirts)</option>
              <option value="Central Hub">Central Hub</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-cyber" style={{ marginTop: 10 }}>
            {loading ? 'Transmitting Data...' : 'Confirm Registration'}
          </button>
        </form>

      </div>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' };
const inputStyle = { padding: '12px 14px', width: '100%', boxSizing: 'border-box' as any };

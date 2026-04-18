'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AdminPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchRequests();
    }
  }, [user]);

  async function fetchRequests() {
    setLoading(true);
    try {
      const res = await fetch('/api/role-request');
      if (res.ok) {
        setRequests(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(id: string, action: 'approve' | 'reject') {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/role-requests/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        setRequests(prev => prev.filter(r => r._id !== id));
      }
    } catch (err) {
      alert('Action failed');
    } finally {
      setActionLoading(null);
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div style={{ textAlign: 'center', marginTop: 40, color: 'var(--danger)' }}>
        <h2>ACCESS DENIED</h2>
        <p>Admin clearance required.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
        Central Administration
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Pending clearance upgrades and security requests.
      </p>

      {loading ? (
        <div style={{ color: 'var(--text-dim)' }}>Loading secure feed...</div>
      ) : requests.length === 0 ? (
        <div className="cyber-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>
          No pending role requests.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {requests.map(req => {
            let filesList: string[] = [];
            try {
              filesList = JSON.parse(req.files);
            } catch {
              filesList = [req.files];
            }

            return (
              <div key={req._id} className="cyber-card fade-in" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                      {req.user?.name} 
                      <span style={{ fontSize: 11, color: 'var(--text-dim)', marginLeft: 8 }}>({req.user?.email})</span>
                    </h3>
                    <div style={{ fontSize: 12, color: 'var(--cyan)', marginTop: 4 }}>
                      Requested Role: <strong style={{ textTransform: 'uppercase' }}>{req.requestedRole}</strong>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    {new Date(req.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: 14, borderRadius: 8, marginBottom: 12 }}>
                  <strong style={{ fontSize: 11, color: 'var(--text-dim)', display: 'block', marginBottom: 4 }}>STATEMENT:</strong>
                  <p style={{ fontSize: 13, color: 'var(--text)' }}>{req.message}</p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: 14, borderRadius: 8, marginBottom: 20 }}>
                  <strong style={{ fontSize: 11, color: 'var(--text-dim)', display: 'block', marginBottom: 8 }}>EVIDENCE (IMAGES / PDF):</strong>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {filesList.map((file, idx) => (
                      <div key={idx} style={{ 
                        width: 120, height: 120, border: '1px solid var(--border)', 
                        background: 'rgba(0,0,0,0.4)', borderRadius: 8, overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {file.startsWith('data:image') ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img 
                            src={file} 
                            alt="evidence" 
                            style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }} 
                            onClick={() => window.open(file, '_blank')}
                          />
                        ) : file.startsWith('data:application/pdf') ? (
                          <button 
                            onClick={() => window.open(file, '_blank')}
                            style={{ background: 'none', border: 'none', color: 'var(--cyan)', fontSize: 11, cursor: 'pointer', textAlign: 'center' }}
                          >
                            📄 VIEW PDF
                          </button>
                        ) : (
                          <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>SECURE URL</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button 
                    onClick={() => handleAction(req._id, 'approve')}
                    disabled={actionLoading === req._id}
                    className="btn-cyber" 
                    style={{ width: 'auto', background: 'rgba(34,197,94,0.1)', borderColor: 'var(--success)', color: 'var(--success)', padding: '6px 16px', fontSize: 12 }}
                  >
                    {actionLoading === req._id ? 'Processing...' : 'Approve Clearance'}
                  </button>
                  <button 
                    onClick={() => handleAction(req._id, 'reject')}
                    disabled={actionLoading === req._id}
                    className="btn-cyber" 
                    style={{ width: 'auto', background: 'rgba(239,68,68,0.1)', borderColor: 'var(--danger)', color: '#fca5a5', padding: '6px 16px', fontSize: 12 }}
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applyMsg, setApplyMsg] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function fetchJob() {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${id}`);
      if (res.ok) setData(await res.json());
    } catch {
      //
    } finally {
      setLoading(false);
    }
  }

  async function handleApply() {
    setApplyLoading(true);
    setApplyError('');
    try {
      const res = await fetch(`/api/jobs/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: applyMsg })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to apply');
      
      setApplySuccess(true);
    } catch (err: any) {
      setApplyError(err.message);
    } finally {
      setApplyLoading(false);
    }
  }

  async function updateJobStatus(newStatus: string) {
    try {
      await fetch(`/api/jobs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchJob();
    } catch {}
  }

  if (loading) return <div style={{ color: 'var(--text-dim)', textAlign: 'center', marginTop: 40 }}>Loading Grid Data...</div>;
  if (!data?.job) return <div style={{ color: 'var(--danger)', textAlign: 'center', marginTop: 40 }}>Job Not Found.</div>;

  const { job, applicants } = data;
  const isOwner = user?.id === job.postedBy?._id;

  return (
    <div style={{ maxWidth: 850, margin: '0 auto' }}>
      
      {/* HEADER */}
      <div className="cyber-card" style={{ padding: '28px 32px', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <span className={`status-badge s-${job.status}`}>
            {job.status.replace('_', ' ').toUpperCase()}
          </span>
          <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--cyan)' }}>
            ₹{job.budget.toLocaleString()}
          </span>
        </div>

        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text)', marginBottom: 8, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
          {job.title}
        </h1>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
          <span>📍 {job.isRemote ? 'Remote Matrix' : job.location}</span>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span>💼 {job.category}</span>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span>🗓️ Ends: {new Date(job.deadline).toLocaleDateString()}</span>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span>📄 {job.applicants.length} Applicants</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* MAIN BODY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="cyber-card" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 8 }}>
               Description
            </h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {job.description}
            </p>

            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginTop: 24, marginBottom: 12, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 8 }}>
               Required Skills
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {job.skills.map((s: string) => (
                <span key={s} style={{ fontSize: 11, color: 'var(--cyan)', background: 'rgba(0,245,255,0.1)', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(0,245,255,0.2)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* APPLICATION BLOCK FOR NON-OWNERS */}
          {!isOwner && job.status === 'posted' && (
            <div className="cyber-card" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 16 }}>
                 Submit Application
              </h3>
              
              {applySuccess ? (
                <div style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--success)', padding: 14, borderRadius: 8, border: '1px solid var(--success)', fontSize: 13 }}>
                  Application transmitted successfully!
                </div>
              ) : (
                <>
                  <textarea
                    className="dash-input"
                    placeholder="Why are you a good fit for this task?"
                    rows={3}
                    value={applyMsg}
                    onChange={(e) => setApplyMsg(e.target.value)}
                    style={{ padding: 14, resize: 'none', marginBottom: 12, width: '100%', boxSizing: 'border-box' }}
                  />
                  {applyError && <div style={{ color: '#fca5a5', fontSize: 12, marginBottom: 10 }}>{applyError}</div>}
                  <button onClick={handleApply} disabled={applyLoading} className="btn-cyber" style={{ width: 140 }}>
                    {applyLoading ? 'Sending...' : 'Apply Now'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* APPLICANT LIST FOR OWNERS */}
          {isOwner && applicants && (
             <div className="cyber-card" style={{ padding: 28 }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 16 }}>
                  Applicants ({applicants.length})
                </h3>
                {applicants.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>No applications yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {applicants.map((app: any) => (
                      <div key={app._id} style={{ padding: 16, background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 700 }}>{app.applicantId?.name || 'Unknown User'}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{new Date(app.appliedAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{app.message || 'No additional message.'}</p>
                      </div>
                    ))}
                  </div>
                )}
             </div>
          )}
        </div>

        {/* SIDEBAR BLOCK */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div className="cyber-card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '0.05em', marginBottom: 12 }}>CLIENT INFO</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--border)', flexShrink: 0, overflow: 'hidden' }}>
                 {job.postedBy?.avatarUrl ? <img src={job.postedBy.avatarUrl} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} /> : null}
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>{job.postedBy?.name || 'Unknown'}</div>
                <div style={{ fontSize: 11, color: 'var(--cyan)' }}>Reputation: {job.postedBy?.reputationScore || 0}</div>
              </div>
            </div>
          </div>

          {isOwner && (
             <div className="cyber-card" style={{ padding: 20 }}>
                <h4 style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '0.05em', marginBottom: 12 }}>ADMIN ACTIONS</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button onClick={() => updateJobStatus('in_progress')} className="btn-cyber" style={{ fontSize: 11, padding: '8px', background: 'rgba(99,102,241,0.1)', borderColor: 'var(--indigo)', color: '#818cf8' }}>
                    Mark In Progress
                  </button>
                  <button onClick={() => updateJobStatus('completed')} className="btn-cyber" style={{ fontSize: 11, padding: '8px', background: 'rgba(34,197,94,0.1)', borderColor: 'var(--success)', color: '#4ade80' }}>
                    Mark Completed
                  </button>
                  <button onClick={() => updateJobStatus('cancelled')} className="btn-cyber" style={{ fontSize: 11, padding: '8px', background: 'rgba(239,68,68,0.1)', borderColor: 'var(--danger)', color: '#fca5a5' }}>
                    Cancel Task
                  </button>
                </div>
             </div>
          )}

        </div>
      </div>
    </div>
  );
}

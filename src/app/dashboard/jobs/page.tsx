'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

type Job = {
  _id: string;
  title: string;
  category: string;
  budget: number;
  location: string;
  isRemote: boolean;
  status: string;
  skills: string[];
  createdAt: string;
  postedBy: { _id: string; name: string };
};

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter]);

  async function fetchJobs() {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (search) q.append('q', search);
      if (categoryFilter) q.append('category', categoryFilter);
      q.append('status', 'posted'); // only show available jobs

      const res = await fetch(`/api/jobs?${q.toString()}`);
      if (res.ok) setJobs(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchJobs();
  }

  const categoryColors: any = {
    'Tech': '#00f5ff',
    'Maintenance': '#6366f1',
    'Security': '#ef4444',
    'Delivery': '#22c55e',
    'Other': '#9ca3af'
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
             Employment Grid
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Browse active contracts and city tasks.
          </p>
        </div>
        {(user?.role === 'employer' || user?.role === 'admin') && (
          <Link href="/dashboard/jobs/new" className="btn-cyber" style={{ width: 'auto', padding: '8px 16px', fontSize: 13, textDecoration: 'none' }}>
             + Post New Job
          </Link>
        )}
      </div>

      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', gap: 10 }}>
          <input
            type="text"
            className="dash-input"
            placeholder="Search by keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, padding: '12px 16px' }}
          />
          <button type="submit" className="btn-cyber" style={{ width: 'auto', padding: '0 20px', background: 'transparent', border: '1px solid var(--cyan)', color: 'var(--cyan)' }}>
            Search
          </button>
        </form>
        <select
          className="dash-input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ width: 180, padding: '0 12px', background: 'rgba(255,255,255,0.02)' }}
        >
          <option value="">All Categories</option>
          <option value="Tech">Tech</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Security">Security</option>
          <option value="Delivery">Delivery</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
        {jobs.length === 0 && !loading && (
          <div style={{ gridColumn: '1 / -1', padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>
            No active jobs found matching these filters.
          </div>
        )}
        
        {jobs.map((job) => {
          const color = categoryColors[job.category] || categoryColors['Other'];
          return (
            <Link href={`/dashboard/jobs/${job._id}`} key={job._id} style={{ textDecoration: 'none' }}>
              <div
                className="cyber-card"
                style={{
                  padding: 24, height: '100%',
                  display: 'flex', flexDirection: 'column', cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color, background: `color-mix(in srgb, ${color} 10%, transparent)`, padding: '3px 8px', borderRadius: 4, letterSpacing: '0.05em' }}>
                    {job.category.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 600 }}>
                    ₹{job.budget.toLocaleString()}
                  </span>
                </div>
                
                <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 8, lineHeight: 1.3 }}>
                  {job.title}
                </h3>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
                  <span>📍 {job.isRemote ? 'Remote' : job.location}</span>
                  <span style={{ color: 'var(--border)' }}>|</span>
                  <span>🗓️ {new Date(job.createdAt).toLocaleDateString()}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
                  {job.skills.slice(0, 3).map(s => (
                    <span key={s} style={{ fontSize: 10, color: 'var(--text-dim)', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
                      {s}
                    </span>
                  ))}
                  {job.skills.length > 3 && (
                     <span style={{ fontSize: 10, color: 'var(--text-dim)', padding: '2px 4px' }}>+{job.skills.length - 3}</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

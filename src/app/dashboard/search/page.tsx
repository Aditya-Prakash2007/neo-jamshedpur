'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (q) {
      fetchSearch();
    } else {
      setResults([]);
      setLoading(false);
    }
  }, [q]);

  async function fetchSearch() {
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) setResults(await res.json());
    } catch {} finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>
        Global Search Results
      </h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Searching City Matrix for: <span style={{ color: 'var(--cyan)' }}>"{q}"</span>
      </p>

      {loading ? (
        <div style={{ color: 'var(--text-dim)' }}>Querying databases...</div>
      ) : results.length === 0 ? (
        <div className="cyber-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>
          No records found in Jobs, Trades, or City News.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {results.map((r: any) => (
             <Link key={r._id + r.type} href={r.link} style={{ textDecoration: 'none' }}>
               <div className="cyber-card fade-in" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: 'background 0.2s', borderLeft: r.type === 'job' ? '3px solid var(--success)' : r.type === 'trade' ? '3px solid var(--cyan)' : '3px solid var(--danger)' }}>
                  
                  <div style={{ width: 60, textAlign: 'center', fontSize: 10, fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {r.type}
                  </div>

                  <div style={{ flex: 1 }}>
                     <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{r.title}</h3>
                     <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.subtitle}</span>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'right' }}>
                    By {r.author}
                  </div>
               </div>
             </Link>
          ))}
        </div>
      )}
    </div>
  );
}

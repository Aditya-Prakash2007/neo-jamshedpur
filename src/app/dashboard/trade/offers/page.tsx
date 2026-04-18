'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function TradeOffersPage() {
  const { user } = useAuth();
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');

  useEffect(() => {
    fetchOffers();
  }, []);

  async function fetchOffers() {
    try {
      const res = await fetch('/api/trades/offers');
      if (res.ok) {
        const data = await res.json();
        setIncoming(data.incoming);
        setOutgoing(data.outgoing);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)' }}>Bargain Matrix</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Track all incoming and outgoing trade negotiations.</p>
        </div>
        <Link href="/dashboard/trade" style={{ fontSize: 13, color: 'var(--cyan)', textDecoration: 'none' }}>← Back to Exchange</Link>
      </div>

      <div style={{ display: 'flex', gap: 20, borderBottom: '1px solid var(--border-subtle)', marginBottom: 24 }}>
        <button 
          onClick={() => setTab('incoming')} 
          style={{ 
            padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', 
            fontSize: 14, fontWeight: 700, color: tab === 'incoming' ? 'var(--cyan)' : 'var(--text-dim)',
            borderBottom: tab === 'incoming' ? '2px solid var(--cyan)' : 'none'
          }}
        >
          Incoming Offers ({incoming.length})
        </button>
        <button 
          onClick={() => setTab('outgoing')} 
          style={{ 
            padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', 
            fontSize: 14, fontWeight: 700, color: tab === 'outgoing' ? 'var(--cyan)' : 'var(--text-dim)',
            borderBottom: tab === 'outgoing' ? '2px solid var(--cyan)' : 'none'
          }}
        >
          Outgoing Offers ({outgoing.length})
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading ? (
          <div style={{ color: 'var(--text-dim)' }}>Loading negotiations...</div>
        ) : (tab === 'incoming' ? incoming : outgoing).length === 0 ? (
          <div className="cyber-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-dim)' }}>
            No negotiations active in this sector.
          </div>
        ) : (
          (tab === 'incoming' ? incoming : outgoing).map((offer: any) => (
            <div key={offer._id} className="cyber-card fade-in" style={{ padding: 20, display: 'flex', gap: 20 }}>
              <div style={{ width: 100, height: 100, background: '#000', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0 }}>
                {offer.listingId?.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={offer.listingId.images[0]} alt="item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--text-dim)' }}>NO DATA</div>
                )}
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>{offer.listingId?.title || 'Unknown Item'}</h3>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--cyan)' }}>Offer: ₹{offer.offerDetails?.price}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>Original: ₹{offer.listingId?.price}</div>
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 14px', borderRadius: 8, marginTop: 12, border: '1px solid var(--border-subtle)' }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    <span style={{ fontWeight: 800, color: 'var(--text-dim)', fontSize: 10, display: 'block', marginBottom: 4 }}>MESSAGE:</span>
                    {offer.offerDetails?.message || 'No message provided.'}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                   <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      {tab === 'incoming' ? `From: ${offer.fromUser?.name}` : `To: ${offer.toUser?.name}`}
                   </div>
                   <div style={{ 
                     fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 20, 
                     background: 'rgba(0,245,255,0.1)', color: 'var(--cyan)', border: '1px solid var(--cyan)' 
                   }}>
                     {offer.status.toUpperCase()}
                   </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

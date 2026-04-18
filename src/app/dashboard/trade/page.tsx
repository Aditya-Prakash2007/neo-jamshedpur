'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';

type Trade = {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  images: string[];
  location: string;
  createdAt: string;
  listedBy: { _id: string; name: string; avatarUrl: string; sector: string };
};

export default function TradePage() {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bargain Modal State
  const [bargainItem, setBargainItem] = useState<Trade | null>(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMsg, setOfferMsg] = useState('');
  const [offering, setOffering] = useState(false);

  useEffect(() => {
    fetchTrades();
  }, []);

  useEffect(() => {
    if (socket) {
      const handleNewTrade = (newTrade: Trade) => {
        setTrades(prev => [newTrade, ...prev]);
      };
      
      socket.on('trade_update', handleNewTrade);
      return () => {
        socket.off('trade_update', handleNewTrade);
      };
    }
  }, [socket]);

  async function fetchTrades() {
    try {
      const res = await fetch('/api/trades');
      if (res.ok) setTrades(await res.json());
    } catch {} finally {
      setLoading(false);
    }
  }

  async function submitOffer() {
    if (!bargainItem || !offerPrice) return;
    setOffering(true);
    try {
      const res = await fetch(`/api/trades/${bargainItem._id}/offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerDetails: { price: Number(offerPrice), message: offerMsg, tradeItems: [] } })
      });
      if (res.ok) {
        alert('Offer transmitted to seller.');
        setBargainItem(null);
        setOfferPrice('');
        setOfferMsg('');
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to send offer');
      }
    } catch (err) {
      alert('Transmission error.');
    } finally {
      setOffering(false);
    }
  }

  const condColors: any = { new: '#22c55e', like_new: '#00f5ff', good: '#6366f1', fair: '#f59e0b', poor: '#ef4444' };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
           <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
             <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
                Resource Exchange
             </h1>
             {isConnected ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div className="live-dot blink-dot" />
                  <span style={{ fontSize: 10, color: 'var(--cyan)' }}>LIVE</span>
                </div>
             ) : (
                <div style={{ fontSize: 10, color: 'var(--danger)' }}>OFFLINE</div>
             )}
           </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Trade hardware, digital goods, and supplies instantly on the network.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link href="/dashboard/trade/offers" className="btn-cyber" style={{ width: 'auto', padding: '8px 16px', fontSize: 13, textDecoration: 'none', background: 'rgba(99,102,241,0.1)', borderColor: 'var(--indigo)', color: 'var(--indigo)' }}>
             📩 My Offers
          </Link>
          <Link href="/dashboard/trade/new" className="btn-cyber" style={{ width: 'auto', padding: '8px 16px', fontSize: 13, textDecoration: 'none' }}>
             + List Item
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {loading && <div style={{ color: 'var(--text-dim)' }}>Loading matrix...</div>}
        {!loading && trades.length === 0 && <div style={{ gridColumn: '1 / -1', color: 'var(--text-dim)', textAlign: 'center', padding: 40 }}>The exchange is empty.</div>}
        
        {trades.map((t) => {
          const cc = condColors[t.condition] || '#9ca3af';
          const isOwner = user?.id === t.listedBy?._id;

          return (
            <div key={t._id} className="cyber-card fade-in" style={{ padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ height: 160, background: '#000', position: 'relative' }}>
                {t.images && t.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.images[0]} alt={t.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)', fontSize: 12 }}>NO VISUAL DATA</div>
                )}
                <div style={{ position: 'absolute', top: 10, right: 10, fontSize: 12, fontWeight: 800, color: 'var(--cyan)', background: 'rgba(0,0,0,0.8)', padding: '4px 8px', borderRadius: 4 }}>₹{t.price}</div>
              </div>

              <div style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                   <span style={{ fontSize: 10, fontWeight: 700, background: `color-mix(in srgb, ${cc} 15%, transparent)`, color: cc, padding: '3px 8px', borderRadius: 6 }}>
                     {t.condition.replace('_', ' ').toUpperCase()}
                   </span>
                   <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>📍 {t.location}</span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8, lineHeight: 1.3 }}>{t.title}</h3>
                <p style={{ fontSize: 11, color: 'var(--text-dim)' }}>Seller: <span style={{ color: 'var(--text)' }}>{t.listedBy?.name}</span></p>
                
                <div style={{ marginTop: 16 }}>
                   {isOwner ? (
                      <div style={{ fontSize: 11, color: 'var(--indigo)', fontWeight: 700, textAlign: 'center', padding: '8px', border: '1px dashed var(--indigo)', borderRadius: 8 }}>YOUR LISTING</div>
                   ) : (
                      <button 
                        onClick={() => setBargainItem(t)}
                        className="btn-cyber" 
                        style={{ fontSize: 12, padding: '8px 0', border: '1px solid rgba(0,245,255,0.3)', background: 'transparent', color: 'var(--cyan)' }}
                      >
                        Bargain / Make Offer
                      </button>
                   )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bargain Modal */}
      {bargainItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="cyber-card" style={{ maxWidth: 400, width: '100%', padding: 28 }}>
            <h2 style={{ fontSize: 18, color: 'var(--cyan)', marginBottom: 4 }}>Bargain: {bargainItem.title}</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Original Price: ₹{bargainItem.price}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 10, color: 'var(--text-dim)', marginBottom: 6 }}>YOUR OFFER (₹)</label>
                <input 
                  type="number" 
                  className="dash-input" 
                  placeholder="Enter your price..." 
                  value={offerPrice} 
                  onChange={e => setOfferPrice(e.target.value)} 
                  style={{ width: '100%', padding: 12 }} 
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 10, color: 'var(--text-dim)', marginBottom: 6 }}>MESSAGE TO SELLER</label>
                <textarea 
                  className="dash-input" 
                  rows={3} 
                  placeholder="Why this price? Any trade items?" 
                  value={offerMsg} 
                  onChange={e => setOfferMsg(e.target.value)} 
                  style={{ width: '100%', padding: 12, resize: 'none' }} 
                />
              </div>
              
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button 
                  onClick={submitOffer} 
                  disabled={offering || !offerPrice} 
                  className="btn-cyber"
                >
                  {offering ? 'Transmitting...' : 'Send Offer'}
                </button>
                <button 
                  onClick={() => setBargainItem(null)} 
                  style={{ flex: 1, background: 'none', border: '1px solid var(--border)', color: 'var(--text-dim)', borderRadius: 8, cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' };
const inputStyle = { padding: '12px 14px', width: '100%', boxSizing: 'border-box' as any };

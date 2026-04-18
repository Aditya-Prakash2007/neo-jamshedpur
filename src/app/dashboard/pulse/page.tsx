'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';

type PulseItem = {
  _id: string;
  type: string;
  title: string;
  content: string;
  priority: string;
  createdAt: string;
  author: { _id: string; name: string; role: string };
};

export default function PulsePage() {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [posts, setPosts] = useState<PulseItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Draft form
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postType, setPostType] = useState('social');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    fetchPulse();
  }, []);

  useEffect(() => {
    if (socket) {
      const handleNewPost = (newPost: PulseItem) => {
        setPosts((prev) => {
          // Determine placement based on priority
          if (newPost.priority === 'critical') {
            return [newPost, ...prev]; // Push to top if it's a critical alert
          } else {
            // Find the last critical alert to insert underneath it, or just top if none
            const firstNonCriticalIdx = prev.findIndex(p => p.priority !== 'critical');
            if (firstNonCriticalIdx === -1) return [...prev, newPost]; // Everyone is critical, place at end? Actually, normally just sort by date.
            
            const newArray = [...prev];
            // Simple insert logic: just prepend it unless we want to strictly group. We will just prepend.
            newArray.splice(firstNonCriticalIdx === -1 ? 0 : firstNonCriticalIdx, 0, newPost);
            return newArray;
          }
        });
      };
      
      socket.on('pulse_update', handleNewPost);
      return () => {
        socket.off('pulse_update', handleNewPost);
      };
    }
  }, [socket]);

  async function fetchPulse() {
    try {
      const res = await fetch('/api/pulse');
      if (res.ok) setPosts(await res.json());
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) return;
    setIsPublishing(true);

    try {
      const res = await fetch('/api/pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent, type: postType }),
      });

      if (res.ok) {
        setPostTitle('');
        setPostContent('');
        setPostType('social');
      }
    } catch (err) {} finally {
      setIsPublishing(false);
    }
  }

  // Admin and Publishers only can post alerts/news
  const canPostAlert = user?.role === 'admin';
  const canPostNews = user?.role === 'admin' || user?.role === 'publisher';

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
           <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
             <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
                The Pulse
             </h1>
             {isConnected ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div className="live-dot blink-dot" style={{ background: 'var(--success)', boxShadow: '0 0 10px var(--success)' }} />
                  <span style={{ fontSize: 10, color: 'var(--success)' }}>SYNCED</span>
                </div>
             ) : (
                <div style={{ fontSize: 10, color: 'var(--danger)' }}>OFFLINE</div>
             )}
           </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            City-wide emergency alerts and social network.
          </p>
        </div>
      </div>

      {/* Composer */}
      {(user?.role === 'publisher' || user?.role === 'admin') && (
        <form className="cyber-card" onSubmit={handleSubmit} style={{ padding: 20, marginBottom: 30 }}>
         <input
            className="dash-input"
            placeholder="Broadcast a thought or event title..."
            value={postTitle}
            onChange={e => setPostTitle(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', marginBottom: 10, fontWeight: 700 }}
         />
         <textarea
            className="dash-input"
            rows={3}
            placeholder="Write the full broadcast content..."
            value={postContent}
            onChange={e => setPostContent(e.target.value)}
            style={{ width: '100%', padding: '10px 14px', resize: 'vertical' }}
         />
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              {canPostAlert && (
                <label style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', color: postType === 'alert' ? 'var(--danger)' : 'var(--text-dim)' }}>
                  <input type="radio" value="alert" checked={postType === 'alert'} onChange={e => setPostType(e.target.value)} style={{ accentColor: 'var(--danger)' }} />
                  Critical Alert
                </label>
              )}
              {canPostNews && (
                <label style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', color: postType === 'news' ? 'var(--indigo)' : 'var(--text-dim)' }}>
                  <input type="radio" value="news" checked={postType === 'news'} onChange={e => setPostType(e.target.value)} style={{ accentColor: 'var(--indigo)' }} />
                  Official News
                </label>
              )}
              <label style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', color: postType === 'social' ? 'var(--cyan)' : 'var(--text-dim)' }}>
                <input type="radio" value="social" checked={postType === 'social'} onChange={e => setPostType(e.target.value)} style={{ accentColor: 'var(--cyan)' }} />
                Social Feed
              </label>
            </div>
            <button type="submit" className="btn-cyber" disabled={isPublishing || !postTitle || !postContent} style={{ width: 'auto', padding: '6px 20px', fontSize: 11 }}>
              {isPublishing ? 'Transmitting' : 'Publish'}
            </button>
         </div>
        </form>
      )}

      {/* Feed */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading && <div style={{ color: 'var(--text-dim)' }}>Receiving global feed...</div>}
        
        {posts.map((p) => {
          const isAlert = p.type === 'alert' || p.priority === 'critical';
          const isNews = p.type === 'news';
          const cardClass = isAlert ? 'danger' : isNews ? 'indigo' : 'cyan';

          return (
            <div key={p._id} className="fade-in" style={{
              padding: 24, borderRadius: 12,
              background: `color-mix(in srgb, var(--${cardClass}) 3%, var(--bg-card))`,
              border: `1px solid color-mix(in srgb, var(--${cardClass}) 30%, transparent)`,
              boxShadow: isAlert ? `0 0 20px color-mix(in srgb, var(--danger) 15%, transparent)` : 'none'
            }}>
              {isAlert && (
                 <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--danger)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                   <span className="live-dot blink-dot" style={{ background: 'var(--danger)', boxShadow: '0 0 10px var(--danger)' }} />
                   CRITICAL PRIORITY ALARM
                 </div>
              )}
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: isAlert ? 'var(--danger)' : 'var(--text)', marginBottom: 8, lineHeight: 1.3 }}>
                  {p.title}
                </h3>
              </div>
              
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: 16 }}>
                {p.content}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>{p.author.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 6 }}>{p.author.role.toUpperCase()}</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                  {new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(p.createdAt).toLocaleDateString()}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}

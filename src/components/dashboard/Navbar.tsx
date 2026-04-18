'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';

import { useRouter } from 'next/navigation';

export function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node))
        setNotifOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleSearchSubmit(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && query.trim()) {
      router.push(`/dashboard/search?q=${encodeURIComponent(query.trim())}`);
    }
  }

  return (
    <header
      style={{
        height: 58,
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: 12,
        position: 'sticky',
        top: 0,
        zIndex: 100,
        flexShrink: 0,
      }}
    >
      {/* Search */}
      <div style={{ flex: 1, maxWidth: 440, position: 'relative' }}>
        <span
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-dim)',
            display: 'flex',
            pointerEvents: 'none',
          }}
        >
          <SearchIcon />
        </span>
        <input
          type="text"
          className="dash-input"
          placeholder="Search jobs, trades, alerts… (Press Enter)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleSearchSubmit}
          style={{ padding: '9px 14px 9px 36px' }}
          id="dashboard-search"
        />
      </div>

      <div style={{ flex: 1 }} />

      {/* Notifications */}
      <div ref={notifRef} style={{ position: 'relative' }}>
        <button
          id="notif-btn"
          onClick={() => setNotifOpen((o) => !o)}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            position: 'relative',
          }}
          aria-label="Notifications"
        >
          <BellIcon />
          <span
            style={{
              position: 'absolute',
              top: 7,
              right: 7,
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'var(--danger)',
              border: '1.5px solid var(--bg-secondary)',
            }}
          />
        </button>

        {notifOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              width: 300,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              overflow: 'hidden',
              zIndex: 200,
            }}
            id="notif-dropdown"
          >
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Notifications</span>
              <span style={{ fontSize: 10, color: 'var(--cyan)', fontWeight: 600, cursor: 'pointer' }}>Mark all read</span>
            </div>
            {[
              { icon: '⚠️', text: 'Security breach in Sector 7', time: '6m', color: 'var(--danger)' },
              { icon: '💼', text: 'New job listing: Cloud Engineer', time: '22m', color: 'var(--cyan)' },
              { icon: '⚡', text: 'Smart Grid Upgrade Completed', time: '1h', color: 'var(--success)' },
            ].map((n, i) => (
              <div
                key={i}
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border-subtle)',
                  display: 'flex',
                  gap: 10,
                  fontSize: 12,
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{n.icon}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ color: 'var(--text)', lineHeight: 1.4 }}>{n.text}</p>
                  <p style={{ color: 'var(--text-dim)', marginTop: 2 }}>{n.time} ago</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Menu */}
      <UserMenuInline />
    </header>
  );
}

/* Inline compact UserMenu for Navbar */
function UserMenuInline() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  if (!user) return null;

  const ROLE_COLORS: Record<string, string> = {
    citizen: '#3b82f6', employer: '#10b981', publisher: '#8b5cf6', admin: '#ef4444',
  };
  const initials = user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        id="user-menu-btn"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '5px 10px 5px 5px',
          color: 'var(--text)',
        }}
      >
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #00c9db, #0076a8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {user.avatarUrl ? (
            <Image src={user.avatarUrl} alt={user.name} width={30} height={30} style={{ objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 11, fontWeight: 800, color: '#0b0f19' }}>{initials}</span>
          )}
        </span>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1 }}>{user.name}</div>
          <div
            style={{
              fontSize: 9,
              fontWeight: 700,
              color: ROLE_COLORS[user.role] ?? '#6b7280',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginTop: 2,
            }}
          >
            {user.role}
          </div>
        </div>
        <span style={{ fontSize: 9, color: 'var(--text-dim)', marginLeft: 2 }}>▾</span>
      </button>

      {open && (
        <div
          id="user-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: 190,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            zIndex: 200,
          }}
        >
          <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
            <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>{user.name}</p>
            <p style={{ fontSize: 10.5, color: 'var(--text-dim)', marginTop: 2 }}>{user.email}</p>
          </div>
          {[
            { href: '/profile', label: '👤  Profile' },
            { href: '/settings', label: '⚙️  Settings' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{ display: 'block', padding: '10px 14px', fontSize: 12.5, color: 'var(--text-muted)' }}
            >
              {item.label}
            </a>
          ))}
          <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <button
              id="sign-out-btn"
              onClick={() => { setOpen(false); logout(); }}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '10px 14px', background: 'none', border: 'none',
                color: '#f87171', fontSize: 12.5,
              }}
            >
              🚪  Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={2}>
      <circle cx="7" cy="7" r="5" />
      <path d="M11 11l3 3" strokeLinecap="round" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg width="16" height="16" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M8 1a5 5 0 0 1 5 5v3l1.5 2h-13L3 9V6a5 5 0 0 1 5-5z" />
      <path d="M6.5 13a1.5 1.5 0 0 0 3 0" strokeLinecap="round" />
    </svg>
  );
}

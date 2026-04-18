'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';

const ROLE_LABELS: Record<string, string> = {
  citizen: 'Citizen',
  employer: 'Employer',
  publisher: 'Publisher',
  admin: 'Admin',
};

const ROLE_COLORS: Record<string, string> = {
  citizen: '#3b82f6',
  employer: '#10b981',
  publisher: '#8b5cf6',
  admin: '#ef4444',
};

export function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(255,255,255,0.07)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '40px',
          padding: '6px 14px 6px 6px',
          cursor: 'pointer',
          color: '#fff',
          transition: 'background 0.2s',
        }}
        aria-label="User menu"
        id="user-menu-trigger"
      >
        {/* Avatar */}
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            flexShrink: 0,
          }}
        >
          {user.avatarUrl ? (
            <Image src={user.avatarUrl} alt={user.name} width={34} height={34} style={{ objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{initials}</span>
          )}
        </span>

        {/* Name + Role badge */}
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1 }}>{user.name}</span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              borderRadius: 4,
              padding: '1px 6px',
              background: ROLE_COLORS[user.role] ?? '#64748b',
              color: '#fff',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {ROLE_LABELS[user.role] ?? user.role}
          </span>
        </span>

        <span style={{ fontSize: 10, opacity: 0.5, marginLeft: 2 }}>▾</span>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: 200,
            background: 'rgba(15,15,20,0.97)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: '8px 0',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            zIndex: 1000,
            backdropFilter: 'blur(20px)',
          }}
          id="user-menu-dropdown"
        >
          <div style={{ padding: '10px 16px 8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#fff' }}>{user.name}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: 'rgba(255,255,255,0.45)' }}>{user.email}</p>
          </div>
          <a
            href="/profile"
            style={{ display: 'block', padding: '10px 16px', color: 'rgba(255,255,255,0.75)', fontSize: 13, textDecoration: 'none' }}
            onClick={() => setOpen(false)}
          >
            👤  My Profile
          </a>
          <a
            href="/settings"
            style={{ display: 'block', padding: '10px 16px', color: 'rgba(255,255,255,0.75)', fontSize: 13, textDecoration: 'none' }}
            onClick={() => setOpen(false)}
          >
            ⚙️  Settings
          </a>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
            <button
              onClick={() => { setOpen(false); logout(); }}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '10px 16px',
                background: 'none',
                border: 'none',
                color: '#f87171',
                fontSize: 13,
                cursor: 'pointer',
              }}
              id="sign-out-btn"
            >
              🚪  Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

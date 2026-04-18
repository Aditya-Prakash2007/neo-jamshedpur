'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

type NavItem = {
  icon: React.ReactNode;
  label: string;
  href: string;
  badge?: string;
  badgeColor?: string;
};

const mainNav: NavItem[] = [
  { icon: <GridIcon />, label: 'Dashboard',  href: '/dashboard' },
  { icon: <BriefIcon />, label: 'Jobs',       href: '/dashboard/jobs' },
  { icon: <TradeIcon />, label: 'Trade',      href: '/dashboard/trade' },
  { icon: <PulseIcon />, label: 'The Pulse',  href: '/dashboard/pulse' },
];

const systemNav: NavItem[] = [
  {
    icon: <AlertIcon />,
    label: 'System Alerts',
    href: '/dashboard/alerts',
    badge: '12',
    badgeColor: '#ef4444',
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth(); // We need to import useAuth
  
  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  }

  // Inject dynamic links based on role
  const dynamicNav = [...mainNav];
  
  if (user?.role === 'citizen') {
    dynamicNav.push({ icon: <AlertIcon />, label: 'Upgrade Clearance', href: '/dashboard/role-request' });
  }

  if (user?.role === 'employer') {
    dynamicNav.push({ icon: <BriefIcon />, label: 'Post Job', href: '/dashboard/jobs/new', badge: 'Hire' });
  }

  if (user?.role === 'publisher') {
    dynamicNav.push({ icon: <PulseIcon />, label: 'Publish News', href: '/dashboard/pulse/new', badge: 'Live' });
  }
  
  if (user?.role === 'admin') {
    dynamicNav.push({ icon: <AlertIcon />, label: 'Admin Panel', href: '/dashboard/admin', badge: 'New' });
  }

  return (
    <aside
      style={{
        width: 224,
        minWidth: 224,
        height: '100vh',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        flexShrink: 0,
        overflowY: 'auto',
      }}
    >
      {/* ── Logo ── */}
      <div
        style={{
          padding: '18px 16px 14px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #00d9e8 0%, #0076a8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            flexShrink: 0,
            boxShadow: '0 0 16px rgba(0,245,255,0.35)',
          }}
        >
          🏙️
        </div>
        <div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: 'var(--cyan)',
              letterSpacing: '0.06em',
              lineHeight: 1,
              textShadow: '0 0 12px rgba(0,245,255,0.4)',
            }}
          >
            NEO-JSR
          </div>
          <div
            style={{
              fontSize: 8.5,
              color: 'var(--text-dim)',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              marginTop: 2,
            }}
          >
            Citizen Terminal
          </div>
        </div>
      </div>

      {/* ── Main Nav ── */}
      <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto' }}>
        {dynamicNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-link${isActive(item.href) ? ' active' : ''}`}
          >
            <span style={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: isActive(item.href) ? 1 : 0.6 }}>
              {item.icon}
            </span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && (
              <Badge label={item.badge} color={item.badgeColor} />
            )}
          </Link>
        ))}

        <div
          style={{
            height: 1,
            background: 'var(--border-subtle)',
            margin: '10px 4px',
          }}
        />

        <p
          style={{
            fontSize: 9.5,
            color: 'var(--text-dim)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '2px 12px 8px',
          }}
        >
          System
        </p>

        {systemNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-link${isActive(item.href) ? ' active' : ''}`}
          >
            <span style={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: 0.7 }}>
              {item.icon}
            </span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && (
              <Badge label={item.badge} color={item.badgeColor} />
            )}
          </Link>
        ))}
      </nav>

      {/* ── Status bar ── */}
      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div className="live-dot blink-dot" />
        <span style={{ fontSize: 11, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
          System Stable — ONLINE
        </span>
      </div>
    </aside>
  );
}

function Badge({ label, color }: { label: string; color?: string }) {
  const c = color ?? 'var(--cyan)';
  return (
    <span
      style={{
        fontSize: 9.5,
        fontWeight: 800,
        padding: '1px 6px',
        borderRadius: 20,
        background: color ? `${color}22` : 'rgba(0,245,255,0.14)',
        color: c,
        border: `1px solid ${color ? `${color}40` : 'rgba(0,245,255,0.3)'}`,
        letterSpacing: '0.04em',
        flexShrink: 0,
      }}
    >
      {label}
    </span>
  );
}

/* ── SVG Icons ── */
function GridIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <rect x="1" y="1" width="6" height="6" rx="1.5" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" />
    </svg>
  );
}
function BriefIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <rect x="1" y="5" width="14" height="10" rx="2" />
      <path d="M5 5V3.5A1.5 1.5 0 0 1 6.5 2h3A1.5 1.5 0 0 1 11 3.5V5" />
    </svg>
  );
}
function TradeIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M1 4h14M11 1l3 3-3 3M15 12H1M5 9l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function PulseIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M1 8h2l2-5 3 10 2-7 2 4h3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <rect x="1" y="8" width="3" height="6" rx="1" />
      <rect x="6.5" y="5" width="3" height="9" rx="1" />
      <rect x="12" y="2" width="3" height="12" rx="1" />
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg width="15" height="15" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={1.8}>
      <path d="M8 1l7 13H1L8 1z" strokeLinejoin="round" />
      <path d="M8 6v3M8 11v1" strokeLinecap="round" />
    </svg>
  );
}

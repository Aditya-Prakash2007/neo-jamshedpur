'use client';

import { useState, useEffect } from 'react';

/* ═══════════════════════════════════════════
   MOCK DATA
   ═══════════════════════════════════════════ */

const STATS = [
  {
    label: 'Active Jobs',
    value: 124,
    display: '124',
    change: '+18.7%',
    up: true,
    icon: '💼',
    color: 'var(--cyan)',
    sub: '26K live positions',
  },
  {
    label: 'Ongoing Trades',
    value: 67,
    display: '67',
    change: '+8.3%',
    up: true,
    icon: '⇄',
    color: 'var(--indigo)',
    sub: '₹1M+ total value',
  },
  {
    label: 'Critical Alerts',
    value: 12,
    display: '12',
    change: '-2',
    up: false,
    icon: '⚠',
    color: 'var(--danger)',
    sub: 'Plateau 83',
  },
  {
    label: 'City Stability',
    value: 96,
    display: '96%',
    change: null,
    up: true,
    icon: '◎',
    color: 'var(--success)',
    sub: 'EXCELLENT',
    badge: 'EXCELLENT',
  },
];

const RECENT_JOBS = [
  { id: 1, title: 'Network Infrastructure Update', code: 'THE-GU-1006', status: 'posted',    time: '3 min ago' },
  { id: 2, title: 'Traffic Signal Maintenance',    code: 'SINY-13057',  status: 'progress',  time: '10 min left' },
  { id: 3, title: 'Public Surveillance Setup',     code: 'DIND-1981',   status: 'completed', time: '12 hr ago' },
  { id: 4, title: 'Server Room Inspection',        code: 'DNU-3007',    status: 'completed', time: '3h ago' },
];

const ACTIVE_TRADES = [
  { name: 'Supply Chain Upgrade',         code: 'SUP-13506',  pct: 72,  status: 'moderate'  },
  { name: 'Urban Green Space Project',    code: 'PG-13083',   pct: 45,  status: 'pending'   },
  { name: 'Digital Payment System',       code: 'TRAY-GDOS',  pct: 100, status: 'profitable'},
  { name: 'Module G7 Assembly',           code: 'DPO1-14100', pct: 15,  status: 'cancelled' },
];

const PULSE_ITEMS = [
  {
    id: 1, icon: '⚠', type: 'alert',
    title: 'Security Breach Detected',
    sub: 'Main Data Center — Sector 7B. Response team deployed.',
    time: '6 min ago',
    color: 'var(--danger)',
  },
  {
    id: 2, icon: '⚡', type: 'update',
    title: 'Smart Grid Upgrade Completed',
    sub: 'City-wide power stability improved. All districts running nominal.',
    time: '22 min ago',
    color: 'var(--success)',
  },
  {
    id: 3, icon: '🌫', type: 'warning',
    title: 'Air Quality Alert Issued',
    sub: 'Industrial zone recording elevated PM2.5. Citizens advised to limit exposure.',
    time: '1 hr ago',
    color: 'var(--warning)',
  },
];

const JOB_DISTRIB = [
  { label: 'Posted',      pct: 45, color: 'var(--indigo)'  },
  { label: 'In Progress', pct: 80, color: 'var(--cyan)'    },
  { label: 'Complete',    pct: 25, color: 'var(--success)' },
];

const CITIZEN_ALERTS = [
  { icon: '⚙', text: '7 Technical Failures',   time: '6m ago',  color: 'var(--warning)' },
  { icon: '🚌', text: '3 Transport Disruptions', time: '1h ago',  color: 'var(--indigo)'  },
  { icon: '💧', text: '1 Water Supply Issue',    time: '2h ago',  color: 'var(--cyan)'    },
];

/* ═══════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════ */
function pctColor(pct: number) {
  if (pct >= 100) return 'var(--success)';
  if (pct >= 70)  return 'var(--cyan)';
  if (pct >= 40)  return 'var(--warning)';
  return 'var(--danger)';
}

function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ─ City grid cells: deterministic pattern ─ */
const GRID_CELLS = Array.from({ length: 96 }, (_, i) => {
  const v = ((i * 6271 + 1009) % 100) / 100;
  return v;
});

/* ═══════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════ */
export default function DashboardPage() {
  const [tradeTab, setTradeTab] = useState<'jobs' | 'trades'>('jobs');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        opacity: mounted ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
    >
      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Citizen Terminal
          </h1>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
            Neo Jamshedpur — Live city dashboard
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="live-dot blink-dot" />
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Live data</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          ROW 1  —  STATS
          ══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className="cyber-card fade-in"
            style={{ padding: 20, animationDelay: `${i * 70}ms` }}
          >
            {/* Icon + badge */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: `${s.color.replace('var(--', '').replace(')', '')}`.length > 0
                    ? `rgba(0,0,0,0)`
                    : 'transparent',
                  backgroundColor: `color-mix(in srgb, ${s.color} 15%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${s.color} 30%, transparent)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 18,
                }}
              >
                {s.icon}
              </div>

              {s.badge ? (
                <span style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--success)', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', padding: '2px 8px', borderRadius: 20, letterSpacing: '0.06em' }}>
                  {s.badge}
                </span>
              ) : s.change ? (
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: s.up ? 'var(--success)' : 'var(--danger)',
                  background: s.up ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                  padding: '2px 8px',
                  borderRadius: 20,
                }}>
                  {s.up ? '↑ ' : '↓ '}{s.change}
                </span>
              ) : null}
            </div>

            {/* Value */}
            <div style={{ fontSize: 30, fontWeight: 900, color: s.color, letterSpacing: '-0.03em', lineHeight: 1 }}>
              {s.display}
            </div>

            {/* Label + sub */}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{s.label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════
          ROW 2  —  RECENT JOBS + ACTIVE TRADES
          ══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* Recent Jobs */}
        <div className="cyber-card" style={{ padding: 20 }}>
          <SectionHeader title="Recent Jobs" right={
            <button style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px' }}>
              <SearchSVG /> Search
            </button>
          } />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {RECENT_JOBS.map((job) => (
              <div
                key={job.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid var(--border-subtle)',
                  transition: 'background 0.15s',
                }}
              >
                {/* Status icon */}
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: 'var(--bg-base)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, flexShrink: 0,
                }}>
                  {job.status === 'posted' ? '📋' : job.status === 'progress' ? '⚙️' : '✅'}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {job.title}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>{job.code}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                  <span className={`status-badge s-${job.status}`}>
                    {job.status === 'posted' ? 'Posted' : job.status === 'progress' ? 'In Progress' : 'Completed'}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>{job.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Trades */}
        <div className="cyber-card" style={{ padding: 20 }}>
          <SectionHeader title="Active Trades" right={
            <TabGroup tabs={['Jobs', 'Trades']} active={tradeTab === 'jobs' ? 'Jobs' : 'Trades'} onChange={(t) => setTradeTab(t === 'Jobs' ? 'jobs' : 'trades')} />
          } />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {ACTIVE_TRADES.map((trade) => (
              <div key={trade.code}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{trade.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 1 }}>{trade.code}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: pctColor(trade.pct) }}>{trade.pct}%</span>
                    <span className={`status-badge s-${trade.status}`}>{cap(trade.status)}</span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${trade.pct}%`,
                      background: `linear-gradient(90deg, ${pctColor(trade.pct)}, ${pctColor(trade.pct)}90)`,
                      boxShadow: `0 0 8px ${pctColor(trade.pct)}55`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          ROW 3  —  THE PULSE + ACTIVITY VIEW
          ══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

        {/* The Pulse */}
        <div className="cyber-card" style={{ padding: 20 }}>
          <SectionHeader
            title="The Pulse"
            titleExtra={<div className="live-dot blink-dot" style={{ marginLeft: 6 }} />}
            right={<TabGroup tabs={['Starred', 'Alerts']} active="Alerts" onChange={() => {}} />}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PULSE_ITEMS.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: `color-mix(in srgb, ${item.color} 6%, transparent)`,
                  border: `1px solid color-mix(in srgb, ${item.color} 22%, transparent)`,
                  transition: 'opacity 0.2s',
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    background: `color-mix(in srgb, ${item.color} 16%, transparent)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 15,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: item.color }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.45 }}>{item.sub}</div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)', flexShrink: 0, paddingTop: 2 }}>{item.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity View — City Grid */}
        <div className="cyber-card" style={{ padding: 20, overflow: 'hidden' }}>
          <SectionHeader
            title="Activity View"
            right={
              <div style={{ display: 'flex', gap: 6 }}>
                <button style={{ padding: '4px 9px', borderRadius: 7, fontSize: 11, fontWeight: 600, background: 'rgba(0,245,255,0.12)', border: '1px solid rgba(0,245,255,0.28)', color: 'var(--cyan)', cursor: 'pointer' }}>◉ Jobs</button>
                <button style={{ padding: '4px 9px', borderRadius: 7, fontSize: 11, fontWeight: 600, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer' }}>⋯ Configure</button>
              </div>
            }
          />
          <CityGrid cells={GRID_CELLS} />

          {/* Legend */}
          <div style={{ display: 'flex', gap: 14, marginTop: 12, flexWrap: 'wrap' }}>
            {[
              { color: '#00f5ff', label: 'High Activity' },
              { color: '#6366f1', label: 'Moderate' },
              { color: '#1e3a4a', label: 'Low' },
              { color: '#1f2937', label: 'Inactive' },
            ].map((l) => (
              <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: l.color }} />
                <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          ROW 4  —  JOB DISTRIB + SECTOR + ALERTS
          ══════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.8fr 1fr', gap: 14 }}>

        {/* Job Distribution */}
        <div className="cyber-card" style={{ padding: 20 }}>
          <SectionHeader title="Job Distribution" />
          <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start', marginTop: 4 }}>
            {JOB_DISTRIB.map((j) => (
              <div key={j.label} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: j.color }}>{j.pct}%</div>
                <div className="progress-bar" style={{ margin: '8px 0 6px' }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${j.pct}%`,
                      background: `linear-gradient(90deg, ${j.color}, ${j.color}80)`,
                      boxShadow: `0 0 6px ${j.color}66`,
                    }}
                  />
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{j.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Active Area */}
        <div
          className="cyber-card"
          style={{
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <p style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Most Active Area
          </p>

          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              border: '2.5px solid var(--cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 24px rgba(0,245,255,0.3), inset 0 0 18px rgba(0,245,255,0.06)',
              position: 'relative',
            }}
          >
            <div
              className="glow-pulse"
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: 'var(--cyan)',
              }}
            />
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--cyan)' }}>Sector 7-8</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Transition Zone</div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {['Subs', 'Trades', 'Events'].map((tab, i) => (
              <button
                key={tab}
                style={{
                  fontSize: 10.5,
                  fontWeight: i === 1 ? 700 : 400,
                  color: i === 1 ? 'var(--text)' : 'var(--text-dim)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '3px 6px',
                  borderBottom: i === 1 ? '1.5px solid var(--cyan)' : '1.5px solid transparent',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Citizen Alerts */}
        <div className="cyber-card" style={{ padding: 20 }}>
          <SectionHeader title="Citizen Alerts" right={
            <button style={{ fontSize: 11, color: 'var(--cyan)', background: 'rgba(0,245,255,0.08)', border: '1px solid rgba(0,245,255,0.22)', borderRadius: 7, padding: '4px 10px', cursor: 'pointer', fontWeight: 600 }}>
              View All
            </button>
          } />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {CITIZEN_ALERTS.map((alert, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 9,
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ fontSize: 16, color: alert.color }}>{alert.icon}</span>
                <span style={{ flex: 1, fontSize: 12.5, fontWeight: 600 }}>{alert.text}</span>
                <span style={{ fontSize: 10, color: 'var(--text-dim)', flexShrink: 0 }}>{alert.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   SHARED MICRO-COMPONENTS
   ═══════════════════════════════════════════ */

function SectionHeader({
  title,
  titleExtra,
  right,
}: {
  title: string;
  titleExtra?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <h2 style={{ fontSize: 14.5, fontWeight: 700, letterSpacing: '-0.01em' }}>{title}</h2>
        {titleExtra}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

function TabGroup({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: string;
  onChange: (t: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 5 }}>
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          style={{
            padding: '4px 10px',
            borderRadius: 7,
            fontSize: 11,
            fontWeight: active === t ? 700 : 500,
            background: active === t ? 'rgba(0,245,255,0.12)' : 'transparent',
            border: active === t ? '1px solid rgba(0,245,255,0.3)' : '1px solid var(--border)',
            color: active === t ? 'var(--cyan)' : 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function CityGrid({ cells }: { cells: number[] }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gap: 3,
        padding: 12,
        borderRadius: 10,
        background: 'radial-gradient(ellipse at 50% 50%, rgba(0,245,255,0.04) 0%, transparent 70%)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {cells.map((v, i) => {
        const color =
          v > 0.88 ? '#00f5ff' :
          v > 0.72 ? '#6366f1' :
          v > 0.50 ? '#1e3a4a' :
          '#1a2334';
        const glow = v > 0.88 ? '0 0 6px rgba(0,245,255,0.7)' : 'none';
        return (
          <div
            key={i}
            style={{
              height: 14,
              background: color,
              borderRadius: 2,
              boxShadow: glow,
              opacity: 0.65 + v * 0.35,
              transition: 'opacity 0.3s',
            }}
          />
        );
      })}
    </div>
  );
}

function SearchSVG() {
  return (
    <svg width="12" height="12" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth={2.2}>
      <circle cx="7" cy="7" r="5" />
      <path d="M11 11l3 3" strokeLinecap="round" />
    </svg>
  );
}

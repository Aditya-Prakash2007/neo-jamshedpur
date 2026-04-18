'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Login failed');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-bg">
      <div className="auth-card" style={{ maxWidth: 420, padding: '40px 36px' }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 54, height: 54, borderRadius: 14, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #00c9db 0%, #0076a8 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, boxShadow: '0 0 24px rgba(0,245,255,0.35)',
          }}>🏙️</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 5 }}>
            Sign in to{' '}
            <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>Neo Jamshedpur</span>
          </p>
        </div>

        {/* Google Button */}
        <a
          href="/api/auth/google"
          id="google-signin-btn"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 10, padding: '12px 20px', width: '100%',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 12, color: 'var(--text)',
            fontSize: 14.5, fontWeight: 600,
            textDecoration: 'none', boxSizing: 'border-box',
            transition: 'background 0.2s, border-color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
            e.currentTarget.style.borderColor = 'rgba(0,245,255,0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
          }}
        >
          <GoogleLogo />
          Continue with Google
        </a>

        {/* Divider */}
        <Divider />

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field id="login-email" label="EMAIL" type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
          <Field id="login-password" label="PASSWORD" type="password" placeholder="••••••••" value={password} onChange={setPassword} />

          {error && <ErrorBox msg={error} />}

          <button
            type="submit"
            id="login-submit-btn"
            disabled={loading}
            className="btn-cyber"
            style={{ marginTop: 2 }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: 13, color: 'var(--text-muted)' }}>
          Don&apos;t have an account?{' '}
          <Link href="/register" style={{ color: 'var(--cyan)', fontWeight: 700 }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ── Shared sub-components ── */
function Field({
  id, label, type, placeholder, value, onChange,
}: {
  id: string; label: string; type: string; placeholder: string;
  value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.06em' }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="dash-input"
        style={{ padding: '11px 14px' }}
        onFocus={(e) => (e.target.style.borderColor = 'rgba(0,245,255,0.55)')}
        onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
      />
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div style={{
      background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.28)',
      borderRadius: 9, padding: '10px 14px', fontSize: 12.5, color: '#fca5a5',
    }}>
      {msg}
    </div>
  );
}

function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0' }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      <span style={{ fontSize: 11, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>OR</span>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.65 32.09 29.19 35 24 35c-6.07 0-11-4.93-11-11s4.93-11 11-11c2.8 0 5.36 1.05 7.29 2.77l5.66-5.66C33.45 6.49 28.97 4 24 4 12.95 4 4 12.95 4 24s8.95 20 20 20 20-8.95 20-20c0-1.31-.14-2.59-.4-3.9z"/>
      <path fill="#FF3D00" d="M6.31 14.69l6.58 4.83C14.65 15.77 19.01 13 24 13c2.8 0 5.36 1.05 7.29 2.77l5.66-5.66C33.45 6.49 28.97 4 24 4 16.32 4 9.66 8.34 6.31 14.69z"/>
      <path fill="#4CAF50" d="M24 44c4.85 0 9.27-1.85 12.61-4.87l-5.82-4.92C28.98 35.67 26.59 36.5 24 36.5c-5.08 0-9.46-2.96-11.26-7.24l-6.54 5.04C9.51 39.45 16.27 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.87 2.41-2.5 4.45-4.56 5.88l5.82 4.92C41.43 37.85 44 32 44 24c0-1.31-.14-2.59-.4-3.9z"/>
    </svg>
  );
}

'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, TrendingUp, Check } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const FEATURES = [
  'AI-powered trend forecasting',
  'Region-specific market insights',
  'Color, silhouette & material data',
  'Pricing & demand analysis',
  'Risk & opportunity assessment',
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError('');

    const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (authErr) {
      setError(authErr.message);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  const fillDemo = () => {
    setEmail('demo@fashionai.com');
    setPassword('Demo@123');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>
      {/* ── LEFT PANEL ─────────────────────────────────── */}
      <div style={{
        flex: '0 0 55%', background: 'linear-gradient(135deg, #1e40af 0%, #0d9488 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem', color: '#fff', position: 'relative', overflow: 'hidden',
      }} className="hide-mobile">
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

        <div style={{ position: 'relative', maxWidth: 420 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.2)', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={24} color="#fff" />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>Aura Trend</span>
          </div>

          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem' }}>
            Predict Fashion Trends<br />with AI
          </h2>
          <p style={{ opacity: 0.85, fontSize: '1.0625rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>
            Know what will sell before you produce. Save time, reduce risk, and maximize profit.
          </p>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {FEATURES.map(f => (
              <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9375rem' }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Check size={13} />
                </div>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--bg-base)' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Mobile logo */}
          <div style={{ display: 'none', marginBottom: '1.5rem', justifyContent: 'center' }} className="show-mobile">
            <span className="brand-gradient" style={{ fontSize: '1.375rem', fontWeight: 800 }}>Aura Trend</span>
          </div>

          <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}><ThemeToggle showLabel /></div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '2rem' }}>
            Don&apos;t have an account? <Link href="/signup" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>Sign up free</Link>
          </p>

          {error && (
            <div className="alert-error" style={{ marginBottom: '1.25rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            <div>
              <label className="input-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="input-base"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="input-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  className="input-base"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  style={{ paddingRight: '2.75rem' }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex' }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div style={{ textAlign: 'right', marginTop: '0.375rem' }}>
                <a href="#" style={{ fontSize: '0.8125rem', color: '#0d9488', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</a>
              </div>
            </div>

            <button type="submit" disabled={loading || !email || !password} className="btn btn-primary btn-lg btn-full" style={{ marginTop: '0.25rem' }}>
              {loading ? <><span className="spinner" />Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div className="divider" style={{ margin: '1.5rem 0' }}>or</div>

          {/* Demo credentials */}
          <div className="alert-info" style={{ fontSize: '0.8125rem' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>🎯 Try Demo Account</div>
            <div>Email: <code style={{ background: 'var(--bg-surface)', padding: '0.1em 0.4em', borderRadius: '0.25rem' }}>demo@auratrend.ai</code></div>
            <div style={{ margin: '0.25rem 0' }}>Password: <code style={{ background: 'var(--bg-surface)', padding: '0.1em 0.4em', borderRadius: '0.25rem' }}>Demo@123</code></div>
            <button onClick={fillDemo} style={{ marginTop: '0.625rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--brand)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
              Fill credentials →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, TrendingUp, Check } from 'lucide-react';


const FEATURES = [
  'AI-powered trend forecasting',
  'Region-specific market insights',
  'Color, silhouette & material data',
  'Pricing & demand analysis',
  'Risk & opportunity assessment',
];

// Human-readable Supabase auth error messages
function friendlyError(msg: string): string {
  if (msg.includes('Invalid login credentials')) return 'Wrong email or password. Please check your credentials or sign up for a new account.';
  if (msg.includes('Email not confirmed')) return 'Please check your email and click the confirmation link before signing in.';
  if (msg.includes('too many requests')) return 'Too many login attempts. Please wait a minute and try again.';
  if (msg.includes('User not found')) return 'No account found with this email. Please sign up first.';
  return msg;
}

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

    const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
    
    if (authErr) {
      setError(friendlyError(authErr.message));
      setLoading(false);
      return;
    }

    // Ensure profile exists (upsert in case it was missed during signup)
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.user_metadata?.full_name || '',
        company_name: data.user.user_metadata?.company_name || '',
        plan: 'free',
        forecasts_limit: 1,
        forecasts_used_this_month: 0,
      }, { onConflict: 'id', ignoreDuplicates: true });
    }

    setLoading(false);
    router.push('/dashboard');
    router.refresh();
  };

  const fillDemo = () => {
    setEmail('anuragbarua771@gmail.com');
    setPassword('');
    setError('Use your own registered email and password. Or sign up if you haven\'t yet.');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* ── LEFT PANEL ─── */}
      <div style={{
        flex: '0 0 50%',
        background: 'linear-gradient(160deg, rgba(138,180,248,0.15) 0%, rgba(192,132,252,0.12) 50%, rgba(78,205,196,0.1) 100%)',
        backdropFilter: 'blur(32px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem', color: 'var(--text-primary)', position: 'relative', overflow: 'hidden',
      }} className="hide-mobile">
        <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'rgba(138,180,248,0.08)', filter: 'blur(50px)' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(192,132,252,0.08)', filter: 'blur(40px)' }} />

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

      {/* ── RIGHT PANEL ─── */}
      <div className="auth-panel" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative' }}>


        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Mobile logo */}
          <div style={{ marginBottom: '1.5rem' }} className="hide-mobile"></div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '2rem' }}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>
              Sign up free →
            </Link>
          </p>

          {error && (
            <div className="alert-error" style={{ marginBottom: '1.25rem' }}>
              {error}
              {error.includes('sign up') && (
                <div style={{ marginTop: '0.5rem' }}>
                  <Link href="/signup" style={{ color: 'var(--brand)', fontWeight: 700 }}>Create account →</Link>
                </div>
              )}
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
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div style={{ textAlign: 'right', marginTop: '0.375rem' }}>
                <a href="#" style={{ fontSize: '0.8125rem', color: 'var(--brand-teal)', fontWeight: 600, textDecoration: 'none' }}>
                  Forgot password?
                </a>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="btn btn-primary btn-lg btn-full"
              style={{ marginTop: '0.25rem' }}
            >
              {loading ? <><span className="spinner" />Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div className="divider" style={{ margin: '1.5rem 0' }}>or</div>

          {/* Quick help box */}
          <div className="alert-info" style={{ fontSize: '0.8125rem' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>🆕 New here?</div>
            <div style={{ marginBottom: '0.5rem' }}>Sign up free and get your first forecast instantly. Just <strong>৳129</strong> per extra forecast.</div>
            <Link
              href="/signup"
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', textDecoration: 'none' }}
            >
              Create Free Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

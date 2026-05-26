'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, TrendingUp, CheckCircle } from 'lucide-react';


function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'One uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'One number', ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#ef4444', '#f59e0b', '#10b981'];
  const labels = ['Weak', 'Medium', 'Strong'];

  if (!password) return null;
  return (
    <div style={{ marginTop: '0.5rem' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '0.375rem' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: '9999px', background: i < score ? colors[score - 1] : '#e5e7eb', transition: 'background 0.3s' }} />
        ))}
      </div>
      <div style={{ fontSize: '0.75rem', color: colors[score - 1] || '#6b7280', fontWeight: 600 }}>
        {score > 0 ? labels[score - 1] : ''}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {checks.map(c => (
          <li key={c.label} style={{ fontSize: '0.75rem', color: c.ok ? '#10b981' : '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {c.ok ? <CheckCircle size={12} /> : <span style={{ width: 12, height: 12, borderRadius: '50%', border: '1.5px solid #d1d5db', display: 'inline-block', flexShrink: 0 }} />}
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', companyName: '', email: '', password: '', confirmPassword: '' });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const isPasswordStrong = form.password.length >= 8 && /[A-Z]/.test(form.password) && /[0-9]/.test(form.password);
  const passwordsMatch = form.password === form.confirmPassword && form.confirmPassword.length > 0;
  const canSubmit = form.fullName.length >= 2 && form.email && isPasswordStrong && passwordsMatch && agreeTerms;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError('');

    const { data, error: authErr } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.fullName, company_name: form.companyName },
      },
    });
    setLoading(false);

    if (authErr) { setError(authErr.message); return; }

    const urlParams = new URLSearchParams(window.location.search);
    const planParam = urlParams.get('plan');
    let plan = 'free';
    let limit = 2;
    if (planParam === 'pro') { plan = 'pro'; limit = 5; }
    else if (planParam === 'studio') { plan = 'studio'; limit = 9999; }

    if (data.session) {
      // Create profile row immediately (no email confirmation required)
      await supabase.from('profiles').upsert({
        id: data.user!.id,
        email: form.email,
        full_name: form.fullName,
        company_name: form.companyName,
        plan: plan,
        forecasts_limit: limit,
        forecasts_used_this_month: 0,
        total_forecasts_created: 0,
      }, { onConflict: 'id', ignoreDuplicates: false });
      router.push('/dashboard');
    } else if (data.user) {
      // Email confirmation required — create profile anyway for when they confirm
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email: form.email,
        full_name: form.fullName,
        company_name: form.companyName,
        plan: plan,
        forecasts_limit: limit,
        forecasts_used_this_month: 0,
        total_forecasts_created: 0,
      }, { onConflict: 'id', ignoreDuplicates: false });
      setSuccess('Account created! ✅ Check your email for a confirmation link, then log in.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>
      {/* ── LEFT PANEL ─────────────────────────────────── */}
      <div style={{
        flex: '0 0 40%',
        background: 'linear-gradient(160deg, rgba(138,180,248,0.15) 0%, rgba(192,132,252,0.12) 50%, rgba(78,205,196,0.1) 100%)',
        backdropFilter: 'blur(32px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem', color: 'var(--text-primary)', position: 'relative', overflow: 'hidden',
      }} className="hide-mobile">
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 320, height: 320, borderRadius: '50%', background: 'rgba(138,180,248,0.08)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 260, height: 260, borderRadius: '50%', background: 'rgba(192,132,252,0.08)', filter: 'blur(40px)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
            <TrendingUp size={28} color="#fff" />
            <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>Aura Trend</span>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem' }}>
            Join forward-thinking designers<br />forecasting with AI
          </h2>
          <p style={{ opacity: 0.85, lineHeight: 1.7, fontSize: '1.0625rem' }}>
            Get started for free. 2 forecasts/month included. No credit card required.
          </p>
          <div style={{ marginTop: '2rem', padding: '1.25rem', background: 'rgba(255,255,255,0.12)', borderRadius: '0.75rem', backdropFilter: 'blur(4px)' }}>
            {['2 forecasts per month', 'Full AI trend reports', 'Color & silhouette data', 'Bangladesh market data'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', marginTop: '0.5rem', opacity: 0.9 }}>
                <CheckCircle size={15} /> {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────── */}
      <div className="auth-panel" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', overflowY: 'auto', position: 'relative' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '1.75rem' }}>
            Already have an account? <Link href="/login" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>

          {success && (
            <div className="alert-success" style={{ marginBottom: '1rem' }}>
              {success}
            </div>
          )}
          {error && (
            <div className="alert-error" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div>
                <label className="input-label" htmlFor="full-name">Full Name *</label>
                <input id="full-name" type="text" className="input-base" placeholder="Your name" value={form.fullName} onChange={set('fullName')} required minLength={2} />
              </div>
              <div>
                <label className="input-label" htmlFor="company-name">Brand / Company</label>
                <input id="company-name" type="text" className="input-base" placeholder="Your brand" value={form.companyName} onChange={set('companyName')} />
              </div>
            </div>

            <div>
              <label className="input-label" htmlFor="signup-email">Email Address *</label>
              <input id="signup-email" type="email" className="input-base" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>

            <div>
              <label className="input-label" htmlFor="signup-password">Password *</label>
              <div style={{ position: 'relative' }}>
                <input id="signup-password" type={showPw ? 'text' : 'password'} className="input-base" placeholder="At least 8 characters" value={form.password} onChange={set('password')} required style={{ paddingRight: '2.75rem' }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>

            <div>
              <label className="input-label" htmlFor="confirm-password">Confirm Password *</label>
              <div style={{ position: 'relative' }}>
                <input id="confirm-password" type={showConfirm ? 'text' : 'password'} className="input-base" placeholder="Confirm your password" value={form.confirmPassword} onChange={set('confirmPassword')} required style={{ paddingRight: '2.75rem', borderColor: form.confirmPassword && !passwordsMatch ? '#ef4444' : undefined }} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.confirmPassword && !passwordsMatch && (
                <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.375rem' }}>Passwords do not match</p>
              )}
            </div>

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
              <input type="checkbox" id="terms" checked={agreeTerms} onChange={e => setAgreeTerms(e.target.checked)} style={{ marginTop: '2px', accentColor: '#1e40af' }} />
              I agree to the{' '}
              <a href="#" style={{ color: '#1e40af', fontWeight: 600 }}>Terms & Conditions</a>{' '}and{' '}
              <a href="#" style={{ color: '#1e40af', fontWeight: 600 }}>Privacy Policy</a>
            </label>

            <button type="submit" disabled={loading || !canSubmit} className="btn btn-primary btn-lg btn-full">
              {loading ? <><span className="spinner" />Creating account…</> : 'Create Free Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

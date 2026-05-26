'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';

// Only this email is allowed into the admin panel.
const ADMIN_EMAIL = 'anuragbarua771@gmail.com';

export default function AdminLoginPage() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [magicLinkMode, setMagicLinkMode] = useState(false);
  const [isSettingNewPassword, setIsSettingNewPassword] = useState(false);
  const router = useRouter();

  import { useEffect } from 'react';
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsSettingNewPassword(true);
        setResetMode(false);
        setError('');
        setSuccessMsg('Authentication successful. Please enter your new password below.');
      }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (isSettingNewPassword) {
      // Update password using the active recovery session
      const { error } = await supabase.auth.updateUser({ password });
      setLoading(false);
      if (error) { setError(error.message); return; }
      setSuccessMsg('Password updated successfully! Redirecting...');
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1500);
      return;
    }

    if (magicLinkMode) {
      const { error } = await supabase.auth.signInWithOtp({
        email: ADMIN_EMAIL,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      setLoading(false);
      if (error) { setError(error.message); return; }
      setSuccessMsg('Magic link sent to ' + ADMIN_EMAIL + '. Click the link to instantly login.');
      setMagicLinkMode(false);
      return;
    }

    if (resetMode) {
      // Send password reset email
      const { error } = await supabase.auth.resetPasswordForEmail(ADMIN_EMAIL, {
        redirectTo: `${window.location.origin}/admin/login`,
      });
      setLoading(false);
      if (error) { setError(error.message); return; }
      setSuccessMsg('Password reset email sent to ' + ADMIN_EMAIL + '. Check your inbox.');
      setResetMode(false);
      return;
    }

    try {
      let { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      // Auto-signup fallback for the admin if the account doesn't exist yet
      if (error && error.message.includes('Invalid login credentials') && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        const signUpRes = await supabase.auth.signUp({ email, password });
        if (signUpRes.error) {
          if (signUpRes.error.message.includes('User already registered')) {
            setError('Wrong password. Use “Forgot Password” below to reset it.');
          } else {
            setError(signUpRes.error.message);
          }
          setLoading(false);
          return;
        }
        // Signup worked
        data = signUpRes.data;
        error = null;
      }

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          setError('Email not confirmed. Check your inbox for a confirmation link.');
        } else {
          setError(error.message || 'Wrong password. Use “Forgot Password” below to reset it.');
        }
        return;
      }
      if (data.session && data.user) {
        if (data.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
          await supabase.auth.signOut();
          setError('Access denied. This panel is restricted.');
          return;
        }
        await supabase.from('profiles').update({ plan: 'studio', forecasts_limit: 9999 }).eq('id', data.user.id);
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      position: 'relative',
      zIndex: 1,
    }}>

      {/* Extra local aurora orbs for the login page */}
      <div aria-hidden="true" style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '10%', left: '15%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(138,180,248,0.18) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'aurora-drift 18s ease-in-out infinite alternate',
        }} />
        <div style={{
          position: 'absolute', bottom: '15%', right: '10%',
          width: 420, height: 420, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(197,138,249,0.18) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'aurora-drift-2 22s ease-in-out infinite alternate',
        }} />
      </div>

      {/* Card */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 460,
      }}>

        {/* Logo / Brand */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 60, height: 60, borderRadius: '1rem', marginBottom: '1rem',
            background: 'linear-gradient(135deg, rgba(138,180,248,0.2), rgba(197,138,249,0.2))',
            border: '1px solid rgba(138,180,248,0.3)',
            backdropFilter: 'blur(12px)',
          }}>
            <ShieldCheck size={28} color="var(--brand)" />
          </div>
          <h1 className="brand-gradient" style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.375rem' }}>
            Aura Trend
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600 }}>
            Admin Console
          </p>
        </div>

        {/* Glass panel */}
        <div style={{
          background: 'var(--bg-card-glass)',
          backdropFilter: 'blur(32px) saturate(180%)',
          WebkitBackdropFilter: 'blur(32px) saturate(180%)',
          border: '1px solid var(--border)',
          borderRadius: '1.5rem',
          padding: '2.5rem',
          boxShadow: 'var(--shadow-lg), inset 0 1px 0 rgba(255,255,255,0.06)',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Subtle inner glow */}
          <div aria-hidden="true" style={{
            position: 'absolute', top: -60, right: -60,
            width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(138,180,248,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>
            {isSettingNewPassword ? 'Set New Password' : resetMode ? 'Reset Credentials' : magicLinkMode ? 'Magic Link Login' : 'Sign In to Dashboard'}
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
            {isSettingNewPassword ? 'Enter a new password for the console.' : resetMode ? 'A recovery link will be sent to the owner address.' : magicLinkMode ? 'Receive a secure login link via email.' : 'Restricted access. Authorised personnel only.'}
          </p>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Email - hidden when setting new password */}
            {!isSettingNewPassword && (
            <div>
              <label htmlFor="email" className="input-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="var(--text-muted)" style={{
                  position: 'absolute', left: 14, top: '50%',
                  transform: 'translateY(-50%)', pointerEvents: 'none',
                }} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-base"
                  placeholder="admin@example.com"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            </div>
            )}

            {/* Password — hidden when requesting reset or magic link, but shown when setting new password */}
            {(!resetMode && !magicLinkMode || isSettingNewPassword) && (
            <div>
              <label htmlFor="password" className="input-label">{isSettingNewPassword ? 'New Password' : 'Password'}</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="var(--text-muted)" style={{
                  position: 'absolute', left: 14, top: '50%',
                  transform: 'translateY(-50%)', pointerEvents: 'none',
                }} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required={!resetMode}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-base"
                  placeholder="••••••••••"
                  style={{ paddingLeft: '2.5rem', paddingRight: '3rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 14, top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', display: 'flex', alignItems: 'center',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            )}

            {/* Error */}
            {error && (
              <div className="alert-error" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Success */}
            {successMsg && (
              <div className="alert-success" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg btn-full"
              style={{ marginTop: '0.25rem' }}
            >
              {loading ? (
                <><span className="spinner" /> {isSettingNewPassword ? 'Updating…' : resetMode || magicLinkMode ? 'Sending email…' : 'Processing…'}</>
              ) : isSettingNewPassword ? (
                <><Lock size={18} /> Update Password</>
              ) : resetMode ? (
                <><Sparkles size={18} /> Send Password Reset Email</>
              ) : magicLinkMode ? (
                <><Sparkles size={18} /> Send Magic Link</>
              ) : (
                <><Lock size={18} /> Authorize Access</>
              )}
            </button>
          </form>

          {/* Forgot password / Magic link toggle */}
          {!isSettingNewPassword && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button
              onClick={() => { setMagicLinkMode(!magicLinkMode); setResetMode(false); setError(''); setSuccessMsg(''); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--text-muted)', transition: 'color 0.15s', fontFamily: 'inherit' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              {magicLinkMode ? '← Back to password sign in' : 'No password? Send a Magic Link ✨'}
            </button>
            {!magicLinkMode && (
              <button
                onClick={() => { setResetMode(!resetMode); setMagicLinkMode(false); setError(''); setSuccessMsg(''); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--text-muted)', transition: 'color 0.15s', fontFamily: 'inherit' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                {resetMode ? '← Back to sign in' : 'Forgot password? Reset via email →'}
              </button>
            )}
          </div>
          )}
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          © 2026 Aura Trend · Restricted Console
        </p>
      </div>
    </div>
  );
}

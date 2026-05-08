'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { TrendingUp, Plus, History, Settings, LogOut, ChevronRight, Trash2, Eye, AlertCircle, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

// ── Types ────────────────────────────────────────────────────────────────────
interface Profile {
  full_name: string;
  company_name: string;
  email: string;
  plan: 'free' | 'pro' | 'studio';
  forecasts_used_this_month: number;
  forecasts_limit: number;
}

interface Forecast {
  id: string;
  season: string;
  region: string;
  segment: string;
  age_group: string;
  occasion: string;
  created_at: string;
  forecast_results?: { overall_confidence: number; dominant_color: string; hero_silhouette: string }[];
}

const SEASONS = ['Summer 2026', 'Fall 2026', 'Winter 2026', 'Spring 2027', 'Summer 2027', 'Fall 2027', 'Winter 2027'];
const REGIONS = ['Bangladesh', 'India', 'Pakistan', 'Global'];
const SEGMENTS = [{ v: 'mass-market', l: 'Mass-Market' }, { v: 'premium', l: 'Premium' }, { v: 'luxury', l: 'Luxury' }];
const AGE_GROUPS = ['13-19', '20-35', '35-50', '50+'];
const OCCASIONS = [{ v: 'casual', l: 'Casual' }, { v: 'formal', l: 'Formal' }, { v: 'streetwear', l: 'Streetwear' }, { v: 'traditional', l: 'Traditional' }, { v: 'sports', l: 'Sports' }];

// ── Small helpers ─────────────────────────────────────────────────────────────
function PlanBar({ profile }: { profile: Profile }) {
  const used = profile.forecasts_used_this_month;
  const limit = profile.forecasts_limit;
  const pct = Math.min(100, (used / limit) * 100);
  const planColors: Record<string, string> = { free: '#6b7280', pro: '#1e40af', studio: '#7c3aed' };
  return (
    <div className="plan-bar">
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: planColors[profile.plan], background: '#e5e7eb', padding: '0.2rem 0.75rem', borderRadius: '9999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{profile.plan}</span>
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem' }}>Forecasts used: <strong>{used}/{limit}</strong></div>
          <div style={{ height: 6, background: '#e5e7eb', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: pct >= 100 ? '#ef4444' : '#1e40af', borderRadius: '9999px', transition: 'width 0.5s ease' }} />
          </div>
        </div>
        {profile.plan === 'free' && (
          <Link href="/pricing" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--brand)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            Upgrade to Pro <ChevronRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}

function ConfBadge({ v }: { v: number }) {
  const pct = Math.round(v * 100);
  const color = pct >= 85 ? '#10b981' : pct >= 70 ? '#f59e0b' : '#ef4444';
  return <span style={{ fontSize: '0.75rem', fontWeight: 700, color, background: color + '18', padding: '0.15rem 0.5rem', borderRadius: '9999px' }}>{pct}%</span>;
}

// ── TABS ─────────────────────────────────────────────────────────────────────
function NewForecastTab({ profile, onCreated }: { profile: Profile; onCreated: (id: string) => void }) {
  const [form, setForm] = useState({ season: 'Summer 2027', region: 'Bangladesh', segment: 'premium', ageGroup: '20-35', occasion: 'casual', additionalContext: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const canUse = profile.forecasts_used_this_month < profile.forecasts_limit;

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUse) return;
    setLoading(true); setError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch('/api/generate-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to generate forecast');
      onCreated(json.forecastId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const sel = (id: string, label: string, options: { v: string; l: string }[] | string[], val: string, key: string) => (
    <div>
      <label className="input-label" htmlFor={id}>{label}</label>
      <select id={id} className="input-base" value={val} onChange={e => set(key, e.target.value)}>
        {options.map(o => typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937', marginBottom: '0.5rem' }}>Create New Forecast</h2>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>Configure your parameters and our AI will generate a comprehensive trend report.</p>

      {!canUse && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '0.625rem', padding: '1rem', color: '#991b1b', display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', alignItems: 'flex-start' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>You&apos;ve used all your forecasts this month. <Link href="/pricing" style={{ color: '#1e40af', fontWeight: 700 }}>Upgrade to Pro</Link> for more.</div>
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '0.625rem', padding: '0.875rem', color: '#991b1b', marginBottom: '1.25rem', fontSize: '0.875rem' }}>{error}</div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {sel('season', 'Season *', SEASONS, form.season, 'season')}
          {sel('region', 'Region *', REGIONS, form.region, 'region')}
          {sel('segment', 'Market Segment *', SEGMENTS, form.segment, 'segment')}
          {sel('ageGroup', 'Target Age Group *', AGE_GROUPS.map(v => ({ v, l: v })), form.ageGroup, 'ageGroup')}
          {sel('occasion', 'Occasion *', OCCASIONS, form.occasion, 'occasion')}
        </div>

        <div>
          <label className="input-label" htmlFor="ctx">Additional Context <span style={{ fontWeight: 400, color: '#9ca3af' }}>(optional)</span></label>
          <textarea id="ctx" className="input-base" placeholder="e.g., sustainable focus, modest wear, luxury fusion, export market…" value={form.additionalContext}
            onChange={e => set('additionalContext', e.target.value)}
            style={{ minHeight: 100, resize: 'vertical' }} maxLength={500} />
          <div style={{ textAlign: 'right', fontSize: '0.75rem', color: '#9ca3af' }}>{form.additionalContext.length}/500</div>
        </div>

        <button type="submit" disabled={loading || !canUse} className="btn btn-primary btn-lg btn-full">
          {loading ? (
            <><span className="spinner" /> Generating Forecast… (30–60s)</>
          ) : (
            <><Sparkles size={18} /> Generate AI Forecast</>
          )}
        </button>
      </form>
    </div>
  );
}

function HistoryTab({ forecasts, onDelete, onView }: { forecasts: Forecast[]; onDelete: (id: string) => void; onView: (id: string) => void }) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this forecast? This cannot be undone.')) return;
    setDeleting(id);
    await supabase.from('forecasts').delete().eq('id', id);
    onDelete(id);
    setDeleting(null);
  };

  if (forecasts.length === 0) return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <History size={48} color="#d1d5db" style={{ margin: '0 auto 1rem' }} />
      <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>No forecasts yet</h3>
      <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>Create your first AI forecast to see it here.</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem 0' }}>
      {forecasts.map(f => {
        const result = f.forecast_results?.[0];
        return (
          <div key={f.id} className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1f2937' }}>{f.season} – {f.region}</span>
                <span style={{ fontSize: '0.75rem', background: '#dbeafe', color: '#1e40af', padding: '0.15rem 0.625rem', borderRadius: '9999px', fontWeight: 600, textTransform: 'capitalize' }}>{f.segment}</span>
                <span style={{ fontSize: '0.75rem', background: '#f3f4f6', color: '#374151', padding: '0.15rem 0.625rem', borderRadius: '9999px', fontWeight: 600 }}>Age {f.age_group}</span>
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                {new Date(f.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                {result?.hero_silhouette && <> · <strong>{result.hero_silhouette}</strong></>}
                {result?.overall_confidence && <> · <ConfBadge v={result.overall_confidence} /></>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => onView(f.id)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Eye size={14} /> View
              </button>
              <button onClick={() => handleDelete(f.id)} disabled={deleting === f.id} className="btn btn-ghost btn-sm" style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Trash2 size={14} /> {deleting === f.id ? '…' : 'Delete'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SettingsTab({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: profile.full_name, company_name: profile.company_name });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const save = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('profiles').update(form).eq('id', user.id);
    setSaving(false); setMsg('Saved!');
    setTimeout(() => setMsg(''), 2500);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div style={{ maxWidth: 560, padding: '2rem 0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937', marginBottom: '2rem' }}>Account Settings</h2>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#1f2937', marginBottom: '1rem' }}>Profile</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div><label className="input-label">Full Name</label><input className="input-base" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} /></div>
          <div><label className="input-label">Company / Brand</label><input className="input-base" value={form.company_name} onChange={e => setForm(p => ({ ...p, company_name: e.target.value }))} /></div>
          <div><label className="input-label">Email</label><input className="input-base" value={profile.email} disabled style={{ background: '#f9fafb', cursor: 'not-allowed' }} /></div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button onClick={save} disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save Changes'}</button>
            {msg && <span style={{ color: '#10b981', fontWeight: 600, fontSize: '0.875rem' }}>✓ {msg}</span>}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#1f2937', marginBottom: '1rem' }}>Billing</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>Plan: {profile.plan}</div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>{profile.forecasts_used_this_month}/{profile.forecasts_limit} forecasts used this month</div>
          </div>
          {profile.plan === 'free' && <Link href="/pricing" className="btn btn-primary btn-sm">Upgrade to Pro</Link>}
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem', borderColor: '#fca5a5' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: '#991b1b', marginBottom: '1rem' }}>Danger Zone</h3>
        <button onClick={signOut} className="btn btn-ghost" style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────────────────
type Tab = 'new' | 'history' | 'settings';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [tab, setTab] = useState<Tab>('new');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }

    const [{ data: prof }, { data: fc }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('forecasts').select('*, forecast_results(overall_confidence, dominant_color, hero_silhouette)').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);

    if (!prof) { router.push('/login'); return; }
    setProfile({ ...prof, email: user.email! });
    setForecasts(fc || []);
    setLoading(false);
  }, [router]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleForecastCreated = (id: string) => {
    loadData();
    router.push(`/forecast/${id}`);
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner spinner-dark" style={{ margin: '0 auto 1rem', width: 36, height: 36, borderWidth: 3 }} />
        <p style={{ color: '#6b7280' }}>Loading your dashboard…</p>
      </div>
    </div>
  );

  const TABS: { id: Tab; label: string; Icon: typeof Plus }[] = [
    { id: 'new', label: 'New Forecast', Icon: Plus },
    { id: 'history', label: `History (${forecasts.length})`, Icon: History },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-surface)' }}>
      {/* ── Header ─────────────────────────────────────── */}
      <header style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <TrendingUp size={22} color="#1e40af" />
            <span className="brand-gradient" style={{ fontWeight: 800, fontSize: '1.125rem' }}>Aura Trend</span>
            <span style={{ color: '#d1d5db' }}>|</span>
            <span style={{ color: '#6b7280', fontWeight: 500 }}>Dashboard</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ThemeToggle showLabel />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {profile?.full_name || profile?.email}
            </span>
            <button onClick={async () => { await supabase.auth.signOut(); router.push('/'); }} className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* ── Plan bar ───────────────────────────────────── */}
      {profile && <PlanBar profile={profile} />}

      {/* ── Tabs ───────────────────────────────────────── */}
      <div style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem' }}>
          <nav className="tab-nav">
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={`tab-btn${tab === id ? ' active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────── */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem 4rem', background: 'var(--bg-base)' }}>
        {profile && tab === 'new' && <NewForecastTab profile={profile} onCreated={handleForecastCreated} />}
        {tab === 'history' && <HistoryTab forecasts={forecasts} onDelete={id => setForecasts(p => p.filter(f => f.id !== id))} onView={id => router.push(`/forecast/${id}`)} />}
        {profile && tab === 'settings' && <SettingsTab profile={profile} />}
      </main>
    </div>
  );
}

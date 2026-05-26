'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { TrendingUp, Plus, History, Settings, LogOut, ChevronRight, Trash2, Eye, AlertCircle, Sparkles, User, Building2 } from 'lucide-react';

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

const PLAN_LIMITS: Record<string, number> = { free: 1, pro: 3, studio: 999 };
const SEASONS = ['Summer 2026', 'Fall 2026', 'Winter 2026', 'Spring 2027', 'Summer 2027', 'Fall 2027', 'Winter 2027'];
const REGIONS = ['Bangladesh', 'India', 'Pakistan', 'Global'];
const SEGMENTS = [{ v: 'mass-market', l: 'Mass-Market' }, { v: 'premium', l: 'Premium' }, { v: 'luxury', l: 'Luxury' }];
const AGE_GROUPS = ['13-19', '20-35', '35-50', '50+'];
const OCCASIONS = [{ v: 'casual', l: 'Casual' }, { v: 'formal', l: 'Formal' }, { v: 'streetwear', l: 'Streetwear' }, { v: 'traditional', l: 'Traditional' }, { v: 'sports', l: 'Sports' }];

const PLAN_COLOR: Record<string, string> = { free: '#6b7280', pro: 'var(--brand)', studio: '#7c3aed' };

function ConfBadge({ v }: { v: number }) {
  const pct = Math.round(v * 100);
  const color = pct >= 85 ? 'var(--success)' : pct >= 70 ? 'var(--warning)' : 'var(--error)';
  return (
    <span style={{ fontSize: '0.75rem', fontWeight: 700, color, background: pct >= 85 ? 'var(--success-alpha-15)' : pct >= 70 ? 'var(--warning-alpha-15)' : 'var(--error-alpha-15)', padding: '0.15rem 0.5rem', borderRadius: '9999px' }}>
      {pct}%
    </span>
  );
}

function PlanBar({ profile, historyCount }: { profile: Profile; historyCount: number }) {
  const used = profile.plan === 'free' ? Math.max(profile.forecasts_used_this_month, historyCount) : profile.forecasts_used_this_month;
  const limit = profile.forecasts_limit;
  const pct = Math.min(100, (used / limit) * 100);
  const barColor = pct >= 100 ? 'var(--error)' : 'var(--brand)';
  return (
    <div className="plan-bar">
      <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'white', background: PLAN_COLOR[profile.plan], padding: '0.35rem 0.85rem', borderRadius: '9999px', textTransform: 'uppercase', letterSpacing: '0.05em', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          {profile.plan === 'pro' ? 'PRO' : profile.plan}
        </span>
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            Forecasts used: <strong style={{ color: 'var(--text-primary)' }}>{used}/{limit}</strong>
          </div>
          <div style={{ height: 6, background: 'var(--border)', borderRadius: '9999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: '9999px', transition: 'width 0.5s ease' }} />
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

// ── TAB 1: New Forecast ───────────────────────────────────────────────────────
function NewForecastTab({ profile, historyCount, onCreated }: { profile: Profile; historyCount: number; onCreated: (id: string) => void }) {
  const [form, setForm] = useState({ season: 'Summer 2027', region: 'Bangladesh', segment: 'premium', ageGroup: '20-35', occasion: 'casual', additionalContext: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const used = profile.plan === 'free' ? Math.max(profile.forecasts_used_this_month, historyCount) : profile.forecasts_used_this_month;
  const canUse = used < profile.forecasts_limit;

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
      {/* Loading Overlay */}
      {loading && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 5, 10, 0.85)', backdropFilter: 'blur(12px)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 80, height: 80, position: 'relative', marginBottom: '2rem' }}>
            <div style={{ position: 'absolute', inset: 0, border: '4px solid rgba(138,180,248,0.2)', borderRadius: '50%' }} />
            <div style={{ position: 'absolute', inset: 0, border: '4px solid var(--brand)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <Sparkles style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--brand)' }} size={32} />
          </div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #fff, #a0aec0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Synthesizing Intelligence
          </h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 400, textAlign: 'center', fontSize: '0.9rem', lineHeight: 1.5 }}>
            Aura AI is aggregating data from WGSN, Vogue, Reddit, and global trend signals. This takes about 30–60 seconds...
          </p>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Create New Forecast</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Configure your parameters and our AI will generate a comprehensive trend report.</p>
        </div>
        <Link href="/forecast/demo" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--brand-alpha-10)' }}>
          <Eye size={16} /> View Sample Report
        </Link>
      </div>

      {!canUse && (
        <div className="alert-error" style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', alignItems: 'flex-start' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>You&apos;ve used all your forecasts this month. <Link href="/pricing" style={{ color: 'var(--brand)', fontWeight: 700 }}>Upgrade to Pro</Link> for more.</div>
        </div>
      )}

      {error && <div className="alert-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {sel('season', 'Season *', SEASONS, form.season, 'season')}
          {sel('region', 'Region *', REGIONS, form.region, 'region')}
          {sel('segment', 'Market Segment *', SEGMENTS, form.segment, 'segment')}
          {sel('ageGroup', 'Target Age Group *', AGE_GROUPS.map(v => ({ v, l: v })), form.ageGroup, 'ageGroup')}
          {sel('occasion', 'Occasion *', OCCASIONS, form.occasion, 'occasion')}
        </div>

        <div>
          <label className="input-label" htmlFor="ctx">Additional Context <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span></label>
          <textarea id="ctx" className="input-base"
            placeholder="e.g., sustainable focus, modest wear, luxury fusion, export market…"
            value={form.additionalContext}
            onChange={e => set('additionalContext', e.target.value)}
            style={{ minHeight: 100, resize: 'vertical' }} maxLength={500} />
          <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{form.additionalContext.length}/500</div>
        </div>

        <div className="card" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>What you&apos;ll get:</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Color palette · Silhouettes · Materials · Pricing strategy · Demand forecast · Risks & Opportunities
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', flexShrink: 0 }}>
            {profile.forecasts_limit - used} forecast{profile.forecasts_limit - used !== 1 ? 's' : ''} remaining
          </div>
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

// ── TAB 2: History ─────────────────────────────────────────────────────────────
function HistoryTab({ forecasts, onDelete, onView }: { forecasts: Forecast[]; onDelete: (id: string) => void; onView: (id: string) => void }) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = forecasts.filter(f => {
    const q = search.toLowerCase();
    return !q || f.season.toLowerCase().includes(q) || f.region.toLowerCase().includes(q) || f.segment.toLowerCase().includes(q);
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this forecast? This cannot be undone.')) return;
    setDeleting(id);
    await supabase.from('forecasts').delete().eq('id', id);
    onDelete(id);
    setDeleting(null);
  };

  return (
    <div style={{ padding: '1.5rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Forecast History</h2>
        <input
          className="input-base"
          placeholder="Search by season, region, segment…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 280 }}
        />
      </div>

      {forecasts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <History size={48} color="var(--border)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No forecasts yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Create your first AI forecast to see it here.</p>
        </div>
      )}

      {filtered.length === 0 && forecasts.length > 0 ? (
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '3rem 1rem' }}>No forecasts match your search.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Demo Forecast Card */}
          <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', border: '1px solid var(--brand-alpha-30)', background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(138,180,248,0.05) 100%)' }}>
            <div style={{ width: 12, height: 44, borderRadius: '0.375rem', background: 'var(--brand)', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>Sample Forecast Report</span>
                <span style={{ fontSize: '0.75rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', padding: '0.15rem 0.625rem', borderRadius: '9999px', fontWeight: 600 }}>Demo</span>
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Click to see what your AI forecast will look like.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => onView('demo')} className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Eye size={14} /> View Sample
              </button>
            </div>
          </div>

          {filtered.map(f => {
            const result = f.forecast_results?.[0];
            return (
              <div key={f.id} className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {result?.dominant_color && (
                  <div style={{ width: 12, height: 44, borderRadius: '0.375rem', background: result.dominant_color, flexShrink: 0 }} title={`Dominant color: ${result.dominant_color}`} />
                )}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{f.season} – {f.region}</span>
                    <span style={{ fontSize: '0.75rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', padding: '0.15rem 0.625rem', borderRadius: '9999px', fontWeight: 600, textTransform: 'capitalize' }}>{f.segment}</span>
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', color: 'var(--text-secondary)', padding: '0.15rem 0.625rem', borderRadius: '9999px', fontWeight: 600 }}>Age {f.age_group}</span>
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', color: 'var(--text-muted)', padding: '0.15rem 0.625rem', borderRadius: '9999px', textTransform: 'capitalize' }}>{f.occasion}</span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    {new Date(f.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    {result?.hero_silhouette && <> · <strong style={{ color: 'var(--text-primary)' }}>{result.hero_silhouette}</strong></>}
                    {result?.overall_confidence && <> · <ConfBadge v={result.overall_confidence} /></>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => onView(f.id)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Eye size={14} /> View
                  </button>
                  <button onClick={() => handleDelete(f.id)} disabled={deleting === f.id} className="btn btn-ghost btn-sm" style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                    <Trash2 size={14} /> {deleting === f.id ? '…' : 'Delete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── TAB 3: Settings ────────────────────────────────────────────────────────────
function SettingsTab({ profile, forecasts }: { profile: Profile; forecasts: Forecast[] }) {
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
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '2rem' }}>Account Settings</h2>

      {/* Profile */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={16} color="var(--brand)" /> Profile
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="input-label">Full Name</label>
            <input className="input-base" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Your full name" />
          </div>
          <div>
            <label className="input-label">Company / Brand</label>
            <input className="input-base" value={form.company_name} onChange={e => setForm(p => ({ ...p, company_name: e.target.value }))} placeholder="Your fashion brand" />
          </div>
          <div>
            <label className="input-label">Email</label>
            <input className="input-base" value={profile.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button onClick={save} disabled={saving} className="btn btn-primary">{saving ? 'Saving…' : 'Save Changes'}</button>
            {msg && <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.875rem' }}>✓ {msg}</span>}
          </div>
        </div>
      </div>


      {/* Appearance */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Appearance</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>Theme</div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>Aurora dark theme — always on.</div>
          </div>
          <span style={{ fontSize: '0.8125rem', color: 'var(--brand)', fontWeight: 600, background: 'var(--brand-alpha-10)', padding: '0.35rem 0.875rem', borderRadius: '9999px', border: '1px solid var(--brand-alpha-20)' }}>🌌 Aurora Dark</span>
        </div>
      </div>

      {/* Billing */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building2 size={16} color="var(--brand)" /> Billing
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 600, textTransform: 'capitalize', color: 'var(--text-primary)' }}>Plan: {profile.plan}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{profile.plan === 'free' ? Math.max(profile.forecasts_used_this_month, forecasts.length) : profile.forecasts_used_this_month}/{profile.forecasts_limit} forecasts used this month</div>
          </div>
          {profile.plan === 'free' && <Link href="/pricing" className="btn btn-primary btn-sm">Upgrade to Pro</Link>}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ padding: '1.5rem', borderColor: 'var(--error-alpha-35)' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--error)', marginBottom: '1rem' }}>Danger Zone</h3>
        <button onClick={signOut} className="btn btn-ghost" style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const loadData = useCallback(async () => {
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) { router.push('/login'); return; }

    const [{ data: prof, error: profErr }, { data: fc }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('forecasts')
        .select('*, forecast_results(overall_confidence, dominant_color, hero_silhouette)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    if (!prof || profErr) {
      const { data: newProf } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          full_name: user.user_metadata?.full_name || '',
          company_name: user.user_metadata?.company_name || '',
          plan: 'free',
          forecasts_limit: 2,
          forecasts_used_this_month: 0,
          total_forecasts_created: 0,
        }, { onConflict: 'id' })
        .select('*')
        .single();

      setProfile(newProf
        ? { ...newProf, email: user.email!, forecasts_limit: newProf.plan === 'free' ? 2 : newProf.forecasts_limit }
        : { full_name: user.user_metadata?.full_name || '', company_name: user.user_metadata?.company_name || '', email: user.email!, plan: 'free', forecasts_used_this_month: 0, forecasts_limit: 2 }
      );
    } else {
      setProfile({ ...prof, email: user.email!, forecasts_limit: prof.plan === 'free' ? 2 : prof.forecasts_limit });
    }

    setForecasts(fc || []);
    setLoading(false);
  }, [router]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleForecastCreated = (id: string) => {
    loadData();
    router.push(`/forecast/${id}`);
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner spinner-dark" style={{ margin: '0 auto 1rem', width: 36, height: 36, borderWidth: 3 }} />
        <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard…</p>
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
      {/* Header — glass blurs in on scroll */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: scrolled ? 'rgba(7, 8, 16, 0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
        boxShadow: scrolled ? '0 1px 40px rgba(0,0,0,0.4)' : 'none',
        transition: 'background 0.35s ease, backdrop-filter 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ width: 34, height: 34, borderRadius: '0.625rem', background: 'linear-gradient(135deg,var(--brand),var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={18} color="#fff" />
            </div>
            <span className="brand-gradient" style={{ fontWeight: 900, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>Aura Trend</span>
            <span style={{ color: 'var(--border)', fontSize: '1.25rem', lineHeight: 1 }}>|</span>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.9rem' }}>Dashboard</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', background: 'var(--bg-muted)', padding: '0.375rem 0.875rem', borderRadius: '9999px', border: '1px solid var(--border)' }}>
              {profile?.full_name || profile?.email}
            </span>
            <button
              onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}
              className="btn btn-ghost btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--text-muted)' }}
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Plan bar */}
      {profile && <PlanBar profile={profile} historyCount={forecasts.length} />}

      {/* Tabs */}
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

      {/* Content */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem 4rem', background: 'var(--bg-base)' }}>
        {profile && tab === 'new' && <NewForecastTab profile={profile} historyCount={forecasts.length} onCreated={handleForecastCreated} />}
        {tab === 'history' && <HistoryTab forecasts={forecasts} onDelete={id => setForecasts(p => p.filter(f => f.id !== id))} onView={id => router.push(`/forecast/${id}`)} />}
        {profile && tab === 'settings' && <SettingsTab profile={profile} forecasts={forecasts} />}
      </main>
    </div>
  );
}

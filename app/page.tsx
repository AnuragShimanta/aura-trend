'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Sparkles, Target, Zap, TrendingUp, Shield, Globe, ChevronRight, Check, Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const FEATURES = [
  { icon: Sparkles, title: 'AI-Powered Insights', desc: 'Accurate trend predictions powered by Gemini AI, trained on global runway data and social signals.', c: '#1e40af', bg: 'color-mix(in srgb,#1e40af 12%,var(--bg-surface))' },
  { icon: Target, title: 'Region-Specific', desc: 'Forecasts tailored to Bangladesh, India, and Pakistan — local context, festivals, and price points.', c: '#0d9488', bg: 'color-mix(in srgb,#0d9488 12%,var(--bg-surface))' },
  { icon: Zap, title: 'Instant Reports', desc: 'Colors, silhouettes, materials, pricing strategy and demand forecasts generated in seconds.', c: '#ea580c', bg: 'color-mix(in srgb,#ea580c 12%,var(--bg-surface))' },
  { icon: TrendingUp, title: 'Demand Forecasting', desc: 'Monthly unit forecasts with revenue potential so you order the right inventory before the season.', c: '#7c3aed', bg: 'color-mix(in srgb,#7c3aed 12%,var(--bg-surface))' },
  { icon: Shield, title: 'Risk Assessment', desc: 'Every forecast includes risk analysis and mitigation strategies so you go to market confidently.', c: '#db2777', bg: 'color-mix(in srgb,#db2777 12%,var(--bg-surface))' },
  { icon: Globe, title: 'Market Intelligence', desc: 'Competitor analysis, cultural event calendars, economic data, and price benchmarks baked in.', c: '#059669', bg: 'color-mix(in srgb,#059669 12%,var(--bg-surface))' },
];

const PLANS = [
  { name: 'Free', price: '৳0', period: '/month', highlight: false, features: ['2 forecasts/month','Basic trend report','Color & silhouette data','Email support'], cta: 'Get Started Free', href: '/signup' },
  { name: 'Pro', price: '৳299', period: '/month', highlight: true, badge: '⭐ Most Popular', features: ['10 forecasts/month','Full detailed reports','PDF export','Priority support','Saved history','Demand forecasting'], cta: 'Upgrade to Pro', href: '/signup?plan=pro' },
  { name: 'Studio', price: '৳699', period: '/month', highlight: false, features: ['Unlimited forecasts','Team access (5 users)','Competitor analysis','Custom reports','API access','Phone support'], cta: 'Contact Sales', href: 'mailto:sales@auratrend.ai' },
];

const STATS = [
  { label: 'Trend Forecasts Generated', value: '12,000+' },
  { label: 'Designer Brands Served', value: '850+' },
  { label: 'Forecast Accuracy', value: '92%' },
  { label: 'Markets Covered', value: '4' },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  return (
    <div>
      {/* ── NAV ─── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrolled ? 'var(--nav-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'all 0.25s',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="brand-gradient" style={{ fontSize: '1.375rem', fontWeight: 800 }}>Aura Trend</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hide-mobile">
            {['Features','Pricing'].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} style={{ color: 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9rem', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}>{l}</a>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <ThemeToggle />
            <Link href="/login" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem', padding: '0.5rem 1rem' }}>Log In</Link>
            <Link href="/signup" className="btn btn-primary">Get Started Free</Link>
            <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'none', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-primary)', padding: '0.25rem' }} className="show-mobile">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ─── */}
      <section style={{ background: 'linear-gradient(135deg, #1e40af 0%, #0d9488 100%)', padding: '6rem 1.5rem 5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'relative', maxWidth: 800, margin: '0 auto' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', padding: '0.375rem 1rem', borderRadius: '9999px', color: '#fff', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.2)' }}>
            <Sparkles size={14} /> AI-Powered Fashion Intelligence
          </span>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '1.25rem' }}>
            Predict Fashion Trends<br /><span style={{ opacity: 0.9 }}>Before the Season Hits</span>
          </h1>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.85)', maxWidth: 560, margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            Know what will sell before you produce. Save time, reduce risk, and maximize profit with AI forecasts tailored to South Asian markets.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#fff', color: '#1e40af', padding: '0.875rem 2rem', borderRadius: '0.625rem', fontWeight: 700, fontSize: '1rem', textDecoration: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.15)', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)'; }}>
              Start Free <ChevronRight size={18} />
            </Link>
            <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '0.875rem 2rem', borderRadius: '0.625rem', fontWeight: 600, fontSize: '1rem', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(4px)' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ─── */}
      <section style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', padding: '2rem 1.5rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1.5rem', textAlign: 'center' }}>
          {STATS.map(s => (
            <div key={s.label}>
              <div className="brand-gradient" style={{ fontSize: '1.875rem', fontWeight: 800 }}>{s.value}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 500, marginTop: '0.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─── */}
      <section id="features" style={{ padding: '5rem 1.5rem', background: 'var(--bg-base)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Everything you need to forecast trends</h2>
            <p style={{ fontSize: '1.0625rem', color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto' }}>A complete AI-powered intelligence platform built for the South Asian fashion industry.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
            {FEATURES.map(f => (
              <div key={f.title} className="card" style={{ padding: '1.75rem', transition: 'all 0.2s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.625rem', background: f.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <f.icon size={22} color={f.c} />
                </div>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─── */}
      <section style={{ background: 'var(--bg-surface)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>How it works</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>Three simple steps from parameters to profit-ready forecast.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '2rem' }}>
            {[
              { step: '01', title: 'Set Parameters', desc: 'Choose season, region, segment, age group, and occasion.' },
              { step: '02', title: 'AI Generates Forecast', desc: 'Our 6-agent pipeline enriches context and calls Gemini AI.' },
              { step: '03', title: 'Get Actionable Report', desc: 'Receive colors, silhouettes, pricing, demand, and risks.' },
            ].map(s => (
              <div key={s.step}>
                <div className="brand-gradient" style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1, marginBottom: '0.75rem', opacity: 0.25 }}>{s.step}</div>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{s.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ─── */}
      <section id="pricing" style={{ padding: '5rem 1.5rem', background: 'var(--bg-base)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Simple, Transparent Pricing</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Choose the plan that fits your needs. No lock-in contracts.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
            {PLANS.map(p => (
              <div key={p.name} style={{
                background: p.highlight ? 'linear-gradient(135deg,#1e40af,#1d4ed8)' : 'var(--bg-card)',
                color: p.highlight ? '#fff' : 'var(--text-primary)',
                borderRadius: '1rem', padding: '2rem',
                border: p.highlight ? 'none' : '1px solid var(--border)',
                boxShadow: p.highlight ? '0 20px 40px rgba(30,64,175,0.35)' : 'var(--shadow-sm)',
                position: 'relative', transform: p.highlight ? 'scale(1.03)' : undefined,
                transition: 'background 0.25s',
              }}>
                {p.badge && <span style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: '#ea580c', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 1rem', borderRadius: 9999 }}>{p.badge}</span>}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, opacity: 0.7, marginBottom: '0.25rem' }}>{p.name}</div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{p.price}<span style={{ fontSize: '1rem', fontWeight: 500, opacity: 0.7 }}>{p.period}</span></div>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {p.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.875rem' }}>
                      <Check size={16} color={p.highlight ? '#86efac' : 'var(--success)'} style={{ flexShrink: 0 }} />{f}
                    </li>
                  ))}
                </ul>
                <Link href={p.href} style={{ display: 'block', textAlign: 'center', padding: '0.75rem', borderRadius: '0.625rem', fontWeight: 700, textDecoration: 'none', background: p.highlight ? '#fff' : 'var(--brand)', color: p.highlight ? '#1e40af' : '#fff', transition: 'opacity 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─── */}
      <section style={{ background: 'linear-gradient(135deg,#1e40af 0%,#0d9488 100%)', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '0.75rem' }}>Ready to predict the future of fashion?</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '2rem', fontSize: '1.0625rem' }}>Join 850+ designers already using Aura Trend to stay ahead of the curve.</p>
        <Link href="/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#fff', color: '#1e40af', padding: '0.875rem 2.25rem', borderRadius: '0.625rem', fontWeight: 700, fontSize: '1rem', textDecoration: 'none' }}>
          Start Your Free Forecast <ChevronRight size={18} />
        </Link>
      </section>

      {/* ── FOOTER ─── */}
      <footer style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', padding: '2rem 1.5rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <span className="brand-gradient" style={{ fontWeight: 800, fontSize: '1.125rem' }}>Aura Trend</span>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {['Privacy Policy','Terms of Service','Contact'].map(l => (
              <a key={l} href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem' }}>{l}</a>
            ))}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>© 2026 Aura Trend. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

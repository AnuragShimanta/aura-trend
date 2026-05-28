'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Sparkles, Target, Zap, TrendingUp, Shield, Globe, ChevronRight, Check, Menu, X, ArrowRight, Star } from 'lucide-react';

/* ── Scroll reveal hook ── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function Reveal({ children, delay = 0, className = '', style = {} }: { children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties }) {
  const { ref, visible } = useReveal();
  return (
    <div ref={ref} className={className} style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(36px)', transition: `opacity 0.75s ${delay}ms cubic-bezier(.4,0,.2,1), transform 0.75s ${delay}ms cubic-bezier(.4,0,.2,1)`, ...style }}>
      {children}
    </div>
  );
}

const FEATURES = [
  { icon: Sparkles, title: 'Advanced AI Engine', desc: 'Powered by our proprietary AI reasoning model for unparalleled fashion intelligence.', color: '#8AB4F8', glow: 'rgba(138,180,248,0.15)' },
  { icon: Target, title: 'Region-Specific', desc: 'Forecasts built for Bangladesh and Global markets — local festivals, pricing & cultural context baked in.', color: '#C084FC', glow: 'rgba(192,132,252,0.15)' },
  { icon: Zap, title: 'Instant Reports', desc: 'Full trend reports in under 60 seconds — colors, silhouettes, materials, pricing & demand.', color: '#4ECDC4', glow: 'rgba(78,205,196,0.15)' },
  { icon: TrendingUp, title: 'Demand Forecasting', desc: 'Monthly unit projections with revenue potential so you order right before the season hits.', color: '#FBBF24', glow: 'rgba(251,191,36,0.15)' },
  { icon: Shield, title: 'Risk Intelligence', desc: 'Every forecast includes probability-scored risks and data-backed mitigation strategies.', color: '#F472B6', glow: 'rgba(244,114,182,0.15)' },
  { icon: Globe, title: 'Multi-Source Data', desc: 'Aggregates global trend signals, color directions & social sentiment into one coherent forecast.', color: '#34D399', glow: 'rgba(52,211,153,0.15)' },
];

const PLANS = [
  {
    name: 'Free', price: '৳0', period: '/month', badge: null,
    features: ['2 forecasts per month', 'Full AI trend report', 'Color & silhouette data', 'Email support'],
    cta: 'Start Free', href: '/signup', style: 'default',
  },
  {
    name: 'Pro', price: '৳299', period: '/month', badge: 'Most Popular',
    features: ['5 forecasts per month', 'Full detailed reports', 'PDF export', 'Priority support', 'Forecast history', 'Demand & risk analysis'],
    cta: 'Upgrade to Pro', href: '/signup?plan=pro', style: 'featured',
  },
  {
    name: 'Studio', price: '৳699', period: '/month', badge: 'Best Value',
    features: ['Unlimited forecasts', 'Team access (5 users)', 'Multi-source trend intel', 'Custom reports', 'API access', 'Dedicated support'],
    cta: 'Get Studio', href: '/signup?plan=studio', style: 'gold',
  },
  {
    name: 'Pay Per Use', price: '৳79', period: '/forecast', badge: 'Flexible',
    features: ['No subscription needed', 'Pay only when you need', 'Full report included', 'Valid for 30 days'],
    cta: 'Buy a Forecast', href: '/signup?plan=ppu', style: 'default',
  },
];

const STEPS = [
  { n: '01', title: 'Set Parameters', desc: 'Choose season, region, segment, age group & occasion in seconds.' },
  { n: '02', title: 'AI Analyzes', desc: 'Our 6-agent pipeline enriches context, pulls live data, calls advanced AI.' },
  { n: '03', title: 'Get Your Report', desc: 'Receive colors, silhouettes, pricing strategy, demand & risk analysis.' },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navStyle: React.CSSProperties = {
    position: 'sticky', top: 0, zIndex: 999,
    background: 'rgba(20, 8, 50, 0.45)',
    backdropFilter: 'blur(28px) saturate(200%)',
    WebkitBackdropFilter: 'blur(28px) saturate(200%)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 -1px 0 0 rgba(0,0,0,0.1), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.1)',
  };

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>

      {/* ── NAV ── */}
      <nav style={navStyle}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="brand-gradient" style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Aura Trend</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }} className="hide-mobile">
            {[{label: 'Features', id: 'features'}, {label: 'About Us', id: 'about'}, {label: 'Pricing', id: 'pricing'}].map(l => (
              <a key={l.id} href={`#${l.id}`} style={{ color: 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}>{l.label}</a>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Link href="/login" style={{ color: 'var(--text-secondary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem', padding: '0.5rem 1rem', transition: 'color .15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}>Sign In</Link>
            <Link href="/signup" className="btn btn-primary" style={{ padding: '0.625rem 1.375rem' }}>Get Started <ArrowRight size={15} /></Link>
            <button onClick={() => setMenuOpen(!menuOpen)} className="show-mobile" style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-primary)', padding: '0.25rem' }}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ minHeight: '95vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '8rem 1.5rem 6rem', position: 'relative' }}>
        {/* Centered glow */}
        <div aria-hidden="true" style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(138,180,248,0.12) 0%, rgba(192,132,252,0.08) 40%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', maxWidth: 860, margin: '0 auto' }}>
          <div className="animate-fade-up" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(138,180,248,0.1)', backdropFilter: 'blur(8px)', padding: '0.5rem 1.25rem', borderRadius: '9999px', color: 'var(--brand)', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '2rem', border: '1px solid rgba(138,180,248,0.2)' }}>
            <Sparkles size={14} /> AI-Powered Fashion Intelligence
          </div>

          <h1 className="animate-fade-up delay-100" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            Predict Fashion Trends<br />
            <span className="brand-gradient">Before the Season Hits</span>
          </h1>

          <p className="animate-fade-up delay-200" style={{ fontSize: 'clamp(1.0625rem, 2.5vw, 1.25rem)', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 3rem', lineHeight: 1.75 }}>
            Know what will sell before you produce. Save time, reduce risk, and maximize profit with AI forecasts tailored to South Asian markets — from <strong style={{ color: 'var(--text-primary)' }}>৳79 per forecast</strong>.
          </p>

          <div className="animate-fade-up delay-300" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2rem' }}>
            <Link href="/signup" className="btn btn-primary btn-lg" style={{ gap: '0.75rem' }}>
              Start Free Today <ArrowRight size={18} />
            </Link>
            <Link href="/signup?plan=ppu" className="btn btn-outline btn-lg">
              Buy 1 Forecast · ৳79
            </Link>
          </div>


        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: '7rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <div style={{ display: 'inline-block', background: 'var(--accent-alpha-10)', border: '1px solid var(--accent-alpha-20)', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.25rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Features</div>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.875rem' }}>
                Everything you need to<br /><span className="brand-gradient">forecast with confidence</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem', maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>A complete AI intelligence platform built for the South Asian fashion industry.</p>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '1.25rem' }}>
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 80}>
                <div className="liquid-glass" style={{
                  padding: '2rem', height: '100%', cursor: 'default',
                  borderColor: `${f.color}22`,
                  boxShadow: `inset 0 2px 0 0 rgba(255,255,255,0.12), inset 1px 0 0 0 rgba(255,255,255,0.06), inset 0 -1px 0 0 rgba(0,0,0,0.3), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px ${f.color}15`,
                }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = 'translateY(-5px)';
                    el.style.borderColor = `${f.color}55`;
                    el.style.boxShadow = `inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 16px 60px rgba(0,0,0,0.65), 0 0 0 0.5px ${f.color}40, 0 0 60px ${f.glow}`;
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLDivElement;
                    el.style.transform = '';
                    el.style.borderColor = `${f.color}22`;
                    el.style.boxShadow = `inset 0 2px 0 0 rgba(255,255,255,0.18), inset 1px 0 0 0 rgba(255,255,255,0.07), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px ${f.color}20`;
                  }}>
                  {/* Colored top shimmer */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${f.color}50, transparent)`, pointerEvents: 'none', zIndex: 2 }} />
                  <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: f.glow, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', boxShadow: `0 0 24px ${f.glow}` }}>
                    <f.icon size={24} color={f.color} />
                  </div>
                  <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.625rem' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75 }}>{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: '7rem 1.5rem', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent, rgba(138,180,248,0.03) 50%, transparent)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          <Reveal>
            <div style={{ display: 'inline-block', background: 'var(--brand-alpha-10)', border: '1px solid var(--brand-alpha-20)', color: 'var(--brand)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.25rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>How It Works</div>
            <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.875rem' }}>
              From parameters to<br /><span className="brand-gradient">profit-ready forecast</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '4rem', fontSize: '1.0625rem' }}>Three steps. Under 60 seconds.</p>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '2rem' }}>
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120}>
                <div className="liquid-glass" style={{ padding: '2.5rem 1.5rem' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-6px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(190,100,255,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
                  <div className="brand-gradient" style={{ fontSize: '4rem', fontWeight: 900, lineHeight: 1, marginBottom: '1rem', opacity: 0.2 }}>{s.n}</div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.625rem' }}>{s.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT US ── */}
      <section id="about" style={{ padding: '7rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <Reveal>
            <div style={{ display: 'inline-block', background: 'var(--success-alpha-10)', border: '1px solid var(--success-alpha-30)', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.25rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>About Us</div>
            <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '1.5rem' }}>
              Built for the Future of <span className="brand-gradient">South Asian Fashion</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: 1.7, marginBottom: '2rem' }}>
              Aura Trend was born out of a simple realization: the global fashion industry is evolving faster than ever, but independent designers and brands in emerging markets often lack access to the premium, data-backed intelligence that major fashion conglomerates use.
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: 1.7 }}>
              Our mission is to democratize trend forecasting by combining advanced AI reasoning with real-time cultural and market data. We are empowering the next generation of fashion creators to predict demand accurately, reduce waste, and maximize profit margins.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" style={{ padding: '7rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
              <div style={{ display: 'inline-block', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.25rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Pricing</div>
              <h2 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.875rem' }}>
                Simple, transparent pricing.<br /><span className="brand-gradient">No hidden fees.</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem' }}>Start free, scale as you grow. Or just pay per forecast.</p>
            </div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '1.25rem', alignItems: 'stretch' }}>
            {PLANS.map((p, i) => {
              const isFeatured = p.style === 'featured';
              const isGold = p.style === 'gold';
              return (
                <Reveal key={p.name} delay={i * 90} className="" style={{ height: '100%' }}>
                  <div className="liquid-glass" style={{
                    padding: '2rem',
                    borderRadius: '1.5rem', height: '100%',
                    borderColor: isFeatured
                      ? 'rgba(138,180,248,0.28)'
                      : isGold
                      ? 'rgba(251,191,36,0.28)'
                      : 'rgba(255,255,255,0.1)',
                    boxShadow: isFeatured
                      ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(138,180,248,0.12), 0 0 0 0.5px rgba(138,180,248,0.2)'
                      : isGold
                      ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(251,191,36,0.1), 0 0 0 0.5px rgba(251,191,36,0.2)'
                      : 'inset 0 2px 0 0 rgba(255,255,255,0.18), inset 1px 0 0 0 rgba(255,255,255,0.07), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.12)',
                    display: 'flex', flexDirection: 'column',
                    overflow: 'visible',
                  }}
                    onMouseEnter={e => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.transform = 'translateY(-5px)';
                      el.style.boxShadow = isFeatured
                        ? 'inset 0 2px 0 0 rgba(255,255,255,0.25), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 80px rgba(138,180,248,0.2), 0 0 0 0.5px rgba(138,180,248,0.35)'
                        : isGold
                        ? 'inset 0 2px 0 0 rgba(255,255,255,0.25), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 80px rgba(251,191,36,0.15), 0 0 0 0.5px rgba(251,191,36,0.35)'
                        : 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 60px rgba(190,100,255,0.1), 0 0 0 0.5px rgba(190,100,255,0.2)';
                    }}
                    onMouseLeave={e => {
                      const el = e.currentTarget as HTMLDivElement;
                      el.style.transform = '';
                      el.style.boxShadow = isFeatured
                        ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(138,180,248,0.12), 0 0 0 0.5px rgba(138,180,248,0.2)'
                        : isGold
                        ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(251,191,36,0.1), 0 0 0 0.5px rgba(251,191,36,0.2)'
                        : 'inset 0 2px 0 0 rgba(255,255,255,0.18), inset 1px 0 0 0 rgba(255,255,255,0.07), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.12)';
                    }}>

                    {/* Top shimmer line */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: isFeatured ? 'linear-gradient(90deg, transparent, rgba(138,180,248,0.5), transparent)' : isGold ? 'linear-gradient(90deg, transparent, rgba(251,191,36,0.5), transparent)' : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)', pointerEvents: 'none' }} />

                    {p.badge && (
                      <div style={{
                        position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                        background: isFeatured ? 'linear-gradient(135deg,var(--brand),var(--accent))' : isGold ? 'linear-gradient(135deg,#FBBF24,#F59E0B)' : 'var(--bg-muted)',
                        color: isGold ? '#0a0a0a' : '#fff',
                        fontSize: '0.7rem', fontWeight: 800, padding: '0.3rem 1rem',
                        borderRadius: 9999, letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap',
                        boxShadow: isFeatured ? '0 4px 16px rgba(138,180,248,0.4)' : '',
                        display: 'flex', alignItems: 'center', gap: '0.3rem',
                      }}>
                        {isFeatured && <Star size={10} fill="currentColor" />} {p.badge}
                      </div>
                    )}

                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{p.name}</div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                        <span style={{ fontSize: '2.75rem', fontWeight: 900, color: isGold ? 'var(--accent-gold)' : isFeatured ? 'var(--brand)' : 'var(--text-primary)', letterSpacing: '-0.03em' }}>{p.price}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>{p.period}</span>
                      </div>
                    </div>

                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                      {p.features.map(f => (
                        <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <div style={{ width: 18, height: 18, borderRadius: '50%', background: isFeatured ? 'var(--brand-alpha-20)' : isGold ? 'rgba(251,191,36,0.15)' : 'var(--bg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Check size={11} color={isGold ? 'var(--accent-gold)' : isFeatured ? 'var(--brand)' : 'var(--success)'} strokeWidth={3} />
                          </div>
                          {f}
                        </li>
                      ))}
                    </ul>

                    <Link href={p.href} className={`btn btn-full ${isFeatured ? 'btn-primary' : isGold ? 'btn-gold' : 'btn-outline'}`}
                      style={{ justifyContent: 'center', gap: '0.5rem', marginTop: 'auto' }}>
                      {p.cta} <ChevronRight size={16} />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '7rem 1.5rem', textAlign: 'center', position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 400, background: 'radial-gradient(ellipse, rgba(138,180,248,0.1) 0%, rgba(192,132,252,0.07) 40%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        <Reveal>
          <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
            <h2 style={{ fontSize: 'clamp(2rem,4vw,3.25rem)', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '1rem', lineHeight: 1.15 }}>
              Ready to predict the<br /><span className="brand-gradient">future of fashion?</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.125rem', lineHeight: 1.7 }}>
              Join forward-thinking designers & brands.<br />Your first forecast is on us.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/signup" className="btn btn-primary btn-lg">Start Free Today <ArrowRight size={18} /></Link>
              <Link href="/signup?plan=ppu" className="btn btn-outline btn-lg">Try for ৳79</Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: 'rgba(7,8,16,0.95)', borderTop: '1px solid var(--border)', padding: '2.5rem 1.5rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.25rem' }}>
          <div>
            <span className="brand-gradient" style={{ fontWeight: 900, fontSize: '1.25rem', display: 'block', marginBottom: '0.25rem' }}>Aura Trend</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>AI Fashion Intelligence for South Asia</span>
          </div>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {['Privacy Policy', 'Terms of Service', 'Contact'].map(l => (
              <a key={l} href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.875rem', transition: 'color .15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>{l}</a>
            ))}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>© 2026 Aura Trend</span>
        </div>
      </footer>
    </div>
  );
}

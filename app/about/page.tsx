'use client';
import Link from 'next/link';
import { ArrowRight, Sparkles, Target, Zap, Globe, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function AboutPage() {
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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* ── NAV ── */}
      <nav style={navStyle}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <span className="brand-gradient" style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Aura Trend</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }} className="hide-mobile">
            {[{label: 'Features', id: '/#features'}, {label: 'About Us', id: '/about'}, {label: 'Pricing', id: '/#pricing'}].map(l => (
              <Link key={l.id} href={l.id} style={{ color: l.id === '/about' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = l.id === '/about' ? 'var(--text-primary)' : 'var(--text-secondary)')}>{l.label}</Link>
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
      <section style={{ padding: '8rem 1.5rem 4rem', position: 'relative', textAlign: 'center' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(138,180,248,0.12) 0%, rgba(192,132,252,0.08) 40%, transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
        
        <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative' }}>
          <div className="animate-fade-up" style={{ display: 'inline-block', background: 'var(--success-alpha-10)', border: '1px solid var(--success-alpha-30)', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.5rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Our Mission</div>
          
          <h1 className="animate-fade-up delay-100" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
            Democratizing <span className="brand-gradient">Fashion Intelligence</span>
          </h1>
          
          <p className="animate-fade-up delay-200" style={{ fontSize: 'clamp(1.125rem, 2vw, 1.25rem)', color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
            Aura Trend is built to empower the next generation of South Asian fashion brands and manufacturers. We bridge the gap between global trends and local production by providing real-time, data-backed intelligence that was previously only accessible to major conglomerates. Whether you are producing 100 pieces or 10,000, we give you the insights you need to predict demand accurately, reduce deadstock, and maximize your profit margins.
          </p>
        </div>
      </section>

      {/* ── WHAT IS AURA TREND ── */}
      <section style={{ padding: '4rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div className="liquid-glass animate-fade-up delay-300" style={{ padding: '4rem 2rem', borderRadius: '1.5rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>What exactly is Aura Trend?</h2>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', lineHeight: 1.8, maxWidth: 800, margin: '0 auto' }}>
              Aura Trend is an AI-powered SaaS platform that predicts fashion trends with mathematical confidence. We aggregate millions of data points from high-authority sources—like Vogue, WGSN, Google Trends, and social sentiment—and process them through a proprietary 6-agent AI reasoning pipeline. The result is a hyper-localized, highly accurate trend report tailored specifically for the <strong>Bangladesh</strong> and <strong>Global</strong> markets.
            </p>
          </div>
        </div>
      </section>

      {/* ── HOW IT HELPS ── */}
      <section style={{ padding: '6rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>How Aura Trend <span className="brand-gradient">Helps Your Business</span></h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: 600, margin: '0 auto' }}>Stop guessing. Start knowing. Here is how our platform drives measurable impact for your brand.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
            
            <div className="liquid-glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-5px)';
                el.style.borderColor = '#BE64FF55';
                el.style.boxShadow = 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 16px 60px rgba(0,0,0,0.65), 0 0 0 0.5px #BE64FF40, 0 0 60px rgba(190,100,255,0.15)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = ''; el.style.borderColor = ''; el.style.boxShadow = '';
              }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(190,100,255,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
              <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Target size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Reduce Dead Stock</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                By predicting exactly which silhouettes and colors will sell, you can manufacture with confidence. Producing only what consumers want drastically cuts down on unsold inventory and waste.
              </p>
            </div>

            <div className="liquid-glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-5px)';
                el.style.borderColor = '#963CFF55';
                el.style.boxShadow = 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 16px 60px rgba(0,0,0,0.65), 0 0 0 0.5px #963CFF40, 0 0 60px rgba(150,60,255,0.15)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = ''; el.style.borderColor = ''; el.style.boxShadow = '';
              }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(190,100,255,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
              <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'var(--accent-alpha-20)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Speed to Market</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                Traditional trend forecasting takes weeks of research. Aura Trend delivers comprehensive, data-grounded reports in under 60 seconds, allowing you to move from concept to production instantly.
              </p>
            </div>

            <div className="liquid-glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-5px)';
                el.style.borderColor = '#FBBF2455';
                el.style.boxShadow = 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 16px 60px rgba(0,0,0,0.65), 0 0 0 0.5px #FBBF2440, 0 0 60px rgba(251,191,36,0.15)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = ''; el.style.borderColor = ''; el.style.boxShadow = '';
              }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(190,100,255,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
              <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'rgba(251,191,36,0.15)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Zero Hallucination</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                Unlike generic AI tools that hallucinate answers, Aura Trend grounds every recommendation in verifiable, real-world data points, displaying exact confidence scores and source metrics for every trend.
              </p>
            </div>

            <div className="liquid-glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-5px)';
                el.style.borderColor = '#34D39955';
                el.style.boxShadow = 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 16px 60px rgba(0,0,0,0.65), 0 0 0 0.5px #34D39940, 0 0 60px rgba(52,211,153,0.15)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = ''; el.style.borderColor = ''; el.style.boxShadow = '';
              }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(190,100,255,0.5), transparent)', pointerEvents: 'none', zIndex: 2 }} />
              <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'var(--success-alpha-15)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Globe size={24} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Regional Nuance</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                A trend in New York might not work in Dhaka. Our engine maps global trends to local contexts, considering climate, cultural elements, and market purchasing power for flawless execution.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '4rem 1.5rem 8rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Ready to transform your brand?</h2>
        <Link href="/signup" className="btn btn-primary btn-lg" style={{ gap: '0.5rem' }}>
          Get Started <ArrowRight size={18} />
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#000000', borderTop: '1px solid var(--border)', padding: '1rem 1.5rem', marginTop: 'auto' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="brand-gradient" style={{ fontWeight: 800, fontSize: '1.125rem' }}>Aura Trend</span>
            <span className="hide-mobile" style={{ color: 'var(--border)' }}>|</span>
            <span className="hide-mobile" style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>AI Fashion Intelligence</span>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            {[{label: 'Privacy Policy', href: '/privacy'}, {label: 'Terms of Service', href: '/terms'}, {label: 'Contact', href: '/contact'}].map(l => (
              <Link key={l.label} href={l.href} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.8125rem', transition: 'color .15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>{l.label}</Link>
            ))}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>© 2026 Aura Trend</span>
        </div>
      </footer>
    </div>
  );
}

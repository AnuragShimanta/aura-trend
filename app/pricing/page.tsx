'use client';
import Link from 'next/link';
import { Check, Sparkles, ArrowRight, Star } from 'lucide-react';

const PLANS = [
  {
    name: 'Free',
    price: '৳0',
    period: '/month',
    badge: null,
    style: 'default',
    features: [
      '2 forecasts per month',
      'Full AI trend report',
      'Color & silhouette data',
      'South Asia market context',
      'Email support',
    ],
    cta: 'Start Free',
    href: '/signup',
  },
  {
    name: 'Pro',
    price: '৳299',
    period: '/month',
    badge: 'Most Popular',
    style: 'featured',
    features: [
      '5 forecasts per month',
      'Full detailed reports',
      'PDF export',
      'Priority support',
      'Forecast history',
      'Demand & risk analysis',
    ],
    cta: 'Upgrade to Pro',
    href: '/signup?plan=pro',
  },
  {
    name: 'Studio',
    price: '৳699',
    period: '/month',
    badge: 'Best Value',
    style: 'gold',
    features: [
      'Unlimited forecasts',
      'Team access (5 users)',
      'Multi-source trend intel',
      'Custom branded reports',
      'API access',
      'Dedicated support',
    ],
    cta: 'Get Studio',
    href: '/signup?plan=studio',
  },
  {
    name: 'Pay Per Use',
    price: '৳79',
    period: '/forecast',
    badge: 'Flexible',
    style: 'ppu',
    features: [
      'No subscription needed',
      'Pay only when you need',
      'Full AI report included',
      'Valid for 30 days',
      'Instant access',
    ],
    cta: 'Buy a Forecast',
    href: '/signup?plan=ppu',
  },
];

const COMPARISON = [
  { feature: 'Forecasts per month', free: '2', pro: '5', studio: 'Unlimited' },
  { feature: 'Full AI trend reports', free: '✓', pro: '✓', studio: '✓' },
  { feature: 'Color & silhouette data', free: '✓', pro: '✓', studio: '✓' },
  { feature: 'PDF export', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Demand forecasting', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Risk analysis', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Forecast history', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Custom reports', free: '—', pro: '—', studio: '✓' },
  { feature: 'API access', free: '—', pro: '—', studio: '✓' },
  { feature: 'Team members', free: '1', pro: '1', studio: '5 users' },
];

const FAQ = [
  { q: 'Can I cancel anytime?', a: 'Yes. No lock-in contracts. Cancel anytime from your account settings.' },
  { q: 'What does Pay Per Use mean?', a: 'Buy a single forecast for ৳79 with no subscription. The report is valid for 30 days.' },
  { q: 'Do you offer annual discounts?', a: 'Yes! Contact us at support@auratrend.com for annual pricing.' },
  { q: 'What markets are covered?', a: 'Bangladesh and Global market presets are built in with local context.' },
  { q: 'Is the free plan really free?', a: 'Yes — 2 full AI reports per month, forever. No credit card required.' },
];

export default function PricingPage() {
  return (
    <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }}>

      {/* Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 999,
        background: 'rgba(20, 8, 50, 0.45)',
        backdropFilter: 'blur(28px) saturate(200%)',
        WebkitBackdropFilter: 'blur(28px) saturate(200%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 -1px 0 0 rgba(0,0,0,0.1), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.1)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <span className="brand-gradient" style={{ fontWeight: 900, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>Aura Trend</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }} className="hide-mobile">
            {[{label: 'Features', id: '/#features'}, {label: 'About Us', id: '/about'}, {label: 'Pricing', id: '/pricing'}].map(l => (
              <Link key={l.id} href={l.id} style={{ color: l.id === '/pricing' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = l.id === '/pricing' ? 'var(--text-primary)' : 'var(--text-secondary)')}>{l.label}</Link>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Link href="/login" style={{ color: 'var(--text-secondary)', fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem', padding: '0.5rem 1rem', transition: 'color .15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}>Sign In</Link>
            <Link href="/signup" className="btn btn-primary" style={{ padding: '0.625rem 1.375rem' }}>Get Started <ArrowRight size={15} /></Link>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '5rem 1.5rem' }}>

        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.25)', color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700, padding: '0.375rem 1rem', borderRadius: '9999px', marginBottom: '1.25rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            <Sparkles size={12} /> Simple Pricing
          </div>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.875rem' }}>
            Transparent pricing.<br /><span className="brand-gradient">No hidden fees.</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.0625rem', maxWidth: 480, margin: '0 auto' }}>
            Start free, scale as you grow. Or just pay per forecast at ৳79.
          </p>
        </div>

        {/* Plan cards — equal-height grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '5rem',
          alignItems: 'stretch',          /* every card stretches to same height */
        }}>
          {PLANS.map((p) => {
            const isFeatured = p.style === 'featured';
            const isGold = p.style === 'gold';
            const isPpu = p.style === 'ppu';

            const checkColor = isFeatured ? 'var(--brand)' : isGold ? 'var(--accent-gold)' : isPpu ? 'var(--brand-teal)' : 'var(--success)';

            return (
              <div key={p.name} className="liquid-glass" style={{
                position: 'relative',
                padding: '2rem',
                borderRadius: '1.5rem',
                borderColor: isFeatured
                  ? 'rgba(138,180,248,0.28)'
                  : isGold
                  ? 'rgba(251,191,36,0.28)'
                  : isPpu
                  ? 'rgba(78,205,196,0.25)'
                  : 'rgba(255,255,255,0.1)',
                boxShadow: isFeatured
                  ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(138,180,248,0.12), 0 0 0 0.5px rgba(138,180,248,0.2)'
                  : isGold
                  ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(251,191,36,0.1), 0 0 0 0.5px rgba(251,191,36,0.2)'
                  : isPpu
                  ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(78,205,196,0.1), 0 0 0 0.5px rgba(78,205,196,0.2)'
                  : 'inset 0 2px 0 0 rgba(255,255,255,0.18), inset 1px 0 0 0 rgba(255,255,255,0.07), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.12)',
                display: 'flex',
                flexDirection: 'column',  /* column flex so button stays at bottom */
                overflow: 'visible',
              }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = 'translateY(-5px)';
                  el.style.boxShadow = isFeatured
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.25), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 80px rgba(138,180,248,0.2), 0 0 0 0.5px rgba(138,180,248,0.35)'
                    : isGold
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.25), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 80px rgba(251,191,36,0.15), 0 0 0 0.5px rgba(251,191,36,0.35)'
                    : isPpu
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.25), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 80px rgba(78,205,196,0.2), 0 0 0 0.5px rgba(78,205,196,0.35)'
                    : 'inset 0 2px 0 0 rgba(255,255,255,0.22), inset 1px 0 0 0 rgba(255,255,255,0.1), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 20px 64px rgba(0,0,0,0.65), 0 0 60px rgba(190,100,255,0.1), 0 0 0 0.5px rgba(190,100,255,0.2)';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.transform = '';
                  el.style.boxShadow = isFeatured
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(138,180,248,0.12), 0 0 0 0.5px rgba(138,180,248,0.2)'
                    : isGold
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(251,191,36,0.1), 0 0 0 0.5px rgba(251,191,36,0.2)'
                    : isPpu
                    ? 'inset 0 2px 0 0 rgba(255,255,255,0.2), inset 1px 0 0 0 rgba(255,255,255,0.08), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 60px rgba(78,205,196,0.1), 0 0 0 0.5px rgba(78,205,196,0.2)'
                    : 'inset 0 2px 0 0 rgba(255,255,255,0.18), inset 1px 0 0 0 rgba(255,255,255,0.07), inset 0 -1px 0 0 rgba(0,0,0,0.25), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.12)';
                }}
              >
                {/* Top shimmer line */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: isFeatured ? 'linear-gradient(90deg, transparent, rgba(138,180,248,0.5), transparent)' : isGold ? 'linear-gradient(90deg, transparent, rgba(251,191,36,0.5), transparent)' : isPpu ? 'linear-gradient(90deg, transparent, rgba(78,205,196,0.5), transparent)' : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)', pointerEvents: 'none' }} />
                {/* Badge */}
                {p.badge && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: isFeatured
                      ? 'linear-gradient(135deg,var(--brand),var(--accent))'
                      : isGold
                      ? 'linear-gradient(135deg,#FBBF24,#F59E0B)'
                      : isPpu
                      ? 'linear-gradient(135deg,var(--brand-teal),var(--brand))'
                      : 'var(--bg-muted)',
                    color: isGold ? '#0a0a0a' : '#fff',
                    fontSize: '0.7rem', fontWeight: 800, padding: '0.3rem 1rem',
                    borderRadius: 9999, letterSpacing: '0.08em', textTransform: 'uppercase',
                    whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.3rem',
                  }}>
                    {isFeatured && <Star size={10} fill="currentColor" />} {p.badge}
                  </div>
                )}

                {/* Price header */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{p.name}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
                    <span style={{
                      fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em',
                      color: isGold ? 'var(--accent-gold)' : isFeatured ? 'var(--brand)' : isPpu ? 'var(--brand-teal)' : 'var(--text-primary)',
                    }}>{p.price}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>{p.period}</span>
                  </div>
                </div>

                {/* Features — flex-grow so button is pushed to bottom */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                  {p.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <div style={{ width: 18, height: 18, borderRadius: '50%', background: `${checkColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check size={11} color={checkColor} strokeWidth={3} />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA always at bottom */}
                <Link href={p.href} className={`btn btn-full ${isFeatured ? 'btn-primary' : isGold ? 'btn-gold' : isPpu ? 'btn-teal' : 'btn-outline'}`}
                  style={{ justifyContent: 'center', gap: '0.5rem', marginTop: 'auto' }}>
                  {p.cta} <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Comparison table */}
        <div style={{ background: 'var(--bg-card-glass)', backdropFilter: 'blur(20px)', borderRadius: '1.25rem', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '5rem' }}>
          <div style={{ padding: '1.5rem 1.75rem', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)' }}>Full Feature Comparison</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                  {['Feature', 'Free', 'Pro', 'Studio'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: h === 'Feature' ? 'left' : 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={row.feature} style={{ background: i % 2 ? 'rgba(255,255,255,0.015)' : 'transparent' }}>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500, borderBottom: '1px solid var(--border)' }}>{row.feature}</td>
                    {[row.free, row.pro, row.studio].map((v, j) => (
                      <td key={j} style={{ padding: '0.875rem 1.25rem', textAlign: 'center', fontSize: '0.875rem', color: v === '—' ? 'var(--text-muted)' : v === '✓' ? 'var(--success)' : 'var(--text-primary)', fontWeight: v === '✓' ? 700 : 500, borderBottom: '1px solid var(--border)' }}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div style={{ maxWidth: 720, margin: '0 auto', marginBottom: '5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.75rem', textAlign: 'center' }}>Frequently Asked Questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {FAQ.map(f => (
              <div key={f.q} style={{ background: 'var(--bg-card-glass)', backdropFilter: 'blur(16px)', borderRadius: '1rem', padding: '1.375rem 1.5rem', border: '1px solid var(--border)', transition: 'border-color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-bright)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{f.q}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{f.a}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', background: 'var(--bg-card-glass)', backdropFilter: 'blur(24px)', border: '1px solid var(--border)', borderRadius: '1.5rem', padding: '3.5rem 2rem', position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 300, background: 'radial-gradient(ellipse, rgba(138,180,248,0.1) 0%, transparent 70%)', filter: 'blur(40px)', pointerEvents: 'none' }} />
          <h2 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem', position: 'relative' }}>
            Ready to forecast with confidence?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.0625rem', position: 'relative' }}>
            Start free today. Your first AI trend report is on us.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', position: 'relative' }}>
            <Link href="/signup" className="btn btn-primary btn-lg">Start Free Today <ArrowRight size={18} /></Link>
            <Link href="/signup?plan=ppu" className="btn btn-outline btn-lg">Try for ৳79</Link>
          </div>
        </div>
      </div>

      {/* Footer */}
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

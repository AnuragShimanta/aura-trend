import Link from 'next/link';
import { Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Free', price: '৳0', period: '/month', highlight: false,
    features: ['2 forecasts/month', 'Full AI trend reports', 'Color & silhouette data', 'Email support'],
    cta: 'Get Started Free', href: '/signup',
  },
  {
    name: 'Pro', price: '৳299', period: '/month', highlight: true, badge: '⭐ Most Popular',
    features: ['10 forecasts/month', 'Detailed reports', 'PDF export', 'Priority support', 'Saved history', 'Demand forecasting'],
    cta: 'Upgrade to Pro', href: '/signup?plan=pro',
  },
  {
    name: 'Studio', price: '৳699', period: '/month', highlight: false,
    features: ['Unlimited forecasts', '5 team members', 'Competitor analysis', 'Custom reports', 'API access', 'Phone support'],
    cta: 'Contact Sales', href: 'mailto:sales@fashionai.com',
  },
];

const COMPARISON = [
  { feature: 'Forecasts/month', free: '2', pro: '10', studio: 'Unlimited' },
  { feature: 'Basic reports', free: '✓', pro: '✓', studio: '✓' },
  { feature: 'Detailed reports', free: '—', pro: '✓', studio: '✓' },
  { feature: 'PDF export', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Demand forecast', free: '—', pro: '✓', studio: '✓' },
  { feature: 'Competitor data', free: '—', pro: '—', studio: '✓' },
  { feature: 'API access', free: '—', pro: '—', studio: '✓' },
  { feature: 'Team members', free: '—', pro: '—', studio: '5 users' },
  { feature: 'Phone support', free: '—', pro: '—', studio: '✓' },
];

const FAQ = [
  { q: 'Can I cancel anytime?', a: 'Yes, no lock-in contracts. Cancel anytime from your settings.' },
  { q: 'Is there a free trial?', a: 'The Free plan is your trial — 2 forecasts/month with full AI reports included.' },
  { q: 'Do you offer annual discounts?', a: 'Yes! Contact us at support@fashionai.com for annual pricing.' },
  { q: 'What markets are supported?', a: 'Bangladesh, India, Pakistan, and Global market presets are included.' },
];

export const metadata = { title: 'Pricing – FashionAI', description: 'Simple, transparent pricing for AI fashion trend forecasting.' };

export default function PricingPage() {
  return (
    <div style={{ fontFamily: 'Inter,sans-serif', minHeight: '100vh', background: '#f9fafb' }}>
      {/* Nav */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0 1.5rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ fontWeight: 800, fontSize: '1.25rem', textDecoration: 'none', background: 'linear-gradient(135deg,#1e40af,#0d9488)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>FashionAI</Link>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/login" style={{ color: '#1e40af', fontWeight: 600, textDecoration: 'none', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Log In</Link>
          <Link href="/signup" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '4rem 1.5rem' }}>
        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#1f2937', marginBottom: '0.75rem' }}>Simple, Transparent Pricing</h1>
          <p style={{ color: '#6b7280', fontSize: '1.0625rem' }}>Choose the plan that fits your needs. No lock-in contracts. Cancel anytime.</p>
        </div>

        {/* Plan cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem', marginBottom: '4rem', alignItems: 'start' }}>
          {PLANS.map(p => (
            <div key={p.name} style={{
              background: p.highlight ? 'linear-gradient(135deg,#1e40af,#1d4ed8)' : '#fff',
              color: p.highlight ? '#fff' : '#1f2937',
              borderRadius: '1rem', padding: '2rem',
              border: p.highlight ? 'none' : '1px solid #e5e7eb',
              boxShadow: p.highlight ? '0 20px 40px rgba(30,64,175,0.3)' : '0 1px 3px rgba(0,0,0,0.07)',
              position: 'relative',
              transform: p.highlight ? 'scale(1.03)' : undefined,
            }}>
              {p.badge && <span style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: '#ea580c', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 1rem', borderRadius: 9999 }}>{p.badge}</span>}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, opacity: 0.7, marginBottom: '0.25rem' }}>{p.name}</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{p.price}<span style={{ fontSize: '1rem', fontWeight: 500, opacity: 0.7 }}>{p.period}</span></div>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {p.features.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.875rem' }}>
                    <Check size={16} color={p.highlight ? '#86efac' : '#10b981'} style={{ flexShrink: 0 }} /> {f}
                  </li>
                ))}
              </ul>
              <Link href={p.href} style={{
                display: 'block', textAlign: 'center', padding: '0.75rem', borderRadius: '0.625rem',
                fontWeight: 700, textDecoration: 'none',
                background: p.highlight ? '#fff' : '#1e40af',
                color: p.highlight ? '#1e40af' : '#fff',
              }}>{p.cta}</Link>
            </div>
          ))}
        </div>

        {/* Comparison table */}
        <div style={{ background: '#fff', borderRadius: '1rem', border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: '4rem' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1f2937' }}>Feature Comparison</h2>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Feature', 'Free', 'Pro', 'Studio'].map(h => (
                  <th key={h} style={{ padding: '0.875rem 1.25rem', textAlign: h === 'Feature' ? 'left' : 'center', fontSize: '0.8125rem', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, i) => (
                <tr key={row.feature} style={{ background: i % 2 ? '#fafafa' : '#fff' }}>
                  <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.875rem', color: '#374151', fontWeight: 500, borderBottom: '1px solid #f3f4f6' }}>{row.feature}</td>
                  {[row.free, row.pro, row.studio].map((v, j) => (
                    <td key={j} style={{ padding: '0.875rem 1.25rem', textAlign: 'center', fontSize: '0.875rem', color: v === '—' ? '#d1d5db' : v === '✓' ? '#10b981' : '#1f2937', fontWeight: v === '✓' ? 700 : 500, borderBottom: '1px solid #f3f4f6' }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* FAQ */}
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937', marginBottom: '1.5rem', textAlign: 'center' }}>Frequently Asked Questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FAQ.map(f => (
              <div key={f.q} style={{ background: '#fff', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', border: '1px solid #e5e7eb' }}>
                <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>{f.q}</div>
                <div style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: 1.7 }}>{f.a}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: '4rem', background: 'linear-gradient(135deg,#1e40af,#0d9488)', borderRadius: '1rem', padding: '3rem 2rem', color: '#fff' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>Ready to start forecasting?</h2>
          <p style={{ opacity: 0.85, marginBottom: '1.75rem' }}>Join 850+ designers already using FashionAI.</p>
          <Link href="/signup" style={{ display: 'inline-block', background: '#fff', color: '#1e40af', padding: '0.875rem 2.5rem', borderRadius: '0.625rem', fontWeight: 700, textDecoration: 'none' }}>
            Get Started Free →
          </Link>
        </div>
      </div>

      <footer style={{ background: '#111827', color: '#9ca3af', padding: '1.5rem', textAlign: 'center', fontSize: '0.875rem', marginTop: '2rem' }}>
        © 2026 FashionAI · <a href="#" style={{ color: '#9ca3af' }}>Privacy</a> · <a href="#" style={{ color: '#9ca3af' }}>Terms</a>
      </footer>
    </div>
  );
}

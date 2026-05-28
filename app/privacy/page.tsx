'use client';
import Link from 'next/link';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function PrivacyPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navStyle: React.CSSProperties = {
    position: 'sticky', top: 0, zIndex: 999,
    background: 'rgba(20, 8, 50, 0.45)',
    backdropFilter: 'blur(28px) saturate(200%)',
    WebkitBackdropFilter: 'blur(28px) saturate(200%)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 -1px 0 0 rgba(0,0,0,0.1), 0 8px 40px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(190,100,255,0.1)',
  };

  const footerLinks = [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav style={navStyle}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: '4.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <span className="brand-gradient" style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Aura Trend</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }} className="hide-mobile">
            {[{label: 'Features', id: '/#features'}, {label: 'About Us', id: '/about'}, {label: 'Pricing', id: '/pricing'}].map(l => (
              <Link key={l.id} href={l.id} style={{ color: 'var(--text-secondary)', fontWeight: 500, textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}>{l.label}</Link>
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

      <main style={{ flex: 1, padding: '4rem 1.5rem', maxWidth: 800, margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '2rem' }}>Privacy Policy</h1>
        
        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <p>Effective Date: January 1, 2026</p>
          
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>1. Information We Collect</h2>
          <p>At Aura Trend, we collect minimal personal data necessary to provide our services. This includes your name, email address, and company details when you register for an account. We do not store credit card information directly; all payments are processed securely via our third-party payment providers.</p>
          
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>2. How We Use Your Data</h2>
          <p>We use your information exclusively to provide our trend forecasting services, process payments, and send important service updates. Your search parameters and forecast history are saved to your account to allow you to review them later.</p>
          
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>3. Data Sharing</h2>
          <p>We do not sell, rent, or trade your personal information to third parties. We may share anonymous, aggregated trend data for industry reports, but this will never be linked back to your individual account or brand.</p>
          
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>4. Data Security</h2>
          <p>Aura Trend employs industry-standard encryption and security protocols (including Supabase Row Level Security) to ensure your data is protected against unauthorized access or breaches.</p>
        </div>
      </main>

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

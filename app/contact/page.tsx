'use client';
import Link from 'next/link';
import { ArrowRight, Menu, X, Mail, MapPin } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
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

      <main style={{ flex: 1, padding: '6rem 1.5rem', maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>Get in Touch</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', marginBottom: '4rem', maxWidth: 600, margin: '0 auto 4rem' }}>
          Have questions about our AI models, custom enterprise plans, or just want to say hi? We're here to help.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
          <div className="liquid-glass" style={{ padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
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
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--brand-alpha-15)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Email Us</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '0.5rem' }}>For support and general inquiries.</p>
            <a href="mailto:support@auratrend.com" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>support@auratrend.com</a>
          </div>

          <div className="liquid-glass" style={{ padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', position: 'relative', transition: 'all 0.35s cubic-bezier(.4,0,.2,1)' }}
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
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent-alpha-20)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Headquarters</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: '0.5rem' }}>Aura Trend Technologies Ltd.</p>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Chittagong, Bangladesh</span>
          </div>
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

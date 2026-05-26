'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Download, TrendingUp, FileText } from 'lucide-react';


interface ForecastData {
  metadata: { season: string; region: string; segment: string; overall_confidence: number; generated_at: string };
  theme: { name: string; description: string; why_now: string; regional_interpretation: string; confidence: number };
  colors: { rank: number; name: string; hex: string; description: string; usage: string; cultural_significance: string; confidence: number }[];
  silhouettes: { rank: number; name: string; description: string; why_will_sell: string; estimated_units_monthly: number; price_point: string; manufacturing_difficulty: string; confidence: number }[];
  materials: { rank: number; name: string; cost_per_meter: number; why_trending: string; profit_margin_percent: number; bangladesh_availability: boolean; confidence: number }[];
  design_details: { primary_print: string; embroidery_trend: string; embellishment_level: string; cost_impact_percent: number; cultural_elements: string[]; confidence: number };
  pricing: { recommended_retail: number; why_this_price: string; market_positioning: string; seasonal_variation: { peak_months: string[]; peak_price: number; off_season_price: number }; sustainability_premium: number; confidence: number };
  demand: { estimated_units_monthly: number; total_season_units: number; revenue_potential: number; repeat_purchase_rate: number; monthly_breakdown: { month: string; units: number }[]; confidence: number };
  risks: { risk: string; probability_percent: number; mitigation: string }[];
  opportunities: { opportunity: string; how_to_capitalize: string; revenue_impact: string }[];
  recommendations: string[];
  overall_strategy: string;
}

const DEMO_DATA: ForecastData = {
  metadata: { season: 'Summer 2027', region: 'Bangladesh', segment: 'premium', overall_confidence: 0.88, generated_at: new Date().toISOString() },
  theme: { name: 'Techno-Natural Fusion', description: 'A seamless blend of high-performance technical fabrics with organic, nature-inspired silhouettes designed for the modern urban climate.', why_now: 'Rising temperatures combined with urban return-to-office mandates are driving demand for breathable, tech-forward apparel.', regional_interpretation: 'Adapting traditional South Asian lightweight layers using cooling polymers.', confidence: 0.92 },
  colors: [
    { rank: 1, name: 'Bioluminescent Teal', hex: '#4ECDC4', description: 'Vibrant, digital-first teal that transitions perfectly from screen to street.', usage: 'Primary base color for dresses and lightweight outerwear.', cultural_significance: 'Resonates with oceanic and monsoon themes in South Asia.', confidence: 0.89 },
    { rank: 2, name: 'Sunbaked Terracotta', hex: '#E07A5F', description: 'Warm, grounding earth tone providing contrast to technical brights.', usage: 'Accent pieces and breathable cotton blends.', cultural_significance: 'Deeply rooted in traditional craftsmanship and pottery.', confidence: 0.85 }
  ],
  silhouettes: [
    { rank: 1, name: 'Modular Cargo Skirt', description: 'Transformable midi-to-maxi skirt with hidden utility pockets and drawstring toggles.', why_will_sell: 'Versatility is key for budget-conscious premium buyers wanting multiple looks from one piece.', estimated_units_monthly: 12500, price_point: '৳2,800', manufacturing_difficulty: 'medium', confidence: 0.88 }
  ],
  materials: [
    { rank: 1, name: 'Cooling Cupro Blend', cost_per_meter: 450, why_trending: 'Silk-like feel with advanced moisture wicking, perfect for high humidity.', profit_margin_percent: 65, bangladesh_availability: true, confidence: 0.91 }
  ],
  design_details: { primary_print: 'Digital Watermark Gradients', embroidery_trend: 'Tonal geometric threadwork', embellishment_level: 'minimal', cost_impact_percent: 8, cultural_elements: ['Jamdani-inspired motifs'], confidence: 0.84 },
  pricing: { recommended_retail: 2800, why_this_price: 'Positioned just above fast fashion but below luxury, hitting the sweet spot for young urban professionals.', market_positioning: 'accessible premium', seasonal_variation: { peak_months: ['April', 'May'], peak_price: 3200, off_season_price: 2400 }, sustainability_premium: 300, confidence: 0.87 },
  demand: { estimated_units_monthly: 45000, total_season_units: 180000, revenue_potential: 126000000, repeat_purchase_rate: 0.28, monthly_breakdown: [{ month: 'April', units: 45000 }, { month: 'May', units: 52000 }, { month: 'June', units: 38000 }], confidence: 0.86 },
  risks: [{ risk: 'Supply chain delays for specialized Cupro fabrics', probability_percent: 35, mitigation: 'Secure local alternatives like treated Viscose blends 3 months in advance.' }],
  opportunities: [{ opportunity: 'Direct-to-consumer pre-orders', how_to_capitalize: 'Launch a waitlist campaign using 3D renders before manufacturing begins.', revenue_impact: '+15% upfront cash flow' }],
  recommendations: ['Prioritize breathable materials over complex constructions', 'Stock heavily on Teal variations for early season launch'],
  overall_strategy: 'Focus on versatile, climate-adaptive garments that justify a premium price point through visible utility and cooling technologies.'
};


function ConfBar({ v }: { v: number }) {
  const pct = Math.round(v * 100);
  const color = pct >= 85 ? 'var(--success)' : pct >= 70 ? 'var(--warning)' : 'var(--error)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div style={{ flex: 1, height: 8, background: 'var(--bg-muted)', borderRadius: 9999, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 9999 }} />
      </div>
      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color, minWidth: 36 }}>{pct}%</span>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-card)', borderRadius: '.875rem', border: '1px solid var(--border)', padding: '1.75rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
      <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {icon} {title}
      </h2>
      {children}
    </div>
  );
}

export default function ForecastReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState('free');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      
      const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single();
      if (profile) setPlan(profile.plan);

      if (id === 'demo') {
        setData(DEMO_DATA);
        setLoading(false);
        return;
      }

      const { data: result } = await supabase
        .from('forecast_results')
        .select('result_data, forecasts!inner(user_id)')
        .eq('forecast_id', id)
        .single();
      if (!result) { setError('Forecast not found'); setLoading(false); return; }
      setData(result.result_data as ForecastData);
      setLoading(false);
    })();
  }, [id, router]);

  const downloadJSON = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `forecast-${id}.json`; a.click();
  };

  const downloadPDF = async () => {
    setDownloadingPdf(true);
    try {
      // Dynamically import so it doesn't break SSR
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById('report-content');
      if (!element) {
        console.error('Report content element not found');
        return;
      }
      
      const opt = {
        margin:       [0.4, 0.4, 0.8, 0.4] as [number, number, number, number], // Leave room at bottom for watermark
        filename:     `AuraTrend-Forecast-${id}.pdf`,
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false, backgroundColor: '#070810' },
        jsPDF:        { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const },
        pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
      };
      
      await (html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf: any) => {
        const totalPages = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          pdf.setPage(i);
          pdf.setFontSize(10);
          pdf.setTextColor(150);
          // Left watermark
          pdf.text('Generated by Aura Trend Fashion Forecaster', 0.4, pdf.internal.pageSize.getHeight() - 0.4);
          // Right page number
          pdf.text(`Page ${i} of ${totalPages}`, pdf.internal.pageSize.getWidth() - 1.0, pdf.internal.pageSize.getHeight() - 0.4);
        }
      }) as any).save();
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif', background: 'var(--bg-base)' }}><div className="spinner spinner-dark" style={{ width: 36, height: 36 }} /></div>;
  if (error || !data) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif', color: 'var(--error)', background: 'var(--bg-base)' }}>{error || 'Error loading forecast'}</div>;

  const maxUnits = data.demand.monthly_breakdown ? Math.max(...data.demand.monthly_breakdown.map(m => m.units)) : 1;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Header */}
      <header className="glass-header hide-on-print">
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 1.5rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <span style={{ color: 'var(--border)' }}>|</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} color="var(--brand)" />
              <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{data.metadata.season} · {data.metadata.region}</span>
              <span style={{ fontSize: '0.75rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', padding: '0.15rem 0.625rem', borderRadius: 9999, fontWeight: 600, textTransform: 'capitalize' }}>{data.metadata.segment}</span>
            </div>

          </div>
          {plan !== 'free' && (
            <div style={{ display: 'flex', gap: '0.5rem' }} className="hide-on-print">
              <button onClick={downloadJSON} className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Download size={14} /> JSON
              </button>
              <button onClick={downloadPDF} disabled={downloadingPdf} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                {downloadingPdf ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <FileText size={14} />} 
                {downloadingPdf ? 'Generating...' : 'Download PDF'}
              </button>
            </div>
          )}
        </div>
      </header>

      <main id="report-content" style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        {/* Executive Summary */}
        <Section title="Executive Summary" icon="🎯">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1.5rem', alignItems: 'start' }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--brand)', marginBottom: '0.5rem' }}>&ldquo;{data.theme.name}&rdquo;</div>
              <p style={{ color: 'var(--text-primary)', lineHeight: 1.75, marginBottom: '0.875rem' }}>{data.theme.description}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{data.overall_strategy}</p>
            </div>
            <div style={{ textAlign: 'center', background: 'var(--brand-alpha-8)', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', minWidth: 120 }}>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--brand)' }}>{Math.round(data.metadata.overall_confidence * 100)}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Confidence</div>
            </div>
          </div>
          <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem' }}>
            {[
              { label: 'Est. Monthly Units', value: data.demand.estimated_units_monthly.toLocaleString() },
              { label: 'Revenue Potential', value: data.demand.revenue_potential.toLocaleString() },
              { label: 'Season Total', value: data.demand.total_season_units.toLocaleString() },
              { label: 'Repeat Purchase', value: `${Math.round(data.demand.repeat_purchase_rate * 100)}%` },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--bg-surface)', borderRadius: '0.625rem', padding: '1rem', textAlign: 'center', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Color Palette */}
        <Section title="Color Palette" icon="🎨">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.colors.map(c => (
              <div key={c.rank} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 52, height: 52, borderRadius: '0.625rem', background: c.hex, border: '2px solid var(--border)', flexShrink: 0 }} title={c.hex} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.name}</span>
                    <code style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', padding: '0.1em 0.4em', borderRadius: 4, color: 'var(--text-secondary)' }}>{c.hex}</code>
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', padding: '0.1em 0.5em', borderRadius: 9999, textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{c.usage}</span>
                    {c.rank === 1 && <span style={{ fontSize: '0.75rem', background: 'var(--warning-alpha-15)', color: 'var(--warning)', padding: '0.1em 0.5em', borderRadius: 9999, fontWeight: 700 }}>Primary</span>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>{c.description}</p>
                  <ConfBar v={c.confidence} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Silhouettes */}
        <Section title="Silhouettes" icon="👗">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {data.silhouettes.map(s => (
              <div key={s.rank} style={{ border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>#{s.rank} {s.name}</span>
                      <span style={{ fontSize: '0.75rem', padding: '0.15em 0.6em', borderRadius: 9999, fontWeight: 700, background: s.manufacturing_difficulty === 'easy' ? 'var(--success-alpha-15)' : s.manufacturing_difficulty === 'medium' ? 'var(--warning-alpha-15)' : 'var(--error-alpha-15)', color: s.manufacturing_difficulty === 'easy' ? 'var(--success)' : s.manufacturing_difficulty === 'medium' ? 'var(--warning)' : 'var(--error)' }}>{s.manufacturing_difficulty}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.375rem' }}>{s.description}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{s.estimated_units_monthly.toLocaleString()} units/mo</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Price: {s.price_point}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', marginBottom: '0.625rem', background: 'var(--bg-surface)', padding: '0.625rem', borderRadius: '0.5rem' }}>💡 {s.why_will_sell}</p>
                <ConfBar v={s.confidence} />
              </div>
            ))}
          </div>
        </Section>

        {/* Materials */}
        <Section title="Materials & Fabrics" icon="🧵">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1rem' }}>
            {data.materials.map(m => (
              <div key={m.rank} style={{ border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>#{m.rank} {m.name}</div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{m.why_trending}</p>
                <div style={{ fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
                  <div style={{ color: 'var(--text-primary)' }}>Cost/meter: <strong>{m.cost_per_meter}</strong></div>
                  <div style={{ color: 'var(--text-primary)' }}>Profit margin: <strong style={{ color: 'var(--success)' }}>{m.profit_margin_percent}%</strong></div>
                  <div style={{ color: 'var(--text-primary)' }}>BD availability: <strong style={{ color: m.bangladesh_availability ? 'var(--success)' : 'var(--error)' }}>{m.bangladesh_availability ? 'Yes ✓' : 'No'}</strong></div>
                </div>
                <ConfBar v={m.confidence} />
              </div>
            ))}
          </div>
        </Section>

        {/* Pricing */}
        <Section title="Pricing Strategy" icon="💰">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: 'linear-gradient(135deg,var(--brand),var(--brand-teal))', color: '#fff', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', opacity: 0.8 }}>Recommended Retail</div>
              <div style={{ fontSize: '2rem', fontWeight: 800 }}>{data.pricing.recommended_retail.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'capitalize' }}>{data.pricing.market_positioning}</div>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Peak Season</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{data.pricing.seasonal_variation?.peak_price?.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{data.pricing.seasonal_variation?.peak_months?.join(', ')}</div>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Off-Season</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{data.pricing.seasonal_variation?.off_season_price?.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sustainability premium: +{data.pricing.sustainability_premium}</div>
            </div>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.7 }}>{data.pricing.why_this_price}</p>
          <div style={{ marginTop: '0.75rem' }}><ConfBar v={data.pricing.confidence} /></div>
        </Section>

        {/* Demand Chart */}
        <div style={{ position: 'relative' }}>
          {plan === 'free' && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(7,8,16,0.6)', backdropFilter: 'blur(8px)', borderRadius: '0.875rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', border: '1px solid var(--border)' }}>
              <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, var(--warning), var(--accent-gold))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <TrendingUp size={24} color="#000" />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Pro Feature: Demand Analytics</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: 300 }}>Upgrade to see exact unit projections, revenue potential, and month-by-month demand curves.</p>
              <Link href="/pricing" className="btn btn-gold">Upgrade to Pro</Link>
            </div>
          )}
          <Section title="Demand Forecast" icon="📊">
            {data.demand.monthly_breakdown && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1rem' }}>
                {data.demand.monthly_breakdown.map(m => (
                  <div key={m.month} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ width: 40, fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, flexShrink: 0 }}>{m.month.slice(0, 3)}</span>
                    <div style={{ flex: 1, height: 14, background: 'var(--bg-muted)', borderRadius: 9999, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(m.units / maxUnits) * 100}%`, background: 'linear-gradient(90deg,var(--brand),var(--brand-teal))', borderRadius: 9999 }} />
                    </div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', width: 70, textAlign: 'right' }}>{m.units.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
            <ConfBar v={data.demand.confidence} />
          </Section>
        </div>

        {/* Design Details */}
        <Section title="Design Details" icon="🎯">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1rem' }}>
            {[
              { label: 'Primary Print', value: data.design_details.primary_print },
              { label: 'Embroidery', value: data.design_details.embroidery_trend },
              { label: 'Embellishment', value: data.design_details.embellishment_level },
              { label: 'Cost Impact', value: `+${data.design_details.cost_impact_percent}%` },
            ].map(i => (
              <div key={i.label} style={{ background: 'var(--bg-surface)', borderRadius: '0.625rem', padding: '0.875rem', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>{i.label}</div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{i.value}</div>
              </div>
            ))}
          </div>
          {data.design_details.cultural_elements?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {data.design_details.cultural_elements.map(el => (
                <span key={el} style={{ fontSize: '0.8125rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', padding: '0.2em 0.75em', borderRadius: 9999, fontWeight: 600 }}>{el}</span>
              ))}
            </div>
          )}
        </Section>

        {/* Risks & Opportunities */}
        <div style={{ position: 'relative' }}>
          {plan === 'free' && (
            <div style={{ position: 'absolute', inset: 0, zIndex: 10, background: 'rgba(7,8,16,0.6)', backdropFilter: 'blur(8px)', borderRadius: '0.875rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', border: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Pro Feature: Risk & Opportunities</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: 300 }}>Identify supply chain risks and hidden market opportunities to maximize profit.</p>
              <Link href="/pricing" className="btn btn-primary">Upgrade to Pro</Link>
            </div>
          )}
          <Section title="Risks & Mitigations" icon="⚠️">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {data.risks.map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', background: r.probability_percent > 50 ? 'var(--error-alpha-15)' : r.probability_percent > 25 ? 'var(--warning-alpha-15)' : 'var(--success-alpha-15)', color: r.probability_percent > 50 ? 'var(--error)' : r.probability_percent > 25 ? 'var(--warning)' : 'var(--success)', flexShrink: 0 }}>
                    {r.probability_percent}%
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{r.risk}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Mitigation: {r.mitigation}</div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Opportunities" icon="💡">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1rem' }}>
              {data.opportunities.map((o, i) => (
                <div key={i} style={{ background: 'var(--success-alpha-10)', border: '1px solid var(--success-alpha-30)', borderRadius: '0.75rem', padding: '1.25rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: '0.5rem' }}>{o.opportunity}</div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{o.how_to_capitalize}</p>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--success)' }}>Impact: {o.revenue_impact}</div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Recommendations */}
        <Section title="Recommendations" icon="✅">
          <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.recommendations.map((r, i) => (
              <li key={i} style={{ color: 'var(--text-primary)', lineHeight: 1.7, fontSize: '0.9375rem' }}>{r}</li>
            ))}
          </ol>
        </Section>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', paddingTop: '1rem' }} className="hide-on-print">
          <Link href="/dashboard" className="btn btn-outline">← Back to Dashboard</Link>
          {plan !== 'free' && (
            <>
              <button onClick={downloadJSON} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Download size={16} /> JSON
              </button>
              <button onClick={downloadPDF} disabled={downloadingPdf} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {downloadingPdf ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <FileText size={16} />}
                {downloadingPdf ? 'Generating...' : 'Download PDF'}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

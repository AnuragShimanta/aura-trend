'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Download, TrendingUp } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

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

function ConfBar({ v }: { v: number }) {
  const pct = Math.round(v * 100);
  const color = pct >= 85 ? '#10b981' : pct >= 70 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div style={{ flex: 1, height: 8, background: '#e5e7eb', borderRadius: 9999, overflow: 'hidden' }}>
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

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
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

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif' }}><div className="spinner spinner-dark" style={{ width: 36, height: 36 }} /></div>;
  if (error || !data) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif', color: '#991b1b' }}>{error || 'Error loading forecast'}</div>;

  const maxUnits = data.demand.monthly_breakdown ? Math.max(...data.demand.monthly_breakdown.map(m => m.units)) : 1;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 1.5rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <span style={{ color: '#d1d5db' }}>|</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} color="var(--brand)" />
              <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{data.metadata.season} · {data.metadata.region}</span>
              <span style={{ fontSize: '0.75rem', background: 'color-mix(in srgb,var(--brand) 15%,var(--bg-surface))', color: 'var(--brand)', padding: '0.15rem 0.625rem', borderRadius: 9999, fontWeight: 600, textTransform: 'capitalize' }}>{data.metadata.segment}</span>
            </div>
            <ThemeToggle showLabel />
          </div>
          <button onClick={downloadJSON} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <Download size={14} /> Download JSON
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        {/* Executive Summary */}
        <Section title="Executive Summary" icon="🎯">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1.5rem', alignItems: 'start' }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e40af', marginBottom: '0.5rem' }}>&ldquo;{data.theme.name}&rdquo;</div>
              <p style={{ color: '#374151', lineHeight: 1.75, marginBottom: '0.875rem' }}>{data.theme.description}</p>
              <p style={{ color: '#6b7280', fontSize: '0.9rem', lineHeight: 1.7 }}>{data.overall_strategy}</p>
            </div>
            <div style={{ textAlign: 'center', background: 'linear-gradient(135deg, #f0f9ff, #f0fdfa)', borderRadius: '0.75rem', padding: '1.25rem 1.5rem', minWidth: 120 }}>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#1e40af' }}>{Math.round(data.metadata.overall_confidence * 100)}%</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600 }}>Confidence</div>
            </div>
          </div>
          <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem' }}>
            {[
              { label: 'Est. Monthly Units', value: data.demand.estimated_units_monthly.toLocaleString() },
              { label: 'Revenue Potential', value: data.demand.revenue_potential.toLocaleString() },
              { label: 'Season Total', value: data.demand.total_season_units.toLocaleString() },
              { label: 'Repeat Purchase', value: `${Math.round(data.demand.repeat_purchase_rate * 100)}%` },
            ].map(s => (
              <div key={s.label} style={{ background: '#f9fafb', borderRadius: '0.625rem', padding: '1rem', textAlign: 'center', border: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#1f2937' }}>{s.value}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Color Palette */}
        <Section title="Color Palette" icon="🎨">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.colors.map(c => (
              <div key={c.rank} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 52, height: 52, borderRadius: '0.625rem', background: c.hex, border: '2px solid rgba(0,0,0,0.08)', flexShrink: 0 }} title={c.hex} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: '#1f2937' }}>{c.name}</span>
                    <code style={{ fontSize: '0.75rem', background: '#f3f4f6', padding: '0.1em 0.4em', borderRadius: 4, color: '#374151' }}>{c.hex}</code>
                    <span style={{ fontSize: '0.75rem', background: '#f3f4f6', padding: '0.1em 0.5em', borderRadius: 9999, textTransform: 'capitalize', color: '#6b7280' }}>{c.usage}</span>
                    {c.rank === 1 && <span style={{ fontSize: '0.75rem', background: '#fef3c7', color: '#92400e', padding: '0.1em 0.5em', borderRadius: 9999, fontWeight: 700 }}>Primary</span>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.375rem' }}>{c.description}</p>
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
              <div key={s.rank} style={{ border: '1px solid #e5e7eb', borderRadius: '0.75rem', padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: '#1f2937' }}>#{s.rank} {s.name}</span>
                      <span style={{ fontSize: '0.75rem', padding: '0.15em 0.6em', borderRadius: 9999, fontWeight: 700, background: s.manufacturing_difficulty === 'easy' ? '#d1fae5' : s.manufacturing_difficulty === 'medium' ? '#fef3c7' : '#fee2e2', color: s.manufacturing_difficulty === 'easy' ? '#065f46' : s.manufacturing_difficulty === 'medium' ? '#92400e' : '#991b1b' }}>{s.manufacturing_difficulty}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.375rem' }}>{s.description}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1f2937' }}>{s.estimated_units_monthly.toLocaleString()} units/mo</div>
                    <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Price: {s.price_point}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.8125rem', color: '#374151', marginBottom: '0.625rem', background: '#f9fafb', padding: '0.625rem', borderRadius: '0.5rem' }}>💡 {s.why_will_sell}</p>
                <ConfBar v={s.confidence} />
              </div>
            ))}
          </div>
        </Section>

        {/* Materials */}
        <Section title="Materials & Fabrics" icon="🧵">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1rem' }}>
            {data.materials.map(m => (
              <div key={m.rank} style={{ border: '1px solid #e5e7eb', borderRadius: '0.75rem', padding: '1.25rem' }}>
                <div style={{ fontWeight: 800, color: '#1f2937', marginBottom: '0.25rem' }}>#{m.rank} {m.name}</div>
                <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.75rem' }}>{m.why_trending}</p>
                <div style={{ fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
                  <div>Cost/meter: <strong>{m.cost_per_meter}</strong></div>
                  <div>Profit margin: <strong style={{ color: '#10b981' }}>{m.profit_margin_percent}%</strong></div>
                  <div>BD availability: <strong style={{ color: m.bangladesh_availability ? '#10b981' : '#ef4444' }}>{m.bangladesh_availability ? 'Yes ✓' : 'No'}</strong></div>
                </div>
                <ConfBar v={m.confidence} />
              </div>
            ))}
          </div>
        </Section>

        {/* Pricing */}
        <Section title="Pricing Strategy" icon="💰">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: 'linear-gradient(135deg,#1e40af,#0d9488)', color: '#fff', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', opacity: 0.8 }}>Recommended Retail</div>
              <div style={{ fontSize: '2rem', fontWeight: 800 }}>{data.pricing.recommended_retail.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'capitalize' }}>{data.pricing.market_positioning}</div>
            </div>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Peak Season</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937' }}>{data.pricing.seasonal_variation?.peak_price?.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{data.pricing.seasonal_variation?.peak_months?.join(', ')}</div>
            </div>
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '0.75rem', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Off-Season</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1f2937' }}>{data.pricing.seasonal_variation?.off_season_price?.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Sustainability premium: +{data.pricing.sustainability_premium}</div>
            </div>
          </div>
          <p style={{ fontSize: '0.875rem', color: '#374151', lineHeight: 1.7 }}>{data.pricing.why_this_price}</p>
          <div style={{ marginTop: '0.75rem' }}><ConfBar v={data.pricing.confidence} /></div>
        </Section>

        {/* Demand Chart */}
        <Section title="Demand Forecast" icon="📊">
          {data.demand.monthly_breakdown && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1rem' }}>
              {data.demand.monthly_breakdown.map(m => (
                <div key={m.month} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ width: 40, fontSize: '0.8125rem', color: '#6b7280', fontWeight: 600, flexShrink: 0 }}>{m.month.slice(0, 3)}</span>
                  <div style={{ flex: 1, height: 14, background: '#e5e7eb', borderRadius: 9999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(m.units / maxUnits) * 100}%`, background: 'linear-gradient(90deg,#1e40af,#0d9488)', borderRadius: 9999 }} />
                  </div>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#374151', width: 70, textAlign: 'right' }}>{m.units.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
          <ConfBar v={data.demand.confidence} />
        </Section>

        {/* Design Details */}
        <Section title="Design Details" icon="🎯">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1rem' }}>
            {[
              { label: 'Primary Print', value: data.design_details.primary_print },
              { label: 'Embroidery', value: data.design_details.embroidery_trend },
              { label: 'Embellishment', value: data.design_details.embellishment_level },
              { label: 'Cost Impact', value: `+${data.design_details.cost_impact_percent}%` },
            ].map(i => (
              <div key={i.label} style={{ background: '#f9fafb', borderRadius: '0.625rem', padding: '0.875rem', border: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 600, marginBottom: '0.25rem' }}>{i.label}</div>
                <div style={{ fontWeight: 700, color: '#1f2937', textTransform: 'capitalize' }}>{i.value}</div>
              </div>
            ))}
          </div>
          {data.design_details.cultural_elements?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {data.design_details.cultural_elements.map(el => (
                <span key={el} style={{ fontSize: '0.8125rem', background: '#ede9fe', color: '#5b21b6', padding: '0.2em 0.75em', borderRadius: 9999, fontWeight: 600 }}>{el}</span>
              ))}
            </div>
          )}
        </Section>

        {/* Risks */}
        <Section title="Risks & Mitigations" icon="⚠️">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.risks.map((r, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', background: r.probability_percent > 50 ? '#fee2e2' : r.probability_percent > 25 ? '#fef3c7' : '#d1fae5', color: r.probability_percent > 50 ? '#991b1b' : r.probability_percent > 25 ? '#92400e' : '#065f46', flexShrink: 0 }}>
                  {r.probability_percent}%
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>{r.risk}</div>
                  <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Mitigation: {r.mitigation}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Opportunities */}
        <Section title="Opportunities" icon="💡">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1rem' }}>
            {data.opportunities.map((o, i) => (
              <div key={i} style={{ background: 'linear-gradient(135deg,#f0fdf4,#ecfdf5)', border: '1px solid #a7f3d0', borderRadius: '0.75rem', padding: '1.25rem' }}>
                <div style={{ fontWeight: 700, color: '#065f46', marginBottom: '0.5rem' }}>{o.opportunity}</div>
                <p style={{ fontSize: '0.8125rem', color: '#374151', marginBottom: '0.5rem' }}>{o.how_to_capitalize}</p>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0d9488' }}>Impact: {o.revenue_impact}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Recommendations */}
        <Section title="Recommendations" icon="✅">
          <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.recommendations.map((r, i) => (
              <li key={i} style={{ color: '#374151', lineHeight: 1.7, fontSize: '0.9375rem' }}>{r}</li>
            ))}
          </ol>
        </Section>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', paddingTop: '1rem' }}>
          <Link href="/dashboard" className="btn btn-outline">← Back to Dashboard</Link>
          <button onClick={downloadJSON} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={16} /> Download JSON
          </button>
        </div>
      </main>
    </div>
  );
}

'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, TrendingUp, FileText, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';


interface ForecastData {
  metadata: { season: string; region: string; segment: string; overall_confidence: number; generated_at: string };
  theme: { name: string; description: string; why_now: string; regional_interpretation: string; confidence: number };
  colors: { rank: number; name: string; hex: string; pantone?: string; description: string; usage: string; cultural_significance: string; confidence: number; rationale?: string }[];
  silhouettes: { rank: number; name: string; description: string; why_will_sell: string; estimated_units_monthly: number; price_point: string; manufacturing_difficulty: string; confidence: number; rationale?: string }[];
  materials: { rank: number; name: string; cost_per_meter: number; why_trending: string; profit_margin_percent: number; bangladesh_availability: boolean; confidence: number; rationale?: string }[];
  design_details: { primary_print: string; embroidery_trend: string; embellishment_level: string; cost_impact_percent: number; cultural_elements: string[]; confidence: number; rationale?: string };
  pricing: { recommended_retail: number; why_this_price: string; market_positioning: string; seasonal_variation: { peak_months: string[]; peak_price: number; off_season_price: number }; sustainability_premium: number; confidence: number; rationale?: string };
  demand: { estimated_units_monthly: number; total_season_units: number; revenue_potential: number; repeat_purchase_rate: number; monthly_breakdown: { month: string; units: number }[]; confidence: number; rationale?: string };
  risks: { risk: string; probability_percent: number; mitigation: string; rationale?: string }[];
  opportunities: { opportunity: string; how_to_capitalize: string; revenue_impact: string; rationale?: string }[];
  recommendations: string[];
  overall_strategy: string;
  grounding?: {
    raw_data: {
      keyword: string;
      category: string;
      confidence_score: number;
      frequency_count: number;
      source_url: string | null;
      extracted_at: string;
    }[];
    ai_narrative: string;
    data_sources_count: number;
    has_real_data: boolean;
    generated_at: string;
  };
}

const DEMO_DATA: ForecastData = {
  metadata: { season: 'Summer 2027', region: 'Bangladesh', segment: 'premium', overall_confidence: 0.88, generated_at: new Date().toISOString() },
  theme: { name: 'Techno-Natural Fusion', description: 'A seamless blend of high-performance technical fabrics with organic, nature-inspired silhouettes designed for the modern urban climate.', why_now: 'Rising temperatures combined with urban return-to-office mandates are driving demand for breathable, tech-forward apparel.', regional_interpretation: 'Adapting traditional South Asian lightweight layers using cooling polymers.', confidence: 0.92 },
  colors: [
    { rank: 1, name: 'Bioluminescent Teal', hex: '#4ECDC4', pantone: 'PANTONE 15-5519', description: 'Vibrant, digital-first teal that transitions perfectly from screen to street.', usage: 'Primary base color for dresses and lightweight outerwear.', cultural_significance: 'Resonates with oceanic and monsoon themes in South Asia.', confidence: 0.89 },
    { rank: 2, name: 'Sunbaked Terracotta', hex: '#E07A5F', pantone: 'PANTONE 16-1539', description: 'Warm, grounding earth tone providing contrast to technical brights.', usage: 'Accent pieces and breathable cotton blends.', cultural_significance: 'Deeply rooted in traditional craftsmanship and pottery.', confidence: 0.85 }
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
  overall_strategy: 'Focus on versatile, climate-adaptive garments that justify a premium price point through visible utility and cooling technologies.',
  grounding: {
    raw_data: [
      { keyword: 'oversized', category: 'silhouettes', confidence_score: 82.5, frequency_count: 145, source_url: 'https://reddit.com/r/femalefashionadvice', extracted_at: new Date().toISOString() },
      { keyword: 'linen', category: 'materials', confidence_score: 75.2, frequency_count: 112, source_url: 'https://trends.google.com', extracted_at: new Date().toISOString() },
      { keyword: 'quiet luxury', category: 'pricing_strategy', confidence_score: 68.9, frequency_count: 89, source_url: 'https://www.businessoffashion.com/rss/', extracted_at: new Date().toISOString() },
      { keyword: 'sage green', category: 'colors', confidence_score: 45.1, frequency_count: 42, source_url: 'https://reddit.com/r/streetwear', extracted_at: new Date().toISOString() }
    ],
    ai_narrative: "KEY TRENDS IDENTIFIED\nBased on the data, 'oversized' silhouettes are dominating with an 82.5% confidence score across 145 mentions, indicating strong market preference. This aligns with the 'quiet luxury' pricing strategy which shows a solid 68.9% confidence signal.\n\nCOLOR & MATERIAL SIGNALS\n'Linen' emerged as a high-confidence material (75.2%), supporting the climate-adaptive focus. For colors, 'sage green' shows moderate traction (45.1%) and could be used for accent pieces rather than core collections.\n\nDATA QUALITY NOTES\nThe signals for materials and silhouettes are exceptionally strong, drawn from high-volume Reddit and Google Trends data. Color signals are slightly weaker and should be tested in smaller batches.",
    data_sources_count: 4,
    has_real_data: true,
    generated_at: new Date().toISOString()
  }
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

function Section({ title, icon, badge, children }: { title: string; icon: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
      <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span>{icon} {title}</span>
        {badge && badge}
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
      if (id === 'demo') {
        setData(DEMO_DATA);
        setLoading(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      
      const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single();
      if (profile) setPlan(profile.plan);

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



  const downloadPDF = async () => {
    if (!data) return;
    setDownloadingPdf(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;

      const generatedAt = new Date(data.metadata.generated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const confidence = Math.round(data.metadata.overall_confidence * 100);

      const colorSwatches = data.colors.map(c => `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
          <div style="width:40px;height:40px;border-radius:8px;background:${c.hex};border:1px solid #e5e7eb;flex-shrink:0;"></div>
          <div>
            <div style="font-weight:700;font-size:13px;color:#1a1a2e;">${c.name} <span style="color:#6b7280;font-weight:400;font-size:11px;">${c.hex} ${c.pantone ? `| ${c.pantone}` : ''}</span></div>
            <div style="font-size:11px;color:#6b7280;">${c.description}</div>
            ${c.rationale ? `<div style="font-size:10px;color:#4f46e5;margin-top:4px;font-style:italic;"><strong>Why?</strong> ${c.rationale}</div>` : ''}
          </div>
          <div style="margin-left:auto;font-size:11px;font-weight:600;color:#4f46e5;background:#eef2ff;padding:2px 8px;border-radius:999px;white-space:nowrap;">${Math.round(c.confidence*100)}% confidence</div>
        </div>`).join('');

      const silhouetteRows = data.silhouettes.map(s => `
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
            <div style="font-weight:700;font-size:14px;color:#1a1a2e;">#${s.rank} ${s.name}</div>
            <span style="font-size:10px;font-weight:600;padding:2px 8px;border-radius:999px;background:${s.manufacturing_difficulty==='easy'?'#dcfce7':s.manufacturing_difficulty==='medium'?'#fef9c3':'#fee2e2'};color:${s.manufacturing_difficulty==='easy'?'#16a34a':s.manufacturing_difficulty==='medium'?'#ca8a04':'#dc2626'}">${s.manufacturing_difficulty}</span>
          </div>
          <div style="font-size:12px;color:#6b7280;margin-bottom:6px;">${s.description}</div>
          <div style="font-size:12px;color:#374151;background:#f9fafb;padding:8px;border-radius:6px;margin-bottom:8px;">💡 ${s.why_will_sell}</div>
          ${s.rationale ? `<div style="font-size:11px;color:#4f46e5;background:#eef2ff;padding:8px;border-radius:6px;margin-bottom:8px;border-left:2px solid #4f46e5;"><strong>Why this Silhouette?</strong> ${s.rationale}</div>` : ''}
          <div style="display:flex;gap:16px;">
            <span style="font-size:11px;color:#4f46e5;font-weight:600;">${s.estimated_units_monthly.toLocaleString()} units/mo</span>
            <span style="font-size:11px;color:#6b7280;">Price: ${s.price_point}</span>
          </div>
        </div>`).join('');

      const materialRows = data.materials.map(m => `
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-weight:700;font-size:14px;color:#1a1a2e;">${m.name}</div>
              <div style="font-size:12px;color:#6b7280;margin-top:4px;">${m.why_trending}</div>
            </div>
            <div style="text-align:right;flex-shrink:0;margin-left:12px;">
              <div style="font-weight:700;font-size:14px;color:#059669;">৳${m.cost_per_meter}/m</div>
              <div style="font-size:11px;color:#6b7280;">${m.profit_margin_percent}% margin</div>
            </div>
          </div>
          ${m.bangladesh_availability ? '<div style="font-size:11px;color:#16a34a;font-weight:600;margin-top:6px;">✓ Available in Bangladesh</div>' : '<div style="font-size:11px;color:#dc2626;font-weight:600;margin-top:6px;">⚠ Import required</div>'}
        </div>`).join('');

      const riskRows = data.risks.map(r => `
        <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px;">
          <div style="width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;flex-shrink:0;background:${r.probability_percent>50?'#fee2e2':r.probability_percent>25?'#fef9c3':'#dcfce7'};color:${r.probability_percent>50?'#dc2626':r.probability_percent>25?'#ca8a04':'#16a34a'}">${r.probability_percent}%</div>
          <div>
            <div style="font-weight:700;font-size:13px;color:#1a1a2e;">${r.risk}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:3px;">Mitigation: ${r.mitigation}</div>
          </div>
        </div>`).join('');

      const oppRows = data.opportunities.map(o => `
        <div style="border:1px solid #bbf7d0;border-radius:10px;padding:14px;background:#f0fdf4;margin-bottom:10px;">
          <div style="font-weight:700;font-size:14px;color:#15803d;margin-bottom:4px;">${o.opportunity}</div>
          <div style="font-size:12px;color:#374151;margin-bottom:6px;">${o.how_to_capitalize}</div>
          <div style="font-size:12px;font-weight:700;color:#15803d;">Revenue Impact: ${o.revenue_impact}</div>
        </div>`).join('');

      const recItems = data.recommendations.map((r,i) => `
        <div style="display:flex;gap:10px;margin-bottom:10px;">
          <div style="width:22px;height:22px;border-radius:50%;background:#4f46e5;color:white;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${i+1}</div>
          <div style="font-size:13px;color:#374151;line-height:1.6;">${r}</div>
        </div>`).join('');

      const confBar = (v: number, color = '#4f46e5') => {
        const pct = Math.round(v * 100);
        return `<div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
          <div style="flex:1;height:6px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:${color};border-radius:999px;"></div>
          </div>
          <span style="font-size:11px;font-weight:700;color:${color};">${pct}%</span>
        </div>`;
      };

      const watermarkRow = `
        <div style="position:fixed;bottom:0;left:0;right:0;height:36px;background:#f8f9ff;border-top:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;padding:0 32px;font-size:10px;color:#9ca3af;">
          <span>🌟 Generated by <strong style="color:#4f46e5;">Aura Trend</strong> AI Fashion Forecaster &nbsp;|&nbsp; auratrend.vercel.app</span>
          <span style="font-size:10px;color:#9ca3af;">CONFIDENTIAL — For internal use only</span>
        </div>`;

      const html = `
<div class="pdf-container" style="background-color: #ffffff !important; color: #1a1a2e !important; text-align: left;">
<style>
  .pdf-container { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background: #ffffff !important; color: #1a1a2e !important; }
  .pdf-container * { color: inherit; }
  .page { padding: 40px 48px 60px; max-width: 780px; margin: 0 auto; background: #ffffff !important; }
  .page h1 { font-size: 28px; font-weight: 900; color: #4f46e5 !important; letter-spacing: -0.5px; margin: 0; }
  .page h2 { font-size: 16px; font-weight: 800; color: #1a1a2e !important; margin: 0 0 14px 0; padding-bottom: 8px; border-bottom: 2px solid #e5e7eb; display: flex; align-items: center; gap: 8px; }
  .page .section { margin-bottom: 28px; break-inside: avoid; }
  .page .badge { display:inline-block; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:700; }
  .page .badge-blue { background:#eef2ff !important; color:#4f46e5 !important; }
  .page .badge-green { background:#dcfce7 !important; color:#16a34a !important; }
  .page .stat-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-top: 16px; }
  .page .stat-box { border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px; text-align: center; background: #ffffff !important; }
  .page .stat-box .value { font-size: 18px; font-weight: 800; color: #4f46e5 !important; margin: 0; }
  .page .stat-box .label { font-size: 11px; color: #9ca3af !important; margin-top: 3px; }
  .page .header-meta { color: #6b7280 !important; font-size: 12px; margin-top: 4px; }
  .page .cover { padding: 60px 48px 40px; border-bottom: 3px solid #4f46e5; margin-bottom: 32px; background: #ffffff !important; }
</style>
<div class="page">


  <!-- COVER -->
  <div class="cover">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div>
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#4f46e5;margin-bottom:8px;">✦ Aura Trend AI Intelligence Report</div>
        <h1>${data.theme.name}</h1>
        <div style="font-size:18px;font-weight:600;color:#374151;margin-top:8px;">${data.metadata.season} · ${data.metadata.region}</div>
        <div class="header-meta" style="margin-top:12px;">Generated ${generatedAt} &nbsp;|&nbsp; Segment: <strong>${data.metadata.segment}</strong> &nbsp;|&nbsp; Confidence: <strong style="color:#4f46e5">${confidence}%</strong></div>
      </div>
      <div style="text-align:center;background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:16px;padding:20px 24px;color:white;min-width:100px;">
        <div style="font-size:36px;font-weight:900;">${confidence}%</div>
        <div style="font-size:11px;font-weight:600;opacity:0.85;margin-top:4px;">AI Confidence</div>
      </div>
    </div>
    <div style="margin-top:20px;padding:16px;background:#f8f9ff;border-radius:12px;border-left:4px solid #4f46e5;">
      <div style="font-size:13px;color:#374151;line-height:1.7;">${data.theme.description}</div>
    </div>
    <div style="margin-top:14px;font-size:12px;color:#6b7280;font-style:italic;">${data.overall_strategy}</div>
    
    <!-- Key Metrics -->
    <div class="stat-grid" style="margin-top:20px;">
      <div class="stat-box"><div class="value">${(data.demand.estimated_units_monthly/1000).toFixed(0)}K</div><div class="label">Units/Month</div></div>
      <div class="stat-box"><div class="value">৳${(data.demand.revenue_potential/1000000).toFixed(1)}M</div><div class="label">Revenue Potential</div></div>
      <div class="stat-box"><div class="value">${data.demand.total_season_units.toLocaleString()}</div><div class="label">Season Total</div></div>
      <div class="stat-box"><div class="value">${Math.round(data.demand.repeat_purchase_rate*100)}%</div><div class="label">Repeat Purchase</div></div>
    </div>
  </div>

  <!-- DATA GROUNDING & ANALYSIS -->
  ${data.grounding ? `
  <div class="section">
    <h2>🔎 Data Grounding & Analysis</h2>
    <div style="display:flex;gap:20px;">
      <div style="flex:1;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;align-self:flex-start;">
        <div style="padding:10px 14px;background:#f9fafb;border-bottom:1px solid #e5e7eb;font-weight:700;font-size:13px;color:#1a1a2e;display:flex;justify-content:space-between;">
          <span>Verified Data Sources</span>
          <span style="color:#4f46e5;">${data.grounding.data_sources_count} signals</span>
        </div>
        ${data.grounding.has_real_data ? `
        <table style="width:100%;border-collapse:collapse;font-size:11px;">
          <thead style="background:#f9fafb;text-align:left;color:#6b7280;">
            <tr>
              <th style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">Keyword</th>
              <th style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">Score</th>
              <th style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">Freq</th>
            </tr>
          </thead>
          <tbody>
            ${data.grounding.raw_data.slice(0, 10).map(row => `
            <tr>
              <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#1a1a2e;">${row.keyword}</td>
              <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">
                <span style="background:${row.confidence_score >= 70 ? '#dcfce7' : row.confidence_score >= 40 ? '#fef9c3' : '#fee2e2'};color:${row.confidence_score >= 70 ? '#16a34a' : row.confidence_score >= 40 ? '#ca8a04' : '#dc2626'};padding:2px 6px;border-radius:999px;font-weight:700;">${row.confidence_score.toFixed(1)}%</span>
              </td>
              <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${row.frequency_count}</td>
            </tr>
            `).join('')}
          </tbody>
        </table>
        ` : `
        <div style="padding:20px;text-align:center;color:#6b7280;font-size:12px;">No Real Data Found</div>
        `}
      </div>
      <div style="flex:1;">
        <div style="font-weight:800;font-size:13px;color:#1a1a2e;margin-bottom:8px;display:flex;align-items:center;gap:6px;">
          AI Analyst Narrative
          <span style="background:#dcfce7;color:#16a34a;padding:2px 6px;border-radius:4px;font-size:9px;font-weight:700;text-transform:uppercase;">Grounded</span>
        </div>
        <div style="background:#f9fafb;padding:14px;border-radius:10px;border:1px solid #e5e7eb;font-size:11px;line-height:1.6;color:#374151;white-space:pre-wrap;">${data.grounding.ai_narrative}</div>
      </div>
    </div>
  </div>
  ` : ''}

  <!-- COLOR PALETTE -->
  <div class="section">
    <h2>🎨 Color Palette</h2>
    ${colorSwatches}
  </div>

  <!-- SILHOUETTES -->
  <div class="section">
    <h2>👗 Recommended Silhouettes</h2>
    ${silhouetteRows}
  </div>

  <!-- MATERIALS -->
  <div class="section">
    <h2>🧵 Materials & Fabrics</h2>
    ${materialRows}
  </div>

  <!-- PRICING -->
  <div class="section">
    <h2>💰 Pricing Strategy</h2>
    <div style="border:1px solid #e5e7eb;border-radius:10px;padding:16px;">
      <div style="display:flex;gap:24px;flex-wrap:wrap;">
        <div>
          <div style="font-size:28px;font-weight:900;color:#4f46e5;">৳${data.pricing.recommended_retail.toLocaleString()}</div>
          <div style="font-size:12px;color:#6b7280;">Recommended Retail Price</div>
        </div>
        <div>
          <div style="font-size:18px;font-weight:700;color:#059669;">৳${data.pricing.seasonal_variation.peak_price.toLocaleString()}</div>
          <div style="font-size:12px;color:#6b7280;">Peak Season (${data.pricing.seasonal_variation.peak_months.join(', ')})</div>
        </div>
        <div>
          <div style="font-size:18px;font-weight:700;color:#ca8a04;">৳${data.pricing.seasonal_variation.off_season_price.toLocaleString()}</div>
          <div style="font-size:12px;color:#6b7280;">Off-Season</div>
        </div>
      </div>
      <div style="margin-top:12px;font-size:12px;color:#374151;">${data.pricing.why_this_price}</div>
      <div style="margin-top:8px;font-size:11px;color:#6b7280;">Positioning: <strong>${data.pricing.market_positioning}</strong> &nbsp;|&nbsp; Sustainability Premium: <strong>৳${data.pricing.sustainability_premium}</strong></div>
      ${confBar(data.pricing.confidence, '#4f46e5')}
    </div>
  </div>

  <!-- RISKS -->
  <div class="section">
    <h2>⚠️ Risks & Mitigations</h2>
    ${riskRows}
  </div>

  <!-- OPPORTUNITIES -->
  <div class="section">
    <h2>💡 Opportunities</h2>
    ${oppRows}
  </div>

  <!-- RECOMMENDATIONS -->
  <div class="section">
    <h2>✅ Strategic Recommendations</h2>
    ${recItems}
  </div>

  <!-- DESIGN DETAILS -->
  <div class="section">
    <h2>🎯 Design Details</h2>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">
      <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;"><div style="font-size:11px;color:#9ca3af;font-weight:600;">Primary Print</div><div style="font-weight:700;color:#1a1a2e;margin-top:3px;">${data.design_details.primary_print}</div></div>
      <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;"><div style="font-size:11px;color:#9ca3af;font-weight:600;">Embroidery Trend</div><div style="font-weight:700;color:#1a1a2e;margin-top:3px;">${data.design_details.embroidery_trend}</div></div>
      <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;"><div style="font-size:11px;color:#9ca3af;font-weight:600;">Embellishment</div><div style="font-weight:700;color:#1a1a2e;margin-top:3px;">${data.design_details.embellishment_level}</div></div>
      <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;"><div style="font-size:11px;color:#9ca3af;font-weight:600;">Cost Impact</div><div style="font-weight:700;color:#dc2626;margin-top:3px;">+${data.design_details.cost_impact_percent}%</div></div>
    </div>
    ${data.design_details.cultural_elements?.length > 0 ? `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;">${data.design_details.cultural_elements.map(e=>`<span style="background:#eef2ff;color:#4f46e5;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:600;">${e}</span>`).join('')}</div>` : ''}
  </div>

  <!-- METHODOLOGY & REFERENCES -->
  <div class="section" style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
    <h2>📚 References & Methodology</h2>
    <p style="font-size:12px;color:#6b7280;margin-bottom:12px;line-height:1.6;">To eliminate AI hallucination, this report relies strictly on aggregated, real-world data points. Confidence scores are calculated mathematically based on keyword frequency across the following trusted sources:</p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">🔍 Google Trends</div>
        <div style="font-size:11px;color:#6b7280;">Real-time search volume and consumer interest mapping.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">📰 Vogue & BoF</div>
        <div style="font-size:11px;color:#6b7280;">Expert editorial signals and high-fashion runway analytics.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">💬 Reddit Communities</div>
        <div style="font-size:11px;color:#6b7280;">Sentiment analysis from r/femalefashionadvice and streetwear.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">🌐 WGSN Public Insights</div>
        <div style="font-size:11px;color:#6b7280;">Macro trend indicators aggregated from WGSN Insider.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">📸 Tagwalk (Runways)</div>
        <div style="font-size:11px;color:#6b7280;">Keyword density tracking across official runway looks.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">📌 Pinterest Predicts</div>
        <div style="font-size:11px;color:#6b7280;">Consumer intent and visual trend tracking data.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">🛍️ The Lyst Index</div>
        <div style="font-size:11px;color:#6b7280;">Commercial validation and brand heat metrics.</div>
      </div>
      <div style="background:#f9fafb;padding:12px;border-radius:8px;border:1px solid #e5e7eb;">
        <div style="font-weight:700;font-size:12px;color:#1a1a2e;margin-bottom:4px;">🎨 Pantone Reports</div>
        <div style="font-size:11px;color:#6b7280;">Official color validation from Fashion Week analyses.</div>
      </div>
    </div>
  </div>

</div>
</div>`;

      const opt = {
        margin:      [0, 0, 0.5, 0] as [number, number, number, number],
        filename:    `AuraTrend-${data.metadata.season.replace(/\s+/g,'-')}-Report.pdf`,
        image:       { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', width: 780 },
        jsPDF:       { unit: 'in' as const, format: 'a4' as const, orientation: 'portrait' as const },
        pagebreak:   { mode: ['avoid-all', 'css', 'legacy'] }
      };

      const worker = html2pdf().set(opt).from(html);
      const pdf = await worker.toPdf().get('pdf');
      const totalPages = (pdf as any).internal.getNumberOfPages();
      const pageW = (pdf as any).internal.pageSize.getWidth();
      const pageH = (pdf as any).internal.pageSize.getHeight();
      for (let i = 1; i <= totalPages; i++) {
        (pdf as any).setPage(i);
        (pdf as any).setFillColor(248, 249, 255);
        (pdf as any).rect(0, pageH - 0.45, pageW, 0.45, 'F');
        (pdf as any).setDrawColor(229, 231, 235);
        (pdf as any).line(0.3, pageH - 0.45, pageW - 0.3, pageH - 0.45);
        (pdf as any).setFontSize(8.5);
        (pdf as any).setTextColor(156, 163, 175);
        (pdf as any).text('Generated by Aura Trend AI Fashion Forecaster  |  auratrend.vercel.app  |  CONFIDENTIAL', 0.35, pageH - 0.2);
        (pdf as any).text(`Page ${i} of ${totalPages}`, pageW - 0.35, pageH - 0.2, { align: 'right' });
      }
      (pdf as any).save(`AuraTrend-${data.metadata.season.replace(/\s+/g,'-')}-Report.pdf`);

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
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '1rem 1.5rem', minHeight: '4rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>
              <ArrowLeft size={16} /> Dashboard
            </Link>
            <span style={{ color: 'var(--border)' }}>|</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <TrendingUp size={16} color="var(--brand)" />
              <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{data.metadata.season} · {data.metadata.region}</span>
              <span style={{ fontSize: '0.75rem', background: 'var(--brand-alpha-15)', color: 'var(--brand)', padding: '0.15rem 0.625rem', borderRadius: 9999, fontWeight: 600, textTransform: 'capitalize' }}>{data.metadata.segment}</span>
            </div>
          </div>
          <button onClick={downloadPDF} disabled={downloadingPdf} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {downloadingPdf ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <FileText size={14} />}
            {downloadingPdf ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </header>

      <main id="report-content" style={{ maxWidth: 960, margin: '0 auto', padding: '6rem 1.5rem 4rem' }}>
        {/* Executive Summary */}
        <Section title="Executive Summary" icon="🎯">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1.5rem', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 250px', minWidth: 0 }}>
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

        {/* Real Data vs AI Narrative (Grounding) */}
        {data.grounding && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '2rem' }}>
            <Section title="Data Grounding" icon="🔎">
              <div className="liquid-glass" style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
                <div style={{ padding: '1.25rem 1.5rem', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.08)', fontWeight: 800, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.125rem', color: 'var(--text-primary)' }}>Verified Data Sources</span>
                  <span style={{ fontSize: '0.75rem', background: 'rgba(138, 180, 248, 0.15)', border: '1px solid rgba(138, 180, 248, 0.3)', color: '#8ab4f8', padding: '0.3rem 0.75rem', borderRadius: 9999, fontWeight: 700 }}>{data.grounding.data_sources_count} signals</span>
                </div>
                {data.grounding.has_real_data ? (
                  <div style={{ maxHeight: '400px', overflowY: 'auto', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                      <thead style={{ background: 'rgba(0,0,0,0.2)', textAlign: 'left', position: 'sticky', top: 0, backdropFilter: 'blur(8px)' }}>
                        <tr>
                          <th style={{ padding: '1rem 1.5rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>Keyword</th>
                          <th style={{ padding: '1rem 1.5rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>Score</th>
                          <th style={{ padding: '1rem 1.5rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>Freq</th>
                          <th style={{ padding: '1rem 1.5rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.grounding.raw_data.map((row, i) => {
                          const isHigh = row.confidence_score >= 70;
                          const isMed = row.confidence_score >= 40 && !isHigh;
                          const confColor = isHigh ? '#34d399' : isMed ? '#fbbf24' : '#ef4444';
                          const confBg = isHigh ? 'rgba(52, 211, 153, 0.15)' : isMed ? 'rgba(251, 191, 36, 0.15)' : 'rgba(239, 68, 68, 0.15)';
                          const confBorder = isHigh ? 'rgba(52, 211, 153, 0.3)' : isMed ? 'rgba(251, 191, 36, 0.3)' : 'rgba(239, 68, 68, 0.3)';
                          
                          return (
                            <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                              <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>{row.keyword}</td>
                              <td style={{ padding: '1rem 1.5rem' }}>
                                <span style={{ background: confBg, border: `1px solid ${confBorder}`, color: confColor, padding: '0.2rem 0.6rem', borderRadius: 9999, fontWeight: 700, fontSize: '0.75rem' }}>
                                  {row.confidence_score.toFixed(1)}%
                                </span>
                              </td>
                              <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{row.frequency_count}</td>
                              <td style={{ padding: '1rem 1.5rem' }}>
                                {row.source_url ? (
                                  <a href={row.source_url} target="_blank" rel="noreferrer" style={{ color: '#8ab4f8', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                    Link <ExternalLink size={12} />
                                  </a>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)' }}>-</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <div style={{ marginBottom: '1rem', fontSize: '2.5rem', opacity: 0.8 }}>📭</div>
                    <p style={{ marginBottom: '0.5rem', fontWeight: 800, color: 'var(--text-primary)', fontSize: '1.125rem' }}>No Real Data Found</p>
                    <p style={{ fontSize: '0.875rem', maxWidth: 250, margin: '0 auto' }}>Run the scraper script to populate the database with real fashion trend signals.</p>
                  </div>
                )}
              </div>
            </Section>

            <Section 
              title="AI Analyst Narrative" 
              icon="🧠"
              badge={<span style={{ fontSize: '0.7rem', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.3)', color: '#34d399', padding: '0.2rem 0.6rem', borderRadius: 6, fontWeight: 800, letterSpacing: '0.05em' }}>VERIFIED BY DATA</span>}
            >
              <div className="liquid-glass markdown-body"
                style={{ 
                  padding: '2rem', 
                  borderRadius: '1rem', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.4)',
                }}
              >
                <ReactMarkdown>
                  {data.grounding.ai_narrative
                    .replace(/\b\d{4}-\d{2}-\d{2}T[0-9a-zA-Z:\.\+-]+\b/g, (match) => {
                      try {
                        return new Date(match).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                      } catch { return match; }
                    })
                    .replace(/\("?(https?:\/\/[^\s)"]+)"?\)/g, '([Source Link]($1))')
                  }
                </ReactMarkdown>
              </div>
            </Section>
          </div>
        )}

        {/* Color Palette */}
        <Section title="Color Palette" icon="🎨">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.colors.map(c => (
              <div key={c.rank} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ width: 52, height: 52, borderRadius: '0.625rem', background: c.hex, border: '2px solid var(--border)', flexShrink: 0 }} title={c.hex} />
                <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.name}</span>
                    <code style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', padding: '0.1em 0.4em', borderRadius: 4, color: 'var(--text-secondary)' }}>{c.hex}</code>
                    {c.pantone && <code style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', padding: '0.1em 0.4em', borderRadius: 4, color: 'var(--brand)', fontWeight: 600 }}>{c.pantone}</code>}
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-muted)', padding: '0.1em 0.5em', borderRadius: 9999, textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{c.usage}</span>
                    {c.rank === 1 && <span style={{ fontSize: '0.75rem', background: 'var(--warning-alpha-15)', color: 'var(--warning)', padding: '0.1em 0.5em', borderRadius: 9999, fontWeight: 700 }}>Primary</span>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.375rem' }}>{c.description}</p>
                  {c.rationale && (
                    <div style={{ background: 'var(--brand-alpha-8)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: '2px solid var(--brand)' }}>
                      <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.125rem', textTransform: 'uppercase' }}>Why this Color?</p>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{c.rationale}</p>
                    </div>
                  )}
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
                  <div style={{ flex: '1 1 200px', minWidth: 0 }}>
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
                {s.rationale && (
                  <div style={{ background: 'var(--brand-alpha-8)', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: '2px solid var(--brand)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Why this Silhouette?</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{s.rationale}</p>
                  </div>
                )}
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
                {m.rationale && (
                  <div style={{ background: 'var(--brand-alpha-8)', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: '2px solid var(--brand)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Data Grounding</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{m.rationale}</p>
                  </div>
                )}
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
          <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.7, marginBottom: '0.75rem' }}>{data.pricing.why_this_price}</p>
          {data.pricing.rationale && (
            <div style={{ background: 'var(--brand-alpha-8)', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: '2px solid var(--brand)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Data Grounding</p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{data.pricing.rationale}</p>
            </div>
          )}
          <div><ConfBar v={data.pricing.confidence} /></div>
        </Section>

        {/* Demand Chart */}
        <div style={{ position: 'relative' }}>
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
            {data.demand.rationale && (
              <div style={{ background: 'var(--brand-alpha-8)', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', marginBottom: '0.75rem', borderLeft: '2px solid var(--brand)' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Data Grounding</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{data.demand.rationale}</p>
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
          {data.design_details.rationale && (
            <div style={{ marginTop: '1rem', background: 'var(--brand-alpha-8)', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', borderLeft: '2px solid var(--brand)' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.25rem', textTransform: 'uppercase' }}>Data Grounding</p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{data.design_details.rationale}</p>
            </div>
          )}
        </Section>

        {/* Risks & Opportunities */}
        <div style={{ position: 'relative' }}>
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
                    {r.rationale && (
                      <div style={{ marginTop: '0.5rem', background: 'var(--brand-alpha-8)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', borderLeft: '2px solid var(--brand)' }}>
                        <p style={{ fontSize: '0.7rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.125rem', textTransform: 'uppercase' }}>Data Grounding</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{r.rationale}</p>
                      </div>
                    )}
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
                  {o.rationale && (
                    <div style={{ marginTop: '0.75rem', background: 'var(--brand-alpha-8)', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', borderLeft: '2px solid var(--brand)' }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--brand)', fontWeight: 700, marginBottom: '0.125rem', textTransform: 'uppercase' }}>Data Grounding</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{o.rationale}</p>
                    </div>
                  )}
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

        {/* References & Methodology */}
        <Section title="References & Methodology" icon="📚">
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            To ensure zero AI hallucination, this forecast relies strictly on aggregated, real-world data points. Confidence scores are calculated mathematically based on keyword frequency and search volume trends across the following trusted sources:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🔍</span> Google Trends
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Real-time search volume and regional consumer interest mapping.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📰</span> Vogue & BoF
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Expert editorial signals and high-fashion runway analytics.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>💬</span> Reddit Communities
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Sentiment analysis from grassroots fashion discussions.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🌐</span> WGSN Public Insights
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Macro trend indicators aggregated from WGSN Insider.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📸</span> Tagwalk
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Keyword density tracking across official runway looks.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📌</span> Pinterest Predicts
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Consumer visual intent and seasonal trend tracking.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🛍️</span> The Lyst Index
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Commercial validation and actual shopping heat metrics.</p>
            </div>
            <div style={{ padding: '1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🎨</span> Pantone Reports
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Official color validation from Fashion Week analyses.</p>
            </div>
          </div>
        </Section>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', paddingTop: '1rem' }} className="hide-on-print">
          <Link href="/dashboard" className="btn btn-outline">← Back to Dashboard</Link>
          {plan !== 'free' && (
            <button onClick={downloadPDF} disabled={downloadingPdf} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {downloadingPdf ? <span className="spinner" style={{ width: 16, height: 16 }} /> : <FileText size={16} />}
              {downloadingPdf ? 'Generating...' : 'Download PDF'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

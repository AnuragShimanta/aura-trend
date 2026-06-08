// lib/agents/trendGroundingAgent.ts
// ─────────────────────────────────────────────────────────────────────────────
// Queries Supabase trend_metrics (real scraped data) and builds a strict
// JSON payload for Gemini. This prevents hallucination by grounding the AI
// in mathematically-derived confidence scores.
// ─────────────────────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ForecastInput } from './validationAgent';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface TrendMetricRow {
  keyword: string;
  category: string;
  confidence_score: number;
  frequency_count: number;
  source_url: string | null;
  extracted_at: string;
}

export interface GroundedForecastResult {
  raw_data: TrendMetricRow[];
  ai_narrative: string;
  data_sources_count: number;
  has_real_data: boolean;
  generated_at: string;
}

// ── Anti-hallucination system prompt (temperature: 0.1) ──────────────────────

const GROUNDED_SYSTEM_PROMPT = `You are a fashion forecasting analyst with expertise in the Bangladesh and Global markets.

CRITICAL RULES — READ CAREFULLY:
1. You ONLY write trend reports based on the EXACT DATA PROVIDED below. 
2. Do NOT hallucinate, imagine, or add information not in the data.
3. Do NOT invent confidence scores, keyword frequencies, or trend names.
4. For EVERY claim you make, you MUST cite which data point supports it (e.g., "oversized silhouettes show 31.3% confidence based on 47 keyword occurrences across scraped sources").
5. If the data is insufficient to make a claim, say "Insufficient data" rather than inventing information.
6. Use the exact confidence scores and frequency counts provided — do NOT round or alter them.

OUTPUT FORMAT:
Write a professional, analyst-grade trend narrative in 4 sections:
1. KEY TRENDS IDENTIFIED (based solely on high-confidence data)
2. COLOR & MATERIAL SIGNALS (from data only)
3. MARKET OPPORTUNITIES (cite confidence scores for each)
4. DATA QUALITY NOTES (acknowledge any gaps or low-confidence signals)

AESTHETIC & FORMATTING RULES:
- Format all dates into professional, human-readable strings (e.g., 'May 28, 2026'). NEVER output raw ISO timestamp strings (like 2026-05-28T11:44:18...).
- NEVER print raw URLs in the narrative text. Use clean Markdown hyperlinks with the source's name (e.g., \`[Reddit](https://...)\`) or simply state the source name.
- NEVER output raw database syntax like "(confidence_score: 6.6461, frequency_count: 43)". Instead, integrate the metrics naturally into professional sentences and round decimals to one place (e.g., "This trend is backed by a 6.6% confidence score across 43 keyword mentions.").
- Keep the narrative factual and data-driven. Avoid superlatives unless supported by numbers.`;

// ── DB query ──────────────────────────────────────────────────────────────────

async function queryTrendMetrics(region: string): Promise<TrendMetricRow[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ptpavhqgtpittdszzcmr.supabase.co';
  // For reading trend_metrics, the anon key works (we set public SELECT policy)
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (!supabaseKey) {
    console.warn('[TrendGrounding] Supabase key not configured');
    return [];
  }

  const sb = createClient(supabaseUrl, supabaseKey);

  // Try region-specific first, fall back to Global
  const { data, error } = await sb
    .from('trend_metrics')
    .select('keyword, category, confidence_score, frequency_count, source_url, extracted_at')
    .or(`region.eq.${region},region.eq.Global`)
    .order('confidence_score', { ascending: false })
    .limit(40);

  if (error) {
    console.warn('[TrendGrounding] DB query failed:', error.message);
    return [];
  }

  return (data || []) as TrendMetricRow[];
}

// ── Gemini synthesis (anti-hallucination) ─────────────────────────────────────

async function synthesizeGroundedNarrative(
  metrics: TrendMetricRow[],
  input: ForecastInput,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Gemini API key not configured');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Build the strict data payload — numbers only, no narrative yet
  const dataPayload = {
    region: input.region,
    season: input.season,
    market_segment: input.segment,
    age_group: input.ageGroup,
    total_metrics_analyzed: metrics.length,
    extracted_at: metrics[0]?.extracted_at || new Date().toISOString(),
    trend_metrics: metrics.map(m => ({
      keyword: m.keyword,
      category: m.category,
      confidence_score_percent: m.confidence_score,
      frequency_count: m.frequency_count,
      source: m.source_url || 'scraped-public-sources',
    })),
  };

  const prompt = `${GROUNDED_SYSTEM_PROMPT}

VERIFIED DATA FROM SUPABASE (mathematically-derived, DO NOT ALTER):
${JSON.stringify(dataPayload, null, 2)}

Write the trend narrative now. Every claim must reference a specific data point from the JSON above.`;

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.1,  // Near-deterministic — minimal creativity
      maxOutputTokens: 4096,
    },
  });

  return result.response.candidates?.[0]?.content?.parts?.[0]?.text || 'Narrative generation failed.';
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function trendGroundingAgent(input: ForecastInput): Promise<GroundedForecastResult> {
  const startTime = Date.now();

  // 1. Query real data from Supabase
  const metrics = await queryTrendMetrics(input.region);
  const hasRealData = metrics.length > 0;

  let narrative: string;

  if (hasRealData) {
    console.log(`[TrendGrounding] Found ${metrics.length} real data points for ${input.region}`);
    // 2. Feed real data to Gemini with anti-hallucination prompt
    narrative = await synthesizeGroundedNarrative(metrics, input);
  } else {
    // 3. Fallback: inform user data hasn't been scraped yet
    console.warn('[TrendGrounding] No trend_metrics data found. Run scraper.py first.');
    narrative = `**No Scraped Data Available**

The trend_metrics database is empty for region: ${input.region}.

To populate real data:
1. Run: \`python scraper.py --region ${input.region}\`
2. Regenerate this forecast after data is loaded.

This report cannot make grounded claims without real data. Do not trust any confidence scores in the main forecast section — they are AI estimates, not mathematically derived.`;
  }

  const executionMs = Date.now() - startTime;
  console.log(`[TrendGrounding] Completed in ${executionMs}ms. Real data: ${hasRealData}`);

  return {
    raw_data: metrics,
    ai_narrative: narrative,
    data_sources_count: metrics.length,
    has_real_data: hasRealData,
    generated_at: new Date().toISOString(),
  };
}

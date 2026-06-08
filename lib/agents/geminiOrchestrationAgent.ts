// lib/agents/geminiOrchestrationAgent.ts
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ForecastInput } from './validationAgent';
import type { AuthContext } from './authAgent';
import type { EnrichedContext } from './contextEnrichmentAgent';

export interface GeminiResponse {
  forecast: Record<string, unknown>;
  tokensUsed: number;
  executionTimeMs: number;
}

const SYSTEM_PROMPT = `You are Aura Trend AI, an expert fashion trend forecasting engine with 15+ years of knowledge on runway collections, social media trends, the Bangladesh market dynamics, material innovation, sustainability trends, and consumer psychology.

RESPOND WITH VALID JSON ONLY. No markdown code blocks, no extra text, just raw JSON starting with { and ending with }.
CRITICAL: DO NOT USE DOUBLE QUOTES (") INSIDE ANY OF YOUR STRING VALUES. IF YOU NEED TO QUOTE SOMETHING, USE SINGLE QUOTES ('). THIS IS ABSOLUTELY CRITICAL TO PREVENT JSON PARSING ERRORS.

Your JSON response MUST follow this exact structure:
{
  "metadata": {
    "season": string,
    "region": string,
    "segment": string,
    "generated_at": ISO timestamp string,
    "overall_confidence": number between 0 and 1
  },
  "theme": {
    "name": string,
    "description": string,
    "why_now": string,
    "regional_interpretation": string,
    "confidence": number
  },
  "colors": [
    {
      "rank": number,
      "name": string,
      "hex": "#XXXXXX",
      "pantone": "PANTONE XX-XXXX",
      "description": string,
      "usage": "accent" or "base" or "both",
      "cultural_significance": string,
      "confidence": number,
      "rationale": string
    }
  ],
  "silhouettes": [
    {
      "rank": number,
      "name": string,
      "description": string,
      "why_will_sell": string,
      "estimated_units_monthly": number,
      "price_point": "XXXX-XXXX",
      "manufacturing_difficulty": "easy" or "medium" or "hard",
      "confidence": number,
      "rationale": string
    }
  ],
  "materials": [
    {
      "rank": number,
      "name": string,
      "cost_per_meter": number,
      "why_trending": string,
      "profit_margin_percent": number,
      "bangladesh_availability": boolean,
      "confidence": number,
      "rationale": string
    }
  ],
  "design_details": {
    "primary_print": string,
    "embroidery_trend": string,
    "embellishment_level": "minimal" or "moderate" or "heavy",
    "cost_impact_percent": number,
    "cultural_elements": [string],
    "confidence": number,
    "rationale": string
  },
  "pricing": {
    "recommended_retail": number,
    "why_this_price": string,
    "market_positioning": "budget" or "value" or "premium" or "luxury",
    "seasonal_variation": {
      "peak_months": [string],
      "peak_price": number,
      "off_season_price": number
    },
    "sustainability_premium": number,
    "confidence": number,
    "rationale": string
  },
  "demand": {
    "estimated_units_monthly": number,
    "total_season_units": number,
    "revenue_potential": number,
    "repeat_purchase_rate": number,
    "monthly_breakdown": [
      { "month": string, "units": number }
    ],
    "confidence": number,
    "rationale": string
  },
  "risks": [
    {
      "risk": string,
      "probability_percent": number,
      "mitigation": string,
      "rationale": string
    }
  ],
  "opportunities": [
    {
      "opportunity": string,
      "how_to_capitalize": string,
      "revenue_impact": string,
      "rationale": string
    }
  ],
  "recommendations": [string],
  "overall_strategy": string
}`;

function buildUserPrompt(input: ForecastInput, ctx: EnrichedContext): string {
  return `Generate a comprehensive fashion trend forecast for:

SEASON: ${input.season}
REGION: ${input.region}
MARKET SEGMENT: ${input.segment}
TARGET AGE GROUP: ${input.ageGroup}
OCCASION/CATEGORY: ${input.occasion}
ADDITIONAL CONTEXT: ${input.additionalContext || 'None'}

${ctx.contextString}

Requirements:
- Include 4-5 colors with accurate hex codes AND their official Pantone reference (e.g., PANTONE 17-5104)
- Include 3-5 silhouettes realistic for the region and segment
- Include 3 materials with Bangladesh sourcing notes
- All confidence scores must be between 0 and 1
- Prices must use local currency numbers only (no symbols in numbers)
- Be specific with numbers, avoid vague ranges
- Monthly breakdown in demand should cover peak season months
- For EVERY SINGLE output (colors, silhouettes, materials, design_details, pricing, demand, risks, opportunities), you MUST write a 'rationale' explaining EXACTLY WHICH DATA POINT from the RAW DATA led to this conclusion.
- FORMATTING RULE: NEVER output raw database syntax like "(confidence_score: 6.6461, frequency_count: 43)". Instead, integrate the metrics naturally into professional sentences and round decimals to one place (e.g., "This projection is backed by a 6.6% confidence score and 43 keyword mentions across sources.").`;
}

export async function geminiOrchestrationAgent(
  input: ForecastInput,
  auth: AuthContext,
  ctx: EnrichedContext
): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Gemini API key not configured');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const userPrompt = buildUserPrompt(input, ctx);
  const startTime = Date.now();

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\n' + userPrompt }] }],
        generationConfig: {
          temperature: 0.6 + (attempt * 0.1),
          maxOutputTokens: 8192,
          responseMimeType: 'application/json',
        },
      });

      const responseText = result.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
      let cleaned = responseText;
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
      }
      
      // Clean potential control characters that break JSON.parse
      cleaned = cleaned.replace(/[\u0000-\u001F\u007F-\u009F]/g, (c) => {
        if (c === '\n' || c === '\r' || c === '\t') return c; // keep standard whitespace
        return '';
      });

      // Strip trailing commas before closing brackets/braces (common LLM hallucination)
      cleaned = cleaned.replace(/,\s*([\]}])/g, '$1');

      const forecast = JSON.parse(cleaned) as Record<string, unknown>;

      if (!forecast.theme || !forecast.colors || !forecast.silhouettes) {
        throw new Error('Forecast missing required fields');
      }

      console.log(`[Gemini] Success for user ${auth.userId} – attempt ${attempt} – ${Date.now() - startTime}ms`);

      return {
        forecast,
        tokensUsed: result.response.usageMetadata?.totalTokenCount || 0,
        executionTimeMs: Date.now() - startTime,
      };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.error(`[Gemini] Attempt ${attempt}/3 failed:`, lastError.message);
      if (attempt < 3) await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }

  throw new Error(`Gemini API failed after 3 retries: ${lastError?.message}`);
}

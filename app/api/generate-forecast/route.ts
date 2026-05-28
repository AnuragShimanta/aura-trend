// app/api/generate-forecast/route.ts
import { NextResponse } from 'next/server';
import { authAgent } from '@/lib/agents/authAgent';
import { validationAgent } from '@/lib/agents/validationAgent';
import { contextEnrichmentAgent } from '@/lib/agents/contextEnrichmentAgent';
import { geminiOrchestrationAgent } from '@/lib/agents/geminiOrchestrationAgent';
import { responseProcessingAgent } from '@/lib/agents/responseProcessingAgent';
import { dbPersistenceAgent } from '@/lib/agents/dbPersistenceAgent';
import { trendGroundingAgent } from '@/lib/agents/trendGroundingAgent';

export async function POST(request: Request) {
  const startTime = Date.now();

  try {
    // ─── Agent 1: Authentication ────────────────────────────
    const auth = await authAgent(request);

    // ─── Parse request body ─────────────────────────────────
    const body = await request.json();

    // ─── Agent 2: Input Validation ─────────────────────────
    const validationResult = await validationAgent(body, auth);
    if (!validationResult.isValid || !validationResult.data) {
      return NextResponse.json(
        { error: validationResult.errors?.join('; ') || 'Validation failed' },
        { status: 400 }
      );
    }
    const validatedInput = validationResult.data;

    // ─── Agent 3: Trend Grounding (real data first!) ────────
    // This queries Supabase trend_metrics for verified keyword signals.
    // If the table is populated (run scraper.py), Gemini gets real data.
    // If empty, narrative will warn the user to run the scraper.
    const groundingResult = await trendGroundingAgent(validatedInput);

    // ─── Agent 4: Context Enrichment ────────────────────────
    const enrichedContext = await contextEnrichmentAgent(validatedInput);
    
    // Inject the raw quantitative data directly into the context so Gemini can write the rationale
    if (groundingResult.has_real_data) {
      enrichedContext.contextString += `\n\n--- RAW MARKET DATA (USE THIS TO WRITE THE RATIONALE) ---\n`;
      enrichedContext.contextString += JSON.stringify(groundingResult.raw_data.slice(0, 20), null, 2);
    }

    // ─── Agent 5: Gemini Orchestration ──────────────────────
    const geminiResult = await geminiOrchestrationAgent(validatedInput, auth, enrichedContext);

    // ─── Agent 6: Response Processing ───────────────────────
    const processed = responseProcessingAgent(geminiResult.forecast);
    if (!processed.isValid) {
      console.warn('[Pipeline] Quality issues:', processed.errors);
    }

    // ─── Attach grounding data to the forecast ───────────────
    // This adds the raw_data + ai_narrative into the stored forecast
    const enrichedForecast = {
      ...processed.forecast,
      grounding: {
        raw_data: groundingResult.raw_data,
        ai_narrative: groundingResult.ai_narrative,
        data_sources_count: groundingResult.data_sources_count,
        has_real_data: groundingResult.has_real_data,
        generated_at: groundingResult.generated_at,
      },
    };

    // ─── Agent 7: DB Persistence ────────────────────────────
    const persisted = await dbPersistenceAgent(validatedInput, auth, enrichedForecast);

    // ─── Return success ─────────────────────────────────────
    return NextResponse.json({
      success: true,
      forecastId: persisted.forecastId,
      forecast: enrichedForecast,
      qualityScore: processed.qualityScore,
      forecastsRemaining: validationResult.forecastsRemaining,
      executionTimeMs: Date.now() - startTime,
      // Surface grounding metadata to the client
      grounding: {
        has_real_data: groundingResult.has_real_data,
        data_sources_count: groundingResult.data_sources_count,
      },
    });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    const status = message.includes('authorization') || message.includes('token') || message.includes('profile')
      ? 401
      : message.includes('limit') || message.includes('Validation')
      ? 400
      : 500;

    console.error('[/api/generate-forecast] Error:', message);
    return NextResponse.json({ error: message }, { status });
  }
}

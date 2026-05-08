// app/api/generate-forecast/route.ts
import { NextResponse } from 'next/server';
import { authAgent } from '@/lib/agents/authAgent';
import { validationAgent } from '@/lib/agents/validationAgent';
import { contextEnrichmentAgent } from '@/lib/agents/contextEnrichmentAgent';
import { geminiOrchestrationAgent } from '@/lib/agents/geminiOrchestrationAgent';
import { responseProcessingAgent } from '@/lib/agents/responseProcessingAgent';
import { dbPersistenceAgent } from '@/lib/agents/dbPersistenceAgent';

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

    // ─── Agent 3: Context Enrichment ────────────────────────
    const enrichedContext = await contextEnrichmentAgent(validatedInput);

    // ─── Agent 4: Gemini Orchestration ──────────────────────
    const geminiResult = await geminiOrchestrationAgent(validatedInput, auth, enrichedContext);

    // ─── Agent 5: Response Processing ───────────────────────
    const processed = responseProcessingAgent(geminiResult.forecast);
    if (!processed.isValid) {
      console.warn('[Pipeline] Quality issues:', processed.errors);
    }

    // ─── Agent 6: DB Persistence ────────────────────────────
    const persisted = await dbPersistenceAgent(validatedInput, auth, processed.forecast);

    // ─── Return success ─────────────────────────────────────
    return NextResponse.json({
      success: true,
      forecastId: persisted.forecastId,
      forecast: processed.forecast,
      qualityScore: processed.qualityScore,
      forecastsRemaining: validationResult.forecastsRemaining,
      executionTimeMs: Date.now() - startTime,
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

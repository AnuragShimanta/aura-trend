// lib/agents/dbPersistenceAgent.ts
import { createClient } from '@supabase/supabase-js';
import type { ForecastInput } from './validationAgent';
import type { AuthContext } from './authAgent';

export interface PersistedForecast {
  forecastId: string;
  resultId: string;
}

export async function dbPersistenceAgent(
  input: ForecastInput,
  auth: AuthContext,
  processedForecast: Record<string, unknown>
): Promise<PersistedForecast> {
  // Create an authenticated client so RLS policies don't block inserts
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ptpavhqgtpittdszzcmr.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cGF2aHFndHBpdHRkc3p6Y21yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxODk3NjYsImV4cCI6MjA5Mzc2NTc2Nn0.D_MeIIYZ-f3xGYVOqfZZ0MgUa8jYG-i7Pwn5vdvOwug';
  
  const userSupabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    },
  });

  // 1. Insert forecast metadata
  const { data: forecastRow, error: forecastErr } = await userSupabase
    .from('forecasts')
    .insert({
      user_id: auth.userId,
      season: input.season,
      region: input.region,
      segment: input.segment,
      age_group: input.ageGroup,
      occasion: input.occasion,
      additional_context: input.additionalContext || null,
    })
    .select('id')
    .single();

  if (forecastErr || !forecastRow) {
    throw new Error(`Failed to save forecast: ${forecastErr?.message}`);
  }

  const forecastId = forecastRow.id as string;

  // Extract summary fields
  const metadata = processedForecast.metadata as Record<string, unknown> || {};
  const colors = (processedForecast.colors as Record<string, unknown>[]) || [];
  const silhouettes = (processedForecast.silhouettes as Record<string, unknown>[]) || [];
  const demand = processedForecast.demand as Record<string, unknown> || {};

  // 2. Insert full forecast result
  const { data: resultRow, error: resultErr } = await userSupabase
    .from('forecast_results')
    .insert({
      forecast_id: forecastId,
      result_data: processedForecast,
      dominant_color: (colors[0]?.name as string) || null,
      hero_silhouette: (silhouettes[0]?.name as string) || null,
      overall_confidence: Number(metadata.overall_confidence) || null,
      total_season_units: Number(demand.total_season_units) || null,
      revenue_potential: Number(demand.revenue_potential) || null,
    })
    .select('id')
    .single();

  if (resultErr || !resultRow) {
    // Roll back forecast row
    await userSupabase.from('forecasts').delete().eq('id', forecastId);
    throw new Error(`Failed to save forecast result: ${resultErr?.message}`);
  }

  // 3. Increment usage counter
  await userSupabase.rpc('increment_forecast_usage', { p_user_id: auth.userId });

  return { forecastId, resultId: resultRow.id as string };
}

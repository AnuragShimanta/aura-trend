-- ============================================================
-- Aura Trend — Supabase Migration: trend_metrics table
-- Run this in: https://supabase.com/dashboard/project/ptpavhqgtpittdszzcmr/sql
-- ============================================================

-- 1. Create the trend_metrics table
CREATE TABLE IF NOT EXISTS public.trend_metrics (
  id             uuid          DEFAULT gen_random_uuid() PRIMARY KEY,
  keyword        text          NOT NULL,
  category       text          NOT NULL DEFAULT 'general'
                               CHECK (category IN (
                                 'silhouettes',
                                 'colors',
                                 'materials',
                                 'constructions',
                                 'pricing_strategy',
                                 'sustainability',
                                 'general'
                               )),
  confidence_score  float      NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
  frequency_count   integer    NOT NULL DEFAULT 0 CHECK (frequency_count >= 0),
  source_url        text,
  region            text       NOT NULL DEFAULT 'Global',
  extracted_at      timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- 2. Composite unique index → enables ON CONFLICT (keyword, region) upserts
CREATE UNIQUE INDEX IF NOT EXISTS idx_trend_metrics_keyword_region
  ON public.trend_metrics (keyword, region);

-- 3. Supporting indexes for fast API queries
CREATE INDEX IF NOT EXISTS idx_trend_metrics_category
  ON public.trend_metrics (category);

CREATE INDEX IF NOT EXISTS idx_trend_metrics_confidence
  ON public.trend_metrics (confidence_score DESC);

CREATE INDEX IF NOT EXISTS idx_trend_metrics_extracted
  ON public.trend_metrics (extracted_at DESC);

CREATE INDEX IF NOT EXISTS idx_trend_metrics_region
  ON public.trend_metrics (region);

-- 4. Row Level Security (RLS)
ALTER TABLE public.trend_metrics ENABLE ROW LEVEL SECURITY;

-- Allow anyone to READ trend_metrics (it's reference data, not user data)
CREATE POLICY "trend_metrics_public_read"
  ON public.trend_metrics
  FOR SELECT
  USING (true);

-- Only service role (backend scraper) can INSERT/UPDATE/DELETE
-- The Python scraper uses the service role key, so this is enforced automatically.
-- Authenticated API routes also run server-side, bypassing RLS via service key if needed.
CREATE POLICY "trend_metrics_service_write"
  ON public.trend_metrics
  FOR ALL
  USING (auth.role() = 'service_role');

-- 5. Add a function to get top trends by region + category (used by API route)
CREATE OR REPLACE FUNCTION get_top_trends(
  p_region    text,
  p_limit     int DEFAULT 30
)
RETURNS TABLE (
  keyword          text,
  category         text,
  confidence_score float,
  frequency_count  integer,
  source_url       text,
  extracted_at     timestamptz
) AS $$
  SELECT
    keyword,
    category,
    confidence_score,
    frequency_count,
    source_url,
    extracted_at
  FROM public.trend_metrics
  WHERE region = p_region OR region = 'Global'
  ORDER BY confidence_score DESC
  LIMIT p_limit;
$$ LANGUAGE sql STABLE;

-- 6. Verify table was created correctly
SELECT
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'trend_metrics'
ORDER BY ordinal_position;

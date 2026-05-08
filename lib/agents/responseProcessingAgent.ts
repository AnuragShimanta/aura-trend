// lib/agents/responseProcessingAgent.ts

export interface ProcessedForecast {
  isValid: boolean;
  forecast: Record<string, unknown>;
  qualityScore: number;
  errors: string[];
}

function clamp(v: unknown): number {
  const n = Number(v);
  if (isNaN(n)) return 0.5;
  return Math.min(1, Math.max(0, n));
}

function ensureHex(hex: unknown): string {
  if (typeof hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(hex)) return hex;
  return '#888888';
}

function ensureArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export function responseProcessingAgent(raw: Record<string, unknown>): ProcessedForecast {
  const errors: string[] = [];
  let qualityScore = 1.0;

  // Validate top-level keys
  const required = ['theme', 'colors', 'silhouettes', 'materials', 'design_details', 'pricing', 'demand'];
  for (const key of required) {
    if (!raw[key]) { errors.push(`Missing field: ${key}`); qualityScore -= 0.1; }
  }

  // Fix confidence scores
  if (raw.theme && typeof raw.theme === 'object') {
    (raw.theme as Record<string, unknown>).confidence = clamp((raw.theme as Record<string, unknown>).confidence);
  }

  // Fix colors
  const colors = ensureArray(raw.colors);
  raw.colors = colors.map((c) => {
    const color = c as Record<string, unknown>;
    color.hex = ensureHex(color.hex);
    color.confidence = clamp(color.confidence);
    return color;
  });
  if (colors.length === 0) { errors.push('No colors provided'); qualityScore -= 0.1; }

  // Fix silhouettes
  const silhouettes = ensureArray(raw.silhouettes);
  raw.silhouettes = silhouettes.map((s) => {
    const sil = s as Record<string, unknown>;
    sil.confidence = clamp(sil.confidence);
    sil.estimated_units_monthly = Math.max(0, Number(sil.estimated_units_monthly) || 0);
    return sil;
  });

  // Fix materials
  const materials = ensureArray(raw.materials);
  raw.materials = materials.map((m) => {
    const mat = m as Record<string, unknown>;
    mat.confidence = clamp(mat.confidence);
    mat.profit_margin_percent = Math.min(100, Math.max(0, Number(mat.profit_margin_percent) || 0));
    return mat;
  });

  // Fix pricing
  if (raw.pricing && typeof raw.pricing === 'object') {
    const p = raw.pricing as Record<string, unknown>;
    p.confidence = clamp(p.confidence);
    p.recommended_retail = Math.max(0, Number(p.recommended_retail) || 0);
  }

  // Fix demand
  if (raw.demand && typeof raw.demand === 'object') {
    const d = raw.demand as Record<string, unknown>;
    d.confidence = clamp(d.confidence);
    d.estimated_units_monthly = Math.max(0, Number(d.estimated_units_monthly) || 0);
    d.total_season_units = Math.max(0, Number(d.total_season_units) || 0);
    d.revenue_potential = Math.max(0, Number(d.revenue_potential) || 0);
    d.repeat_purchase_rate = clamp(d.repeat_purchase_rate);
  }

  // Ensure metadata
  if (!raw.metadata) {
    raw.metadata = { generated_at: new Date().toISOString(), overall_confidence: 0.85 };
  } else {
    (raw.metadata as Record<string, unknown>).overall_confidence = clamp(
      (raw.metadata as Record<string, unknown>).overall_confidence
    );
  }

  // Ensure recommendations
  if (!Array.isArray(raw.recommendations)) raw.recommendations = [];

  qualityScore = Math.max(0, Math.min(1, qualityScore));

  return {
    isValid: errors.length === 0,
    forecast: raw,
    qualityScore,
    errors,
  };
}

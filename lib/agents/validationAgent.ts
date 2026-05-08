// lib/agents/validationAgent.ts
import { z } from 'zod';
import type { AuthContext } from './authAgent';

export const ForecastInputSchema = z.object({
  season: z.string().min(3).max(50),
  region: z.enum(['Bangladesh', 'India', 'Pakistan', 'Global']),
  segment: z.enum(['mass-market', 'premium', 'luxury']),
  ageGroup: z.enum(['13-19', '20-35', '35-50', '50+']),
  occasion: z.enum(['casual', 'formal', 'streetwear', 'traditional', 'sports']),
  additionalContext: z.string().max(500).optional(),
});

export type ForecastInput = z.infer<typeof ForecastInputSchema>;

export interface ValidationResult {
  isValid: boolean;
  data?: ForecastInput;
  errors?: string[];
  forecastsRemaining?: number;
}

const SUSPICIOUS = [
  /<script/gi,
  /javascript:/gi,
  /on\w+=/gi,
  /union\s+select/gi,
];

export async function validationAgent(
  input: unknown,
  auth: AuthContext
): Promise<ValidationResult> {
  // Check usage limit
  if (auth.forecastsUsed >= auth.forecastsLimit) {
    return {
      isValid: false,
      errors: [`Monthly forecast limit reached. ${auth.plan} plan allows ${auth.forecastsLimit} forecasts/month.`],
      forecastsRemaining: 0,
    };
  }

  const parsed = ForecastInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      isValid: false,
      errors: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
    };
  }

  const text = JSON.stringify(parsed.data);
  for (const p of SUSPICIOUS) {
    if (p.test(text)) {
      return { isValid: false, errors: ['Invalid input detected'] };
    }
  }

  return {
    isValid: true,
    data: parsed.data,
    forecastsRemaining: auth.forecastsLimit - auth.forecastsUsed - 1,
  };
}

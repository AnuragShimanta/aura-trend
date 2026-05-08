# Fashion Forecast SaaS - Backend Agents Architecture

**Version:** 1.0  
**Platform:** Next.js + Vercel + Supabase + Gemini API  
**Last Updated:** March 2025

---

## Table of Contents

1. [System Architecture Overview](#system-architecture-overview)
2. [Agent 1: Authentication Agent](#agent-1-authentication-agent)
3. [Agent 2: Input Validation Agent](#agent-2-input-validation-agent)
4. [Agent 3: Context Enrichment Agent](#agent-3-context-enrichment-agent)
5. [Agent 4: Gemini Orchestration Agent](#agent-4-gemini-orchestration-agent)
6. [Agent 5: Response Processing Agent](#agent-5-response-processing-agent)
7. [Agent 6: Database Persistence Agent](#agent-6-database-persistence-agent)
8. [Agent 7: Usage Tracking Agent](#agent-7-usage-tracking-agent)
9. [Agent 8: Error Handling & Retry Agent](#agent-8-error-handling--retry-agent)
10. [Agent 9: Cache Management Agent](#agent-9-cache-management-agent)
11. [Data Storage Strategy](#data-storage-strategy)
12. [API Endpoints Overview](#api-endpoints-overview)

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND (React/Next.js)                   │
│                                                                   │
│  ┌─────────────────┐        ┌──────────────────┐                │
│  │ Login/Signup    │        │ Dashboard        │                │
│  │ Form Component  │        │ Forecast Form    │                │
│  └────────┬────────┘        └────────┬─────────┘                │
│           │                         │                            │
│           └─────────────────┬───────┘                            │
│                             │                                     │
│                      POST /api/forecast                          │
│                             │                                     │
└─────────────────────────────┼─────────────────────────────────────┘
                              │
┌─────────────────────────────┼─────────────────────────────────────┐
│                     BACKEND (Next.js API Routes)                  │
│                                                                    │
│  ┌──────────────────────────┐  AGENT PIPELINE                    │
│  │ 1. Auth Agent            │                                     │
│  │    └─ Verify JWT Token   │                                     │
│  │    └─ Get User ID        │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 2. Input Validation      │                                     │
│  │    └─ Validate inputs    │                                     │
│  │    └─ Check usage limits │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 3. Context Enrichment    │                                     │
│  │    └─ Load market data   │                                     │
│  │    └─ Build context      │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 4. Gemini Orchestration  │                                     │
│  │    └─ Select prompts     │                                     │
│  │    └─ Call Gemini API    │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 5. Response Processing   │                                     │
│  │    └─ Parse JSON         │                                     │
│  │    └─ Validate response  │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 6. DB Persistence        │                                     │
│  │    └─ Save forecast      │                                     │
│  │    └─ Update usage count │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 7. Usage Tracking        │                                     │
│  │    └─ Log metrics        │                                     │
│  │    └─ Track API calls    │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 8. Error & Retry         │                                     │
│  │    └─ Handle failures    │                                     │
│  │    └─ Retry logic        │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
│  ┌──────────▼───────────────┐                                     │
│  │ 9. Cache Management      │                                     │
│  │    └─ Store results      │                                     │
│  │    └─ Serve cached data  │                                     │
│  └──────────┬───────────────┘                                     │
│             │                                                      │
└─────────────┼──────────────────────────────────────────────────────┘
              │
              ▼
        ┌──────────────────────┐
        │ EXTERNAL SERVICES    │
        ├──────────────────────┤
        │ • Gemini API         │
        │ • Supabase (Auth)    │
        │ • Supabase (DB)      │
        │ • Redis Cache        │
        │ • Sentry (Error Log) │
        └──────────────────────┘
```

---

## Agent 1: Authentication Agent

**Purpose:** Verify user identity and check permissions  
**Runs:** First in every API call  
**Failure Behavior:** Return 401 Unauthorized

### Responsibilities:

1. **Extract JWT Token** from request headers
2. **Verify Token Validity** using Supabase secret
3. **Get User ID** from token payload
4. **Check User Status** (active/suspended/deleted)
5. **Load User Profile** from database
6. **Pass User Context** to next agent

### Implementation Details:

```typescript
// Agent 1: Authentication Agent
// File: lib/agents/authAgent.ts

interface AuthContext {
  userId: string;
  email: string;
  fullName: string;
  plan: 'free' | 'pro' | 'studio';
  forecastsUsed: number;
  forecastsLimit: number;
  isActive: boolean;
  createdAt: Date;
}

async function authAgent(request: Request): Promise<AuthContext> {
  // Extract Authorization header
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid authorization header');
  }

  const token = authHeader.slice(7);

  // Verify JWT with Supabase
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new Error('Invalid token');
  }

  // Fetch user profile
  const profile = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profile.error || !profile.data) {
    throw new Error('User profile not found');
  }

  // Check if user is active
  if (!profile.data.is_active) {
    throw new Error('User account suspended');
  }

  return {
    userId: data.user.id,
    email: data.user.email!,
    fullName: profile.data.full_name,
    plan: profile.data.plan,
    forecastsUsed: profile.data.forecasts_used,
    forecastsLimit: profile.data.forecasts_limit,
    isActive: profile.data.is_active,
    createdAt: new Date(profile.data.created_at),
  };
}

export default authAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not make forecast predictions
- ❌ Does not store data
- ❌ Does not call Gemini API
- ❌ Does not validate input parameters

---

## Agent 2: Input Validation Agent

**Purpose:** Validate user input and check usage limits  
**Runs:** After authentication  
**Failure Behavior:** Return 400 Bad Request with error details

### Responsibilities:

1. **Validate Input Parameters** against schema
2. **Check Usage Limits** (free users max 2/month)
3. **Validate Parameter Values** (valid region, segment, etc.)
4. **Check for Suspicious Input** (SQL injection, etc.)
5. **Sanitize Inputs** before passing to next agent

### Implementation Details:

```typescript
// Agent 2: Input Validation Agent
// File: lib/agents/validationAgent.ts

import { z } from 'zod';

const ForecastInputSchema = z.object({
  season: z.string().min(3).max(50),
  region: z.enum(['Bangladesh', 'India', 'Pakistan', 'Global']),
  segment: z.enum(['mass-market', 'premium', 'luxury']),
  ageGroup: z.enum(['13-19', '20-35', '35-50', '50+']),
  occasion: z.enum(['casual', 'formal', 'streetwear', 'traditional', 'sports']),
  additionalContext: z.string().max(500).optional(),
});

interface ValidationResult {
  isValid: boolean;
  data?: z.infer<typeof ForecastInputSchema>;
  errors?: string[];
}

async function validationAgent(
  input: unknown,
  authContext: AuthContext
): Promise<ValidationResult> {
  try {
    // Parse and validate input
    const validatedInput = ForecastInputSchema.parse(input);

    // Check usage limits
    const { plan, forecastsUsed, forecastsLimit } = authContext;

    if (forecastsUsed >= forecastsLimit) {
      throw new Error(
        `Usage limit exceeded. ${plan} plan allows ${forecastsLimit} forecasts.`
      );
    }

    // Check for suspicious patterns
    const suspiciousPatterns = [
      /<script/gi,
      /javascript:/gi,
      /on\w+=/gi, // event handlers
      /union\s+select/gi, // SQL injection
    ];

    const allInputText = JSON.stringify(validatedInput);
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(allInputText)) {
        throw new Error('Invalid input detected');
      }
    }

    return {
      isValid: true,
      data: validatedInput,
    };
  } catch (error) {
    return {
      isValid: false,
      errors: [error instanceof Error ? error.message : 'Validation failed'],
    };
  }
}

export default validationAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not call external APIs
- ❌ Does not make predictions
- ❌ Does not store data

---

## Agent 3: Context Enrichment Agent

**Purpose:** Load market data and build rich context for Gemini  
**Runs:** After input validation  
**Failure Behavior:** Log warning but continue with minimal context

### Responsibilities:

1. **Load Historical Data** from database
2. **Load Competitor Data** if available
3. **Load Regional Market Data** (population, income, etc.)
4. **Load Seasonal Data** (festival calendar, climate, etc.)
5. **Format Context String** for Gemini prompt
6. **Cache Context** to reduce future queries

### Implementation Details:

```typescript
// Agent 3: Context Enrichment Agent
// File: lib/agents/contextEnrichmentAgent.ts

interface EnrichedContext {
  regionalData: {
    population: number;
    averageIncome: number;
    climate: string;
    festivals: string[];
  };
  seasonalData: {
    temperature: { min: number; max: number };
    humidity: number;
    rainfall: string;
  };
  competitorData: {
    topBrands: string[];
    priceRanges: { [key: string]: string };
  };
  historicalData: {
    lastSeasonTrends: string[];
    bestsellers: string[];
  };
  contextString: string;
}

async function contextEnrichmentAgent(
  input: z.infer<typeof ForecastInputSchema>,
  authContext: AuthContext
): Promise<EnrichedContext> {
  const cacheKey = `context_${input.region}_${input.season}`;

  // Check cache first
  const cached = await getFromCache(cacheKey);
  if (cached) return cached;

  // Load regional data
  const regionalData = await loadRegionalData(input.region);

  // Load seasonal data
  const seasonalData = await loadSeasonalData(input.season, input.region);

  // Load competitor data (if available)
  let competitorData = { topBrands: [], priceRanges: {} };
  try {
    competitorData = await loadCompetitorData(input.region, input.segment);
  } catch (err) {
    console.warn('Failed to load competitor data:', err);
  }

  // Load historical data
  const historicalData = await loadHistoricalData(
    input.region,
    input.season,
    input.ageGroup
  );

  // Build context string for Gemini
  const contextString = `
CONTEXT DATA FOR FORECAST:

REGIONAL: ${input.region}
- Population: ${regionalData.population}M
- Average Income: ${regionalData.averageIncome} BDT/month
- Climate: ${regionalData.climate}
- Major Festivals: ${regionalData.festivals.join(', ')}

SEASONAL (${input.season}):
- Temperature: ${seasonalData.temperature.min}°C to ${seasonalData.temperature.max}°C
- Humidity: ${seasonalData.humidity}%
- Rainfall: ${seasonalData.rainfall}

COMPETITORS:
- Top Brands: ${competitorData.topBrands.join(', ')}
- Price Ranges: ${JSON.stringify(competitorData.priceRanges)}

HISTORICAL TRENDS (Last Season):
- Top Trends: ${historicalData.lastSeasonTrends.join(', ')}
- Bestsellers: ${historicalData.bestsellers.join(', ')}
`;

  const enrichedContext: EnrichedContext = {
    regionalData,
    seasonalData,
    competitorData,
    historicalData,
    contextString,
  };

  // Cache for future use
  await setCache(cacheKey, enrichedContext, 86400); // 24 hours

  return enrichedContext;
}

async function loadRegionalData(
  region: string
): Promise<EnrichedContext['regionalData']> {
  // This would load from a hardcoded database or Supabase
  const regionDataMap: {
    [key: string]: EnrichedContext['regionalData'];
  } = {
    Bangladesh: {
      population: 170,
      averageIncome: 60000,
      climate: 'Tropical',
      festivals: [
        'Pohela Boishakh',
        'Eid',
        'Durga Puja',
        'Bengali New Year',
      ],
    },
    India: {
      population: 1400,
      averageIncome: 80000,
      climate: 'Tropical to Temperate',
      festivals: [
        'Diwali',
        'Holi',
        'Eid',
        'Christmas',
        'Navratri',
      ],
    },
    // ... more regions
  };

  return (
    regionDataMap[region] || {
      population: 0,
      averageIncome: 0,
      climate: 'Unknown',
      festivals: [],
    }
  );
}

async function loadSeasonalData(
  season: string,
  region: string
): Promise<EnrichedContext['seasonalData']> {
  // Load from hardcoded database
  const seasonDataMap: {
    [key: string]: { [key: string]: EnrichedContext['seasonalData'] };
  } = {
    'Summer 2027': {
      Bangladesh: {
        temperature: { min: 28, max: 38 },
        humidity: 80,
        rainfall: 'Heavy (monsoon)',
      },
      India: {
        temperature: { min: 32, max: 45 },
        humidity: 65,
        rainfall: 'Moderate',
      },
    },
    // ... more seasons
  };

  return (
    seasonDataMap[season]?.[region] || {
      temperature: { min: 20, max: 30 },
      humidity: 60,
      rainfall: 'Moderate',
    }
  );
}

async function loadCompetitorData(
  region: string,
  segment: string
): Promise<EnrichedContext['competitorData']> {
  // Load from Supabase competitors table
  const { data, error } = await supabase
    .from('competitors')
    .select('name, price_range_min, price_range_max')
    .eq('region', region)
    .eq('segment', segment)
    .limit(5);

  if (error || !data) {
    return { topBrands: [], priceRanges: {} };
  }

  return {
    topBrands: data.map((c) => c.name),
    priceRanges: Object.fromEntries(
      data.map((c) => [c.name, `${c.price_range_min}-${c.price_range_max} BDT`])
    ),
  };
}

async function loadHistoricalData(
  region: string,
  season: string,
  ageGroup: string
): Promise<EnrichedContext['historicalData']> {
  // Load from forecasts table (previous seasons)
  const previousSeason = getPreviousSeason(season);

  const { data, error } = await supabase
    .from('forecasts')
    .select('forecast_data')
    .eq('region', region)
    .eq('season', previousSeason)
    .eq('age_group', ageGroup)
    .limit(3);

  if (error || !data || data.length === 0) {
    return { lastSeasonTrends: [], bestsellers: [] };
  }

  // Extract trends and bestsellers from forecasts
  const allTrends: string[] = [];
  const allBestsellers: string[] = [];

  data.forEach((forecast) => {
    if (forecast.forecast_data?.silhouettes) {
      forecast.forecast_data.silhouettes.forEach((sil: any) => {
        if (sil.name) allTrends.push(sil.name);
      });
    }
  });

  return {
    lastSeasonTrends: [...new Set(allTrends)].slice(0, 5),
    bestsellers: allBestsellers.slice(0, 5),
  };
}

function getPreviousSeason(currentSeason: string): string {
  // Logic to get previous season
  // "Summer 2027" -> "Spring 2027" or "Winter 2026"
  return currentSeason; // Simplified
}

function getFromCache(key: string): Promise<EnrichedContext | null> {
  // Would use Redis in production
  return Promise.resolve(null);
}

function setCache(
  key: string,
  value: EnrichedContext,
  ttl: number
): Promise<void> {
  // Would use Redis in production
  return Promise.resolve();
}

export default contextEnrichmentAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not call Gemini API
- ❌ Does not make predictions
- ❌ Does not persist data to production database

---

## Agent 4: Gemini Orchestration Agent

**Purpose:** Select appropriate prompts and call Gemini API  
**Runs:** After context enrichment  
**Failure Behavior:** Retry up to 3 times, then fail with error

### Responsibilities:

1. **Select Prompts** based on input and context
2. **Build Final Prompt** by combining system prompt + context + input
3. **Call Gemini API** with structured request
4. **Handle Rate Limiting** (60 requests/min)
5. **Log API Calls** for debugging
6. **Parse Response** to verify JSON validity

### Implementation Details:

```typescript
// Agent 4: Gemini Orchestration Agent
// File: lib/agents/geminiOrchestrationAgent.ts

import { GoogleGenerativeAI } from '@google/generative-ai';

interface GeminiRequest {
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxTokens: number;
}

interface GeminiResponse {
  forecast: Record<string, any>;
  tokensUsed: number;
  executionTime: number;
}

async function geminiOrchestrationAgent(
  input: z.infer<typeof ForecastInputSchema>,
  authContext: AuthContext,
  enrichedContext: EnrichedContext
): Promise<GeminiResponse> {
  const startTime = Date.now();
  const genAI = new GoogleGenerativeAI(
    process.env.NEXT_PUBLIC_GEMINI_API_KEY || ''
  );

  // Select system prompt (from FASHION_FORECAST_PROMPTS.md)
  const systemPrompt = `
You are FashionAI, an advanced fashion trend forecasting engine specialized in predicting what will trend in upcoming seasons.

YOUR EXPERTISE INCLUDES:
- Analyzing global fashion runways and trend cycles
- Understanding social media trends (TikTok, Instagram, Pinterest)
- Regional cultural preferences and market dynamics
- Sustainability and material innovation
- South Asia market dynamics (Bangladesh, India, Pakistan)

RESPOND WITH VALID JSON ONLY. No markdown, no code blocks, no additional text.
`;

  // Build user prompt
  const userPrompt = `
CONTEXT:
${enrichedContext.contextString}

USER REQUEST:
Season: ${input.season}
Region: ${input.region}
Market Segment: ${input.segment}
Age Group: ${input.ageGroup}
Occasion: ${input.occasion}
Additional Context: ${input.additionalContext || 'None'}

Based on this data, provide a detailed forecast including:
1. Theme and description
2. Color palette (with hex codes and confidence)
3. Silhouettes (with confidence scores)
4. Materials and fabrics
5. Design details
6. Price points
7. Demand forecast
8. Risks and opportunities
9. Overall recommendations

Return as valid JSON with structure exactly as specified in the system prompt.
`;

  // Prepare Gemini request
  const geminiRequest: GeminiRequest = {
    systemPrompt,
    userPrompt,
    temperature: 0.7, // Balanced creativity and consistency
    maxTokens: 4000, // Enough for detailed forecast
  };

  let retries = 0;
  let response: GeminiResponse | null = null;

  while (retries < 3) {
    try {
      // Call Gemini API
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: geminiRequest.systemPrompt + '\n\n' + geminiRequest.userPrompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: geminiRequest.temperature,
          maxOutputTokens: geminiRequest.maxTokens,
        },
      });

      const responseText =
        result.response.candidates?.[0]?.content?.parts?.[0]?.text || '';

      // Parse JSON from response
      let forecast: Record<string, any>;
      try {
        // Remove markdown code blocks if present
        const cleanedText = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .trim();

        forecast = JSON.parse(cleanedText);
      } catch (parseError) {
        throw new Error(
          `Failed to parse Gemini response as JSON: ${responseText.slice(0, 100)}`
        );
      }

      // Validate forecast structure
      if (!forecast.theme || !forecast.colors || !forecast.silhouettes) {
        throw new Error('Forecast missing required fields');
      }

      const executionTime = Date.now() - startTime;

      response = {
        forecast,
        tokensUsed: result.response.usageMetadata?.totalTokenCount || 0,
        executionTime,
      };

      // Log successful API call
      await logApiCall({
        userId: authContext.userId,
        endpoint: '/generate-forecast',
        status: 'success',
        tokensUsed: response.tokensUsed,
        executionTime: response.executionTime,
      });

      return response;
    } catch (error) {
      retries++;
      console.error(
        `Gemini API call failed (attempt ${retries}/3):`,
        error instanceof Error ? error.message : error
      );

      if (retries < 3) {
        // Exponential backoff
        const delayMs = Math.pow(2, retries) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        throw new Error(
          `Gemini API failed after 3 retries: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    }
  }

  throw new Error('Gemini API call failed');
}

async function logApiCall(data: {
  userId: string;
  endpoint: string;
  status: string;
  tokensUsed: number;
  executionTime: number;
}): Promise<void> {
  // Log to Supabase or external service
  try {
    await supabase.from('api_logs').insert({
      user_id: data.userId,
      endpoint: data.endpoint,
      status: data.status,
      tokens_used: data.tokensUsed,
      execution_time_ms: data.executionTime,
      created_at: new Date(),
    });
  } catch (error) {
    console.error('Failed to log API call:', error);
    // Don't throw - logging failure shouldn't break the flow
  }
}

export default geminiOrchestrationAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not validate input (Agent 2 does)
- ❌ Does not persist to main database (Agent 6 does)
- ❌ Does not handle authentication (Agent 1 does)

---

## Agent 5: Response Processing Agent

**Purpose:** Validate and clean up Gemini response  
**Runs:** After Gemini API returns  
**Failure Behavior:** Return 500 with error details

### Responsibilities:

1. **Validate JSON Structure** against expected schema
2. **Clean Text Data** (remove markdown, normalize)
3. **Validate Hex Codes** are correct format
4. **Validate Confidence Scores** are 0-1
5. **Fix Minor Issues** (malformed data)
6. **Add Metadata** (timestamps, versions)

### Implementation Details:

```typescript
// Agent 5: Response Processing Agent
// File: lib/agents/responseProcessingAgent.ts

interface ProcessedForecast {
  isValid: boolean;
  forecast?: Record<string, any>;
  errors?: string[];
  warnings?: string[];
  metadata: {
    processedAt: Date;
    version: string;
    validationScore: number; // 0-100 indicating data quality
  };
}

async function responseProcessingAgent(
  rawResponse: Record<string, any>
): Promise<ProcessedForecast> {
  const errors: string[] = [];
  const warnings: string[] = [];
  let validationScore = 100;

  try {
    // Validate top-level structure
    if (!rawResponse.theme) {
      errors.push('Missing theme');
      validationScore -= 20;
    }

    if (!rawResponse.colors || !Array.isArray(rawResponse.colors)) {
      errors.push('Missing or invalid colors array');
      validationScore -= 20;
    }

    if (
      !rawResponse.silhouettes ||
      !Array.isArray(rawResponse.silhouettes)
    ) {
      errors.push('Missing or invalid silhouettes array');
      validationScore -= 20;
    }

    if (!rawResponse.materials || !Array.isArray(rawResponse.materials)) {
      errors.push('Missing or invalid materials array');
      validationScore -= 20;
    }

    // Validate colors
    if (rawResponse.colors && Array.isArray(rawResponse.colors)) {
      rawResponse.colors.forEach((color: any, index: number) => {
        // Validate hex code
        if (color.hex && !isValidHexCode(color.hex)) {
          warnings.push(`Color ${index}: Invalid hex code format: ${color.hex}`);
          color.hex = '#000000'; // Default fallback
          validationScore -= 5;
        }

        // Validate confidence score
        if (
          color.confidence !== undefined &&
          (typeof color.confidence !== 'number' ||
            color.confidence < 0 ||
            color.confidence > 1)
        ) {
          warnings.push(
            `Color ${index}: Invalid confidence score: ${color.confidence}`
          );
          color.confidence = 0.5; // Default fallback
          validationScore -= 5;
        }
      });
    }

    // Validate silhouettes
    if (
      rawResponse.silhouettes &&
      Array.isArray(rawResponse.silhouettes)
    ) {
      rawResponse.silhouettes.forEach((sil: any, index: number) => {
        // Validate confidence
        if (
          sil.confidence !== undefined &&
          (typeof sil.confidence !== 'number' ||
            sil.confidence < 0 ||
            sil.confidence > 1)
        ) {
          warnings.push(`Silhouette ${index}: Invalid confidence: ${sil.confidence}`);
          sil.confidence = 0.5;
          validationScore -= 5;
        }

        // Validate estimated units is a number
        if (
          sil.estimatedDemand &&
          typeof sil.estimatedDemand === 'string'
        ) {
          const numMatch = sil.estimatedDemand.match(/\d+/);
          if (numMatch) {
            sil.estimatedDemand = parseInt(numMatch[0]);
          }
        }
      });
    }

    // Validate price points
    if (rawResponse.materials && Array.isArray(rawResponse.materials)) {
      rawResponse.materials.forEach((mat: any, index: number) => {
        if (mat.costPerMeterBdt && typeof mat.costPerMeterBdt === 'string') {
          const numMatch = mat.costPerMeterBdt.match(/\d+/);
          if (numMatch) {
            mat.costPerMeterBdt = parseInt(numMatch[0]);
          }
        }

        if (mat.profitMarginPercentage && typeof mat.profitMarginPercentage === 'string') {
          const match = mat.profitMarginPercentage.match(/[\d.]+/);
          if (match) {
            mat.profitMarginPercentage = parseFloat(match[0]) / 100;
          }
        }
      });
    }

    // Add metadata
    const processedForecast: ProcessedForecast = {
      isValid: errors.length === 0,
      forecast: rawResponse,
      errors: errors.length > 0 ? errors : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
      metadata: {
        processedAt: new Date(),
        version: '1.0',
        validationScore: Math.max(0, validationScore),
      },
    };

    return processedForecast;
  } catch (error) {
    return {
      isValid: false,
      errors: [error instanceof Error ? error.message : 'Processing failed'],
      metadata: {
        processedAt: new Date(),
        version: '1.0',
        validationScore: 0,
      },
    };
  }
}

function isValidHexCode(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

export default responseProcessingAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not call external APIs
- ❌ Does not persist data
- ❌ Does not regenerate responses

---

## Agent 6: Database Persistence Agent

**Purpose:** Save forecast and update usage statistics  
**Runs:** After response processing succeeds  
**Failure Behavior:** Log error but don't fail request (data loss risk acceptable)

### Responsibilities:

1. **Save Forecast** to forecasts table
2. **Update User Profile** (increment forecasts_used)
3. **Create Forecast History** record
4. **Archive Response** in long-term storage
5. **Update Analytics** (for dashboard)
6. **Handle Unique Constraint** (idempotency)

### Implementation Details:

```typescript
// Agent 6: Database Persistence Agent
// File: lib/agents/dbPersistenceAgent.ts

interface PersistenceResult {
  success: boolean;
  forecastId?: string;
  error?: string;
}

async function dbPersistenceAgent(
  authContext: AuthContext,
  input: z.infer<typeof ForecastInputSchema>,
  processedForecast: ProcessedForecast
): Promise<PersistenceResult> {
  try {
    // Generate unique forecast ID
    const forecastId = crypto.randomUUID();

    // Save forecast to database
    const { error: forecastError } = await supabase
      .from('forecasts')
      .insert({
        id: forecastId,
        user_id: authContext.userId,
        season: input.season,
        region: input.region,
        segment: input.segment,
        age_group: input.ageGroup,
        occasion: input.occasion,
        additional_context: input.additionalContext || null,
        forecast_data: processedForecast.forecast,
        validation_score: processedForecast.metadata.validationScore,
        created_at: new Date(),
        updated_at: new Date(),
      });

    if (forecastError) {
      throw new Error(`Failed to save forecast: ${forecastError.message}`);
    }

    // Update user profile - increment forecasts_used
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        forecasts_used: authContext.forecastsUsed + 1,
        updated_at: new Date(),
      })
      .eq('id', authContext.userId);

    if (updateError) {
      throw new Error(`Failed to update user profile: ${updateError.message}`);
    }

    // Create history record (for audit trail)
    const { error: historyError } = await supabase
      .from('forecast_history')
      .insert({
        forecast_id: forecastId,
        user_id: authContext.userId,
        action: 'created',
        metadata: {
          ip: 'unknown', // Would get from request in real implementation
          userAgent: 'unknown',
        },
        created_at: new Date(),
      });

    if (historyError) {
      console.warn('Failed to create history record:', historyError);
      // Don't throw - history is nice-to-have but not critical
    }

    // Update analytics
    try {
      await updateAnalytics(authContext.userId, input.region, input.segment);
    } catch (err) {
      console.warn('Failed to update analytics:', err);
    }

    return {
      success: true,
      forecastId,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Database persistence failed:', errorMessage);

    // Log to error tracking service
    try {
      await logErrorToSentry({
        context: 'dbPersistenceAgent',
        userId: authContext.userId,
        error: errorMessage,
        severity: 'high',
      });
    } catch (sentryErr) {
      console.error('Failed to log to Sentry:', sentryErr);
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

async function updateAnalytics(
  userId: string,
  region: string,
  segment: string
): Promise<void> {
  // Update or create analytics record
  const today = new Date().toISOString().split('T')[0];

  const { data: existing } = await supabase
    .from('daily_analytics')
    .select('id, count')
    .eq('date', today)
    .eq('region', region)
    .eq('segment', segment)
    .single();

  if (existing) {
    await supabase
      .from('daily_analytics')
      .update({
        count: existing.count + 1,
        updated_at: new Date(),
      })
      .eq('id', existing.id);
  } else {
    await supabase.from('daily_analytics').insert({
      date: today,
      region,
      segment,
      count: 1,
      created_at: new Date(),
    });
  }
}

async function logErrorToSentry(data: {
  context: string;
  userId: string;
  error: string;
  severity: 'low' | 'medium' | 'high';
}): Promise<void> {
  // Would integrate with Sentry in production
  console.error('[SENTRY]', data);
}

export default dbPersistenceAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not call Gemini API
- ❌ Does not validate input
- ❌ Does not generate forecasts

---

## Agent 7: Usage Tracking Agent

**Purpose:** Track API usage for analytics and billing  
**Runs:** After database persistence  
**Failure Behavior:** Log warning but don't fail request

### Responsibilities:

1. **Log API Call** details
2. **Track Token Usage** (for billing)
3. **Track Execution Time** (for performance)
4. **Update User Metrics** (for dashboard)
5. **Check Rate Limits** (not implemented yet but placeholder)
6. **Generate Usage Report** data

### Implementation Details:

```typescript
// Agent 7: Usage Tracking Agent
// File: lib/agents/usageTrackingAgent.ts

interface UsageMetrics {
  userId: string;
  forecastId: string;
  apiCallsToday: number;
  tokensUsedToday: number;
  totalExecutionTimeMs: number;
  rateLimitRemaining: number;
}

async function usageTrackingAgent(
  authContext: AuthContext,
  forecastId: string,
  geminiMetrics: {
    tokensUsed: number;
    executionTime: number;
  }
): Promise<UsageMetrics> {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Log API call
    const { error: logError } = await supabase
      .from('api_calls')
      .insert({
        user_id: authContext.userId,
        forecast_id: forecastId,
        tokens_used: geminiMetrics.tokensUsed,
        execution_time_ms: geminiMetrics.executionTime,
        date: today,
        created_at: new Date(),
      });

    if (logError) {
      console.warn('Failed to log API call:', logError);
    }

    // Get today's usage
    const { data: todaysUsage } = await supabase
      .from('api_calls')
      .select('tokens_used, execution_time_ms')
      .eq('user_id', authContext.userId)
      .eq('date', today);

    const totalTokens =
      (todaysUsage?.reduce((sum, call) => sum + call.tokens_used, 0) || 0) +
      geminiMetrics.tokensUsed;

    const totalExecutionTime =
      (todaysUsage?.reduce(
        (sum, call) => sum + call.execution_time_ms,
        0
      ) || 0) + geminiMetrics.executionTime;

    // Calculate rate limit (assuming 60 requests/min = 86,400 per day)
    const dailyLimit = 86400;
    const { count: callsToday } = await supabase
      .from('api_calls')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', authContext.userId)
      .eq('date', today);

    const rateLimitRemaining = Math.max(0, dailyLimit - (callsToday || 0) - 1);

    // Update user's usage metrics in cache
    const cacheKey = `usage_${authContext.userId}_${today}`;
    await setUsageCache(cacheKey, {
      calls: (callsToday || 0) + 1,
      tokens: totalTokens,
      executionTime: totalExecutionTime,
    });

    return {
      userId: authContext.userId,
      forecastId,
      apiCallsToday: (callsToday || 0) + 1,
      tokensUsedToday: totalTokens,
      totalExecutionTimeMs: totalExecutionTime,
      rateLimitRemaining,
    };
  } catch (error) {
    console.error('Usage tracking failed:', error);

    // Return minimal metrics on failure
    return {
      userId: authContext.userId,
      forecastId,
      apiCallsToday: 1,
      tokensUsedToday: geminiMetrics.tokensUsed,
      totalExecutionTimeMs: geminiMetrics.executionTime,
      rateLimitRemaining: 86399,
    };
  }
}

function setUsageCache(
  key: string,
  data: { calls: number; tokens: number; executionTime: number }
): Promise<void> {
  // Would use Redis in production
  return Promise.resolve();
}

export default usageTrackingAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not enforce rate limits (just tracks)
- ❌ Does not charge for usage
- ❌ Does not modify forecast data

---

## Agent 8: Error Handling & Retry Agent

**Purpose:** Handle errors gracefully with retry logic  
**Runs:** Wraps all other agents  
**Failure Behavior:** Return structured error response

### Responsibilities:

1. **Catch All Errors** from agents
2. **Implement Exponential Backoff** retry
3. **Log Errors** to Sentry/error tracking
4. **Return User-Friendly Messages**
5. **Track Error Patterns** (for debugging)
6. **Fallback Responses** for critical errors

### Implementation Details:

```typescript
// Agent 8: Error Handling & Retry Agent
// File: lib/agents/errorHandlingAgent.ts

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: string;
    timestamp: Date;
    retryable: boolean;
  };
}

interface SuccessResponse<T> {
  success: true;
  data: T;
}

type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

async function errorHandlingAgent<T>(
  operation: () => Promise<T>,
  context: {
    userId: string;
    operationName: string;
    maxRetries?: number;
  }
): Promise<ApiResponse<T>> {
  const maxRetries = context.maxRetries || 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await operation();
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      const errorCode = classifyError(lastError);
      const isRetryable = isRetryableError(errorCode);

      // Log error
      await logError({
        userId: context.userId,
        operationName: context.operationName,
        error: lastError.message,
        attempt,
        maxRetries,
        errorCode,
      });

      if (!isRetryable || attempt === maxRetries) {
        // Don't retry or we've exhausted retries
        return {
          success: false,
          error: {
            code: errorCode,
            message: getUserFriendlyMessage(errorCode),
            details: lastError.message,
            timestamp: new Date(),
            retryable: isRetryable,
          },
        };
      }

      // Exponential backoff
      const delayMs = Math.pow(2, attempt - 1) * 1000 + Math.random() * 1000;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return {
    success: false,
    error: {
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred. Please try again later.',
      details: lastError?.message,
      timestamp: new Date(),
      retryable: false,
    },
  };
}

function classifyError(error: Error): string {
  const message = error.message.toLowerCase();

  if (message.includes('authentication') || message.includes('unauthorized')) {
    return 'AUTH_ERROR';
  }
  if (message.includes('not found')) {
    return 'NOT_FOUND';
  }
  if (message.includes('invalid') || message.includes('validation')) {
    return 'VALIDATION_ERROR';
  }
  if (message.includes('rate limit')) {
    return 'RATE_LIMIT';
  }
  if (message.includes('timeout')) {
    return 'TIMEOUT';
  }
  if (message.includes('network') || message.includes('connection')) {
    return 'NETWORK_ERROR';
  }
  if (message.includes('quota')) {
    return 'QUOTA_EXCEEDED';
  }

  return 'UNKNOWN_ERROR';
}

function isRetryableError(errorCode: string): boolean {
  const retryableCodes = [
    'NETWORK_ERROR',
    'TIMEOUT',
    'RATE_LIMIT',
    'UNKNOWN_ERROR',
  ];
  return retryableCodes.includes(errorCode);
}

function getUserFriendlyMessage(errorCode: string): string {
  const messages: { [key: string]: string } = {
    AUTH_ERROR: 'Authentication failed. Please log in again.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION_ERROR: 'Invalid input. Please check your parameters.',
    RATE_LIMIT: 'Too many requests. Please wait a moment and try again.',
    TIMEOUT: 'Request took too long. Please try again.',
    NETWORK_ERROR: 'Network error. Please check your connection.',
    QUOTA_EXCEEDED: 'You have exceeded your usage quota.',
    UNKNOWN_ERROR: 'An unexpected error occurred. Please try again later.',
  };

  return messages[errorCode] || 'An error occurred. Please try again.';
}

async function logError(data: {
  userId: string;
  operationName: string;
  error: string;
  attempt: number;
  maxRetries: number;
  errorCode: string;
}): Promise<void> {
  try {
    // Log to Sentry
    await supabase.from('error_logs').insert({
      user_id: data.userId,
      operation: data.operationName,
      error_message: data.error,
      attempt: data.attempt,
      max_retries: data.maxRetries,
      error_code: data.errorCode,
      created_at: new Date(),
    });
  } catch (err) {
    console.error('Failed to log error:', err);
  }
}

export default errorHandlingAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not modify error handling behavior for external services
- ❌ Does not override specific agent logic

---

## Agent 9: Cache Management Agent

**Purpose:** Cache frequently requested data and responses  
**Runs:** Before and after forecasts  
**Failure Behavior:** Gracefully bypass cache on errors

### Responsibilities:

1. **Check Cache** before calling Gemini
2. **Store Responses** in cache
3. **Invalidate Cache** when needed
4. **Implement TTL** (time-to-live)
5. **Cache Key Generation**
6. **Cache Hit/Miss Tracking**

### Implementation Details:

```typescript
// Agent 9: Cache Management Agent
// File: lib/agents/cacheManagementAgent.ts

interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  ttl: number; // seconds
  hits: number;
}

class CacheManagementAgent {
  private cache = new Map<string, CacheEntry<any>>();

  generateCacheKey(
    region: string,
    season: string,
    segment: string,
    ageGroup: string
  ): string {
    return `forecast_${region}_${season}_${segment}_${ageGroup}`;
  }

  async getFromCache<T>(key: string): Promise<T | null> {
    try {
      // Check in-memory cache first
      const entry = this.cache.get(key);

      if (!entry) {
        return null;
      }

      // Check if TTL expired
      const ageMs = Date.now() - entry.timestamp.getTime();
      if (ageMs > entry.ttl * 1000) {
        this.cache.delete(key);
        return null;
      }

      // Cache hit
      entry.hits++;

      // Try Redis in production
      const redisData = await getFromRedis(key);
      if (redisData) {
        return redisData as T;
      }

      return entry.data as T;
    } catch (error) {
      console.warn('Cache retrieval failed:', error);
      return null;
    }
  }

  async setCache<T>(key: string, data: T, ttlSeconds: number): Promise<void> {
    try {
      // Store in memory
      this.cache.set(key, {
        data,
        timestamp: new Date(),
        ttl: ttlSeconds,
        hits: 0,
      });

      // Store in Redis (production)
      await setToRedis(key, data, ttlSeconds);

      // Cleanup old entries if cache grows too large
      if (this.cache.size > 1000) {
        this.cleanupCache();
      }
    } catch (error) {
      console.warn('Cache storage failed:', error);
      // Don't throw - failure to cache shouldn't break the request
    }
  }

  async invalidateCache(pattern: string): Promise<void> {
    try {
      // Remove from memory
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }

      // Remove from Redis
      await invalidateRedisKeys(pattern);
    } catch (error) {
      console.warn('Cache invalidation failed:', error);
    }
  }

  private cleanupCache(): void {
    // Remove least-used entries
    const entries = Array.from(this.cache.entries());
    entries.sort((a, b) => a[1].hits - b[1].hits);

    // Remove bottom 20%
    const toRemove = Math.ceil(entries.length * 0.2);
    for (let i = 0; i < toRemove; i++) {
      this.cache.delete(entries[i][0]);
    }
  }
}

async function getFromRedis(key: string): Promise<any> {
  // Production: connect to Redis
  return null;
}

async function setToRedis(
  key: string,
  data: any,
  ttl: number
): Promise<void> {
  // Production: connect to Redis
}

async function invalidateRedisKeys(pattern: string): Promise<void> {
  // Production: connect to Redis
}

export default CacheManagementAgent;
```

### What This Agent Does NOT Do:

- ❌ Does not modify forecast data
- ❌ Does not affect API logic

---

## Data Storage Strategy

### What SHOULD Be Stored in Supabase (Persistent Database):

**Users Table:**
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  company_name TEXT,
  plan TEXT,
  forecasts_used INT,
  forecasts_limit INT,
  is_active BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**Forecasts Table (Permanent History):**
```sql
CREATE TABLE forecasts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  season TEXT,
  region TEXT,
  segment TEXT,
  age_group TEXT,
  occasion TEXT,
  additional_context TEXT,
  forecast_data JSONB,  -- Store entire Gemini response
  validation_score INT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**API Logs Table (For Analytics):**
```sql
CREATE TABLE api_logs (
  id UUID PRIMARY KEY,
  user_id UUID,
  endpoint TEXT,
  status TEXT,
  tokens_used INT,
  execution_time_ms INT,
  created_at TIMESTAMP
);
```

### What Should NOT Be Stored (Keep Ephemeral):

- ❌ **Temporary Request/Response** - Keep in memory only
- ❌ **Cache Data** - Store in Redis, not Postgres
- ❌ **User Sessions** - Use JWT in memory
- ❌ **Intermediate Calculations** - Process and discard
- ❌ **Raw Gemini Tokens** - Never store API responses separately

### Storage Locations:

| Data | Location | TTL | Reason |
|------|----------|-----|--------|
| User Auth | Supabase Auth | Persistent | Identity |
| User Profile | Supabase DB | Persistent | Account settings |
| Forecasts | Supabase DB | Persistent | User's work product |
| API Logs | Supabase DB | Persistent (90 days archival) | Analytics/debugging |
| Request/Response Cache | In-Memory | 1 hour | Performance |
| Long-term Cache | Redis | 24 hours | Cross-request data |
| Session Tokens | Memory | 1 hour | Security |
| Temporary Calculations | Memory | Request lifetime | Efficiency |

---

## API Endpoints Overview

### `/api/auth/signup` (POST)
- **Auth Required:** No
- **Rate Limit:** 5/hour per IP
- **Agent Pipeline:** Skip Auth → Validation → DB Persistence
- **Response:** JWT token + user profile

### `/api/auth/login` (POST)
- **Auth Required:** No
- **Rate Limit:** 10/hour per IP
- **Agent Pipeline:** Validation → DB Lookup → JWT generation
- **Response:** JWT token + user profile

### `/api/generate-forecast` (POST)
- **Auth Required:** Yes (JWT)
- **Rate Limit:** 60/hour per user
- **Agent Pipeline:** Auth → Validation → Context Enrichment → Gemini → Response Processing → DB Persistence → Usage Tracking
- **Response:** Complete forecast JSON + metadata

### `/api/forecasts/history` (GET)
- **Auth Required:** Yes
- **Rate Limit:** 30/hour
- **Agent Pipeline:** Auth → Query DB → Return paginated results
- **Response:** List of user's forecasts

### `/api/forecasts/{id}` (GET)
- **Auth Required:** Yes
- **Rate Limit:** 30/hour
- **Agent Pipeline:** Auth → Validate ownership → Return forecast
- **Response:** Single forecast with metadata

### `/api/forecasts/{id}` (DELETE)
- **Auth Required:** Yes
- **Rate Limit:** 10/hour
- **Agent Pipeline:** Auth → Validate ownership → Mark as deleted
- **Response:** Deletion confirmation

### `/api/profile` (GET)
- **Auth Required:** Yes
- **Rate Limit:** 30/hour
- **Agent Pipeline:** Auth → Return profile
- **Response:** User profile + usage stats

### `/api/profile` (PUT)
- **Auth Required:** Yes
- **Rate Limit:** 10/hour
- **Agent Pipeline:** Auth → Validation → Update → Return updated profile
- **Response:** Updated profile

---

**This completes the Agents documentation. Each agent is independent, testable, and composable.**

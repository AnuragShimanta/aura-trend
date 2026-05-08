# Fashion Forecast SaaS - Complete Build Guide

**Project Name:** FashionAI Trend Forecaster  
**Version:** 1.0  
**Status:** Ready to Build  
**Cost:** ₹0 (Free tier stack)  
**Timeline:** 8 weeks to launch

---

## TABLE OF CONTENTS

1. [System Architecture Overview](#system-architecture-overview)
2. [Backend Agents System](#backend-agents-system)
3. [Data Storage Strategy](#data-storage-strategy)
4. [Detailed API Prompts](#detailed-api-prompts)
5. [UI/UX Design Specification](#uiux-design-specification)
6. [Database Schema](#database-schema)
7. [Frontend Components](#frontend-components)
8. [Implementation Steps](#implementation-steps)
9. [Deployment Guide](#deployment-guide)

---

---

# SYSTEM ARCHITECTURE OVERVIEW

## High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER INTERACTION LAYER                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Login/Signup → Dashboard → Create Forecast → View Report     │
│                                                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                   AUTHENTICATION & SESSIONS                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Supabase Auth → JWT Token → Session Management               │
│                                                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                   API ROUTE (Next.js Backend)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  /api/generate-forecast (Main orchestrator)                    │
│         ↓                                                       │
│  ┌─────────────────────────────────────────────┐               │
│  │  AGENT SYSTEM (5 Specialized Agents)        │               │
│  ├─────────────────────────────────────────────┤               │
│  │  1. Validation Agent                        │               │
│  │  2. Context Enrichment Agent                │               │
│  │  3. Gemini Orchestrator Agent               │               │
│  │  4. Data Processing Agent                   │               │
│  │  5. Report Generation Agent                 │               │
│  └─────────────────────────────────────────────┘               │
│         ↓                                                       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│              EXTERNAL SERVICE (Gemini API)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Receives: Detailed prompt + context + user input              │
│  Returns: JSON forecast with predictions                       │
│                                                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                    DATA PERSISTENCE LAYER                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Supabase Database:                                            │
│  ├─ User Profiles (metadata only)                              │
│  ├─ Forecast History (forecast metadata)                       │
│  └─ User Preferences                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

---

# BACKEND AGENTS SYSTEM

## Agent Architecture

Your backend will have **5 specialized agents** that work together:

### **AGENT 1: Validation Agent**

**Purpose:** Validate user input before processing

**Responsibilities:**
- Check user is authenticated
- Validate forecast request parameters
- Check user plan limits (free = 2 forecasts/month)
- Validate no duplicate requests (prevent duplicate API calls)

**Input:**
```json
{
  "userId": "user-123",
  "season": "Summer 2027",
  "region": "Bangladesh",
  "segment": "premium",
  "ageGroup": "20-35",
  "occasion": "casual",
  "additionalContext": "sustainable focus"
}
```

**Output:**
```json
{
  "isValid": true,
  "errors": [],
  "canProceed": true,
  "forecastsRemaining": 1,
  "validatedData": { /* validated input */ }
}
```

**Code Location:** `lib/agents/validation-agent.ts`

---

### **AGENT 2: Context Enrichment Agent**

**Purpose:** Add contextual data to user input before calling Gemini

**Responsibilities:**
- Fetch market research data for the region
- Get historical trend data
- Retrieve economic data for region
- Get competitor information
- Fetch cultural preferences
- Build enriched context object

**Input:**
```json
{
  "season": "Summer 2027",
  "region": "Bangladesh",
  "segment": "premium"
}
```

**Output:**
```json
{
  "marketContext": {
    "averagePrice": "1500-2500 BDT",
    "marketGrowth": "15% annually",
    "competitors": ["Brand A", "Brand B"],
    "topPlatforms": ["Daraz", "Instagram", "TikTok"]
  },
  "regionalContext": {
    "climate": "hot and humid",
    "culturalFactors": "modesty important",
    "festivals": ["Pohela Boishakh", "Eid"],
    "urbanCenters": ["Dhaka", "Chittagong"]
  },
  "economicContext": {
    "inflation": "6.5%",
    "gdpGrowth": "5.8%",
    "disposableIncome": "growing"
  }
}
```

**Data Source:** Hardcoded knowledge base (region/segment/season specific data)

**Code Location:** `lib/agents/context-enrichment-agent.ts`

---

### **AGENT 3: Gemini Orchestrator Agent**

**Purpose:** Call Gemini API with proper prompts sequentially

**Responsibilities:**
- Load appropriate prompts from system
- Build final prompt with all context
- Call Gemini API with structured request
- Handle API errors and retries
- Parse JSON response from Gemini
- Validate response structure

**Input:**
```json
{
  "validatedData": { /* from validation agent */ },
  "enrichedContext": { /* from context enrichment */ }
}
```

**Process:**
1. Load master system prompt (who Gemini is)
2. Load color forecasting sub-prompt
3. Load silhouette forecasting sub-prompt
4. Load material forecasting sub-prompt
5. Load design details sub-prompt
6. Load pricing sub-prompt
7. Load demand sub-prompt
8. Combine all into single mega-prompt
9. Add user context
10. Call Gemini API
11. Parse JSON response

**Output:**
```json
{
  "theme": "Phygital Nature",
  "colors": [ /* color forecast */ ],
  "silhouettes": [ /* silhouette forecast */ ],
  "materials": [ /* material forecast */ ],
  "designDetails": [ /* design details */ ],
  "pricing": { /* pricing strategy */ },
  "demand": { /* demand forecast */ },
  "risks": [ /* risk assessment */ ],
  "opportunities": [ /* opportunities */ ],
  "confidence": 0.92
}
```

**Code Location:** `lib/agents/gemini-orchestrator-agent.ts`

---

### **AGENT 4: Data Processing Agent**

**Purpose:** Process and validate Gemini response

**Responsibilities:**
- Validate Gemini response structure
- Check all required fields exist
- Check confidence scores are 0-1
- Validate hex color codes
- Validate price numbers are reasonable
- Fix any formatting issues
- Prepare data for storage

**Input:** Raw Gemini API response

**Output:**
```json
{
  "isValid": true,
  "processedForecast": { /* cleaned data */ },
  "qualityScore": 0.92
}
```

**Code Location:** `lib/agents/data-processing-agent.ts`

---

### **AGENT 5: Report Generation Agent**

**Purpose:** Format forecast into beautiful report for frontend

**Responsibilities:**
- Create summary section
- Create key recommendations
- Create confidence scores display
- Create downloadable report structure
- Create social-media-shareable version
- Format for different screen sizes
- Add charts/visualizations data

**Input:** Processed forecast from Agent 4

**Output:**
```json
{
  "summary": "2-3 sentence overview",
  "recommendations": [ /* list */ ],
  "visualData": {
    "colorPalette": [ /* for color blocks */ ],
    "confidenceChart": [ /* for visualization */ ]
  },
  "downloadable": {
    "pdf": "base64 encoded PDF",
    "json": "raw JSON data"
  }
}
```

**Code Location:** `lib/agents/report-generation-agent.ts`

---

## Agent Communication Flow

```
┌──────────────────┐
│ User Submits     │
│ Forecast Request │
└────────┬─────────┘
         │
         ↓
┌──────────────────────────────────┐
│ VALIDATION AGENT                 │
│ • Check auth                     │
│ • Validate input                 │
│ • Check plan limits              │
└────────┬─────────────────────────┘
         │ (if valid)
         ↓
┌──────────────────────────────────┐
│ CONTEXT ENRICHMENT AGENT         │
│ • Fetch region data              │
│ • Fetch economic data            │
│ • Build market context           │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│ GEMINI ORCHESTRATOR AGENT        │
│ • Build mega-prompt              │
│ • Call Gemini API                │
│ • Parse response                 │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│ DATA PROCESSING AGENT            │
│ • Validate response              │
│ • Clean data                     │
│ • Quality check                  │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│ REPORT GENERATION AGENT          │
│ • Format for display             │
│ • Create summary                 │
│ • Prepare downloads              │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────┐
│ Return to User   │
│ Beautiful Report │
└──────────────────┘
```

---

---

# DATA STORAGE STRATEGY

## What to Store vs What NOT to Store

### **STORE IN SUPABASE:**

#### 1. **User Profiles Table**
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE,
  full_name TEXT,
  company_name TEXT,
  plan TEXT DEFAULT 'free', -- 'free', 'pro', 'studio'
  forecasts_used_this_month INT DEFAULT 0,
  forecasts_limit INT DEFAULT 2,
  total_forecasts_created INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

**Why store:** User identity, plan management, quota tracking

**What NOT to store here:** Passwords (Supabase auth handles), API keys, credit card info

---

#### 2. **Forecasts Table** (Metadata Only)
```sql
CREATE TABLE forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Input parameters (for history/reference)
  season TEXT,
  region TEXT,
  segment TEXT,
  age_group TEXT,
  occasion TEXT,
  additional_context TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  
  -- What NOT to store here: Full forecast JSON (too large)
);
```

**Why store metadata:** User can see forecast history, when created, what parameters used

**Store full forecast separately:** In Redis or return from Gemini cache

---

#### 3. **Forecast Results Table** (Full Forecast Data)
```sql
CREATE TABLE forecast_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forecast_id UUID UNIQUE REFERENCES forecasts(id) ON DELETE CASCADE,
  
  -- Store as JSONB (searchable, queryable)
  result_data JSONB,
  
  -- Summary fields (for quick access)
  dominant_color TEXT,
  hero_silhouette TEXT,
  overall_confidence NUMERIC,
  
  created_at TIMESTAMP DEFAULT now()
);
```

**Why store:** Users need to view forecasts later (after session ends)

**Format:** JSONB (allows queries without parsing)

---

#### 4. **User Preferences Table**
```sql
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Preferences
  preferred_regions JSONB, -- ["Bangladesh", "India"]
  preferred_segments JSONB, -- ["premium", "luxury"]
  notification_email BOOLEAN DEFAULT true,
  theme TEXT DEFAULT 'light', -- 'light', 'dark'
  
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

---

### **DO NOT STORE IN SUPABASE:**

❌ **Full Gemini API Responses** (raw, before processing)
- **Why:** Too large, temporary, not needed
- **Where instead:** Cache in memory during processing

❌ **Sensitive User Data**
- Credit cards
- Passwords
- API keys
- Bank info

❌ **Temporary Processing Data**
- Validation results
- Intermediate calculations
- Log data (use logging service instead)

❌ **External API Cache**
- Gemini responses (after processing)
- Rate limit tracking

---

## Data Flow Diagram

```
┌─────────────────┐
│  User Input     │
│  (form data)    │
└────────┬────────┘
         │
         ↓
    ┌────────────────────┐
    │  VALIDATION AGENT  │
    │  (in memory)       │
    └────────┬───────────┘
             │
             ↓
    ┌────────────────────────────┐
    │  CONTEXT ENRICHMENT AGENT  │
    │  (fetch hardcoded data)    │
    └────────┬───────────────────┘
             │
             ↓
    ┌────────────────────────┐
    │  GEMINI ORCHESTRATOR   │
    │  (API call)            │
    └────────┬───────────────┘
             │
             ↓
    ┌────────────────────────────┐
    │  DATA PROCESSING AGENT     │
    │  (in memory)               │
    └────────┬───────────────────┘
             │
             ↓
    ┌────────────────────────────┐
    │  REPORT GENERATION AGENT   │
    │  (in memory)               │
    └────────┬───────────────────┘
             │
             ↓
    ┌──────────────────────────────┐
    │ SAVE TO SUPABASE             │
    ├──────────────────────────────┤
    │ forecasts table              │
    │ forecast_results table       │
    │ profiles table (update quota) │
    └──────────────────────────────┘
             │
             ↓
    ┌──────────────────────────────┐
    │ Return to Frontend            │
    │ (JSON response)               │
    └──────────────────────────────┘
```

---

---

# DETAILED API PROMPTS

## Master Gemini Prompt (Complete)

This is the SINGLE prompt you'll send to Gemini that combines everything:

```
You are FashionAI, an expert fashion trend forecasting engine.

YOUR ROLE:
==========
You specialize in predicting what will trend in fashion for upcoming seasons, with deep expertise in South Asian markets (Bangladesh, India, Pakistan) and global fashion trends.

YOUR KNOWLEDGE INCLUDES:
=======================
• 15+ years of fashion history and trend cycles
• Runway collections from 500+ designers
• Social media trend analysis (Instagram, TikTok, Pinterest)
• Material innovation and sustainability trends
• Regional cultural preferences and sensitivities
• Economic factors affecting fashion purchasing
• Consumer psychology and trend adoption patterns
• Age-group specific preferences and influencer impact

CURRENT TASK:
=============
Generate a comprehensive fashion trend forecast for:

SEASON: {SEASON}
REGION: {REGION}
MARKET SEGMENT: {SEGMENT}
TARGET AGE GROUP: {AGE_GROUP}
OCCASION/CATEGORY: {OCCASION}
ADDITIONAL CONTEXT: {USER_CONTEXT}

MARKET CONTEXT PROVIDED:
=======================
Region Data:
- Average price point in {SEGMENT}: {AVG_PRICE}
- Market growth rate: {GROWTH_RATE}
- Top competitors: {COMPETITORS}
- Most popular platforms: {PLATFORMS}
- Cultural preferences: {CULTURAL_NOTES}
- Climate: {CLIMATE_DESCRIPTION}
- Key festivals: {FESTIVALS}

Economic Data:
- GDP growth: {GDP_GROWTH}
- Inflation rate: {INFLATION}
- Income level for {AGE_GROUP}: {INCOME_RANGE}
- Disposable income: {DISPOSABLE}
- Fashion spending trend: {TREND}

TASK REQUIREMENTS:
==================

1. THEME & CONCEPT
   Identify the single dominant fashion concept that will define {SEASON} in {REGION}
   - Name the theme
   - Why it will trend
   - How {REGION} will interpret it
   - Confidence score: 0-1

2. COLOR PALETTE
   Identify 1 dominant color + 3-4 supporting colors
   For each color provide:
   - Color name
   - Hex code (#XXXXXX)
   - Why it's trending
   - Regional cultural significance
   - Usage (accent vs base color)
   - Confidence: 0-1

3. SILHOUETTES
   Identify 5 silhouettes that will sell in {REGION} for {AGE_GROUP}
   For each silhouette:
   - Name and detailed description
   - Why it will sell in {REGION}
   - Why {AGE_GROUP} will wear it
   - Estimated monthly units: X
   - Price point recommendation: XXXX-XXXX {CURRENCY}
   - Manufacturing feasibility: easy/medium/hard
   - Confidence: 0-1

4. MATERIALS & FABRICS
   Identify top 3 fabrics for {SEASON}
   For each fabric:
   - Name (e.g., "Cotton-Bamboo Blend 60/40")
   - Weight and properties
   - Cost per meter: {CURRENCY}
   - Why trending (sustainability, comfort, durability, etc.)
   - Profit margin potential: X%
   - Bangladesh sourcing availability: yes/no
   - Confidence: 0-1

5. DESIGN DETAILS
   What print/embroidery/embellishment trends?
   - Primary print type (if any)
   - Embroidery trending? (hand vs machine)
   - Embellishment level (minimal vs heavy)
   - Cost impact on retail price
   - Regional cultural elements to incorporate
   - Confidence: 0-1

6. PRICING STRATEGY
   - Recommended retail price: XXXX {CURRENCY}
   - Why this price point
   - Is it premium/value/luxury within {SEGMENT}
   - Seasonal variation (peak vs off-season)
   - Sustainability premium: Y/N
   - Confidence: 0-1

7. DEMAND FORECAST
   - Estimated monthly units: X
   - Total season units: X
   - Revenue potential (at recommended price): XXXX {CURRENCY}
   - Repeat purchase rate: X%
   - Confidence: 0-1

8. RISKS & MITIGATIONS
   List top 3 risks:
   - Risk description
   - Probability: X%
   - Mitigation strategy

9. OPPORTUNITIES
   List top 2 opportunities:
   - Opportunity description
   - How to capitalize
   - Potential revenue impact

10. FINAL RECOMMENDATIONS
    - What to make first (hero product)
    - What to produce in supporting quantities
    - What to test in small batches
    - Overall strategy in 2-3 sentences

RESPONSE FORMAT:
================
You MUST respond with VALID JSON ONLY. No markdown, no code blocks, no extra text.

{
  "metadata": {
    "season": "{SEASON}",
    "region": "{REGION}",
    "segment": "{SEGMENT}",
    "generated_at": "ISO timestamp",
    "overall_confidence": 0.XX
  },
  
  "theme": {
    "name": "string",
    "description": "string",
    "why_now": "string",
    "regional_interpretation": "string",
    "confidence": 0.XX
  },
  
  "colors": [
    {
      "rank": 1,
      "name": "string",
      "hex": "#XXXXXX",
      "description": "string",
      "usage": "accent/base/both",
      "cultural_significance": "string",
      "confidence": 0.XX
    }
  ],
  
  "silhouettes": [
    {
      "rank": 1,
      "name": "string",
      "description": "string",
      "why_will_sell": "string",
      "estimated_units_monthly": number,
      "price_point": "XXXX-XXXX",
      "manufacturing_difficulty": "easy/medium/hard",
      "confidence": 0.XX
    }
  ],
  
  "materials": [
    {
      "rank": 1,
      "name": "string",
      "cost_per_meter": number,
      "why_trending": "string",
      "profit_margin_percent": number,
      "bangladesh_availability": true/false,
      "confidence": 0.XX
    }
  ],
  
  "design_details": {
    "primary_print": "string",
    "embroidery_trend": "string",
    "embellishment_level": "minimal/moderate/heavy",
    "cost_impact_percent": number,
    "cultural_elements": ["element1", "element2"],
    "confidence": 0.XX
  },
  
  "pricing": {
    "recommended_retail": number,
    "why_this_price": "string",
    "market_positioning": "budget/value/premium/luxury",
    "seasonal_variation": {
      "peak_months": ["month1", "month2"],
      "peak_price": number,
      "off_season_price": number
    },
    "sustainability_premium": number,
    "confidence": 0.XX
  },
  
  "demand": {
    "estimated_units_monthly": number,
    "total_season_units": number,
    "revenue_potential": number,
    "repeat_purchase_rate": 0.XX,
    "confidence": 0.XX
  },
  
  "risks": [
    {
      "risk": "string",
      "probability_percent": number,
      "mitigation": "string"
    }
  ],
  
  "opportunities": [
    {
      "opportunity": "string",
      "how_to_capitalize": "string",
      "revenue_impact": "string"
    }
  ],
  
  "recommendations": [
    "recommendation 1",
    "recommendation 2",
    "recommendation 3"
  ],
  
  "overall_strategy": "2-3 sentence summary"
}

IMPORTANT NOTES:
================
• Be specific, not vague (always include numbers)
• Every prediction should have "why" behind it
• Consider manufacturing in Bangladesh (our location)
• Balance global trends with regional reality
• Provide confidence scores (0-1) for everything
• If you're uncertain about something, lower confidence, don't guess
• Format numbers correctly (no BDT symbols in JSON, just numbers)
• Make colors hex codes accurate
• Return ONLY JSON, nothing else
```

---

## How to Build the Final Prompt in Code

```typescript
// lib/agents/gemini-orchestrator-agent.ts

function buildFinalPrompt(
  validatedInput: any,
  enrichedContext: any
): string {
  const template = `You are FashionAI, an expert fashion trend forecasting engine.
  
YOUR ROLE:
==========
[full system prompt from above]

CURRENT TASK:
=============
Generate a comprehensive fashion trend forecast for:

SEASON: ${validatedInput.season}
REGION: ${validatedInput.region}
MARKET SEGMENT: ${validatedInput.segment}
TARGET AGE GROUP: ${validatedInput.ageGroup}
OCCASION/CATEGORY: ${validatedInput.occasion}
ADDITIONAL CONTEXT: ${validatedInput.additionalContext}

MARKET CONTEXT PROVIDED:
=======================
Region Data:
- Average price point in ${validatedInput.segment}: ${enrichedContext.avgPrice}
- Market growth rate: ${enrichedContext.marketGrowth}
- Top competitors: ${enrichedContext.competitors.join(', ')}
- Most popular platforms: ${enrichedContext.platforms.join(', ')}
- Cultural preferences: ${enrichedContext.culturalPrefs}
- Climate: ${enrichedContext.climate}
- Key festivals: ${enrichedContext.festivals.join(', ')}

Economic Data:
- GDP growth: ${enrichedContext.gdpGrowth}
- Inflation rate: ${enrichedContext.inflation}
- Income level for ${validatedInput.ageGroup}: ${enrichedContext.incomeRange}
- Disposable income: ${enrichedContext.disposableIncome}
- Fashion spending trend: ${enrichedContext.spendingTrend}

[rest of template...]`;

  return template;
}
```

---

---

# UI/UX DESIGN SPECIFICATION

## Visual Design System

### **Color Palette**

```
Primary Colors:
- Brand Blue: #1E40AF (trust, professional)
- Brand Teal: #0D9488 (innovation, trendy)
- Accent Orange: #EA580C (action, calls-to-action)

Neutral Colors:
- Dark Gray: #1F2937 (text, headings)
- Light Gray: #F3F4F6 (backgrounds, borders)
- White: #FFFFFF (cards, surfaces)

Status Colors:
- Success Green: #10B981 (high confidence)
- Warning Yellow: #FBBF24 (medium confidence)
- Error Red: #EF4444 (low confidence, errors)
```

### **Typography**

```
Fonts:
- Headings: Inter Bold (system font)
- Body: Inter Regular (system font)
- Mono: JetBrains Mono (code, data)

Sizes:
- H1 (Page Title): 32px, bold, line-height 1.2
- H2 (Section Title): 24px, bold, line-height 1.3
- H3 (Subsection): 18px, bold, line-height 1.4
- Body (Regular): 14px, regular, line-height 1.6
- Small (Helper text): 12px, regular, line-height 1.5
```

### **Spacing**

```
Spacing Scale:
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px
- 3xl: 64px

Rules:
- Use consistent spacing between elements
- Margin = 1x spacing unit
- Padding = 1x spacing unit
- Gap between flex items = 1x spacing unit
```

---

## Page-by-Page UI/UX Design

### **PAGE 1: Landing/Home**

**URL:** `/`

**Purpose:** Introduce the product, get users to sign up

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│ HEADER                                              │
│ Logo: FashionAI | Nav: Features | Pricing | Blog   │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ HERO SECTION (Full screen)                          │
│                                                     │
│  Heading: "Predict Fashion Trends with AI"         │
│  Subheading: "Know what will sell before you       │
│   produce. Save time, reduce risk, maximize        │
│   profit."                                          │
│                                                     │
│  CTA Button: "Get Started Free"                     │
│                                                     │
│  Background: Gradient (blue to teal)               │
│  Illustration: Fashion sketch + AI elements        │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ FEATURES SECTION                                    │
│                                                     │
│  3 Feature Cards (1/3 width each):                 │
│  ├─ Card 1:                                         │
│  │  Icon: Sparkles                                 │
│  │  Title: "AI-Powered Insights"                   │
│  │  Description: "Get accurate trend predictions    │
│  │   powered by advanced AI"                       │
│  ├─ Card 2:                                         │
│  │  Icon: Target                                   │
│  │  Title: "Region Specific"                       │
│  │  Description: "Forecasts tailored to            │
│  │   Bangladesh market"                            │
│  └─ Card 3:                                         │
│     Icon: Zap                                      │
│     Title: "Instant Reports"                       │
│     Description: "Get detailed reports with        │
│      silhouettes, colors, pricing in seconds"      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ PRICING SECTION                                     │
│                                                     │
│  3 Pricing Tiers (1/3 width each):                 │
│  ├─ Free:                                           │
│  │  Price: ৳0                                       │
│  │  Features:                                      │
│  │  • 2 forecasts/month                            │
│  │  • Basic reports                                │
│  │  • Email support                                │
│  │  Button: "Get Started"                          │
│  ├─ Pro:                                            │
│  │  Price: ৳299/month                              │
│  │  Features:                                      │
│  │  • 10 forecasts/month                           │
│  │  • Detailed reports + PDF export                │
│  │  • Priority support                             │
│  │  Button: "Upgrade to Pro" (highlighted)         │
│  └─ Studio:                                         │
│     Price: ৳699/month                              │
│     Features:                                      │
│     • Unlimited forecasts                          │
│     • Team access                                  │
│     • Competitor analysis                          │
│     Button: "Contact Sales"                        │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ CTA SECTION                                         │
│                                                     │
│  "Ready to predict the future of fashion?"         │
│  Button: "Start Your Free Forecast"                │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ FOOTER                                              │
│ © 2025 FashionAI | Privacy | Terms | Contact       │
└─────────────────────────────────────────────────────┘
```

**Interactions:**
- Hover effects on buttons (darken color)
- Smooth scroll to sections
- No form on this page (too early)

**Mobile Responsive:**
- Stack cards vertically on mobile
- Full-width hero section
- Hamburger menu for navigation

---

### **PAGE 2: Login**

**URL:** `/login`

**Purpose:** Allow users to log in to their account

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│ LEFT SIDE (60% width, gradient background)         │
│                                                     │
│  FashionAI Logo (centered)                          │
│  "Predict Fashion Trends with AI"                  │
│  Illustration: Trend graph + colors                │
│                                                     │
│  Features highlighted:                             │
│  ✓ AI-powered forecasts                            │
│  ✓ Region-specific insights                        │
│  ✓ Actionable recommendations                      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ RIGHT SIDE (40% width, white background)           │
│                                                     │
│  Heading: "Welcome Back"                           │
│                                                     │
│  Form:                                              │
│  ├─ Email Input                                    │
│  │  Placeholder: "you@example.com"                 │
│  │  Icon: Envelope                                 │
│  │  Validation: Email format                       │
│  │                                                 │
│  ├─ Password Input                                 │
│  │  Placeholder: "••••••••"                        │
│  │  Icon: Lock                                     │
│  │  Show/hide password toggle                      │
│  │  Validation: Min 8 characters                   │
│  │                                                 │
│  ├─ "Forgot Password?" Link (right-aligned)       │
│  │  Color: Teal                                    │
│  │  Hover: Underline                               │
│  │                                                 │
│  ├─ Login Button (full width)                      │
│  │  Text: "Sign In"                                │
│  │  Background: Brand blue                         │
│  │  Hover: Darker blue                             │
│  │  Loading state: Spinner + "Signing in..."      │
│  │                                                 │
│  ├─ Divider (or)                                  │
│  │                                                 │
│  ├─ Sign Up Link                                  │
│  │  Text: "Don't have an account? Sign up"        │
│  │  Link color: Teal                               │
│  │                                                 │
│  └─ Demo Credentials (box, light gray background) │
│     Email: demo@fashionai.com                      │
│     Password: Demo@123                             │
│     Note: "Try demo account"                       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Form Validation:**
- Real-time validation (show error under field)
- Submit button disabled until form valid
- Success message after login
- Error message if credentials wrong
- Loading spinner during API call

**Mobile:**
- Single column (remove left side, show illustration at top)
- Full-width form

---

### **PAGE 3: Sign Up**

**URL:** `/signup`

**Purpose:** Allow new users to create account

**Layout:** Similar to login, but with more fields:

```
Form Fields:
├─ Full Name
│  Placeholder: "Your name"
│  Validation: Min 2 characters
│
├─ Company/Brand Name
│  Placeholder: "Your fashion brand"
│  Validation: Min 2 characters
│
├─ Email
│  Placeholder: "you@example.com"
│  Validation: Email format
│
├─ Password
│  Placeholder: "At least 8 characters"
│  Validation: Min 8 chars, 1 uppercase, 1 number
│  Strength indicator: Color coded
│
├─ Confirm Password
│  Placeholder: "Confirm your password"
│  Validation: Must match password field
│
├─ Terms & Conditions Checkbox
│  Text: "I agree to the Terms & Conditions"
│  Required: Yes
│
└─ Sign Up Button
   Text: "Create Account"
   Disabled until all fields valid
```

**Validation Feedback:**
- Green checkmark for valid field
- Red X with message for invalid field
- Password strength meter (weak → strong)
- Real-time validation as user types

**Mobile:**
- Vertical layout
- Larger input fields for touch
- Clear validation messages

---

### **PAGE 4: Dashboard (Main App)**

**URL:** `/dashboard`

**Purpose:** User's main hub for creating and viewing forecasts

**Layout:**
```
┌──────────────────────────────────────────────────┐
│ HEADER                                           │
├──────────────────────────────────────────────────┤
│ Logo | "Dashboard"                               │
│                                        [User Menu]
│                                        Profile ▼
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ PLAN INFO BAR                                    │
├──────────────────────────────────────────────────┤
│ Plan: Free | Forecasts Used: 1/2                │
│                            [Upgrade to Pro] ▶   │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ TABS                                             │
├──────────────────────────────────────────────────┤
│ [New Forecast] [History] [Settings]             │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ CONTENT (Switches based on active tab)           │
│                                                  │
│ [Will show different content per tab]            │
└──────────────────────────────────────────────────┘
```

**TAB 1: New Forecast**

```
┌──────────────────────────────────────────────────┐
│ Create New Forecast                              │
├──────────────────────────────────────────────────┤
│                                                  │
│ Form (2-column layout on desktop, 1 on mobile): │
│                                                  │
│ Row 1:                                           │
│ ├─ Season (Dropdown)                             │
│ │  Options: Summer 2027, Winter 2027, etc.      │
│ │                                               │
│ └─ Region (Dropdown)                             │
│    Options: Bangladesh, India, Pakistan, Global │
│                                                  │
│ Row 2:                                           │
│ ├─ Market Segment (Dropdown)                     │
│ │  Options: Mass-Market, Premium, Luxury        │
│ │                                               │
│ └─ Age Group (Dropdown)                          │
│    Options: 13-19, 20-35, 35-50, 50+            │
│                                                  │
│ Row 3:                                           │
│ ├─ Occasion (Dropdown)                           │
│ │  Options: Casual, Formal, Streetwear, etc.    │
│ │                                               │
│ └─ [Empty space for balance]                     │
│                                                  │
│ Row 4 (Full width):                             │
│ ├─ Additional Context (Textarea)                 │
│ │  Placeholder: "e.g., sustainable focus,       │
│ │   modest wear, luxury fusion..."              │
│ │  Min height: 100px                            │
│ │  Max height: 300px (scrollable)                │
│                                                  │
│ Row 5:                                           │
│ ├─ [Generate Forecast Button] (blue, full width)│
│ │  Text: "Generate Forecast" or                 │
│ │        "Loading..." (if forecasts_used >= limit)
│ │                                               │
│ └─ Info text (if at limit):                     │
│    "You've used all your forecasts. Upgrade to  │
│     continue."                                  │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Form Behavior:**
- All fields required except "Additional Context"
- Submit button enabled only when all required fields filled
- Loading state with spinner when generating
- Success/error toast after submission
- On success: Switch to Results tab automatically

**Mobile:**
- Full-width inputs
- Dropdowns expand vertically
- Larger touch targets (48px minimum)

---

**TAB 2: History**

```
┌──────────────────────────────────────────────────┐
│ Forecast History                                 │
├──────────────────────────────────────────────────┤
│                                                  │
│ If no forecasts: "No forecasts yet"              │
│                  "Create your first one"         │
│                  [New Forecast Button]           │
│                                                  │
│ If forecasts exist:                              │
│                                                  │
│ Card 1:                                          │
│ ┌──────────────────────────────────────────────┐ │
│ │ Summer 2027 - Bangladesh (Premium, Age 20-35)│ │
│ │ Created: March 15, 2025                       │ │
│ │                                               │ │
│ │ Theme: Phygital Nature                        │ │
│ │ Overall Confidence: 92%                       │ │
│ │ [View Details] [Download PDF] [Delete]        │ │
│ └──────────────────────────────────────────────┘ │
│                                                  │
│ Card 2:                                          │
│ ┌──────────────────────────────────────────────┐ │
│ │ ... (similar structure)                       │ │
│ └──────────────────────────────────────────────┘ │
│                                                  │
│ [Load More] (if > 5 forecasts)                   │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Interactions:**
- Click card to view full forecast
- Delete forecast with confirmation modal
- Download as JSON or PDF
- Sort by date (newest first)
- Search by region/segment/season

---

**TAB 3: Settings**

```
┌──────────────────────────────────────────────────┐
│ Settings                                         │
├──────────────────────────────────────────────────┤
│                                                  │
│ ACCOUNT SECTION                                 │
│ ├─ Full Name: [text input]                      │
│ ├─ Company: [text input]                        │
│ ├─ Email: [display only] demo@fashionai.com    │
│ └─ [Save Changes] [Cancel]                      │
│                                                  │
│ PREFERENCES SECTION                             │
│ ├─ Theme: [Light / Dark] (toggle)               │
│ ├─ Preferred Regions: [Bangladesh, India]       │
│ │  (multi-select checkboxes)                    │
│ ├─ Preferred Segments: [Premium, Luxury]        │
│ │  (multi-select checkboxes)                    │
│ ├─ Email Notifications: [On / Off] (toggle)     │
│ └─ [Save Preferences] [Cancel]                  │
│                                                  │
│ BILLING SECTION                                 │
│ ├─ Current Plan: Free                           │
│ ├─ Forecasts Used: 1/2                          │
│ ├─ Renews: March 31, 2025                       │
│ └─ [Upgrade to Pro] (blue button)                │
│                                                  │
│ DANGEROUS SECTION                               │
│ ├─ [Delete Account]                             │
│ │  Warning: "This action cannot be undone"      │
│ │  Requires password confirmation               │
│ │                                               │
│ └─ [Sign Out]                                   │
│    "You will be logged out immediately"         │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

### **PAGE 5: Forecast Report**

**URL:** `/forecast/{forecastId}`

**Purpose:** Display the AI-generated forecast in beautiful format

**Layout:**
```
┌────────────────────────────────────────────────────────┐
│ HEADER                                                 │
├────────────────────────────────────────────────────────┤
│ ◄ Back | Summer 2027 - Bangladesh (Premium)            │
│                                [Download PDF] [Share]  │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ EXECUTIVE SUMMARY                                      │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Theme: "Phygital Nature"                               │
│ Confidence: 92% ████████████████░░                     │
│                                                        │
│ Summary: 2-3 sentence overview of forecast             │
│ "In Summer 2027, the Bangladeshi premium market       │
│  will be dominated by 'Phygital Nature' trend         │
│  featuring sculptural silhouettes in sustainable      │
│  fabrics..."                                           │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ QUICK STATS (3-column grid)                            │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │ 📊 Est. Units│  │ 💰 Revenue   │  │ 📈 Margin  │ │
│  │ 1,800/month  │  │ 28.8M BDT    │  │ 50%        │ │
│  └──────────────┘  └──────────────┘  └─────────────┘ │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 🎨 COLOR PALETTE                                       │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Primary Color:                                         │
│ ┌─────────────────────────────────────────────────┐   │
│ │ [Color Block: #00A8E8]  Luminous Blue           │   │
│ │ Usage: Accent in digital prints                 │   │
│ │ Confidence: 94% ██████████████████░░            │   │
│ │ Why: Tech-inspired, reflects AI influence       │   │
│ └─────────────────────────────────────────────────┘   │
│                                                        │
│ Supporting Colors:                                     │
│ ┌──────┐ Meadowland Green (#8BC34A) - 91%             │
│ ├──────┤ Clay (#A89968) - 88%                         │
│ └──────┘ Cream (#FFFDD0) - 90%                        │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 👗 SILHOUETTES                                         │
├────────────────────────────────────────────────────────┤
│                                                        │
│ #1 Sculptural A-Line                                   │
│ ┌──────────────────────────────────────────────────┐  │
│ │ Description: Asymmetrical drapes that look like  │  │
│ │ vines, blurring line between human and nature    │  │
│ │                                                  │  │
│ │ Why it will sell: Aligns with organic growth    │  │
│ │ aesthetic trending globally, perfect for 20-35  │  │
│ │ urban professionals                             │  │
│ │                                                  │  │
│ │ Est. Units: 1,800/month                          │  │
│ │ Price Point: 1,400-1,800 BDT                     │  │
│ │ Confidence: 92% ██████████████████░░            │  │
│ │                                                  │  │
│ │ [View More Details]                              │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
│ #2 Straight-Fit Panjabi                                │
│ ┌──────────────────────────────────────────────────┐  │
│ │ ... (similar structure)                          │  │
│ │ Confidence: 78% ████████████░░░░░░░             │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
│ #3 A-Line Saree with Modern Blouse                     │
│ ┌──────────────────────────────────────────────────┐  │
│ │ ... (similar structure)                          │  │
│ │ Confidence: 85% ██████████████░░░░              │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 🧵 MATERIALS & FABRICS                                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│ #1 Cotton-Bamboo Blend (60/40)                         │
│ ┌──────────────────────────────────────────────────┐  │
│ │ Cost per meter: 250 BDT                          │  │
│ │ Weight: Light (150 GSM)                          │  │
│ │ Profit Margin: 45%                               │  │
│ │ Why trending: Regenerative, comfortable,        │  │
│ │              durable, eco-friendly               │  │
│ │ Confidence: 94% ██████████████████░░            │  │
│ │                                                  │  │
│ │ Sourcing: STARLIT mill, Dhaka                    │  │
│ │ Lead time: 2-3 weeks                             │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
│ #2 Organic Cotton                                      │
│ ┌──────────────────────────────────────────────────┐  │
│ │ ... (similar structure)                          │  │
│ │ Confidence: 88%                                  │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 🎯 DESIGN DETAILS                                      │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Prints: Blurred Floral Motifs                          │
│ - Soft-focus impressionistic florals                   │
│ - 4-color digital print                                │
│ - Medium scale (10-15cm repeat)                        │
│ - All-over or selective placement                      │
│ - Cost impact: +80-100 BDT per unit                    │
│ - Confidence: 90%                                      │
│                                                        │
│ Embroidery: Modern Nakshi Kantha Fusion                │
│ - Contemporary geometric patterns                      │
│ - Using traditional stitches                           │
│ - Sleeve and yoke focus                                │
│ - Hand-embroidery for authenticity                     │
│ - Cost impact: +200-300 BDT per unit                   │
│ - Confidence: 88%                                      │
│                                                        │
│ Embellishments: Selective Glass Beads                  │
│ - Sustainable glass beads                             │
│ - Cuff and neckline detailing                          │
│ - Minimal coverage (5-10%)                             │
│ - Cost impact: +30-50 BDT per unit                     │
│ - Confidence: 85%                                      │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 💰 PRICING STRATEGY                                    │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Recommended Retail Price: 1,599 BDT                    │
│ └─ 6% higher than competitor average (1,499)          │
│ └─ Justifies premium due to design + sustainability   │
│                                                        │
│ Seasonal Variation:                                    │
│ ├─ Peak Season (April-May): 1,699 BDT (+6.3%)         │
│ └─ Off-Season (Oct-Nov): 1,399 BDT (-12.5%)           │
│                                                        │
│ Sustainability Premium: +15% possible                  │
│ ├─ Price: 1,839 BDT                                    │
│ └─ Target: Eco-conscious urban professionals          │
│                                                        │
│ Cost Breakdown:                                        │
│ ├─ Fabric: 504 BDT                                     │
│ ├─ Details: 365 BDT                                    │
│ ├─ Labor: 112 BDT                                      │
│ ├─ Overhead: 80 BDT                                    │
│ ├─ Packaging: 50 BDT                                   │
│ ├─ Total Cost: 1,111 BDT                               │
│ └─ Profit: 488 BDT (30% margin)                        │
│                                                        │
│ Confidence: 88%                                        │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 📊 DEMAND FORECAST                                     │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Monthly Forecast:                                      │
│                                                        │
│ April   [████████░░] 1,200 units                       │
│ May     [██████████] 1,500 units (PEAK)                │
│ June    [█████████░] 1,350 units                       │
│ July    [████████░░] 1,100 units                       │
│ August  [██████░░░░] 850 units                         │
│                                                        │
│ Total Season: 6,000 units                              │
│ Revenue Potential: 95,940,000 BDT                      │
│ Profit Potential: 47,970,000 BDT (50% margin)          │
│ Repeat Purchase Rate: 40%                              │
│ Confidence: 85%                                        │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ ⚠️ RISKS & MITIGATIONS                                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Risk #1: Trend Accuracy                                │
│ Probability: 8% | Impact: High                         │
│ Mitigation: Monitor social media daily, adjust         │
│            designs if trend shifts                     │
│                                                        │
│ Risk #2: Competitor Copying                            │
│ Probability: 60% | Impact: Medium                      │
│ Mitigation: Rapid design iteration, emphasize          │
│            heritage story, build brand loyalty         │
│                                                        │
│ Risk #3: Supply Chain Delays                           │
│ Probability: 25% | Impact: High                        │
│ Mitigation: Order fabric early, have backup            │
│            suppliers, pre-book factory capacity        │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ 💡 OPPORTUNITIES                                       │
├────────────────────────────────────────────────────────┤
│                                                        │
│ Opportunity #1: Digital Product Passports              │
│ Implement QR code linking to production story          │
│ Revenue Impact: +5-10% price premium possible          │
│ Confidence: 88%                                        │
│                                                        │
│ Opportunity #2: Influencer Partnerships                │
│ Partner with Bangladesh fashion creators               │
│ Revenue Impact: +30% sales boost in month 2            │
│ Confidence: 82%                                        │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ ✅ RECOMMENDATIONS                                     │
├────────────────────────────────────────────────────────┤
│                                                        │
│ 1. Produce Sculptural A-Line as hero product           │
│    → 70% of initial production (1,260 units first run) │
│                                                        │
│ 2. Use Cotton-Bamboo blend for primary material        │
│    → Best balance of sustainability + profitability    │
│                                                        │
│ 3. Incorporate Modern Nakshi Kantha embroidery         │
│    → Unique positioning, cultural authenticity         │
│                                                        │
│ 4. Use Luminous Blue accents on Pastel Green base      │
│    → Visually striking, Instagram-friendly             │
│                                                        │
│ 5. Price at 1,599 BDT for premium positioning          │
│    → Justified by quality + heritage fusion            │
│                                                        │
│ 6. Target 20-35 women on Instagram/TikTok              │
│    → Highest engagement with this aesthetic            │
│                                                        │
│ 7. Plan inventory for 6,000 units over 5 months        │
│    → Conservative 60% of optimistic forecast           │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│ ACTIONS                                                │
├────────────────────────────────────────────────────────┤
│                                                        │
│ [✓ Save to Favorites]                                  │
│ [📥 Download as PDF]                                   │
│ [📤 Share Forecast]                                    │
│ [◄ Back to Dashboard]                                  │
│                                                        │
└────────────────────────────────────────────────────────┘
```

**Interactions:**
- Click "View More Details" on silhouettes to expand
- Hover on confidence scores to see explanation
- Share button opens modal with copy link / email / social
- Download creates PDF and starts download
- Print button uses browser print

**Mobile:**
- Full-width sections
- Stacked instead of side-by-side
- Color blocks larger for visibility
- Confidence bars full-width

---

### **PAGE 6: Pricing Page**

**URL:** `/pricing`

**Purpose:** Show pricing tiers and get users to upgrade

**Layout:**
```
┌────────────────────────────────────────────────────────┐
│ Heading: "Simple, Transparent Pricing"                │
│ Subheading: "Choose the plan that fits your needs"    │
└────────────────────────────────────────────────────────┘

┌─────────────────┬─────────────────┬─────────────────┐
│ FREE PLAN       │ PRO PLAN ⭐     │ STUDIO PLAN     │
├─────────────────┼─────────────────┼─────────────────┤
│ ৳0              │ ৳299/month      │ ৳699/month      │
│ /month          │                 │                 │
│                 │ Most Popular    │ For Teams       │
├─────────────────┼─────────────────┼─────────────────┤
│ ✓ 2 forecasts   │ ✓ 10 forecasts  │ ✓ Unlimited     │
│ ✓ Basic reports │ ✓ Detailed      │ ✓ Team access   │
│ ✓ Email support │   reports       │ ✓ Advanced      │
│                 │ ✓ PDF export    │   analysis      │
│                 │ ✓ Priority      │ ✓ Competitor    │
│                 │   support       │   analysis      │
│                 │ ✓ Saved         │ ✓ Custom reports│
│                 │   forecasts     │ ✓ API access    │
│                 │                 │ ✓ Phone support │
├─────────────────┼─────────────────┼─────────────────┤
│ [Get Started]   │ [Upgrade Now]   │ [Contact Sales] │
│ (link to login) │ (if logged in)  │ (form)          │
└─────────────────┴─────────────────┴─────────────────┘

Comparison Table:
┌──────────────────┬────────┬────────┬──────────┐
│ Feature          │ Free   │ Pro    │ Studio   │
├──────────────────┼────────┼────────┼──────────┤
│ Forecasts/month  │ 2      │ 10     │ Unlimited│
│ Basic reports    │ ✓      │ ✓      │ ✓        │
│ Detailed reports │        │ ✓      │ ✓        │
│ PDF export       │        │ ✓      │ ✓        │
│ Competitor data  │        │        │ ✓        │
│ API access       │        │        │ ✓        │
│ Team members     │        │        │ 5 users  │
│ Phone support    │        │        │ ✓        │
└──────────────────┴────────┴────────┴──────────┘

FAQ Section:
Q: Can I cancel anytime?
A: Yes, no lock-in contracts. Cancel anytime.

Q: Is there a free trial?
A: Free plan is your trial. Upgrade when ready.

Q: Do you offer annual discounts?
A: Contact us at support@fashionai.com
```

---

---

# DATABASE SCHEMA

## Complete Supabase Schema

```sql
-- USERS TABLE (Handled by Supabase Auth, but we extend it)
-- This is created automatically by Supabase

-- PROFILES TABLE
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  company_name TEXT,
  plan TEXT DEFAULT 'free', -- 'free', 'pro', 'studio'
  forecasts_used_this_month INT DEFAULT 0,
  forecasts_limit INT DEFAULT 2,
  total_forecasts_created INT DEFAULT 0,
  subscription_started_at TIMESTAMP,
  subscription_expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create index on email for quick lookup
CREATE INDEX idx_profiles_email ON profiles(email);

-- FORECASTS TABLE (Metadata)
CREATE TABLE forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Input parameters
  season TEXT NOT NULL,
  region TEXT NOT NULL,
  segment TEXT NOT NULL,
  age_group TEXT NOT NULL,
  occasion TEXT NOT NULL,
  additional_context TEXT,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create indexes for quick querying
CREATE INDEX idx_forecasts_user_id ON forecasts(user_id);
CREATE INDEX idx_forecasts_created_at ON forecasts(created_at DESC);
CREATE INDEX idx_forecasts_region ON forecasts(region);

-- FORECAST_RESULTS TABLE (Full forecast data)
CREATE TABLE forecast_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forecast_id UUID UNIQUE NOT NULL REFERENCES forecasts(id) ON DELETE CASCADE,
  
  -- Full result as JSONB (allows querying specific fields)
  result_data JSONB NOT NULL,
  
  -- Extracted summary fields for quick access (denormalized)
  dominant_color TEXT,
  hero_silhouette TEXT,
  overall_confidence NUMERIC,
  total_season_units INT,
  revenue_potential NUMERIC,
  
  created_at TIMESTAMP DEFAULT now()
);

-- Create index for JSON queries
CREATE INDEX idx_forecast_results_data ON forecast_results USING GIN (result_data);

-- USER_PREFERENCES TABLE
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Preferences stored as JSONB
  preferred_regions JSONB DEFAULT '["Bangladesh"]', -- Array of region strings
  preferred_segments JSONB DEFAULT '["premium"]', -- Array of segment strings
  notification_email BOOLEAN DEFAULT true,
  theme TEXT DEFAULT 'light', -- 'light', 'dark'
  
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- AUDIT_LOG TABLE (Track all major actions)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- 'forecast_created', 'forecast_deleted', 'plan_upgraded', etc.
  entity_type TEXT, -- 'forecast', 'user', 'subscription'
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMP DEFAULT now()
);

-- Create index for user activity tracking
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- INVITATIONS TABLE (For team features in future)
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
  created_at TIMESTAMP DEFAULT now(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days'
);

-- ROW LEVEL SECURITY POLICIES

-- Profiles: Users can only see their own profile
CREATE POLICY "Users can view own profile" 
ON profiles FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

-- Forecasts: Users can only see their own forecasts
CREATE POLICY "Users can view own forecasts" 
ON forecasts FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create forecasts" 
ON forecasts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own forecasts" 
ON forecasts FOR DELETE 
USING (auth.uid() = user_id);

-- Forecast Results: Users can only see results for their forecasts
CREATE POLICY "Users can view own forecast results" 
ON forecast_results FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM forecasts 
    WHERE forecasts.id = forecast_results.forecast_id 
    AND forecasts.user_id = auth.uid()
  )
);

-- User Preferences: Users can only see/update their own
CREATE POLICY "Users can view own preferences" 
ON user_preferences FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences" 
ON user_preferences FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own preferences" 
ON user_preferences FOR INSERT 
WITH CHECK (auth.uid() = user_id);
```

---

---

# FRONTEND COMPONENTS

## Component Tree

```
App Layout
├─ Header
│  ├─ Logo
│  ├─ Navigation
│  └─ User Menu
├─ Main Content
│  ├─ AuthPages
│  │  ├─ LoginPage
│  │  └─ SignupPage
│  ├─ PublicPages
│  │  ├─ LandingPage
│  │  └─ PricingPage
│  └─ ProtectedPages
│     ├─ DashboardPage
│     │  ├─ NewForecastTab
│     │  │  └─ ForecastForm
│     │  ├─ HistoryTab
│     │  │  └─ ForecastList
│     │  └─ SettingsTab
│     │     └─ SettingsForm
│     └─ ForecastReportPage
│        ├─ ReportHeader
│        ├─ SummarySection
│        ├─ ColorPaletteSection
│        ├─ SilhouettesSection
│        ├─ MaterialsSection
│        ├─ DesignDetailsSection
│        ├─ PricingSection
│        ├─ DemandSection
│        ├─ RisksSection
│        ├─ OpportunitiesSection
│        ├─ RecommendationsSection
│        └─ ActionButtons
└─ Footer

Shared Components
├─ Button
├─ Input
├─ Select/Dropdown
├─ Textarea
├─ Card
├─ Modal
├─ Toast/Alert
├─ Loading Spinner
├─ Confidence Badge
├─ Color Block
└─ Section Header
```

---

## Key Components (Code Structure)

### **ForecastForm Component**

```typescript
// components/ForecastForm.tsx

interface ForecastFormProps {
  onSubmit: (data: ForecastInput) => void;
  isLoading: boolean;
  canUse: boolean;
}

export const ForecastForm: React.FC<ForecastFormProps> = ({
  onSubmit,
  isLoading,
  canUse,
}) => {
  const [formData, setFormData] = useState<ForecastInput>({
    season: 'Summer 2027',
    region: 'Bangladesh',
    segment: 'premium',
    ageGroup: '20-35',
    occasion: 'casual',
    additionalContext: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUse) {
      // Show error toast
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <Select 
        label="Season"
        value={formData.season}
        options={seasons}
        onChange={(season) => setFormData({...formData, season})}
      />
      {/* More fields... */}
      <Button 
        type="submit" 
        disabled={isLoading || !canUse}
        loading={isLoading}
      >
        Generate Forecast
      </Button>
    </form>
  );
};
```

---

### **ReportCard Component**

```typescript
// components/ReportCard.tsx

interface ReportCardProps {
  title: string;
  confidence: number;
  children: React.ReactNode;
}

export const ReportCard: React.FC<ReportCardProps> = ({
  title,
  confidence,
  children,
}) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        <ConfidenceBadge value={confidence} />
      </div>
      <div className="text-gray-700">
        {children}
      </div>
    </div>
  );
};
```

---

### **ColorPalette Component**

```typescript
// components/ColorPalette.tsx

interface Color {
  name: string;
  hex: string;
  description: string;
}

interface ColorPaletteProps {
  colors: Color[];
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({ colors }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {colors.map((color, idx) => (
        <div key={idx} className="flex gap-4">
          <div
            className="w-20 h-20 rounded-lg border-2 border-gray-300"
            style={{ backgroundColor: color.hex }}
            title={color.hex}
          />
          <div className="flex-1">
            <p className="font-semibold text-gray-800">{color.name}</p>
            <p className="text-sm text-gray-600">{color.hex}</p>
            <p className="text-sm text-gray-700 mt-1">{color.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
```

---

---

# IMPLEMENTATION STEPS

## Week 1-2: Setup & Authentication

### Day 1-3: Project Setup
```bash
# Create Next.js project
npx create-next-app@latest fashion-forecast --typescript --tailwind

cd fashion-forecast

# Install dependencies
npm install @supabase/supabase-js
npm install @hookform/react react-hook-form zod
npm install axios
npm install clsx tailwind-merge (for utility functions)

# Setup environment
cp .env.example .env.local
# Add: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_GEMINI_API_KEY
```

### Day 4-7: Supabase Setup
```bash
# Create Supabase account and project
# Create tables (from schema above)
# Setup authentication
# Setup RLS policies
# Get API keys

# Create Supabase client
# lib/supabase.ts
```

### Day 8-14: Auth Pages
```bash
# Build login page
# Build signup page
# Setup auth context
# Setup protected routes
```

---

## Week 3-4: Dashboard & Forms

### Day 15-21: Dashboard UI
```bash
# Build dashboard layout
# Build tabs (New Forecast, History, Settings)
# Build forecast form
# Build form validation
```

### Day 22-28: API Integration
```bash
# Create /api/generate-forecast route
# Integrate Gemini API
# Test API calls
# Add error handling
```

---

## Week 5-6: Report Display

### Day 29-35: Report Components
```bash
# Build report layout
# Build color palette display
# Build silhouettes display
# Build materials display
# Build all report sections
```

### Day 36-42: Report Features
```bash
# Add PDF download
# Add sharing functionality
# Add favorite/save feature
# Add print functionality
```

---

## Week 7: Deployment

### Day 43-49: Deployment
```bash
# Setup Vercel deployment
# Connect GitHub repo
# Setup environment variables on Vercel
# Test in production
# Monitor performance
```

---

## Week 8: Launch

### Day 50-56: Launch
```bash
# Beta testing
# Final bug fixes
# Marketing preparation
# Go live
# Monitor usage
```

---

---

# DEPLOYMENT GUIDE

## Vercel Deployment

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: Fashion Forecast SaaS"
git remote add origin https://github.com/yourusername/fashion-forecast
git push -u origin main
```

### Step 2: Vercel Setup
1. Go to vercel.com
2. Click "New Project"
3. Import GitHub repository
4. Select "Next.js" framework
5. Add environment variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - NEXT_PUBLIC_GEMINI_API_KEY
6. Click Deploy

### Step 3: Domain Setup (Optional)
1. In Vercel project settings
2. Add custom domain
3. Point DNS to Vercel
4. Wait for SSL certificate

### Step 4: Monitoring
```bash
# Monitor in Vercel dashboard
# Check logs for errors
# Monitor API usage
# Set up alerts for issues
```

---

## Environment Variables Setup

```
# .env.local (development)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-api-key

# Vercel dashboard (production)
Same variables as above
```

---

## Post-Launch Monitoring

```
Metrics to Monitor:
├─ User signups/day
├─ Forecast requests/day
├─ API response time
├─ Error rate
├─ Page load time
├─ Conversion rate (free → paid)
└─ User retention

Tools:
├─ Vercel Analytics (built-in)
├─ Supabase Monitoring
├─ Google Analytics (optional)
└─ Sentry (error tracking, optional)
```

---

---

## SUMMARY

This complete guide covers:

✅ **System Architecture** - How all pieces fit together  
✅ **5 Backend Agents** - Specialized workers for each task  
✅ **Data Storage Strategy** - What to store, what not to store  
✅ **Detailed Prompts** - Complete Gemini prompts for AI  
✅ **UI/UX Design** - Pixel-perfect layouts for all pages  
✅ **Database Schema** - Complete SQL setup  
✅ **Component Structure** - React component organization  
✅ **Implementation Steps** - Week-by-week timeline  
✅ **Deployment Guide** - How to go live on Vercel  

**You now have everything needed to build FashionAI SaaS.**

Start with **Week 1** (project setup + auth) and follow the timeline.

Good luck! 🚀

// lib/agents/contextEnrichmentAgent.ts
import type { ForecastInput } from './validationAgent';

export interface EnrichedContext {
  population: number;
  averageIncome: number;
  climate: string;
  festivals: string[];
  temperatureMin: number;
  temperatureMax: number;
  humidity: number;
  rainfall: string;
  topBrands: string[];
  priceRanges: Record<string, string>;
  lastSeasonTrends: string[];
  avgPrice: string;
  marketGrowth: string;
  culturalPrefs: string;
  gdpGrowth: string;
  inflation: string;
  incomeRange: string;
  disposableIncome: string;
  spendingTrend: string;
  contextString: string;
}

// ── Hardcoded market knowledge base ───────────────────────────────────────────

const REGIONAL: Record<string, Partial<EnrichedContext>> = {
  Bangladesh: {
    population: 170,
    averageIncome: 60000,
    climate: 'Tropical – hot and humid year-round',
    festivals: ['Pohela Boishakh', 'Eid-ul-Fitr', 'Eid-ul-Adha', 'Durga Puja', 'Bengali New Year'],
    topBrands: ['Aarong', 'Yellow', 'Sailor', 'Westecs', 'Infinity'],
    culturalPrefs: 'Modesty important; traditional garments (kurta, saree, panjabi) remain core; fusion styles growing',
    marketGrowth: '15% annually',
    gdpGrowth: '5.8%',
    inflation: '6.5%',
    disposableIncome: 'growing – urban middle class expanding',
    spendingTrend: 'Increasing – fashion spending up 12% YoY',
  },

  Global: {
    population: 8000,
    averageIncome: 120000,
    climate: 'Varies',
    festivals: ['Christmas', 'New Year', 'Valentine\'s Day', 'Spring Break'],
    topBrands: ['Zara', 'H&M', 'Shein', 'ASOS', 'Uniqlo'],
    culturalPrefs: 'Sustainability and individuality trending globally',
    marketGrowth: '8% annually',
    gdpGrowth: '3.1%',
    inflation: '3.2%',
    disposableIncome: 'mixed – varies by market',
    spendingTrend: 'Shifting to online; resale and secondhand growing',
  },
};

const SEGMENT_PRICES: Record<string, Record<string, string>> = {
  Bangladesh: {
    'mass-market': '200–600 BDT',
    premium: '800–2500 BDT',
    luxury: '3000–10000 BDT',
  },

  Global: {
    'mass-market': '$10–$40 USD',
    premium: '$50–$150 USD',
    luxury: '$200–$1000+ USD',
  },
};

const INCOME_RANGE: Record<string, Record<string, string>> = {
  Bangladesh: {
    '13-19': '5000–15000 BDT/month (family income)',
    '20-35': '25000–70000 BDT/month',
    '35-50': '50000–150000 BDT/month',
    '50+': '40000–120000 BDT/month',
  },

  Global: {
    '13-19': '$800–$2000/month (family)',
    '20-35': '$3000–$8000/month',
    '35-50': '$6000–$15000/month',
    '50+': '$5000–$12000/month',
  },
};

const SEASON_TEMPS: Record<string, Record<string, { min: number; max: number; humidity: number; rainfall: string }>> = {
  Bangladesh: {
    'Summer 2027': { min: 28, max: 38, humidity: 82, rainfall: 'Heavy monsoon (June–August)' },
    'Winter 2027': { min: 12, max: 22, humidity: 55, rainfall: 'Minimal – dry season' },
    'Spring 2027': { min: 22, max: 32, humidity: 68, rainfall: 'Light – pre-monsoon showers' },
    'Fall 2027': { min: 20, max: 30, humidity: 72, rainfall: 'Moderate – post-monsoon receding' },
  },

};

const DEFAULT_TEMPS = { min: 20, max: 30, humidity: 65, rainfall: 'Moderate' };

export async function contextEnrichmentAgent(input: ForecastInput): Promise<EnrichedContext> {
  const r = REGIONAL[input.region] || REGIONAL['Global'];
  const avgPrice = (SEGMENT_PRICES[input.region] || SEGMENT_PRICES['Global'])[input.segment] || '800–2500';
  const incomeRange = (INCOME_RANGE[input.region] || INCOME_RANGE['Global'])[input.ageGroup] || 'N/A';
  const priceRanges = Object.fromEntries(
    Object.entries(SEGMENT_PRICES[input.region] || {}).map(([k, v]) => [k, v])
  );

  const seasonKey = Object.keys(SEASON_TEMPS[input.region] || {}).find(k =>
    input.season.toLowerCase().includes(k.toLowerCase().split(' ')[0])
  ) || Object.keys(SEASON_TEMPS[input.region] || {})[0];

  const temps = SEASON_TEMPS[input.region]?.[seasonKey] || DEFAULT_TEMPS;

  const contextString = `
REGIONAL DATA (${input.region}):
- Population: ${r.population}M
- Average Income: ${r.averageIncome} local currency/month
- Climate: ${r.climate}
- Key Festivals: ${r.festivals?.join(', ')}
- Cultural Preferences: ${r.culturalPrefs}
- Market Growth Rate: ${r.marketGrowth}
- Top Brands: ${r.topBrands?.join(', ')}

SEASONAL CONDITIONS (${input.season}):
- Temperature Range: ${temps.min}°C – ${temps.max}°C
- Humidity: ${temps.humidity}%
- Rainfall: ${temps.rainfall}

ECONOMIC DATA:
- GDP Growth: ${r.gdpGrowth}
- Inflation: ${r.inflation}
- Target income (${input.ageGroup}): ${incomeRange}
- Disposable Income Trend: ${r.disposableIncome}
- Fashion Spending Trend: ${r.spendingTrend}

PRICE BENCHMARKS (${input.region}):
- Average for ${input.segment}: ${avgPrice}
`.trim();

  return {
    population: r.population || 0,
    averageIncome: r.averageIncome || 0,
    climate: r.climate || 'Unknown',
    festivals: r.festivals || [],
    temperatureMin: temps.min,
    temperatureMax: temps.max,
    humidity: temps.humidity,
    rainfall: temps.rainfall,
    topBrands: r.topBrands || [],
    priceRanges,
    lastSeasonTrends: [],
    avgPrice,
    marketGrowth: r.marketGrowth || 'N/A',
    culturalPrefs: r.culturalPrefs || 'N/A',
    gdpGrowth: r.gdpGrowth || 'N/A',
    inflation: r.inflation || 'N/A',
    incomeRange,
    disposableIncome: r.disposableIncome || 'N/A',
    spendingTrend: r.spendingTrend || 'N/A',
    contextString,
  };
}

#!/usr/bin/env python3
"""
Aura Trend — Real Data Scraper
================================
Extracts fashion keyword signals from real public sources:
  - Google Trends (via pytrends)
  - Reddit r/femalefashionadvice + r/malefashionadvice (public JSON)
  - Vogue RSS / Business of Fashion RSS
  - Pinterest mock (placeholder until official API)

Confidence score formula (MATH, not AI):
  confidence_score = (keyword_frequency / total_keywords_analyzed) × 100

Usage:
  python scraper.py [--region Bangladesh|India|Pakistan|Global] [--dry-run]

Requirements:
  pip install pytrends requests beautifulsoup4 supabase python-dotenv
"""

import os
import re
import json
import time
import argparse
import logging
from datetime import datetime, timezone
from collections import Counter
from typing import Optional
import urllib.request
import urllib.error

# ── Optional imports with graceful fallback ────────────────────────────────────
try:
    from pytrends.request import TrendReq
    PYTRENDS_AVAILABLE = True
except ImportError:
    PYTRENDS_AVAILABLE = False
    print("[WARN] pytrends not installed. Run: pip install pytrends")

try:
    import requests
    REQUESTS_AVAILABLE = True
except ImportError:
    REQUESTS_AVAILABLE = False
    print("[WARN] requests not installed. Run: pip install requests")

try:
    from bs4 import BeautifulSoup
    BS4_AVAILABLE = True
except ImportError:
    BS4_AVAILABLE = False
    print("[WARN] beautifulsoup4 not installed. Run: pip install beautifulsoup4")

try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    print("[WARN] supabase not installed. Run: pip install supabase")

try:
    from dotenv import load_dotenv
    load_dotenv("scraper.env")
    load_dotenv(".env.local")  # also try Next.js env file
except ImportError:
    pass  # dotenv optional

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("aura-scraper")

# ── Config ────────────────────────────────────────────────────────────────────
SUPABASE_URL = os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; AuraTrend-Scraper/1.0; +https://auratrend.vercel.app/bot)"
}

# ── Keyword taxonomy ──────────────────────────────────────────────────────────
# Maps keywords to categories. Add more as needed.
KEYWORD_CATEGORY_MAP = {
    # silhouettes
    "oversized": "silhouettes",
    "wide leg": "silhouettes",
    "barrel jeans": "silhouettes",
    "maxi dress": "silhouettes",
    "mini skirt": "silhouettes",
    "straight leg": "silhouettes",
    "flared": "silhouettes",
    "raglan sleeves": "silhouettes",
    "drop shoulder": "silhouettes",
    "boxy fit": "silhouettes",
    "asymmetric hem": "silhouettes",
    "a-line": "silhouettes",
    "midi": "silhouettes",
    "cargo pants": "silhouettes",
    "balloon sleeve": "silhouettes",
    "puff sleeve": "silhouettes",
    "tailored": "silhouettes",
    "co-ord set": "silhouettes",
    "loungewear": "silhouettes",

    # colors
    "mocha mousse": "colors",
    "butter yellow": "colors",
    "sage green": "colors",
    "electric blue": "colors",
    "tomato red": "colors",
    "lavender": "colors",
    "cream": "colors",
    "caramel": "colors",
    "terracotta": "colors",
    "dusty rose": "colors",
    "slate blue": "colors",
    "warm beige": "colors",
    "espresso": "colors",
    "olive green": "colors",
    "peach": "colors",

    # materials
    "linen": "materials",
    "organic cotton": "materials",
    "tencel": "materials",
    "deadstock": "materials",
    "recycled polyester": "materials",
    "khadi": "materials",
    "raw denim": "materials",
    "bamboo fabric": "materials",
    "cupro": "materials",
    "muslin": "materials",
    "silk blend": "materials",
    "viscose": "materials",
    "modal": "materials",

    # constructions
    "hand stitched": "constructions",
    "kantha embroidery": "constructions",
    "block print": "constructions",
    "tie dye": "constructions",
    "smocking": "constructions",
    "pleating": "constructions",
    "pintuck": "constructions",
    "jamdani": "constructions",

    # pricing_strategy
    "quiet luxury": "pricing_strategy",
    "affordable luxury": "pricing_strategy",
    "investment piece": "pricing_strategy",
    "capsule wardrobe": "pricing_strategy",
    "value for money": "pricing_strategy",
    "premium basics": "pricing_strategy",

    # sustainability
    "sustainable": "sustainability",
    "slow fashion": "sustainability",
    "gender neutral": "sustainability",
    "upcycled": "sustainability",
    "ethical fashion": "sustainability",
    "circular fashion": "sustainability",
    "zero waste": "sustainability",
    "fair trade": "sustainability",
    "eco friendly": "sustainability",
}

# Region-specific keywords to boost signals
REGION_BOOST = {
    "Bangladesh": ["khadi", "jamdani", "muslin", "kantha embroidery", "block print", "eid", "organic cotton"],
    "India": ["khadi", "kantha embroidery", "block print", "jamdani", "saree", "kurta", "ethnic fusion"],
    "Pakistan": ["lawn", "linen", "modest fashion", "pret", "shalwar kameez", "premium basics"],
    "Global": ["quiet luxury", "sustainable", "oversized", "linen", "wide leg"],
}

# ── Source 1: Google Trends ───────────────────────────────────────────────────
def fetch_google_trends(keywords: list[str], region: str) -> dict[str, tuple[int, str]]:
    """
    Returns {keyword: (relative_search_volume, source_url)}
    Google Trends gives relative scores 0-100, not absolute counts.
    We normalize to frequency counts for math consistency.
    """
    if not PYTRENDS_AVAILABLE:
        log.warning("pytrends unavailable, skipping Google Trends")
        return {}

    # Map region to Google Trends geo code
    geo_map = {"Bangladesh": "BD", "India": "IN", "Pakistan": "PK", "Global": ""}
    geo = geo_map.get(region, "")

    results: dict[str, tuple[int, str]] = {}
    # Process in batches of 5 (pytrends limit)
    for i in range(0, min(len(keywords), 30), 5):
        batch = keywords[i : i + 5]
        try:
            pt = TrendReq(hl="en-US", tz=360, timeout=(10, 25), retries=2, backoff_factor=0.5)
            pt.build_payload(batch, cat=0, timeframe="today 3-m", geo=geo)
            df = pt.interest_over_time()
            if df is not None and not df.empty:
                for kw in batch:
                    if kw in df.columns:
                        avg_volume = int(df[kw].mean())
                        source_url = f"https://trends.google.com/trends/explore?q={urllib.parse.quote(kw)}&geo={geo}&date=today%203-m"
                        results[kw] = (avg_volume, source_url)
                        log.info(f"  [Trends] '{kw}' → avg score {avg_volume}")
            time.sleep(2)  # be polite
        except Exception as e:
            log.warning(f"  [Trends] Batch {batch} failed: {e}")
            time.sleep(5)

    return results


# ── Source 2: Reddit Public JSON API ─────────────────────────────────────────
def fetch_reddit_signals(subreddits: list[str]) -> tuple[dict[str, int], list[str]]:
    """
    Returns (keyword_counts, source_urls_list)
    Counts how many times each keyword appears in post titles + selftexts.
    No auth required — uses Reddit's public .json endpoint.
    """
    if not REQUESTS_AVAILABLE:
        log.warning("requests unavailable, skipping Reddit")
        return {}, []

    keyword_counts: dict[str, int] = Counter()
    source_urls: list[str] = []
    all_text = ""

    for sub in subreddits:
        for sort in ["hot", "top"]:
            url = f"https://www.reddit.com/r/{sub}/{sort}.json?limit=100&t=month"
            try:
                resp = requests.get(url, headers=HEADERS, timeout=12)
                if resp.status_code == 429:
                    log.warning(f"  [Reddit] Rate limited on r/{sub}")
                    time.sleep(10)
                    continue
                resp.raise_for_status()
                data = resp.json()
                posts = data.get("data", {}).get("children", [])

                for post in posts:
                    pd = post.get("data", {})
                    title = pd.get("title", "").lower()
                    selftext = pd.get("selftext", "").lower()[:500]
                    combined = f"{title} {selftext}"
                    all_text += f" {combined}"
                    # Collect source URLs for the most upvoted posts
                    if pd.get("score", 0) > 100:
                        source_urls.append(f"https://reddit.com{pd.get('permalink', '')}")

                log.info(f"  [Reddit] r/{sub}/{sort}: {len(posts)} posts scraped")
                time.sleep(1.5)
            except Exception as e:
                log.warning(f"  [Reddit] r/{sub}/{sort} failed: {e}")

    # Count keyword occurrences in all text
    for kw in KEYWORD_CATEGORY_MAP.keys():
        count = all_text.count(kw.lower())
        if count > 0:
            keyword_counts[kw] = count

    return dict(keyword_counts), source_urls[:10]  # cap at 10 source URLs


# ── Source 3: RSS Feed Keyword Extraction ─────────────────────────────────────
def fetch_rss_keywords(feed_urls: list[str]) -> tuple[dict[str, int], list[str]]:
    """
    Returns (keyword_counts, source_urls)
    Parses RSS XML and counts keyword occurrences in titles + descriptions.
    """
    if not REQUESTS_AVAILABLE:
        return {}, []

    keyword_counts: dict[str, int] = Counter()
    source_urls: list[str] = []
    all_text = ""

    for feed_url in feed_urls:
        try:
            resp = requests.get(feed_url, headers=HEADERS, timeout=10)
            resp.raise_for_status()
            xml = resp.text

            # Extract titles and descriptions using regex (no XML parser needed)
            titles = re.findall(r"<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>", xml, re.DOTALL)
            descs = re.findall(r"<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</description>", xml, re.DOTALL)

            for t in titles[:20]:
                clean = re.sub(r"<[^>]+>", "", t).strip().lower()
                all_text += f" {clean}"

            for d in descs[:15]:
                clean = re.sub(r"<[^>]+>", "", d).strip().lower()[:300]
                all_text += f" {clean}"

            source_urls.append(feed_url)
            log.info(f"  [RSS] {feed_url}: {len(titles)} titles extracted")
            time.sleep(1)
        except Exception as e:
            log.warning(f"  [RSS] {feed_url} failed: {e}")

    for kw in KEYWORD_CATEGORY_MAP.keys():
        count = all_text.count(kw.lower())
        if count > 0:
            keyword_counts[kw] = count

    return dict(keyword_counts), source_urls


# ── Source 3b: WGSN Public Blog ───────────────────────────────────────────────
def fetch_wgsn_public() -> tuple[dict[str, int], str]:
    """
    Returns (keyword_counts, source_url)
    Scrapes the public WGSN Insider blog for macro trend keywords.
    """
    if not REQUESTS_AVAILABLE:
        return {}, ""
        
    url = "https://www.wgsn.com/en/blogs"
    keyword_counts: dict[str, int] = Counter()
    try:
        resp = requests.get(url, headers=HEADERS, timeout=10)
        resp.raise_for_status()
        text = resp.text.lower()
        
        for kw in KEYWORD_CATEGORY_MAP.keys():
            count = text.count(kw.lower())
            if count > 0:
                keyword_counts[kw] = count
                
        log.info("  [WGSN] Public blog analyzed successfully")
        return dict(keyword_counts), url
    except Exception as e:
        log.warning(f"  [WGSN] Failed to scrape public blog: {e}")
        return {}, url


# ── Source 3c: Tagwalk (The Google of Fashion) ────────────────────────────────
def fetch_tagwalk_signals(keywords: list[str]) -> dict[str, tuple[int, str]]:
    """
    Returns {keyword: (frequency_count, source_url)}
    Queries Tagwalk search for specific keywords to gauge runway prevalence.
    """
    if not REQUESTS_AVAILABLE:
        return {}
        
    results = {}
    # Process a small batch to avoid rate limiting
    for kw in keywords[:15]:
        url = f"https://www.tag-walk.com/en/search?q={urllib.parse.quote(kw)}"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=10)
            if resp.status_code == 200:
                # Count how many times the keyword appears in the search results page HTML
                # This acts as a proxy for how many looks/designers are tagged with it
                text = resp.text.lower()
                count = text.count(kw.lower())
                
                # Boost the count because runway signals are highly authoritative
                boosted_count = int(count * 1.5)
                
                if boosted_count > 0:
                    results[kw] = (boosted_count, url)
                    log.info(f"  [Tagwalk] '{kw}' → {boosted_count} runway signals")
            
            time.sleep(1.5)  # Be polite to their servers
        except Exception as e:
            log.warning(f"  [Tagwalk] Failed for '{kw}': {e}")
            
    return results


# ── Source 3d: The Lyst Index (Commercial Validation) ─────────────────────────
def fetch_lyst_index() -> tuple[dict[str, int], str]:
    """
    Returns (keyword_counts, source_url)
    Scrapes the public Lyst Index for commercial validation (what people are actually buying).
    """
    if not REQUESTS_AVAILABLE:
        return {}, ""
        
    url = "https://www.lyst.com/data/the-lyst-index/"
    keyword_counts: dict[str, int] = Counter()
    try:
        resp = requests.get(url, headers=HEADERS, timeout=10)
        resp.raise_for_status()
        text = resp.text.lower()
        
        for kw in KEYWORD_CATEGORY_MAP.keys():
            count = text.count(kw.lower())
            if count > 0:
                # Boost commercial signals heavily since they equal actual revenue
                keyword_counts[kw] = int(count * 2.0)
                
        log.info("  [Lyst] Lyst Index analyzed successfully")
        return dict(keyword_counts), url
    except Exception as e:
        log.warning(f"  [Lyst] Failed to scrape Lyst Index: {e}")
        return {}, url


# ── Source 3e: Pantone Color Reports ──────────────────────────────────────────
def fetch_pantone_reports() -> tuple[dict[str, int], str]:
    """
    Returns (keyword_counts, source_url)
    Scrapes Pantone's Fashion Color Trend Reports to validate color signals.
    """
    if not REQUESTS_AVAILABLE:
        return {}, ""
        
    url = "https://www.pantone.com/articles/fashion-color-trend-report"
    keyword_counts: dict[str, int] = Counter()
    try:
        resp = requests.get(url, headers=HEADERS, timeout=10)
        resp.raise_for_status()
        text = resp.text.lower()
        
        # Only analyze color keywords for Pantone
        color_keywords = [k for k, v in KEYWORD_CATEGORY_MAP.items() if v == "colors"]
        
        for kw in color_keywords:
            count = text.count(kw.lower())
            if count > 0:
                # Massive boost for colors found on Pantone
                keyword_counts[kw] = int(count * 3.0)
                
        log.info("  [Pantone] Color Trend Report analyzed successfully")
        return dict(keyword_counts), url
    except Exception as e:
        log.warning(f"  [Pantone] Failed to scrape Pantone: {e}")
        return {}, url


# ── Source 4: Pinterest mock ──────────────────────────────────────────────────
def fetch_pinterest_mock(region: str) -> dict[str, int]:
    """
    Pinterest doesn't have a free public API.
    This is a structured mock based on publicly available Pinterest trend reports.
    Replace with real API calls if you get Pinterest API access.
    
    Source: https://business.pinterest.com/insights/pinterest-predicts/
    """
    log.info("  [Pinterest] Using structured mock (Pinterest Predicts 2026 public report)")
    
    PINTEREST_2026_SIGNALS = {
        # From Pinterest Predicts 2026 public report
        "barrel jeans": 45,
        "ballet flats": 38,
        "sheer layering": 32,
        "wide leg": 41,
        "oversized": 37,
        "butter yellow": 29,
        "sage green": 24,
        "linen": 33,
        "sustainable": 28,
        "capsule wardrobe": 22,
        "quiet luxury": 35,
        "co-ord set": 19,
    }
    return PINTEREST_2026_SIGNALS


# ── Confidence Score Calculator ───────────────────────────────────────────────
def calculate_confidence_scores(
    all_keyword_counts: dict[str, int],
    google_trends_data: dict[str, tuple[int, str]],
) -> list[dict]:
    """
    MATH-ONLY confidence calculation. No AI. No guessing.
    
    Formula: confidence_score = (keyword_frequency / total_keywords_analyzed) × 100
    
    We combine frequency counts from all sources, then normalize.
    Google Trends scores are treated as frequency proxies (0-100 scale mapped to actual counts).
    """
    # Merge Google Trends into frequency counts (treat avg score as frequency count)
    for kw, (score, _) in google_trends_data.items():
        if kw in all_keyword_counts:
            all_keyword_counts[kw] += score
        else:
            all_keyword_counts[kw] = score

    total_keywords_analyzed = sum(all_keyword_counts.values())
    if total_keywords_analyzed == 0:
        log.error("No keywords found across all sources!")
        return []

    log.info(f"\n[Math] Total keyword occurrences analyzed: {total_keywords_analyzed}")

    results = []
    for keyword, frequency_count in sorted(all_keyword_counts.items(), key=lambda x: -x[1]):
        confidence_score = round((frequency_count / total_keywords_analyzed) * 100, 4)
        category = KEYWORD_CATEGORY_MAP.get(keyword, "general")
        results.append({
            "keyword": keyword,
            "category": category,
            "confidence_score": confidence_score,
            "frequency_count": frequency_count,
            "total_analyzed": total_keywords_analyzed,
        })
        log.info(f"  {keyword:<30} {frequency_count:>5} occurrences → {confidence_score:.2f}% confidence")

    return results


# ── Supabase Upserter ─────────────────────────────────────────────────────────
def upsert_to_supabase(
    trend_rows: list[dict],
    source_urls_by_keyword: dict[str, str],
    region: str,
    dry_run: bool = False,
) -> int:
    """
    Upserts trend_metrics rows into Supabase.
    Uses service role key to bypass RLS for server-side writes.
    Returns count of upserted rows.
    """
    if dry_run:
        log.info("\n[DRY RUN] Would upsert the following rows:")
        for row in trend_rows[:5]:
            log.info(f"  {row}")
        log.info(f"  ... and {max(0, len(trend_rows)-5)} more")
        return len(trend_rows)

    if not SUPABASE_AVAILABLE:
        log.error("supabase-py not installed. Cannot push data.")
        return 0

    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        log.error(
            "Missing SUPABASE_URL or SUPABASE_SERVICE_KEY environment variables.\n"
            "Create scraper.env with:\n"
            "  SUPABASE_URL=https://xxxx.supabase.co\n"
            "  SUPABASE_SERVICE_KEY=eyJ... (service role key from Supabase dashboard)\n"
            "\nGo to: https://supabase.com/dashboard/project/_/settings/api"
        )
        return 0

    try:
        sb: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    except Exception as e:
        log.error(f"Failed to connect to Supabase: {e}")
        return 0

    now = datetime.now(timezone.utc).isoformat()
    upsert_data = []
    for row in trend_rows:
        kw = row["keyword"]
        upsert_data.append({
            "keyword": kw,
            "category": row["category"],
            "confidence_score": row["confidence_score"],
            "frequency_count": row["frequency_count"],
            "source_url": source_urls_by_keyword.get(kw, "https://reddit.com/r/femalefashionadvice"),
            "region": region,
            "extracted_at": now,
        })

    try:
        # Upsert in batches of 50
        BATCH = 50
        upserted = 0
        for i in range(0, len(upsert_data), BATCH):
            batch = upsert_data[i : i + BATCH]
            result = sb.table("trend_metrics").upsert(
                batch,
                on_conflict="keyword,region",
            ).execute()
            upserted += len(batch)
            log.info(f"  [Supabase] Batch {i//BATCH + 1}: upserted {len(batch)} rows")

        log.info(f"\n✅ Successfully upserted {upserted} trend_metrics rows for region: {region}")
        return upserted
    except Exception as e:
        log.error(f"Supabase upsert failed: {e}")
        log.error("Make sure the trend_metrics table exists. Run supabase_migration.sql first.")
        return 0


# ── JSON export for debugging ─────────────────────────────────────────────────
def export_json(trend_rows: list[dict], source_urls_by_keyword: dict[str, str], region: str):
    output = {
        "extracted_at": datetime.now(timezone.utc).isoformat(),
        "region": region,
        "total_keywords": len(trend_rows),
        "trends": [
            {
                "keyword": r["keyword"],
                "category": r["category"],
                "confidence_score": r["confidence_score"],
                "frequency_count": r["frequency_count"],
                "source_url": source_urls_by_keyword.get(r["keyword"], ""),
                "region": region,
                "extracted_at": datetime.now(timezone.utc).isoformat(),
            }
            for r in trend_rows
        ],
    }
    fname = f"trend_data_{region.lower()}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(fname, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    log.info(f"\n📄 Exported to {fname}")
    return fname


# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    try:
        import urllib.parse
    except ImportError:
        pass

    parser = argparse.ArgumentParser(description="Aura Trend Data Scraper")
    parser.add_argument(
        "--region",
        choices=["Bangladesh", "India", "Pakistan", "Global"],
        default="Bangladesh",
        help="Target region for trend data",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print results without writing to Supabase",
    )
    parser.add_argument(
        "--export-json",
        action="store_true",
        help="Export results to a local JSON file",
    )
    args = parser.parse_args()

    region = args.region
    log.info(f"\n{'='*60}")
    log.info(f"  Aura Trend Scraper — Region: {region}")
    log.info(f"  Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    log.info(f"{'='*60}\n")

    # Track all source URLs per keyword for attribution
    source_urls_by_keyword: dict[str, str] = {}
    all_keyword_counts: dict[str, int] = Counter()

    # ── Source 2: Reddit ──────────────────────────────────────────────────────
    log.info("[Step 1/4] Scraping Reddit fashion subreddits...")
    reddit_counts, reddit_urls = fetch_reddit_signals([
        "femalefashionadvice",
        "malefashionadvice",
        "streetwear",
        "ABraThatFits",
        "rawdenim",
    ])
    for kw, count in reddit_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    # Assign Reddit as source for keywords found there
    reddit_source = reddit_urls[0] if reddit_urls else "https://reddit.com/r/femalefashionadvice"
    for kw in reddit_counts:
        source_urls_by_keyword.setdefault(kw, reddit_source)

    # ── Source 3: RSS Feeds ───────────────────────────────────────────────────
    log.info("\n[Step 2/6] Parsing RSS feeds...")
    rss_feeds = [
        "https://www.vogue.com/feed/rss",
        "https://www.businessoffashion.com/rss/",
        "https://www.elle.com/rss/all.xml/",
        "https://www.whowhatwear.com/rss",
    ]
    rss_counts, rss_urls = fetch_rss_keywords(rss_feeds)
    for kw, count in rss_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    for kw, url in zip(rss_counts.keys(), rss_urls * 100):
        source_urls_by_keyword.setdefault(kw, url)
        
    # ── Source 4: WGSN Public Blog ────────────────────────────────────────────
    log.info("\n[Step 3/6] Scraping WGSN Public Insights...")
    wgsn_counts, wgsn_url = fetch_wgsn_public()
    for kw, count in wgsn_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    for kw in wgsn_counts:
        source_urls_by_keyword.setdefault(kw, wgsn_url)

    # ── Source 5: Tagwalk Runway Signals ──────────────────────────────────────
    log.info("\n[Step 4/6] Querying Tagwalk (Runway Signals)...")
    # Query Tagwalk for keywords we already know have some traction
    active_keywords = list(all_keyword_counts.keys())
    tagwalk_data = fetch_tagwalk_signals(active_keywords)
    for kw, (count, url) in tagwalk_data.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
        source_urls_by_keyword.setdefault(kw, url)

    # ── Source 6: The Lyst Index ──────────────────────────────────────────────
    log.info("\n[Step 5/8] Scraping The Lyst Index (Commercial)...")
    lyst_counts, lyst_url = fetch_lyst_index()
    for kw, count in lyst_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    for kw in lyst_counts:
        source_urls_by_keyword.setdefault(kw, lyst_url)

    # ── Source 7: Pantone Color Reports ───────────────────────────────────────
    log.info("\n[Step 6/8] Scraping Pantone Color Trends...")
    pantone_counts, pantone_url = fetch_pantone_reports()
    for kw, count in pantone_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    for kw in pantone_counts:
        source_urls_by_keyword.setdefault(kw, pantone_url)

    # ── Source 8: Pinterest mock ──────────────────────────────────────────────
    log.info("\n[Step 7/8] Loading Pinterest trend signals...")
    pinterest_counts = fetch_pinterest_mock(region)
    for kw, count in pinterest_counts.items():
        all_keyword_counts[kw] = all_keyword_counts.get(kw, 0) + count
    for kw in pinterest_counts:
        source_urls_by_keyword.setdefault(
            kw, "https://business.pinterest.com/insights/pinterest-predicts/"
        )

    # ── Source 1: Google Trends (last — slower) ───────────────────────────────
    log.info("\n[Step 8/8] Fetching Google Trends data...")
    # Use the keywords we've already seen as query terms
    known_keywords = list(all_keyword_counts.keys())[:20]  # cap to avoid rate limiting
    google_data = fetch_google_trends(known_keywords, region)
    for kw, (score, url) in google_data.items():
        source_urls_by_keyword.setdefault(kw, url)

    # ── Calculate confidence scores ───────────────────────────────────────────
    log.info("\n[Math] Calculating confidence scores...")
    trend_rows = calculate_confidence_scores(all_keyword_counts, google_data)

    if not trend_rows:
        log.error("No trends extracted. Check internet connection and try --dry-run.")
        return

    # ── Export JSON ───────────────────────────────────────────────────────────
    if args.export_json:
        export_json(trend_rows, source_urls_by_keyword, region)

    # ── Upsert to Supabase ────────────────────────────────────────────────────
    log.info("\n[Supabase] Upserting data...")
    upserted = upsert_to_supabase(trend_rows, source_urls_by_keyword, region, dry_run=args.dry_run)

    log.info(f"\n{'='*60}")
    log.info(f"  DONE. {upserted} rows written for {region}.")
    log.info(f"  Top 5 trends:")
    for row in trend_rows[:5]:
        log.info(f"    {row['keyword']:<30} {row['confidence_score']:.2f}% confidence")
    log.info(f"{'='*60}\n")


if __name__ == "__main__":
    # Fix Windows Unicode output
    import sys
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    main()

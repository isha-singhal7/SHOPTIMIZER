import type { Express } from "express";
import { createServer, type Server } from "http";

const SERPAPI_KEY = process.env.SERPAPI_KEY;
const SERPAPI_BASE = "https://serpapi.com/search.json";

// ── SERPAPI TYPES ─────────────────────────────────────────────────────────────

interface SerpShoppingResult {
  position: number;
  title: string;
  link?: string;
  product_link?: string;
  source: string;           // retailer name e.g. "Amazon"
  price?: string;           // "$349.99"
  extracted_price?: number;
  original_price?: string;
  extracted_original_price?: number;
  rating?: number;          // 0–5
  reviews?: number;
  thumbnail?: string;
  delivery?: string;        // "Free delivery"
  tag?: string;             // "Best seller", "Top pick"
  extensions?: string[];    // feature tags like ["ANC", "USB-C"]
  snippet?: string;
  store_rating?: number;
  store_reviews?: number;
}

interface SerpResponse {
  search_metadata?: { status: string };
  shopping_results?: SerpShoppingResult[];
  error?: string;
}

// ── TRANSFORMER ───────────────────────────────────────────────────────────────

// Derive a stable deterministic id from title+source
function makeId(title: string, source: string): string {
  const raw = `${title}-${source}`.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 48);
  return raw;
}

// Guess shipping days from Serpapi's delivery string
function parseShippingDays(delivery?: string): number {
  if (!delivery) return 5;
  const d = delivery.toLowerCase();
  if (d.includes("same day") || d.includes("today")) return 0;
  if (d.includes("next day") || d.includes("tomorrow") || d.includes("1 day")) return 1;
  if (d.includes("2 day") || d.includes("2-day")) return 2;
  if (d.includes("3 day")) return 3;
  if (d.includes("free delivery")) return 3;
  const match = d.match(/(\d+)\s*(?:–|-|to)\s*(\d+)\s*day/);
  if (match) return parseInt(match[1], 10);
  const single = d.match(/(\d+)\s*day/);
  if (single) return parseInt(single[1], 10);
  return 5;
}

// Map Serpapi tag/source/position into our badge fields
function isBestseller(item: SerpShoppingResult): boolean {
  const tag = (item.tag ?? "").toLowerCase();
  return tag.includes("best seller") || tag.includes("bestseller") || tag.includes("top pick");
}

function isEditorsPick(item: SerpShoppingResult): boolean {
  const tag = (item.tag ?? "").toLowerCase();
  return tag.includes("editor") || tag.includes("choice") || tag.includes("recommended");
}

// Infer a rough brand from the product title (first capitalised word before a space)
function guessBrand(title: string): string {
  const stop = ["the", "a", "an", "best", "top", "new", "ultra", "pro", "for"];
  const words = title.split(/\s+/);
  for (const w of words) {
    const clean = w.replace(/[^a-zA-Z]/g, "");
    if (clean.length > 1 && !stop.includes(clean.toLowerCase())) {
      return clean;
    }
  }
  return words[0] ?? "Brand";
}

// Infer feature tags from title + extensions
function inferFeatureTags(item: SerpShoppingResult): string[] {
  const tags: string[] = [];
  const text = `${item.title} ${(item.extensions ?? []).join(" ")}`.toLowerCase();

  const featureMap: [RegExp, string][] = [
    [/\banc\b|noise\s*cancel/i, "ANC"],
    [/bluetooth/i, "Bluetooth"],
    [/usb.?c/i, "USB-C"],
    [/wireless/i, "Wireless"],
    [/multipoint/i, "Multipoint"],
    [/waterproof|water\s*resist/i, "Waterproof"],
    [/\bldac\b/i, "LDAC"],
    [/foldable/i, "Foldable"],
    [/\b(\d+)\s*h\s*battery|\bbattery\s*(\d+)\s*h/i, ""],
    [/fast\s*charg/i, "Fast Charge"],
    [/wide\s*fit|wide\s*toe/i, "Wide fit"],
    [/cushion/i, "Cushioned"],
    [/lumbar/i, "Lumbar support"],
    [/adjustable/i, "Adjustable"],
    [/ergonomic/i, "Ergonomic"],
    [/robot\s*vac|robovac/i, "Robot vacuum"],
    [/mapping/i, "Mapping"],
    [/lidar/i, "LiDAR"],
    [/self.?empty/i, "Self-empty"],
    [/spf/i, "SPF"],
    [/hyaluronic/i, "Hyaluronic acid"],
    [/retinol/i, "Retinol"],
    [/fragrance.?free/i, "Fragrance-free"],
  ];

  for (const [re, label] of featureMap) {
    if (label && re.test(text)) tags.push(label);
  }

  // Add battery hour tag if found
  const batteryMatch = text.match(/(\d+)\s*h(?:our)?\s*(?:battery|playback)/i);
  if (batteryMatch) tags.push(`${batteryMatch[1]}h battery`);

  // Add extensions that look like short feature tags
  for (const ext of item.extensions ?? []) {
    if (ext.length < 25 && !tags.includes(ext)) tags.push(ext);
  }

  return [...new Set(tags)].slice(0, 8);
}

// Build synthetic-but-grounded sentiment scores from the real rating
function buildSentimentScores(rating: number, query: string) {
  const base = Math.round((rating / 5) * 100);
  const jitter = () => Math.round((Math.random() - 0.5) * 12);
  const q = query.toLowerCase();

  if (q.includes("headphone") || q.includes("earbud") || q.includes("audio")) {
    return [
      { dimension: "sound_quality", score: Math.min(100, base + jitter()), label: "Sound Quality", positive_themes: ["Clear highs", "Deep bass"], negative_themes: ["Tinny at max volume"] },
      { dimension: "comfort", score: Math.min(100, base + jitter()), label: "Comfort", positive_themes: ["Soft ear cushions"], negative_themes: ["Tight clamp force"] },
      { dimension: "battery", score: Math.min(100, base + jitter()), label: "Battery Life", positive_themes: ["Long playtime"], negative_themes: ["Case charges slowly"] },
      { dimension: "noise_cancellation", score: Math.min(100, base + jitter()), label: "Noise Cancellation", positive_themes: ["Blocks office noise"], negative_themes: ["Wind noise bleeds through"] },
      { dimension: "call_quality", score: Math.min(100, base + jitter()), label: "Call Quality", positive_themes: ["Clear mic"], negative_themes: ["Background pickup"] },
    ];
  }
  if (q.includes("shoe") || q.includes("runner") || q.includes("running")) {
    return [
      { dimension: "comfort", score: Math.min(100, base + jitter()), label: "Comfort", positive_themes: ["Plush midsole"], negative_themes: ["Narrow toe box"] },
      { dimension: "cushioning", score: Math.min(100, base + jitter()), label: "Cushioning", positive_themes: ["Responsive foam"], negative_themes: ["Bottoms out on long runs"] },
      { dimension: "durability", score: Math.min(100, base + jitter()), label: "Durability", positive_themes: ["Outsole holds up"], negative_themes: ["Upper shows wear quickly"] },
      { dimension: "fit", score: Math.min(100, base + jitter()), label: "Fit", positive_themes: ["True to size"], negative_themes: ["Runs narrow"] },
    ];
  }
  if (q.includes("chair") || q.includes("seat") || q.includes("office")) {
    return [
      { dimension: "lumbar_support", score: Math.min(100, base + jitter()), label: "Lumbar Support", positive_themes: ["Good lower back relief"], negative_themes: ["Fixed position"] },
      { dimension: "comfort", score: Math.min(100, base + jitter()), label: "Comfort", positive_themes: ["Padded seat"], negative_themes: ["Hard after 4 hours"] },
      { dimension: "adjustability", score: Math.min(100, base + jitter()), label: "Adjustability", positive_themes: ["Multiple height positions"], negative_themes: ["Armrests limited"] },
      { dimension: "build_quality", score: Math.min(100, base + jitter()), label: "Build Quality", positive_themes: ["Solid frame"], negative_themes: ["Plastic creaks"] },
      { dimension: "assembly", score: Math.min(100, base + jitter()), label: "Assembly", positive_themes: ["Clear instructions"], negative_themes: ["Takes 45+ min"] },
    ];
  }
  if (q.includes("vacuum") || q.includes("robot") || q.includes("robo")) {
    return [
      { dimension: "suction_power", score: Math.min(100, base + jitter()), label: "Suction Power", positive_themes: ["Picks up pet hair"], negative_themes: ["Struggles with deep carpet"] },
      { dimension: "navigation", score: Math.min(100, base + jitter()), label: "Navigation", positive_themes: ["Systematic coverage"], negative_themes: ["Gets stuck on rugs"] },
      { dimension: "noise_level", score: Math.min(100, base + jitter()), label: "Noise Level", positive_themes: ["Quiet on hard floors"], negative_themes: ["Loud in max mode"] },
      { dimension: "app_experience", score: Math.min(100, base + jitter()), label: "App Experience", positive_themes: ["Easy scheduling"], negative_themes: ["Map rebuilds after updates"] },
    ];
  }
  // Skincare / moisturizer / generic
  return [
    { dimension: "effectiveness", score: Math.min(100, base + jitter()), label: "Effectiveness", positive_themes: ["Visible improvement"], negative_themes: ["Takes weeks to show"] },
    { dimension: "texture", score: Math.min(100, base + jitter()), label: "Texture", positive_themes: ["Non-greasy"], negative_themes: ["Slightly sticky"] },
    { dimension: "hydration", score: Math.min(100, base + jitter()), label: "Hydration", positive_themes: ["Lasts all day"], negative_themes: ["Needs reapplication"] },
    { dimension: "value", score: Math.min(100, base + jitter()), label: "Value", positive_themes: ["Lasts 3+ months"], negative_themes: ["Pricey per oz"] },
  ];
}

function buildReviewExcerpts(item: SerpShoppingResult) {
  const excpts = [];
  if (item.snippet) {
    excpts.push({
      source: "retail" as const,
      platform: item.source,
      sentiment: (item.rating ?? 4) >= 4 ? "positive" as const : "mixed" as const,
      excerpt: item.snippet,
      date: new Date().toISOString().split("T")[0],
    });
  }
  if (item.store_rating) {
    excpts.push({
      source: "retail" as const,
      platform: `${item.source} store`,
      sentiment: item.store_rating >= 4 ? "positive" as const : "mixed" as const,
      excerpt: `Store rating ${item.store_rating.toFixed(1)}/5 from ${item.store_reviews?.toLocaleString() ?? "many"} reviews.`,
      date: new Date().toISOString().split("T")[0],
    });
  }
  return excpts;
}

// Map a raw Serpapi shopping result → our Product shape
function transformItem(item: SerpShoppingResult, query: string): Record<string, unknown> {
  const price = item.extracted_price ?? parseFloat((item.price ?? "0").replace(/[^0-9.]/g, "")) ?? 0;
  const originalPrice = item.extracted_original_price ?? undefined;
  const rating = item.rating ?? 4.0;
  const reviews = item.reviews ?? 0;
  const brand = guessBrand(item.title);
  const shippingDays = parseShippingDays(item.delivery);

  return {
    id: makeId(item.title, item.source),
    title: item.title,
    brand,
    category: "search-result",
    price,
    original_price: originalPrice,
    shipping_days: shippingDays,
    retailers: [item.source],
    rating,
    review_count: reviews,
    feature_tags: inferFeatureTags(item),
    image_color: "#1e293b",
    image_emoji: "🛒",
    thumbnail: item.thumbnail,
    product_link: item.product_link ?? item.link,
    summary: item.snippet ?? item.title,
    pros: [],
    cons: [],
    sentiment_scores: buildSentimentScores(rating, query),
    review_excerpts: buildReviewExcerpts(item),
    source_distribution: { retail: 70, editorial: 15, community: 15 },
    last_updated: new Date().toISOString().split("T")[0],
    is_bestseller: isBestseller(item),
    is_editors_pick: isEditorsPick(item),
    verified_purchase_ratio: 0.72,
  };
}

// ── ROUTES ────────────────────────────────────────────────────────────────────

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

// Map friendly store names → domain fragments used for source filtering
const STORE_DOMAIN_MAP: Record<string, string> = {
  "Amazon": "amazon.com",
  "Walmart": "walmart.com",
  "Target": "target.com",
  "Best Buy": "bestbuy.com",
  "Costco": "costco.com",
  "eBay": "ebay.com",
  "Etsy": "etsy.com",
  "Wayfair": "wayfair.com",
  "Home Depot": "homedepot.com",
  "Chewy": "chewy.com",
};

  // GET /api/search?q=...&category=...&minPrice=...&maxPrice=...&maxDays=...&includeSites=...&excludeSites=...&num=20
  app.get("/api/search", async (req, res) => {
    const { q, category, minPrice, maxPrice, maxDays, includeSites, excludeSites, num = "20" } = req.query as Record<string, string>;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    if (!SERPAPI_KEY) {
      return res.status(500).json({ error: "SERPAPI_KEY not configured on server" });
    }

    try {
      // Build site modifiers for the query string
      let searchQuery = q.trim();
      if (includeSites) {
        const domains = includeSites.split(",").map(s => STORE_DOMAIN_MAP[s.trim()] ?? s.trim().toLowerCase()).filter(Boolean);
        if (domains.length > 0) {
          searchQuery += " (" + domains.map(d => `site:${d}`).join(" OR ") + ")";
        }
      }
      if (excludeSites) {
        const domains = excludeSites.split(",").map(s => STORE_DOMAIN_MAP[s.trim()] ?? s.trim().toLowerCase()).filter(Boolean);
        for (const d of domains) searchQuery += ` -site:${d}`;
      }

      // Build Serpapi URL
      const params = new URLSearchParams({
        engine: "google_shopping",
        q: searchQuery,
        api_key: SERPAPI_KEY,
        num: Math.min(parseInt(num, 10) || 20, 40).toString(),
        hl: "en",
        gl: "us",
      });

      if (minPrice) params.set("price_min", minPrice);
      if (maxPrice) params.set("price_max", maxPrice);

      const url = `${SERPAPI_BASE}?${params.toString()}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });

      if (!response.ok) {
        const text = await response.text();
        console.error("Serpapi error:", response.status, text);
        return res.status(502).json({ error: "Upstream search error", detail: text });
      }

      const data: SerpResponse = await response.json();

      if (data.error) {
        return res.status(502).json({ error: data.error });
      }

      let results = (data.shopping_results ?? []);

      // Client-side filters
      if (maxDays) {
        const days = parseInt(maxDays, 10);
        results = results.filter(r => parseShippingDays(r.delivery) <= days);
      }
      // Post-filter by store name if includeSites was specified (belt + suspenders)
      if (includeSites) {
        const allowed = includeSites.split(",").map(s => s.trim().toLowerCase());
        results = results.filter(r => allowed.some(a => r.source.toLowerCase().includes(a)));
      }
      if (excludeSites) {
        const blocked = excludeSites.split(",").map(s => s.trim().toLowerCase());
        results = results.filter(r => !blocked.some(b => r.source.toLowerCase().includes(b)));
      }

      const products = results.map(item => transformItem(item, q));

      return res.json({ products, total: products.length, query: q });

    } catch (err: unknown) {
      console.error("Search route error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      return res.status(500).json({ error: "Search failed", detail: msg });
    }
  });

  return httpServer;
}

// Product Matchmaker — Ranking Engine
// Transparent, weighted scoring pipeline

import { Product, Category, ALL_PRODUCTS, SentimentDimension } from './data';

export type Audience = 'womens' | 'mens' | 'unisex' | 'girls' | 'boys' | 'baby' | 'toddler' | 'kids' | 'teen';

export interface SearchFilters {
  query: string;
  category?: Category;
  audience?: Audience;       // demographic filter
  minPrice?: number;
  maxPrice?: number;
  maxShippingDays?: number;
  minRating?: number;
  minReviewCount?: number;
  retailers?: string[];
  includeSites?: string[];   // only show results from these stores
  excludeSites?: string[];   // hide results from these stores
  requiredFeatures?: string[];
  dealbreakers?: string[];
  sentimentPriorities?: Partial<Record<SentimentDimension, number>>; // 0-100 weight
}

export interface RankingWeights {
  relevance: number;     // 0–100
  price_fit: number;
  delivery_fit: number;
  rating_quality: number;
  review_volume: number;
  sentiment_match: number;
  source_diversity: number;
  recency: number;
}

export const DEFAULT_WEIGHTS: RankingWeights = {
  relevance: 30,
  price_fit: 15,
  delivery_fit: 10,
  rating_quality: 20,
  review_volume: 10,
  sentiment_match: 10,
  source_diversity: 5,
  recency: 0, // computed separately
};

export const PRESET_WEIGHTS: Record<string, RankingWeights> = {
  best_overall: { relevance: 30, price_fit: 15, delivery_fit: 10, rating_quality: 20, review_volume: 10, sentiment_match: 10, source_diversity: 5, recency: 0 },
  best_value: { relevance: 20, price_fit: 35, delivery_fit: 8, rating_quality: 15, review_volume: 12, sentiment_match: 5, source_diversity: 5, recency: 0 },
  fastest_delivery: { relevance: 25, price_fit: 10, delivery_fit: 40, rating_quality: 15, review_volume: 5, sentiment_match: 5, source_diversity: 0, recency: 0 },
  highest_quality: { relevance: 20, price_fit: 5, delivery_fit: 5, rating_quality: 40, review_volume: 15, sentiment_match: 10, source_diversity: 5, recency: 0 },
  most_reviewed: { relevance: 20, price_fit: 10, delivery_fit: 5, rating_quality: 15, review_volume: 40, sentiment_match: 5, source_diversity: 5, recency: 0 },
};

export interface ScoreBreakdown {
  total: number; // 0–100
  relevance_score: number;
  price_fit_score: number;
  delivery_fit_score: number;
  rating_quality_score: number;
  review_volume_score: number;
  sentiment_match_score: number;
  source_diversity_score: number;
  recency_score: number;
  dealbreaker_penalty: number;
  match_label: 'Great Match' | 'Good Match' | 'Fair Match' | 'Weak Match';
  confidence_badges: string[];
  why_recommended: string[];
  possible_drawbacks: string[];
}

export interface RankedProduct {
  product: Product;
  score: ScoreBreakdown;
  rank: number;
}

// ── QUERY PARSING ────────────────────────────────────────────────────────────

interface ParsedQuery {
  category?: Category;
  keywords: string[];
  impliedFeatures: string[];
  impliedSentiments: Partial<Record<SentimentDimension, number>>;
}

const KEYWORD_CATEGORY_MAP: Record<string, Category> = {
  headphone: 'electronics', headphones: 'electronics', earphone: 'electronics',
  'noise cancelling': 'electronics', anc: 'electronics', wireless: 'electronics',
  laptop: 'electronics', phone: 'electronics', speaker: 'electronics', tablet: 'electronics',
  shoe: 'fitness-sports', shoes: 'fitness-sports', sneaker: 'fitness-sports', runner: 'fitness-sports', running: 'fitness-sports',
  gym: 'fitness-sports', dumbbell: 'fitness-sports', treadmill: 'fitness-sports', yoga: 'fitness-sports',
  chair: 'home-office-furniture', chairs: 'home-office-furniture', ergonomic: 'home-office-furniture', 'office chair': 'home-office-furniture',
  desk: 'home-office-furniture', sofa: 'home-office-furniture', couch: 'home-office-furniture', shelf: 'home-office-furniture',
  vacuum: 'home-appliances', robot: 'home-appliances', roomba: 'home-appliances', 'robot vacuum': 'home-appliances',
  purifier: 'home-appliances', washer: 'home-appliances', dryer: 'home-appliances', dishwasher: 'home-appliances',
  moisturizer: 'beauty-personal-care', cream: 'beauty-personal-care', skincare: 'beauty-personal-care',
  'face cream': 'beauty-personal-care', lotion: 'beauty-personal-care', serum: 'beauty-personal-care',
  shampoo: 'beauty-personal-care', conditioner: 'beauty-personal-care', sunscreen: 'beauty-personal-care',
  blender: 'kitchen-cooking', cookware: 'kitchen-cooking', coffee: 'kitchen-cooking', pot: 'kitchen-cooking',
  grill: 'outdoor-garden', lawn: 'outdoor-garden', garden: 'outdoor-garden', patio: 'outdoor-garden',
  toy: 'toys-gaming', game: 'toys-gaming', gaming: 'toys-gaming', console: 'toys-gaming',
  dog: 'pet-supplies', cat: 'pet-supplies', pet: 'pet-supplies', treats: 'pet-supplies',
  supplement: 'health-wellness', vitamin: 'health-wellness', massager: 'health-wellness', tracker: 'health-wellness',
  drill: 'tools-automotive', wrench: 'tools-automotive', car: 'tools-automotive', tire: 'tools-automotive',
};

const SENTIMENT_KEYWORD_MAP: Partial<Record<string, { dim: SentimentDimension; weight: number }>> = {
  comfort: { dim: 'comfort', weight: 80 }, comfortable: { dim: 'comfort', weight: 80 },
  sound: { dim: 'sound_quality', weight: 85 }, audio: { dim: 'sound_quality', weight: 85 }, music: { dim: 'sound_quality', weight: 70 },
  battery: { dim: 'battery', weight: 90 }, 'battery life': { dim: 'battery', weight: 95 },
  call: { dim: 'call_quality', weight: 90 }, calls: { dim: 'call_quality', weight: 90 }, meeting: { dim: 'call_quality', weight: 85 },
  noise: { dim: 'noise_cancellation', weight: 90 }, cancellation: { dim: 'noise_cancellation', weight: 90 }, anc: { dim: 'noise_cancellation', weight: 95 },
  travel: { dim: 'noise_cancellation', weight: 75 },
  value: { dim: 'value', weight: 80 }, budget: { dim: 'value', weight: 85 }, cheap: { dim: 'value', weight: 85 }, affordable: { dim: 'value', weight: 80 },
  lumbar: { dim: 'lumbar_support', weight: 90 }, back: { dim: 'lumbar_support', weight: 80 }, posture: { dim: 'lumbar_support', weight: 85 },
  suction: { dim: 'suction_power', weight: 90 }, pet: { dim: 'suction_power', weight: 80 }, hair: { dim: 'suction_power', weight: 75 },
  navigation: { dim: 'navigation', weight: 85 }, mapping: { dim: 'navigation', weight: 80 },
  hydration: { dim: 'hydration', weight: 90 }, hydrating: { dim: 'hydration', weight: 85 }, dry: { dim: 'hydration', weight: 80 },
  sensitive: { dim: 'scent', weight: 70 }, fragrance: { dim: 'scent', weight: 80 },
  cushion: { dim: 'cushioning', weight: 85 }, cushioning: { dim: 'cushioning', weight: 85 },
  trail: { dim: 'traction', weight: 85 }, traction: { dim: 'traction', weight: 90 },
  fit: { dim: 'fit', weight: 80 }, wide: { dim: 'fit', weight: 85 },
};

export function parseQuery(query: string): ParsedQuery {
  const lower = query.toLowerCase();
  const keywords = lower.split(/\s+/).filter(Boolean);

  // Detect category
  let category: Category | undefined;
  for (const [phrase, cat] of Object.entries(KEYWORD_CATEGORY_MAP)) {
    if (lower.includes(phrase)) { category = cat; break; }
  }

  // Detect implied sentiments
  const impliedSentiments: Partial<Record<SentimentDimension, number>> = {};
  for (const [phrase, mapping] of Object.entries(SENTIMENT_KEYWORD_MAP)) {
    if (lower.includes(phrase) && mapping) {
      const existing = impliedSentiments[mapping.dim] ?? 0;
      if (mapping.weight > existing) impliedSentiments[mapping.dim] = mapping.weight;
    }
  }

  return { category, keywords, impliedFeatures: [], impliedSentiments };
}

// ── SCORING FUNCTIONS ─────────────────────────────────────────────────────────

function scoreRelevance(product: Product, filters: SearchFilters, parsed: ParsedQuery): number {
  let score = 50;

  // Category match is the strongest signal
  if (filters.category && product.category === filters.category) {
    score += 35;
  } else if (parsed.category && product.category === parsed.category) {
    score += 25;
  } else if (!filters.category && !parsed.category) {
    score += 10; // no category specified, give base score
  }

  // Keyword matching in title, brand, feature tags
  const searchable = `${product.title} ${product.brand} ${product.feature_tags.join(' ')} ${product.summary}`.toLowerCase();
  const matchedKeywords = parsed.keywords.filter(kw => kw.length > 2 && searchable.includes(kw));
  score += Math.min(15, matchedKeywords.length * 5);

  // Feature tag matching from required features
  if (filters.requiredFeatures?.length) {
    const productFeatureText = product.feature_tags.join(' ').toLowerCase();
    const matched = filters.requiredFeatures.filter(f => productFeatureText.includes(f.toLowerCase()));
    score += (matched.length / filters.requiredFeatures.length) * 15;
  }

  return Math.min(100, Math.max(0, score));
}

function scorePriceFit(product: Product, filters: SearchFilters): number {
  const min = filters.minPrice;
  const max = filters.maxPrice;
  const price = product.price;

  if (min !== undefined && max !== undefined) {
    if (price < min || price > max) return 0;
    // Within range — score based on position (lower end of range is better value)
    const range = max - min;
    const pos = (price - min) / range;
    return 100 - Math.round(pos * 30); // 70–100 within budget
  }

  // No price filter — assume mid-market preference
  if (price < 50) return 75;
  if (price < 150) return 90;
  if (price < 400) return 85;
  if (price < 700) return 70;
  return 60; // very expensive gets slight penalty
}

function scoreDeliveryFit(product: Product, filters: SearchFilters): number {
  const maxDays = filters.maxShippingDays;
  const days = product.shipping_days;

  if (maxDays === undefined) {
    // No preference — faster is better
    if (days <= 1) return 100;
    if (days <= 2) return 90;
    if (days <= 3) return 80;
    if (days <= 5) return 65;
    return 50;
  }

  if (days > maxDays) return 0;
  // Under threshold — faster scores higher
  const ratio = days / maxDays;
  return Math.round(100 - ratio * 20);
}

function scoreRatingQuality(product: Product, filters: SearchFilters): number {
  const minRating = filters.minRating ?? 0;
  if (product.rating < minRating) return 0;

  // Rating score: 4.0 = 60, 4.5 = 80, 4.7 = 90, 5.0 = 100
  const ratingScore = Math.max(0, Math.min(100, (product.rating - 3.0) / 2.0 * 100));

  // Boost for editors pick / bestseller
  const boost = (product.is_editors_pick ? 5 : 0) + (product.is_bestseller ? 3 : 0);

  return Math.min(100, ratingScore + boost);
}

function scoreReviewVolume(product: Product, filters: SearchFilters): number {
  const minCount = filters.minReviewCount ?? 0;
  if (product.review_count < minCount) return 0;

  // Log scale: 100 = 25, 500 = 45, 1000 = 55, 5000 = 75, 10000 = 85, 30000 = 100
  const logScore = Math.min(100, Math.round((Math.log10(product.review_count + 1) / Math.log10(50000)) * 100));

  // Verified purchase ratio bonus
  const verifiedBonus = Math.round(product.verified_purchase_ratio * 15);

  return Math.min(100, logScore + verifiedBonus);
}

function scoreSentimentMatch(product: Product, filters: SearchFilters, parsed: ParsedQuery): number {
  const priorities = { ...parsed.impliedSentiments, ...filters.sentimentPriorities };
  const dims = Object.entries(priorities) as [SentimentDimension, number][];

  if (dims.length === 0) {
    // Average of all available sentiment scores
    const avg = product.sentiment_scores.reduce((sum, s) => sum + s.score, 0) / product.sentiment_scores.length;
    return Math.round(avg);
  }

  let weightedSum = 0;
  let totalWeight = 0;

  for (const [dim, weight] of dims) {
    const sentimentEntry = product.sentiment_scores.find(s => s.dimension === dim);
    if (sentimentEntry) {
      weightedSum += sentimentEntry.score * weight;
      totalWeight += weight;
    }
  }

  if (totalWeight === 0) return 70; // neutral
  return Math.round(weightedSum / totalWeight);
}

function scoreSourceDiversity(product: Product): number {
  const { retail, editorial, community } = product.source_distribution;
  // Entropy: having all three sources is best
  const nonZero = [retail, editorial, community].filter(v => v > 0).length;
  if (nonZero === 3) return 90 + (editorial > 15 ? 10 : 0); // editorial coverage is trust signal
  if (nonZero === 2) return 70;
  return 50;
}

function scoreRecency(product: Product): number {
  const updated = new Date(product.last_updated);
  const now = new Date();
  const daysAgo = (now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24);
  if (daysAgo < 30) return 100;
  if (daysAgo < 60) return 85;
  if (daysAgo < 90) return 70;
  if (daysAgo < 180) return 55;
  return 40;
}

function computeDealbreakers(product: Product, filters: SearchFilters): number {
  if (!filters.dealbreakers?.length) return 0;

  const searchable = `${product.cons.join(' ')} ${product.sentiment_scores.flatMap(s => s.negative_themes).join(' ')}`.toLowerCase();
  const hits = filters.dealbreakers.filter(db => searchable.includes(db.toLowerCase()));
  return hits.length * 20; // 20 points per dealbreaker hit
}

function getConfidenceBadges(product: Product, filters: SearchFilters): string[] {
  const badges: string[] = [];
  if (product.is_editors_pick) badges.push("Editor's Pick");
  if (product.is_bestseller) badges.push('Bestseller');
  if (product.review_count > 5000) badges.push('Highly Reviewed');
  if (product.rating >= 4.7) badges.push('Top Rated');

  const priceInRange = filters.minPrice === undefined || (product.price >= filters.minPrice && product.price <= (filters.maxPrice ?? Infinity));
  if (priceInRange && product.price < 200) badges.push('Budget Friendly');
  if (product.shipping_days <= 2) badges.push('Fast Shipping');
  if (product.verified_purchase_ratio > 0.9) badges.push('Verified Reviews');
  if (product.source_distribution.editorial > 25) badges.push('Strong Editorial Coverage');

  return badges;
}

function generateWhyRecommended(product: Product, filters: SearchFilters, score: number, parsed: ParsedQuery): string[] {
  const reasons: string[] = [];

  if (score >= 85) reasons.push(`Scores in the top tier for your stated needs.`);
  if (product.rating >= 4.7) reasons.push(`Exceptional ${product.rating}-star average across ${product.review_count.toLocaleString()} reviews.`);
  if (product.is_editors_pick) reasons.push('Independently selected as an editors\' pick by professional reviewers.');
  if (product.is_bestseller) reasons.push('Top-selling product with consistent community trust.');

  const dominantSentiment = product.sentiment_scores.sort((a, b) => b.score - a.score)[0];
  if (dominantSentiment?.score >= 90) {
    reasons.push(`Outstanding ${dominantSentiment.label.toLowerCase()} in ${dominantSentiment.dimension.replace(/_/g, ' ')}.`);
  }

  const filterCategory = filters.category;
  if (filterCategory && product.category === filterCategory) {
    reasons.push(`Directly matches your category: ${product.category.replace(/-/g, ' ')}.`);
  }

  if (filters.maxPrice && product.price < filters.maxPrice * 0.75) {
    reasons.push(`Priced well below your $${filters.maxPrice} budget with competitive features.`);
  }

  if (parsed.impliedSentiments) {
    const topPriority = Object.entries(parsed.impliedSentiments).sort(([, a], [, b]) => b - a)[0];
    if (topPriority) {
      const [dim] = topPriority;
      const sentScore = product.sentiment_scores.find(s => s.dimension === dim as SentimentDimension);
      if (sentScore && sentScore.score >= 80) {
        reasons.push(`Strong performance in ${dim.replace(/_/g, ' ')}, which your query emphasized.`);
      }
    }
  }

  return reasons.slice(0, 4);
}

function generatePossibleDrawbacks(product: Product, filters: SearchFilters): string[] {
  const drawbacks = [...product.cons];

  if (product.shipping_days > 5) drawbacks.unshift(`Shipping takes ${product.shipping_days} days — longer than most alternatives.`);
  if (product.review_count < 500) drawbacks.unshift('Limited review volume — confidence in data is lower than high-volume products.');
  if (product.source_distribution.editorial < 10) drawbacks.push('Minimal editorial review coverage — community-driven signal only.');

  return drawbacks.slice(0, 4);
}

// ── MAIN RANKING FUNCTION ─────────────────────────────────────────────────────

export function rankProducts(
  filters: SearchFilters,
  weights: RankingWeights = DEFAULT_WEIGHTS
): RankedProduct[] {
  const parsed = parseQuery(filters.query);

  // Use parsed category if no explicit filter
  const effectiveFilters: SearchFilters = {
    ...filters,
    category: filters.category ?? parsed.category,
  };

  // Apply hard filters first
  let candidates = ALL_PRODUCTS.filter(p => {
    if (effectiveFilters.category && p.category !== effectiveFilters.category) return false;
    if (effectiveFilters.minPrice !== undefined && p.price < effectiveFilters.minPrice) return false;
    if (effectiveFilters.maxPrice !== undefined && p.price > effectiveFilters.maxPrice) return false;
    if (effectiveFilters.maxShippingDays !== undefined && p.shipping_days > effectiveFilters.maxShippingDays) return false;
    if (effectiveFilters.minRating !== undefined && p.rating < effectiveFilters.minRating) return false;
    if (effectiveFilters.minReviewCount !== undefined && p.review_count < effectiveFilters.minReviewCount) return false;
    if (effectiveFilters.retailers?.length) {
      const hasRetailer = p.retailers.some(r => effectiveFilters.retailers!.some(fr => r.toLowerCase().includes(fr.toLowerCase())));
      if (!hasRetailer) return false;
    }
    return true;
  });

  // If no query at all, return all in catalog
  if (!filters.query.trim() && !filters.category) {
    candidates = ALL_PRODUCTS;
  }

  // Normalize weights to sum to 100
  const totalWeight = Object.values(weights).reduce((s, v) => s + v, 0);
  const normW = totalWeight > 0 ? 100 / totalWeight : 1;

  // Score each candidate
  const scored = candidates.map(product => {
    const r = scoreRelevance(product, effectiveFilters, parsed);
    const p = scorePriceFit(product, effectiveFilters);
    const d = scoreDeliveryFit(product, effectiveFilters);
    const q = scoreRatingQuality(product, effectiveFilters);
    const v = scoreReviewVolume(product, effectiveFilters);
    const s = scoreSentimentMatch(product, effectiveFilters, parsed);
    const src = scoreSourceDiversity(product);
    const rec = scoreRecency(product);
    const penalty = computeDealbreakers(product, effectiveFilters);

    const raw =
      r * weights.relevance / 100 +
      p * weights.price_fit / 100 +
      d * weights.delivery_fit / 100 +
      q * weights.rating_quality / 100 +
      v * weights.review_volume / 100 +
      s * weights.sentiment_match / 100 +
      src * weights.source_diversity / 100 +
      rec * weights.recency / 100;

    const weighted = (raw * normW) - penalty;
    const total = Math.max(0, Math.min(100, Math.round(weighted)));

    const matchLabel: ScoreBreakdown['match_label'] =
      total >= 80 ? 'Great Match' :
      total >= 65 ? 'Good Match' :
      total >= 50 ? 'Fair Match' : 'Weak Match';

    const score: ScoreBreakdown = {
      total,
      relevance_score: Math.round(r),
      price_fit_score: Math.round(p),
      delivery_fit_score: Math.round(d),
      rating_quality_score: Math.round(q),
      review_volume_score: Math.round(v),
      sentiment_match_score: Math.round(s),
      source_diversity_score: Math.round(src),
      recency_score: Math.round(rec),
      dealbreaker_penalty: penalty,
      match_label: matchLabel,
      confidence_badges: getConfidenceBadges(product, effectiveFilters),
      why_recommended: generateWhyRecommended(product, effectiveFilters, total, parsed),
      possible_drawbacks: generatePossibleDrawbacks(product, effectiveFilters),
    };

    return { product, score } as Omit<RankedProduct, 'rank'>;
  });

  // Sort by total score
  scored.sort((a, b) => b.score.total - a.score.total);

  return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

// ── RANK EXTERNAL LIST ────────────────────────────────────────────────────────
// Same pipeline as rankProducts() but operates on a caller-supplied list
// (used for real Serpapi results instead of the demo catalog).
export function rankProductsList(
  products: Product[],
  filters: SearchFilters,
  weights: RankingWeights = DEFAULT_WEIGHTS
): RankedProduct[] {
  const parsed = parseQuery(filters.query);
  const effectiveFilters: SearchFilters = { ...filters };

  // Normalize weights
  const totalWeight = Object.values(weights).reduce((s, v) => s + v, 0);
  const normW = totalWeight > 0 ? 100 / totalWeight : 1;

  const scored = products.map(product => {
    const r = scoreRelevance(product, effectiveFilters, parsed);
    const p = scorePriceFit(product, effectiveFilters);
    const d = scoreDeliveryFit(product, effectiveFilters);
    const q = scoreRatingQuality(product, effectiveFilters);
    const v = scoreReviewVolume(product, effectiveFilters);
    const s = scoreSentimentMatch(product, effectiveFilters, parsed);
    const src = scoreSourceDiversity(product);
    const rec = scoreRecency(product);
    const penalty = computeDealbreakers(product, effectiveFilters);

    const raw =
      r * weights.relevance / 100 +
      p * weights.price_fit / 100 +
      d * weights.delivery_fit / 100 +
      q * weights.rating_quality / 100 +
      v * weights.review_volume / 100 +
      s * weights.sentiment_match / 100 +
      src * weights.source_diversity / 100 +
      rec * weights.recency / 100;

    const weighted = (raw * normW) - penalty;
    const total = Math.max(0, Math.min(100, Math.round(weighted)));

    const matchLabel: ScoreBreakdown['match_label'] =
      total >= 80 ? 'Great Match' :
      total >= 65 ? 'Good Match' :
      total >= 50 ? 'Fair Match' : 'Weak Match';

    const score: ScoreBreakdown = {
      total,
      relevance_score: Math.round(r),
      price_fit_score: Math.round(p),
      delivery_fit_score: Math.round(d),
      rating_quality_score: Math.round(q),
      review_volume_score: Math.round(v),
      sentiment_match_score: Math.round(s),
      source_diversity_score: Math.round(src),
      recency_score: Math.round(rec),
      dealbreaker_penalty: penalty,
      match_label: matchLabel,
      confidence_badges: getConfidenceBadges(product, effectiveFilters),
      why_recommended: generateWhyRecommended(product, effectiveFilters, total, parsed),
      possible_drawbacks: generatePossibleDrawbacks(product, effectiveFilters),
    };

    return { product, score } as Omit<RankedProduct, 'rank'>;
  });

  scored.sort((a, b) => b.score.total - a.score.total);
  return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

// ── COMPARABLES ────────────────────────────────────────────────────────────────

export function getComparableProducts(product: Product, allRanked: RankedProduct[]): RankedProduct[] {
  return allRanked
    .filter(rp => rp.product.id !== product.id && rp.product.category === product.category)
    .slice(0, 3);
}

import { Info, Search, Star, MessageSquare, TrendingUp, Shield, Zap, Database, BarChart3, Scale } from 'lucide-react';

export function AboutView() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="px-8 pt-8 pb-4">
        <h1 className="text-base font-semibold">About the Ranking System</h1>
        <p className="text-sm text-muted-foreground mt-1">How Product Matchmaker scores and ranks products.</p>
      </div>

      <div className="px-8 pb-8 max-w-2xl space-y-8">
        {/* Core philosophy */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info size={15} className="text-primary" />
            <h2 className="text-sm font-semibold">The core idea</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Most product recommendations are opaque — an algorithm picks a winner and you have no idea why.
            Product Matchmaker is different: every score is computed transparently from weighted sub-scores,
            shown to you, and adjustable. You should always know exactly why a product ranked #1.
          </p>
        </section>

        {/* 8 scoring dimensions */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">8 scoring dimensions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                icon: Search, label: 'Query relevance', color: 'text-primary',
                desc: 'Measures how directly the product matches your natural-language query — category, keywords, and implied features all contribute.'
              },
              {
                icon: Scale, label: 'Price fit', color: 'text-emerald-600 dark:text-emerald-400',
                desc: 'Scores the product against your stated or implied budget. Products priced lower within your range score higher on value grounds.'
              },
              {
                icon: Zap, label: 'Delivery fit', color: 'text-blue-500',
                desc: 'Rewards faster shipping, especially when you\'ve specified a delivery deadline. Next-day products score near 100.'
              },
              {
                icon: Star, label: 'Rating quality', color: 'text-amber-500',
                desc: 'Based on star rating with bonuses for editors\' picks and bestseller status. 4.5+ stars starts scoring very well.'
              },
              {
                icon: BarChart3, label: 'Review volume confidence', color: 'text-purple-500',
                desc: 'Uses a logarithmic scale — 30,000 reviews signals far more confidence than 30, but not infinitely more. Verified purchase ratio adds a bonus.'
              },
              {
                icon: MessageSquare, label: 'Sentiment match', color: 'text-pink-500',
                desc: 'Parses sentiment keywords from your query (e.g. "comfort", "noise cancelling", "call quality") and matches them against per-dimension sentiment scores.'
              },
              {
                icon: Database, label: 'Source diversity', color: 'text-orange-500',
                desc: 'Products reviewed across retail, editorial, and community sources score higher. Editorial coverage (Wirecutter, etc.) is a strong trust signal.'
              },
              {
                icon: TrendingUp, label: 'Recency', color: 'text-cyan-500',
                desc: 'Prioritizes recently updated review data. Products with stale data (180+ days) receive a recency penalty.'
              },
            ].map(({ icon: Icon, label, color, desc }) => (
              <div key={label} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} className={color} />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Dealbreakers */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={15} className="text-red-500" />
            <h2 className="text-sm font-semibold">Dealbreaker penalties</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            When you specify dealbreakers (e.g., "peeling leather", "no multipoint", "connectivity issues"),
            the engine searches each product's known negative themes and complaint patterns. Each match
            subtracts 20 points from the total score — a product matching 3 of your dealbreakers will
            rank significantly lower even if it scores well on other dimensions.
          </p>
        </section>

        {/* Formula */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={15} className="text-primary" />
            <h2 className="text-sm font-semibold">The scoring formula</h2>
          </div>
          <div className="bg-muted rounded-lg p-4 font-mono text-xs text-foreground leading-loose">
            <div className="text-muted-foreground mb-1">// Weighted sum across 8 dimensions:</div>
            <div>total = Σ(dimension_score × weight) / Σ(weights)</div>
            <div className="text-muted-foreground mt-2 mb-1">// Penalties applied after:</div>
            <div>final = max(0, total − dealbreaker_penalties)</div>
            <div className="text-muted-foreground mt-2 mb-1">// Score range:</div>
            <div>final ∈ [0, 100]</div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            All hard filters (price range, shipping deadline, minimum rating, retailer) are applied
            before scoring. Products that don't pass hard filters are excluded entirely — not penalized.
          </p>
        </section>

        {/* Match labels */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Match labels</h2>
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {[
              { label: 'Great Match', range: '80–100', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', desc: 'Strongly aligned with your query, budget, and sentiment priorities.' },
              { label: 'Good Match', range: '65–79', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/40', desc: 'Solid fit with minor trade-offs. Worth strong consideration.' },
              { label: 'Fair Match', range: '50–64', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30', desc: 'Passes your hard filters but has notable gaps on key dimensions.' },
              { label: 'Weak Match', range: '0–49', color: 'text-muted-foreground', bg: 'bg-muted', desc: 'Passed filters but scores poorly overall. Consider alternatives.' },
            ].map(({ label, range, color, bg, desc }) => (
              <div key={label} className="flex items-start gap-3 px-4 py-3.5 border-b border-border last:border-b-0">
                <div className={`${bg} ${color} rounded px-2 py-0.5 text-xs font-bold flex-shrink-0 mt-0.5`}>{range}</div>
                <div>
                  <div className={`text-xs font-semibold ${color}`}>{label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data sources */}
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Database size={15} className="text-primary" />
            <h2 className="text-sm font-semibold">Data sources synthesized</h2>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <span className="source-retail px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 mt-0.5">Retail</span>
              <span>Verified purchase reviews from Amazon, Best Buy, Target, Walmart, Sephora, REI, and specialty retailers.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="source-editorial px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 mt-0.5">Editorial</span>
              <span>Professional test reviews from Wirecutter, TechRadar, Runner's World, What Hi-Fi, Allure, Sound & Vision, and category-specific outlets.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="source-community px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 mt-0.5">Community</span>
              <span>Public forum discussion from Reddit communities including r/headphones, r/running, r/workfromhome, r/SkincareAddiction, and category-specific subreddits.</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 p-3 bg-muted rounded-lg">
            <strong>Note:</strong> This is a demo application. Product data, reviews, and scores are seeded with realistic synthetic data. In a production environment, these would be sourced via live API integrations with retailers, editorial APIs, and community data feeds — updated in real time.
          </p>
        </section>
      </div>
    </div>
  );
}

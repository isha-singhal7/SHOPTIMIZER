import { useApp } from '@/lib/store';
import { CATEGORY_META } from '@/lib/data';
import { getComparableProducts, ScoreBreakdown } from '@/lib/ranking';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  X, Star, Truck, Bookmark, BookmarkCheck, GitCompare,
  CheckCircle2, XCircle, ThumbsUp, ThumbsDown, Info,
  ExternalLink, Award, TrendingUp, MessageSquare, ShoppingBag
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function ProductDetailDrawer() {
  const { selectedProductId, selectProduct, rankedResults, savedIds, compareIds, toggleSaved, toggleCompare, savedProducts: savedProductMap } = useApp();
  // Look up from live rankedResults first, then saved product map
  const ranked = rankedResults.find(r => r.product.id === selectedProductId);
  const product = ranked?.product ?? (selectedProductId ? savedProductMap[selectedProductId] : undefined);

  if (!product) return null;

  const comparables = ranked ? getComparableProducts(product, rankedResults) : [];
  const isSaved = savedIds.includes(product.id);
  const inCompare = compareIds.includes(product.id);
  const score = ranked?.score;

  const matchColor = !score ? 'text-muted-foreground' :
    score.total >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
    score.total >= 65 ? 'text-amber-500' : 'text-muted-foreground';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={() => selectProduct(null)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-[520px] max-w-full bg-background border-l border-border z-50 shadow-2xl flex flex-col view-enter overflow-hidden">
        {/* Header */}
        <div className="flex items-start gap-3 p-5 border-b border-border flex-shrink-0">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden"
            style={{ background: product.image_color + '22' }}>
            {(product as any).thumbnail
              ? <img src={(product as any).thumbnail} alt={product.title} className="w-full h-full object-contain" />
              : product.image_emoji
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">{product.brand}</div>
            <h2 className="text-sm font-semibold text-foreground leading-snug mt-0.5">{product.title}</h2>
            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <div className="flex items-center gap-1">
                <Star size={11} className="text-amber-500 fill-amber-500" />
                <span className="text-xs font-medium">{product.rating}</span>
                <span className="text-[11px] text-muted-foreground">({product.review_count.toLocaleString()} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Truck size={11} />
                <span className="text-[11px]">Ships in {product.shipping_days} day{product.shipping_days > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {(product as any).product_link && (
              <a
                href={(product as any).product_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                onClick={e => e.stopPropagation()}
              >
                Buy
              </a>
            )}
            <button
              onClick={() => toggleSaved(product.id)}
              className={cn('p-2 rounded-md transition-colors', isSaved ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted')}
            >
              {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
            </button>
            <button
              onClick={() => toggleCompare(product.id)}
              className={cn('p-2 rounded-md transition-colors', inCompare ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted')}
            >
              <GitCompare size={16} />
            </button>
            <button
              onClick={() => selectProduct(null)}
              className="p-2 rounded-md text-muted-foreground hover:bg-muted transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Price + score bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-muted/30 border-b border-border flex-shrink-0">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-foreground">${product.price}</span>
            {product.original_price && (
              <span className="text-sm text-muted-foreground line-through">${product.original_price}</span>
            )}
          </div>
          {score && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className={cn('text-2xl font-bold leading-none', matchColor)}>{score.total}</div>
                <div className={cn('text-[10px] font-medium', matchColor)}>{score.match_label}</div>
              </div>
              {/* Mini score arc */}
              <MatchArc score={score.total} />
            </div>
          )}
        </div>

        {/* Confidence badges */}
        {score?.confidence_badges.length ? (
          <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-border flex-wrap flex-shrink-0">
            {score.confidence_badges.map(b => (
              <span key={b} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">{b}</span>
            ))}
          </div>
        ) : null}

        {/* Tabs content */}
        <ScrollArea className="flex-1">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="w-full rounded-none border-b border-border bg-transparent px-5 justify-start gap-0 h-10">
              {['overview', 'sentiment', 'reviews', 'why'].map(tab => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs capitalize pb-2.5 px-3"
                >
                  {tab === 'why' ? 'Why ranked?' : tab}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* OVERVIEW */}
            <TabsContent value="overview" className="p-5 space-y-5 mt-0">
              <p className="text-sm text-muted-foreground leading-relaxed">{product.summary}</p>

              {/* Pros / Cons */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3.5">
                  <div className="flex items-center gap-1.5 mb-2">
                    <ThumbsUp size={13} className="text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Pros</span>
                  </div>
                  <ul className="space-y-1.5">
                    {product.pros.map(pro => (
                      <li key={pro} className="flex items-start gap-1.5">
                        <CheckCircle2 size={11} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-[12px] text-foreground leading-snug">{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-3.5">
                  <div className="flex items-center gap-1.5 mb-2">
                    <ThumbsDown size={13} className="text-red-500" />
                    <span className="text-xs font-semibold text-red-600 dark:text-red-400">Cons</span>
                  </div>
                  <ul className="space-y-1.5">
                    {product.cons.map(con => (
                      <li key={con} className="flex items-start gap-1.5">
                        <XCircle size={11} className="text-red-400 flex-shrink-0 mt-0.5" />
                        <span className="text-[12px] text-foreground leading-snug">{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Feature tags */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Features</h4>
                <div className="flex flex-wrap gap-1.5">
                  {product.feature_tags.map(tag => (
                    <span key={tag} className="text-[11px] px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground">{tag}</span>
                  ))}
                </div>
              </div>

              {/* Where to buy */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Available at</h4>
                <div className="flex flex-wrap gap-2">
                  {product.retailers.map(r => (
                    <div key={r} className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md border border-border bg-card">
                      <ShoppingBag size={11} className="text-muted-foreground" />
                      {r}
                    </div>
                  ))}
                </div>
              </div>

              {/* Score breakdown */}
              {score && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Score breakdown</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Query relevance', val: score.relevance_score },
                      { label: 'Price fit', val: score.price_fit_score },
                      { label: 'Delivery fit', val: score.delivery_fit_score },
                      { label: 'Rating quality', val: score.rating_quality_score },
                      { label: 'Review volume', val: score.review_volume_score },
                      { label: 'Sentiment match', val: score.sentiment_match_score },
                      { label: 'Source diversity', val: score.source_diversity_score },
                    ].map(({ label, val }) => (
                      <div key={label} className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground w-36 flex-shrink-0">{label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${val}%` }} />
                        </div>
                        <span className="text-xs font-medium w-8 text-right">{val}</span>
                      </div>
                    ))}
                    {score.dealbreaker_penalty > 0 && (
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-red-500 w-36 flex-shrink-0">Dealbreaker penalty</span>
                        <span className="text-xs font-medium text-red-500">−{score.dealbreaker_penalty}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Comparables */}
              {comparables.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Comparable alternatives</h4>
                  <div className="space-y-2">
                    {comparables.map(cp => (
                      <button
                        key={cp.product.id}
                        className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border bg-card hover:bg-muted transition-colors text-left"
                        onClick={() => { selectProduct(null); setTimeout(() => selectProduct(cp.product.id), 100); }}
                      >
                        <span className="text-lg">{cp.product.image_emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{cp.product.title}</div>
                          <div className="text-[11px] text-muted-foreground">${cp.product.price} · {cp.product.rating}★</div>
                        </div>
                        <div className={cn('text-sm font-bold',
                          cp.score.total >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
                          cp.score.total >= 65 ? 'text-amber-500' : 'text-muted-foreground'
                        )}>{cp.score.total}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* SENTIMENT */}
            <TabsContent value="sentiment" className="p-5 space-y-5 mt-0">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-4 uppercase tracking-wide">Sentiment by dimension</h4>
                <div className="space-y-4">
                  {product.sentiment_scores.map(s => (
                    <div key={s.dimension}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium capitalize">{s.dimension.replace(/_/g, ' ')}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted-foreground">{s.label}</span>
                          <span className={cn('text-xs font-bold',
                            s.score >= 85 ? 'text-emerald-600 dark:text-emerald-400' :
                            s.score >= 70 ? 'text-amber-500' :
                            s.score >= 55 ? 'text-orange-500' : 'text-red-500'
                          )}>{s.score}</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all duration-700',
                            s.score >= 85 ? 'bg-emerald-500' :
                            s.score >= 70 ? 'bg-amber-500' :
                            s.score >= 55 ? 'bg-orange-500' : 'bg-red-500'
                          )}
                          style={{ width: `${s.score}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div>
                          {s.positive_themes.slice(0, 2).map(t => (
                            <div key={t} className="flex items-start gap-1 mt-1">
                              <span className="text-emerald-500 text-[10px] mt-0.5">+</span>
                              <span className="text-[11px] text-muted-foreground">{t}</span>
                            </div>
                          ))}
                        </div>
                        <div>
                          {s.negative_themes.slice(0, 2).map(t => (
                            <div key={t} className="flex items-start gap-1 mt-1">
                              <span className="text-red-400 text-[10px] mt-0.5">−</span>
                              <span className="text-[11px] text-muted-foreground">{t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Source distribution */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Review source mix</h4>
                <div className="flex items-stretch h-6 rounded-lg overflow-hidden border border-border gap-px">
                  {[
                    { label: 'Retail', key: 'retail', pct: product.source_distribution.retail, cls: 'source-retail' },
                    { label: 'Editorial', key: 'editorial', pct: product.source_distribution.editorial, cls: 'source-editorial' },
                    { label: 'Community', key: 'community', pct: product.source_distribution.community, cls: 'source-community' },
                  ].map(({ label, pct, cls }) => (
                    <div key={label}
                      className={cn('flex items-center justify-center text-[10px] font-medium', cls)}
                      style={{ width: `${pct}%` }}
                      title={`${label}: ${pct}%`}
                    >
                      {pct > 15 ? `${pct}%` : ''}
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 mt-2">
                  {[
                    { label: 'Retail', pct: product.source_distribution.retail },
                    { label: 'Editorial', pct: product.source_distribution.editorial },
                    { label: 'Community', pct: product.source_distribution.community },
                  ].map(({ label, pct }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground">{label}: <span className="font-medium text-foreground">{pct}%</span></span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span className="text-xs font-medium">{Math.round(product.verified_purchase_ratio * 100)}%</span>
                  <span>verified purchase reviews</span>
                </div>
                <div className="text-[11px] text-muted-foreground mt-1">
                  Last updated: {new Date(product.last_updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </TabsContent>

            {/* REVIEWS */}
            <TabsContent value="reviews" className="p-5 space-y-4 mt-0">
              {product.review_excerpts.map((rev, i) => (
                <div key={i} className="rounded-lg border border-border p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                        rev.source === 'retail' ? 'source-retail' :
                        rev.source === 'editorial' ? 'source-editorial' : 'source-community'
                      )}>
                        {rev.source}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{rev.platform}</span>
                    </div>
                    <span className={cn('text-[10px] font-medium',
                      rev.sentiment === 'positive' ? 'text-emerald-600 dark:text-emerald-400' :
                      rev.sentiment === 'negative' ? 'text-red-500' : 'text-amber-500'
                    )}>
                      {rev.sentiment}
                    </span>
                  </div>
                  <p className="text-xs text-foreground leading-relaxed italic">"{rev.excerpt}"</p>
                  <p className="text-[10px] text-muted-foreground mt-2">{new Date(rev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
              ))}
            </TabsContent>

            {/* WHY */}
            <TabsContent value="why" className="p-5 space-y-5 mt-0">
              {score && (
                <>
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp size={14} className="text-primary" />
                      <h4 className="text-xs font-semibold uppercase tracking-wide">Why this was recommended</h4>
                    </div>
                    <ul className="space-y-2">
                      {score.why_recommended.map((reason, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-[9px] font-bold text-primary">{i + 1}</span>
                          </div>
                          <span className="text-sm text-foreground">{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Info size={14} className="text-amber-500" />
                      <h4 className="text-xs font-semibold uppercase tracking-wide">Possible drawbacks</h4>
                    </div>
                    <ul className="space-y-2">
                      {score.possible_drawbacks.map((drawback, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <XCircle size={13} className="text-muted-foreground flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-foreground">{drawback}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-lg bg-muted border border-border">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      This ranking was computed by a weighted scoring model across 8 dimensions:
                      query relevance, price fit, delivery speed, rating quality, review volume,
                      sentiment match, source diversity, and recency. Weights can be adjusted
                      in the Results sidebar. Score: <strong>{score.total}/100</strong>.
                    </p>
                  </div>
                </>
              )}
              {!score && (
                <p className="text-sm text-muted-foreground">
                  Run a search to see why this product would be recommended for your query.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </div>
    </>
  );
}

function MatchArc({ score }: { score: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference * 0.75;
  const offset = circumference * 0.875 - progress;
  const color = score >= 80 ? '#10b981' : score >= 65 ? '#f59e0b' : '#94a3b8';

  return (
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="4" strokeDasharray={`${circumference * 0.75} ${circumference}`} strokeDashoffset={-circumference * 0.125} strokeLinecap="round" />
      <circle cx="26" cy="26" r={radius} fill="none" stroke={color} strokeWidth="4" strokeDasharray={`${progress} ${circumference}`} strokeDashoffset={-circumference * 0.125 + (circumference * 0.75 - progress)} strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.6s ease' }} />
    </svg>
  );
}

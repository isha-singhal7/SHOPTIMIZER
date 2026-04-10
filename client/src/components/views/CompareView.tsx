import { useApp } from '@/lib/store';
import { ALL_PRODUCTS } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GitCompare, X, Star, Truck, Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CompareView() {
  const { compareIds, clearCompare, toggleCompare, rankedResults, selectProduct, setView } = useApp();

  const products = compareIds.map(id => ALL_PRODUCTS.find(p => p.id === id)).filter(Boolean) as typeof ALL_PRODUCTS;
  const ranked = compareIds.map(id => rankedResults.find(r => r.product.id === id)).filter(Boolean);

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <GitCompare size={24} className="text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold mb-1">Nothing to compare yet</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">
          Add 2–4 products to compare by clicking the compare icon on any product card.
        </p>
        <Button variant="outline" onClick={() => setView('results')} size="sm">
          Browse results
        </Button>
      </div>
    );
  }

  if (products.length === 1) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <GitCompare size={24} className="text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold mb-1">Add one more product</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">
          You need at least 2 products to compare. Add another from the Results view.
        </p>
        <Button variant="outline" onClick={() => setView('results')} size="sm">
          Add another product
        </Button>
      </div>
    );
  }

  // All sentiment dimensions across selected products
  const allDimensions = [...new Set(products.flatMap(p => p.sentiment_scores.map(s => s.dimension)))];

  // All features
  const allFeatures = [...new Set(products.flatMap(p => p.feature_tags))].sort();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-semibold">Compare products</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{products.length} products selected</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => setView('results')}>
            Back to results
          </Button>
          <Button variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground" onClick={clearCompare}>
            <X size={12} className="mr-1" /> Clear all
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6">
          {/* Product headers */}
          <div className="grid gap-3 mb-6" style={{ gridTemplateColumns: `200px repeat(${products.length}, 1fr)` }}>
            <div /> {/* spacer */}
            {products.map(p => {
              const rp = ranked.find(r => r?.product.id === p.id);
              const score = rp?.score;
              const matchColor = !score ? 'text-muted-foreground' :
                score.total >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
                score.total >= 65 ? 'text-amber-500' : 'text-muted-foreground';

              return (
                <div key={p.id} className="rounded-xl border border-border bg-card p-4 relative">
                  <button
                    onClick={() => toggleCompare(p.id)}
                    className="absolute top-2 right-2 p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <X size={12} />
                  </button>
                  <div className="text-2xl mb-2">{p.image_emoji}</div>
                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{p.brand}</div>
                  <button
                    className="text-xs font-semibold text-foreground hover:text-primary text-left leading-snug mt-0.5 mb-2"
                    onClick={() => selectProduct(p.id)}
                  >
                    {p.title}
                  </button>
                  {score && (
                    <div className={cn('text-2xl font-bold', matchColor)}>{score.total}</div>
                  )}
                  <div className="text-xs text-muted-foreground mt-0.5">{score?.match_label ?? 'Not scored'}</div>
                </div>
              );
            })}
          </div>

          {/* Comparison rows */}
          <CompareSection label="Overview">
            <CompareRow label="Price" values={products.map(p => (
              <div>
                <span className="font-semibold">${p.price}</span>
                {p.original_price && <span className="text-[11px] text-muted-foreground line-through ml-1">${p.original_price}</span>}
              </div>
            ))} highlight="lowest" numericValues={products.map(p => p.price)} lowIsGood />

            <CompareRow label="Rating" values={products.map(p => (
              <div className="flex items-center gap-1">
                <Star size={10} className="text-amber-500 fill-amber-500" />
                <span className="font-medium">{p.rating}</span>
              </div>
            ))} highlight="highest" numericValues={products.map(p => p.rating)} />

            <CompareRow label="Reviews" values={products.map(p => (
              <span>{p.review_count.toLocaleString()}</span>
            ))} highlight="highest" numericValues={products.map(p => p.review_count)} />

            <CompareRow label="Shipping" values={products.map(p => (
              <div className="flex items-center gap-1">
                <Truck size={10} className="text-muted-foreground" />
                <span>{p.shipping_days === 1 ? 'Next day' : `${p.shipping_days} days`}</span>
              </div>
            ))} highlight="lowest" numericValues={products.map(p => p.shipping_days)} lowIsGood />

            <CompareRow label="Retailers" values={products.map(p => (
              <span>{p.retailers.length} store{p.retailers.length > 1 ? 's' : ''}</span>
            ))} />
          </CompareSection>

          {/* Scores */}
          {ranked.length > 0 && (
            <CompareSection label="Score breakdown">
              {[
                { key: 'relevance_score', label: 'Relevance' },
                { key: 'price_fit_score', label: 'Price fit' },
                { key: 'rating_quality_score', label: 'Rating quality' },
                { key: 'review_volume_score', label: 'Review volume' },
                { key: 'sentiment_match_score', label: 'Sentiment match' },
                { key: 'delivery_fit_score', label: 'Delivery fit' },
              ].map(({ key, label }) => (
                <CompareRow
                  key={key}
                  label={label}
                  values={products.map(p => {
                    const rp = ranked.find(r => r?.product.id === p.id);
                    const val = rp?.score ? (rp.score as any)[key] : null;
                    return val !== null ? (
                      <div className="flex items-center gap-2 w-full">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${val}%` }} />
                        </div>
                        <span className="text-xs font-medium w-6 text-right">{val}</span>
                      </div>
                    ) : <span className="text-muted-foreground">—</span>;
                  })}
                  numericValues={products.map(p => {
                    const rp = ranked.find(r => r?.product.id === p.id);
                    return rp?.score ? (rp.score as any)[key] ?? 0 : 0;
                  })}
                  highlight="highest"
                />
              ))}
            </CompareSection>
          )}

          {/* Sentiment */}
          <CompareSection label="Sentiment scores">
            {allDimensions.map(dim => (
              <CompareRow
                key={dim}
                label={dim.replace(/_/g, ' ')}
                values={products.map(p => {
                  const s = p.sentiment_scores.find(x => x.dimension === dim);
                  return s ? (
                    <div className="flex items-center gap-2 w-full">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className={cn('h-full rounded-full',
                          s.score >= 85 ? 'bg-emerald-500' : s.score >= 70 ? 'bg-amber-500' : 'bg-red-400'
                        )} style={{ width: `${s.score}%` }} />
                      </div>
                      <span className="text-xs font-medium w-6 text-right">{s.score}</span>
                    </div>
                  ) : <span className="text-muted-foreground text-xs">N/A</span>;
                })}
                numericValues={products.map(p => p.sentiment_scores.find(x => x.dimension === dim)?.score ?? 0)}
                highlight="highest"
              />
            ))}
          </CompareSection>

          {/* Feature matrix */}
          <CompareSection label="Feature comparison">
            {allFeatures.map(feature => (
              <CompareRow
                key={feature}
                label={feature}
                values={products.map(p => (
                  p.feature_tags.includes(feature)
                    ? <Check size={14} className="text-emerald-500" />
                    : <Minus size={14} className="text-muted-foreground/40" />
                ))}
              />
            ))}
          </CompareSection>
        </div>
      </ScrollArea>
    </div>
  );
}

function CompareSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2 px-1">{label}</div>
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function CompareRow({
  label, values, numericValues, highlight, lowIsGood
}: {
  label: string;
  values: React.ReactNode[];
  numericValues?: number[];
  highlight?: 'highest' | 'lowest';
  lowIsGood?: boolean;
}) {
  const best = numericValues && highlight ? (
    highlight === 'highest' ? Math.max(...numericValues) : Math.min(...numericValues)
  ) : null;

  return (
    <div className="grid border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
      style={{ gridTemplateColumns: `200px repeat(${values.length}, 1fr)` }}>
      <div className="px-4 py-2.5 text-xs text-muted-foreground capitalize font-medium flex items-center">
        {label}
      </div>
      {values.map((v, i) => {
        const isBest = best !== null && numericValues && numericValues[i] === best;
        return (
          <div key={i} className={cn(
            'px-4 py-2.5 flex items-center text-xs',
            isBest ? 'bg-primary/5 font-semibold' : ''
          )}>
            {v}
          </div>
        );
      })}
    </div>
  );
}

import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GitCompare, X, Star, Truck, Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Donut score ring ──────────────────────────────────────────────────────────
function DonutRing({ score, size = 64 }: { score: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = (score / 100) * circumference;
  const color =
    score >= 80 ? '#10b981' :
    score >= 65 ? '#f59e0b' : '#94a3b8';
  const cx = size / 2;
  const cy = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
      {/* track */}
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="currentColor" strokeWidth={6}
        className="text-muted/40" />
      {/* fill */}
      <circle
        cx={cx} cy={cy} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={`${filled} ${circumference - filled}`}
        strokeDashoffset={0}
      />
    </svg>
  );
}

// ─── Radar Chart ──────────────────────────────────────────────────────────────
const SCORE_KEYS = [
  { key: 'relevance_score', label: 'Relevance' },
  { key: 'price_fit_score', label: 'Price' },
  { key: 'rating_quality_score', label: 'Rating' },
  { key: 'review_volume_score', label: 'Reviews' },
  { key: 'sentiment_match_score', label: 'Sentiment' },
  { key: 'delivery_fit_score', label: 'Delivery' },
] as const;

const PALETTE = [
  'hsl(243 75% 59%)',   // indigo
  '#10b981',            // emerald
  '#f59e0b',            // amber
  '#ef4444',            // red
];

function RadarChart({
  products,
  ranked,
}: {
  products: any[];
  ranked: any[];
}) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 110;
  const n = SCORE_KEYS.length;

  // Axis endpoints
  const axes = SCORE_KEYS.map((_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return {
      x: cx + maxR * Math.cos(angle),
      y: cy + maxR * Math.sin(angle),
      angle,
    };
  });

  // Concentric rings at 25%, 50%, 75%, 100%
  const rings = [25, 50, 75, 100];
  function ringPoints(pct: number) {
    return SCORE_KEYS.map((_, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      const r = (pct / 100) * maxR;
      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
    }).join(' ');
  }

  // Data polygon for one product
  function productPoints(product: any) {
    const rp = ranked.find((r) => r?.product.id === product.id);
    return SCORE_KEYS.map(({ key }, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      const val = rp?.score ? ((rp.score as any)[key] ?? 0) : 0;
      const r = (val / 100) * maxR;
      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
    }).join(' ');
  }

  // Label positions — push labels slightly beyond axis endpoints
  const labelR = maxR + 20;
  const labels = SCORE_KEYS.map(({ label }, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const x = cx + labelR * Math.cos(angle);
    const y = cy + labelR * Math.sin(angle);
    const anchor =
      Math.abs(Math.cos(angle)) < 0.1 ? 'middle' :
      Math.cos(angle) < 0 ? 'end' : 'start';
    return { x, y, anchor, label };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="overflow-visible mx-auto"
    >
      {/* Concentric ring grid */}
      {rings.map((pct) => (
        <polygon
          key={pct}
          points={ringPoints(pct)}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.8}
          className="text-border"
        />
      ))}

      {/* Axis spokes */}
      {axes.map((ax, i) => (
        <line
          key={i}
          x1={cx} y1={cy}
          x2={ax.x} y2={ax.y}
          stroke="currentColor"
          strokeWidth={0.8}
          className="text-border"
        />
      ))}

      {/* Data polygons — fill + stroke per product */}
      {products.map((p, pi) => (
        <polygon
          key={p.id}
          points={productPoints(p)}
          fill={PALETTE[pi % PALETTE.length]}
          fillOpacity={0.12}
          stroke={PALETTE[pi % PALETTE.length]}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ))}

      {/* Axis labels */}
      {labels.map(({ x, y, anchor, label }) => (
        <text
          key={label}
          x={x} y={y}
          textAnchor={anchor as any}
          dominantBaseline="middle"
          fontSize={10}
          className="fill-muted-foreground font-medium"
          style={{ fontFamily: 'inherit' }}
        >
          {label}
        </text>
      ))}

      {/* Ring % labels (25/50/75/100) */}
      {rings.map((pct) => {
        const r = (pct / 100) * maxR;
        return (
          <text
            key={pct}
            x={cx + 4}
            y={cy - r + 2}
            fontSize={8}
            className="fill-muted-foreground/60"
            style={{ fontFamily: 'inherit' }}
          >
            {pct}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Main CompareView ─────────────────────────────────────────────────────────
export function CompareView() {
  const { compareIds, clearCompare, toggleCompare, rankedResults, selectProduct, setView } = useApp();

  const ranked = compareIds.map((id) => rankedResults.find((r) => r.product.id === id)).filter(Boolean);
  const products = ranked.map((r) => r!.product);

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

  const allFeatures = [...new Set(products.flatMap((p) => p.feature_tags))].sort();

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
        <div className="p-6 space-y-8 max-w-5xl mx-auto">

          {/* ── Product header cards ─────────────────────────────────────── */}
          <div className={cn(
            'grid gap-3',
            products.length === 2 ? 'grid-cols-2' :
            products.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
          )}>
            {products.map((p, pi) => {
              const rp = ranked.find((r) => r?.product.id === p.id);
              const score = rp?.score;
              const scoreColor =
                !score ? 'text-muted-foreground' :
                score.total >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
                score.total >= 65 ? 'text-amber-500' : 'text-muted-foreground';

              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-border bg-card p-4 flex flex-col items-center text-center relative gap-2"
                  style={{ borderTopColor: PALETTE[pi % PALETTE.length], borderTopWidth: 3 }}
                >
                  <button
                    onClick={() => toggleCompare(p.id)}
                    className="absolute top-2 right-2 p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <X size={12} />
                  </button>

                  {/* Thumbnail / emoji */}
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl overflow-hidden flex-shrink-0"
                    style={{ background: p.image_color + '22' }}
                  >
                    {(p as any).thumbnail
                      ? <img src={(p as any).thumbnail} alt={p.title} className="w-full h-full object-contain" />
                      : p.image_emoji}
                  </div>

                  {/* Name */}
                  <div className="space-y-0.5 w-full">
                    <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{p.brand}</div>
                    <button
                      className="text-xs font-semibold text-foreground hover:text-primary text-left leading-snug w-full line-clamp-2"
                      onClick={() => selectProduct(p.id)}
                    >
                      {p.title}
                    </button>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-foreground">${p.price}</span>
                    {p.original_price && (
                      <span className="text-xs text-muted-foreground line-through">${p.original_price}</span>
                    )}
                  </div>

                  {/* Donut ring + score */}
                  {score ? (
                    <div className="relative flex items-center justify-center">
                      <DonutRing score={score.total} size={64} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={cn('text-sm font-bold leading-none', scoreColor)}>{score.total}</span>
                        <span className="text-[9px] text-muted-foreground leading-tight mt-0.5">score</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground">Not scored</div>
                  )}

                  {score && (
                    <div className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{
                        background: PALETTE[pi % PALETTE.length] + '22',
                        color: PALETTE[pi % PALETTE.length],
                      }}>
                      {score.match_label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Radar Chart ─────────────────────────────────────────────── */}
          {ranked.length >= 2 && (
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-5">Score Radar</div>
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <RadarChart products={products} ranked={ranked} />
                </div>
                {/* Legend */}
                <div className="flex flex-col gap-2">
                  {products.map((p, pi) => {
                    const rp = ranked.find((r) => r?.product.id === p.id);
                    return (
                      <div key={p.id} className="flex items-start gap-2.5">
                        <div
                          className="w-3 h-3 rounded-sm mt-0.5 flex-shrink-0"
                          style={{ background: PALETTE[pi % PALETTE.length] }}
                        />
                        <div>
                          <div className="text-xs font-medium text-foreground leading-tight line-clamp-1">{p.title}</div>
                          {rp?.score && (
                            <div className="flex gap-3 mt-1 flex-wrap">
                              {SCORE_KEYS.map(({ key, label }) => (
                                <span key={key} className="text-[10px] text-muted-foreground">
                                  {label}: <span className="font-medium text-foreground">{(rp.score as any)[key] ?? '—'}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Overview table ───────────────────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-muted/30">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Overview</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-2.5 text-muted-foreground font-medium w-32">Metric</th>
                    {products.map((p, pi) => (
                      <th key={p.id} className="px-4 py-2.5 text-center font-medium text-foreground">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle"
                          style={{ background: PALETTE[pi % PALETTE.length] }}
                        />
                        {p.brand || 'Product ' + (pi + 1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      label: 'Price',
                      render: (p: any) => (
                        <span className="font-semibold">${p.price}</span>
                      ),
                      numeric: (p: any) => p.price,
                      lowIsGood: true,
                    },
                    {
                      label: 'Rating',
                      render: (p: any) => (
                        <span className="flex items-center gap-1 justify-center">
                          <Star size={10} className="text-amber-500 fill-amber-500" />
                          {p.rating}
                        </span>
                      ),
                      numeric: (p: any) => p.rating,
                      lowIsGood: false,
                    },
                    {
                      label: 'Reviews',
                      render: (p: any) => p.review_count.toLocaleString(),
                      numeric: (p: any) => p.review_count,
                      lowIsGood: false,
                    },
                    {
                      label: 'Shipping',
                      render: (p: any) => (
                        <span className="flex items-center gap-1 justify-center">
                          <Truck size={10} className="text-muted-foreground" />
                          {p.shipping_days === 1 ? 'Next day' : `${p.shipping_days}d`}
                        </span>
                      ),
                      numeric: (p: any) => p.shipping_days,
                      lowIsGood: true,
                    },
                  ].map(({ label, render, numeric, lowIsGood }) => {
                    const nums = products.map(numeric);
                    const best = lowIsGood ? Math.min(...nums) : Math.max(...nums);
                    return (
                      <tr key={label} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 text-muted-foreground capitalize font-medium">{label}</td>
                        {products.map((p, pi) => {
                          const isBest = nums[pi] === best;
                          return (
                            <td
                              key={p.id}
                              className={cn(
                                'px-4 py-2.5 text-center',
                                isBest ? 'bg-primary/5 font-semibold' : ''
                              )}
                            >
                              {render(p)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Feature matrix ───────────────────────────────────────────── */}
          {allFeatures.length > 0 && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/30">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Features</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-4 py-2 text-muted-foreground font-medium w-40">Feature</th>
                      {products.map((p, pi) => (
                        <th key={p.id} className="px-4 py-2 text-center font-medium text-foreground">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle"
                            style={{ background: PALETTE[pi % PALETTE.length] }}
                          />
                          {p.brand || 'P' + (pi + 1)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allFeatures.map((feature) => (
                      <tr key={feature} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 text-muted-foreground capitalize">{feature}</td>
                        {products.map((p) => (
                          <td key={p.id} className="px-4 py-2.5 text-center">
                            {p.feature_tags.includes(feature)
                              ? <Check size={14} className="text-emerald-500 mx-auto" />
                              : <Minus size={14} className="text-muted-foreground/40 mx-auto" />
                            }
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </ScrollArea>
    </div>
  );
}

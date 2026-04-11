import { useState } from 'react';
import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bookmark, BookmarkCheck, Star, Truck, GitCompare,
  Download, X, Check, Minus, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/lib/data';

// ── Mini compare popup (no radar chart) ──────────────────────────────────────
const PALETTE = [
  'hsl(243 75% 59%)',
  '#10b981',
  '#f59e0b',
  '#ef4444',
];

function DonutRing({ score, size = 56 }: { score: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circ = 2 * Math.PI * radius;
  const filled = (score / 100) * circ;
  const color = score >= 80 ? '#10b981' : score >= 65 ? '#f59e0b' : '#94a3b8';
  const cx = size / 2, cy = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke="currentColor" strokeWidth={5} className="text-muted/40" />
      <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round"
        strokeDasharray={`${filled} ${circ - filled}`} />
    </svg>
  );
}

function ComparePopup({ products, onClose }: { products: Product[]; onClose: () => void }) {
  const allFeatures = [...new Set(products.flatMap(p => p.feature_tags))].sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 bg-background border border-border rounded-2xl shadow-2xl w-full max-w-3xl mx-4 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-sm font-semibold">Compare saved products</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{products.length} products selected</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-5 space-y-5">
            {/* Product header cards */}
            <div className={cn(
              'grid gap-3',
              products.length === 2 ? 'grid-cols-2' :
              products.length === 3 ? 'grid-cols-3' : 'grid-cols-4'
            )}>
              {products.map((p, pi) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-border bg-card p-3 flex flex-col items-center text-center gap-2"
                  style={{ borderTopColor: PALETTE[pi % PALETTE.length], borderTopWidth: 3 }}
                >
                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 overflow-hidden"
                    style={{ background: p.image_color + '22' }}>
                    {(p as any).thumbnail
                      ? <img src={(p as any).thumbnail} alt={p.title} className="w-full h-full object-contain" />
                      : p.image_emoji}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{p.brand}</div>
                  <div className="text-xs font-semibold text-foreground leading-snug line-clamp-2">{p.title}</div>
                  <div className="text-sm font-bold">${p.price}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star size={10} className="text-amber-500 fill-amber-500" />
                    {p.rating}
                    <span className="text-[10px]">({p.review_count.toLocaleString()})</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Overview table */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-border bg-muted/30">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Overview</span>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-3 py-2 text-muted-foreground font-medium w-24">Metric</th>
                    {products.map((p, pi) => (
                      <th key={p.id} className="px-3 py-2 text-center font-medium text-foreground">
                        <span className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                          style={{ background: PALETTE[pi % PALETTE.length] }} />
                        {p.brand || 'P' + (pi + 1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Price', render: (p: Product) => `$${p.price}`, numeric: (p: Product) => p.price, lowIsGood: true },
                    { label: 'Rating', render: (p: Product) => `${p.rating}★`, numeric: (p: Product) => p.rating, lowIsGood: false },
                    { label: 'Reviews', render: (p: Product) => p.review_count.toLocaleString(), numeric: (p: Product) => p.review_count, lowIsGood: false },
                    { label: 'Ships in', render: (p: Product) => p.shipping_days === 1 ? 'Next day' : `${p.shipping_days}d`, numeric: (p: Product) => p.shipping_days, lowIsGood: true },
                  ].map(({ label, render, numeric, lowIsGood }) => {
                    const nums = products.map(numeric);
                    const best = lowIsGood ? Math.min(...nums) : Math.max(...nums);
                    return (
                      <tr key={label} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                        <td className="px-3 py-2 text-muted-foreground font-medium">{label}</td>
                        {products.map((p, pi) => (
                          <td key={p.id} className={cn('px-3 py-2 text-center', nums[pi] === best && 'bg-primary/5 font-semibold')}>
                            {render(p)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Feature matrix */}
            {allFeatures.length > 0 && (
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-4 py-2.5 border-b border-border bg-muted/30">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Features</span>
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-3 py-2 text-muted-foreground font-medium w-36">Feature</th>
                      {products.map((p, pi) => (
                        <th key={p.id} className="px-3 py-2 text-center font-medium text-foreground">
                          <span className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                            style={{ background: PALETTE[pi % PALETTE.length] }} />
                          {p.brand || 'P' + (pi + 1)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allFeatures.map(feature => (
                      <tr key={feature} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                        <td className="px-3 py-2 text-muted-foreground capitalize">{feature}</td>
                        {products.map(p => (
                          <td key={p.id} className="px-3 py-2 text-center">
                            {p.feature_tags.includes(feature)
                              ? <Check size={13} className="text-emerald-500 mx-auto" />
                              : <Minus size={13} className="text-muted-foreground/40 mx-auto" />
                            }
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

// ── SavedView ─────────────────────────────────────────────────────────────────
export function SavedView() {
  const { savedIds, savedProducts: savedProductMap, toggleSaved, selectProduct, setView } = useApp();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [compareOpen, setCompareOpen] = useState(false);

  const savedProducts = savedIds.map(id => savedProductMap[id]).filter(Boolean);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 4) next.add(id);
      return next;
    });
  };

  const exportList = () => {
    const text = savedProducts.map(p =>
      `${p.title} by ${p.brand}\nPrice: $${p.price} | Rating: ${p.rating}★ | Reviews: ${p.review_count.toLocaleString()}\nRetailers: ${p.retailers.join(', ')}\n`
    ).join('\n---\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'product-matchmaker-shortlist.txt';
    a.click();
  };

  if (savedProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Bookmark size={24} className="text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold mb-1">No saved products</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">
          Click the bookmark icon on any product to save it here for later.
        </p>
        <Button variant="outline" onClick={() => setView('results')} size="sm">
          Browse results
        </Button>
      </div>
    );
  }

  const compareProducts = [...selectedIds].map(id => savedProductMap[id]).filter(Boolean);

  return (
    <>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-base font-semibold">Saved shortlist</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {savedProducts.length} product{savedProducts.length > 1 ? 's' : ''} saved
              {selectedIds.size > 0 && <span className="ml-2 text-primary font-medium">· {selectedIds.size} selected</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.size >= 2 && (
              <Button
                size="sm"
                className="text-xs h-8 gap-1.5"
                onClick={() => setCompareOpen(true)}
                data-testid="button-compare-saved"
              >
                <GitCompare size={12} /> Compare {selectedIds.size}
              </Button>
            )}
            <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={exportList}>
              <Download size={12} /> Export
            </Button>
          </div>
        </div>

        {/* Selection hint */}
        {savedProducts.length >= 2 && selectedIds.size === 0 && (
          <div className="px-6 py-2 bg-primary/5 border-b border-border flex-shrink-0">
            <p className="text-[11px] text-primary/80">
              Select 2–4 products to compare them side by side.
            </p>
          </div>
        )}
        {selectedIds.size === 1 && (
          <div className="px-6 py-2 bg-primary/5 border-b border-border flex-shrink-0">
            <p className="text-[11px] text-primary/80">
              Select 1 more product to enable comparison (up to 4).
            </p>
          </div>
        )}
        {selectedIds.size >= 4 && (
          <div className="px-6 py-2 bg-amber-500/10 border-b border-border flex-shrink-0">
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              Maximum 4 products can be compared at once.
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedProducts.map(p => {
              const isSelected = selectedIds.has(p.id);
              const maxReached = selectedIds.size >= 4 && !isSelected;
              return (
                <div
                  key={p.id}
                  className={cn(
                    'product-card rounded-xl border bg-card p-4 cursor-pointer relative transition-all duration-150',
                    isSelected
                      ? 'border-primary shadow-[0_0_0_2px_hsl(var(--primary)/0.25)]'
                      : 'border-border hover:border-primary/30',
                    maxReached && 'opacity-50 cursor-not-allowed'
                  )}
                  onClick={() => !maxReached && toggleSelect(p.id)}
                  data-testid={`saved-card-${p.id}`}
                >
                  {/* Selection checkbox */}
                  <div
                    className={cn(
                      'absolute top-3 left-3 w-4 h-4 rounded border-2 flex items-center justify-center transition-all',
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'border-muted-foreground/40 bg-background'
                    )}
                  >
                    {isSelected && <Check size={10} className="text-primary-foreground" />}
                  </div>

                  <div className="flex items-start justify-between mb-3 ml-6">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 overflow-hidden"
                      style={{ background: p.image_color + '22' }}>
                      {(p as any).thumbnail
                        ? <img src={(p as any).thumbnail} alt={p.title} className="w-full h-full object-contain" />
                        : p.image_emoji
                      }
                    </div>
                    <div className="flex items-center gap-1">
                      {/* View details */}
                      <button
                        onClick={e => { e.stopPropagation(); selectProduct(p.id); }}
                        className="p-1.5 rounded-md text-muted-foreground hover:bg-muted transition-colors"
                        title="View details"
                      >
                        <ChevronRight size={13} />
                      </button>
                      {/* Remove from saved */}
                      <button
                        onClick={e => { e.stopPropagation(); toggleSaved(p.id); setSelectedIds(prev => { const n = new Set(prev); n.delete(p.id); return n; }); }}
                        className="p-1.5 rounded-md text-primary bg-primary/10 hover:bg-red-50 hover:text-red-500 transition-colors dark:hover:bg-red-950"
                        title="Remove from saved"
                      >
                        <BookmarkCheck size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{p.brand}</div>
                  <h3 className="text-sm font-semibold text-foreground leading-snug mt-0.5 mb-1 line-clamp-2">{p.title}</h3>

                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1">
                      <Star size={10} className="text-amber-500 fill-amber-500" />
                      <span className="text-xs font-medium">{p.rating}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Truck size={10} />
                      <span className="text-[11px]">{p.shipping_days}d ship</span>
                    </div>
                    <span className="text-sm font-bold text-foreground ml-auto">${p.price}</span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {p.feature_tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{tag}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compare popup */}
      {compareOpen && compareProducts.length >= 2 && (
        <ComparePopup products={compareProducts} onClose={() => setCompareOpen(false)} />
      )}
    </>
  );
}

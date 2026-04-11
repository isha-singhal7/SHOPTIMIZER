import { useMemo } from 'react';
import { useApp } from '@/lib/store';
import { RankedProduct } from '@/lib/ranking';
import { Product } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import {
  Search, Bookmark, BookmarkCheck, GitCompare, SlidersHorizontal,
  Star, Truck, ChevronRight, Info, Check, X, TrendingUp, RefreshCw,
  MessageSquare, Award, Ban, Store
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRESET_WEIGHTS, DEFAULT_WEIGHTS } from '@/lib/ranking';

const SORT_OPTIONS = [
  { value: 'match', label: 'Best match' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'reviews', label: 'Most reviewed' },
];

const PRESET_LABELS: Record<string, string> = {
  best_overall: 'Best overall',
  best_value: 'Best value',
  fastest_delivery: 'Fastest delivery',
  highest_quality: 'Highest quality',
  most_reviewed: 'Most reviewed',
};

// All known store names (displayed in results store filter)
const ALL_STORES = [
  'Amazon', 'Walmart', 'Target', 'Best Buy',
  'Costco', 'eBay', 'Etsy', 'Wayfair',
  'Home Depot', 'Chewy',
];

export function ResultsView() {
  const {
    rankedResults, hasSearched, isSearching, searchError, currentQuery, sortBy, setSortBy,
    currentPreset, setPreset, currentWeights, setWeights, savedIds, compareIds,
    toggleSaved, toggleCompare, selectProduct, setView, currentFilters, setFilters
  } = useApp();

  const sortedResults = useMemo(() => {
    if (!rankedResults.length) return [];
    const arr = [...rankedResults];
    switch (sortBy) {
      case 'price_asc': return arr.sort((a, b) => a.product.price - b.product.price);
      case 'price_desc': return arr.sort((a, b) => b.product.price - a.product.price);
      case 'rating': return arr.sort((a, b) => b.product.rating - a.product.rating);
      case 'reviews': return arr.sort((a, b) => b.product.review_count - a.product.review_count);
      default: return arr;
    }
  }, [rankedResults, sortBy]);

  if (isSearching) return <SearchingState />;

  if (searchError) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950 flex items-center justify-center mb-4">
          <X size={24} className="text-red-500" />
        </div>
        <h2 className="text-base font-semibold mb-1">Search failed</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">{searchError}</p>
        <Button variant="outline" onClick={() => setView('discover')} size="sm">
          Try again
        </Button>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <Search size={24} className="text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold mb-1">Start your search</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">
          Head to Discover to enter your query and find the best products for your needs.
        </p>
        <Button variant="outline" onClick={() => setView('discover')} size="sm">
          Go to Discover
        </Button>
      </div>
    );
  }

  if (hasSearched && rankedResults.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <X size={24} className="text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold mb-1">No matches found</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">
          Try adjusting your filters, broadening your price range, or changing the category.
        </p>
        <Button variant="outline" onClick={() => setView('discover')} size="sm">
          Refine search
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Left: Results */}
      <div className="flex-1 overflow-y-auto min-w-0">
        {/* Results header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-6 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium truncate block">
              {sortedResults.length} results
              {currentQuery && <span className="text-muted-foreground font-normal"> for "{currentQuery.length > 50 ? currentQuery.slice(0, 50) + '…' : currentQuery}"</span>}
            </span>
          </div>
          <Select value={sortBy} onValueChange={v => setSortBy(v as any)}>
            <SelectTrigger className="h-8 text-xs w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Product list */}
        <div className="px-6 py-4 space-y-3">
          {sortedResults.map((rp, idx) => (
            <ProductCard
              key={rp.product.id}
              rp={rp}
              rank={idx + 1}
              isSaved={savedIds.includes(rp.product.id)}
              inCompare={compareIds.includes(rp.product.id)}
              onSave={() => toggleSaved(rp.product.id)}
              onCompare={() => toggleCompare(rp.product.id)}
              onOpen={() => selectProduct(rp.product.id)}
            />
          ))}
        </div>
      </div>

      {/* Right: Ranking controls */}
      <aside className="w-64 flex-shrink-0 border-l border-border overflow-y-auto p-5 space-y-5">
        {/* Store filter */}
        <StoreFilter
          activeSites={currentFilters.includeSites ?? []}
          excludeSites={currentFilters.excludeSites ?? []}
          onToggle={(store, mode) => {
            const inc = currentFilters.includeSites ?? [];
            const exc = currentFilters.excludeSites ?? [];
            if (mode === 'include') {
              const newExc = exc.filter(s => s !== store);
              setFilters({
                includeSites: inc.includes(store) ? inc.filter(s => s !== store) : [...inc, store],
                excludeSites: newExc,
              });
            } else {
              const newInc = inc.filter(s => s !== store);
              setFilters({
                excludeSites: exc.includes(store) ? exc.filter(s => s !== store) : [...exc, store],
                includeSites: newInc,
              });
            }
          }}
          onReset={() => setFilters({ includeSites: [], excludeSites: [] })}
        />
        <div className="border-t border-border pt-5">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Ranking preset</h3>
          <div className="space-y-1">
            {Object.entries(PRESET_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPreset(key)}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-md text-xs transition-colors',
                  currentPreset === key
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
                data-testid={`preset-${key}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-5">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Fine-tune weights</h3>
          <div className="space-y-4">
            {[
              { key: 'relevance', label: 'Relevance' },
              { key: 'price_fit', label: 'Price fit' },
              { key: 'delivery_fit', label: 'Delivery speed' },
              { key: 'rating_quality', label: 'Rating quality' },
              { key: 'review_volume', label: 'Review volume' },
              { key: 'sentiment_match', label: 'Sentiment match' },
            ].map(({ key, label }) => (
              <div key={key}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-medium text-foreground">{(currentWeights as any)[key]}</span>
                </div>
                <Slider
                  value={[(currentWeights as any)[key]]}
                  min={0} max={60} step={5}
                  onValueChange={([v]) => setWeights({ [key]: v })}
                  className="cursor-pointer"
                  data-testid={`slider-weight-${key}`}
                />
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full mt-4 text-xs h-8"
            onClick={() => { setPreset('best_overall'); }}
          >
            <RefreshCw size={12} className="mr-1.5" />
            Reset weights
          </Button>
        </div>

        {/* Compare tray */}
        {compareIds.length > 0 && (
          <div className="border-t border-border pt-5">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Compare ({compareIds.length}/4)
            </h3>
            <Button
              size="sm"
              className="w-full text-xs h-8"
              onClick={() => setView('compare')}
              disabled={compareIds.length < 2}
            >
              <GitCompare size={12} className="mr-1.5" />
              {compareIds.length < 2 ? 'Add 1 more to compare' : 'View comparison'}
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}

// ── STORE FILTER (Results sidebar) ──────────────────────────────────────────

interface StoreFilterProps {
  activeSites: string[];
  excludeSites: string[];
  onToggle: (store: string, mode: 'include' | 'exclude') => void;
  onReset: () => void;
}

function StoreFilter({ activeSites, excludeSites, onToggle, onReset }: StoreFilterProps) {
  const hasOverride = activeSites.length > 0 || excludeSites.length > 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Store size={11} /> Stores
        </h3>
        {hasOverride && (
          <button
            onClick={onReset}
            className="text-[10px] text-muted-foreground hover:text-foreground underline"
          >
            Reset
          </button>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground mb-2 leading-snug">
        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Click</span> to include only,{' '}
        <span className="text-red-500 font-medium">right-click</span> to exclude.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {ALL_STORES.map(store => {
          const isActive = activeSites.includes(store);
          const isExcluded = excludeSites.includes(store);
          return (
            <button
              key={store}
              onClick={() => onToggle(store, 'include')}
              onContextMenu={e => { e.preventDefault(); onToggle(store, 'exclude'); }}
              title={isActive ? `Only: ${store}` : isExcluded ? `Excluded: ${store}` : `Click: include only · Right-click: exclude`}
              className={cn(
                'text-[10px] px-2 py-0.5 rounded-full border transition-all',
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-medium'
                  : isExcluded
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-500 dark:text-red-400 font-medium line-through opacity-60'
                    : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              )}
              data-testid={`result-store-${store.replace(/\s+/g, '-').toLowerCase()}`}
            >
              {isActive && <Check size={9} className="inline mr-0.5" />}
              {isExcluded && <Ban size={9} className="inline mr-0.5" />}
              {store}
            </button>
          );
        })}
      </div>
      {activeSites.length > 0 && (
        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1.5">
          Showing: {activeSites.join(', ')}
        </p>
      )}
      {excludeSites.length > 0 && (
        <p className="text-[10px] text-red-500 mt-0.5">
          Excluded: {excludeSites.join(', ')}
        </p>
      )}
    </div>
  );
}

// ── PRODUCT CARD ──────────────────────────────────────────────────────────────

interface ProductCardProps {
  rp: RankedProduct;
  rank: number;
  isSaved: boolean;
  inCompare: boolean;
  onSave: () => void;
  onCompare: () => void;
  onOpen: () => void;
}

function ProductCard({ rp, rank, isSaved, inCompare, onSave, onCompare, onOpen }: ProductCardProps) {
  const { product, score } = rp;
  const matchColor = score.total >= 80 ? 'text-emerald-600 dark:text-emerald-400' : score.total >= 65 ? 'text-amber-500' : 'text-muted-foreground';
  const matchBg = score.total >= 80 ? 'bg-emerald-50 dark:bg-emerald-950' : score.total >= 65 ? 'bg-amber-50 dark:bg-amber-950' : 'bg-muted';

  return (
    <div
      className="product-card rounded-xl border border-border bg-card overflow-hidden cursor-pointer"
      onClick={onOpen}
      data-testid={`card-product-${product.id}`}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Rank + image/emoji */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="text-[11px] font-semibold text-muted-foreground rank-badge">#{rank}</div>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden"
              style={{ background: product.image_color + '22' }}>
              {(product as any).thumbnail
                ? <img src={(product as any).thumbnail} alt={product.title} className="w-full h-full object-contain" />
                : product.image_emoji
              }
            </div>
          </div>

          {/* Main info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{product.brand}</span>
                  {product.is_bestseller && (
                    <Badge variant="secondary" className="text-[9px] h-4 px-1.5">Bestseller</Badge>
                  )}
                  {product.is_editors_pick && (
                    <Badge variant="secondary" className="text-[9px] h-4 px-1.5">Editor's Pick</Badge>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-foreground leading-snug">{product.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{product.summary}</p>
              </div>

              {/* Match score */}
              <div className={cn('flex flex-col items-center justify-center rounded-lg w-16 h-14 flex-shrink-0', matchBg)}>
                <span className={cn('text-xl font-bold leading-none', matchColor)}>{score.total}</span>
                <span className={cn('text-[9px] font-medium mt-0.5', matchColor)}>
                  {score.match_label}
                </span>
              </div>
            </div>

            {/* Metrics row */}
            <div className="flex items-center gap-4 mt-2.5 flex-wrap">
              <div className="flex items-center gap-1">
                <Star size={11} className="text-amber-500 fill-amber-500" />
                <span className="text-xs font-medium">{product.rating}</span>
                <span className="text-[11px] text-muted-foreground">({product.review_count.toLocaleString()})</span>
              </div>
              <div className="flex items-center gap-1">
                <Truck size={11} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {product.shipping_days <= 1 ? 'Next day' : `${product.shipping_days} day${product.shipping_days > 1 ? 's' : ''}`}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-foreground">${product.price}</span>
                {product.original_price && (
                  <span className="text-[11px] text-muted-foreground line-through">${product.original_price}</span>
                )}
              </div>
            </div>

            {/* Score bars */}
            <div className="mt-3 grid grid-cols-3 gap-x-4 gap-y-1.5">
              {[
                { label: 'Relevance', val: score.relevance_score },
                { label: 'Price fit', val: score.price_fit_score },
                { label: 'Rating', val: score.rating_quality_score },
                { label: 'Reviews', val: score.review_volume_score },
                { label: 'Sentiment', val: score.sentiment_match_score },
                { label: 'Delivery', val: score.delivery_fit_score },
              ].map(({ label, val }) => (
                <div key={label}>
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium">{val}</span>
                  </div>
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary/70 transition-all duration-700"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-1 mt-2.5">
              {product.feature_tags.slice(0, 5).map(tag => (
                <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border" onClick={e => e.stopPropagation()}>
          <div className="text-xs text-muted-foreground flex-1">
            {product.retailers.slice(0, 2).join(' · ')}
            {product.retailers.length > 2 && ` +${product.retailers.length - 2}`}
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onSave}
                  className={cn('p-1.5 rounded-md transition-colors', isSaved ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}
                  data-testid={`button-save-${product.id}`}
                >
                  {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">{isSaved ? 'Remove from saved' : 'Save product'}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onCompare}
                  className={cn('p-1.5 rounded-md transition-colors', inCompare ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}
                  data-testid={`button-compare-${product.id}`}
                >
                  <GitCompare size={14} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">{inCompare ? 'Remove from compare' : 'Add to compare'}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button size="sm" variant="outline" className="h-7 text-xs px-3 gap-1" onClick={onOpen} data-testid={`button-details-${product.id}`}>
            Details <ChevronRight size={11} />
          </Button>
          {(product as any).product_link && (
            <Button
              size="sm"
              variant="default"
              className="h-7 text-xs px-3"
              onClick={e => { e.stopPropagation(); window.open((product as any).product_link, '_blank', 'noopener'); }}
              data-testid={`button-buy-${product.id}`}
            >
              Buy
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchingState() {
  return (
    <div className="px-6 py-4 space-y-3">
      <div className="sticky top-0 z-10 bg-background/95 border-b border-border px-6 py-3 -mx-6 -mt-4 mb-4 flex items-center gap-3">
        <div className="h-5 skeleton w-48 rounded" />
        <div className="ml-auto h-8 skeleton w-36 rounded" />
      </div>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="skeleton h-3 w-5 rounded" />
              <div className="skeleton w-12 h-12 rounded-lg" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-20 rounded" />
              <div className="skeleton h-4 w-64 rounded" />
              <div className="skeleton h-3 w-full rounded" />
              <div className="skeleton h-3 w-3/4 rounded" />
              <div className="grid grid-cols-3 gap-4 mt-3">
                {[...Array(6)].map((_, j) => (
                  <div key={j} className="skeleton h-3 rounded" />
                ))}
              </div>
            </div>
            <div className="skeleton w-16 h-14 rounded-lg flex-shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

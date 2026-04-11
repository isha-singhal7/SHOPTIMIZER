import { useState } from 'react';
import { useApp } from '@/lib/store';
import { STARTER_QUERIES, CATEGORY_META, Category } from '@/lib/data';
import { Audience } from '@/lib/ranking';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp, Sparkles, Clock, ArrowRight, Check, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';

// All stores surfaced in the filter UI
const KNOWN_STORES = [
  'Amazon', 'Walmart', 'Target', 'Best Buy',
  'Costco', 'eBay', 'Etsy', 'Wayfair',
  'Home Depot', 'Chewy',
];

export function DiscoverView() {
  const { currentQuery, setQuery, currentFilters, setFilters, runSearch, isSearching, searchHistory, filtersExpanded, setFiltersExpanded } = useApp();
  const [inputValue, setInputValue] = useState(currentQuery);

  const handleSearch = () => {
    if (!inputValue.trim()) return;
    setQuery(inputValue);
    setTimeout(runSearch, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleStarterQuery = (q: string, cat: Category) => {
    setInputValue(q);
    setQuery(q);
    setFilters({ category: cat });
    setTimeout(runSearch, 50);
  };

  const handleHistoryQuery = (q: string) => {
    setInputValue(q);
    setQuery(q);
    setTimeout(runSearch, 50);
  };

  const hasActiveFilters = !!(
    currentFilters.category ||
    currentFilters.audience ||
    currentFilters.minPrice !== undefined ||
    currentFilters.maxPrice !== undefined ||
    currentFilters.maxShippingDays !== undefined ||
    currentFilters.includeSites?.length ||
    currentFilters.excludeSites?.length
  );

  return (
    <div className="min-h-full flex flex-col">

      {/* ── How-to strip ─────────────────────────────────────────────────── */}
      <div className="px-8 pt-7 pb-2">
        <div className="max-w-2xl">
          <div className="flex items-stretch gap-0 rounded-xl border border-border bg-card overflow-hidden">
            {[
              { num: '1', title: 'Describe what you need', detail: 'Type in plain language — include budget, use case, or any must-haves.' },
              { num: '2', title: 'Set filters (optional)', detail: 'Narrow by price, delivery speed, store, or minimum rating.' },
              { num: '3', title: 'Browse & save results', detail: 'Click Details for the full breakdown, Save to shortlist, or Compare side-by-side.' },
            ].map((step, i, arr) => (
              <div
                key={step.num}
                className={cn(
                  'flex-1 px-4 py-3',
                  i < arr.length - 1 && 'border-r border-border'
                )}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-4 h-4 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">{step.num}</span>
                  <span className="text-xs font-semibold text-foreground">{step.title}</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="px-8 pt-6 pb-5">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">AI-Powered Product Discovery</span>
          </div>
          <h1 className="text-xl font-semibold text-foreground mb-0.5">What are you looking for?</h1>
          <p className="text-sm text-muted-foreground">
            Describe what you need — we'll rank real listings by reviews, ratings, and value.
          </p>
        </div>
      </div>

      {/* ── Search area ──────────────────────────────────────────────────── */}
      <div className="px-8 pb-6">
        <div className="max-w-2xl">
          <div
            className="relative search-input rounded-xl border-2 border-border bg-card transition-all duration-200 focus-within:border-primary/50"
            style={{ boxShadow: '0 2px 8px hsl(var(--foreground) / 0.04)' }}
          >
            <div className="flex items-start gap-3 p-4">
              <Search size={16} className="text-muted-foreground mt-1 flex-shrink-0" />
              <textarea
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. noise-cancelling headphones under $200 for long flights..."
                className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none min-h-[48px] leading-relaxed"
                rows={2}
                data-testid="input-search-query"
              />
            </div>

            {/* Filter chips row */}
            <div className="filter-chips-row border-t border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
              <CategoryChip
                value={currentFilters.category}
                onChange={cat => setFilters({ category: cat })}
              />
              <AudienceChip
                value={currentFilters.audience}
                onChange={aud => setFilters({ audience: aud })}
              />
              <PriceChip
                min={currentFilters.minPrice}
                max={currentFilters.maxPrice}
                onChange={(min, max) => setFilters({ minPrice: min, maxPrice: max })}
              />
              <DeliveryChip
                value={currentFilters.maxShippingDays}
                onChange={days => setFilters({ maxShippingDays: days })}
              />
              <button
                onClick={() => setFiltersExpanded(!filtersExpanded)}
                className={cn(
                  'flex items-center gap-1 text-xs transition-colors ml-auto',
                  filtersExpanded || hasActiveFilters
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                data-testid="button-toggle-filters"
              >
                <SlidersHorizontal size={12} />
                More filters
                {filtersExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>
          </div>

          {/* Advanced filters panel */}
          {filtersExpanded && (
            <div className="mt-3 rounded-xl border border-border bg-card p-5 space-y-5 view-enter">
              <AdvancedFilters />
            </div>
          )}

          <div className="flex items-center gap-3 mt-4">
            <Button
              onClick={handleSearch}
              disabled={!inputValue.trim() || isSearching}
              className="px-6"
              data-testid="button-search"
            >
              {isSearching ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search size={14} />
                  Find matches
                </span>
              )}
            </Button>
            {(inputValue || hasActiveFilters) && (
              <button
                onClick={() => {
                  setInputValue('');
                  setQuery('');
                  setFilters({
                    category: undefined,
                    audience: undefined,
                    minPrice: undefined,
                    maxPrice: undefined,
                    maxShippingDays: undefined,
                    includeSites: undefined,
                    excludeSites: undefined,
                  });
                }}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <X size={12} /> Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Starter prompts ──────────────────────────────────────────────── */}
      <div className="px-8 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Try a sample query</p>
          <div className="space-y-2">
            {STARTER_QUERIES.map(({ query, category }) => (
              <button
                key={query}
                onClick={() => handleStarterQuery(query, category)}
                className="w-full flex items-center gap-3 text-left px-4 py-3 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all duration-150 group"
                data-testid={`button-starter-${category}`}
              >
                <span className="text-lg">{CATEGORY_META[category].icon}</span>
                <span className="text-sm text-foreground flex-1">{query}</span>
                <ArrowRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Search history ───────────────────────────────────────────────── */}
      {searchHistory.length > 0 && (
        <div className="px-8 pb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={11} /> Recent searches
            </p>
            <div className="flex flex-wrap gap-2">
              {searchHistory.slice(0, 6).map((h, i) => (
                <button
                  key={i}
                  onClick={() => handleHistoryQuery(h.query)}
                  className="text-xs px-3 py-1.5 rounded-full border border-border bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {h.query.length > 40 ? h.query.slice(0, 40) + '…' : h.query}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Category browse ──────────────────────────────────────────────── */}
      <div className="px-8 pb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Browse by category</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(CATEGORY_META).map(([id, meta]) => (
              <button
                key={id}
                onClick={() => {
                  setFilters({ category: id as Category });
                  setInputValue(meta.description);
                  setQuery(meta.description);
                  setTimeout(runSearch, 50);
                }}
                className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all duration-150 text-left"
                data-testid={`button-category-${id}`}
              >
                <span className="text-base">{meta.icon}</span>
                <span className="text-sm font-medium text-foreground">{meta.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FILTER CHIPS ────────────────────────────────────────────────────────────

function CategoryChip({ value, onChange }: { value?: Category; onChange: (c?: Category) => void }) {
  return (
    <Select value={value ?? 'all'} onValueChange={v => onChange(v === 'all' ? undefined : v as Category)}>
      <SelectTrigger className={cn('h-7 text-xs border-dashed gap-1.5 w-auto min-w-0', value && 'filter-chip-active border-solid')}>
        <SelectValue placeholder="All categories" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All categories</SelectItem>
        {Object.entries(CATEGORY_META).map(([id, meta]) => (
          <SelectItem key={id} value={id}>{meta.icon} {meta.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const AUDIENCE_OPTIONS: { value: Audience; label: string }[] = [
  { value: 'womens', label: "Women's" },
  { value: 'mens', label: "Men's" },
  { value: 'unisex', label: 'Unisex' },
  { value: 'girls', label: "Girls'" },
  { value: 'boys', label: "Boys'" },
  { value: 'baby', label: 'Baby' },
  { value: 'toddler', label: 'Toddler' },
  { value: 'kids', label: 'Kids' },
  { value: 'teen', label: 'Teen' },
];

function AudienceChip({ value, onChange }: { value?: Audience; onChange: (a?: Audience) => void }) {
  const label = value ? AUDIENCE_OPTIONS.find(o => o.value === value)?.label ?? 'For...' : 'For...';
  return (
    <Select value={value ?? 'all'} onValueChange={v => onChange(v === 'all' ? undefined : v as Audience)}>
      <SelectTrigger className={cn('h-7 text-xs border-dashed gap-1.5 w-auto min-w-0', value && 'filter-chip-active border-solid')}>
        <SelectValue>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">For anyone</SelectItem>
        {AUDIENCE_OPTIONS.map(o => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PriceChip({ min, max, onChange }: { min?: number; max?: number; onChange: (min?: number, max?: number) => void }) {
  const [open, setOpen] = useState(false);
  const label = min || max ? `$${min ?? 0}–${max ? `$${max}` : '∞'}` : 'Any price';
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className={cn('flex items-center gap-1 h-7 px-2.5 text-xs rounded-md border border-dashed transition-colors',
          (min || max) ? 'filter-chip-active border-solid' : 'border-border text-muted-foreground hover:text-foreground'
        )}
      >
        {label}
        <ChevronDown size={10} />
      </button>
      {open && (
        <div className="absolute top-9 left-0 z-50 bg-popover border border-border rounded-lg p-4 w-56 shadow-lg">
          <p className="text-xs font-medium mb-3">Price range</p>
          <div className="flex gap-2 mb-3">
            <input
              type="number" placeholder="Min" value={min ?? ''} min={0}
              onChange={e => onChange(e.target.value ? +e.target.value : undefined, max)}
              className="w-full text-xs border border-border rounded px-2 py-1.5 bg-background"
            />
            <input
              type="number" placeholder="Max" value={max ?? ''} min={0}
              onChange={e => onChange(min, e.target.value ? +e.target.value : undefined)}
              className="w-full text-xs border border-border rounded px-2 py-1.5 bg-background"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[['Under $50', 0, 50], ['Under $100', 0, 100], ['$100–250', 100, 250], ['$250–500', 250, 500], ['$500–1k', 500, 1000], ['$1k+', 1000, undefined]].map(([label, mn, mx]) => (
              <button key={label as string}
                onClick={() => { onChange(mn as number, mx as number | undefined); setOpen(false); }}
                className="text-[10px] px-2 py-1.5 rounded border border-border hover:bg-muted text-center">
                {label}
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="w-full mt-2 h-7 text-xs" onClick={() => { onChange(undefined, undefined); setOpen(false); }}>
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}

function DeliveryChip({ value, onChange }: { value?: number; onChange: (days?: number) => void }) {
  const OPTS = [
    { label: 'Any delivery', days: undefined },
    { label: 'Same day', days: 0 },
    { label: 'Next day', days: 1 },
    { label: '2 days', days: 2 },
    { label: '5 days', days: 5 },
  ];
  const label = OPTS.find(o => o.days === value)?.label ?? 'Any delivery';
  return (
    <Select value={String(value ?? 'any')} onValueChange={v => onChange(v === 'any' ? undefined : +v)}>
      <SelectTrigger className={cn('h-7 text-xs border-dashed gap-1.5 w-auto min-w-0', value !== undefined && 'filter-chip-active border-solid')}>
        <SelectValue>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {OPTS.map(({ label, days }) => (
          <SelectItem key={label} value={String(days ?? 'any')}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ── ADVANCED FILTERS ────────────────────────────────────────────────────────

function AdvancedFilters() {
  const { currentFilters, setFilters } = useApp();
  const includeSites = currentFilters.includeSites ?? [];
  const excludeSites = currentFilters.excludeSites ?? [];

  const toggleStore = (store: string, mode: 'include' | 'exclude') => {
    if (mode === 'include') {
      const newExclude = excludeSites.filter(s => s !== store); // can't be in both
      if (includeSites.includes(store)) {
        setFilters({ includeSites: includeSites.filter(s => s !== store), excludeSites: newExclude });
      } else {
        setFilters({ includeSites: [...includeSites, store], excludeSites: newExclude });
      }
    } else {
      const newInclude = includeSites.filter(s => s !== store);
      if (excludeSites.includes(store)) {
        setFilters({ excludeSites: excludeSites.filter(s => s !== store), includeSites: newInclude });
      } else {
        setFilters({ excludeSites: [...excludeSites, store], includeSites: newInclude });
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Rating + review volume */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Minimum rating</label>
          <Select value={String(currentFilters.minRating ?? '0')} onValueChange={v => setFilters({ minRating: +v || undefined })}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any rating" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any rating</SelectItem>
              <SelectItem value="3.5">3.5+ stars</SelectItem>
              <SelectItem value="4">4.0+ stars</SelectItem>
              <SelectItem value="4.5">4.5+ stars</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Min. review count</label>
          <Select value={String(currentFilters.minReviewCount ?? '0')} onValueChange={v => setFilters({ minReviewCount: +v || undefined })}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Any volume" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any volume</SelectItem>
              <SelectItem value="50">50+ reviews</SelectItem>
              <SelectItem value="100">100+ reviews</SelectItem>
              <SelectItem value="500">500+ reviews</SelectItem>
              <SelectItem value="2000">2,000+ reviews</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Store filter */}
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Shopping stores</label>
        <p className="text-[11px] text-muted-foreground mb-2.5">
          Click once to <span className="text-emerald-600 dark:text-emerald-400 font-medium">include only</span> selected stores, or right-click / double-click to <span className="text-red-500 font-medium">exclude</span> them.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {KNOWN_STORES.map(store => {
            const isIncluded = includeSites.includes(store);
            const isExcluded = excludeSites.includes(store);
            return (
              <button
                key={store}
                onClick={() => toggleStore(store, 'include')}
                onContextMenu={e => { e.preventDefault(); toggleStore(store, 'exclude'); }}
                className={cn(
                  'flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border transition-all',
                  isIncluded
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-medium'
                    : isExcluded
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-600 dark:text-red-400 font-medium line-through opacity-70'
                      : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                )}
                title={isIncluded ? `Only show ${store} results` : isExcluded ? `Excluding ${store}` : `Click to include only ${store} · Right-click to exclude`}
                data-testid={`store-filter-${store.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {isIncluded && <Check size={10} className="flex-shrink-0" />}
                {isExcluded && <Ban size={10} className="flex-shrink-0" />}
                {store}
              </button>
            );
          })}
        </div>
        {(includeSites.length > 0 || excludeSites.length > 0) && (
          <div className="flex items-center gap-3 mt-2.5">
            {includeSites.length > 0 && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                Only: {includeSites.join(', ')}
              </span>
            )}
            {excludeSites.length > 0 && (
              <span className="text-[11px] text-red-500">
                Excluding: {excludeSites.join(', ')}
              </span>
            )}
            <button
              onClick={() => setFilters({ includeSites: [], excludeSites: [] })}
              className="text-[11px] text-muted-foreground hover:text-foreground underline ml-auto"
            >
              Reset stores
            </button>
          </div>
        )}
      </div>

      {/* Dealbreakers + required features */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">
            Dealbreakers <span className="font-normal">(comma-separated)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. loud, peeling, connectivity issues"
            value={currentFilters.dealbreakers?.join(', ') ?? ''}
            onChange={e => setFilters({ dealbreakers: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(Boolean) : undefined })}
            className="w-full text-xs border border-border rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">
            Required features <span className="font-normal">(comma-separated)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. USB-C, waterproof, wireless"
            value={currentFilters.requiredFeatures?.join(', ') ?? ''}
            onChange={e => setFilters({ requiredFeatures: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(Boolean) : undefined })}
            className="w-full text-xs border border-border rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>
    </div>
  );
}

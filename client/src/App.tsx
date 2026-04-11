import { useState, useCallback, useMemo } from 'react';
import { Router, Route, Switch } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import { Toaster } from '@/components/ui/toaster';
import { AppContext, AppState, AppActions, INITIAL_STATE, INITIAL_FILTERS } from '@/lib/store';
import { SearchFilters, RankingWeights, DEFAULT_WEIGHTS, PRESET_WEIGHTS, rankProductsList, RankedProduct, parseQuery } from '@/lib/ranking';
import { Product, Category } from '@/lib/data';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AppShell } from '@/components/AppShell';
import { apiRequest } from '@/lib/queryClient';

export default function App() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);

  const setQuery = useCallback((q: string) => {
    setState(prev => ({ ...prev, currentQuery: q, currentFilters: { ...prev.currentFilters, query: q } }));
  }, []);

  const setFilters = useCallback((f: Partial<SearchFilters>) => {
    setState(prev => ({ ...prev, currentFilters: { ...prev.currentFilters, ...f } }));
  }, []);

  const setWeights = useCallback((w: Partial<RankingWeights>) => {
    setState(prev => ({ ...prev, currentWeights: { ...prev.currentWeights, ...w } }));
  }, []);

  const setPreset = useCallback((preset: string) => {
    const weights = PRESET_WEIGHTS[preset] ?? DEFAULT_WEIGHTS;
    setState(prev => ({ ...prev, currentPreset: preset, currentWeights: weights }));
  }, []);

  const setSearching = useCallback((v: boolean) => {
    setState(prev => ({ ...prev, isSearching: v }));
  }, []);

  const runSearch = useCallback(() => {
    setState(prev => {
      const query = prev.currentQuery.trim();
      if (!query) return prev;

      let filters: SearchFilters = { ...prev.currentFilters, query };
      const weights = prev.currentWeights;

      // Auto-detect category from query if not already set
      const parsed = parseQuery(query);
      if (!filters.category && parsed.category) {
        filters = { ...filters, category: parsed.category };
      }

      // Build audience-aware query: prepend audience keyword to improve Serpapi results
      const AUDIENCE_PREFIXES: Record<string, string> = {
        womens: "women's", mens: "men's", unisex: 'unisex', girls: "girls'",
        boys: "boys'", baby: 'baby', toddler: 'toddler', kids: 'kids', teen: 'teen',
      };
      const audiencePrefix = filters.audience ? AUDIENCE_PREFIXES[filters.audience] : '';
      const enrichedQuery = audiencePrefix && !query.toLowerCase().includes(audiencePrefix)
        ? `${audiencePrefix} ${query}` : query;

      // Build query params for the API
      const params = new URLSearchParams({ q: enrichedQuery, num: '20' });
      if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
      if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
      if (filters.maxShippingDays !== undefined) params.set('maxDays', String(filters.maxShippingDays));
      if (filters.includeSites?.length) params.set('includeSites', filters.includeSites.join(','));
      if (filters.excludeSites?.length) params.set('excludeSites', filters.excludeSites.join(','));

      // Fire the async fetch outside of setState
      const fetchAndRank = async () => {
        try {
          const res = await apiRequest('GET', `/api/search?${params.toString()}`);
          const data = await res.json();

          if (data.error) throw new Error(data.error);

          // Cast the raw server products to our Product type (they match the shape)
          const products = (data.products ?? []) as Product[];

          // Run the ranking engine over the real results
          const ranked: RankedProduct[] = rankProductsList(products, filters, weights);

          const historyEntry = {
            query,
            category: filters.category as Category | undefined,
            timestamp: new Date(),
          };

          setState(s => ({
            ...s,
            isSearching: false,
            hasSearched: true,
            searchError: null,
            rankedResults: ranked,
            activeView: 'results',
            // Persist the auto-detected category back into the filter UI
            currentFilters: { ...s.currentFilters, ...filters },
            searchHistory: [
              historyEntry,
              ...s.searchHistory.filter(h => h.query !== query),
            ].slice(0, 10),
          }));
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Search failed. Please try again.';
          setState(s => ({
            ...s,
            isSearching: false,
            hasSearched: true,
            searchError: msg,
            rankedResults: [],
            activeView: 'results',
          }));
        }
      };

      fetchAndRank();

      return { ...prev, isSearching: true, searchError: null };
    });
  }, []);

  const setView = useCallback((view: AppState['activeView']) => {
    setState(prev => ({ ...prev, activeView: view }));
  }, []);

  const selectProduct = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, selectedProductId: id }));
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setState(prev => {
      const has = prev.compareIds.includes(id);
      if (has) return { ...prev, compareIds: prev.compareIds.filter(x => x !== id) };
      if (prev.compareIds.length >= 4) return prev;
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setState(prev => {
      const has = prev.savedIds.includes(id);
      if (has) {
        const { [id]: _removed, ...rest } = prev.savedProducts;
        return { ...prev, savedIds: prev.savedIds.filter(x => x !== id), savedProducts: rest };
      }
      // Find product in current ranked results to store the full object
      const product = prev.rankedResults.find(r => r.product.id === id)?.product;
      const newSavedProducts = product
        ? { ...prev.savedProducts, [id]: product }
        : prev.savedProducts;
      return { ...prev, savedIds: [...prev.savedIds, id], savedProducts: newSavedProducts };
    });
  }, []);

  const clearCompare = useCallback(() => {
    setState(prev => ({ ...prev, compareIds: [] }));
  }, []);

  const setFiltersExpanded = useCallback((v: boolean) => {
    setState(prev => ({ ...prev, filtersExpanded: v }));
  }, []);

  const setSortBy = useCallback((s: AppState['sortBy']) => {
    setState(prev => ({ ...prev, sortBy: s }));
  }, []);

  const clearFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentFilters: { ...INITIAL_FILTERS, query: prev.currentQuery, includeSites: undefined, excludeSites: undefined },
    }));
  }, []);

  const ctx = useMemo(() => ({
    ...state,
    setQuery,
    setFilters,
    setWeights,
    setPreset,
    runSearch,
    setView,
    selectProduct,
    toggleCompare,
    toggleSaved,
    clearCompare,
    setFiltersExpanded,
    setSortBy,
    clearFilters,
    setSearching,
  }), [state, setQuery, setFilters, setWeights, setPreset, runSearch, setView, selectProduct, toggleCompare, toggleSaved, clearCompare, setFiltersExpanded, setSortBy, clearFilters, setSearching]);

  return (
    <ThemeProvider>
      <AppContext.Provider value={ctx}>
        <Router hook={useHashLocation}>
          <AppShell />
        </Router>
        <Toaster />
      </AppContext.Provider>
    </ThemeProvider>
  );
}

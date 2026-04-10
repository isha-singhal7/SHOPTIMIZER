import { useState, useCallback, useMemo, useEffect } from 'react';
import { Router, Route, Switch } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import { Toaster } from '@/components/ui/toaster';
import { AppContext, AppState, AppActions, INITIAL_STATE, INITIAL_FILTERS } from '@/lib/store';
import { SearchFilters, RankingWeights, DEFAULT_WEIGHTS, PRESET_WEIGHTS, rankProducts, RankedProduct } from '@/lib/ranking';
import { Category } from '@/lib/data';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AppShell } from '@/components/AppShell';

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
      const filters = { ...prev.currentFilters, query: prev.currentQuery };
      setSearching(true);

      // Simulate async search with brief delay for UX
      setTimeout(() => {
        const results = rankProducts(filters, prev.currentWeights);
        const historyEntry = { query: prev.currentQuery, category: filters.category as Category | undefined, timestamp: new Date() };
        setState(s => ({
          ...s,
          isSearching: false,
          hasSearched: true,
          rankedResults: results,
          activeView: 'results',
          searchHistory: [historyEntry, ...s.searchHistory.filter(h => h.query !== prev.currentQuery)].slice(0, 10),
        }));
      }, 600);

      return { ...prev, isSearching: true };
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
      if (prev.compareIds.length >= 4) return prev; // max 4
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setState(prev => {
      const has = prev.savedIds.includes(id);
      return { ...prev, savedIds: has ? prev.savedIds.filter(x => x !== id) : [...prev.savedIds, id] };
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
      currentFilters: { ...INITIAL_FILTERS, query: prev.currentQuery },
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

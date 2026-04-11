// Global app state store using React context
import { createContext, useContext } from 'react';
import { SearchFilters, RankingWeights, RankedProduct, DEFAULT_WEIGHTS } from './ranking';
import { Product, Category } from './data';

export interface AppState {
  // Search state
  currentQuery: string;
  currentFilters: SearchFilters;
  currentWeights: RankingWeights;
  currentPreset: string;
  hasSearched: boolean;
  isSearching: boolean;
  searchError: string | null;
  rankedResults: RankedProduct[];

  // UI state
  activeView: 'discover' | 'results' | 'saved' | 'compare' | 'preferences' | 'about';
  selectedProductId: string | null;
  compareIds: string[];
  savedIds: string[];
  savedProducts: Record<string, import('./data').Product>; // id → full product object
  searchHistory: { query: string; category?: Category; timestamp: Date }[];

  // Filter UI
  filtersExpanded: boolean;
  sortBy: 'match' | 'price_asc' | 'price_desc' | 'rating' | 'reviews';
}

export interface AppActions {
  setQuery: (q: string) => void;
  setFilters: (f: Partial<SearchFilters>) => void;
  setWeights: (w: Partial<RankingWeights>) => void;
  setPreset: (preset: string) => void;
  runSearch: () => void;
  setView: (view: AppState['activeView']) => void;
  selectProduct: (id: string | null) => void;
  toggleCompare: (id: string) => void;
  toggleSaved: (id: string) => void;
  clearCompare: () => void;
  setFiltersExpanded: (v: boolean) => void;
  setSortBy: (s: AppState['sortBy']) => void;
  clearFilters: () => void;
  setSearching: (v: boolean) => void;
}

export type AppContextType = AppState & AppActions;

export const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export const INITIAL_FILTERS: SearchFilters = {
  query: '',
};

export const INITIAL_STATE: AppState = {
  currentQuery: '',
  currentFilters: INITIAL_FILTERS,
  currentWeights: DEFAULT_WEIGHTS,
  currentPreset: 'best_overall',
  hasSearched: false,
  isSearching: false,
  searchError: null,
  rankedResults: [],
  activeView: 'discover',
  selectedProductId: null,
  compareIds: [],
  savedIds: [],
  savedProducts: {},
  searchHistory: [],
  filtersExpanded: false,
  sortBy: 'match',
};

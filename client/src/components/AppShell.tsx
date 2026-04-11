import { useState } from 'react';
import { useApp } from '@/lib/store';
import { useTheme } from './ThemeProvider';
import { DiscoverView } from './views/DiscoverView';
import { ResultsView } from './views/ResultsView';
import { SavedView } from './views/SavedView';
import { CompareView } from './views/CompareView';
import { PreferencesView } from './views/PreferencesView';
import { AboutView } from './views/AboutView';
import { ProductDetailDrawer } from './ProductDetailDrawer';
import { TourOverlay } from './TourOverlay';
import {
  Search, Bookmark, LayoutGrid, Sliders, Info, Moon, Sun,
  GitCompare, Menu, X, HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { id: 'discover', label: 'Discover', icon: Search },
  { id: 'results', label: 'Results', icon: LayoutGrid },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'compare', label: 'Compare', icon: GitCompare },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
  { id: 'about', label: 'About Ranking', icon: Info },
] as const;

type ViewId = typeof NAV_ITEMS[number]['id'];

export function AppShell() {
  const { activeView, setView, compareIds, savedIds, clearCompare, selectedProductId } = useApp();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Show tour automatically on first render
  const [tourOpen, setTourOpen] = useState(true);

  const handleNavClick = (id: string) => {
    setView(id as any);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-56 flex flex-col overflow-y-auto z-10"
            style={{ background: 'hsl(222 25% 9%)' }}>
            <SidebarContent
              activeView={activeView}
              compareIds={compareIds}
              savedIds={savedIds}
              clearCompare={clearCompare}
              theme={theme}
              toggleTheme={toggleTheme}
              onNavClick={handleNavClick}
              onTour={() => setTourOpen(true)}
            />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 flex-shrink-0 flex-col border-r overflow-y-auto"
        style={{ background: 'hsl(222 25% 9%)', borderColor: 'hsl(222 25% 17%)' }}>
        <SidebarContent
          activeView={activeView}
          compareIds={compareIds}
          savedIds={savedIds}
          clearCompare={clearCompare}
          theme={theme}
          toggleTheme={toggleTheme}
          onNavClick={handleNavClick}
          onTour={() => setTourOpen(true)}
        />
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-border flex-shrink-0" style={{ background: 'hsl(222 25% 9%)' }}>
          <button onClick={() => setMobileMenuOpen(true)} className="p-1.5 rounded-md text-white/70 hover:text-white">
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(243 75% 65%)' }}>
              <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5">
                <circle cx="8.5" cy="8.5" r="5" stroke="white" strokeWidth="1.8"/>
                <path d="M12.5 12.5L16 16" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
                <path d="M8.5 6V11M6 8.5H11" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-sm font-semibold text-white">Product Matchmaker</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {activeView === 'discover' && <DiscoverView />}
          {activeView === 'results' && <ResultsView />}
          {activeView === 'saved' && <SavedView />}
          {activeView === 'compare' && <CompareView />}
          {activeView === 'preferences' && <PreferencesView />}
          {activeView === 'about' && <AboutView />}
        </div>
      </main>

      {/* Product Detail Drawer */}
      {selectedProductId && <ProductDetailDrawer />}

      {/* Guided Tour */}
      {tourOpen && <TourOverlay onDone={() => setTourOpen(false)} />}
    </div>
  );
}

function SidebarContent({ activeView, compareIds, savedIds, clearCompare, theme, toggleTheme, onNavClick, onTour }: {
  activeView: string;
  compareIds: string[];
  savedIds: string[];
  clearCompare: () => void;
  theme: string;
  toggleTheme: () => void;
  onNavClick: (id: string) => void;
  onTour?: () => void;
}) {
  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b" style={{ borderColor: 'hsl(222 25% 17%)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(243 75% 65%)' }}>
          <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4" aria-label="Product Matchmaker logo">
            <circle cx="8.5" cy="8.5" r="5" stroke="white" strokeWidth="1.8"/>
            <path d="M12.5 12.5L16 16" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M8.5 6V11M6 8.5H11" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="text-[13px] font-semibold leading-tight" style={{ color: 'hsl(220 14% 92%)' }}>Product</div>
          <div className="text-[11px]" style={{ color: 'hsl(220 9% 55%)' }}>Matchmaker</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          const count = id === 'compare' ? compareIds.length : id === 'saved' ? savedIds.length : 0;
          return (
            <button
              key={id}
              onClick={() => onNavClick(id)}
              data-testid={`nav-${id}`}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] transition-all duration-150',
                isActive ? 'text-white font-medium' : 'font-normal hover:text-white'
              )}
              style={{
                color: isActive ? 'hsl(220 14% 94%)' : 'hsl(220 9% 52%)',
                background: isActive ? 'hsl(243 75% 59% / 0.2)' : undefined,
              }}
            >
              <Icon size={15} style={{ color: isActive ? 'hsl(243 75% 68%)' : undefined }} />
              <span>{label}</span>
              {count > 0 && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                  style={{ background: 'hsl(243 75% 59% / 0.3)', color: 'hsl(243 75% 80%)' }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Compare quick access */}
      {compareIds.length > 0 && (
        <div className="px-3 py-3 border-t mx-2 mb-2 rounded-lg" style={{ borderColor: 'hsl(222 25% 17%)', background: 'hsl(222 25% 14%)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium" style={{ color: 'hsl(220 9% 60%)' }}>COMPARE ({compareIds.length}/4)</span>
            <button onClick={clearCompare} style={{ color: 'hsl(220 9% 45%)' }}><X size={12} /></button>
          </div>
          <Button size="sm" variant="secondary" className="w-full text-[12px] h-7" onClick={() => onNavClick('compare')}>
            View Comparison →
          </Button>
        </div>
      )}

      {/* Theme toggle + tour */}
      <div className="px-3 py-3 border-t space-y-0.5" style={{ borderColor: 'hsl(222 25% 17%)' }}>
        {onTour && (
          <button
            onClick={onTour}
            data-testid="button-tour"
            className="flex items-center gap-2 px-3 py-2 w-full rounded-md text-[13px] hover:text-white transition-colors"
            style={{ color: 'hsl(220 9% 52%)' }}
          >
            <HelpCircle size={14} />
            <span>Take a tour</span>
          </button>
        )}
        <button
          onClick={toggleTheme}
          data-testid="theme-toggle"
          className="flex items-center gap-2 px-3 py-2 w-full rounded-md text-[13px] hover:text-white transition-colors"
          style={{ color: 'hsl(220 9% 52%)' }}
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>
    </>
  );
}

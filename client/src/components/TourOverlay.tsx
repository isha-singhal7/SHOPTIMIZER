import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/lib/store';
import { X, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ── Tour step definitions ──────────────────────────────────────────────────

interface TourStep {
  id: string;
  title: string;
  body: string;
  // testid OR css selector of the element to highlight
  targetSelector: string;
  // Where to place the tooltip relative to the highlight box
  placement: 'bottom' | 'top' | 'right' | 'left' | 'center';
  // Optional: switch to this view first
  requiredView?: 'discover' | 'results';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'search',
    title: 'Describe what you need',
    body: 'Type in plain English — include your budget, use-case, or any must-have features. The more detail, the better the match.',
    targetSelector: '[data-testid="input-search-query"]',
    placement: 'bottom',
    requiredView: 'discover',
  },
  {
    id: 'filters',
    title: 'Narrow with quick filters',
    body: 'Pick a category, set a price range, or limit delivery speed — right inside the search card. These apply instantly when you search.',
    targetSelector: '.filter-chips-row',
    placement: 'bottom',
    requiredView: 'discover',
  },
  {
    id: 'more-filters',
    title: 'Advanced filters & store control',
    body: 'Click "More filters" to set a minimum rating, require specific features, or choose which stores to include or exclude from results.',
    targetSelector: '[data-testid="button-toggle-filters"]',
    placement: 'bottom',
    requiredView: 'discover',
  },
  {
    id: 'results',
    title: 'Browse ranked results',
    body: 'Every result gets a match score out of 100. Click Details for the full breakdown, or the bookmark to save a product to your shortlist.',
    targetSelector: '[data-testid="nav-results"]',
    placement: 'right',
  },
  {
    id: 'compare',
    title: 'Compare side by side',
    body: 'Hit the compare icon on up to 4 products, then open the Compare view for a visual score chart and feature matrix.',
    targetSelector: '[data-testid="nav-compare"]',
    placement: 'right',
  },
];

// ── Tour component ─────────────────────────────────────────────────────────

export function TourOverlay({ onDone }: { onDone: () => void }) {
  const { setView, setFiltersExpanded } = useApp();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const current = TOUR_STEPS[step];

  const measureTarget = useCallback(() => {
    const el = document.querySelector(current.targetSelector);
    if (el) {
      setRect(el.getBoundingClientRect());
    } else {
      setRect(null);
    }
  }, [current.targetSelector]);

  // Switch view + expand filters if needed, then measure
  useEffect(() => {
    if (current.requiredView) {
      setView(current.requiredView);
    }
    // Expand filters panel for the more-filters step
    if (current.id === 'more-filters') {
      setFiltersExpanded(false);
    }
    const timer = setTimeout(measureTarget, 180);
    window.addEventListener('resize', measureTarget);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
    };
  }, [step, current, setView, setFiltersExpanded, measureTarget]);

  const goNext = () => {
    if (step < TOUR_STEPS.length - 1) setStep(s => s + 1);
    else onDone();
  };

  const goPrev = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const PAD = 8; // highlight padding around target

  // Spotlight rect (with padding)
  const spot = rect ? {
    x: rect.left - PAD,
    y: rect.top - PAD,
    w: rect.width + PAD * 2,
    h: rect.height + PAD * 2,
  } : null;

  // Viewport dimensions for SVG mask
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1600;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  // Tooltip positioning
  type Pos = { top?: number | string; left?: number | string; right?: number | string; transform?: string };
  const getTooltipPos = (): Pos => {
    if (!spot || current.placement === 'center') {
      return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }
    const TOOLTIP_W = 300;
    const TOOLTIP_GAP = 14;
    switch (current.placement) {
      case 'bottom':
        return {
          top: spot.y + spot.h + TOOLTIP_GAP,
          left: Math.min(spot.x, vw - TOOLTIP_W - 16),
        };
      case 'top':
        return {
          top: spot.y - TOOLTIP_GAP - 160, // approx height
          left: Math.min(spot.x, vw - TOOLTIP_W - 16),
        };
      case 'right':
        return {
          top: spot.y + spot.h / 2 - 80,
          left: spot.x + spot.w + TOOLTIP_GAP,
        };
      case 'left':
        return {
          top: spot.y + spot.h / 2 - 80,
          right: vw - spot.x + TOOLTIP_GAP,
        };
    }
  };

  const tooltipPos = getTooltipPos();

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none" aria-label="Product tour">
      {/* SVG overlay with cutout spotlight */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-auto"
        style={{ cursor: 'default' }}
        onClick={e => {
          // Click outside tooltip/spotlight → advance
          if (tooltipRef.current && tooltipRef.current.contains(e.target as Node)) return;
          goNext();
        }}
      >
        <defs>
          <mask id="tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {spot && (
              <rect
                x={spot.x} y={spot.y}
                width={spot.w} height={spot.h}
                rx={10} ry={10}
                fill="black"
              />
            )}
          </mask>
        </defs>
        {/* Dark overlay except cutout */}
        <rect
          width="100%" height="100%"
          fill="hsl(222 25% 5% / 0.78)"
          mask="url(#tour-mask)"
        />
        {/* Spotlight border ring */}
        {spot && (
          <rect
            x={spot.x} y={spot.y}
            width={spot.w} height={spot.h}
            rx={10} ry={10}
            fill="none"
            stroke="hsl(243 75% 68%)"
            strokeWidth="2"
            strokeDasharray="6 3"
            style={{ animation: 'tour-dash 1.2s linear infinite' }}
          />
        )}
      </svg>

      {/* Tooltip card */}
      <div
        ref={tooltipRef}
        className="absolute pointer-events-auto z-[201]"
        style={{ ...tooltipPos, width: 300 }}
      >
        <div className="rounded-2xl border border-primary/30 bg-card shadow-2xl overflow-hidden"
          style={{ boxShadow: '0 8px 40px hsl(243 75% 59% / 0.22)' }}>
          {/* Progress bar */}
          <div className="h-1 bg-muted">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${((step + 1) / TOUR_STEPS.length) * 100}%` }}
            />
          </div>

          <div className="p-5">
            {/* Step badge + title */}
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold text-primary-foreground"
                style={{ background: 'hsl(243 75% 59%)' }}>
                {step + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-primary" />
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                  Step {step + 1} of {TOUR_STEPS.length}
                </span>
              </div>
              <button
                onClick={onDone}
                className="ml-auto p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Close tour"
              >
                <X size={14} />
              </button>
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-1.5">{current.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-5">{current.body}</p>

            {/* Nav buttons */}
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  onClick={goPrev}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft size={12} /> Back
                </button>
              )}
              <Button
                size="sm"
                className="ml-auto h-7 text-xs px-4 gap-1.5"
                onClick={goNext}
              >
                {step < TOUR_STEPS.length - 1 ? (
                  <><span>Next</span><ArrowRight size={12} /></>
                ) : (
                  <span>Done — let's go!</span>
                )}
              </Button>
            </div>

            {/* Dots */}
            <div className="flex items-center justify-center gap-1 mt-3">
              {TOUR_STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={cn(
                    'w-1.5 h-1.5 rounded-full transition-all',
                    i === step ? 'bg-primary w-3' : 'bg-muted-foreground/30 hover:bg-muted-foreground/60'
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Arrow pointer toward spotlight */}
        {spot && current.placement === 'bottom' && (
          <div className="absolute -top-2 left-6 w-4 h-4 rotate-45 border-l border-t border-primary/30 bg-card" />
        )}
        {spot && current.placement === 'right' && (
          <div className="absolute top-8 -left-2 w-4 h-4 rotate-45 border-l border-b border-primary/30 bg-card" />
        )}
      </div>

      {/* Inject dash animation */}
      <style>{`
        @keyframes tour-dash {
          to { stroke-dashoffset: -18; }
        }
      `}</style>
    </div>
  );
}

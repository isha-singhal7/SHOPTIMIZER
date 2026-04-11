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
  requiredView?: 'discover' | 'results' | 'saved' | 'compare' | 'preferences' | 'about';
}

// 5-step tour: each step highlights a nav section and explains what it does
const TOUR_STEPS: TourStep[] = [
  {
    id: 'search',
    title: 'Search — describe what you need',
    body: 'Type in plain English with your budget, use-case, or must-have features. We also add a "For…" filter to narrow by Women\'s, Men\'s, Baby, Kids, and more. The more detail, the better the match.',
    targetSelector: '[data-testid="input-search-query"]',
    placement: 'bottom',
    requiredView: 'discover',
  },
  {
    id: 'results',
    title: 'Results — ranked & scored',
    body: 'Every product gets a match score out of 100 based on relevance, price fit, ratings, and delivery speed. Click Details for the full breakdown, or the bookmark icon to save a product.',
    targetSelector: '[data-testid="nav-results"]',
    placement: 'right',
    requiredView: 'results',
  },
  {
    id: 'saved',
    title: 'Saved — your shortlist',
    body: 'Bookmarked products land here. Select 2–4 of them and hit Compare to get a side-by-side breakdown of price, rating, shipping, and features.',
    targetSelector: '[data-testid="nav-saved"]',
    placement: 'right',
    requiredView: 'saved',
  },
  {
    id: 'compare',
    title: 'Compare — visual score chart',
    body: 'Add products from the Results view (up to 4) to see a radar chart across 6 score dimensions, donut rings per product, and a full feature matrix — all side by side.',
    targetSelector: '[data-testid="nav-compare"]',
    placement: 'right',
    requiredView: 'compare',
  },
  {
    id: 'preferences',
    title: 'Preferences & ranking',
    body: 'Adjust how scores are calculated — boost price, delivery speed, or review quality to match what matters to you. Use built-in presets like Best Value or Fastest Delivery.',
    targetSelector: '[data-testid="nav-preferences"]',
    placement: 'right',
    requiredView: 'preferences',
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

  // Switch view if needed, then measure
  useEffect(() => {
    if (current.requiredView) {
      setView(current.requiredView as any);
    }
    if (current.id === 'more-filters') {
      setFiltersExpanded(false);
    }
    const timer = setTimeout(measureTarget, 200);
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

  const PAD = 8;

  const spot = rect ? {
    x: rect.left - PAD,
    y: rect.top - PAD,
    w: rect.width + PAD * 2,
    h: rect.height + PAD * 2,
  } : null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1600;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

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
          top: spot.y - TOOLTIP_GAP - 160,
          left: Math.min(spot.x, vw - TOOLTIP_W - 16),
        };
      case 'right':
        return {
          top: Math.max(8, Math.min(spot.y + spot.h / 2 - 90, vh - 240)),
          left: spot.x + spot.w + TOOLTIP_GAP,
        };
      case 'left':
        return {
          top: Math.max(8, Math.min(spot.y + spot.h / 2 - 90, vh - 240)),
          right: vw - spot.x + TOOLTIP_GAP,
        };
    }
  };

  const tooltipPos = getTooltipPos();

  // Small icon for each step tab
  const STEP_ICONS = ['🔍', '📋', '🔖', '⚖️', '⚙️'];

  return (
    <div className="fixed inset-0 z-[200] pointer-events-none" aria-label="Product tour">
      {/* SVG overlay with cutout spotlight */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-auto"
        style={{ cursor: 'default' }}
        onClick={e => {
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
          fill="hsl(222 25% 5% / 0.75)"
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

            {/* Step dots with icons */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {TOUR_STEPS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={cn(
                    'flex items-center justify-center rounded-full transition-all duration-200',
                    i === step
                      ? 'w-6 h-6 bg-primary text-[10px] text-primary-foreground font-bold'
                      : 'w-5 h-5 bg-muted text-[9px] text-muted-foreground hover:bg-muted/80'
                  )}
                  title={s.title}
                >
                  {STEP_ICONS[i]}
                </button>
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

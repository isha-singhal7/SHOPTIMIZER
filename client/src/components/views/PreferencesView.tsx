import { useState } from 'react';
import { useApp } from '@/lib/store';
import { PRESET_WEIGHTS, DEFAULT_WEIGHTS } from '@/lib/ranking';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Sliders, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const PERSONA_PRESETS = [
  { id: 'value_hunter', label: 'Value Hunter', description: 'Maximize features per dollar. Price fit matters most.', icon: '💰', preset: 'best_value' },
  { id: 'quality_first', label: 'Quality First', description: 'Only the best — price is secondary to quality signals.', icon: '🏆', preset: 'highest_quality' },
  { id: 'speed_shopper', label: 'Fast Shopper', description: 'Need it now. Delivery speed and availability are key.', icon: '⚡', preset: 'fastest_delivery' },
  { id: 'research_mode', label: 'Research Mode', description: 'Trust the data. High review volume and diverse sources.', icon: '🔬', preset: 'most_reviewed' },
  { id: 'balanced', label: 'Balanced', description: 'Even-handed across all dimensions. A good all-rounder.', icon: '⚖️', preset: 'best_overall' },
];

export function PreferencesView() {
  const { currentWeights, setWeights, currentPreset, setPreset } = useApp();
  const [activePersona, setActivePersona] = useState<string | null>(null);

  const handlePersona = (persona: typeof PERSONA_PRESETS[0]) => {
    setActivePersona(persona.id);
    setPreset(persona.preset);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-8 pt-8 pb-4">
        <h1 className="text-base font-semibold">Preferences</h1>
        <p className="text-sm text-muted-foreground mt-1">Personalize how products are ranked and matched to your needs.</p>
      </div>

      <div className="px-8 pb-8 space-y-8 max-w-2xl">
        {/* Persona presets */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Shopper persona</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PERSONA_PRESETS.map(persona => (
              <button
                key={persona.id}
                onClick={() => handlePersona(persona)}
                data-testid={`persona-${persona.id}`}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                  activePersona === persona.id || currentPreset === persona.preset
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:bg-muted/50'
                )}
              >
                <span className="text-2xl flex-shrink-0">{persona.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{persona.label}</span>
                    {(activePersona === persona.id || currentPreset === persona.preset) && (
                      <Check size={14} className="text-primary flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{persona.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Fine-tuned weights */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Ranking weights <span className="font-normal text-muted-foreground/70">(drag to adjust)</span>
          </h2>
          <div className="rounded-xl border border-border bg-card p-5 space-y-5">
            {[
              { key: 'relevance', label: 'Query relevance', desc: 'How well the product matches your search terms and category.' },
              { key: 'price_fit', label: 'Price fit', desc: 'How well the price matches your stated budget.' },
              { key: 'delivery_fit', label: 'Delivery speed', desc: 'Preference for faster shipping options.' },
              { key: 'rating_quality', label: 'Rating quality', desc: 'Importance of star rating and editorial recognition.' },
              { key: 'review_volume', label: 'Review volume confidence', desc: 'Weight given to products with more verified reviews.' },
              { key: 'sentiment_match', label: 'Sentiment match', desc: 'How closely sentiment in your query matches product reviews.' },
              { key: 'source_diversity', label: 'Source diversity', desc: 'Bonus for products with retail, editorial, and community coverage.' },
            ].map(({ key, label, desc }) => (
              <div key={key}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-sm font-medium">{label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
                  </div>
                  <span className="text-sm font-bold text-primary ml-3 flex-shrink-0">
                    {(currentWeights as any)[key]}
                  </span>
                </div>
                <Slider
                  value={[(currentWeights as any)[key]]}
                  min={0} max={60} step={5}
                  onValueChange={([v]) => setWeights({ [key]: v })}
                  className="cursor-pointer"
                  data-testid={`pref-slider-${key}`}
                />
              </div>
            ))}

            <Button
              variant="outline"
              size="sm"
              className="mt-2 text-xs"
              onClick={() => { setPreset('best_overall'); setActivePersona('balanced'); }}
            >
              Reset to defaults
            </Button>
          </div>
        </section>

        {/* Weight preview */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Current weight distribution</h2>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="space-y-2">
              {[
                { key: 'relevance', label: 'Relevance', color: 'bg-primary' },
                { key: 'price_fit', label: 'Price fit', color: 'bg-emerald-500' },
                { key: 'delivery_fit', label: 'Delivery', color: 'bg-blue-500' },
                { key: 'rating_quality', label: 'Rating', color: 'bg-amber-500' },
                { key: 'review_volume', label: 'Reviews', color: 'bg-purple-500' },
                { key: 'sentiment_match', label: 'Sentiment', color: 'bg-pink-500' },
                { key: 'source_diversity', label: 'Sources', color: 'bg-orange-500' },
              ].map(({ key, label, color }) => {
                const total = Object.values(currentWeights).reduce((s, v) => s + v, 0) || 1;
                const pct = Math.round(((currentWeights as any)[key] / total) * 100);
                return (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20">{label}</span>
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all duration-300', color)}
                        style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-medium w-8 text-right">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

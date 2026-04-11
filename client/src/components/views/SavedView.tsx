import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck, Star, Truck, GitCompare, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SavedView() {
  const { savedIds, savedProducts: savedProductMap, toggleSaved, compareIds, toggleCompare, selectProduct, setView } = useApp();

  const savedProducts = savedIds.map(id => savedProductMap[id]).filter(Boolean);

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

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-semibold">Saved shortlist</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{savedProducts.length} product{savedProducts.length > 1 ? 's' : ''} saved</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={exportList}>
            <Download size={12} /> Export list
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {savedProducts.map(p => {
            const inCompare = compareIds.includes(p.id);
            return (
              <div
                key={p.id}
                className="product-card rounded-xl border border-border bg-card p-4 cursor-pointer"
                onClick={() => selectProduct(p.id)}
                data-testid={`saved-card-${p.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 overflow-hidden"
                    style={{ background: p.image_color + '22' }}>
                    {(p as any).thumbnail
                      ? <img src={(p as any).thumbnail} alt={p.title} className="w-full h-full object-contain" />
                      : p.image_emoji
                    }
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={e => { e.stopPropagation(); toggleCompare(p.id); }}
                      className={cn('p-1.5 rounded-md transition-colors', inCompare ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted')}
                    >
                      <GitCompare size={13} />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); toggleSaved(p.id); }}
                      className="p-1.5 rounded-md text-primary bg-primary/10 hover:bg-red-50 hover:text-red-500 transition-colors dark:hover:bg-red-950"
                    >
                      <BookmarkCheck size={13} />
                    </button>
                  </div>
                </div>

                <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{p.brand}</div>
                <h3 className="text-sm font-semibold text-foreground leading-snug mt-0.5 mb-1">{p.title}</h3>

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
  );
}

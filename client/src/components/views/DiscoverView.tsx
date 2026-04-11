import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { STARTER_QUERIES, CATEGORY_META, Category } from '@/lib/data';
import { Audience } from '@/lib/ranking';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp, Sparkles, Clock, ArrowRight, Users, Send, Bot, ShoppingBag, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';

// ── TYPES ───────────────────────────────────────────────────────────────────

interface AiSearch {
  query: string;
  category?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  audience?: string | null;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  searches?: AiSearch[];
  suggestions?: string[];
  isLoading?: boolean;
}

// ── AUDIENCE OPTIONS ─────────────────────────────────────────────────────────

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

// ── CHAT STARTER PROMPTS ────────────────────────────────────────────────────

const CHAT_STARTERS = [
  { text: 'I want to build a gaming setup', icon: '🎮' },
  { text: 'My running shoes are worn out, need new ones', icon: '👟' },
  { text: 'Gift ideas for my dad who loves cooking', icon: '🎁' },
  { text: 'I need wireless earbuds under $100', icon: '🎧' },
  { text: 'Looking for a comfortable home office chair', icon: '🪑' },
  { text: 'Best skincare routine for dry skin', icon: '✨' },
];

// ── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function DiscoverView() {
  const {
    currentQuery, setQuery, currentFilters, setFilters, runSearch,
    isSearching, searchHistory, filtersExpanded, setFiltersExpanded,
  } = useApp();

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: string; content: string }[]>([]);
  const [hasChatted, setHasChatted] = useState(false);

  // Legacy search state (for direct search fallback)
  const [inputValue, setInputValue] = useState(currentQuery);
  const [showDirectSearch, setShowDirectSearch] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // ── CHAT SEND ─────────────────────────────────────────────────────────────

  const sendChatMessage = async (text?: string) => {
    const content = (text ?? chatInput).trim();
    if (!content || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
    };
    const loadingMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: '',
      isLoading: true,
    };

    setChatMessages(prev => [...prev, userMsg, loadingMsg]);
    setChatInput('');
    setIsChatLoading(true);
    setHasChatted(true);

    // Build conversation history for the API
    const newHistory = [
      ...chatHistory,
      { role: 'user', content },
    ];

    try {
      const res = await apiRequest('POST', '/api/ai-chat', {
        messages: newHistory,
      });
      const data = await res.json() as {
        reply: string;
        searches: AiSearch[];
        suggestions?: string[];
        error?: string;
      };

      if (data.error) throw new Error(data.error);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}-done`,
        role: 'assistant',
        content: data.reply,
        searches: data.searches ?? [],
        suggestions: data.suggestions ?? [],
      };

      // Replace the loading bubble with the real reply
      setChatMessages(prev => [...prev.slice(0, -1), assistantMsg]);

      // Update conversation history
      setChatHistory([
        ...newHistory,
        { role: 'assistant', content: data.reply },
      ]);

      // Auto-trigger searches for the first identified product query
      if (data.searches && data.searches.length > 0) {
        const first = data.searches[0];
        triggerSearch(first);
      }

    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `a-${Date.now()}-err`,
        role: 'assistant',
        content: 'Sorry, I had trouble understanding that. Could you rephrase what you\'re looking for?',
        searches: [],
      };
      setChatMessages(prev => [...prev.slice(0, -1), errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Trigger a Serpapi search from an AI-extracted search object
  const triggerSearch = (search: AiSearch) => {
    setQuery(search.query);
    if (search.category) setFilters({ category: search.category as Category });
    if (search.minPrice != null) setFilters({ minPrice: search.minPrice });
    if (search.maxPrice != null) setFilters({ maxPrice: search.maxPrice });
    if (search.audience) setFilters({ audience: search.audience as Audience });
    setTimeout(runSearch, 50);
  };

  const handleChatKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  };

  const clearChat = () => {
    setChatMessages([]);
    setChatHistory([]);
    setHasChatted(false);
  };

  // ── DIRECT SEARCH (legacy) ────────────────────────────────────────────────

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
    currentFilters.maxShippingDays !== undefined
  );

  return (
    <div className="min-h-full flex flex-col">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="px-8 pt-7 pb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-1.5">
            <Bot size={15} className="text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">AI Shopping Assistant</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-foreground mb-0.5">Tell me what you're looking for</h1>
              <p className="text-sm text-muted-foreground">
                Describe it in plain language — I'll find the right products for you.
              </p>
            </div>
            {hasChatted && (
              <button
                onClick={clearChat}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors ml-4 flex-shrink-0"
              >
                <RotateCcw size={12} />
                New chat
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Chat thread ────────────────────────────────────────────────────── */}
      {hasChatted && (
        <div className="px-8 pb-2 flex-1">
          <div className="max-w-2xl space-y-4">
            {chatMessages.map(msg => (
              <ChatBubble
                key={msg.id}
                msg={msg}
                onSearchChipClick={triggerSearch}
                onSuggestionClick={s => sendChatMessage(s)}
              />
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>
      )}

      {/* ── Chat input box ─────────────────────────────────────────────────── */}
      <div className="px-8 pb-4">
        <div className="max-w-2xl">
          <div
            className="relative rounded-xl border-2 border-border bg-card transition-all duration-200 focus-within:border-primary/50"
            style={{ boxShadow: '0 2px 8px hsl(var(--foreground) / 0.04)' }}
          >
            <div className="flex items-start gap-3 p-4">
              <Bot size={16} className="text-primary mt-1 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <textarea
                  ref={chatInputRef}
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={handleChatKeyDown}
                  placeholder={hasChatted
                    ? "Ask a follow-up or refine your search..."
                    : "e.g. 'I need a gaming setup' or 'my running shoes are worn out'..."
                  }
                  className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none min-h-[48px] leading-relaxed"
                  rows={2}
                  data-testid="input-chat"
                />
                {/* Audience pills — inline under textarea */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2 pb-0.5">
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground mr-0.5">
                    <Users size={11} />
                    For:
                  </span>
                  {AUDIENCE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setFilters({ audience: currentFilters.audience === opt.value ? undefined : opt.value })}
                      className={cn(
                        'text-[11px] px-2 py-0.5 rounded-full border transition-all duration-150',
                        currentFilters.audience === opt.value
                          ? 'bg-primary text-primary-foreground border-primary font-medium'
                          : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
                      )}
                      data-testid={`audience-pill-${opt.value}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Filter chips row */}
            <div className="filter-chips-row border-t border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
              <CategoryChip
                value={currentFilters.category}
                onChange={cat => setFilters({ category: cat })}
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
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => setFiltersExpanded(!filtersExpanded)}
                  className={cn(
                    'flex items-center gap-1 text-xs transition-colors',
                    filtersExpanded || hasActiveFilters
                      ? 'text-primary font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  data-testid="button-toggle-filters"
                >
                  <SlidersHorizontal size={12} />
                  More
                  {filtersExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
                <Button
                  onClick={() => sendChatMessage()}
                  disabled={!chatInput.trim() || isChatLoading}
                  size="sm"
                  className="h-7 px-3 gap-1.5"
                  data-testid="button-chat-send"
                >
                  {isChatLoading ? (
                    <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <Send size={12} />
                  )}
                  {isChatLoading ? 'Thinking...' : 'Ask AI'}
                </Button>
              </div>
            </div>
          </div>

          {/* Advanced filters panel */}
          {filtersExpanded && (
            <div className="mt-3 rounded-xl border border-border bg-card p-5 space-y-5 view-enter">
              <AdvancedFilters />
            </div>
          )}

          {/* Direct search option */}
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={() => setShowDirectSearch(v => !v)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              <Search size={11} />
              {showDirectSearch ? 'Hide direct search' : 'Or search directly'}
            </button>
            {(chatInput || hasActiveFilters) && (
              <button
                onClick={() => {
                  setChatInput('');
                  setQuery('');
                  setFilters({
                    category: undefined,
                    audience: undefined,
                    minPrice: undefined,
                    maxPrice: undefined,
                    maxShippingDays: undefined,
                  });
                }}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <X size={11} /> Clear filters
              </button>
            )}
          </div>

          {/* Collapsible direct search */}
          {showDirectSearch && (
            <div className="mt-3 rounded-xl border border-border bg-card p-4 view-enter">
              <p className="text-xs text-muted-foreground mb-3">Search directly without AI</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. noise-cancelling headphones under $200..."
                  className="flex-1 text-sm border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  data-testid="input-search-query"
                />
                <Button
                  onClick={handleSearch}
                  disabled={!inputValue.trim() || isSearching}
                  size="sm"
                  variant="outline"
                  data-testid="button-search"
                >
                  {isSearching ? (
                    <span className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  ) : (
                    <Search size={14} />
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Starter prompts (only shown before first chat) ────────────────── */}
      {!hasChatted && (
        <div className="px-8 pb-5">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Try asking</p>
            <div className="grid grid-cols-2 gap-2">
              {CHAT_STARTERS.map(({ text, icon }) => (
                <button
                  key={text}
                  onClick={() => sendChatMessage(text)}
                  className="flex items-center gap-2.5 text-left px-3 py-2.5 rounded-lg border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all duration-150 group"
                  data-testid={`button-chat-starter`}
                >
                  <span className="text-base flex-shrink-0">{icon}</span>
                  <span className="text-xs text-foreground flex-1 leading-snug">{text}</span>
                  <ArrowRight size={12} className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Sample queries (only shown before first chat) ─────────────────── */}
      {!hasChatted && (
        <div className="px-8 pb-5">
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
      )}

      {/* ── Search history ────────────────────────────────────────────────── */}
      {!hasChatted && searchHistory.length > 0 && (
        <div className="px-8 pb-8">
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
    </div>
  );
}

// ── CHAT BUBBLE ──────────────────────────────────────────────────────────────

function ChatBubble({
  msg,
  onSearchChipClick,
  onSuggestionClick,
}: {
  msg: ChatMessage;
  onSearchChipClick: (s: AiSearch) => void;
  onSuggestionClick: (s: string) => void;
}) {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed">
          {msg.content}
        </div>
      </div>
    );
  }

  // Assistant bubble
  return (
    <div className="flex gap-2.5">
      <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Bot size={13} className="text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        {/* Loading indicator */}
        {msg.isLoading ? (
          <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 inline-block">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        ) : (
          <>
            {/* Reply text */}
            {msg.content && (
              <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed text-foreground mb-2.5">
                {msg.content}
              </div>
            )}

            {/* Search chips */}
            {msg.searches && msg.searches.length > 0 && (
              <div className="mb-2.5">
                <p className="text-[11px] text-muted-foreground mb-1.5 ml-1">
                  Searching for {msg.searches.length === 1 ? 'this' : `${msg.searches.length} products`}:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {msg.searches.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => onSearchChipClick(s)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary font-medium transition-all duration-150 group"
                      title={[
                        s.category && `Category: ${s.category}`,
                        s.minPrice && `Min: $${s.minPrice}`,
                        s.maxPrice && `Max: $${s.maxPrice}`,
                        s.audience && `For: ${s.audience}`,
                      ].filter(Boolean).join(' · ') || undefined}
                    >
                      <ShoppingBag size={10} />
                      {s.query}
                      <ArrowRight size={10} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
                {msg.searches.length > 1 && (
                  <p className="text-[10px] text-muted-foreground mt-1 ml-1">
                    Click any chip to search that product
                  </p>
                )}
              </div>
            )}

            {/* Follow-up suggestions */}
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {msg.suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => onSuggestionClick(s)}
                    className="text-[11px] px-2.5 py-1 rounded-full border border-border bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── FILTER CHIPS ─────────────────────────────────────────────────────────────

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

// ── ADVANCED FILTERS ─────────────────────────────────────────────────────────

function AdvancedFilters() {
  const { currentFilters, setFilters } = useApp();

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

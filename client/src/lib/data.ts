// Product Matchmaker — Seeded Demo Data
// Rich realistic catalog with 5 categories, 25+ products

export type Category =
  | 'electronics'
  | 'home-appliances'
  | 'kitchen-cooking'
  | 'fitness-sports'
  | 'clothing-footwear'
  | 'beauty-personal-care'
  | 'home-office-furniture'
  | 'outdoor-garden'
  | 'toys-gaming'
  | 'pet-supplies'
  | 'health-wellness'
  | 'tools-automotive';

export type SentimentDimension =
  | 'comfort' | 'sound_quality' | 'battery' | 'durability' | 'value'
  | 'noise_cancellation' | 'call_quality' | 'portability'
  | 'fit' | 'cushioning' | 'breathability' | 'traction' | 'support'
  | 'lumbar_support' | 'adjustability' | 'build_quality' | 'assembly'
  | 'suction_power' | 'navigation' | 'app_experience' | 'noise_level'
  | 'effectiveness' | 'texture' | 'scent' | 'absorption' | 'hydration'
  | 'customer_service';

export interface SentimentScore {
  dimension: SentimentDimension;
  score: number; // 0–100
  label: string;
  positive_themes: string[];
  negative_themes: string[];
}

export interface ReviewExcerpt {
  source: 'retail' | 'editorial' | 'community';
  platform: string;
  sentiment: 'positive' | 'negative' | 'mixed';
  excerpt: string;
  date: string;
}

export interface Product {
  id: string;
  title: string;
  brand: string;
  category: Category;
  price: number;
  original_price?: number;
  shipping_days: number; // est delivery days
  retailers: string[];
  rating: number; // 0–5
  review_count: number;
  feature_tags: string[];
  image_color: string; // for placeholder color
  image_emoji: string;
  summary: string;
  pros: string[];
  cons: string[];
  sentiment_scores: SentimentScore[];
  review_excerpts: ReviewExcerpt[];
  source_distribution: { retail: number; editorial: number; community: number }; // %
  last_updated: string;
  is_bestseller?: boolean;
  is_editors_pick?: boolean;
  verified_purchase_ratio: number; // 0–1
}

// ── WIRELESS HEADPHONES ──────────────────────────────────────────────────────

const headphones: Product[] = [
  {
    id: 'hp-001',
    title: 'SoundCore Pro X1 ANC',
    brand: 'SoundCore',
    category: 'electronics',
    price: 349,
    original_price: 399,
    shipping_days: 2,
    retailers: ['Amazon', 'Best Buy', 'B&H'],
    rating: 4.7,
    review_count: 8342,
    feature_tags: ['ANC', 'Multipoint', '40h battery', 'LDAC', 'USB-C', 'Foldable', 'Travel case'],
    image_color: '#1a1a2e',
    image_emoji: '🎧',
    summary: 'Industry-leading noise cancellation with exceptional call clarity and 40-hour battery. A top choice for frequent travelers and remote workers.',
    pros: [
      'Best-in-class ANC drowns out airplane cabin noise completely',
      'Crystal-clear call quality praised by call recipients',
      'Comfortable for 8+ hour work sessions',
      '40-hour battery with quick charge (5 min = 3 hours)',
    ],
    cons: [
      'Sound profile leans bass-heavy out of the box',
      'Touch controls can be overly sensitive',
      'Ear cups warm up after 4+ hours',
    ],
    sentiment_scores: [
      { dimension: 'noise_cancellation', score: 95, label: 'Exceptional', positive_themes: ['Blocks airplane engines', 'Office crowd noise vanishes'], negative_themes: ['Wind noise at high speeds'] },
      { dimension: 'comfort', score: 82, label: 'Very Good', positive_themes: ['Lightweight at 250g', 'Memory foam pads'], negative_themes: ['Heat buildup in summer', 'Slight clamping force'] },
      { dimension: 'sound_quality', score: 88, label: 'Excellent', positive_themes: ['Wide soundstage', 'LDAC hi-res wireless'], negative_themes: ['Bass can overwhelm mids'] },
      { dimension: 'battery', score: 97, label: 'Outstanding', positive_themes: ['40-hour endurance', 'Fast charge saves trips'], negative_themes: [] },
      { dimension: 'call_quality', score: 91, label: 'Excellent', positive_themes: ['6-mic array', 'Clear voice pickup'], negative_themes: ['Wind degrades call quality'] },
      { dimension: 'value', score: 78, label: 'Good', positive_themes: ['Premium features for price', 'Included travel case'], negative_themes: ['Cheaper competitors exist'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'Wore these on a 14-hour flight and couldn\'t hear the engines at all. The call quality is legitimately better than my AirPods Pro — colleagues keep asking what mic I\'m using.', date: '2025-12-14' },
      { source: 'community', platform: 'r/headphones', sentiment: 'mixed', excerpt: 'ANC is genuinely world-class but audiophiles will notice the bass boost. Use the EQ in the app and it becomes a different headphone.', date: '2026-01-08' },
      { source: 'editorial', platform: 'TechRadar', sentiment: 'positive', excerpt: 'The X1 ANC sets a new bar for what we expect from over-ear headphones in this segment. The battery life alone justifies the price.', date: '2025-11-20' },
      { source: 'community', platform: 'r/digitalnomad', sentiment: 'positive', excerpt: 'Took these through 3 continents over 2 months. Build feels solid, ANC is a sanity saver in busy co-working spaces.', date: '2026-02-03' },
    ],
    source_distribution: { retail: 62, editorial: 18, community: 20 },
    last_updated: '2026-03-15',
    is_bestseller: true,
    verified_purchase_ratio: 0.91,
  },
  {
    id: 'hp-002',
    title: 'AudioTech Q900 Studio',
    brand: 'AudioTech',
    category: 'electronics',
    price: 279,
    shipping_days: 1,
    retailers: ['Amazon', 'AudioTech Direct'],
    rating: 4.5,
    review_count: 4211,
    feature_tags: ['Balanced sound', '35h battery', 'USB-C', 'Foldable', 'EQ app', 'Hi-res audio'],
    image_color: '#2d1b69',
    image_emoji: '🎵',
    summary: 'Audiophile-tuned sound signature with excellent detail retrieval. Preferred by music producers and serious listeners over ANC-focused alternatives.',
    pros: [
      'Neutral sound signature — accurate and detailed',
      'Open soundstage feels almost speaker-like',
      'Ultra-comfortable velour earpads',
      '35-hour battery with lossless codec support',
    ],
    cons: [
      'ANC mediocre compared to competitors at this price',
      'No multipoint Bluetooth (connect one device at a time)',
      'Bulky when folded, not travel-optimized',
    ],
    sentiment_scores: [
      { dimension: 'noise_cancellation', score: 58, label: 'Below Average', positive_themes: ['Passive isolation helps'], negative_themes: ['Weak ANC for the price', 'Noisy offices remain distracting'] },
      { dimension: 'comfort', score: 90, label: 'Excellent', positive_themes: ['Velour pads stay cool', 'No headband pressure'], negative_themes: ['Heavy at 320g'] },
      { dimension: 'sound_quality', score: 96, label: 'Outstanding', positive_themes: ['Flat response for accuracy', 'Micro-detail retrieval'], negative_themes: [] },
      { dimension: 'battery', score: 85, label: 'Excellent', positive_themes: ['35 hours real-world', 'Charges quickly'], negative_themes: [] },
      { dimension: 'call_quality', score: 70, label: 'Decent', positive_themes: ['Acceptable mic quality'], negative_themes: ['Background noise leaks into calls'] },
      { dimension: 'value', score: 88, label: 'Excellent', positive_themes: ['Audiophile quality below $300'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'editorial', platform: 'What Hi-Fi', sentiment: 'positive', excerpt: 'If you care about how music actually sounds rather than drowning it out, the Q900 Studio is the best sub-$300 wireless headphone we\'ve tested.', date: '2026-01-15' },
      { source: 'retail', platform: 'Best Buy', sentiment: 'mixed', excerpt: 'Sound is incredible but I switched from AirPods Max and miss the noise cancellation at the office. Know what you\'re buying.', date: '2025-12-28' },
      { source: 'community', platform: 'r/audiophile', sentiment: 'positive', excerpt: 'Honestly sounds like my $800 open-backs with the convenience of wireless. The soundstage is ridiculous for a closed-back.', date: '2026-02-11' },
    ],
    source_distribution: { retail: 45, editorial: 32, community: 23 },
    last_updated: '2026-03-01',
    is_editors_pick: true,
    verified_purchase_ratio: 0.87,
  },
  {
    id: 'hp-003',
    title: 'NovaBuds Max',
    brand: 'NovaTech',
    category: 'electronics',
    price: 189,
    original_price: 229,
    shipping_days: 3,
    retailers: ['Amazon', 'Walmart', 'Target'],
    rating: 4.3,
    review_count: 12854,
    feature_tags: ['Budget-friendly', 'ANC', '30h battery', 'USB-C', 'Multipoint'],
    image_color: '#4a1942',
    image_emoji: '🎶',
    summary: 'Best-in-class value headphones with surprisingly effective ANC and solid multipoint connectivity. The right pick for value-conscious buyers.',
    pros: [
      'Effective ANC at a fraction of premium prices',
      'Multipoint Bluetooth for desk + phone',
      '30-hour battery life',
      'Ships in 3 days with free Prime shipping',
    ],
    cons: [
      'Plasticky build quality feels budget',
      'Microphone quality noticeably below premium options',
      'ANC causes slight audio pressure sensation',
    ],
    sentiment_scores: [
      { dimension: 'noise_cancellation', score: 72, label: 'Good', positive_themes: ['Handles office chatter well'], negative_themes: ['Slight pressure sensation', 'Misses low-frequency rumble'] },
      { dimension: 'comfort', score: 74, label: 'Good', positive_themes: ['Soft pads', 'Lightweight'], negative_themes: ['Headband can pinch after 3h'] },
      { dimension: 'sound_quality', score: 73, label: 'Good', positive_themes: ['Acceptable for casual listening'], negative_themes: ['Muddy bass', 'Limited soundstage'] },
      { dimension: 'battery', score: 82, label: 'Very Good', positive_themes: ['30 hours is excellent'], negative_themes: ['No fast charging'] },
      { dimension: 'call_quality', score: 65, label: 'Acceptable', positive_themes: ['Works fine for calls'], negative_themes: ['Voice can sound hollow to recipients'] },
      { dimension: 'value', score: 94, label: 'Outstanding', positive_themes: ['Price-to-feature ratio is unmatched'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'I compared these to my friend\'s $350 Sony headphones and honestly can\'t justify the price difference for office work. The ANC blocks out everything I need it to.', date: '2026-01-22' },
      { source: 'community', platform: 'r/frugalmalefashion', sentiment: 'positive', excerpt: 'Caught these on sale for $149. At full price they\'re still the best value in their class. Mic is adequate for video calls.', date: '2025-12-19' },
      { source: 'retail', platform: 'Target', sentiment: 'mixed', excerpt: 'Solid headphones but I\'ve had the left ear pad start peeling after 8 months. Build quality is the obvious trade-off for the price.', date: '2026-02-28' },
    ],
    source_distribution: { retail: 75, editorial: 8, community: 17 },
    last_updated: '2026-03-10',
    is_bestseller: true,
    verified_purchase_ratio: 0.89,
  },
  {
    id: 'hp-004',
    title: 'Aether H7 Pro Wireless',
    brand: 'Aether Audio',
    category: 'electronics',
    price: 449,
    shipping_days: 5,
    retailers: ['Aether Direct', 'B&H', 'Adorama'],
    rating: 4.6,
    review_count: 1820,
    feature_tags: ['LDAC', 'AptX Lossless', 'Spatial audio', '42h battery', 'Aluminum build', 'Premium'],
    image_color: '#0f3460',
    image_emoji: '🎼',
    summary: 'Luxury wireless headphones with spatial audio processing and lossless codec support. Positioned for audio enthusiasts who want premium materials and sound.',
    pros: [
      'Spatial audio processing feels genuinely immersive',
      'Aluminum headband and premium build quality',
      'AptX Lossless at 42-hour battery',
      'Transparent mode for situational awareness',
    ],
    cons: [
      'Premium price with niche retailer availability',
      'App is underdeveloped compared to Sony/Bose',
      'ANC trails class leaders by measurable margin',
    ],
    sentiment_scores: [
      { dimension: 'noise_cancellation', score: 78, label: 'Very Good', positive_themes: ['Handles most environments well'], negative_themes: ['Not class-leading', 'App ANC modes limited'] },
      { dimension: 'comfort', score: 85, label: 'Excellent', positive_themes: ['Premium memory foam', 'Well-balanced weight'], negative_themes: ['Heavy at 340g'] },
      { dimension: 'sound_quality', score: 94, label: 'Outstanding', positive_themes: ['Spatial audio is magical', 'Lossless codec support'], negative_themes: [] },
      { dimension: 'battery', score: 92, label: 'Excellent', positive_themes: ['42 hours real-world verified'], negative_themes: [] },
      { dimension: 'call_quality', score: 80, label: 'Very Good', positive_themes: ['AI beam-forming mic', 'Clear voice'], negative_themes: [] },
      { dimension: 'value', score: 62, label: 'Below Average', positive_themes: ['Build quality justifies premium'], negative_themes: ['Expensive for the feature set'] },
    ],
    review_excerpts: [
      { source: 'editorial', platform: 'Sound & Vision', sentiment: 'positive', excerpt: 'The spatial audio processing here borders on revelatory. Listening to a live recording felt like being in the room. If you have the budget, these are special.', date: '2026-01-05' },
      { source: 'community', platform: 'r/audiophile', sentiment: 'mixed', excerpt: 'Incredible for music. App needs serious work though. And paying $450 for so-so ANC when Sony exists at $350 is hard to rationalize unless the spatial audio matters to you.', date: '2026-02-15' },
    ],
    source_distribution: { retail: 35, editorial: 42, community: 23 },
    last_updated: '2026-02-20',
    is_editors_pick: true,
    verified_purchase_ratio: 0.83,
  },
  {
    id: 'hp-005',
    title: 'WorkBuds Office Series',
    brand: 'WorkBuds',
    category: 'electronics',
    price: 159,
    shipping_days: 2,
    retailers: ['Amazon', 'Office Depot', 'Staples'],
    rating: 4.2,
    review_count: 3640,
    feature_tags: ['Call-optimized', 'Teams/Zoom certified', 'Boom mic', 'USB-A dongle', '18h battery', 'Mono/stereo'],
    image_color: '#2b2d42',
    image_emoji: '☎️',
    summary: 'Purpose-built for enterprise communication — Zoom and Teams certified, with a boom mic that eliminates background noise. The go-to for call center and remote work.',
    pros: [
      'Teams/Zoom certification ensures compatibility',
      'Boom mic dramatically improves call clarity',
      'USB dongle works without Bluetooth',
      'Mono/stereo mode for ambient awareness',
    ],
    cons: [
      'Music listening experience is average',
      'No ANC — relies on passive isolation',
      'Dated design aesthetic',
    ],
    sentiment_scores: [
      { dimension: 'noise_cancellation', score: 55, label: 'Average', positive_themes: ['Passive isolation handles office well'], negative_themes: ['No ANC', 'Misses loud environments'] },
      { dimension: 'comfort', score: 76, label: 'Good', positive_themes: ['Lightweight at 170g', 'Leatherette pads'], negative_themes: ['Boom mic arm is stiff'] },
      { dimension: 'sound_quality', score: 60, label: 'Acceptable', positive_themes: ['Fine for calls and podcasts'], negative_themes: ['Flat, uninspiring music reproduction'] },
      { dimension: 'battery', score: 72, label: 'Good', positive_themes: ['18 hours covers full workday'], negative_themes: ['Shorter than competitors'] },
      { dimension: 'call_quality', score: 97, label: 'Outstanding', positive_themes: ['Best boom mic clarity', 'Teams certified', 'Noise cancelling mic'], negative_themes: [] },
      { dimension: 'value', score: 82, label: 'Very Good', positive_themes: ['Best call-quality per dollar'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'I do 8 hours of customer support calls daily. This headset changed my life. Clear for me AND the customer, and light enough to forget it\'s on.', date: '2026-01-30' },
      { source: 'retail', platform: 'Office Depot', sentiment: 'positive', excerpt: 'Our IT team deployed 200 of these across the company for remote work. Zero complaints about call quality, a few about music playback (but that\'s not the use case).', date: '2025-11-14' },
    ],
    source_distribution: { retail: 80, editorial: 10, community: 10 },
    last_updated: '2026-02-28',
    verified_purchase_ratio: 0.93,
  },
];

// ── RUNNING SHOES ────────────────────────────────────────────────────────────

const runningShoes: Product[] = [
  {
    id: 'rs-001',
    title: 'FlowRun Elite 4',
    brand: 'FlowRun',
    category: 'fitness-sports',
    price: 159,
    original_price: 175,
    shipping_days: 2,
    retailers: ['Running Warehouse', 'Amazon', 'FlowRun.com'],
    rating: 4.7,
    review_count: 6200,
    feature_tags: ['Carbon fiber plate', 'Max cushion', 'Race day', 'Heel drop 8mm', 'PEBA foam', 'Reflective'],
    image_color: '#e63946',
    image_emoji: '👟',
    summary: 'Performance racing shoe with carbon fiber propulsion plate. Runners report 1–3% pace improvement vs. neutral trainers. The current community favorite for half-marathon to marathon distances.',
    pros: [
      'Carbon plate provides measurable forward propulsion',
      'PEBA foam cushioning is springy but not mushy',
      'Breathable mesh upper stays cool in heat',
      'High reflectivity for early morning runs',
    ],
    cons: [
      'Not suitable for daily training (narrow outsole durability)',
      'Runs narrow — wide-footed runners need half-size up',
      'Price has increased from prior version',
    ],
    sentiment_scores: [
      { dimension: 'comfort', score: 88, label: 'Excellent', positive_themes: ['Like running on clouds', 'No break-in needed'], negative_themes: ['Narrow for wide feet', 'Some toe box pressure'] },
      { dimension: 'fit', score: 80, label: 'Very Good', positive_themes: ['True to size for most', 'Secure lockdown'], negative_themes: ['Runs narrow', 'Wide feet should size up'] },
      { dimension: 'cushioning', score: 94, label: 'Outstanding', positive_themes: ['Best cushion in class', 'Protects on long runs'], negative_themes: [] },
      { dimension: 'traction', score: 75, label: 'Good', positive_themes: ['Fine on dry road'], negative_themes: ['Slippery on wet pavement', 'Not for trails'] },
      { dimension: 'durability', score: 65, label: 'Below Average', positive_themes: ['500 miles before replacement'], negative_themes: ['Midsole compresses faster than trainers', 'Not daily trainer'] },
      { dimension: 'value', score: 80, label: 'Very Good', positive_themes: ['Worth it for race day', 'On sale frequently'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Running Warehouse', sentiment: 'positive', excerpt: 'PR\'d my half marathon by 4 minutes in these. The carbon plate is real — you can feel it pushing you forward. Not my daily trainer but an absolute weapon on race day.', date: '2026-03-01' },
      { source: 'community', platform: 'r/running', sentiment: 'mixed', excerpt: 'Love them for races, tried using them for easy runs and my knees complained. These are speed tools, not daily drivers. Understand that going in.', date: '2026-02-14' },
      { source: 'editorial', platform: 'Runner\'s World', sentiment: 'positive', excerpt: 'At $159, the FlowRun Elite 4 punches above its price class. The PEBA foam is indistinguishable from shoes at $100 more.', date: '2026-01-22' },
    ],
    source_distribution: { retail: 58, editorial: 22, community: 20 },
    last_updated: '2026-03-12',
    is_bestseller: true,
    is_editors_pick: true,
    verified_purchase_ratio: 0.92,
  },
  {
    id: 'rs-002',
    title: 'StrideMaster Daily+ V2',
    brand: 'StrideMaster',
    category: 'fitness-sports',
    price: 129,
    shipping_days: 3,
    retailers: ['Amazon', 'Zappos', 'StrideMaster.com', 'Dick\'s Sporting Goods'],
    rating: 4.5,
    review_count: 9100,
    feature_tags: ['Daily trainer', 'Wide toe box', 'Plush cushion', 'Neutral', 'All-surface', 'Washable'],
    image_color: '#457b9d',
    image_emoji: '🏃',
    summary: 'The most versatile everyday running shoe in our catalog. Wide toe box accommodates all foot shapes, and the cushion holds up through 500+ miles.',
    pros: [
      'Wide toe box — no toe cramping on longer runs',
      'Plush midsole holds up for 500+ miles',
      'Handles pavement, light trail, and treadmill',
      'Washer-safe for easy cleaning',
    ],
    cons: [
      'Not a speed shoe — no carbon plate',
      'Slightly heavier than race-day alternatives',
      'Less arch support for high-arch runners',
    ],
    sentiment_scores: [
      { dimension: 'comfort', score: 91, label: 'Excellent', positive_themes: ['Instantly comfortable', 'No blisters ever'], negative_themes: [] },
      { dimension: 'fit', score: 93, label: 'Outstanding', positive_themes: ['Wide toe box is rare and loved', 'Works for bunions'], negative_themes: ['Slight heel slip for narrow feet'] },
      { dimension: 'cushioning', score: 85, label: 'Excellent', positive_themes: ['Plush without being spongy', 'Holds up over miles'], negative_themes: [] },
      { dimension: 'traction', score: 80, label: 'Very Good', positive_themes: ['Good in wet conditions', 'Light trail capable'], negative_themes: ['Not for serious trail running'] },
      { dimension: 'durability', score: 87, label: 'Excellent', positive_themes: ['500+ mile lifespan confirmed by many', 'Washer safe'], negative_themes: [] },
      { dimension: 'value', score: 90, label: 'Excellent', positive_themes: ['Cheaper than comparable Brooks', 'Great per-mile cost'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Zappos', sentiment: 'positive', excerpt: 'I have wide feet and running shoes have always been a nightmare. These fit like they were made for me. Running 35 miles a week in them and still going strong at 400 miles.', date: '2026-02-20' },
      { source: 'community', platform: 'r/running', sentiment: 'positive', excerpt: 'Daily recommendation for wide-footed runners in this sub. The V2 improved the heel counter vs V1 which had some slipping issues.', date: '2026-01-30' },
    ],
    source_distribution: { retail: 70, editorial: 12, community: 18 },
    last_updated: '2026-03-08',
    is_bestseller: true,
    verified_purchase_ratio: 0.90,
  },
  {
    id: 'rs-003',
    title: 'TrailBlazer X Ultra',
    brand: 'TrailBlazer',
    category: 'fitness-sports',
    price: 149,
    shipping_days: 4,
    retailers: ['REI', 'TrailBlazer.com', 'Amazon'],
    rating: 4.4,
    review_count: 3870,
    feature_tags: ['Trail running', 'Waterproof', 'Rock plate', 'GTX membrane', 'Aggressive lug', 'Low drop 4mm'],
    image_color: '#2d6a4f',
    image_emoji: '🌲',
    summary: 'Purpose-built trail runner with GTX waterproof membrane and rock plate. Handles technical single-track without feeling clunky on fire road sections.',
    pros: [
      'GTX membrane keeps feet dry in wet conditions',
      'Rock plate prevents bruising on technical terrain',
      'Aggressive lugs grip loose dirt and mud',
      'Protective but not overbuilt — nimble on feet',
    ],
    cons: [
      'GTX adds warmth — feet can overheat in summer',
      'Slower drain than non-waterproof trail shoes',
      'Road-to-trail transitions feel clunky',
    ],
    sentiment_scores: [
      { dimension: 'traction', score: 96, label: 'Outstanding', positive_themes: ['Sticky rubber compound', 'Grips mud confidently'], negative_themes: ['Rocks collect in lugs sometimes'] },
      { dimension: 'cushioning', score: 72, label: 'Good', positive_themes: ['Rock plate is excellent protection'], negative_themes: ['Minimal cushion vs road shoes', 'Hard on pavement'] },
      { dimension: 'durability', score: 85, label: 'Excellent', positive_themes: ['Tough upper survives brush', 'Rubber holds on rocks'], negative_themes: [] },
      { dimension: 'comfort', score: 76, label: 'Good', positive_themes: ['Snug but not painful', 'Secure lacing'], negative_themes: ['Stiff feel takes miles to break in', 'Warm in summer'] },
      { dimension: 'fit', score: 78, label: 'Very Good', positive_themes: ['Heel cup holds well on descents'], negative_themes: ['Narrow across midfoot', 'Pinky toe pressure reported'] },
      { dimension: 'breathability', score: 45, label: 'Below Average', positive_themes: ['Waterproof is a trade-off'], negative_themes: ['Feet sweat in GTX', 'Summer use uncomfortable'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'REI', sentiment: 'positive', excerpt: 'Ran a 50K in the Cascades in pouring rain. Feet stayed dry the entire 9 hours. The grip on wet roots is unreal — never felt sketchy once.', date: '2026-02-05' },
      { source: 'community', platform: 'r/ultrarunning', sentiment: 'mixed', excerpt: 'GTX is amazing in the PNW but I wouldn\'t recommend for Southwest desert running. Feet get torched in heat. Have two pairs for different conditions.', date: '2025-12-22' },
    ],
    source_distribution: { retail: 50, editorial: 25, community: 25 },
    last_updated: '2026-03-05',
    verified_purchase_ratio: 0.88,
  },
  {
    id: 'rs-004',
    title: 'ZeroG Minimal 3',
    brand: 'ZeroG',
    category: 'fitness-sports',
    price: 89,
    shipping_days: 3,
    retailers: ['Amazon', 'ZeroG Direct'],
    rating: 4.1,
    review_count: 2140,
    feature_tags: ['Minimal', 'Zero drop', 'Barefoot feel', 'Flexible', 'Lightweight 185g', 'Form training'],
    image_color: '#f4a261',
    image_emoji: '🦶',
    summary: 'Zero-drop minimalist shoe for form correction and foot strengthening. A niche but loyal following among barefoot running advocates.',
    pros: [
      'Promotes natural running form',
      'Ultra-lightweight 185g per shoe',
      'Wide toe box encourages toe splay',
    ],
    cons: [
      'Significant transition period — risk of injury if rushed',
      'No cushioning — painful on hard surfaces initially',
      'Not appropriate for beginners',
    ],
    sentiment_scores: [
      { dimension: 'comfort', score: 55, label: 'Average', positive_themes: ['Natural feel after adaptation', 'Foot-shaped toe box'], negative_themes: ['Painful for conventional runners', '6-week transition needed'] },
      { dimension: 'fit', score: 85, label: 'Excellent', positive_themes: ['Anatomically wide toe box', 'Works for wide feet'], negative_themes: [] },
      { dimension: 'cushioning', score: 20, label: 'Very Low', positive_themes: ['Ground feel is the point'], negative_themes: ['Hard surfaces unforgiving', 'Not for long distances initially'] },
      { dimension: 'durability', score: 80, label: 'Very Good', positive_themes: ['Simple construction lasts', 'Easy to clean'], negative_themes: [] },
      { dimension: 'traction', score: 72, label: 'Good', positive_themes: ['Flexible rubber sole grips well'], negative_themes: [] },
      { dimension: 'value', score: 91, label: 'Outstanding', positive_themes: ['Excellent price for specialty shoe'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'community', platform: 'r/barefoot', sentiment: 'positive', excerpt: 'These fixed my chronic plantar fasciitis after 2 years of pain. The transition was hard but worth every step. Now running pain-free at 50 miles a week.', date: '2026-01-18' },
      { source: 'retail', platform: 'Amazon', sentiment: 'mixed', excerpt: 'Do NOT jump straight into these from cushioned shoes. Injured myself because I didn\'t read the transition guide. When done right, genuinely special.', date: '2026-02-09' },
    ],
    source_distribution: { retail: 45, editorial: 15, community: 40 },
    last_updated: '2026-02-25',
    verified_purchase_ratio: 0.85,
  },
];

// ── OFFICE CHAIRS ────────────────────────────────────────────────────────────

const officeChairs: Product[] = [
  {
    id: 'oc-001',
    title: 'ErgoSeat Pro Mesh V3',
    brand: 'ErgoSeat',
    category: 'home-office-furniture',
    price: 549,
    original_price: 649,
    shipping_days: 5,
    retailers: ['Amazon', 'ErgoSeat Direct', 'Costco'],
    rating: 4.6,
    review_count: 5840,
    feature_tags: ['Lumbar adjustable', 'Breathable mesh', 'Armrest 4D', 'Tilt tension', 'Headrest', '12yr warranty'],
    image_color: '#1b4332',
    image_emoji: '🪑',
    summary: 'Full ergonomic mesh chair with 14 points of adjustment. Consistently recommended by remote workers and physical therapists for long sitting sessions.',
    pros: [
      '14-point adjustment handles virtually any body type',
      'Breathable mesh back eliminates back sweat',
      '4D armrests with soft-touch pads',
      '12-year warranty indicates quality confidence',
    ],
    cons: [
      'Assembly takes 60–90 minutes for one person',
      'Mesh seat can feel firm compared to foam alternatives',
      'Headrest doesn\'t work well for under-5\'8"',
    ],
    sentiment_scores: [
      { dimension: 'lumbar_support', score: 92, label: 'Excellent', positive_themes: ['Adjustable lumbar hits the right spot', 'Eliminated back pain for many'], negative_themes: ['Takes time to dial in position'] },
      { dimension: 'comfort', score: 85, label: 'Excellent', positive_themes: ['All-day comfort', 'Breathable back'], negative_themes: ['Seat pan harder than foam chairs'] },
      { dimension: 'adjustability', score: 96, label: 'Outstanding', positive_themes: ['14 points of adjustment is comprehensive', 'Works for 5\'2"–6\'5" range'], negative_themes: ['Overwhelming to new users'] },
      { dimension: 'build_quality', score: 88, label: 'Excellent', positive_themes: ['Sturdy aluminum base', 'Quality casters'], negative_themes: ['Some plastic components creak over time'] },
      { dimension: 'assembly', score: 62, label: 'Below Average', positive_themes: ['Instructions are clear', 'Hardware quality is good'], negative_themes: ['60-90 min solo assembly', 'Heavy to move around'] },
      { dimension: 'value', score: 78, label: 'Good', positive_themes: ['Less than Herman Miller', '12-year warranty included'], negative_themes: ['Expensive if budget is priority'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'I\'ve had 3 back surgeries and my neurosurgeon specifically recommended this model. After 8 months working from home, my chronic pain is dramatically reduced. Worth every dollar.', date: '2026-01-25' },
      { source: 'community', platform: 'r/workfromhome', sentiment: 'positive', excerpt: 'Top recommendation in every WFH setup thread for a reason. Take a full afternoon for assembly and spend 30 minutes adjusting it to your body. It\'s a different chair after that.', date: '2026-02-18' },
      { source: 'editorial', platform: 'WireCutter', sentiment: 'positive', excerpt: 'The ErgoSeat Pro Mesh V3 delivers Herman Miller-level ergonomics at roughly half the price. The lumbar support system in particular is the best we\'ve tested under $700.', date: '2025-12-10' },
    ],
    source_distribution: { retail: 55, editorial: 25, community: 20 },
    last_updated: '2026-03-10',
    is_bestseller: true,
    is_editors_pick: true,
    verified_purchase_ratio: 0.88,
  },
  {
    id: 'oc-002',
    title: 'ComfortPlus Executive 500',
    brand: 'ComfortPlus',
    category: 'home-office-furniture',
    price: 329,
    shipping_days: 3,
    retailers: ['Amazon', 'Staples', 'Office Depot'],
    rating: 4.3,
    review_count: 8650,
    feature_tags: ['Memory foam', 'High-back', 'Bonded leather', '2D armrest', 'Headrest', 'Lumbar pillow'],
    image_color: '#1c1c1e',
    image_emoji: '💼',
    summary: 'High-back executive chair with memory foam cushioning. Best for users who prefer a plush sit over mesh. Popular for video calls due to its executive appearance.',
    pros: [
      'Memory foam feels luxurious for shorter sessions',
      'High back provides head and neck support',
      'Professional appearance for video calls',
      'Assembly is quick — under 30 minutes',
    ],
    cons: [
      'Bonded leather peels after 12–18 months',
      'Not breathable — back sweat in warm rooms',
      'Lumbar pillow is not adjustable enough',
    ],
    sentiment_scores: [
      { dimension: 'comfort', score: 80, label: 'Very Good', positive_themes: ['Immediate plush feel', 'Head support appreciated'], negative_themes: ['Hot in summer', 'Cushion compresses over time'] },
      { dimension: 'lumbar_support', score: 65, label: 'Below Average', positive_themes: ['Included pillow helps'], negative_themes: ['Pillow position limited', 'Not built-in lumbar'] },
      { dimension: 'build_quality', score: 62, label: 'Below Average', positive_themes: ['Looks nice initially'], negative_themes: ['Bonded leather peels at 12-18mo', 'Armrests wobble after 6mo'] },
      { dimension: 'adjustability', score: 58, label: 'Average', positive_themes: ['Height adjustment works well'], negative_themes: ['2D armrests limited', 'Tilt tension coarse'] },
      { dimension: 'assembly', score: 88, label: 'Excellent', positive_themes: ['Under 30 min', 'Clear instructions', 'Lightweight boxes'], negative_themes: [] },
      { dimension: 'value', score: 72, label: 'Good', positive_themes: ['Affordable entry price'], negative_themes: ['Replacement cost high after peeling', 'Short effective lifespan'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'mixed', excerpt: 'Comfortable for the first year — genuinely plush. Then the leather started peeling and now it looks terrible. Buy the fabric version if they make it.', date: '2025-11-30' },
      { source: 'retail', platform: 'Staples', sentiment: 'positive', excerpt: 'Perfect for our small office. Customers comment on how professional it looks and it was assembled in 20 minutes. Functional and looks the part.', date: '2026-01-12' },
    ],
    source_distribution: { retail: 78, editorial: 8, community: 14 },
    last_updated: '2026-03-01',
    verified_purchase_ratio: 0.86,
  },
  {
    id: 'oc-003',
    title: 'BackSaver Lumbar Pro',
    brand: 'BackSaver',
    category: 'home-office-furniture',
    price: 799,
    shipping_days: 7,
    retailers: ['BackSaver Direct', 'Amazon Business'],
    rating: 4.8,
    review_count: 2210,
    feature_tags: ['Medical-grade', 'Dynamic lumbar', 'Posture correction', 'Zero-gravity tilt', '15yr warranty', 'US-assembled'],
    image_color: '#0d1b2a',
    image_emoji: '🏥',
    summary: 'Medical-grade ergonomic chair with dynamic lumbar that follows your spine movement. Recommended by chiropractors and designed in collaboration with spinal health experts.',
    pros: [
      'Dynamic lumbar adjusts as you shift position',
      'Zero-gravity tilt reduces spinal pressure by 40%',
      'Medical-grade foam and US assembly',
      '15-year warranty — industry-leading confidence',
    ],
    cons: [
      'High price relative to competition',
      'Appearance is clinical — not executive aesthetic',
      '7-day shipping is slower than alternatives',
    ],
    sentiment_scores: [
      { dimension: 'lumbar_support', score: 99, label: 'Outstanding', positive_themes: ['Dynamic lumbar is genuinely different', 'Eliminates back pain for chronic sufferers'], negative_themes: [] },
      { dimension: 'comfort', score: 91, label: 'Excellent', positive_themes: ['Zero-gravity position is life-changing', 'Medical foam retains shape'], negative_themes: ['Firm feel takes adjustment', 'Not luxurious'] },
      { dimension: 'build_quality', score: 96, label: 'Outstanding', positive_themes: ['US-assembled quality evident', 'Parts available for 15+ years'], negative_themes: [] },
      { dimension: 'adjustability', score: 88, label: 'Excellent', positive_themes: ['Dynamic adjustment is unique', 'Well-documented setup guide'], negative_themes: ['Fewer manual adjustments than ErgoSeat'] },
      { dimension: 'assembly', score: 55, label: 'Average', positive_themes: ['Quality hardware'], negative_themes: ['Complex assembly', 'White glove service recommended'] },
      { dimension: 'value', score: 65, label: 'Below Average', positive_themes: ['15yr warranty amortizes cost', 'Medical ROI for pain sufferers'], negative_themes: ['Expensive upfront', 'Niche use case'] },
    ],
    review_excerpts: [
      { source: 'editorial', platform: 'Wirecutter', sentiment: 'positive', excerpt: 'If you have chronic back issues, the BackSaver Lumbar Pro is simply the best chair available. The dynamic lumbar support is unlike anything else and the warranty gives you peace of mind.', date: '2025-10-30' },
      { source: 'community', platform: 'r/backpain', sentiment: 'positive', excerpt: 'Spent $1,200 on physiotherapy last year. Then spent $799 on this chair. Haven\'t had a bad flare in 6 months. Wish I bought this first.', date: '2026-02-22' },
    ],
    source_distribution: { retail: 40, editorial: 38, community: 22 },
    last_updated: '2026-03-01',
    is_editors_pick: true,
    verified_purchase_ratio: 0.94,
  },
  {
    id: 'oc-004',
    title: 'TaskPro Mesh Lite',
    brand: 'TaskPro',
    category: 'home-office-furniture',
    price: 189,
    shipping_days: 2,
    retailers: ['Amazon', 'Walmart', 'Target'],
    rating: 4.1,
    review_count: 11200,
    feature_tags: ['Budget ergonomic', 'Mesh back', 'Adjustable height', 'Swivel', 'Under $200'],
    image_color: '#333d51',
    image_emoji: '📋',
    summary: 'Best budget ergonomic pick under $200. Mesh back prevents sweating and offers enough adjustability for most body types.',
    pros: [
      'Mesh back keeps air flowing',
      'Under $200 with ergonomic features',
      'Quick 20-minute assembly',
      'Available next-day via Amazon Prime',
    ],
    cons: [
      'Seat cushion thin — not for 8+ hour days',
      'Armrests wobble under pressure',
      'No headrest included',
    ],
    sentiment_scores: [
      { dimension: 'lumbar_support', score: 60, label: 'Acceptable', positive_themes: ['Built-in lumbar curve helps'], negative_themes: ['Not adjustable', 'Lower back ache after 6+ hours'] },
      { dimension: 'comfort', score: 63, label: 'Acceptable', positive_themes: ['Fine for 4–6 hour sessions'], negative_themes: ['Seat cushion too thin for all-day', 'Not for larger builds'] },
      { dimension: 'build_quality', score: 58, label: 'Below Average', positive_themes: ['Functional for price'], negative_themes: ['Plastic squeaks', 'Armrests wobble', 'Base feels flimsy'] },
      { dimension: 'adjustability', score: 55, label: 'Average', positive_themes: ['Height adjustment reliable'], negative_themes: ['1D armrests', 'No tilt tension'] },
      { dimension: 'assembly', score: 85, label: 'Excellent', positive_themes: ['20 minutes', 'Lightweight', 'Clear manual'], negative_themes: [] },
      { dimension: 'value', score: 85, label: 'Excellent', positive_themes: ['Best at this price point', 'Amazon Prime delivery'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'Perfect for my home office guest setup or for someone who just needs a functional desk chair. Wouldn\'t want this as my main chair for 8 hours but it does the job.', date: '2026-01-08' },
      { source: 'retail', platform: 'Walmart', sentiment: 'mixed', excerpt: 'It\'s fine. Not special. Back gets uncomfortable after about 5 hours. For the price it does what it says. Upgrade when your budget allows.', date: '2026-02-16' },
    ],
    source_distribution: { retail: 82, editorial: 5, community: 13 },
    last_updated: '2026-03-12',
    is_bestseller: true,
    verified_purchase_ratio: 0.87,
  },
];

// ── ROBOT VACUUMS ────────────────────────────────────────────────────────────

const robotVacuums: Product[] = [
  {
    id: 'rv-001',
    title: 'CleanBot Omega S20 Pro',
    brand: 'CleanBot',
    category: 'home-appliances',
    price: 649,
    original_price: 799,
    shipping_days: 2,
    retailers: ['Amazon', 'Best Buy', 'CleanBot Direct'],
    rating: 4.8,
    review_count: 7140,
    feature_tags: ['Auto-empty dock', 'LiDAR mapping', '6000Pa suction', 'Mop combo', 'AI obstacle avoid', 'Multi-floor maps'],
    image_color: '#1a1a2e',
    image_emoji: '🤖',
    summary: 'The most capable robot vacuum/mop combo available under $700. LiDAR mapping with AI obstacle avoidance eliminates the stuck-on-charging-cable frustration of older models.',
    pros: [
      'LiDAR mapping creates precise floor plans',
      'AI identifies and avoids 32 obstacle types including cables and pet waste',
      'Auto-empty dock holds 60 days of debris',
      'Mop lifts automatically on carpet',
    ],
    cons: [
      'Dock footprint is large — needs 18" clearance',
      'App can feel overwhelming with settings',
      'Struggles with black rugs (LiDAR limitation)',
    ],
    sentiment_scores: [
      { dimension: 'suction_power', score: 93, label: 'Excellent', positive_themes: ['Picks up pet hair completely', 'Deep carpet cleaning'], negative_themes: [] },
      { dimension: 'navigation', score: 95, label: 'Outstanding', positive_themes: ['Never gets stuck', 'Precise room mapping', 'No-go zones work perfectly'], negative_themes: ['Black rug LiDAR confusion', 'Initial mapping takes time'] },
      { dimension: 'app_experience', score: 82, label: 'Very Good', positive_themes: ['Detailed scheduling', 'Zone cleaning is powerful'], negative_themes: ['Setting count is overwhelming', 'Occasional connectivity drop'] },
      { dimension: 'noise_level', score: 65, label: 'Acceptable', positive_themes: ['Quiet mode is usable during work calls'], negative_themes: ['Max power mode is loud', 'Dock auto-empty is jarring'] },
      { dimension: 'durability', score: 85, label: 'Excellent', positive_themes: ['Metal brush roll', 'Premium build'], negative_themes: [] },
      { dimension: 'value', score: 79, label: 'Good', positive_themes: ['Feature density for the price', 'On sale frequently'], negative_themes: ['Still expensive', 'Dock consumables add cost'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'Two large dogs, tile and carpet. This thing has changed my life. Maps every room perfectly, never touches my dog\'s food bowls, and the auto-empty means I forget it exists.', date: '2026-02-28' },
      { source: 'editorial', platform: 'Wirecutter', sentiment: 'positive', excerpt: 'The S20 Pro navigates our test home with fewer stuck incidents than any robot vacuum we\'ve tested. The AI obstacle avoidance is meaningfully better — not a marketing claim.', date: '2026-01-15' },
      { source: 'community', platform: 'r/roomba', sentiment: 'mixed', excerpt: 'Excellent vacuum. The mop attachment is mediocre — don\'t buy this specifically for mopping. For vacuuming, nothing comes close at this price.', date: '2026-03-01' },
    ],
    source_distribution: { retail: 58, editorial: 28, community: 14 },
    last_updated: '2026-03-14',
    is_bestseller: true,
    is_editors_pick: true,
    verified_purchase_ratio: 0.91,
  },
  {
    id: 'rv-002',
    title: 'SwiftClean Budget X3',
    brand: 'SwiftClean',
    category: 'home-appliances',
    price: 179,
    shipping_days: 2,
    retailers: ['Amazon', 'Walmart', 'Target'],
    rating: 4.2,
    review_count: 14200,
    feature_tags: ['Budget', 'Gyro navigation', '2200Pa', 'Self-charging', 'Quiet mode', 'Schedule'],
    image_color: '#333',
    image_emoji: '🔄',
    summary: 'Best budget robot vacuum for small apartments. No fancy mapping but reliable navigation in simple floor plans. Handles hardwood and short-pile carpet well.',
    pros: [
      'Best-in-class at under $200',
      'Runs quietly — usable during work calls',
      'Reliable self-charging return',
      'Simple app with no learning curve',
    ],
    cons: [
      'Random navigation pattern covers less efficiently',
      'Gets stuck on thicker rugs',
      'No auto-empty dock — manual emptying required',
    ],
    sentiment_scores: [
      { dimension: 'suction_power', score: 68, label: 'Acceptable', positive_themes: ['Good for hard floors', 'Fine on low-pile carpet'], negative_themes: ['Misses embedded pet hair', 'Struggles with thick carpet'] },
      { dimension: 'navigation', score: 55, label: 'Average', positive_themes: ['Finds its way back to dock', 'Simple spaces covered adequately'], negative_themes: ['Random pattern misses corners', 'Gets stuck on cables and rugs'] },
      { dimension: 'app_experience', score: 75, label: 'Good', positive_themes: ['Simple scheduling', 'Low learning curve'], negative_themes: ['Limited control', 'No zone cleaning'] },
      { dimension: 'noise_level', score: 85, label: 'Excellent', positive_themes: ['Very quiet', 'Usable during video calls'], negative_themes: [] },
      { dimension: 'durability', score: 70, label: 'Good', positive_themes: ['Reliable for 2+ years'], negative_themes: ['Brush roll wears faster', 'Filter needs frequent cleaning'] },
      { dimension: 'value', score: 96, label: 'Outstanding', positive_themes: ['Best value robot vacuum available'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'I live in a 500 sq ft apartment with hardwood floors. This little robot keeps my place immaculate. I run it every morning and never think about vacuuming anymore.', date: '2026-01-14' },
      { source: 'community', platform: 'r/frugal', sentiment: 'positive', excerpt: 'Upgrade from broom to robot vacuum was the best quality-of-life purchase I\'ve made. Get the budget model first to see if you like the concept before spending $600+.', date: '2026-02-07' },
    ],
    source_distribution: { retail: 80, editorial: 7, community: 13 },
    last_updated: '2026-03-10',
    is_bestseller: true,
    verified_purchase_ratio: 0.88,
  },
  {
    id: 'rv-003',
    title: 'PetPro Turbo Max',
    brand: 'PetPro',
    category: 'home-appliances',
    price: 449,
    shipping_days: 3,
    retailers: ['Amazon', 'Chewy', 'PetPro Direct'],
    rating: 4.6,
    review_count: 4870,
    feature_tags: ['Pet hair specialist', 'Tangle-free brush', '5000Pa', 'HEPA filter', 'Allergen mode', 'Auto-empty'],
    image_color: '#5c4033',
    image_emoji: '🐾',
    summary: 'Purpose-built for pet owners with a tangle-free rubber brush roll and HEPA filtration. Zero hair tangles reported in over 4,000 reviews.',
    pros: [
      'Rubber brush roll completely eliminates hair tangling',
      'HEPA filtration captures pet dander and allergens',
      'Auto-empty dock with allergen-seal bags',
      'Specific "pet mode" increases frequency near pet areas',
    ],
    cons: [
      'Navigation uses camera mapping — less precise than LiDAR',
      'Camera mapping raises privacy concerns for some users',
      'Auto-empty bags are proprietary ($12 per 3-pack)',
    ],
    sentiment_scores: [
      { dimension: 'suction_power', score: 90, label: 'Excellent', positive_themes: ['Eliminates pet hair from carpet', 'Even reaches fur in corners'], negative_themes: [] },
      { dimension: 'navigation', score: 80, label: 'Very Good', positive_themes: ['Camera maps multi-room homes well', 'Finds dock reliably'], negative_themes: ['Camera less precise than LiDAR', 'Privacy concern about camera'] },
      { dimension: 'app_experience', score: 85, label: 'Excellent', positive_themes: ['Pet-specific scheduling', 'Zone frequency control'], negative_themes: ['Privacy settings buried in app'] },
      { dimension: 'noise_level', score: 60, label: 'Acceptable', positive_themes: ['Normal mode reasonable'], negative_themes: ['Pet mode is noticeably loud', 'Dogs and cats dislike the sound'] },
      { dimension: 'durability', score: 88, label: 'Excellent', positive_themes: ['Brush roll never tangles', 'HEPA filter easy to replace'], negative_themes: ['Proprietary bags add ongoing cost'] },
      { dimension: 'value', score: 76, label: 'Good', positive_themes: ['Specialized pet value justified'], negative_themes: ['Bag cost adds up', 'Cheaper LiDAR vacuums exist'] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Chewy', sentiment: 'positive', excerpt: 'Three huskies. I used to vacuum every day. Now the PetPro runs twice a day automatically and I vacuum maybe once a week for deep cleaning. The rubber brushroll is everything.', date: '2026-02-19' },
      { source: 'community', platform: 'r/dogs', sentiment: 'positive', excerpt: 'Finally a robot vacuum that doesn\'t turn into a hair ball after 10 minutes. Regular brush rolls get clogged with long dog hair in one run. This has never tangled once.', date: '2026-01-28' },
    ],
    source_distribution: { retail: 60, editorial: 15, community: 25 },
    last_updated: '2026-03-08',
    is_editors_pick: true,
    verified_purchase_ratio: 0.93,
  },
];

// ── SKINCARE MOISTURIZERS ────────────────────────────────────────────────────

const moisturizers: Product[] = [
  {
    id: 'sk-001',
    title: 'HydraCore Daily Barrier Cream',
    brand: 'HydraCore',
    category: 'beauty-personal-care',
    price: 42,
    original_price: 52,
    shipping_days: 2,
    retailers: ['Sephora', 'Amazon', 'Target', 'HydraCore.com'],
    rating: 4.7,
    review_count: 22840,
    feature_tags: ['Fragrance-free', 'Ceramide-rich', 'Sensitive skin', 'Dermatologist tested', 'Non-comedogenic', 'SPF 30'],
    image_color: '#f8edeb',
    image_emoji: '✨',
    summary: 'Dermatologist-recommended barrier-repair moisturizer with ceramides and hyaluronic acid. Most-reviewed sensitive skin moisturizer in our catalog with overwhelmingly positive sentiment.',
    pros: [
      'Ceramide complex repairs damaged skin barrier',
      'Fragrance-free — safe for reactive and rosacea-prone skin',
      'SPF 30 built-in eliminates separate sunscreen step',
      'Non-comedogenic formula won\'t clog pores',
    ],
    cons: [
      'Slightly greasy finish on oily skin types',
      'SPF limits suitability as standalone PM moisturizer',
      'Not moisturizing enough for very dry/eczema skin',
    ],
    sentiment_scores: [
      { dimension: 'hydration', score: 85, label: 'Excellent', positive_themes: ['Immediate plump effect', 'Lasting 8-12 hour hydration'], negative_themes: ['Insufficient for very dry skin', 'Oily by midday for some'] },
      { dimension: 'texture', score: 82, label: 'Very Good', positive_themes: ['Lightweight', 'Absorbs quickly', 'No white cast with SPF'], negative_themes: ['Slightly greasy on oily skin', 'Pilling under makeup for some'] },
      { dimension: 'effectiveness', score: 90, label: 'Excellent', positive_themes: ['Visibly improved skin texture', 'Reduced redness', 'Fixed dry patches'], negative_themes: [] },
      { dimension: 'scent', score: 95, label: 'Outstanding', positive_themes: ['Truly fragrance-free', 'No synthetic scent'], negative_themes: ['Some detect faint "clinical" smell'] },
      { dimension: 'absorption', score: 78, label: 'Good', positive_themes: ['Quick absorption', 'Not tacky'], negative_themes: ['Slight greasiness on oily skin'] },
      { dimension: 'value', score: 84, label: 'Excellent', positive_themes: ['Comparable quality to $80+ options', 'Large jar lasts 4-6 months'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Sephora', sentiment: 'positive', excerpt: 'I have rosacea, eczema, AND acne-prone skin. Finding something that doesn\'t trigger a reaction has taken years. This is my holy grail. Skin is finally calm and hydrated.', date: '2026-03-02' },
      { source: 'community', platform: 'r/SkincareAddiction', sentiment: 'positive', excerpt: 'Standard recommendation here for anyone with a compromised skin barrier. The ceramide-to-NMF ratio is excellent and the SPF formulation doesn\'t cause issues.', date: '2026-01-25' },
      { source: 'editorial', platform: 'Allure', sentiment: 'positive', excerpt: 'Best of Beauty winner for the third consecutive year. HydraCore nailed the sensitive skin formula in a way that expensive brands haven\'t.', date: '2025-10-15' },
    ],
    source_distribution: { retail: 55, editorial: 20, community: 25 },
    last_updated: '2026-03-15',
    is_bestseller: true,
    is_editors_pick: true,
    verified_purchase_ratio: 0.92,
  },
  {
    id: 'sk-002',
    title: 'LuxGlow Night Repair Serum-Cream',
    brand: 'LuxGlow',
    category: 'beauty-personal-care',
    price: 89,
    shipping_days: 3,
    retailers: ['Sephora', 'Ulta', 'Nordstrom', 'LuxGlow.com'],
    rating: 4.5,
    review_count: 9320,
    feature_tags: ['Retinol 0.3%', 'Night formula', 'Anti-aging', 'Peptide complex', 'Hyaluronic acid', 'Cruelty-free'],
    image_color: '#2d1b69',
    image_emoji: '🌙',
    summary: 'Premium night treatment combining retinol with a moisture-locking peptide complex. Used by skincare enthusiasts targeting fine lines and texture improvement.',
    pros: [
      'Retinol 0.3% at an accessible price point',
      'Peptide complex minimizes retinol irritation',
      'Visible skin texture improvement within 4 weeks',
      'Hyaluronic acid prevents retinol-induced dryness',
    ],
    cons: [
      'Not for beginners — retinol requires proper introduction',
      'Purging phase (2–3 weeks) expected',
      'Expensive relative to drugstore retinol options',
    ],
    sentiment_scores: [
      { dimension: 'effectiveness', score: 91, label: 'Excellent', positive_themes: ['Visible wrinkle reduction at 8 weeks', 'Texture dramatically smoother', 'Glow noted by others'], negative_themes: ['Takes patience', 'Purging phase is real'] },
      { dimension: 'hydration', score: 80, label: 'Very Good', positive_themes: ['Hyaluronic cushion prevents retinol dryness'], negative_themes: ['Extra moisturizer needed for dry skin types in winter'] },
      { dimension: 'texture', score: 85, label: 'Excellent', positive_themes: ['Luxurious feel', 'Absorbs completely overnight'], negative_themes: ['Too heavy as AM moisturizer', 'Night-only for best results'] },
      { dimension: 'scent', score: 72, label: 'Good', positive_themes: ['Light pleasant scent'], negative_themes: ['Fragrance may irritate sensitive skin', 'Scent fades quickly'] },
      { dimension: 'absorption', score: 82, label: 'Very Good', positive_themes: ['Fast absorption for a rich cream'], negative_themes: [] },
      { dimension: 'value', score: 65, label: 'Acceptable', positive_themes: ['Better than $200 department store retinols'], negative_themes: ['CeraVe retinol at $18 competes favorably'] },
    ],
    review_excerpts: [
      { source: 'community', platform: 'r/SkincareAddiction', sentiment: 'positive', excerpt: 'Using this at 38 and people keep asking if I\'ve had work done. Committed to it through the purge (3 weeks of texture) and the transformation at week 6 was wild.', date: '2026-02-10' },
      { source: 'retail', platform: 'Sephora', sentiment: 'positive', excerpt: 'My dermatologist recommended a retinol and I chose this because the peptide buffer was appealing for sensitive skin. No purging at all — the buffering clearly works.', date: '2026-01-05' },
    ],
    source_distribution: { retail: 48, editorial: 25, community: 27 },
    last_updated: '2026-03-05',
    is_editors_pick: true,
    verified_purchase_ratio: 0.89,
  },
  {
    id: 'sk-003',
    title: 'AquaGel Ultra Hydro Booster',
    brand: 'AquaGel',
    category: 'beauty-personal-care',
    price: 28,
    shipping_days: 2,
    retailers: ['Target', 'Walmart', 'Amazon', 'CVS'],
    rating: 4.4,
    review_count: 18900,
    feature_tags: ['Oily skin', 'Oil-free', 'Gel formula', 'Niacinamide', 'Pore-minimizing', 'Non-comedogenic', 'Lightweight'],
    image_color: '#a8dadc',
    image_emoji: '💧',
    summary: 'Lightweight gel-cream for oily and combination skin types. Niacinamide visibly minimizes pores and controls shine throughout the day.',
    pros: [
      'Oil-free gel absorbs completely with no residue',
      'Niacinamide minimizes pores and reduces shine',
      'Works perfectly under makeup as a primer',
      'Under $30 with widely available drugstore distribution',
    ],
    cons: [
      'Insufficient hydration for dry or dehydrated skin',
      'No SPF in base formula',
      'Niacinamide may cause initial flushing for some',
    ],
    sentiment_scores: [
      { dimension: 'hydration', score: 72, label: 'Good', positive_themes: ['Hydrating without heaviness', 'Keeps skin balanced'], negative_themes: ['Not enough for dry skin', 'Dehydrated skin needs more'] },
      { dimension: 'texture', score: 94, label: 'Outstanding', positive_themes: ['Weightless gel feel', 'Perfect under makeup', 'No pilling'], negative_themes: [] },
      { dimension: 'effectiveness', score: 85, label: 'Excellent', positive_themes: ['Pore appearance reduced', 'Shine controlled all day', 'Niacinamide works noticeably'], negative_themes: ['Takes 3-4 weeks for pore results'] },
      { dimension: 'scent', score: 88, label: 'Excellent', positive_themes: ['Fresh clean scent', 'Minimal and inoffensive'], negative_themes: [] },
      { dimension: 'absorption', score: 97, label: 'Outstanding', positive_themes: ['Instant absorption', 'No tackiness whatsoever'], negative_themes: [] },
      { dimension: 'value', score: 95, label: 'Outstanding', positive_themes: ['Outstanding at $28', 'Lasts 3 months'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'community', platform: 'r/AsianBeauty', sentiment: 'positive', excerpt: 'THE oily skin moisturizer. It\'s the Western equivalent of water creams I loved importing. No stickiness, good niacinamide percentage, affordable. Repurchased 8 times.', date: '2026-02-25' },
      { source: 'retail', platform: 'Target', sentiment: 'positive', excerpt: 'I have combination skin and used to skip moisturizer because everything made me shiny. This is the first one I can use and not dread putting on. Makeup stays put too.', date: '2026-03-01' },
    ],
    source_distribution: { retail: 65, editorial: 12, community: 23 },
    last_updated: '2026-03-14',
    is_bestseller: true,
    verified_purchase_ratio: 0.90,
  },
  {
    id: 'sk-004',
    title: 'DermRepair Intensive Barrier Ointment',
    brand: 'DermRepair',
    category: 'beauty-personal-care',
    price: 34,
    shipping_days: 2,
    retailers: ['Amazon', 'Walgreens', 'CVS', 'Target'],
    rating: 4.6,
    review_count: 31200,
    feature_tags: ['Eczema', 'Very dry skin', 'Ointment', 'Petroleum-free', 'Fragrance-free', 'Dye-free', 'Doctor-developed'],
    image_color: '#fff8f0',
    image_emoji: '🩹',
    summary: 'Doctor-developed intensive moisturizer for eczema, psoriasis, and severely dry skin. Petroleum-free barrier formula endorsed by the National Eczema Association.',
    pros: [
      'National Eczema Association endorsed',
      'Petroleum-free but barrier-strong formulation',
      'Fragrance-free, dye-free for maximum sensitivity',
      'Works for eczema, psoriasis, extremely dry skin',
    ],
    cons: [
      'Rich consistency — takes time to absorb',
      'Not suitable as daytime face moisturizer for most',
      'Tube packaging runs out faster than jar equivalents',
    ],
    sentiment_scores: [
      { dimension: 'hydration', score: 98, label: 'Outstanding', positive_themes: ['Deepest hydration available without prescription', 'Fixes cracked and bleeding skin'], negative_themes: [] },
      { dimension: 'effectiveness', score: 96, label: 'Outstanding', positive_themes: ['Eczema flares resolved quickly', 'Doctor-recommended for chronic conditions'], negative_themes: ['Takes time for absorption', 'Not a quick fix for acute flares'] },
      { dimension: 'texture', score: 55, label: 'Average', positive_themes: ['Rich and nourishing', 'Night application excellent'], negative_themes: ['Too heavy for daytime use', 'Greasy initially', 'Not a face moisturizer for most'] },
      { dimension: 'scent', score: 96, label: 'Outstanding', positive_themes: ['No scent whatsoever', 'True fragrance-free'], negative_themes: [] },
      { dimension: 'absorption', score: 50, label: 'Below Average', positive_themes: ['Worth the wait for the result'], negative_themes: ['Slow absorption', 'Best applied at night', 'Can transfer to sheets'] },
      { dimension: 'value', score: 90, label: 'Excellent', positive_themes: ['Fraction of prescription cream cost', 'Large tube lasts months'], negative_themes: [] },
    ],
    review_excerpts: [
      { source: 'retail', platform: 'Amazon', sentiment: 'positive', excerpt: 'I spent $400 on dermatologist creams last year for my daughter\'s eczema. My derm then recommended this at $34. Same result. I felt a little cheated but mostly just grateful.', date: '2026-02-08' },
      { source: 'community', platform: 'r/eczema', sentiment: 'positive', excerpt: 'Standard rec in this sub for daily maintenance. Use it after every shower and you will dramatically reduce flare frequency. Not exciting but it works.', date: '2026-01-19' },
    ],
    source_distribution: { retail: 68, editorial: 15, community: 17 },
    last_updated: '2026-03-10',
    is_bestseller: true,
    verified_purchase_ratio: 0.94,
  },
];

// ── COMBINED CATALOG ─────────────────────────────────────────────────────────

export const ALL_PRODUCTS: Product[] = [
  ...headphones,
  ...runningShoes,
  ...officeChairs,
  ...robotVacuums,
  ...moisturizers,
];

export const CATEGORY_META: Record<Category, { label: string; icon: string; description: string; sentimentDimensions: SentimentDimension[] }> = {
  'electronics': {
    label: 'Electronics',
    icon: '📱',
    description: 'Phones, headphones, laptops, speakers, and consumer tech',
    sentimentDimensions: ['sound_quality', 'battery', 'build_quality', 'value', 'durability'],
  },
  'home-appliances': {
    label: 'Home Appliances',
    icon: '🏠',
    description: 'Vacuums, air purifiers, washing machines, and smart home devices',
    sentimentDimensions: ['suction_power', 'noise_level', 'durability', 'app_experience', 'value'],
  },
  'kitchen-cooking': {
    label: 'Kitchen & Cooking',
    icon: '🍳',
    description: 'Cookware, blenders, coffee makers, and kitchen gadgets',
    sentimentDimensions: ['build_quality', 'durability', 'effectiveness', 'value', 'customer_service'],
  },
  'fitness-sports': {
    label: 'Fitness & Sports',
    icon: '🏋️',
    description: 'Exercise equipment, running shoes, activewear, and sports gear',
    sentimentDimensions: ['comfort', 'durability', 'fit', 'cushioning', 'value'],
  },
  'clothing-footwear': {
    label: 'Clothing & Footwear',
    icon: '👕',
    description: 'Everyday wear, shoes, jackets, and accessories',
    sentimentDimensions: ['comfort', 'fit', 'durability', 'value', 'customer_service'],
  },
  'beauty-personal-care': {
    label: 'Beauty & Personal Care',
    icon: '💄',
    description: 'Skincare, haircare, grooming, and wellness products',
    sentimentDimensions: ['effectiveness', 'texture', 'scent', 'hydration', 'value'],
  },
  'home-office-furniture': {
    label: 'Home & Office Furniture',
    icon: '🪑',
    description: 'Desks, chairs, shelving, beds, and home organization',
    sentimentDimensions: ['comfort', 'build_quality', 'assembly', 'adjustability', 'value'],
  },
  'outdoor-garden': {
    label: 'Outdoor & Garden',
    icon: '🌿',
    description: 'Patio furniture, grills, gardening tools, and outdoor equipment',
    sentimentDimensions: ['durability', 'build_quality', 'value', 'customer_service', 'effectiveness'],
  },
  'toys-gaming': {
    label: 'Toys & Gaming',
    icon: '🎮',
    description: 'Video games, board games, kids toys, and hobby gear',
    sentimentDimensions: ['durability', 'value', 'build_quality', 'customer_service', 'effectiveness'],
  },
  'pet-supplies': {
    label: 'Pet Supplies',
    icon: '🐾',
    description: 'Pet food, beds, toys, grooming tools, and accessories',
    sentimentDimensions: ['durability', 'value', 'effectiveness', 'build_quality', 'customer_service'],
  },
  'health-wellness': {
    label: 'Health & Wellness',
    icon: '💊',
    description: 'Supplements, fitness trackers, massagers, and medical devices',
    sentimentDimensions: ['effectiveness', 'comfort', 'durability', 'value', 'customer_service'],
  },
  'tools-automotive': {
    label: 'Tools & Automotive',
    icon: '🔧',
    description: 'Power tools, hand tools, car accessories, and garage essentials',
    sentimentDimensions: ['durability', 'build_quality', 'value', 'effectiveness', 'customer_service'],
  },
};

export const STARTER_QUERIES = [
  { query: 'wireless noise-cancelling headphones for travel under $300', category: 'electronics' as Category },
  { query: 'robot vacuum for pet hair on carpet and hardwood', category: 'home-appliances' as Category },
  { query: 'running shoes for daily training with wide feet', category: 'fitness-sports' as Category },
  { query: 'ergonomic office chair for back pain under $600', category: 'home-office-furniture' as Category },
  { query: 'gentle moisturizer for sensitive and eczema-prone skin', category: 'beauty-personal-care' as Category },
];

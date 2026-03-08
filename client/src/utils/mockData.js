const SEEDS = [
  { city: 'Washington DC', lat: 38.9072, lng: -77.0369 },
  { city: 'New York', lat: 40.7128, lng: -74.006 },
  { city: 'London', lat: 51.5074, lng: -0.1278 },
  { city: 'Moscow', lat: 55.7558, lng: 37.6173 },
  { city: 'Beijing', lat: 39.9042, lng: 116.4074 },
  { city: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { city: 'New Delhi', lat: 28.6139, lng: 77.209 },
  { city: 'Jerusalem', lat: 31.7683, lng: 35.2137 },
  { city: 'Kyiv', lat: 50.4501, lng: 30.5234 },
  { city: 'Lagos', lat: 6.5244, lng: 3.3792 },
  { city: 'Sao Paulo', lat: -23.5505, lng: -46.6333 },
  { city: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { city: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { city: 'San Francisco', lat: 37.7749, lng: -122.4194 },
  { city: 'Berlin', lat: 52.52, lng: 13.405 },
];

const CATEGORY_NAMES = [
  'conflict',
  'politics',
  'economy',
  'technology',
  'environment',
  'science',
  'sports',
];

const OFFSETS = [
  [0, 0],
  [0.8, 0.5],
  [-0.6, 1.2],
  [1.1, -0.7],
  [-0.9, -1.0],
];

const POINT_CONFIGS = [
  { weight: 0.9, catIdx: 0, articles: 24 },
  { weight: 0.6, catIdx: 1, articles: 12 },
  { weight: 0.4, catIdx: 2, articles: 8 },
  { weight: 0.7, catIdx: 3, articles: 16 },
  { weight: 0.3, catIdx: 4, articles: 5 },
];

const COUNTS_PER_SEED = [4, 3, 3, 4, 3, 3, 4, 5, 4, 3, 3, 2, 4, 3, 2];

const HEADLINES = {
  conflict: [
    'Ceasefire negotiations enter critical phase amid rising tensions',
    'UN peacekeepers deployed to volatile border region',
    'Tensions escalate over disputed maritime territory',
    'Humanitarian corridor established for civilian evacuation',
    'Arms embargo extended following Security Council vote',
    'Militia groups agree to preliminary disarmament talks',
    'Cross-border shelling intensifies despite diplomatic efforts',
    'War crimes tribunal opens investigation into recent attacks',
  ],
  politics: [
    'Opposition party calls for snap election after coalition collapse',
    'Landmark constitutional amendment passes lower chamber',
    'Diplomatic envoy arrives for emergency bilateral summit',
    'Sanctions package targets key government officials',
    'Electoral commission certifies controversial ballot results',
    'Mass protests demand government transparency reforms',
    'Prime minister survives no-confidence vote by slim margin',
    'Foreign policy pivot signals new era of regional alliances',
  ],
  economy: [
    'Central bank raises interest rates to combat inflation spiral',
    'Tech sector layoffs accelerate amid funding drought',
    'Trade deficit widens to record levels in quarterly report',
    'Cryptocurrency regulation framework advances in parliament',
    'Housing market correction deepens across major metro areas',
    'Supply chain disruption threatens manufacturing output',
    'Unemployment claims fall to lowest level in two decades',
    'Major merger creates world\'s largest logistics conglomerate',
  ],
  technology: [
    'AI safety summit produces binding international framework',
    'Quantum computing breakthrough achieves error correction milestone',
    'Major data breach exposes millions of user credentials',
    'Autonomous vehicle fleet begins commercial operations',
    'Social media platform overhauls content moderation policy',
    'Semiconductor shortage eases as new fabrication plant opens',
    'Open-source AI model outperforms proprietary competitors',
    'Cybersecurity agency issues critical infrastructure warning',
  ],
  environment: [
    'Wildfire season breaks containment records across the region',
    'Coral reef restoration project shows unprecedented recovery',
    'Carbon capture facility begins full-scale commercial operations',
    'Flood waters inundate low-lying coastal neighborhoods',
    'Deforestation rate drops sharply after enforcement crackdown',
    'Renewable energy investment surpasses fossil fuel spending',
    'Drought emergency declared across agricultural heartland',
    'Antarctic ice shelf collapse accelerates beyond projections',
  ],
  science: [
    'Mars sample return mission enters final assembly phase',
    'Gene therapy trial delivers breakthrough for rare disease',
    'Deep-sea expedition discovers high number of new species',
    'Fusion reactor sustains plasma for record-breaking duration',
    'Telescope detects high volume of biosignature candidates in exoplanet atmosphere',
    'Vaccine platform shows cross-variant protection in clinical trials',
    'Neuroimaging study reveals new insights into memory formation',
    'Asteroid mining prototype successfully extracts rare minerals',
  ],
  sports: [
    'Underdog nation stuns defending champions in semifinal upset',
    'Record transfer fee shatters previous benchmark by wide margin',
    'Doping scandal rocks Olympic athletics delegation',
    'Historic stadium renovation approved after decades of debate',
    'Rookie sensation breaks long-standing scoring record',
    'League expansion adds two new franchises for upcoming season',
    'Injury concerns mount ahead of major tournament quarterfinals',
    'Esports viewership surpasses traditional broadcast numbers',
  ],
};

const SOURCES = ['Reuters', 'AP News', 'BBC', 'Al Jazeera', 'Bloomberg', 'NPR', 'The Guardian', 'France 24'];
const TIMES = ['12m ago', '34m ago', '1h ago', '2h ago', '3h ago', '5h ago', '8h ago', '14h ago'];

function generateArticles(pointId, category, count) {
  const pool = HEADLINES[category];
  const numArticles = Math.min(count, 6);
  const articles = [];

  for (let i = 0; i < numArticles; i++) {
    articles.push({
      title: pool[(pointId + i * 3) % pool.length],
      source: SOURCES[(pointId + i) % SOURCES.length],
      timeAgo: TIMES[(pointId + i * 2) % TIMES.length],
    });
  }

  return articles;
}

export function generateMockData() {
  const points = [];
  let id = 1;

  SEEDS.forEach((seed, seedIdx) => {
    const count = COUNTS_PER_SEED[seedIdx];

    for (let i = 0; i < count; i++) {
      const [latOff, lngOff] = OFFSETS[i];
      const config = POINT_CONFIGS[i];
      const catIdx = (config.catIdx + seedIdx) % CATEGORY_NAMES.length;
      const category = CATEGORY_NAMES[catIdx];

      points.push({
        id: id,
        lat: seed.lat + latOff,
        lng: seed.lng + lngOff,
        weight: config.weight,
        category,
        label: `${seed.city} — ${category.charAt(0).toUpperCase() + category.slice(1)}`,
        city: seed.city,
        articleCount: config.articles,
        articles: generateArticles(id, category, config.articles),
      });

      id++;
    }
  });

  return points;
}

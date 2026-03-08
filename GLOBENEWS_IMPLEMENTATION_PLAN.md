# GlobeNews — Implementation Plan

> An interactive 3D globe that visualizes global news as a real-time heatmap.
> **Constraint: Every tool, service, and dependency must be free (open-source or free tier).**

---

## 1. Project Overview

GlobeNews is a web application that renders an interactive 3D Earth in the browser. News articles are geocoded and displayed as heatmap hotspots on the globe surface. Users can rotate, zoom, pan, and click regions to explore articles tied to specific locations. The entire stack uses free and open-source technologies.

### Core Experience

- Spinning, draggable, zoomable 3D globe
- Heatmap layer showing news density by region
- Click a hotspot → article panel slides open with headlines, summaries, and source links
- Filter by category (politics, tech, science, conflict, environment, sports)
- Time scrubber to browse historical snapshots (past 7 days)
- Responsive — works on desktop and mobile (touch gestures)

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND                            │
│  React + Globe.gl + Deck.gl heatmap layer               │
│  Tailwind CSS for UI panels                             │
│  Deployed on Vercel / Cloudflare Pages (free tier)      │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API / WebSocket
┌──────────────────────▼──────────────────────────────────┐
│                     BACKEND                             │
│  Node.js (Express) or Python (FastAPI)                  │
│  Deployed on Railway / Render / Fly.io (free tier)      │
└──────┬──────────────────────┬───────────────────────────┘
       │                      │
┌──────▼───────┐   ┌──────────▼──────────┐
│   DATABASE   │   │   NEWS PIPELINE     │
│  PostgreSQL  │   │  GDELT + GNews API  │
│  + PostGIS   │   │  NLP geocoding      │
│  (Supabase   │   │  DBSCAN clustering  │
│   free tier) │   │  Cron scheduled     │
└──────────────┘   └─────────────────────┘
```

---

## 3. Tech Stack (All Free)

### Frontend

| Component          | Tool                        | Why                                                     |
| ------------------ | --------------------------- | ------------------------------------------------------- |
| Framework          | **React 18** (Vite)         | Fast dev server, tree-shaking, ecosystem                |
| 3D Globe           | **Globe.gl**                | Built on Three.js, native heatmap/hex layers, easy API  |
| Heatmap layer      | **Deck.gl HeatmapLayer**   | High-performance WebGL heatmaps, integrates with Globe  |
| UI / Styling       | **Tailwind CSS**            | Utility-first, small bundle, fast iteration             |
| State management   | **Zustand**                 | Lightweight, no boilerplate                             |
| HTTP client        | **Native fetch / SWR**      | SWR for caching + revalidation                          |
| Hosting            | **Vercel** (free tier)      | Generous free tier, git-push deploys                    |

### Backend

| Component          | Tool                            | Why                                                   |
| ------------------ | ------------------------------- | ----------------------------------------------------- |
| Runtime            | **Node.js 20** + Express        | (or Python + FastAPI — your preference)               |
| Scheduler          | **node-cron** / cron job        | Trigger pipeline every 15–30 min                      |
| Geocoding          | **Nominatim** (OpenStreetMap)   | Free, no API key, self-hostable                       |
| NLP (location extraction) | **compromise.js** or **spaCy** | Extract place names from headlines          |
| Clustering         | **DBSCAN** (density-dbscan npm) | Groups nearby articles into hotspots                  |
| Hosting            | **Render** (free tier)          | Free web service with cron support                    |

### Data Sources (Free)

| Source             | Details                                                                        |
| ------------------ | ------------------------------------------------------------------------------ |
| **GDELT Project**  | Free, real-time, global event data. Already geocoded with lat/lng. Primary source. |
| **GNews API**      | Free tier: 100 requests/day. Good for enriching with article content.          |
| **NewsAPI.org**    | Free dev tier: 100 requests/day. Headlines from 80k+ sources.                 |
| **MediaStack**     | Free tier: 500 requests/month. Backup source.                                 |
| **RSS feeds**      | BBC, Reuters, Al Jazeera, etc. Unlimited, no API key needed.                  |

### Database

| Component          | Tool                                 | Why                                            |
| ------------------ | ------------------------------------ | ---------------------------------------------- |
| Primary DB         | **PostgreSQL** via **Supabase**      | Free tier: 500MB, PostGIS support              |
| Spatial queries    | **PostGIS** extension                | "Articles within X km of click" queries        |
| Cache (optional)   | **Upstash Redis** (free tier)        | Cache the current globe state for fast loads   |

---

## 4. Data Pipeline (Detailed)

This is the heart of the system. It runs on a schedule and populates the database.

### Step 1 — Ingest Articles

```
Every 15 minutes:
  1. Fetch latest events from GDELT (already has lat/lng + category)
  2. Fetch headlines from GNews / NewsAPI (limited by free tier quotas)
  3. Parse RSS feeds from major outlets (unlimited)
  4. Deduplicate by URL hash
```

**GDELT specifics**: Query the GDELT GKG (Global Knowledge Graph) API:

```
https://api.gdeltproject.org/api/v2/doc/doc?query=*&mode=artlist&maxrecords=250&format=json
```

Returns articles with `seendate`, `title`, `url`, `sourcecountry`, and tone scores. For lat/lng, use the GDELT Events export which includes `ActionGeo_Lat` and `ActionGeo_Long`.

### Step 2 — Geocode Non-Geo Articles

For articles from GNews/NewsAPI/RSS that lack coordinates:

```
1. Extract location entities from headline + first paragraph
   - Use compromise.js:  nlp(text).places().out('array')
   - Or spaCy (Python):  [ent for ent in doc.ents if ent.label_ == 'GPE']

2. Geocode the most specific entity via Nominatim:
   GET https://nominatim.openstreetmap.org/search?q=Kyiv&format=json&limit=1
   → Returns lat, lng

3. Cache geocoding results (city name → coords) to avoid repeat lookups
   Nominatim rate limit: 1 request/second (respect this!)
```

### Step 3 — Categorize

Map articles to categories for filtering. GDELT provides CAMEO event codes which map to categories. For other sources, use keyword matching or a lightweight classifier:

```
Categories:
  - conflict    (war, attack, military, protest)
  - politics    (election, government, policy, law)
  - economy     (market, trade, inflation, GDP)
  - technology  (AI, launch, startup, cyber)
  - environment (climate, earthquake, flood, wildfire)
  - science     (research, discovery, space, health)
  - sports      (match, tournament, championship)
```

### Step 4 — Cluster

Group articles by geographic proximity to create heatmap points:

```python
from sklearn.cluster import DBSCAN
import numpy as np

coords = np.array([[lat1, lng1], [lat2, lng2], ...])
clustering = DBSCAN(eps=0.5, min_samples=2, metric='haversine').fit(np.radians(coords))

# Each cluster becomes one hotspot with:
#   - centroid lat/lng
#   - article_count (drives heatmap intensity)
#   - top articles (by recency or relevance)
#   - dominant category
```

### Step 5 — Store

```sql
-- Articles table
CREATE TABLE articles (
    id            SERIAL PRIMARY KEY,
    title         TEXT NOT NULL,
    url           TEXT UNIQUE NOT NULL,
    source        TEXT,
    category      TEXT,
    location_name TEXT,
    coords        GEOGRAPHY(POINT, 4326),
    published_at  TIMESTAMPTZ,
    ingested_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Clusters table (refreshed each pipeline run)
CREATE TABLE clusters (
    id             SERIAL PRIMARY KEY,
    centroid       GEOGRAPHY(POINT, 4326),
    article_count  INT,
    intensity      FLOAT,  -- normalized 0-1
    top_category   TEXT,
    updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index
CREATE INDEX idx_articles_coords ON articles USING GIST(coords);
CREATE INDEX idx_clusters_centroid ON clusters USING GIST(centroid);
```

---

## 5. API Endpoints

```
GET  /api/clusters
     → Returns all current clusters with centroid, intensity, category
     → Used to render the heatmap on initial load
     Query params: ?category=conflict&since=2025-03-01

GET  /api/clusters/:id/articles
     → Returns articles belonging to a cluster
     → Used when user clicks a hotspot

GET  /api/articles/nearby?lat=X&lng=Y&radius=200
     → PostGIS spatial query for articles near a click point
     → Fallback for clicking between cluster centroids

GET  /api/categories
     → Returns list of categories with article counts

WS   /ws/updates
     → WebSocket that pushes new cluster data as pipeline runs
     → Frontend subscribes on load for live updates
```

---

## 6. Frontend Implementation

### Globe Setup (Globe.gl)

```javascript
import Globe from 'globe.gl';

const globe = Globe()
  .globeImageUrl('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
  .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
  .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
  .showAtmosphere(true)
  .atmosphereColor('lightskyblue')
  .atmosphereAltitude(0.15)

  // Heatmap layer
  .heatmapsData([{
    points: clusters.map(c => ({
      lat: c.lat,
      lng: c.lng,
      weight: c.intensity
    })),
    bandwidth: 3,
    colorSaturation: 2.5,
    baseAltitude: 0.01,
    weightColor: point => {
      // Color by intensity: yellow → orange → red
      const t = point.weight;
      return `rgba(${255}, ${Math.round(255 * (1 - t))}, 0, ${0.6 + t * 0.4})`;
    }
  }])

  // Clickable points layer
  .pointsData(clusters)
  .pointLat('lat')
  .pointLng('lng')
  .pointAltitude(d => d.intensity * 0.1)
  .pointRadius(d => Math.sqrt(d.article_count) * 0.3)
  .pointColor(d => categoryColors[d.top_category])
  .onPointClick(handleClusterClick)

  (document.getElementById('globe-container'));
```

### UI Components

```
src/
├── components/
│   ├── GlobeView.jsx          # Main globe with layers
│   ├── ArticlePanel.jsx       # Slide-out panel on hotspot click
│   ├── ArticleCard.jsx        # Individual article in panel
│   ├── CategoryFilter.jsx     # Toggle buttons for categories
│   ├── TimeScrubber.jsx       # Range slider for date filtering
│   ├── SearchBar.jsx          # Search by location or keyword
│   ├── HeatmapLegend.jsx      # Color scale legend
│   └── LoadingOverlay.jsx     # Initial load spinner
├── hooks/
│   ├── useGlobeData.js        # SWR hook for cluster data
│   ├── useWebSocket.js        # Live update subscription
│   └── useGlobeControls.js    # Zoom/pan/rotate state
├── stores/
│   └── globeStore.js          # Zustand store
├── utils/
│   ├── categories.js          # Category colors + labels
│   └── geo.js                 # Distance calculations
├── App.jsx
└── main.jsx
```

### Interaction Flow

```
1. Page loads → fetch /api/clusters → render heatmap + points on globe
2. Globe auto-rotates slowly until user interacts
3. User clicks a hotspot →
     a. Stop rotation
     b. Animate camera to zoom into region
     c. Fetch /api/clusters/:id/articles
     d. Slide open ArticlePanel with results
4. User applies category filter → re-fetch clusters with ?category=X
5. User drags time scrubber → re-fetch clusters with ?since=DATE
6. WebSocket pushes update → merge new clusters into state, animate changes
```

---

## 7. Project Structure

```
globenews/
├── client/                     # React frontend
│   ├── public/
│   │   └── textures/           # Earth textures (free NASA Blue Marble)
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── stores/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Node.js backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── clusters.js
│   │   │   ├── articles.js
│   │   │   └── categories.js
│   │   ├── pipeline/
│   │   │   ├── ingest.js       # Fetch from GDELT, GNews, RSS
│   │   │   ├── geocode.js      # Nominatim geocoding
│   │   │   ├── categorize.js   # Keyword/NLP categorization
│   │   │   ├── cluster.js      # DBSCAN clustering
│   │   │   └── scheduler.js    # node-cron orchestration
│   │   ├── db/
│   │   │   ├── schema.sql      # PostGIS tables
│   │   │   └── client.js       # Postgres connection
│   │   ├── websocket.js        # WS update broadcasting
│   │   └── index.js            # Express app entry
│   ├── .env.example
│   └── package.json
│
├── README.md
├── .gitignore
└── docker-compose.yml          # Local dev with Postgres + PostGIS
```

---

## 8. Phase-by-Phase Build Plan

### Phase 1 — Static Globe (Days 1–3)

**Goal:** Interactive globe rendering in the browser with mock data.

- [ ] Scaffold React project with Vite + Tailwind
- [ ] Install globe.gl, render a spinning Earth
- [ ] Add NASA Blue Marble texture (free: `visibleearth.nasa.gov`)
- [ ] Implement smooth zoom, pan, rotate with mouse + touch
- [ ] Create 50 mock data points with random lat/lng/intensity
- [ ] Render mock heatmap layer on globe
- [ ] Add click handler that logs point data to console
- [ ] Implement auto-rotate that pauses on interaction

**Deliverable:** A beautiful spinning globe with fake hotspots you can interact with.

### Phase 2 — News Pipeline MVP (Days 4–7)

**Goal:** Real news data flowing from GDELT into a database.

- [ ] Set up Supabase project (free tier), enable PostGIS
- [ ] Create `articles` and `clusters` tables with spatial indexes
- [ ] Write GDELT ingestion script (fetch → parse → insert)
- [ ] Write basic geocoder using Nominatim (with 1 req/sec rate limit)
- [ ] Write keyword-based categorizer
- [ ] Write DBSCAN clustering step
- [ ] Chain into a pipeline that runs end-to-end
- [ ] Schedule with node-cron (every 15 min)
- [ ] Test: verify clusters appear in database with valid coordinates

**Deliverable:** Database populated with real, geocoded, clustered news data.

### Phase 3 — Connect Frontend to Backend (Days 8–11)

**Goal:** Real data displayed on the globe.

- [ ] Build Express API routes (`/clusters`, `/clusters/:id/articles`, `/nearby`)
- [ ] Deploy backend to Render (free tier)
- [ ] Replace mock data with `useGlobeData` hook (SWR + API)
- [ ] Build `ArticlePanel` component (slides in from right)
- [ ] Build `ArticleCard` with title, source, time, category badge, link
- [ ] Wire click handler → fetch articles → display panel
- [ ] Add loading states and error handling
- [ ] Animate camera zoom-to on hotspot click

**Deliverable:** Click a real hotspot → see real news articles from that region.

### Phase 4 — Filtering & Polish (Days 12–16)

**Goal:** Full feature set and production-quality UX.

- [ ] Build `CategoryFilter` toggle bar (colored pills)
- [ ] Build `TimeScrubber` range slider (past 7 days)
- [ ] Wire filters to API query params, re-render globe
- [ ] Add `SearchBar` — search by location name, fly globe to result
- [ ] Build `HeatmapLegend` color scale
- [ ] Add responsive layout (mobile: bottom sheet instead of side panel)
- [ ] Implement WebSocket for live updates (ws library on backend)
- [ ] Add subtle animations: pulse on new hotspots, smooth transitions
- [ ] Dark mode styling (globe looks best on dark backgrounds)
- [ ] Performance: limit max rendered points, LOD based on zoom level

**Deliverable:** Fully functional, polished news globe.

### Phase 5 — Enhancements (Ongoing)

- [ ] Add RSS feed ingestion for broader source coverage
- [ ] Implement NLP-based geocoding (spaCy or compromise.js) for non-GDELT sources
- [ ] Add article summaries (use a free summarization API or extract first paragraph)
- [ ] Region labels that appear on zoom (country/city names)
- [ ] Shareable URLs (`globenews.app/?lat=48.8&lng=2.3&zoom=5`)
- [ ] PWA support for mobile installation
- [ ] Analytics dashboard: trending regions, top sources, category breakdown
- [ ] Accessibility: keyboard navigation, screen reader announcements

---

## 9. Free Tier Limits & Workarounds

| Service               | Free Limit                     | Workaround                                          |
| --------------------- | ------------------------------ | --------------------------------------------------- |
| **GDELT**             | Unlimited                      | Primary data source — lean on this heavily          |
| **GNews API**         | 100 req/day                    | Use for enrichment only, not primary ingest         |
| **NewsAPI**           | 100 req/day, dev only          | Same as above; switch to RSS for production         |
| **Nominatim**         | 1 req/sec, no heavy use        | Cache aggressively; batch with delays               |
| **Supabase**          | 500MB DB, 2GB bandwidth        | Prune articles older than 30 days via cron          |
| **Render**            | 750 hrs/month, sleeps on idle  | Use cron to keep alive, or accept cold starts       |
| **Vercel**            | 100GB bandwidth, 100 deploys   | More than enough for a personal/portfolio project   |
| **Upstash Redis**     | 10k commands/day               | Cache globe state + hot queries only                |

---

## 10. Claude Code Workflow

Use these commands to work through the phases:

```bash
# Phase 1: Scaffold and globe
claude "Scaffold a React + Vite + Tailwind project in client/. Install globe.gl.
Create GlobeView.jsx that renders an interactive 3D globe with NASA Blue Marble
texture, auto-rotation, and 50 mock heatmap data points. Make it full-screen
with a dark background."

# Phase 2: Database and pipeline
claude "Set up the server/ directory with Express. Create schema.sql for
PostGIS with articles and clusters tables. Write pipeline scripts in
server/src/pipeline/ that: 1) fetch from GDELT API, 2) geocode with Nominatim,
3) categorize by keywords, 4) cluster with DBSCAN. Wire together with node-cron
running every 15 minutes."

# Phase 3: Connect
claude "Create Express API routes for GET /api/clusters and
GET /api/clusters/:id/articles. On the frontend, replace mock data with a SWR
hook that fetches from the API. Build an ArticlePanel component that slides in
when a hotspot is clicked, showing ArticleCard components with title, source,
time, and category."

# Phase 4: Filters and polish
claude "Add CategoryFilter (toggle pills), TimeScrubber (date range slider),
and SearchBar to the frontend. Wire them to API query params. Add a WebSocket
connection for live updates. Make the layout responsive with a bottom sheet
on mobile. Add smooth camera animations on hotspot click."
```

---

## 11. Key Design Decisions

**Why Globe.gl over CesiumJS?**
Globe.gl is lighter, has built-in heatmap/point layers, and is easier to customize. Cesium is overkill for a data visualization use case and has a more restrictive license for commercial use.

**Why GDELT as the primary source?**
It's the only free source that provides both global coverage and geocoding out of the box. Everything else requires you to geocode manually, which is slow and rate-limited.

**Why PostgreSQL + PostGIS over MongoDB?**
Spatial queries ("articles within 200km") are first-class in PostGIS. MongoDB has `$geoNear` but PostGIS is more mature and Supabase offers it free.

**Why cluster on the backend, not the frontend?**
Sending 10,000 individual article coordinates to the browser would be slow and render poorly. Clustering on the backend means we send ~200–500 weighted points, which Globe.gl handles smoothly.

---

## 12. Resources

- **Globe.gl docs**: https://globe.gl
- **GDELT API**: https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/
- **NASA Blue Marble textures**: https://visibleearth.nasa.gov/collection/1484/blue-marble
- **Nominatim API**: https://nominatim.org/release-docs/develop/api/Search/
- **PostGIS reference**: https://postgis.net/docs/
- **Deck.gl HeatmapLayer**: https://deck.gl/docs/api-reference/aggregation-layers/heatmap-layer
- **Supabase**: https://supabase.com/docs
- **Render**: https://render.com/docs
- **Vercel**: https://vercel.com/docs

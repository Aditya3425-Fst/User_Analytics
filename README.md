# CausalFunnel — User Analytics Application

A full-stack user analytics platform that tracks user interactions on any webpage and surfaces the data in an interactive dashboard with live session timelines and a visual click heatmap.

Built as part of the hiring process for the **Full Stack Engineer** role at CausalFunnel.

---

## Live Demo

| Service | URL |
|---------|-----|
| Analytics Dashboard | _Deploy to Vercel — see deployment guide below_ |
| Backend API | _Deploy to Render — see deployment guide below_ |
| Demo Shop (Tracker) | _Deploy to Vercel/Netlify — see deployment guide below_ |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Tracking Script | Vanilla JavaScript (ES5-compatible, no dependencies) |
| Backend API | Node.js + Express |
| Database | MongoDB + Mongoose |
| Dashboard | Next.js 16 + React 19 + Tailwind CSS |
| Demo Shop | Plain HTML + CSS (multi-page) |

---

## Project Structure

```
.
├── backend/                  # Express API server
│   ├── src/
│   │   ├── index.js          # App entry point, DB connection
│   │   ├── models/
│   │   │   └── Event.js      # Mongoose event schema + indexes
│   │   └── routes/
│   │       └── events.js     # All API route handlers
│   ├── .env                  # Environment variables (not committed)
│   └── package.json
│
├── dashboard/                # Next.js analytics dashboard
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.jsx     # Sessions view
│   │   │   └── heatmap.jsx   # Heatmap view
│   │   ├── components/
│   │   │   ├── Layout.jsx        # Shared nav + layout
│   │   │   ├── StatCard.jsx      # Metric cards
│   │   │   ├── EventTimeline.jsx # Session event timeline
│   │   │   └── Heatmap.jsx       # Canvas heatmap with page wireframe
│   │   ├── lib/
│   │   │   ├── api.js        # API client helpers
│   │   │   └── utils.js      # Date / duration formatters
│   │   └── styles/
│   │       └── globals.css   # Tailwind base styles
│   ├── .env.local            # Frontend env (not committed)
│   └── package.json
│
├── tracker/                  # Drop-in tracking script + demo shop
│   ├── tracker.js            # Core tracking script (add to any webpage)
│   ├── cart.js               # Shared cart logic (localStorage)
│   ├── products-data.js      # Shared product catalogue (12 products)
│   ├── shop.css              # Shared stylesheet for demo shop
│   ├── index.html            # Homepage — hero, categories, featured products
│   ├── products.html         # Product listing — filters, sort, search
│   ├── product.html          # Product detail — qty selector, related items
│   ├── cart.html             # Cart — qty controls, coupon codes, summary
│   ├── about.html            # About page — team, stats, values
│   └── demo.html             # Redirects to index.html
│
├── .gitignore
└── README.md
```

---

## Local Setup

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** running locally
  ```bash
  # macOS
  brew install mongodb-community
  brew services start mongodb-community
  ```
  Or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier and update `MONGODB_URI`.

---

### 1 — Backend

```bash
cd backend
npm install
npm run dev        # dev mode with nodemon, restarts on file changes
# or
npm start          # production mode
```

API available at **http://localhost:4000**

Verify it's running:
```bash
curl http://localhost:4000/health
# → {"status":"ok","db":"connected"}
```

**API Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/events` | Ingest one or a batch of events |
| `GET` | `/api/events/sessions` | List all sessions with stats |
| `GET` | `/api/events/sessions/:id` | Ordered event timeline for a session |
| `GET` | `/api/events/heatmap?page_url=` | Click coordinates for a page |
| `GET` | `/api/events/pages` | All distinct tracked page URLs |
| `GET` | `/health` | Health check |

---

### 2 — Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Open **http://localhost:3000**

---

### 3 — Demo Shop (Tracker)

```bash
cd tracker
python3 -m http.server 8080
```

Open **http://localhost:8080** — you'll see the ShopNest demo e-commerce store.

Browse around, add items to cart, navigate between pages. Every page view and click is tracked and will appear in the dashboard within seconds.

---

## How It All Connects

```
Demo Shop (localhost:8080)
  │
  │  tracker.js fires page_view + click events via fetch()
  ▼
Backend API (localhost:4000)
  │
  │  Stores events in MongoDB
  ▼
MongoDB (localhost:27017)
  │
  │  Dashboard queries sessions & heatmap data
  ▼
Dashboard (localhost:3000)
```

1. Open the demo shop → your browser generates a `session_id` stored in `localStorage`
2. Every page load fires a `page_view` event; every click fires a `click` event with x/y coordinates
3. Go to the dashboard → click **Refresh** → your session appears in the Sessions table
4. Click the session row → see the full ordered event journey
5. Go to Heatmap → select a page → see coloured dots on the page wireframe showing where clicks landed

---

## Environment Variables

### Backend — `backend/.env`

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | Port the API listens on |
| `MONGODB_URI` | `mongodb://localhost:27017/causalfunnel` | MongoDB connection string |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |

### Dashboard — `dashboard/.env.local`

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Backend API base URL |

---

## Features

### Tracking Script (`tracker.js`)
- Generates a persistent `session_id` stored in `localStorage` (format: `sess_<uuid>`)
- Tracks `page_view` automatically on every page load
- Tracks `click` events with exact x/y coordinates and viewport dimensions
- Uses `fetch` with `keepalive: true` and explicit `Content-Type: application/json` — reliable even on page unload
- Strips URL hash fragments so `page.html#section` and `page.html` map to the same page
- Patches `history.pushState` / `replaceState` for SPA support
- Zero dependencies, ES5-compatible

### Demo Shop (ShopNest)
A realistic 5-page e-commerce site to demonstrate tracking across a full user journey:

| Page | What's tracked |
|------|---------------|
| `index.html` | Page view, hero clicks, category clicks, add-to-cart clicks |
| `products.html` | Page view, filter interactions, product card clicks |
| `product.html` | Page view, quantity selector, add-to-cart, related product clicks |
| `cart.html` | Page view, quantity change, remove item, checkout button |
| `about.html` | Page view, CTA button, team card clicks |

### Sessions Dashboard
- Stat cards: total sessions, events, clicks, avg events per session
- Full session ID displayed — copy with 📋 button
- Paste any session ID into the search bar to find it instantly
- Click any row to expand the full event journey (ordered timeline)
- Auto-refreshes every 10 seconds

### Heatmap Dashboard
- Page selector auto-populates with every tracked URL
- Canvas draws a **page wireframe** with labelled sections (Navbar, Hero, Product Grid, etc.) specific to each page type
- Click density visualised as a heat gradient: blue (low) → yellow (medium) → red (hot)
- Individual click dots with glow rings overlaid on the wireframe
- Expandable raw data table with coordinates, viewport size, session, and timestamp

---

## Deployment

### Step 1 — MongoDB Atlas

1. Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free **M0 cluster**
3. Add a database user and set network access to `0.0.0.0/0`
4. Copy the connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/causalfunnel
   ```

### Step 2 — Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Environment variables:
   ```
   MONGODB_URI  = mongodb+srv://...
   PORT         = 4000
   FRONTEND_URL = https://your-dashboard.vercel.app
   ```
5. Note your Render URL: `https://causalfunnel-api.onrender.com`

### Step 3 — Dashboard → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → import repo
2. Root Directory: `dashboard`
3. Environment variable:
   ```
   NEXT_PUBLIC_API_URL = https://causalfunnel-api.onrender.com/api
   ```

### Step 4 — Demo Shop → Vercel / Netlify

1. Update API URLs in tracker files before deploying:
   ```bash
   cd tracker
   sed -i '' 's|http://localhost:4000/api/events|https://causalfunnel-api.onrender.com/api/events|g' *.html
   sed -i '' 's|http://localhost:3000|https://your-dashboard.vercel.app|g' *.html
   ```
2. Deploy the `tracker/` folder as a static site on Vercel or Netlify

> **Note:** Render's free tier sleeps after 15 min of inactivity — the first request takes ~30 s to wake up. For a demo or interview, consider the $7/mo Starter plan.

---

## Assumptions & Trade-offs

| Decision | Rationale |
|----------|-----------|
| `localStorage` for session ID | Persists across tabs; simpler than cookies. A cookie would work for stricter per-tab isolation. |
| Session derived from events, not created server-side | Avoids an extra round-trip on every page load. Sessions appear in the dashboard as soon as the first event arrives. |
| `fetch` with `keepalive` instead of `sendBeacon` | `sendBeacon` sends `text/plain` which Express's `json()` middleware silently rejects. `fetch + keepalive` sends proper JSON and works on page unload too. |
| Canvas-based heatmap, no third-party library | Keeps bundle small, allows custom page wireframe rendering. A library like `heatmap.js` could replace it for smoother interpolation. |
| Page wireframe drawn from known URL patterns | Since the tracker and demo shop are the same project, section layouts are known. For a real product, this would require a page snapshot or iframe overlay. |
| CORS `origin: "*"` | Required so `tracker.js` works when embedded on any external site. In production, the event ingestion endpoint would be locked behind an API key. |
| No authentication on dashboard | Out of scope for the assignment. Production would require JWT or session-based auth. |
| Hash fragments stripped from URLs | Prevents `page.html#section` anchor links from creating phantom pages in the heatmap. |

---

## Future Improvements

- Real-time updates via WebSockets or Server-Sent Events
- Scroll depth tracking
- Rage-click and dead-click detection
- Custom event support (form submissions, video plays, etc.)
- User identity stitching across sessions (via email/login)
- API key authentication for event ingestion
- CSV / PNG export for heatmaps and session data
- Funnel visualisation (drop-off analysis across page sequences)

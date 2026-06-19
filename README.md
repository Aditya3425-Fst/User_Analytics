# CausalFunnel — User Analytics Application

A full-stack user analytics platform that tracks page views and clicks, then surfaces the data in an interactive dashboard with session timelines and a click heatmap.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Tracking script | Vanilla JavaScript (ES5-compatible) |
| Backend API | Node.js + Express |
| Database | MongoDB + Mongoose |
| Dashboard | Next.js 14 (React 18) + Tailwind CSS |

---

## Project Structure

```
.
├── backend/              # Express API server
│   ├── src/
│   │   ├── index.js      # App entry point
│   │   ├── models/
│   │   │   └── Event.js  # Mongoose schema
│   │   └── routes/
│   │       └── events.js # All API routes
│   ├── .env              # Environment variables
│   └── package.json
│
├── dashboard/            # Next.js frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.jsx    # Sessions view
│   │   │   └── heatmap.jsx  # Heatmap view
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── EventTimeline.jsx
│   │   │   └── Heatmap.jsx
│   │   └── lib/
│   │       ├── api.js    # API client helpers
│   │       └── utils.js  # Formatting utilities
│   └── package.json
│
└── tracker/              # Client-side tracking
    ├── tracker.js        # Drop-in tracking script
    └── demo.html         # Demo e-commerce page
```

---

## Setup & Running Locally

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** running locally on `mongodb://localhost:27017`
  - macOS: `brew install mongodb-community && brew services start mongodb-community`
  - Or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and update `MONGODB_URI`

---

### 1 — Backend

```bash
cd backend
npm install
# Copy env (or edit .env directly)
cp .env.example .env
npm run dev     # dev mode with nodemon
# or
npm start       # production
```

The API will be available at **http://localhost:4000**

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/events` | Ingest one or many events |
| `GET`  | `/api/events/sessions` | List all sessions with stats |
| `GET`  | `/api/events/sessions/:id` | Events for a specific session |
| `GET`  | `/api/events/heatmap?page_url=` | Click coords for a page |
| `GET`  | `/api/events/pages` | All distinct tracked URLs |
| `GET`  | `/health` | Health check |

---

### 2 — Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

### 3 — Demo Page

Open `tracker/demo.html` directly in a browser (via a local HTTP server so CORS and localStorage work correctly):

```bash
cd tracker
npx serve .          # serves on http://localhost:3000 → use a different port
# or
python3 -m http.server 8080
```

Then open **http://localhost:8080/demo.html**.  
Click around the demo shop — events will appear in the dashboard within seconds.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | Port the API listens on |
| `MONGODB_URI` | `mongodb://localhost:27017/causalfunnel` | MongoDB connection string |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin (informational) |

### Dashboard (`dashboard/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Backend API base URL |

---

## Features

### Event Tracking (tracker.js)
- Generates a persistent `session_id` stored in `localStorage`
- Tracks `page_view` on load and `click` on every user click
- Captures: session ID, event type, page URL, timestamp, x/y coordinates, viewport dimensions, user agent
- Uses `navigator.sendBeacon` for reliability; falls back to `fetch` with `keepalive: true`
- Patches `history.pushState` / `replaceState` for SPA navigation tracking
- Supports batch event ingestion

### Sessions Dashboard
- Lists all sessions with event count, click count, duration, and last-seen timestamp
- Click a row to expand the full session journey (ordered event timeline)
- Auto-refreshes every 15 seconds
- Search / filter by session ID

### Heatmap Dashboard
- Select any tracked URL from a dropdown (auto-populated from events)
- Canvas-based heatmap: density grid coloured red (hot) → blue (cool) + individual click dots with glow
- Raw click data table for detailed inspection

---

## Assumptions & Trade-offs

| Decision | Rationale |
|----------|-----------|
| `localStorage` for session ID | Simpler than cookies; persists across tabs in the same browser. A cookie could be used for cross-tab isolation or when `localStorage` is unavailable. |
| No server-side session creation | Sessions are derived by aggregating events — avoids an extra round-trip on every page load. |
| Canvas-based heatmap (no third-party lib) | Keeps the bundle small and gives full control over the rendering. A library like `heatmap.js` could be swapped in for more sophisticated interpolation. |
| CORS `origin: "*"` in backend | Suitable for a demo/dev environment. In production this should be locked to the tracked domain. |
| No authentication | Out of scope for the assignment. A production system would require API key or JWT-based auth for the dashboard and event ingestion endpoint. |
| Viewport normalisation in heatmap | Clicks are normalised to a 1280×800 reference canvas so data from different screen sizes can be overlaid meaningfully. |

---

## Future Improvements

- Real-time updates via WebSocket / Server-Sent Events
- Scroll depth tracking
- Custom event support (e.g., form submissions, video plays)
- User-level identity stitching across sessions
- Export to CSV / PNG
- Production deployment (e.g., Railway / Render for backend, Vercel for dashboard, MongoDB Atlas)

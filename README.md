# TechHive — Smart Beehive Monitoring (MVP)

Bilingual (Arabic/English) IoT beehive monitoring dashboard. React + Vite frontend,
Convex backend (auth, database, simulated live sensor data, cron jobs).

## Stack
- **Frontend:** Vite, React 18, React Router 7, Tailwind 4, shadcn/ui, Recharts, Leaflet
- **Backend:** Convex (database, queries/mutations, crons), Convex Auth (email + password)
- **i18n:** react-i18next (AR default, EN), runtime RTL/LTR switching
- **Deploy:** Vercel (frontend) + Convex (backend)

## Local development

```bash
npm install

# Terminal 1 — Convex backend (generates types, pushes functions, runs crons)
npx convex dev

# Terminal 2 — Vite frontend
npm run dev
```

`npx convex dev` provisions a dev deployment and writes `VITE_CONVEX_URL` to `.env.local`.
On first sign-in the app seeds demo apiaries + hives, and a cron generates fresh
sensor readings every 2 minutes so the dashboard feels live.

## How it works
- **Auth & tenancy:** every query/mutation is scoped to the signed-in user; users only see their own hives.
- **Simulated data:** `convex/crons.ts` → `simulation.tick` writes a reading per hive every 2 min, recomputes health/status, and raises rule-based alerts. `simulation.rollupAndPrune` (hourly) aggregates raw→hourly→daily and prunes old rows.
- **Seeding:** `seed.ensureSeeded` (idempotent) populates demo data for new users.

## Deploy

### Backend (Convex production)
```bash
npx convex deploy            # pushes schema + functions to prod, starts crons
```
Set the production `SITE_URL` to your Vercel URL in the Convex dashboard
(Settings → Environment Variables). Auth keys are configured automatically.

### Frontend (Vercel)
1. Import the repo in Vercel.
2. Build command `vite build`, output `dist` (already in `vercel.json`).
3. Add env var `VITE_CONVEX_URL` = your **production** Convex URL
   (`npx convex deploy` prints it; or the dashboard → Settings → URL & Deploy Key).
4. Deploy. The SPA rewrite in `vercel.json` handles client-side routing.

## Project structure
```
convex/                 # backend
  schema.ts             # apiaries, hives, sensorReadings, alerts, userSettings (+ auth tables)
  auth.ts http.ts       # Convex Auth (password provider)
  hives.ts apiaries.ts readings.ts alerts.ts settings.ts users.ts
  seed.ts               # ensureSeeded (demo data)
  simulation.ts crons.ts# live data generation + retention
  lib/{auth,simulate}.ts
src/
  i18n/                 # ar.ts / en.ts dictionaries + dir switching
  shared/               # status meta, formatting, useLang
  app/
    pages/              # Landing, Auth, Overview, HiveDetail, Maps, Disease, Settings, NotFound
    components/         # Layout (auth gate), Navigation, ui-kit/ (Background, Hexagon, StatusBadge, chart)
```

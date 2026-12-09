# AquaTwin — Water Resource Digital Twin

AquaTwin is a frontend-only React + TypeScript decision-support prototype for campuses and buildings. It models rainwater runoff, shared tank storage, overflow, greywater reuse, and potential freshwater-demand offset in the browser using transparent mathematical calculations and bundled offline fallbacks.

> **Important Limitation:** AquaTwin is an assumption-based planning prototype, not a real water meter, measured campus audit, certified hydraulic design, or guarantee of water savings.

---

## Core Features

- **Dashboard (`#/dashboard`)**: Four core KPIs (gross runoff potential, freshwater offset, non-potable demand coverage, and tank overflow), 7-day precipitation forecast card, 12-month rainfall and demand charts, and campus preview.
- **Campus Twin (`#/campus`)**: Lightweight interactive SVG campus with 4 selectable buildings, gutters/channels, green swale zones, shared campus tank with proportional fill height, and instant shared-state editing.
- **Water Calculator (`#/water`)**: Interactive sliders and numeric inputs for period rainfall, roof area, runoff coefficient, tank capacity, initial storage, demand, and non-potable share, plus expandable formula explanations.
- **Scenario Lab (`#/scenarios`)**: Side-by-side comparison of *Current System*, *Rainwater Harvesting*, and *Rainwater + Greywater* (greywater dispatched first to preserve stored rainwater), comparison bar chart, water-flow balance diagram, and instant controls + reset.
- **Impact Report (`#/report`)**: Full annual summary, scenario comparison table, building and system assumptions, source citations, client-side CSV export, and print-ready layout.
- **Offline-First Forecast Fallback**: Uses the Open-Meteo 7-day forecast API when reachable, falls back to cached `localStorage` data, and falls back to bundled `sampleForecast.json` without breaking any core workflow.

---

## Tech Stack

- React 19 + TypeScript + Vite 7
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router (`HashRouter`)
- Recharts & Lucide React
- Vitest + React Testing Library + jsdom

---

## Setup & Verification Commands

```bash
npm install
npm run dev
npm test
npm run build
```

---

## Project Structure

- `src/app/` — `App.tsx`, `HashRouter` routes, and shared `AppContext.tsx`
- `src/components/` — `AppShell` (desktop sidebar + mobile bottom nav), `KpiCard`, `DataBadge`, `SliderNumberInput`, and Recharts components
- `src/features/aquatwin/calculations/` — Pure TypeScript water balance, greywater, scenario, calculator, and validation modules
- `src/features/aquatwin/data/` — Bundled `sampleCampus.json`, `sampleRainfall.json`, and `sampleForecast.json`
- `src/features/aquatwin/services/` — Open-Meteo forecast client and `localStorage` wrapper with in-memory fallback
- `src/features/aquatwin/screens/` — All five application screens
- `tests/` — Vitest unit, service fallback, routing, and UI integration tests
- `docs/` — `PROJECT_SPEC.md`, `DATA_ASSUMPTIONS.md`, `DEMO_GUIDE.md`, `BUILD_STATUS.md`

---

## Deployment

Built as a pure static frontend (`dist/`) using `HashRouter` so deep links work directly on Vercel or Netlify with `npm run build` and output directory `dist`.

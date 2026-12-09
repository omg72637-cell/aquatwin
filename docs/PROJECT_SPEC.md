# AquaTwin — Project Specification

> Frontend-only React + TypeScript Water Resource Digital Twin & Scenario Planner  
> Demonstration location: Pune, India (illustrative sample campus and rainfall data)

---

## 1. Product Scope & Definition of Done

AquaTwin is a browser-based water-resource decision-support prototype for campuses and buildings. It estimates rainwater runoff, tank storage, overflow, greywater reuse, and potential freshwater-demand offset using user inputs and transparent mathematical calculations.

> **Disclaimer:** AquaTwin is a model-based decision-support prototype. It is not a real meter, measured campus audit, certified engineering plan, or guarantee of water savings.

### Core Judge Journey
1. Open the **Dashboard** and view four KPIs: estimated runoff, freshwater offset, non-potable demand coverage, and overflow.
2. Open **Campus Twin** and click one of the sample buildings in the illustrated campus SVG.
3. Change roof area, occupancy, or tank capacity; numbers update immediately across shared state.
4. Open **Scenario Lab** and compare *Current System*, *Rainwater Harvesting*, and *Rainwater + Greywater*.
5. Open **Impact Report** to inspect formulas/assumptions and export a CSV or print the report.

### Must-Have MVP Acceptance Criteria
- **Dashboard**: Shows four calculated KPIs, data badges, weather forecast card, charts, and navigation.
- **Campus Twin**: Select a building; edit roof area/occupancy; changes update shared state and tank fill level.
- **Water Calculator**: Inputs change calculated runoff, tank storage, overflow, and coverage; includes formula explanations.
- **Scenario Lab**: Three scenarios recalculate and show a comparison chart and water-flow diagram.
- **Impact Report**: Displays summary, scenario comparison, formulas/assumptions, sources, and exports a CSV / print view.
- **Offline fallback**: Bundled sample data allows the core app to work without API access.
- **Responsive UI**: All screens usable on phone width; no horizontal page overflow.

### Explicitly Out of Scope (Do Not Build)
- Login, roles, admin panel, or multi-user collaboration.
- Backend, database, Firebase, Supabase, or server-side API.
- IoT sensors, water meters, or device integrations.
- AI chatbot, model training, or unsupported AI claims.
- Complex 3D campus, hydraulic physics, engineering certification, or payment system.

---

## 2. Tech Stack & Architecture

- **Framework**: React + Vite + TypeScript (strict frontend-only)
- **Styling**: Tailwind CSS (`@tailwindcss/vite`)
- **Routing**: `react-router-dom` (`HashRouter`)
- **Charts**: `recharts`
- **Icons**: `lucide-react`
- **Testing**: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- **Persistence**: `localStorage` with versioned keys and graceful in-memory fallback

### Six Routes
| Route | Screen | Purpose |
|---|---|---|
| `#/dashboard` | Dashboard | Overview, KPIs, weather summary, rainfall/demand charts |
| `#/campus` | Campus Twin | Clickable SVG buildings and shared water tank |
| `#/water` | Water Calculator | Editable inputs, sliders, and formula explanations |
| `#/scenarios` | Scenario Lab | Three interventions and side-by-side comparison |
| `#/report` | Impact Report | Results, assumptions, CSV export, and print layout |
| `#/resource-control` | Resource Control | Latveria Resource Control System, record correction & leaderboard |

### Visual Identity Tokens
| Token | Value |
|---|---|
| Background | `#101E2D` |
| Surface | `#17303B` |
| Surface alternate | `#203D46` |
| Primary green | `#21B889` |
| Water blue | `#67BDE5` |
| Main text | `#F5F8F7` |
| Muted text | `#A2B5B6` |
| Warning | `#F2B95B` |

Typography: Inter or Manrope. Clear units, strong visual hierarchy, accessible contrast. Always show unit and data status badge (`LIVE DATA`, `CACHED DATA`, `SAMPLE DATA`, `SIMULATED`).

---

## 3. Data Model & Calculation Rules

All calculations live in pure TypeScript files independent of React. Internal units: litres (`L`), square metres (`m²`), millimetres (`mm`), and ratios (`0`–`1`).

### Core Interfaces
- `Building`: `id`, `name`, `category`, `roofAreaM2`, `runoffCoefficient`, `occupants`, `litresPerPersonPerDay`, `occupancyFactor`, `included`
- `MonthlyRainfall`: `month`, `monthIndex`, `rainfallMm`, `days`
- `WaterConfiguration`: `tankCapacityLitres`, `initialTankLevelLitres`, `nonPotableDemandShare`, `greywaterGenerationShare`, `greywaterRecoveryEfficiency`, `greywaterTreatmentCapacityLPerDay`
- `Campus`: metadata, location coordinates, buildings list
- `ScenarioConfiguration` & `ScenarioResult`: scenario parameters and reconciled monthly/annual outputs

### Formulas
1. **Gross Rainwater Runoff**:
   `grossRunoff (L) = rainfall (mm) * roofArea (m²) * runoffCoefficient`
2. **Demand**:
   - `dailyBuildingDemand = occupants * litresPerPersonPerDay * occupancyFactor`
   - `campusDailyDemand = sum(dailyBuildingDemand for included buildings)`
   - `monthlyDemand = campusDailyDemand * daysInMonth`
   - `nonPotableDemand = totalDemand * nonPotableDemandShare`
3. **Monthly Tank Balance** (sequential monthly aggregate):
   - `grossRunoff = rainfallMm * totalRoofAreaM2 * weightedRunoffCoefficient`
   - `availableBeforeUse = startingStorage + grossRunoff`
   - `overflow = max(0, availableBeforeUse - tankCapacity)`
   - `waterAvailable = min(tankCapacity, availableBeforeUse)`
   - `rainwaterUsed = min(waterAvailable, remainingNonPotableDemand)`
   - `endingStorage = waterAvailable - rainwaterUsed`
   - `nextMonthStartingStorage = endingStorage`
4. **Greywater & Combined Dispatch Priority**:
   - `potentialGreywater = totalDemand * greywaterGenerationShare`
   - `recoverableGreywater = potentialGreywater * recoveryEfficiency`
   - `greywaterReused = min(nonPotableDemand, recoverableGreywater, treatmentCapacityPerDay * daysInPeriod)`
   - Combined scenario dispatch order: **greywater first**, then rainwater for remaining non-potable demand. Both sources together never exceed `nonPotableDemand`.
5. **Final Metrics**:
   - `freshwaterOffset = rainwaterUsed + greywaterReused`
   - `freshwaterDemand = totalDemand - freshwaterOffset`
   - `freshwaterReductionPct = freshwaterOffset / totalDemand * 100` (0 when `totalDemand === 0`)
   - `nonPotableCoveragePct = freshwaterOffset / nonPotableDemand * 100` (0 when `nonPotableDemand === 0`)

### Validation & Guardrails
- Reject or safely handle negative rainfall, roof area, occupancy, tank capacity, and demand.
- Runoff coefficient, occupancy factor, and efficiencies clamped/validated in `[0, 1]`.
- Initial storage constrained to `[0, tankCapacity]`.
- Never return `NaN` or `Infinity`.
- Never claim gross runoff or unused tank storage as freshwater saved.

---

## 4. Weather API, Cache & Offline Fallback

- Use **Open-Meteo** (`https://api.open-meteo.com/v1/forecast?latitude=18.5204&longitude=73.8567&daily=precipitation_sum&forecast_days=7&timezone=Asia%2FKolkata`) **only** for the 7-day forecast panel.
- Never confuse the 7-day forecast with annual rainfall; annual calculations use the bundled 12-month `sampleRainfall.json`.
- Offline priority order:
  1. Fresh live forecast response (`LIVE DATA`)
  2. Previously cached successful response (`CACHED DATA`)
  3. Bundled sample forecast JSON (`SAMPLE DATA`)
- Fetch once on load or explicit refresh, never on every render.

---

## 5. Phase 2 Extension — Consumption Record Correction & Latveria Resource Control System

- **Route**: `#/resource-control` (`ResourceControlScreen.tsx`, `RecordCorrectionModal.tsx`, `resourceControlEngine.ts`, `sampleConsumptionRecords.json`).
- **Consumption Records**: Typed water (`L`) and energy (`kWh`) illustrative resident records with `ORIGINAL`/`CORRECTED` status, preserved `originalValue`, `previousValue`, `correctedValue`, `correctionReason`, and `correctionHistory`.
- **Single-Source Recalculation**: Totals, target progress, resident challenge points (`clamp(round(100 * (target - actual) / target), 0, 100)`), deterministic leaderboard ranking (`residentId` tie-breaker), `WATER STABILITY`, `ENERGY STABILITY` (`clamp(100 * targetTotal / actualTotal, 0, 100)`), `OVERALL SUSTAINABILITY LEVEL` (mean of water and energy stability), and threshold warnings (`<=100%` Stable, `>100%–120%` Warning, `>120%` Critical) all derive directly from the current records array to prevent double counting.
- **Persistence & Reset**: Persisted in `localStorage` (`aquatwin.v1.consumptionRecords`) with safe in-memory fallback and a **Reset Demo Data** action.

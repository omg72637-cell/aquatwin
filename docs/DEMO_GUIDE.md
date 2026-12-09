# AquaTwin — Demo Guide & Judge Walkthrough

## Pre-Demo Verification Status
- Run `npm test` and `npm run build` before presenting.
- Confirm the app opens cleanly at `#/dashboard` and works even when offline.

---

## 3-Minute Demo Sequence

| Time | Route / Action | Expected Outcome | Talking Point |
|---|---|---|---|
| 0:00 – 0:25 | Open `#/dashboard` | Displays 4 KPIs (Gross Runoff Potential, Freshwater Offset, Non-Potable Coverage, Tank Overflow), 7-day forecast card with `LIVE DATA`/`CACHED DATA`/`SAMPLE DATA` badge, 12-month charts, and Campus Preview. | "AquaTwin helps campuses estimate rainwater capture and compare water-reuse interventions in the browser." |
| 0:25 – 0:55 | Open `#/campus` and click **Student Hostel North** | Building highlights in SVG; inspector opens with Roof Area (`1,400 m²`), Runoff Coefficient (`0.82`), Occupants (`420`), and Occupancy Factor (`0.90`). | "The campus illustration is interactive and transparent; all parameters are editable assumptions." |
| 0:55 – 1:25 | Increase Roof Area to `2,200 m²` or adjust **Shared Tank Capacity** | Campus daily demand, annual runoff, tank fill level (`%` and `kL`), and overflow recalculate immediately across shared state. | "Tank fill height and KPIs update immediately from pure TypeScript water-balance formulas." |
| 1:25 – 2:15 | Open `#/scenarios` and adjust **Tank Capacity** / **Greywater Recovery Efficiency** sliders | Side-by-side comparison cards (*Current System*, *Rainwater Harvesting*, *Rainwater + Greywater*), Recharts bar chart, and Water Flow diagram recalculate instantly. Click **Reset to Sample Scenario** to restore defaults. | "Compare current municipal supply against rainwater harvesting and combined greywater reuse—with greywater dispatched first." |
| 2:15 – 2:45 | Open `#/report` | Shows annual runoff, water collected vs actually used, greywater reused, freshwater offset, assumptions, and disclaimer. Click **Export CSV** or **Print Report**. | "These are modelled freshwater offsets, not measured savings; gross runoff and unused tank storage are never double-counted." |
| 2:45 – 3:00 | Turn off network (or inspect offline test mode) & refresh forecast | Weather card falls back gracefully to `CACHED DATA` or `SAMPLE DATA` without breaking Dashboard, Campus Twin, Calculator, Scenario Lab, or Report. | "Core calculations require zero backend, database, or API key." |

---

## Phase 2 Judge Walkthrough — Latveria Resource Control System (`#/resource-control`)

1. Open **Resource Control** (`#/resource-control`) from the sidebar or mobile navigation.
2. Observe initial telemetry: **Water Stability** at `90.1%` (**Warning**: `466 L / 420 L target`), **Energy Stability** at `100.0%` (**Stable**: `36.0 kWh / 40.0 kWh target`), **Overall Sustainability Level** at `95.1%`, `0 CORRECTED RECORDS`, and resident `R-104` (Ananya Rao) ranked **#3** (`7.5 pts`).
3. Spot the flagged anomalous water record `REC-W-104` for resident `R-104` (`180 L` recorded vs `120 L` target, marked **Critical**).
4. Click **Edit / Correct** on `REC-W-104`, enter `90` as the corrected value and a reason (e.g., `Meter transcription error fixed from 180 L to 90 L`), and click **Save Correction**.
5. Observe immediate recalculation across all indicators:
   - Water total updates from `466 L` to `376 L` (`89.5%` of `420 L` target, clearing the water grid warning to **Stable**).
   - **Water Stability** rises from `90.1%` to `100.0%`, and **Overall Sustainability Level** rises from `95.1%` to `100.0%`.
   - `R-104` challenge points rise from `7.5 pts` to `20.0 pts`, moving `R-104` from **#3** to **#1** on the leaderboard.
   - `REC-W-104` displays a `CORRECTED` badge, `Original: 180 L → Corrected: 90 L`, `1 CORRECTED RECORD` telemetry counter, and an entry in **Correction History**.
6. Click **Reset Demo Data** at any time to restore the initial illustrative sample records.

---

## Backup Plan
If venue Wi-Fi blocks Open-Meteo during the live pitch:
1. AquaTwin automatically displays cached or bundled 7-day sample forecast data with an accurate `CACHED DATA` or `SAMPLE DATA` badge.
2. Demonstrate **Water Calculator (`#/water`)** with the unit check: `10 mm` rainfall × `100 m²` roof × `0.8` coefficient = `800 L` gross runoff.

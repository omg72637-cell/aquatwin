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

## Backup Plan
If venue Wi-Fi blocks Open-Meteo during the live pitch:
1. AquaTwin automatically displays cached or bundled 7-day sample forecast data with an accurate `CACHED DATA` or `SAMPLE DATA` badge.
2. Demonstrate **Water Calculator (`#/water`)** with the unit check: `10 mm` rainfall × `100 m²` roof × `0.8` coefficient = `800 L` gross runoff.

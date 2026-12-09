# AquaTwin — Data Assumptions, Formulas & Sources

> **Prototype Disclaimer:** AquaTwin is an assumption-based decision-support prototype and is **not** field-validated or connected to live campus water meters.

---

## 1. Data Classification Labels

Every numeric card and dataset in AquaTwin carries a source badge:
- **`LIVE DATA`**: Freshly retrieved 7-day daily precipitation forecast from Open-Meteo.
- **`CACHED DATA`**: Previously retrieved Open-Meteo response read from `localStorage` (within the 30-minute TTL or when live refresh fails).
- **`SAMPLE DATA`**: Bundled illustrative Pune campus (`sampleCampus.json`), 12-month rainfall profile (`sampleRainfall.json`), or offline 7-day forecast (`sampleForecast.json`).
- **`SIMULATED`**: Values computed by AquaTwin's pure TypeScript water-balance engine from current assumptions.

---

## 2. Separation of Forecast vs. Annual Rainfall

- The **7-day precipitation forecast** comes from Open-Meteo (`daily=precipitation_sum&forecast_days=7`) and is displayed **only** on the Dashboard weather forecast card.
- Annual scenario calculations **never** extrapolate a 7-day weather forecast into annual rainfall. They use the separate bundled 12-month illustrative rainfall profile in `src/features/aquatwin/data/sampleRainfall.json`.

---

## 3. Mathematical Formulas (Pure TypeScript Engine)

1. **Gross Rainwater Runoff (`L`)**:
   $$\text{grossRunoff} = \text{rainfall (mm)} \times \text{roofArea (m}^2\text{)} \times \text{runoffCoefficient}$$
   (1 mm of rainfall over 1 m² equals 1 litre before applying the runoff coefficient.)

2. **Building & Campus Demand (`L`)**:
   - $\text{dailyBuildingDemand} = \text{occupants} \times \text{litresPerPersonPerDay} \times \text{occupancyFactor}$ (for included buildings)
   - $\text{monthlyDemand} = \text{campusDailyDemand} \times \text{daysInMonth}$
   - $\text{nonPotableDemand} = \text{monthlyDemand} \times \text{nonPotableDemandShare}$

3. **Monthly Shared Tank Balance (`L`)**:
   - $\text{availableBeforeUse} = \text{startingStorage} + \text{grossRunoff}$
   - $\text{overflow} = \max(0, \text{availableBeforeUse} - \text{tankCapacity})$
   - $\text{waterAvailable} = \min(\text{tankCapacity}, \text{availableBeforeUse})$
   - $\text{acceptedInflow} = \max(0, \text{waterAvailable} - \text{startingStorage})$
   - $\text{rainwaterUsed} = \min(\text{waterAvailable}, \text{remainingNonPotableDemand})$
   - $\text{endingStorage} = \text{waterAvailable} - \text{rainwaterUsed}$

4. **Greywater Reuse & Combined Dispatch Order**:
   - $\text{potentialGreywater} = \text{totalDemand} \times \text{greywaterGenerationShare}$
   - $\text{recoverableGreywater} = \text{potentialGreywater} \times \text{greywaterRecoveryEfficiency}$
   - $\text{greywaterReused} = \min(\text{nonPotableDemand}, \text{recoverableGreywater}, \text{treatmentCapacityLPerDay} \times \text{daysInPeriod})$
   - In **Rainwater + Greywater**, treated greywater is dispatched **first** to non-potable demand, and stored rainwater serves only the remaining non-potable demand. Total offset never exceeds `nonPotableDemand`, preventing double counting.

5. **Freshwater Accounting Rule**:
   - Gross runoff and unused year-end tank storage are **never** counted as freshwater saved.
   - Only `rainwaterUsed + greywaterReused` counts toward `freshwaterOffset`.

6. **Phase 2 Resource Control & Challenge Scoring (`resourceControlEngine.ts`)**:
   - **Record Points**: $\text{recordPoints} = \text{clamp}(\text{round}(100 \times (\text{target} - \text{actual}) / \text{target}), 0, 100)$ (0 when $\text{target} \le 0$).
   - **Resident Challenge Points**: Arithmetic mean of the resident's record points; ranked descending with ascending `residentId` tie-breaker.
   - **Resource Stability**: $\text{resourceStability} = \text{clamp}(100 \times \text{targetTotal} / \text{actualTotal}, 0, 100)$ (100 when $\text{actualTotal} \le 0$; 0 when $\text{targetTotal} \le 0 < \text{actualTotal}$).
   - **Overall Sustainability Level**: $(\text{waterStability} + \text{energyStability}) / 2$.
   - **Warning Thresholds**: $\le 100\%$ of target = `Stable`; $> 100\%$ to $120\%$ = `Warning`; $> 120\%$ = `Critical`.
   - All sample resident records in `sampleConsumptionRecords.json` are illustrative demo data and contain no real personal information.

---

## 4. Reference Sources

- **Open-Meteo API Documentation**: `https://open-meteo.com/en/docs` (short-range no-key weather forecast).
- **FEMP Rainwater Harvesting Calculator**: `energy.gov` (conceptual reference for rainwater-harvesting balance; AquaTwin uses a simplified monthly planning model).
- **UNESCO World Water Development Report 2024**: `unesco.org` (domain context for freshwater stress; not a runtime dependency).

export type DataSourceMode = 'LIVE DATA' | 'CACHED DATA' | 'SAMPLE DATA' | 'SIMULATED';

export interface Building {
  id: string;
  name: string;
  category: string;
  roofAreaM2: number;
  runoffCoefficient: number;
  occupants: number;
  litresPerPersonPerDay: number;
  occupancyFactor: number;
  included: boolean;
}

export interface MonthlyRainfall {
  month: string;
  monthIndex: number;
  rainfallMm: number;
  days: number;
}

export interface WaterConfiguration {
  tankCapacityLitres: number;
  initialTankLevelLitres: number;
  nonPotableDemandShare: number;
  greywaterGenerationShare: number;
  greywaterRecoveryEfficiency: number;
  greywaterTreatmentCapacityLPerDay: number;
}

export interface Campus {
  id: string;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  isSample: boolean;
  buildings: Building[];
}

export type ScenarioId = 'baseline' | 'rainwater' | 'combined';

export interface ScenarioConfiguration {
  id: ScenarioId;
  name: string;
  description: string;
  enableRainwater: boolean;
  enableGreywater: boolean;
  waterConfig: WaterConfiguration;
}

export interface MonthlyBalanceResult {
  month: string;
  monthIndex: number;
  days: number;
  rainfallMm: number;
  grossRunoffLitres: number;
  startingStorageLitres: number;
  availableBeforeUseLitres: number;
  overflowLitres: number;
  waterAvailableLitres: number;
  acceptedInflowLitres: number;
  totalDemandLitres: number;
  nonPotableDemandLitres: number;
  greywaterReusedLitres: number;
  rainwaterUsedLitres: number;
  endingStorageLitres: number;
  freshwaterOffsetLitres: number;
  freshwaterDemandLitres: number;
  nonPotableCoveragePct: number;
}

export interface ScenarioResult {
  scenarioId: ScenarioId;
  scenarioName: string;
  description: string;
  enableRainwater: boolean;
  enableGreywater: boolean;
  includedBuildingCount: number;
  totalRoofAreaM2: number;
  weightedRunoffCoefficient: number;
  campusDailyDemandLitres: number;
  annualRainfallMm: number;
  annualGrossRunoffLitres: number;
  annualCollectedLitres: number;
  annualRainwaterUsedLitres: number;
  annualGreywaterReusedLitres: number;
  annualFreshwaterOffsetLitres: number;
  annualTotalDemandLitres: number;
  annualNonPotableDemandLitres: number;
  annualFreshwaterDemandLitres: number;
  annualOverflowLitres: number;
  endingStorageLitres: number;
  tankCapacityLitres: number;
  finalTankFillPct: number;
  freshwaterReductionPct: number;
  nonPotableCoveragePct: number;
  monthlyBreakdown: MonthlyBalanceResult[];
}

export interface SinglePeriodCalculatorInput {
  rainfallMm: number;
  roofAreaM2: number;
  runoffCoefficient: number;
  tankCapacityLitres: number;
  initialStorageLitres: number;
  dailyDemandLitres: number;
  periodDays: number;
  nonPotableDemandShare: number;
}

export interface SinglePeriodCalculatorResult {
  grossRunoffLitres: number;
  availableBeforeUseLitres: number;
  acceptedInflowLitres: number;
  overflowLitres: number;
  waterAvailableLitres: number;
  totalPeriodDemandLitres: number;
  nonPotableDemandLitres: number;
  rainwaterUsedLitres: number;
  endingStorageLitres: number;
  nonPotableCoveragePct: number;
  tankFillPct: number;
}

export interface DailyForecastPoint {
  date: string;
  precipitationMm: number;
}

export interface WeatherForecastPayload {
  locationName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  fetchedAt: string;
  daily: DailyForecastPoint[];
  total7DayMm: number;
}

export interface WeatherForecastState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  sourceMode: DataSourceMode;
  data: WeatherForecastPayload;
  errorMessage: string | null;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

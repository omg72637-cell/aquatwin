import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { calculateSinglePeriodWaterBalance } from '../features/aquatwin/calculations/calculatorEngine'
import {
  applyRecordCorrection,
  deriveResourceControlSummary,
} from '../features/aquatwin/calculations/resourceControlEngine'
import {
  DEFAULT_WATER_CONFIG,
  simulateAllScenarios,
} from '../features/aquatwin/calculations/scenarioEngine'
import sampleCampusJson from '../features/aquatwin/data/sampleCampus.json'
import sampleConsumptionRecordsJson from '../features/aquatwin/data/sampleConsumptionRecords.json'
import sampleRainfallJson from '../features/aquatwin/data/sampleRainfall.json'
import {
  readStoredJson,
  removeStoredKey,
  STORAGE_KEYS,
  writeStoredJson,
} from '../features/aquatwin/services/storageService'
import {
  fetchForecastWithFallback,
  getBundledSampleForecast,
} from '../features/aquatwin/services/weatherService'
import type {
  Building,
  Campus,
  ConsumptionRecord,
  DataSourceMode,
  MonthlyRainfall,
  ResourceControlSummary,
  ScenarioId,
  ScenarioResult,
  SinglePeriodCalculatorInput,
  SinglePeriodCalculatorResult,
  WaterConfiguration,
  WeatherForecastState,
} from '../features/aquatwin/types/aquatwin'

export const DEFAULT_CALCULATOR_INPUT: SinglePeriodCalculatorInput = {
  rainfallMm: 120,
  roofAreaM2: 1800,
  runoffCoefficient: 0.85,
  tankCapacityLitres: 100000,
  initialStorageLitres: 10000,
  dailyDemandLitres: 35000,
  periodDays: 30,
  nonPotableDemandShare: 0.45,
}

const DEFAULT_CAMPUS: Campus = sampleCampusJson as Campus
const SAMPLE_RAINFALL: MonthlyRainfall[] = sampleRainfallJson as MonthlyRainfall[]
const DEFAULT_CONSUMPTION_RECORDS: ConsumptionRecord[] =
  sampleConsumptionRecordsJson as ConsumptionRecord[]

export interface AquaTwinContextValue {
  campus: Campus
  campusDataMode: DataSourceMode
  selectedBuildingId: string
  setSelectedBuildingId: (id: string) => void
  updateBuilding: (id: string, patch: Partial<Building>) => void
  waterConfig: WaterConfiguration
  updateWaterConfig: (patch: Partial<WaterConfiguration>) => void
  calculatorInput: SinglePeriodCalculatorInput
  updateCalculatorInput: (patch: Partial<SinglePeriodCalculatorInput>) => void
  resetCalculator: () => void
  resetAllToSample: () => void
  activeScenarioId: ScenarioId
  setActiveScenarioId: (id: ScenarioId) => void
  rainfallProfile: MonthlyRainfall[]
  scenarios: ScenarioResult[]
  activeScenario: ScenarioResult
  calculatorResult: SinglePeriodCalculatorResult
  weatherState: WeatherForecastState
  refreshWeather: () => void
  consumptionRecords: ConsumptionRecord[]
  resourceControlSummary: ResourceControlSummary
  correctConsumptionRecord: (
    recordId: string,
    correctedValue: number,
    reason: string,
  ) => void
  resetDemoRecords: () => void
}

export const AquaTwinContext = createContext<AquaTwinContextValue | null>(null)

function loadInitialCampus(): Campus {
  const stored = readStoredJson<Campus>(STORAGE_KEYS.CAMPUS)
  if (stored && Array.isArray(stored.buildings) && stored.buildings.length > 0) {
    return stored
  }
  return DEFAULT_CAMPUS
}

function loadInitialWaterConfig(): WaterConfiguration {
  const stored = readStoredJson<WaterConfiguration>(STORAGE_KEYS.WATER_CONFIG)
  if (stored && typeof stored.tankCapacityLitres === 'number') {
    return stored
  }
  return DEFAULT_WATER_CONFIG
}

function loadInitialCalculatorInput(): SinglePeriodCalculatorInput {
  const stored = readStoredJson<SinglePeriodCalculatorInput>(
    STORAGE_KEYS.CALCULATOR_INPUT,
  )
  if (stored && typeof stored.rainfallMm === 'number') {
    return stored
  }
  return DEFAULT_CALCULATOR_INPUT
}

function loadInitialConsumptionRecords(): ConsumptionRecord[] {
  const stored = readStoredJson<ConsumptionRecord[]>(
    STORAGE_KEYS.CONSUMPTION_RECORDS,
  )
  if (Array.isArray(stored) && stored.length > 0 && typeof stored[0]?.id === 'string') {
    return stored
  }
  return DEFAULT_CONSUMPTION_RECORDS
}

export function AquaTwinProvider({ children }: { children: ReactNode }) {
  const [campus, setCampus] = useState<Campus>(loadInitialCampus)
  const [waterConfig, setWaterConfig] = useState<WaterConfiguration>(
    loadInitialWaterConfig,
  )
  const [calculatorInput, setCalculatorInput] =
    useState<SinglePeriodCalculatorInput>(loadInitialCalculatorInput)
  const [consumptionRecords, setConsumptionRecords] = useState<
    ConsumptionRecord[]
  >(loadInitialConsumptionRecords)
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>(
    () => loadInitialCampus().buildings[0]?.id ?? '',
  )
  const [activeScenarioId, setActiveScenarioId] =
    useState<ScenarioId>('combined')

  const [weatherState, setWeatherState] = useState<WeatherForecastState>(() => ({
    status: 'idle',
    sourceMode: 'SAMPLE DATA',
    data: getBundledSampleForecast(),
    errorMessage: null,
  }))

  const loadWeather = useCallback(async (forceRefresh = false) => {
    setWeatherState((prev) => ({
      ...prev,
      status: 'loading',
      errorMessage: null,
    }))
    const next = await fetchForecastWithFallback({
      latitude: campus.latitude,
      longitude: campus.longitude,
      timezone: campus.timezone,
      locationName: campus.locationName,
      forceRefresh,
    })
    setWeatherState(next)
  }, [campus.latitude, campus.longitude, campus.timezone, campus.locationName])

  useEffect(() => {
    let active = true
    const run = async () => {
      const next = await fetchForecastWithFallback({
        latitude: campus.latitude,
        longitude: campus.longitude,
        timezone: campus.timezone,
        locationName: campus.locationName,
        forceRefresh: false,
      })
      if (active) {
        setWeatherState(next)
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [campus.latitude, campus.longitude, campus.timezone, campus.locationName])

  const updateBuilding = useCallback(
    (id: string, patch: Partial<Building>) => {
      setCampus((prev) => {
        const next: Campus = {
          ...prev,
          isSample: false,
          buildings: prev.buildings.map((b) =>
            b.id === id ? { ...b, ...patch } : b,
          ),
        }
        writeStoredJson(STORAGE_KEYS.CAMPUS, next)
        return next
      })
    },
    [],
  )

  const updateWaterConfig = useCallback(
    (patch: Partial<WaterConfiguration>) => {
      setWaterConfig((prev) => {
        const nextCapacity =
          patch.tankCapacityLitres !== undefined
            ? Math.max(0, patch.tankCapacityLitres)
            : prev.tankCapacityLitres
        const nextInitial = Math.min(
          nextCapacity,
          Math.max(
            0,
            patch.initialTankLevelLitres !== undefined
              ? patch.initialTankLevelLitres
              : prev.initialTankLevelLitres,
          ),
        )
        const next: WaterConfiguration = {
          ...prev,
          ...patch,
          tankCapacityLitres: nextCapacity,
          initialTankLevelLitres: nextInitial,
        }
        writeStoredJson(STORAGE_KEYS.WATER_CONFIG, next)
        return next
      })
    },
    [],
  )

  const updateCalculatorInput = useCallback(
    (patch: Partial<SinglePeriodCalculatorInput>) => {
      setCalculatorInput((prev) => {
        const nextCapacity =
          patch.tankCapacityLitres !== undefined
            ? Math.max(0, patch.tankCapacityLitres)
            : prev.tankCapacityLitres
        const nextInitial = Math.min(
          nextCapacity,
          Math.max(
            0,
            patch.initialStorageLitres !== undefined
              ? patch.initialStorageLitres
              : prev.initialStorageLitres,
          ),
        )
        const next: SinglePeriodCalculatorInput = {
          ...prev,
          ...patch,
          tankCapacityLitres: nextCapacity,
          initialStorageLitres: nextInitial,
        }
        writeStoredJson(STORAGE_KEYS.CALCULATOR_INPUT, next)
        return next
      })
    },
    [],
  )

  const resetCalculator = useCallback(() => {
    removeStoredKey(STORAGE_KEYS.CALCULATOR_INPUT)
    setCalculatorInput(DEFAULT_CALCULATOR_INPUT)
  }, [])

  const resetAllToSample = useCallback(() => {
    removeStoredKey(STORAGE_KEYS.CAMPUS)
    removeStoredKey(STORAGE_KEYS.WATER_CONFIG)
    setCampus(DEFAULT_CAMPUS)
    setWaterConfig(DEFAULT_WATER_CONFIG)
    setSelectedBuildingId(DEFAULT_CAMPUS.buildings[0]?.id ?? '')
    setActiveScenarioId('combined')
  }, [])

  const correctConsumptionRecord = useCallback(
    (recordId: string, correctedValue: number, reason: string) => {
      setConsumptionRecords((prev) => {
        const next = applyRecordCorrection(prev, recordId, correctedValue, reason)
        writeStoredJson(STORAGE_KEYS.CONSUMPTION_RECORDS, next)
        return next
      })
    },
    [],
  )

  const resetDemoRecords = useCallback(() => {
    removeStoredKey(STORAGE_KEYS.CONSUMPTION_RECORDS)
    setConsumptionRecords(DEFAULT_CONSUMPTION_RECORDS)
  }, [])

  const scenarios = useMemo(
    () => simulateAllScenarios(campus.buildings, SAMPLE_RAINFALL, waterConfig),
    [campus.buildings, waterConfig],
  )

  const activeScenario = useMemo(
    () =>
      scenarios.find((s) => s.scenarioId === activeScenarioId) ?? scenarios[2],
    [scenarios, activeScenarioId],
  )

  const calculatorResult = useMemo(
    () => calculateSinglePeriodWaterBalance(calculatorInput),
    [calculatorInput],
  )

  const resourceControlSummary = useMemo(
    () => deriveResourceControlSummary(consumptionRecords),
    [consumptionRecords],
  )

  const campusDataMode: DataSourceMode = campus.isSample
    ? 'SAMPLE DATA'
    : 'SIMULATED'

  const value = useMemo<AquaTwinContextValue>(
    () => ({
      campus,
      campusDataMode,
      selectedBuildingId,
      setSelectedBuildingId,
      updateBuilding,
      waterConfig,
      updateWaterConfig,
      calculatorInput,
      updateCalculatorInput,
      resetCalculator,
      resetAllToSample,
      activeScenarioId,
      setActiveScenarioId,
      rainfallProfile: SAMPLE_RAINFALL,
      scenarios,
      activeScenario,
      calculatorResult,
      weatherState,
      refreshWeather: () => {
        void loadWeather(true)
      },
      consumptionRecords,
      resourceControlSummary,
      correctConsumptionRecord,
      resetDemoRecords,
    }),
    [
      campus,
      campusDataMode,
      selectedBuildingId,
      updateBuilding,
      waterConfig,
      updateWaterConfig,
      calculatorInput,
      updateCalculatorInput,
      resetCalculator,
      resetAllToSample,
      activeScenarioId,
      scenarios,
      activeScenario,
      calculatorResult,
      weatherState,
      loadWeather,
      consumptionRecords,
      resourceControlSummary,
      correctConsumptionRecord,
      resetDemoRecords,
    ],
  )

  return (
    <AquaTwinContext.Provider value={value}>{children}</AquaTwinContext.Provider>
  )
}

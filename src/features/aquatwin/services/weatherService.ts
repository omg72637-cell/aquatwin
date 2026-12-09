import sampleForecastJson from '../data/sampleForecast.json'
import type {
  DailyForecastPoint,
  WeatherForecastPayload,
  WeatherForecastState,
} from '../types/aquatwin'
import { readStoredJson, STORAGE_KEYS, writeStoredJson } from './storageService'

export const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000

export interface WeatherCacheRecord {
  cachedAtMs: number
  payload: WeatherForecastPayload
}

interface OpenMeteoResponse {
  daily?: {
    time?: string[]
    precipitation_sum?: Array<number | null>
  }
}

export function getBundledSampleForecast(): WeatherForecastPayload {
  return sampleForecastJson as WeatherForecastPayload
}

export function buildOpenMeteoUrl(
  latitude: number,
  longitude: number,
  timezone = 'Asia/Kolkata',
): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    daily: 'precipitation_sum',
    forecast_days: '7',
    timezone,
  })
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`
}

export function isValidCachedWeather(
  record: unknown,
  latitude: number,
  longitude: number,
): record is WeatherCacheRecord {
  if (!record || typeof record !== 'object') return false
  const candidate = record as WeatherCacheRecord
  if (
    typeof candidate.cachedAtMs !== 'number' ||
    !candidate.payload ||
    !Array.isArray(candidate.payload.daily) ||
    candidate.payload.daily.length === 0
  ) {
    return false
  }
  return (
    Math.abs(candidate.payload.latitude - latitude) < 0.01 &&
    Math.abs(candidate.payload.longitude - longitude) < 0.01
  )
}

export async function fetchForecastWithFallback(options: {
  latitude: number
  longitude: number
  timezone: string
  locationName: string
  forceRefresh?: boolean
  fetchFn?: typeof fetch
  nowMs?: number
}): Promise<WeatherForecastState> {
  const {
    latitude,
    longitude,
    timezone,
    locationName,
    forceRefresh = false,
    fetchFn = fetch,
    nowMs = Date.now(),
  } = options

  const cached = readStoredJson<WeatherCacheRecord>(STORAGE_KEYS.WEATHER_CACHE)
  const validCache = isValidCachedWeather(cached, latitude, longitude)
    ? cached
    : null

  if (!forceRefresh && validCache && nowMs - validCache.cachedAtMs < WEATHER_CACHE_TTL_MS) {
    return {
      status: 'ready',
      sourceMode: 'CACHED DATA',
      data: validCache.payload,
      errorMessage: null,
    }
  }

  try {
    const url = buildOpenMeteoUrl(latitude, longitude, timezone)
    const response = await fetchFn(url)
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`)
    }
    const json = (await response.json()) as OpenMeteoResponse
    const dates = json.daily?.time ?? []
    const precip = json.daily?.precipitation_sum ?? []

    if (dates.length === 0 || precip.length === 0) {
      throw new Error('Open-Meteo response missing daily precipitation_sum data')
    }

    const daily: DailyForecastPoint[] = dates.map((date, idx) => {
      const rawMm = precip[idx]
      const precipitationMm =
        typeof rawMm === 'number' && Number.isFinite(rawMm) && rawMm >= 0
          ? rawMm
          : 0
      return { date, precipitationMm }
    })

    const total7DayMm = daily.reduce((sum, d) => sum + d.precipitationMm, 0)
    const payload: WeatherForecastPayload = {
      locationName,
      latitude,
      longitude,
      timezone,
      fetchedAt: new Date(nowMs).toISOString(),
      daily,
      total7DayMm,
    }

    writeStoredJson<WeatherCacheRecord>(STORAGE_KEYS.WEATHER_CACHE, {
      cachedAtMs: nowMs,
      payload,
    })

    return {
      status: 'ready',
      sourceMode: 'LIVE DATA',
      data: payload,
      errorMessage: null,
    }
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : 'Unable to reach Open-Meteo forecast API'

    if (validCache) {
      return {
        status: 'ready',
        sourceMode: 'CACHED DATA',
        data: validCache.payload,
        errorMessage: `Live refresh failed (${errorMessage}); showing cached forecast.`,
      }
    }

    return {
      status: 'error',
      sourceMode: 'SAMPLE DATA',
      data: getBundledSampleForecast(),
      errorMessage: `Live forecast unavailable (${errorMessage}); showing bundled sample forecast.`,
    }
  }
}

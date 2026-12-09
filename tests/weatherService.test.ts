import { beforeEach, describe, expect, it, vi } from 'vitest'
import sampleRainfall from '../src/features/aquatwin/data/sampleRainfall.json'
import {
  removeStoredKey,
  STORAGE_KEYS,
} from '../src/features/aquatwin/services/storageService'
import {
  buildOpenMeteoUrl,
  fetchForecastWithFallback,
} from '../src/features/aquatwin/services/weatherService'

describe('Weather forecast & offline fallback service', () => {
  beforeEach(() => {
    removeStoredKey(STORAGE_KEYS.WEATHER_CACHE)
  })

  it('builds Open-Meteo 7-day precipitation URL for configured coordinates', () => {
    const url = buildOpenMeteoUrl(18.5204, 73.8567, 'Asia/Kolkata')
    expect(url).toContain('https://api.open-meteo.com/v1/forecast')
    expect(url).toContain('latitude=18.5204')
    expect(url).toContain('longitude=73.8567')
    expect(url).toContain('daily=precipitation_sum')
    expect(url).toContain('forecast_days=7')
  })

  it('returns LIVE DATA and caches response when Open-Meteo succeeds', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        daily: {
          time: ['2026-07-15', '2026-07-16'],
          precipitation_sum: [5.5, 10.5],
        },
      }),
    }) as unknown as typeof fetch

    const liveResult = await fetchForecastWithFallback({
      latitude: 18.5204,
      longitude: 73.8567,
      timezone: 'Asia/Kolkata',
      locationName: 'Pune, India',
      fetchFn: mockFetch,
      nowMs: 1_700_000_000_000,
    })

    expect(liveResult.sourceMode).toBe('LIVE DATA')
    expect(liveResult.data.total7DayMm).toBeCloseTo(16, 4)

    // Subsequent call within TTL uses cache without calling fetch
    const cachedResult = await fetchForecastWithFallback({
      latitude: 18.5204,
      longitude: 73.8567,
      timezone: 'Asia/Kolkata',
      locationName: 'Pune, India',
      fetchFn: mockFetch,
      nowMs: 1_700_000_060_000,
    })
    expect(cachedResult.sourceMode).toBe('CACHED DATA')
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('falls back to CACHED DATA when forced refresh fails after prior success', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        daily: {
          time: ['2026-07-15'],
          precipitation_sum: [8],
        },
      }),
    }) as unknown as typeof fetch

    await fetchForecastWithFallback({
      latitude: 18.5204,
      longitude: 73.8567,
      timezone: 'Asia/Kolkata',
      locationName: 'Pune, India',
      fetchFn: okFetch,
      nowMs: 1_700_000_000_000,
    })

    const failingFetch = vi
      .fn()
      .mockRejectedValue(new Error('Network offline')) as unknown as typeof fetch

    const fallbackResult = await fetchForecastWithFallback({
      latitude: 18.5204,
      longitude: 73.8567,
      timezone: 'Asia/Kolkata',
      locationName: 'Pune, India',
      forceRefresh: true,
      fetchFn: failingFetch,
      nowMs: 1_700_000_100_000,
    })

    expect(fallbackResult.sourceMode).toBe('CACHED DATA')
    expect(fallbackResult.errorMessage).toContain('Network offline')
  })

  it('falls back to bundled SAMPLE DATA when API fails and no cache exists', async () => {
    const failingFetch = vi
      .fn()
      .mockRejectedValue(new Error('DNS failure')) as unknown as typeof fetch

    const result = await fetchForecastWithFallback({
      latitude: 18.5204,
      longitude: 73.8567,
      timezone: 'Asia/Kolkata',
      locationName: 'Pune, India',
      fetchFn: failingFetch,
    })

    expect(result.status).toBe('error')
    expect(result.sourceMode).toBe('SAMPLE DATA')
    expect(result.data.daily).toHaveLength(7)
    expect(sampleRainfall).toHaveLength(12)
  })
})

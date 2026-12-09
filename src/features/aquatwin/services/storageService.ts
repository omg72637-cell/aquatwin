const memoryFallbackStore = new Map<string, string>()

export const STORAGE_KEYS = {
  CAMPUS: 'aquatwin.v1.campus',
  WATER_CONFIG: 'aquatwin.v1.waterConfig',
  WEATHER_CACHE: 'aquatwin.v1.weatherCache',
  CALCULATOR_INPUT: 'aquatwin.v1.calculatorInput',
  CONSUMPTION_RECORDS: 'aquatwin.v1.consumptionRecords',
} as const

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probeKey = '__aquatwin_probe__'
      window.localStorage.setItem(probeKey, '1')
      window.localStorage.removeItem(probeKey)
      return window.localStorage
    }
  } catch {
    // localStorage blocked or unavailable; fall back to in-memory store
  }
  return null
}

export function readStoredJson<T>(key: string): T | null {
  const storage = getSafeStorage()
  const raw = storage ? storage.getItem(key) : (memoryFallbackStore.get(key) ?? null)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function writeStoredJson<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value)
    const storage = getSafeStorage()
    if (storage) {
      storage.setItem(key, serialized)
    } else {
      memoryFallbackStore.set(key, serialized)
    }
    return true
  } catch {
    return false
  }
}

export function removeStoredKey(key: string): void {
  try {
    const storage = getSafeStorage()
    if (storage) {
      storage.removeItem(key)
    }
  } catch {
    // ignore
  }
  memoryFallbackStore.delete(key)
}

import '@testing-library/jest-dom/vitest'

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.get(key) ?? null
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(key, String(value))
    },
  }
}

if (typeof window !== 'undefined') {
  let hasWorkingStorage = false
  try {
    hasWorkingStorage = typeof window.localStorage?.clear === 'function'
  } catch {
    hasWorkingStorage = false
  }
  if (!hasWorkingStorage) {
    const mockStorage = createMemoryStorage()
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      configurable: true,
    })
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      configurable: true,
    })
  }
}

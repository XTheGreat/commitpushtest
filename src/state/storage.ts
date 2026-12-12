import { useCallback, useMemo, useSyncExternalStore } from 'react'

const prefix = 'waguri.v1.'
const changed = 'waguri-storage-change'

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(changed, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(changed, listener)
  }
}

function readRaw(key: string) {
  try { return localStorage.getItem(prefix + key) }
  catch { return null }
}

export function readStored<T>(key: string, fallback: T): T {
  const raw = readRaw(key)
  try { return raw === null ? fallback : JSON.parse(raw) as T }
  catch { return fallback }
}

export function writeStored<T>(key: string, value: T) {
  localStorage.setItem(prefix + key, JSON.stringify(value))
  window.dispatchEvent(new Event(changed))
}

export function clearStored() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix)) localStorage.removeItem(key)
  }
  window.dispatchEvent(new Event(changed))
}

export function useLocalStorage<T>(key: string, initial: T): [T, (value: T | ((previous: T) => T)) => void] {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key))
  const value = useMemo(() => {
    if (raw !== null) {
      try { return JSON.parse(raw) as T } catch { /* A fresh write repairs invalid JSON. */ }
    }
    return initial
  }, [raw, initial])
  const set = useCallback((next: T | ((previous: T) => T)) => {
    const previous = readStored(key, initial)
    writeStored(key, typeof next === 'function' ? (next as (v: T) => T)(previous) : next)
  }, [key, initial])
  return [value, set]
}

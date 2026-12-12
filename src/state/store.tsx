import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Toast } from '../components/ui'
import { clearFiles } from './files'
import { createSeed, upgradeData } from './seed'
import { clearStored, readStored, useLocalStorage, writeStored } from './storage'
import type { AppData } from './types'

const seed = createSeed()
interface AppState {
  data: AppData
  update: (recipe: (current: AppData) => AppData) => boolean
  t: (en: string, id: string) => string
  toast: (message: string) => void
  reset: () => void
}
const State = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [stored] = useLocalStorage('dashboard', seed)
  const data = useMemo(() => upgradeData(stored), [stored])
  const [message, setMessage] = useState('')
  const [generation, setGeneration] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const toast = useCallback((text: string) => {
    clearTimeout(timer.current)
    setMessage(text)
    timer.current = setTimeout(() => setMessage(''), 4500)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  const t = useCallback((en: string, id: string) => data.settings.language === 'id' ? id : en, [data.settings.language])
  useEffect(() => {
    document.documentElement.dataset.theme = data.settings.theme
    document.documentElement.lang = data.settings.language
    document.title = data.profile.name + ' · Profile Dashboard'
  }, [data.settings.theme, data.settings.language, data.profile.name])
  const update = useCallback((recipe: (current: AppData) => AppData) => {
    try { writeStored('dashboard', recipe(upgradeData(readStored('dashboard', seed)))); return true }
    catch { toast(t('Unable to save changes in this browser.', 'Perubahan gagal disimpan di browser ini.')); return false }
  }, [t, toast])
  const reset = () => {
    try {
      clearStored()
      setGeneration(value => value + 1)
      void clearFiles().catch(() => toast(t('Could not clear attachments.', 'Gagal membersihkan lampiran.')))
      toast(t('Dashboard restored.', 'Dashboard direset.'))
    } catch { toast(t('Could not reset data.', 'Gagal mereset data.')) }
  }
  return <State.Provider value={{ data, update, t, toast, reset }}>
    <div key={generation}>{children}</div>
    <Toast message={message} />
  </State.Provider>
}

export function useApp() {
  const state = useContext(State)
  if (!state) throw new Error('AppProvider is required')
  return state
}

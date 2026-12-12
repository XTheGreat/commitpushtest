import { createContext, useContext } from 'react'

export type ShellPanel = 'create' | 'contact' | 'quick' | 'drawer' | null
interface ShellActions {
  openCreate: () => void
  openContact: () => void
  openQuickProfile: () => void
  openDrawer: () => void
}
export const ShellContext = createContext<ShellActions | null>(null)
export function useShell() {
  const shell = useContext(ShellContext)
  if (!shell) throw new Error('ShellProvider is required')
  return shell
}

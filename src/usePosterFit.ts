import { useLayoutEffect, type RefObject } from 'react'

// Scales the whole home page like a poster so it always fits one screen.
// The layout is drawn at its design size and only zoomed down, never up.
export function usePosterFit(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const sheet = ref.current
    if (!enabled || !sheet) return
    const root = document.documentElement
    root.dataset.poster = ''
    const fit = () => {
      // offsetWidth/offsetHeight ignore the element's own zoom, so these are design sizes.
      const scale = Math.min(1, root.clientWidth / sheet.offsetWidth, window.innerHeight / sheet.offsetHeight)
      sheet.style.zoom = String(scale)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(sheet)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
      sheet.style.zoom = ''
      delete root.dataset.poster
    }
  }, [ref, enabled])
}

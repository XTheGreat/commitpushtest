import { useLayoutEffect, useRef, type ReactNode } from 'react'
import styles from './home.module.css'

// Sizes in design units (multiples of --u).
const corner = 24 // the three normal corners
const inset = 17 // notch centre, measured from the top and right edges
const hole = 24 // notch radius: the 34-unit button plus a 7-unit gap
const soft = 9 // rounding where the notch meets the edges

function outline(w: number, h: number, u: number) {
  const r = corner * u, c = inset * u, R = hole * u, f = soft * u
  const reach = Math.sqrt((R + f) ** 2 - (c - f) ** 2)
  const x = w - c - reach // centre of the small rounding on the top edge
  const y = c + reach // and on the right edge
  const k = R / (R + f)
  const ox = w - c
  const top = [ox + (x - ox) * k, c + (f - c) * k]
  const side = [ox + (w - f - ox) * k, c + (y - c) * k]
  return `path("M ${r} 0 H ${x} A ${f} ${f} 0 0 1 ${top} A ${R} ${R} 0 0 0 ${side} A ${f} ${f} 0 0 1 ${w} ${y} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z")`
}

// A card whose top-right corner is scooped out, with a round action sitting in the gap.
export function NotchCard({ className = '', action, children }: { className?: string; action: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const card = ref.current!
    const draw = () => {
      const u = parseFloat(getComputedStyle(card).getPropertyValue('--u')) || 1
      card.style.setProperty('--notch', outline(card.offsetWidth, card.offsetHeight, u))
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(card)
    return () => observer.disconnect()
  }, [])
  return <section ref={ref} className={styles.notched + ' ' + className}>
    {children}
    <div className={styles.notchAction}>{action}</div>
  </section>
}

import { useSyncExternalStore, type CSSProperties } from 'react'
import { heart } from './heartPath'
import styles from './HeartsBackground.module.css'

// One heart per fixed-size cell. A rotated heart never leaves its cell, so hearts cannot overlap
// on any screen size: a smaller screen simply shows fewer of them.
const cell = 110
const largest = 46
const seed = Math.random() * 1000
// Stable pseudo-random 0..1 per cell, so hearts do not jump around while resizing.
const noise = (column: number, row: number, salt: number) => {
  const value = Math.sin(seed + column * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453
  return value - Math.floor(value)
}

function heartStyle(column: number, row: number): CSSProperties {
  const width = 18 + noise(column, row, 1) * (largest - 18)
  const room = cell - largest * 1.42
  const inset = (largest * 1.42 - width) / 2
  return {
    left: column * cell + inset + noise(column, row, 2) * room,
    top: row * cell + inset + noise(column, row, 3) * room,
    width,
    rotate: Math.round(noise(column, row, 4) * 90 - 45) + 'deg',
    opacity: .35 + noise(column, row, 5) * .5,
  }
}

const subscribe = (listener: () => void) => {
  window.addEventListener('resize', listener)
  return () => window.removeEventListener('resize', listener)
}

export function HeartsBackground() {
  const columns = useSyncExternalStore(subscribe, () => Math.ceil(window.innerWidth / cell))
  const rows = useSyncExternalStore(subscribe, () => Math.ceil(window.innerHeight / cell))
  return <div className={styles.hearts} aria-hidden="true">
    {Array.from({ length: columns * rows }, (_, i) => <svg key={(i % columns) + '-' + Math.floor(i / columns)} viewBox="0 0 32 32"
      style={heartStyle(i % columns, Math.floor(i / columns))} focusable="false"><path d={heart} /></svg>)}
  </div>
}

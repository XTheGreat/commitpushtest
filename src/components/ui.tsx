import { useEffect, useId, useLayoutEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './ui.module.css'

const paths: Record<string, ReactNode> = {
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z" />,
  list: <path d="M5 7h14M5 12h14M5 17h14" />,
  bars: <path strokeWidth="3.5" d="M6 19v-6m6 6V5m6 14v-9" />,
  menu: <path d="M3 7h18M3 12h12M3 17h16" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M10.3 3h3.4l.5 2.6 1.6.9 2.5-.9 1.7 3-2 1.7v1.8l2 1.7-1.7 3-2.5-.9-1.6.9-.5 2.6h-3.4l-.5-2.6-1.6-.9-2.5.9-1.7-3 2-1.7v-1.8l-2-1.7 1.7-3 2.5.9 1.6-.9z" /></>,
  bell: <path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0" />,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></>,
  cmd: <path d="M9 9h6v6H9zM9 9V7a2 2 0 10-2 2h2m6 0h2a2 2 0 10-2-2v2m0 6v2a2 2 0 102-2h-2m-6 0H7a2 2 0 102 2v-2" />,
  grid: [5,12,19].flatMap(x => [5,12,19].map(y => <circle key={x+','+y} cx={x} cy={y} r="1.5" fill="currentColor" />)),
  plus: <path d="M12 5v14M5 12h14" />,
  play: <path fill="currentColor" d="M8 5.5v13l11-6.5z" />,
  pause: <path strokeWidth="4" d="M8.5 6v12m7-12v12" />,
  prev: <><path fill="currentColor" d="M18 6v12L8 12z" /><path d="M6 6v12" /></>,
  next: <><path fill="currentColor" d="M6 6v12l10-6z" /><path d="M18 6v12" /></>,
  chev: <path d="M10 7l5 5-5 5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m4 12 5 5L20 6" />,
  edit: <><path d="m14 5 5 5M4 20l4-1 12-12-4-4L4 15z" /></>,
  trash: <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />,
  image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8" cy="8" r="1" /><path d="m3 17 5-5 4 4 4-6 5 6" /></>,
  music: <><path d="M9 17V6l11-3v11M9 9l11-3" /><ellipse cx="6" cy="18" rx="3" ry="2" /><ellipse cx="17" cy="15" rx="3" ry="2" /></>,
  tag: <><path d="M3 4h8l10 10-7 7L3 10z" /><circle cx="7" cy="7" r="1" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0116 0v2" /></>,
  upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5" />,
  userPlus: <><circle cx="9.5" cy="8" r="4" fill="currentColor" stroke="none" /><path fill="currentColor" stroke="none" d="M2 20c0-4 3.4-6 7.5-6s7.5 2 7.5 6z" /><path d="M19 7v6m-3-3h6" /></>,
  chat: <><path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z" /><path strokeWidth="2.6" d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" /></>,
}
export function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg width={size} height={size} className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>
export function IconButton({ icon, label, className = '', size = 20, ...props }: ButtonProps & { icon: string; label: string; size?: number }) {
  return <button type="button" className={styles.iconButton + ' ' + className} aria-label={label} title={label} {...props}><Icon name={icon} size={size} /></button>
}
export function Card({ className = '', ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={styles.card + ' ' + className} {...props} />
}
export function Chip({ className = '', ...props }: ButtonProps) {
  return <button type="button" className={styles.chip + ' ' + className} {...props} />
}
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={styles.progress}>
    <span style={{ '--progress': value + '%' } as CSSProperties} />
  </div>
}
export function Modal({ title, onClose, children, drawer = false }: { title: string; onClose: () => void; children: ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  return createPortal(<dialog ref={ref} className={styles.dialog + (drawer ? ' ' + styles.drawer : '')} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const box = event.currentTarget.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose()
    }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')).filter(el => el.getClientRects().length && el.tabIndex >= 0)
      const first = controls[0], last = controls.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}>
    <header className={styles.modalHeader}><h2 id={titleId}>{title}</h2><IconButton icon="close" label={document.documentElement.lang === 'id' ? 'Tutup' : 'Close'} onClick={onClose} /></header>
    {children}
  </dialog>, document.body)
}
export function Dropdown({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useLayoutEffect(() => { closeRef.current = onClose }, [onClose])
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const outside = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node) && !previous?.contains(event.target as Node)) closeRef.current()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { closeRef.current(); previous?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [])
  return <div ref={ref} className={styles.dropdown} role="region" aria-label={label}>{children}</div>
}
export function Toast({ message }: { message: string }) {
  return <div role="status" aria-live="polite" className={message ? styles.toast : undefined}>{message}</div>
}

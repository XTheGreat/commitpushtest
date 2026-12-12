import { useEffect, type RefObject } from 'react'
import { heart } from './components/heartPath'

const boxes = 'button, a, [role="search"], section, nav, header, footer'

// Wobble like jelly. Uses the `scale` property so existing transforms and positions stay intact.
function wobble(box: HTMLElement) {
  // Big cards need a gentler squash than small buttons to feel equally bouncy.
  const power = Math.max(.07, Math.min(.22, 14 / Math.max(box.offsetWidth, box.offsetHeight)))
  const frame = (x: number, y: number) => ({ scale: 1 + x * power + ' ' + (1 + y * power) })
  box.getAnimations().filter(animation => animation.id === 'jelly').forEach(animation => animation.cancel())
  box.animate(
    [frame(0, 0), frame(-1, -1), frame(1, -.7), frame(-.65, .8), frame(.4, -.35), frame(-.2, .22), frame(.08, -.06), frame(0, 0)],
    { duration: 750, easing: 'ease-out', id: 'jelly' },
  )
}

function burst(x: number, y: number) {
  const count = 9
  for (let i = 0; i < count; i++) {
    const piece = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    piece.setAttribute('viewBox', '0 0 32 32')
    piece.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', heart)
    piece.append(path)
    const size = 10 + Math.random() * 14
    piece.style.cssText = `position:fixed;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;fill:var(--pink);stroke:var(--pink);stroke-width:1.5;pointer-events:none;z-index:50`
    document.body.append(piece)
    const angle = (i + Math.random() * .6) / count * Math.PI * 2
    const distance = 35 + Math.random() * 45
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    const turn = Math.random() * 120 - 60
    piece.animate([
      { transform: 'translate(0, 0) scale(.2)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.1) rotate(${turn}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(${dx * 1.2}px, ${dy * 1.2 + 24}px) scale(.5) rotate(${turn * 1.6}deg)`, opacity: 0 },
    ], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => piece.remove()
  }
}

export function useJelly(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const press = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element) || target.matches('input[type="range"]')) return
      const box = target.closest<HTMLElement>(boxes)
      if (!box || !root.contains(box) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      wobble(box)
      // Keyboard clicks have no pointer position, so burst from the middle of the box.
      const area = box.getBoundingClientRect()
      if (event.detail) burst(event.clientX, event.clientY)
      else burst(area.x + area.width / 2, area.y + area.height / 2)
    }
    // Capture phase: still runs when a child stops the event or removes itself.
    root.addEventListener('click', press, true)
    return () => root.removeEventListener('click', press, true)
  }, [ref])
}

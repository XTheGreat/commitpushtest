import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon, Modal } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { useApp } from '../../state/store'
import type { MediaItem } from '../../state/types'
import common from '../profile/Features.module.css'
import styles from './Gallery.module.css'

export function FavoriteButton({ item }: { item: MediaItem }) {
  const { data, update, t } = useApp()
  const active = data.favorites.includes(item.id)
  return <button className={common.iconButton} type="button" aria-pressed={active}
    aria-label={t('Favorite ', 'Favorit ') + item.title} onClick={() => update(d => ({
      ...d, favorites: d.favorites.includes(item.id) ? d.favorites.filter(id => id !== item.id) : [...d.favorites, item.id],
    }))}><Icon name="heart" size={18} /></button>
}

export function Lightbox({ items, initialId, onClose }: { items: MediaItem[]; initialId: string; onClose: () => void }) {
  const { t } = useApp()
  const [selectedId, setSelectedId] = useState(initialId)
  const index = Math.max(0, items.findIndex(item => item.id === selectedId))
  const item = items[index]
  const src = useAssetUrl(item?.src || '')
  const touch = useRef<{ x: number; y: number } | null>(null)
  const move = useCallback((step: number) => {
    if (items.length) setSelectedId(items[(index + step + items.length) % items.length].id)
  }, [index, items])
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [move])
  if (!item) return null
  return <Modal title={item.title} onClose={onClose}>
    <figure className={styles.lightbox}>
      <div className={styles.photoFrame}
        onTouchStart={event => {
          const finger = event.touches[0]
          touch.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null
        }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={event => {
          if (!touch.current) return
          const dx = event.changedTouches[0].clientX - touch.current.x
          const dy = event.changedTouches[0].clientY - touch.current.y
          touch.current = null
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) move(dx < 0 ? 1 : -1)
        }}>
        {src && <img src={src} alt={item.title} />}
      </div>
      <figcaption>
        <div className={common.tags}>{item.tags.map(tag => <span key={tag} className={common.tag}>{tag}</span>)}</div>
        <FavoriteButton item={item} />
      </figcaption>
    </figure>
    <div className={styles.pager}>
      <button className={common.iconButton} type="button" aria-label={t('Previous image', 'Gambar sebelumnya')} disabled={items.length < 2} onClick={() => move(-1)}><Icon name="prev" size={18} /></button>
      <span aria-live="polite">{index + 1} / {items.length}</span>
      <button className={common.iconButton} type="button" aria-label={t('Next image', 'Gambar berikutnya')} disabled={items.length < 2} onClick={() => move(1)}><Icon name="next" size={18} /></button>
    </div>
  </Modal>
}

import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, Chip, Icon, Modal } from '../../components/ui'
import { removeFile, useAssetUrl } from '../../state/files'
import { filterMedia } from '../../state/logic'
import { useApp } from '../../state/store'
import type { MediaItem } from '../../state/types'
import { FavoriteButton, Lightbox } from './Lightbox'
import { MediaForm } from './MediaForm'
import common from '../profile/Features.module.css'
import styles from './Gallery.module.css'

function Tile({ item, onView, onRemove }: { item: MediaItem; onView: () => void; onRemove: () => void }) {
  const { t } = useApp()
  const url = useAssetUrl(item.src)
  return <Card className={styles.tile}>
    <button type="button" className={styles.thumbnail} aria-label={t('Open ', 'Buka ') + item.title} onClick={onView}>
      {url && <img src={url} alt="" loading="lazy" />}
    </button>
    <div className={styles.tileCaption}>
      <h2>{item.title}</h2>
      {item.tags.length > 0 && <p>{item.tags.join(' · ')}</p>}
      <div className={styles.tools}><FavoriteButton item={item} />
        <button type="button" className={common.iconButton} aria-label={t('Delete ', 'Hapus ') + item.title} onClick={onRemove}><Icon name="trash" size={16}/></button>
      </div>
    </div>
  </Card>
}

export function GalleryPage() {
  const { data, update, t, toast } = useApp()
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<MediaItem | null>(null)
  const filter = params.get('tag') || ''
  const selected = params.get('item')
  const opened = data.media.find(item => item.id === selected)
  const visible = filterMedia(data.media, filter)

  function setParam(key: string, value: string | null, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace, preventScrollReset: true })
  }
  function confirmDelete(item: MediaItem) {
    if (update(d => ({ ...d, media: d.media.filter(entry => entry.id !== item.id), favorites: d.favorites.filter(id => id !== item.id) }))) {
      if (item.src.startsWith('local:')) void removeFile(item.src).catch(() => {})
      toast(t('Image deleted.', 'Gambar dihapus.'))
      setDeleting(null)
    }
  }
  return <section className={common.page}>
    <div className={common.header}>
      <h1>{t('Gallery', 'Galeri')}</h1>
      <button className={common.primary} type="button" onClick={() => setAdding(true)}><Icon name="plus" size={17} />{t('Add image', 'Tambah gambar')}</button>
    </div>
    <div className={common.tags} role="group" aria-label={t('Filter by tag', 'Filter berdasarkan tag')}>
      <Chip type="button" aria-pressed={!filter} onClick={() => setParam('tag', null)}>{t('All', 'Semua')}</Chip>
      {data.tags.map(tag => <Chip key={tag} type="button" aria-pressed={tag === filter} onClick={() => setParam('tag', tag)}>{tag}</Chip>)}
    </div>
    {visible.length ? <div className={styles.gallery}>
      {visible.map(item => <Tile key={item.id} item={item} onView={() => setParam('item', item.id)} onRemove={() => setDeleting(item)} />)}
    </div> : <Card className={common.panel}>
      <p>{filter ? t(`No images tagged “${filter}”.`, `Belum ada gambar dengan tag “${filter}”.`) : t('Your gallery is empty.', 'Galerimu masih kosong.')}</p>
      {filter && <button type="button" className={common.secondary} onClick={() => setParam('tag', null)}>{t('Show all images', 'Tampilkan semua gambar')}</button>}
    </Card>}
    {adding && <Modal title={t('Add image', 'Tambah gambar')} onClose={() => setAdding(false)}>
      <MediaForm onDone={() => { setAdding(false); if (filter) setParam('tag', null, true) }} />
    </Modal>}
    {opened && <Lightbox key={opened.id} items={visible.some(item => item.id === opened.id) ? visible : data.media}
      initialId={opened.id} onClose={() => setParam('item', null, true)} />}
    {deleting && <Modal title={t('Delete image?', 'Hapus gambar?')} onClose={() => setDeleting(null)}>
      <p>{t(`Delete “${deleting.title}” from your gallery and favorites?`, `Hapus “${deleting.title}” dari galeri dan favorit?`)}</p>
      <div className={common.actions}>
        <button type="button" className={common.secondary} onClick={() => setDeleting(null)}>{t('Cancel', 'Batal')}</button>
        <button type="button" className={common.primary} onClick={() => confirmDelete(deleting)}>{t('Delete image', 'Hapus gambar')}</button>
      </div>
    </Modal>}
  </section>
}

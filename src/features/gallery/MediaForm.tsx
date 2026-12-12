import { useEffect, useRef, useState, type FormEvent } from 'react'
import { removeFile, saveFile } from '../../state/files'
import { useApp } from '../../state/store'
import { compressImage, imageAccept, InvalidImageError, readImage } from './imageTools'
import styles from '../profile/Features.module.css'

export function MediaForm({ onDone }: { onDone: () => void }) {
  const { data, update, toast, t } = useApp()
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    if (!file || !title.trim() || title.trim().length > 80) {
      setError(t('Choose an image and enter a title (1–80 characters).', 'Pilih gambar dan isi judul (1–80 karakter).'))
      return
    }
    setBusy(true)
    setError('')
    let src = ''
    try {
      const image = await readImage(file, t)
      const blob = await compressImage(image)
      if (!mounted.current) return
      src = await saveFile(blob)
      const item = { id: crypto.randomUUID(), title: title.trim(), src, tags }
      if (mounted.current && update(d => ({ ...d, media: [item, ...d.media] }))) {
        toast(t('Image added to the gallery.', 'Gambar ditambahkan ke galeri.'))
        onDone()
      } else {
        await removeFile(src)
      }
    } catch (reason) {
      const fallback = t('Could not save this image. Check available browser storage.', 'Gambar belum tersimpan. Periksa ruang penyimpanan browser.')
      setError(reason instanceof InvalidImageError ? reason.message : fallback)
    } finally {
      setBusy(false)
    }
  }
  return <form className={styles.form} onSubmit={submit} aria-busy={busy}>
    <label className={styles.field}>{t('Image file', 'Berkas gambar')}
      <input type="file" accept={imageAccept} required disabled={busy} onChange={e => {
        const selected = e.target.files?.[0]
        setFile(selected)
        setError('')
        if (selected && !title.trim()) setTitle(selected.name.replace(/\.[^.]+$/, '').slice(0, 80))
      }} />
      <small>{t('JPG, PNG, WebP, GIF, or AVIF · up to 20 MB', 'JPG, PNG, WebP, GIF, atau AVIF · hingga 20 MB')}</small>
    </label>
    <label className={styles.field}>{t('Image title', 'Judul gambar')}
      <input required maxLength={80} value={title} onChange={e => setTitle(e.target.value)} />
    </label>
    {data.tags.length > 0 && <fieldset className={styles.tagChoices}>
      <legend>{t('Tags', 'Tag')}</legend>
      {data.tags.map(tag => <label key={tag}>
        <input type="checkbox" checked={tags.includes(tag)} onChange={e => setTags(previous => e.target.checked ? [...previous, tag] : previous.filter(value => value !== tag))} />
        {tag}
      </label>)}
    </fieldset>}
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button type="submit" className={styles.primary} disabled={busy}>{busy ? t('Saving…', 'Menyimpan…') : t('Add image', 'Tambahkan gambar')}</button>
  </form>
}

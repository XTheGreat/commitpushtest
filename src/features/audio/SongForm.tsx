import { useId, useRef, useState, type FormEvent } from 'react'
import { removeFile, saveFile } from '../../state/files'
import { useApp } from '../../state/store'
import s from './audio.module.css'

function readDuration(file: File): Promise<number> {
  const url = URL.createObjectURL(file)
  const probe = document.createElement('audio')
  return new Promise((resolve, reject) => {
    function cleanup() {
      window.clearTimeout(timer)
      probe.onloadedmetadata = null
      probe.onerror = null
      probe.removeAttribute('src')
      probe.load()
      URL.revokeObjectURL(url)
    }
    function fail() {
      cleanup()
      reject(new Error('Unsupported audio'))
    }
    const timer = window.setTimeout(fail, 15000)
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      const duration = probe.duration
      if (!Number.isFinite(duration) || duration <= 0) return fail()
      cleanup()
      resolve(duration)
    }
    probe.onerror = fail
    probe.src = url
    probe.load()
  })
}

export function SongForm({ onDone }: { onDone: () => void }) {
  const { t, update, toast } = useApp()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const prefix = useId()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving.current) return
    if (!file || !file.size || !title.trim()) {
      setError(t('Choose an audio file and enter a title.', 'Pilih berkas audio dan isi judul.'))
      return
    }
    saving.current = true
    setBusy(true)
    setError('')
    let stored = ''
    let reading = true
    try {
      const duration = await readDuration(file)
      reading = false
      stored = await saveFile(file)
      const song = { id: crypto.randomUUID(), title: title.trim(), artist: artist.trim() || t('Unknown artist', 'Artis tak dikenal'), src: stored, duration }
      const success = update((current) => ({ ...current, songs: [...current.songs, song] }))
      if (!success) throw new Error('Unable to save')
      toast(t('Song added to the playlist.', 'Lagu ditambahkan ke playlist.'))
      onDone()
    } catch {
      if (stored) await removeFile(stored).catch(() => undefined)
      setError(reading
        ? t('Choose an audio file your browser can play, such as MP3 or WAV.', 'Pilih audio yang bisa diputar browser, misalnya MP3 atau WAV.')
        : t('The song could not be saved. Check available browser storage.', 'Lagu gagal disimpan. Periksa ruang penyimpanan browser.'))
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  return (
    <form className={s.form} onSubmit={submit} aria-busy={busy}>
      <label htmlFor={prefix + 'file'}>{t('Audio file', 'Berkas audio')}</label>
      <input id={prefix + 'file'} type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.aac,.opus" required disabled={busy}
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0] ?? null
          setFile(selected)
          setError('')
          if (selected && !title.trim()) setTitle(selected.name.replace(/\.[^.]+$/, '').slice(0, 80))
        }} />
      <label htmlFor={prefix + 'title'}>{t('Song title', 'Judul lagu')}</label>
      <input id={prefix + 'title'} required maxLength={80} value={title} disabled={busy}
        onChange={(event) => setTitle(event.target.value)} />
      <label htmlFor={prefix + 'artist'}>{t('Artist (optional)', 'Artis (opsional)')}</label>
      <input id={prefix + 'artist'} maxLength={60} value={artist} disabled={busy}
        onChange={(event) => setArtist(event.target.value)} />
      {error && <p role="alert" className={s.error}>{error}</p>}
      <button type="submit" className={s.primary} disabled={busy}>{busy ? t('Saving…', 'Menyimpan…') : t('Add song', 'Tambah lagu')}</button>
    </form>
  )
}

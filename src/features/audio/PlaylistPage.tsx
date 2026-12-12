import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Icon, Modal } from '../../components/ui'
import { useApp } from '../../state/store'
import { formatTime, usePlayback } from './usePlayback'
import { SongForm } from './SongForm'
import s from './audio.module.css'

export function PlaylistPage() {
  const { t, data, update } = useApp()
  const { playing, positions, playSong, toggle } = usePlayback()
  const [adding, setAdding] = useState(false)
  const [params] = useSearchParams()
  const selected = params.get('item')
  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (!selected) return
    const row = Array.from(listRef.current?.children ?? [])
      .find((element) => (element as HTMLElement).dataset.song === selected) as HTMLElement | undefined
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  return (
    <section className={s.page}>
      <header className={s.heading}>
        <h1>{t('Playlist', 'Playlist')}</h1>
        <button type="button" className={s.primary} onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} />{t('Add song', 'Tambah lagu')}
        </button>
      </header>
      <ul className={s.songs} ref={listRef}>
        {data.songs.map((song, index) => {
          const active = playing !== null && positions[playing].id === song.id
          const favorite = data.favorites.includes(song.id)
          return (
            <li key={song.id} data-song={song.id} tabIndex={-1} className={s.song}>
              <div className={index % 2 === 0 ? s.miniCover : s.miniVinyl} aria-hidden="true">
                {index % 2 === 1 && <span className={s.vinyl} />}
              </div>
              <div className={s.metadata}><strong>{song.title}</strong><span>{song.artist}</span></div>
              <span className={s.duration}>{formatTime(song.duration)}</span>
              <button type="button" aria-pressed={favorite} className={s.favorite}
                aria-label={t('Favorite', 'Favorit') + ' · ' + song.title}
                onClick={() => update((current) => ({
                  ...current, favorites: current.favorites.includes(song.id)
                    ? current.favorites.filter((id) => id !== song.id) : [...current.favorites, song.id],
                }))}><Icon name="heart" size={20} /></button>
              <button type="button" className={s.rowPlay}
                aria-label={(active ? t('Pause', 'Jeda') : t('Play', 'Putar')) + ' ' + song.title}
                onClick={() => { if (active && playing) toggle(playing); else playSong(song.id) }}>
                <Icon name={active ? 'pause' : 'play'} size={18} />
              </button>
            </li>
          )
        })}
      </ul>
      {adding && <Modal title={t('Add song', 'Tambah lagu')} onClose={() => setAdding(false)}><SongForm onDone={() => setAdding(false)} /></Modal>}
    </section>
  )
}

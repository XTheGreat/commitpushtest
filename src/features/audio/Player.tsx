import type { CSSProperties } from 'react'
import { Icon } from '../../components/ui'
import { useApp } from '../../state/store'
import { deckSongs, formatTime, usePlayback } from './usePlayback'
import s from './audio.module.css'

export function Player({ compact = false }: { compact?: boolean }) {
  const { t } = useApp()
  const { songs, positions, playing, toggle, skip, seek } = usePlayback()
  const deck = compact ? 'compact' : 'main'
  const selection = positions[deck]
  const list = deckSongs(songs, deck)
  const song = list.find((item) => item.id === selection.id) ?? list[0]
  if (!song) return null
  const active = deck === playing
  const position = song.id === selection.id ? selection.position : 0
  const percent = song.duration > 0 ? Math.min(100, position * 100 / song.duration) : 0
  const title = song.title
  const description = t('by', 'oleh') + ' ' + song.artist
  return (
    <section aria-label={t('Music player', 'Pemutar musik') + ' · ' + title}
      className={[s.player, compact ? s.compact : s.large, active ? s.playing : ''].join(' ')}>
      <div className={s.cover} aria-hidden="true">{compact && <span className={s.vinyl} />}</div>
      <h2 className={s.trackTitle} title={title}>{title}</h2>
      <p className={s.artist} title={description}>{description}</p>
      <div className={s.controls}>
        <button type="button" className={s.step} onClick={() => skip(deck, -1)}
          aria-label={t('Previous song', 'Lagu sebelumnya')}><Icon name="prev" /></button>
        <button type="button" className={s.play} onClick={() => toggle(deck)}
          aria-label={(active ? t('Pause', 'Jeda') : t('Play', 'Putar')) + ' ' + title}>
          <Icon name={active ? 'pause' : 'play'} />
        </button>
        <button type="button" className={s.step} onClick={() => skip(deck, 1)}
          aria-label={t('Next song', 'Lagu berikutnya')}><Icon name="next" /></button>
      </div>
      <div className={s.timeline}>
        <input type="range" min={0} max={song.duration} step="0.1" value={position}
          aria-label={t('Playback position', 'Posisi pemutaran') + ' · ' + title}
          aria-valuetext={formatTime(position) + ' / ' + formatTime(song.duration)}
          style={{ '--progress': percent + '%' } as CSSProperties}
          onChange={(event) => seek(deck, event.currentTarget.valueAsNumber)} />
        <div className={s.times} aria-hidden="true"><span>{formatTime(position)}</span><span>{formatTime(song.duration)}</span></div>
      </div>
    </section>
  )
}

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadFile } from '../../state/files'
import { useLocalStorage } from '../../state/storage'
import { useApp } from '../../state/store'
import type { Song } from '../../state/types'
import { PlaybackContext, deckOf, deckSongs, type Deck, type Positions } from './usePlayback'

const initial: Positions = {
  main: { id: 'song-moshi', position: 0 },
  compact: { id: 'song-kawaii', position: 0 },
}

function restore(saved: Positions, deck: Deck, songs: Song[]) {
  const record = saved?.[deck]
  const list = deckSongs(songs, deck)
  const song = list.find((item) => item.id === record?.id)
  if (!song) return { id: list[0]?.id ?? '', position: 0 }
  const position = Number.isFinite(record.position) ? Math.max(0, record.position) : 0
  return { id: song.id, position: Math.min(position, song.duration) }
}

interface LoadedTrack {
  deck: Deck
  id: string
  url?: string
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const { data, t, toast } = useApp()
  const [saved, setSaved] = useLocalStorage<Positions>('playback', initial)
  const [positions, setPositions] = useState<Positions>(() => ({
    main: restore(saved, 'main', data.songs),
    compact: restore(saved, 'compact', data.songs),
  }))
  const latest = useRef(positions)
  const audio = useRef<HTMLAudioElement>(null)
  const loaded = useRef<LoadedTrack | null>(null)
  const lastSave = useRef(0)
  const storageWarning = useRef(false)
  const [playing, setPlaying] = useState<Deck | null>(null)

  const save = useCallback(() => {
    try {
      setSaved(latest.current)
      storageWarning.current = false
    } catch {
      if (!storageWarning.current) toast(t('Playback position could not be saved.', 'Posisi pemutaran gagal disimpan.'))
      storageWarning.current = true
    }
    lastSave.current = Date.now()
  }, [setSaved, t, toast])

  useEffect(() => {
    const flushActive = () => { if (loaded.current && !audio.current?.paused) save() }
    const hide = () => { if (document.visibilityState === 'hidden') flushActive() }
    window.addEventListener('pagehide', flushActive)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', flushActive)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [save])

  useEffect(() => {
    const player = audio.current
    return () => {
      player?.pause()
      if (loaded.current?.url) URL.revokeObjectURL(loaded.current.url)
      loaded.current = null
    }
  }, [])

  function record(deck: Deck, id: string, position: number) {
    const next = { ...latest.current, [deck]: { id, position } }
    latest.current = next
    setPositions(next)
  }

  function sample() {
    const player = audio.current
    const track = loaded.current
    if (!track || !player || player.readyState < 1) return
    record(track.deck, track.id, player.currentTime)
  }

  function stopSource() {
    const player = audio.current
    const track = loaded.current
    sample()
    loaded.current = null
    player?.pause()
    if (player) {
      player.removeAttribute('src')
      player.load()
    }
    if (track?.url) URL.revokeObjectURL(track.url)
    setPlaying(null)
  }

  async function start(deck: Deck, song: Song) {
    const player = audio.current
    if (!player) return
    let track = loaded.current
    try {
      if (track?.deck !== deck || track.id !== song.id) {
        stopSource()
        track = { deck, id: song.id }
        loaded.current = track
        const previous = latest.current[deck]
        record(deck, song.id, previous.id === song.id && previous.position < song.duration ? previous.position : 0)
        save()
        let source = song.src
        if (source.startsWith('local:')) {
          const blob = await loadFile(source)
          if (loaded.current !== track) return
          source = URL.createObjectURL(blob)
          track.url = source
        }
        if (loaded.current !== track) return
        player.src = source
        player.load()
      } else if (player.ended) {
        player.currentTime = 0
      }
      await player.play()
    } catch (error) {
      if (loaded.current !== track) return
      if (error instanceof DOMException && error.name === 'AbortError') return
      stopSource()
      toast(t('This song could not be played.', 'Lagu ini tidak dapat diputar.'))
    }
  }

  function songFor(deck: Deck) {
    const list = deckSongs(data.songs, deck)
    return list.find((song) => song.id === latest.current[deck].id) ?? list[0]
  }

  function toggle(deck: Deck) {
    const song = songFor(deck)
    if (!song) return
    if (loaded.current?.deck === deck && audio.current && !audio.current.paused) {
      audio.current.pause()
      sample()
      save()
      setPlaying(null)
    } else {
      void start(deck, song)
    }
  }

  function step(deck: Deck, direction: number, autoplay: boolean) {
    const list = deckSongs(data.songs, deck)
    if (!list.length) return
    const index = list.findIndex((song) => song.id === songFor(deck)?.id)
    const next = list[(index + direction + list.length) % list.length]
    if (loaded.current?.deck === deck) stopSource()
    record(deck, next.id, 0)
    save()
    if (autoplay) void start(deck, next)
  }

  function seek(deck: Deck, seconds: number) {
    const song = songFor(deck)
    if (!song || !Number.isFinite(seconds)) return
    const progress = Math.max(0, Math.min(song.duration, seconds))
    if (loaded.current?.deck === deck && audio.current && audio.current.readyState >= 1) {
      audio.current.currentTime = progress
    }
    record(deck, song.id, progress)
    save()
  }

  function playSong(id: string) {
    const song = data.songs.find((item) => item.id === id)
    if (song) void start(deckOf(data.songs, id), song)
  }

  return (
    <PlaybackContext.Provider value={{
      positions, playing, songs: data.songs, toggle, playSong, seek,
      skip: (deck, direction) => step(deck, direction, deck === playing),
    }}>
      {children}
      <audio ref={audio} preload="metadata"
        onLoadedMetadata={(event) => {
          const track = loaded.current
          if (!track) return
          const player = event.currentTarget
          const resume = latest.current[track.deck].position
          if (Number.isFinite(player.duration) && resume < player.duration) player.currentTime = resume
        }}
        onPlaying={() => setPlaying(loaded.current?.deck ?? null)}
        onTimeUpdate={() => {
          if (!loaded.current || !audio.current || audio.current.paused) return
          sample()
          if (Date.now() - lastSave.current >= 2500) save()
        }}
        onEnded={() => {
          const track = loaded.current
          if (track) step(track.deck, 1, true)
        }}
        onPause={() => {
          if (audio.current?.paused) setPlaying(null)
        }}
      />
    </PlaybackContext.Provider>
  )
}

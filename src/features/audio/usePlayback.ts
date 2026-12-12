import { createContext, useContext } from 'react'
import type { Song } from '../../state/types'

export type Deck = 'main' | 'compact'

export interface TrackPosition {
  id: string
  position: number
}

export type Positions = Record<Deck, TrackPosition>

export interface Playback {
  positions: Positions
  playing: Deck | null
  songs: Song[]
  playSong: (id: string) => void
  toggle: (deck: Deck) => void
  skip: (deck: Deck, direction: number) => void
  seek: (deck: Deck, seconds: number) => void
}

export const PlaybackContext = createContext<Playback | undefined>(undefined)

// Songs alternate between the two players, so they never share a track.
export const deckOf = (songs: Song[], id: string): Deck => songs.findIndex(song => song.id === id) % 2 === 1 ? 'compact' : 'main'
export const deckSongs = (songs: Song[], deck: Deck) => songs.filter(song => deckOf(songs, song.id) === deck)

export function usePlayback(): Playback {
  const playback = useContext(PlaybackContext)
  if (!playback) throw new Error('AudioProvider is required')
  return playback
}

export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
}

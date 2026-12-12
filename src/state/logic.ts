import type { AppData, MediaItem } from './types'

const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000

export function birthdayStats(iso: string, today = new Date()) {
  const [, month, day] = iso.split('-').map(Number)
  // In non-leap years a February 29 birthday is observed on February 28.
  const anniversary = (year: number) => new Date(year, month - 1, Math.min(day, new Date(year, month, 0).getDate()))
  let next = anniversary(today.getFullYear())
  if (dayNumber(next) < dayNumber(today)) next = anniversary(today.getFullYear() + 1)
  const days = dayNumber(next) - dayNumber(today)
  const length = dayNumber(next) - dayNumber(anniversary(next.getFullYear() - 1))
  return { days, progress: Math.round((1 - days / length) * 100), next }
}

export function yearsActive(start: number, today = new Date()) {
  return Math.max(0, today.getFullYear() - start + 1)
}

const normalize = (value: string) => value.trim().toLocaleLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')

export function filterMedia(items: MediaItem[], tag: string) {
  return tag.trim() ? items.filter(item => item.tags.some(value => normalize(value) === normalize(tag))) : items
}

export interface SearchResult { id: string; kind: 'page' | 'song' | 'media' | 'tag'; label: string; path: string }

export function searchContent(data: AppData, query: string): SearchResult[] {
  const needle = normalize(query)
  if (!needle) return []
  const pages = [
    ['/', 'Home', 'Beranda'], ['/profile', 'Profile', 'Profil'], ['/gallery', 'Gallery', 'Galeri'],
    ['/playlist', 'Playlist', 'Daftar putar'], ['/more', 'More', 'Lainnya'], ['/favorites', 'Favorites', 'Favorit'],
    ['/all', 'All content', 'Semua konten'], ['/settings', 'Settings', 'Pengaturan'],
  ]
  const results: SearchResult[] = []
  const add = (entry: SearchResult, keywords = '') => {
    if (normalize(entry.label + ' ' + keywords).includes(needle)) results.push(entry)
  }
  for (const [path, en, id] of pages) {
    const profile = path === '/profile' ? data.profile.name + ' ' + data.profile.bio : ''
    add({ id: path, kind: 'page', label: data.settings.language === 'en' ? en : id, path }, [en, id, profile].join(' '))
  }
  for (const song of data.songs) add({ id: song.id, kind: 'song', label: song.title, path: '/playlist?item=' + encodeURIComponent(song.id) }, song.artist)
  for (const media of data.media) add({ id: media.id, kind: 'media', label: media.title, path: '/gallery?item=' + encodeURIComponent(media.id) }, media.tags.join(' '))
  for (const tag of data.tags) add({ id: tag, kind: 'tag', label: tag, path: '/gallery?tag=' + encodeURIComponent(tag) })
  return results
}

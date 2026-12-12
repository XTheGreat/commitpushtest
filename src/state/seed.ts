import type { AppData } from './types'

export function upgradeData(data: AppData): AppData {
  // birthdayTags is now [personality, role]; replace the old untouched default.
  const old = data.profile.birthdayTags.join() === 'Ambivert,Love'
  const next = old ? { ...data, profile: { ...data.profile, birthdayTags: createSeed().profile.birthdayTags } } : data
  return withSeedSongs(next)
}

// Data saved before new built-in songs existed still gets them, in the seed order.
function withSeedSongs(data: AppData): AppData {
  const builtIn = createSeed().songs
  if (builtIn.every((song, i) => data.songs[i]?.id === song.id)) return data
  const added = data.songs.filter(song => !builtIn.some(item => item.id === song.id))
  return { ...data, songs: [...builtIn, ...added] }
}

export function createSeed(): AppData {
  return {
    profile: {
      name: 'kaoruko waguri', bio: 'just a girl who likes sweet things and cake.',
      avatar: '/assets/avatar.webp', birthday: '2011-06-29',
      birthdayTags: ['Kind, Ambivert, Thinker', 'Daydreamer'], online: true,
    },
    tags: ['Anime', 'Music', 'Manga', 'Sweets', 'Rainy Days', 'Cats'],
    media: [
      { id: 'media-lilac', title: 'Lilac daydream', src: '/assets/media-1.webp', tags: ['Anime', 'Manga'] },
      { id: 'media-cake', title: 'Strawberry milk', src: '/assets/media-2.webp', tags: ['Sweets', 'Cats'] },
      { id: 'media-rain', title: 'Rain at dusk', src: '/assets/media-3.webp', tags: ['Rainy Days', 'Music'] },
    ],
    songs: [
      { id: 'song-moshi', title: 'moshi moshi ♥', artist: 'sasane', src: '/audio/moshi-moshi.wav', duration: 24 },
      { id: 'song-kawaii', title: 'kawaii kaiwai', artist: 'piki', src: '/audio/kawaii-kaiwai.wav', duration: 20 },
      { id: 'song-sakura', title: 'sakura walk', artist: 'hana', src: '/audio/sakura-walk.wav', duration: 22 },
      { id: 'song-milk', title: 'strawberry milk', artist: 'momo', src: '/audio/strawberry-milk.wav', duration: 18 },
      { id: 'song-rain', title: 'rainy window', artist: 'ame', src: '/audio/rainy-window.wav', duration: 26 },
      { id: 'song-cat', title: 'little cat', artist: 'neko', src: '/audio/little-cat.wav', duration: 19 },
      { id: 'song-cake', title: 'cake time', artist: 'rin', src: '/audio/cake-time.wav', duration: 21 },
      { id: 'song-night', title: 'good night', artist: 'yoru', src: '/audio/good-night.wav', duration: 24 },
    ],
    favorites: [],
    messages: [{ id: 'welcome-note', title: 'A little hello', body: 'Welcome to my little corner. Make yourself at home! ♥', read: false }],
    notifications: [{ id: 'welcome-music', title: 'Your playlist is ready', body: 'Two little melodies are waiting for you.', read: false }],
    settings: { theme: 'light', language: 'en' },
  }
}

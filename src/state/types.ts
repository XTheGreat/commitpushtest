export interface Profile {
  name: string
  bio: string
  avatar: string
  birthday: string
  birthdayTags: string[]
  online: boolean
}

export interface Song { id: string; title: string; artist: string; src: string; duration: number }
export interface MediaItem { id: string; title: string; src: string; tags: string[] }
export interface Notice { id: string; title: string; body: string; read: boolean }
export interface AppData {
  profile: Profile
  tags: string[]
  media: MediaItem[]
  songs: Song[]
  favorites: string[]
  messages: Notice[]
  notifications: Notice[]
  settings: { theme: 'light' | 'dark'; language: 'en' | 'id' }
}

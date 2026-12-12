import { useEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './state/store'
import { AudioProvider, PlaylistPage } from './features/audio'
import { GalleryPage } from './features/gallery'
import { Home } from './features/home/Home'
import { ProfilePage } from './features/profile'
import { ContentPage, Footer, MorePage, Navbar, SettingsPage, ShellProvider } from './features/shell'
import { HeartsBackground } from './components/HeartsBackground'
import { useJelly } from './useJelly'
import { usePosterFit } from './usePosterFit'
import styles from './App.module.css'

function Dashboard() {
  const { pathname } = useLocation()
  const { t } = useApp()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const poster = pathname === '/'
  const sheet = useRef<HTMLDivElement>(null)
  usePosterFit(sheet, poster)
  useJelly(sheet)
  return <><HeartsBackground /><div ref={sheet} className={poster ? styles.sheet + ' ' + styles.poster : styles.sheet}>
    <a href="#main-content" className={styles.skip}>{t('Skip to content', 'Langsung ke konten')}</a>
    <Navbar />
    <main id="main-content" tabIndex={-1} className={pathname === '/' ? undefined : styles.page}>
      <Routes>
        <Route path="/" element={<Home />} /><Route path="/profile" element={<ProfilePage />} />
        <Route path="/gallery" element={<GalleryPage />} /><Route path="/playlist" element={<PlaylistPage />} />
        <Route path="/more" element={<MorePage />} /><Route path="/settings" element={<SettingsPage />} />
        <Route path="/favorites" element={<ContentPage favoritesOnly />} /><Route path="/all" element={<ContentPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </div></>
}
export default function App() {
  return <BrowserRouter><AppProvider><AudioProvider><ShellProvider><Dashboard /></ShellProvider></AudioProvider></AppProvider></BrowserRouter>
}

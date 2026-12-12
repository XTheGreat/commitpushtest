import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Icon, Modal } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { useApp } from '../../state/store'
import { libraryLinks } from './navigation'
import styles from './Shell.module.css'

export function SettingsPage() {
  const { data, t, update, reset } = useApp()
  const [confirm, setConfirm] = useState(false)
  return <section className={styles.page}>
    <h1>{t('Settings', 'Pengaturan')}</h1>
    <Card className={styles.settings}>
      <fieldset><legend>{t('Theme', 'Tema')}</legend><div className={styles.choices}>
        {(['light', 'dark'] as const).map(value => <label key={value}><input type="radio" name="theme" checked={data.settings.theme === value} onChange={() => update(d => ({ ...d, settings: { ...d.settings, theme: value } }))} />{value === 'light' ? t('Light', 'Terang') : t('Dark', 'Gelap')}</label>)}
      </div></fieldset>
      <fieldset><legend>{t('Language', 'Bahasa')}</legend><div className={styles.choices}>
        {(['en', 'id'] as const).map(value => <label key={value}><input type="radio" name="language" checked={data.settings.language === value} onChange={() => update(d => ({ ...d, settings: { ...d.settings, language: value } }))} />{value === 'en' ? 'English' : 'Bahasa Indonesia'}</label>)}
      </div></fieldset>
      <button className={styles.secondary} onClick={() => setConfirm(true)}>{t('Reset data', 'Reset data')}</button>
    </Card>
    {confirm && <Modal title={t('Reset dashboard data?', 'Reset data dashboard?')} onClose={() => setConfirm(false)}>
      <p>{t('Your profile, uploads, favorites, messages and preferences on this device will be replaced with the original dashboard.', 'Profil, unggahan, favorit, pesan, dan preferensi di perangkat ini akan dikembalikan ke isi awal dashboard.')}</p>
      <div className={styles.confirm}><button className={styles.secondary} onClick={() => setConfirm(false)}>{t('Cancel', 'Batal')}</button><button className={styles.primary} onClick={() => { setConfirm(false); reset() }}>{t('Reset data', 'Reset data')}</button></div>
    </Modal>}
  </section>
}

export function MorePage() {
  const { t } = useApp()
  return <section className={styles.page}>
    <h1>{t('More', 'Lainnya')}</h1>
    <div className={styles.moreLinks}>{libraryLinks.map(link => <Link key={link.path} to={link.path}>
      <span className={styles.moreIcon}><Icon name={link.icon} size={25} /></span><strong>{t(link.en, link.id)}</strong><Icon name="chev" size={16} />
    </Link>)}</div>
  </section>
}

function Thumb({ src }: { src: string }) {
  const url = useAssetUrl(src)
  return <img src={url || undefined} alt="" loading="lazy" className={styles.thumb} />
}

function Favorite({ id, title }: { id: string; title: string }) {
  const { data, t, update } = useApp()
  const liked = data.favorites.includes(id)
  return <button className={styles.heart} type="button" aria-label={(liked ? t('Remove from favorites', 'Hapus dari favorit') : t('Add to favorites', 'Tambah ke favorit')) + ' · ' + title}
    aria-pressed={liked} onClick={() => update(d => ({ ...d, favorites: d.favorites.includes(id) ? d.favorites.filter(value => value !== id) : [...d.favorites, id] }))}>
    <Icon name="heart" size={19} />
  </button>
}

export function ContentPage({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const { data, t } = useApp()
  const visible = (id: string) => !favoritesOnly || data.favorites.includes(id)
  const media = data.media.filter(item => visible(item.id))
  const songs = data.songs.filter(item => visible(item.id))
  return <section className={styles.page}>
    <h1>{favoritesOnly ? t('Favorites', 'Favorit') : t('All content', 'Semua konten')}</h1>
    {!media.length && !songs.length && <Card className={styles.empty}>{favoritesOnly ? t('Save a heart in Gallery or Playlist to find it here.', 'Beri hati pada gambar atau lagu untuk melihatnya di sini.') : t('Your library is empty.', 'Koleksimu masih kosong.')}</Card>}
    {media.length > 0 && <Card className={styles.collection}><h2>{t('Gallery', 'Galeri')}</h2><ul>{media.map(item => <li key={item.id}>
      <Link to={'/gallery?item=' + encodeURIComponent(item.id)}><Thumb src={item.src} /><span>{item.title}</span></Link><Favorite id={item.id} title={item.title} />
    </li>)}</ul></Card>}
    {songs.length > 0 && <Card className={styles.collection}><h2>{t('Playlist', 'Playlist')}</h2><ul>{songs.map(song => <li key={song.id}>
      <Link to={'/playlist?item=' + encodeURIComponent(song.id)}><i className={styles.miniCover}><Icon name="music" /></i><span>{song.title}<small>{song.artist}</small></span></Link><Favorite id={song.id} title={song.title} />
    </li>)}</ul></Card>}
    {!favoritesOnly && data.tags.length > 0 && <Card className={styles.collection}><h2>{t('Tags', 'Tag')}</h2><div className={styles.tags}>{data.tags.map(tag => <Link key={tag} to={'/gallery?tag=' + encodeURIComponent(tag)}>{tag}</Link>)}</div></Card>}
  </section>
}

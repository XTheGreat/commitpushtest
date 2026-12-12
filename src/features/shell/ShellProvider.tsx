import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Icon, Modal } from '../../components/ui'
import { useApp } from '../../state/store'
import { useAssetUrl } from '../../state/files'
import { SongForm } from '../audio'
import { MediaForm } from '../gallery'
import { TagForm } from '../profile'
import { libraryLinks, mainLinks } from './navigation'
import { ShellContext, type ShellPanel } from './shellContext'
import styles from './Shell.module.css'

function ContactForm({ onDone }: { onDone: () => void }) {
  const { data, update, t, toast } = useApp()
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const name = String(values.get('name') || '').trim()
    const email = String(values.get('email') || '').trim()
    const body = String(values.get('body') || '').trim()
    if (!name || !body) {
      setError(t('Please enter a name and a message.', 'Isi nama dan pesan terlebih dahulu.'))
      return
    }
    const saved = update(previous => ({
      ...previous,
      messages: [{ id: crypto.randomUUID(), title: name, body: email + '\n\n' + body, read: false }, ...previous.messages],
    }))
    if (saved) {
      toast(t('Message saved to your inbox.', 'Pesan tersimpan di kotak masuk.'))
      onDone()
    }
  }
  return <form className={styles.form} onSubmit={submit}>
    <p>{t('Leave a message for', 'Tulis pesan untuk')} <strong>{data.profile.name}</strong>. {t('Messages stay in the inbox on this device.', 'Pesan tersimpan di kotak masuk perangkat ini.')}</p>
    <label>{t('Your name', 'Nama kamu')}<input name="name" autoComplete="name" required maxLength={60} /></label>
    <label>{t('Email', 'Email')}<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
    <label>{t('Message', 'Pesan')}<textarea name="body" required maxLength={1000} rows={4} /></label>
    {error && <p role="alert">{error}</p>}
    <button className={styles.primary} type="submit"><Icon name="mail" size={17} />{t('Send message', 'Kirim pesan')}</button>
  </form>
}

function CreatePanel({ onDone }: { onDone: () => void }) {
  const { t } = useApp()
  const [kind, setKind] = useState<null | 'media' | 'song' | 'tag'>(null)
  if (kind) return <>
    <button className={styles.back} onClick={() => setKind(null)}>{t('‹ Back', '‹ Kembali')}</button>
    <h3 className={styles.formTitle}>{kind === 'media' ? t('Add an image', 'Tambah gambar') : kind === 'song' ? t('Add a song', 'Tambah lagu') : t('Add a tag', 'Tambah tag')}</h3>
    {kind === 'media' ? <MediaForm onDone={onDone} /> : kind === 'song' ? <SongForm onDone={onDone} /> : <TagForm onDone={onDone} />}
  </>
  return <div className={styles.actions}>
    <button onClick={() => setKind('media')}><Icon name="image" />{t('Gallery image', 'Gambar galeri')}<Icon name="chev" size={16} /></button>
    <button onClick={() => setKind('song')}><Icon name="music" />{t('Song', 'Lagu')}<Icon name="chev" size={16} /></button>
    <button onClick={() => setKind('tag')}><Icon name="tag" />{t('Tag', 'Tag')}<Icon name="chev" size={16} /></button>
  </div>
}

function QuickProfile({ onDone }: { onDone: () => void }) {
  const { data, t } = useApp()
  const { profile } = data
  const avatar = useAssetUrl(profile.avatar)
  return <div className={styles.quick}>
    <img src={avatar || undefined} alt="" width={84} height={84} />
    <h3>{profile.name}</h3><p>{profile.bio}</p>
    <span className={styles.online}><i data-online={profile.online} />{profile.online ? t('Online', 'Daring') : t('Offline', 'Luring')}</span>
    <Link className={styles.primary} to="/profile" onClick={onDone}>{t('View Profile', 'Lihat Profil')}</Link>
  </div>
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const { t } = useApp()
  const [panel, setPanel] = useState<ShellPanel>(null)
  const close = () => setPanel(null)
  return <ShellContext.Provider value={{
    openCreate: () => setPanel('create'), openContact: () => setPanel('contact'),
    openQuickProfile: () => setPanel('quick'), openDrawer: () => setPanel('drawer'),
  }}>
    {children}
    {panel === 'drawer' && <Modal drawer title={t('Navigation', 'Navigasi')} onClose={close}>
      <nav className={styles.actions} aria-label={t('All pages', 'Semua halaman')}>
        {[...mainLinks, ...libraryLinks].map(link => <NavLink key={link.path} end to={link.path} onClick={close}><Icon name={link.icon} />{t(link.en, link.id)}</NavLink>)}
      </nav>
    </Modal>}
    {panel === 'quick' && <Modal title={t('My Profile', 'Profil Saya')} onClose={close}><QuickProfile onDone={close} /></Modal>}
    {panel === 'contact' && <Modal title={t('Send a message', 'Kirim pesan')} onClose={close}><ContactForm onDone={close} /></Modal>}
    {panel === 'create' && <Modal title={t('Add new', 'Tambah baru')} onClose={close}><CreatePanel onDone={close} /></Modal>}
  </ShellContext.Provider>
}

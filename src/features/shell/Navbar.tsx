import { useState, type FocusEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Dropdown, Icon, IconButton } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { useApp } from '../../state/store'
import { libraryLinks, mainLinks } from './navigation'
import { useShell } from './shellContext'
import styles from './Shell.module.css'

type Mailbox = 'messages' | 'notifications'
type Popup = Mailbox | 'account'

function NoticeList({ box }: { box: Mailbox }) {
  const { data, t, update } = useApp()
  const notices = data[box]
  const hasUnread = notices.some(item => !item.read)
  const title = box === 'messages' ? t('Inbox', 'Kotak masuk') : t('Notifications', 'Notifikasi')
  return <div className={styles.notices}>
    <div className={styles.noticeHeader}><strong>{title}</strong>{hasUnread && <button onClick={() => update(d => ({ ...d, [box]: d[box].map(item => ({ ...item, read: true })) }))}>{t('Read all', 'Baca semua')}</button>}</div>
    {notices.length === 0 && <p>{t('Nothing here yet.', 'Belum ada entri.')}</p>}
    <ul>{notices.map(notice => <li key={notice.id} data-unread={!notice.read}>
      <strong>{notice.title}</strong>
      <p>{notice.body}</p>
      <div className={styles.noticeTools}>
        {!notice.read && <button onClick={() => update(d => ({ ...d, [box]: d[box].map(item => item.id === notice.id ? { ...item, read: true } : item) }))}><Icon name="check" size={15} />{t('Mark as read', 'Tandai dibaca')}</button>}
        <button aria-label={t('Delete', 'Hapus') + ' ' + notice.title} onClick={() => update(d => ({ ...d, [box]: d[box].filter(item => item.id !== notice.id) }))}><Icon name="trash" size={15} />{t('Delete', 'Hapus')}</button>
      </div>
    </li>)}</ul>
  </div>
}

function NavbarContent() {
  const { data, t, update } = useApp()
  const { openCreate, openDrawer } = useShell()
  const [popup, setPopup] = useState<Popup | null>(null)
  const close = () => setPopup(null)
  const closeOnLeave = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close()
  }
  const toggle = (next: Popup) => setPopup(current => current === next ? null : next)
  const avatar = useAssetUrl(data.profile.avatar)
  return <header className={styles.header}>
    <Link to="/more" className={styles.apps} aria-label={t('Browse dashboard', 'Jelajahi dashboard')}>
      <span aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
    </Link>
    <nav className={styles.mainNav} aria-label={t('Main navigation', 'Navigasi utama')}>
      {mainLinks.map(link => <NavLink key={link.path} end to={link.path}>{t(link.en, link.id)}</NavLink>)}
    </nav>
    <div className={styles.toolbar}>
      <div className={styles.anchor} onBlur={closeOnLeave}>
        <button className={styles.avatar} type="button" onClick={() => toggle('account')} aria-expanded={popup === 'account'} aria-label={t('Account menu', 'Menu akun')} title={t('Account menu', 'Menu akun')}>
          <img src={avatar || undefined} alt="" width={40} height={40} />
        </button>
        {popup === 'account' && <Dropdown label={t('Account', 'Akun')} onClose={close}>
          <div className={styles.account}>
            <strong>{data.profile.name}</strong>
            <Link to="/profile" onClick={close}><Icon name="user" size={16} />{t('View Profile', 'Lihat Profil')}</Link>
            <Link to="/profile?edit=1" onClick={close}><Icon name="edit" size={16} />{t('Edit profile', 'Edit profil')}</Link>
            <button className={styles.online} aria-pressed={data.profile.online} onClick={() => update(d => ({ ...d, profile: { ...d.profile, online: !d.profile.online } }))}>
              <i data-online={data.profile.online} />{data.profile.online ? t('Online', 'Daring') : t('Offline', 'Luring')}
            </button>
          </div>
        </Dropdown>}
      </div>
      {(['messages','notifications'] as const).map(box => {
        const count = data[box].filter(item => !item.read).length
        const label = box === 'messages' ? t('Inbox', 'Kotak masuk') : t('Notifications', 'Notifikasi')
        return <div key={box} className={styles.anchor} onBlur={closeOnLeave}>
          <button className={styles.circle} type="button" aria-expanded={popup === box} aria-label={label + (count ? ' (' + count + ' ' + t('unread', 'belum dibaca') + ')' : '')} title={label} onClick={() => toggle(box)}>
            <Icon name={box === 'messages' ? 'mail' : 'bell'} />
            {count > 0 && <span className={styles.badge} aria-hidden="true">{count > 99 ? '99+' : count}</span>}
          </button>
          {popup === box && <Dropdown label={label} onClose={close}><NoticeList box={box} /></Dropdown>}
        </div>
      })}
      <IconButton className={styles.add} icon="plus" label={t('Add new', 'Tambah baru')} onClick={() => { close(); openCreate() }} />
      <IconButton className={styles.circle} icon="menu" label={t('Open navigation menu', 'Buka menu navigasi')} onClick={() => { close(); openDrawer() }} />
    </div>
  </header>
}

export function Navbar() {
  const location = useLocation()
  return <NavbarContent key={location.key} />
}

export function Sidebar() {
  const { t } = useApp()
  return <nav className={styles.sidebar} aria-label={t('Dashboard shortcuts', 'Pintasan dashboard')}>
    {[mainLinks[0], ...libraryLinks].map(link => <NavLink key={link.path} end to={link.path} aria-label={t(link.en, link.id)} title={t(link.en, link.id)}><Icon name={link.icon === 'list' ? 'bars' : link.icon} size={19} className={link.icon === 'home' ? styles.solid : undefined} /></NavLink>)}
  </nav>
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Chip, Icon, IconButton, Modal, ProgressBar } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { birthdayStats } from '../../state/logic'
import { useApp } from '../../state/store'
import type { MediaItem } from '../../state/types'
import { Player } from '../audio'
import { Lightbox } from '../gallery'
import { BirthdayDetails, TagManager } from '../profile'
import { Sidebar, useShell } from '../shell'
import { NotchCard } from './NotchCard'
import styles from './home.module.css'

function BirthdayCard() {
  const { data: { profile }, t } = useApp()
  const [open, setOpen] = useState(false)
  const { days, progress } = birthdayStats(profile.birthday)
  const date = new Date(profile.birthday + 'T12:00:00')
  const countdown = days ? t(days + ' days to go', days + ' hari lagi') : t('Happy birthday!', 'Selamat ulang tahun!')
  return <Card className={styles.birthday}>
    <div className={styles.date}>
      <h2>{t('Birthday', 'Ulang tahun')}</h2>
      <strong>{date.getDate()}</strong>
      <span>{date.toLocaleDateString(t('en-US', 'id-ID'), { month: 'long' })}<br />{date.getFullYear()}</span>
    </div>
    <div className={styles.badges}>{[t('Personality', 'Kepribadian'), t('Role', 'Peran')].map((label, i) => profile.birthdayTags[i] && <div key={label}>
      <Chip onClick={() => setOpen(true)}>{label}</Chip>
      <p>{profile.birthdayTags[i]}</p>
    </div>)}</div>
    <div className={styles.countdown}>
      <div><small>{countdown}</small><ProgressBar value={progress} label={countdown} /></div>
      <IconButton icon="chev" label={t('Birthday details', 'Detail ulang tahun')} onClick={() => setOpen(true)} />
    </div>
    {open && <Modal title={t('Birthday', 'Ulang tahun')} onClose={() => setOpen(false)}><BirthdayDetails onDone={() => setOpen(false)} /></Modal>}
  </Card>
}

function BioCard() {
  const { data: { profile }, t } = useApp()
  return <NotchCard className={styles.bio} action={<Link to="/profile?edit=1" aria-label={t('Edit profile', 'Edit profil')} title={t('Edit profile', 'Edit profil')}><Icon name="edit" size={16} /></Link>}>
    <h1><span aria-hidden="true">✦</span><Link to="/profile">{profile.name}</Link><span aria-hidden="true">✦</span></h1>
    <div className={styles.bioBody}><span aria-hidden="true">♥</span><Link to="/profile">{profile.bio}</Link>
      <div className={styles.bubbles} aria-hidden="true"><i /><i /><i /></div>
    </div>
    <Link className={styles.profileButton} to="/profile">{t('View Profile', 'Lihat Profil')}</Link>
  </NotchCard>
}

function HeroArt() {
  const { t } = useApp()
  return <div className={styles.art}>
    <div className={styles.wordmark} aria-hidden="true">kaoruko</div>
    <img className={styles.noise} src="/assets/noise.webp" alt="" width="620" height="1093" />
    <img className={styles.character} src="/assets/kaoruko.webp" width="375" height="666" fetchPriority="high"
      alt={t('Kaoruko wearing glasses, resting her cheek in her hand', 'Kaoruko berkacamata menyandarkan pipinya di tangan')} />
    <div className={styles.sprinkles} aria-hidden="true"><i /><i /><b>+</b><b>+</b><b>+</b><b>+</b><b>+</b></div>
  </div>
}

function HeroHeadline() {
  const { t } = useApp()
  return <div className={styles.headline}>
    <p>{t('let’s', 'ayo')}<br />{t('be', 'jadi')}<br />{t('friends', 'teman')}</p><span>onii-chan</span>
  </div>
}

function QuickActions() {
  const { t } = useApp()
  const { openQuickProfile, openContact, openCreate } = useShell()
  return <aside className={styles.rail} aria-label={t('Profile actions', 'Aksi profil')}>
    <button className={styles.quick} onClick={openQuickProfile}><Icon name="cmd" size={15} /><span>{t('My Profile', 'Profil Saya')}</span><Icon name="heart" size={14} /></button>
    <IconButton icon="userPlus" size={24} label={t('Create content', 'Buat konten')} onClick={openCreate} />
    <IconButton icon="chat" size={24} label={t('Write a message', 'Tulis pesan')} onClick={openContact} />
  </aside>
}

function AboutCard() {
  const { data, t } = useApp()
  const [manage, setManage] = useState(false)
  return <Card className={styles.about}>
    <div className={styles.cardHeading}><h2>{t('About Me', 'Tentang Saya')}</h2>
      <button className={styles.editTags} aria-label={t('Manage interests', 'Kelola minat')} title={t('Manage interests', 'Kelola minat')} onClick={() => setManage(true)}><Icon name="edit" size={14} /></button></div>
    <p>{t('i daydream a lot and believe in small beautiful moments.', 'aku sering melamun dan percaya pada indahnya momen-momen kecil.')}</p>
    <div className={styles.interests}>{data.tags.map(tag => <Link key={tag} to={'/gallery?tag=' + encodeURIComponent(tag)}>{tag}</Link>)}</div>
    {manage && <Modal title={t('Manage interests', 'Kelola minat')} onClose={() => setManage(false)}><TagManager /></Modal>}
  </Card>
}

function Thumbnail({ item, onClick }: { item: MediaItem; onClick: () => void }) {
  const url = useAssetUrl(item.src)
  return <button type="button" onClick={onClick} aria-label={item.title} title={item.title}>{url && <img alt="" loading="lazy" src={url} />}</button>
}
function MediaCard() {
  const { data, t } = useApp()
  const { openCreate } = useShell()
  const [item, setItem] = useState('')
  return <Card className={styles.media}>
    <div className={styles.cardHeading}><h2>Media</h2><Link to="/gallery">{t('See All', 'Lihat Semua')}</Link></div>
    <div className={styles.thumbnails}>{data.media.slice(0, 3).map(media => <Thumbnail key={media.id} item={media} onClick={() => setItem(media.id)} />)}</div>
    {!data.media.length && <Chip onClick={openCreate}>{t('Add an image', 'Tambah gambar')}</Chip>}
    {item && <Lightbox items={data.media} initialId={item} onClose={() => setItem('')} />}
  </Card>
}

export function Home() {
  return <div className={styles.home}>
    <div className={styles.stage}>
      <HeroArt /><HeroHeadline /><QuickActions />
      <BirthdayCard /><div className={styles.player}><Player /></div><BioCard />
    </div>
    <div className={styles.lower}><Sidebar /><AboutCard /><MediaCard /><Player compact /></div>
  </div>
}

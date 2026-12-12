import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card, Icon, Modal } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { useApp } from '../../state/store'
import { ProfileEditor } from './ProfileEditor'
import { TagManager } from './TagManager'
import styles from './Features.module.css'

export function ProfilePage() {
  const { data, t } = useApp()
  const { profile } = data
  const [params, setParams] = useSearchParams()
  const [manage, setManage] = useState(false)
  const avatar = useAssetUrl(profile.avatar)
  const editing = params.get('edit') === '1'
  const birthday = new Date(profile.birthday + 'T12:00:00').toLocaleDateString(t('en-US', 'id-ID'), { dateStyle: 'long' })

  return <section className={styles.page}>
    <div className={styles.header}>
      <h1>{editing ? t('Edit profile', 'Edit profil') : t('My Profile', 'Profil Saya')}</h1>
      {!editing && <Link className={styles.secondary} to="/profile?edit=1"><Icon name="edit" size={17} />{t('Edit profile', 'Edit profil')}</Link>}
    </div>
    {editing ? <Card className={styles.panel}><ProfileEditor onDone={() => setParams({}, { replace: true })} /></Card> : <>
      <Card className={styles.identity}>
        {avatar && <img className={styles.avatar} src={avatar} alt={t('Avatar of ', 'Avatar ') + profile.name} />}
        <div>
          <h2>{profile.name}</h2>
          <p>{profile.bio}</p>
          <span className={styles.status}><i data-online={profile.online} />{profile.online ? t('Online', 'Daring') : t('Offline', 'Luring')}</span>
        </div>
      </Card>
      <div className={styles.columns}>
        <Card className={styles.panel}>
          <h2>{t('Birthday', 'Ulang tahun')}</h2>
          <p><time dateTime={profile.birthday}>{birthday}</time></p>
          <div className={styles.tags}>{profile.birthdayTags.filter(Boolean).map(tag => <span className={styles.tag} key={tag}>{tag}</span>)}</div>
        </Card>
        <Card className={styles.panel}>
          <div className={styles.header}><h2>{t('About Me', 'Tentang Saya')}</h2>
            <button type="button" className={styles.iconButton} aria-label={t('Manage tags', 'Kelola tag')} onClick={() => setManage(true)}><Icon name="edit" size={17} /></button>
          </div>
          <p>{t('i daydream a lot and believe in small beautiful moments.', 'aku sering melamun dan percaya pada indahnya momen-momen kecil.')}</p>
          <div className={styles.tags}>{data.tags.map(tag => <Link className={styles.tag} key={tag} to={'/gallery?tag=' + encodeURIComponent(tag)}>{tag}</Link>)}</div>
        </Card>
      </div>
    </>}
    {manage && <Modal onClose={() => setManage(false)} title={t('Manage tags', 'Kelola tag')}><TagManager /></Modal>}
  </section>
}

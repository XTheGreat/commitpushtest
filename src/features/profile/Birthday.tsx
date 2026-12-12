import { useState, type FormEvent } from 'react'
import { birthdayStats } from '../../state/logic'
import { useApp } from '../../state/store'
import styles from './Features.module.css'

export function localDate(when = new Date()) {
  return [String(when.getFullYear()).padStart(4, '0'), String(when.getMonth() + 1).padStart(2, '0'), String(when.getDate()).padStart(2, '0')].join('-')
}

export function validBirthday(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '0001-01-01' || value > localDate()) return false
  const date = new Date(value + 'T12:00:00')
  return Number.isFinite(date.getTime()) && localDate(date) === value
}

export function parseBirthdayTags(text: string) {
  // "personality;role" — the position matters, so empty parts are kept.
  return text.split(';').map(part => part.trim())
}

export function BirthdayFields({ date, setDate, tags, setTags }: {
  date: string; setDate: (value: string) => void; tags: string; setTags: (value: string) => void
}) {
  const { t } = useApp()
  const [personality = '', role = ''] = tags.split(';')
  const clean = (value: string) => value.replaceAll(';', '')
  return <>
    <label className={styles.field}>{t('Date of birth', 'Tanggal lahir')}
      <input type="date" required min="0001-01-01" max={localDate()} value={date} onChange={e => setDate(e.target.value)} />
    </label>
    <label className={styles.field}>{t('Personality', 'Kepribadian')}
      <input maxLength={40} value={personality} onChange={e => setTags(clean(e.target.value) + ';' + role)} />
    </label>
    <label className={styles.field}>{t('Role', 'Peran')}
      <input maxLength={40} value={role} onChange={e => setTags(personality + ';' + clean(e.target.value))} />
    </label>
  </>
}

export function BirthdayDetails({ onDone }: { onDone: () => void }) {
  const { data, t, update, toast } = useApp()
  const [date, setDate] = useState(data.profile.birthday)
  const [tags, setTags] = useState(data.profile.birthdayTags.join(';'))
  const [error, setError] = useState('')
  const stats = birthdayStats(validBirthday(date) ? date : data.profile.birthday)
  function submit(e: FormEvent) {
    e.preventDefault()
    const birthdayTags = parseBirthdayTags(tags)
    if (!validBirthday(date) || birthdayTags.length > 2 || birthdayTags.some(tag => tag.length > 40)) {
      setError(t('Check the date and birthday tag limits.', 'Periksa tanggal dan batas tag ulang tahun.'))
      return
    }
    if (update(d => ({ ...d, profile: { ...d.profile, birthday: date, birthdayTags } }))) {
      toast(t('Birthday updated.', 'Ulang tahun diperbarui.'))
      onDone()
    }
  }
  return <form className={styles.form} onSubmit={submit}>
    <div className={styles.birthdayStat}>
      <strong>{stats.days ? t(`${stats.days} days to go`, `${stats.days} hari lagi`) : t('Happy birthday!', 'Selamat ulang tahun!')}</strong>
      <span>{stats.next.toLocaleDateString(t('en-US', 'id-ID'), { dateStyle: 'long' })}</span>
    </div>
    <BirthdayFields date={date} setDate={setDate} tags={tags} setTags={setTags} />
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button type="submit" className={styles.primary}>{t('Save birthday', 'Simpan ulang tahun')}</button>
  </form>
}

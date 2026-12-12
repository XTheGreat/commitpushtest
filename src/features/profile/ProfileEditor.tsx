import { useEffect, useRef, useState, type FormEvent } from 'react'
import { removeFile, saveFile, useAssetUrl } from '../../state/files'
import { useApp } from '../../state/store'
import { compressImage, drawImage, imageAccept, readImage, type Crop } from '../gallery/imageTools'
import { BirthdayFields, parseBirthdayTags, validBirthday } from './Birthday'
import styles from './Features.module.css'

const centerCrop: Crop = { zoom: 1, x: 50, y: 50 }

function CropPreview({ image, crop }: { image: HTMLImageElement; crop: Crop }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { t } = useApp()
  useEffect(() => {
    if (canvas.current) drawImage(image, canvas.current, crop)
  }, [image, crop])
  return <canvas ref={canvas} className={styles.avatar} role="img" aria-label={t('Cropped avatar preview', 'Pratinjau potongan avatar')} />
}

export function ProfileEditor({ onDone }: { onDone: () => void }) {
  const { data, update, toast, t } = useApp()
  const profile = data.profile
  const avatarUrl = useAssetUrl(profile.avatar)
  const [name, setName] = useState(profile.name)
  const [bio, setBio] = useState(profile.bio)
  const [date, setDate] = useState(profile.birthday)
  const [tags, setTags] = useState(profile.birthdayTags.join(';'))
  const [image, setImage] = useState<HTMLImageElement>()
  const [crop, setCrop] = useState<Crop>(centerCrop)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true; return () => { mounted.current = false } }, [])

  async function chooseAvatar(file?: File) {
    if (!file) return
    setError('')
    setBusy(true)
    try {
      setImage(await readImage(file, t))
      setCrop(centerCrop)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('Image unavailable.', 'Gambar tidak tersedia.'))
    } finally {
      setBusy(false)
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const birthdayTags = parseBirthdayTags(tags)
    if (!name.trim() || !bio.trim() || name.trim().length > 48 || bio.trim().length > 240) {
      setError(t('Enter a name (1–48 characters) and bio (1–240 characters).', 'Isi nama (1–48 karakter) dan bio (1–240 karakter).'))
      return
    }
    if (!validBirthday(date) || birthdayTags.length > 2 || birthdayTags.some(tag => tag.length > 40)) {
      setError(t('Check the date and birthday tag limits.', 'Periksa tanggal dan batas tag ulang tahun.'))
      return
    }
    setError('')
    setBusy(true)
    let uploaded = ''
    try {
      if (image) uploaded = await saveFile(await compressImage(image, crop))
      if (mounted.current && update(d => ({
        ...d,
        profile: { ...d.profile, name: name.trim(), bio: bio.trim(), avatar: uploaded || d.profile.avatar, birthday: date, birthdayTags },
      }))) {
        if (uploaded && profile.avatar.startsWith('local:')) void removeFile(profile.avatar).catch(() => {})
        toast(t('Profile saved.', 'Profil disimpan.'))
        onDone()
      } else if (uploaded) {
        await removeFile(uploaded)
      }
    } catch {
      setError(t('Could not save the avatar. Check available browser storage.', 'Avatar belum tersimpan. Periksa ruang penyimpanan browser.'))
    } finally {
      setBusy(false)
    }
  }

  const sliders: { key: keyof Crop; label: string; min: number; max: number; step: number }[] = [
    { key: 'zoom', label: t('Zoom', 'Perbesar'), min: 1, max: 3, step: 0.05 },
    { key: 'x', label: t('Horizontal position', 'Posisi horizontal'), min: 0, max: 100, step: 1 },
    { key: 'y', label: t('Vertical position', 'Posisi vertikal'), min: 0, max: 100, step: 1 },
  ]
  return <form className={styles.form} onSubmit={submit} aria-busy={busy}>
    <div className={styles.avatarEditor}>
      {image ? <CropPreview crop={crop} image={image} /> : avatarUrl && <img className={styles.avatar} src={avatarUrl} alt={t('Current avatar', 'Avatar saat ini')} />}
      <label className={styles.field}>{t('Upload avatar', 'Unggah avatar')}
        <input type="file" accept={imageAccept} disabled={busy} onChange={e => void chooseAvatar(e.target.files?.[0])} />
      </label>
    </div>
    {image && <fieldset className={styles.cropControls}>
      <legend>{t('Crop avatar', 'Potong avatar')}</legend>
      {sliders.map(({ key, label, min, max, step }) => <label key={key}>{label}
        <input type="range" min={min} max={max} step={step} value={crop[key]} onChange={e => setCrop({ ...crop, [key]: Number(e.target.value) })} />
      </label>)}
    </fieldset>}
    <label className={styles.field}>{t('Name', 'Nama')}
      <input required maxLength={48} value={name} onChange={e => setName(e.target.value)} />
    </label>
    <label className={styles.field}>{t('Bio', 'Bio')}
      <textarea required rows={3} maxLength={240} value={bio} onChange={e => setBio(e.target.value)} />
      <small>{bio.length}/240</small>
    </label>
    <BirthdayFields date={date} setDate={setDate} tags={tags} setTags={setTags} />
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div className={styles.actions}>
      <button type="submit" disabled={busy} className={styles.primary}>{t('Save profile', 'Simpan profil')}</button>
      <button type="button" className={styles.secondary} onClick={onDone}>{t('Cancel', 'Batal')}</button>
    </div>
  </form>
}

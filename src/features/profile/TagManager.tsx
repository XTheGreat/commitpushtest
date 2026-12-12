import { useState, type FormEvent } from 'react'
import { Chip, Icon } from '../../components/ui'
import { useApp } from '../../state/store'
import styles from './Features.module.css'

export function TagForm({ onDone }: { onDone: () => void }) {
  const { data, update, t, toast } = useApp()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const tag = draft.trim()
    if (!tag || tag.length > 24) {
      setError(t('Use 1–24 characters for the tag.', 'Gunakan 1–24 karakter untuk tag.'))
      return
    }
    if (data.tags.some(existing => existing.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
      setError(t('This tag already exists.', 'Tag ini sudah ada.'))
      return
    }
    if (update(d => ({ ...d, tags: [...d.tags, tag] }))) {
      toast(t('Tag added.', 'Tag ditambahkan.'))
      setDraft('')
      setError('')
      onDone()
    }
  }

  return <form onSubmit={submit} className={styles.form}>
    <label className={styles.field}>{t('Tag name', 'Nama tag')}
      <input required maxLength={24} value={draft} onChange={event => { setDraft(event.target.value); setError('') }} />
    </label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button className={styles.primary} type="submit"><Icon name="plus" size={17} />{t('Add tag', 'Tambah tag')}</button>
  </form>
}

export function TagManager({ onDone }: { onDone?: () => void }) {
  const { data, update, t, toast } = useApp()
  function remove(tag: string) {
    const saved = update(d => ({
      ...d,
      tags: d.tags.filter(value => value !== tag),
      media: d.media.map(item => item.tags.includes(tag)
        ? { ...item, tags: item.tags.filter(value => value !== tag) }
        : item),
    }))
    if (saved) toast(t('Tag removed.', 'Tag dihapus.'))
  }
  return <div className={styles.stack}>
    <div className={styles.tags}>
      {data.tags.map(tag => <Chip key={tag} onClick={() => remove(tag)} aria-label={t('Remove ', 'Hapus ') + tag}>
        {tag} <Icon name="close" size={13} />
      </Chip>)}
    </div>
    <TagForm onDone={() => onDone?.()} />
  </div>
}

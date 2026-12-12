import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, IconButton } from '../../components/ui'
import { useAssetUrl } from '../../state/files'
import { searchContent, yearsActive } from '../../state/logic'
import { useApp } from '../../state/store'
import { useShell } from './shellContext'
import styles from './Shell.module.css'

function Search() {
  const { data, t } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const listId = useId()
  const results = query.trim() ? searchContent(data, query) : []
  const expanded = open && !!query.trim()
  function select(index: number) {
    const result = results[index]
    if (!result) return
    setOpen(false)
    setCurrent(-1)
    setQuery('')
    navigate(result.path)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const handleSlash = (event: globalThis.KeyboardEvent) => {
      if (event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], dialog')) return
      if (document.querySelector('[aria-modal="true"], dialog[open]')) return
      event.preventDefault()
      input.current?.focus()
    }
    document.addEventListener('keydown', handleSlash)
    return () => document.removeEventListener('keydown', handleSlash)
  }, [])
  useEffect(() => {
    if (!expanded || current < 0) return
    const option = document.getElementById(listId + '-' + current)
    const list = option?.parentElement
    if (option && list) {
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
      if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
    }
  }, [current, expanded, listId])
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') { setOpen(false); setCurrent(-1); return }
    if (!results.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true)
      setCurrent(i => event.key === 'ArrowDown' ? (i + 1) % results.length : (i <= 0 ? results.length - 1 : i - 1))
    } else if (event.key === 'Enter' && expanded) {
      event.preventDefault(); select(current >= 0 ? current : 0)
    }
  }
  return <div ref={wrap} className={styles.search} role="search" onBlur={event => { if (!wrap.current?.contains(event.relatedTarget)) setOpen(false) }}>
    <input ref={input} role="combobox" aria-label={t('Search all content', 'Cari semua konten')} aria-keyshortcuts="/" aria-expanded={expanded} aria-controls={expanded ? listId : undefined}
      aria-autocomplete="list" aria-activedescendant={expanded && current >= 0 ? listId + '-' + current : undefined}
      autoComplete="off" placeholder={t('find your favorite', 'cari favoritmu')} value={query}
      onChange={event => { setQuery(event.target.value); setCurrent(-1); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={onKeyDown} />
    <IconButton icon="search" label={t('Search', 'Cari')} className={styles.searchButton} onClick={() => { if (expanded && results.length) select(current >= 0 ? current : 0); else { input.current?.focus(); setOpen(true) } }} />
    {expanded && <div className={styles.results} id={listId} role="listbox" aria-label={t('Search results', 'Hasil pencarian')}>
      {results.map((result, i) => <div key={result.kind + result.id} role="option" id={listId + '-' + i} aria-selected={i === current}
        onMouseEnter={() => setCurrent(i)} onMouseDown={e => e.preventDefault()} onClick={() => select(i)}>
        <Icon name={result.kind === 'page' ? 'list' : result.kind === 'song' ? 'music' : result.kind === 'media' ? 'image' : 'tag'} size={16} />
        <span>{result.label}</span>
      </div>)}
      {!results.length && <div role="option" aria-selected={false} aria-disabled="true">{t('No matches', 'Tidak ada hasil')}</div>}
    </div>}
  </div>
}

// Small dots that thin out to nothing at the top left and crowd together at the bottom right.
const spacing = 6
const dots = Array.from({ length: 24 * 115 }, (_, i) => {
  const column = i % 115, row = Math.floor(i / 115)
  const x = column * spacing + (row % 2) * spacing / 2, y = row * spacing + 3
  const nearness = (x / 690 + y / 144) / 2
  const noise = Math.abs(Math.sin(column * 127.1 + row * 311.7) * 43758.5453) % 1
  return noise < Math.max(0, (nearness - .3) / .6) ** 1.6 ? `M${x} ${y}h0` : ''
}).join('')

export function Footer() {
  const { t, data, update } = useApp()
  const { openContact } = useShell()
  const avatar = useAssetUrl(data.profile.avatar)
  const active = yearsActive(2026)
  const duration = String(active) + ' ' + (active === 1 ? t('active year', 'tahun aktif') : t('active years', 'tahun aktif'))
  return <footer className={styles.footer}>
    <svg className={styles.dots} viewBox="0 0 690 144" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false"><path d={dots} /></svg>
    <button aria-label={t('Toggle online status', 'Alihkan status daring')} aria-pressed={data.profile.online} className={styles.footerOnline} onClick={() => update(d => ({ ...d, profile: { ...d.profile, online: !d.profile.online } }))}>
      <span className={styles.face} aria-hidden="true"><img src={avatar || undefined} alt="" /><i data-online={data.profile.online} /></span><span>{data.profile.online ? t('Active', 'Aktif') : t('Away', 'Jeda')}<br /><small>{data.profile.online ? t('Online', 'Daring') : t('Offline', 'Luring')}</small></span>
    </button>
    <div className={styles.years} title={duration} aria-label={'2026 - ' + t('Present', 'Sekarang') + ', ' + duration}>
      <span>{t('Years Active', 'Tahun Aktif')}</span><strong>2026</strong><span>- {t('Present', 'Sekarang')}</span>
    </div>
    <div className={styles.finder}><span className={styles.caption} aria-hidden="true">{t('looking for something sweet? ♡', 'cari yang manis-manis? ♡')}</span><Search /></div>
    <div className={styles.hello}><IconButton icon="mail" label={t('Send a message', 'Kirim pesan')} className={styles.footerMail} onClick={openContact} /><span className={styles.caption} aria-hidden="true">{t('say hi!', 'sapa aku!')}</span></div>
  </footer>
}

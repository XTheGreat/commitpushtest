import { useEffect, useState } from 'react'

// Binary attachments have their own adapter so a song never exhausts the preferences quota.
const dbName = 'waguri-attachments-v1'
let connection: Promise<IDBDatabase> | undefined
function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => { connection = undefined; reject(request.error) }
  })
  return connection
}

async function transact<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', mode)
    const request = run(tx.objectStore('files'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Attachment storage unavailable'))
  })
}

export async function saveFile(blob: Blob) {
  const token = 'local:' + crypto.randomUUID()
  await transact('readwrite', store => store.add(blob, token))
  return token
}

export async function loadFile(token: string): Promise<Blob> {
  const file = await transact('readonly', store => store.get(token))
  if (!(file instanceof Blob)) throw new Error('Attachment unavailable')
  return file
}

export async function removeFile(token: string) {
  if (token.startsWith('local:')) await transact('readwrite', store => store.delete(token))
}

export const clearFiles = () => transact('readwrite', store => store.clear())

export function useAssetUrl(src: string) {
  const [asset, setAsset] = useState({ src: '', url: '' })
  useEffect(() => {
    if (!src.startsWith('local:')) return
    let canceled = false
    let url = ''
    loadFile(src).then(blob => {
      if (canceled) return
      url = URL.createObjectURL(blob)
      setAsset({ src, url })
    }).catch(() => { if (!canceled) setAsset({ src, url: '' }) })
    return () => { canceled = true; if (url) URL.revokeObjectURL(url) }
  }, [src])
  return src.startsWith('local:') ? asset.src === src ? asset.url : '' : src
}

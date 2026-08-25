const DB_NAME = 'mx-player'
const STORE = 'sources'

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function dbPut(record) {
  const db = await openDb()
  return wrap(db.transaction(STORE, 'readwrite').objectStore(STORE).put(record))
}

export async function dbDelete(key) {
  const db = await openDb()
  return wrap(db.transaction(STORE, 'readwrite').objectStore(STORE).delete(key))
}

export async function dbGetAll() {
  const db = await openDb()
  return wrap(db.transaction(STORE, 'readonly').objectStore(STORE).getAll())
}

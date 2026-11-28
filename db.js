const DB_NAME = 'diet-tracker'
const DB_VERSION = 1

let dbPromise = null

function openDb() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv')
      }
      if (!db.objectStoreNames.contains('recipes')) {
        const store = db.createObjectStore('recipes', { keyPath: 'id', autoIncrement: true })
        store.createIndex('createdAt', 'createdAt')
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return dbPromise
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function store(name, mode = 'readonly') {
  const db = await openDb()
  return db.transaction(name, mode).objectStore(name)
}

export async function kvGet(key, fallback = null) {
  const s = await store('kv')
  const value = await wrap(s.get(key))
  return value === undefined ? fallback : value
}

export async function kvSet(key, value) {
  const s = await store('kv', 'readwrite')
  return wrap(s.put(value, key))
}

export async function kvDel(key) {
  const s = await store('kv', 'readwrite')
  return wrap(s.delete(key))
}

export async function kvKeys(prefix = '') {
  const s = await store('kv')
  const keys = await wrap(s.getAllKeys())
  return keys.filter((key) => typeof key === 'string' && key.startsWith(prefix))
}

export async function listRecipes() {
  const s = await store('recipes')
  return wrap(s.getAll())
}

export async function saveRecipe(recipe) {
  const s = await store('recipes', 'readwrite')
  const id = await wrap(s.put(recipe))
  return { ...recipe, id }
}

export async function removeRecipe(id) {
  const s = await store('recipes', 'readwrite')
  return wrap(s.delete(id))
}

export async function clearAll() {
  const db = await openDb()
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(['kv', 'recipes'], 'readwrite')
    transaction.objectStore('kv').clear()
    transaction.objectStore('recipes').clear()
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

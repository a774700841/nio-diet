const CACHE = 'diet-v3.44'
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=3.44',
  './app.js?v=3.44',
  './db.js?v=3.44',
  './data.js?v=3.44',
  './sticker.js?v=3.44',
  './manifest.webmanifest',
  './assets/vendor/html2canvas.min.js?v=3.44',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/theme-ink/hero.webp',
  './assets/theme-ink/icon-home.png',
  './assets/theme-ink/icon-recipes.png',
  './assets/theme-ink/icon-settings.png',
  './assets/theme-ink/icon-trends.png',
  './assets/theme-ink/icon-summary.png',
  './assets/theme-ink/icon-bread.png',
  './assets/theme-ink/icon-delivery.png',
  './assets/theme-ink/icon-cat-tray.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached

  try {
    const response = await fetch(request)
    if (response && response.ok) {
      const cache = await caches.open(CACHE)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    return Response.error()
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request, { cache: 'no-store' })
    if (response && response.ok) {
      const cache = await caches.open(CACHE)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    return (
      (await caches.match(request)) ||
      (await caches.match('./index.html')) ||
      (await caches.match('./')) ||
      Response.error()
    )
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request))
    return
  }

  event.respondWith(cacheFirst(request))
})

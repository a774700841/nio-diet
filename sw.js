const CACHE = 'diet-v3.55'
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=3.55',
  './app.js?v=3.55',
  './db.js?v=3.55',
  './data.js?v=3.55',
  './sticker.js?v=3.55',
  './manifest.webmanifest',
  './assets/vendor/html2canvas.min.js?v=3.55',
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
  './assets/theme-yidian/hero.webp',
  './assets/theme-yidian/icon-bread.png',
  './assets/theme-yidian/icon-cake.png',
  './assets/theme-yidian/icon-cat.png',
  './assets/theme-yidian/icon-coffee.png',
  './assets/theme-yidian/icon-home.png',
  './assets/theme-yidian/icon-recipes.png',
  './assets/theme-yidian/icon-settings.png',
  './assets/theme-yidian/icon-summary.png',
  './assets/theme-minis/hero.webp',
  './assets/theme-minis/icon-bear.png',
  './assets/theme-minis/icon-bottle.png',
  './assets/theme-minis/icon-bread.png',
  './assets/theme-minis/icon-cake.png',
  './assets/theme-minis/icon-coffee.png',
  './assets/theme-minis/icon-cutlery.png',
  './assets/theme-starpet/hero.webp',
  './assets/theme-starpet/icon-cake.png',
  './assets/theme-starpet/icon-cookie.png',
  './assets/theme-starpet/icon-cupcake.png',
  './assets/theme-starpet/icon-dog.png',
  './assets/theme-starpet/icon-spoon.png',
  './assets/theme-breadbunny/hero.webp',
  './assets/theme-breadbunny/icon-board.png',
  './assets/theme-breadbunny/icon-bread.png',
  './assets/theme-breadbunny/icon-bunny.png',
  './assets/theme-breadbunny/icon-flour.png',
  './assets/theme-breadbunny/icon-milk.png',
  './assets/theme-breadbunny/icon-rolling.png',
  './assets/theme-guapu/hero.webp',
  './assets/theme-guapu/icon-bear.png',
  './assets/theme-guapu/icon-machine.png',
  './assets/theme-guapu/icon-scissors.png',
  './assets/theme-guapu/icon-spool.png',
  './assets/theme-guapu/icon-white-dog.png',
  './assets/theme-liangpi/hero.webp',
  './assets/theme-liangpi/icon-bowl.png',
  './assets/theme-liangpi/icon-dough.png',
  './assets/theme-liangpi/icon-eating.png',
  './assets/theme-liangpi/icon-hug.png',
  './assets/theme-liangpi/icon-logo.png',
  './assets/theme-liangpi/icon-lying.png',
  './assets/theme-liangpi/icon-pancake.png',
  './assets/theme-nimi/hero.webp',
  './assets/theme-nimi/icon-book.png',
  './assets/theme-nimi/icon-cherry.png',
  './assets/theme-nimi/icon-cup.png',
  './assets/theme-nimi/icon-dog.png',
  './assets/theme-nimi/icon-fork.png',
  './assets/theme-nimi/icon-house.png',
  './assets/theme-nimi/icon-mask.png',
  './assets/theme-nimi/icon-star.png',
  './assets/theme-nimi/icon-strawberry.png',
  './assets/theme-poowell/hero.webp',
  './assets/theme-poowell/icon-home.png',
  './assets/theme-poowell/icon-recipes.png',
  './assets/theme-poowell/icon-settings.png',
  './assets/theme-poowell/icon-summary.png',
  './assets/theme-poowell/icon-trends.png',
  './assets/theme-poowell/icon-side.png',
  './assets/theme-oink/hero.webp',
  './assets/theme-oink/icon-home.png',
  './assets/theme-oink/icon-recipes.png',
  './assets/theme-oink/icon-settings.png',
  './assets/theme-oink/icon-summary.png',
  './assets/theme-oink/icon-trends.png',
  './assets/theme-oink/icon-side.png',
  './assets/theme-kibao/hero.webp',
  './assets/theme-kibao/icon-home.png',
  './assets/theme-kibao/icon-recipes.png',
  './assets/theme-kibao/icon-settings.png',
  './assets/theme-kibao/icon-summary.png',
  './assets/theme-kibao/icon-trends.png',
  './assets/theme-kibao/icon-side.png',
  './assets/theme-petever/hero.webp',
  './assets/theme-petever/icon-home.png',
  './assets/theme-petever/icon-recipes.png',
  './assets/theme-petever/icon-settings.png',
  './assets/theme-petever/icon-summary.png',
  './assets/theme-petever/icon-trends.png',
  './assets/theme-petever/icon-side.png',
  './assets/food-icons/baked-rice.png',
  './assets/food-icons/cabbage.png',
  './assets/food-icons/cheese-chicken.png',
  './assets/food-icons/cheesecake.png',
  './assets/food-icons/custard-bun.png',
  './assets/food-icons/egg-roll.png',
  './assets/food-icons/egg-tart.png',
  './assets/food-icons/fried-chicken.png',
  './assets/food-icons/fried-noodles.png',
  './assets/food-icons/fruit-sandwich.png',
  './assets/food-icons/fruit-tea.png',
  './assets/food-icons/glass-noodles.png',
  './assets/food-icons/grilled-meat.png',
  './assets/food-icons/lasagna.png',
  './assets/food-icons/latte.png',
  './assets/food-icons/milk-dessert.png',
  './assets/food-icons/pancake.png',
  './assets/food-icons/pavlova.png',
  './assets/food-icons/pudding.png',
  './assets/food-icons/puff.png',
  './assets/food-icons/ribs.png',
  './assets/food-icons/roasted-veg.png',
  './assets/food-icons/sago.png',
  './assets/food-icons/siu-mai.png',
  './assets/food-icons/soy-milk.png',
  './assets/food-icons/sweet-soup.png',
  './assets/food-icons/tiramisu.png',
  './assets/food-icons/tofu.png',
  './assets/food-icons/wellington.png',
  './assets/food-icons/whole-fish.png',
  './assets/food-icons/wings.png',
  './assets/food-icons/yogurt-bowl.png',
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

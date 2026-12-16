self.PRECACHE={"core":["./art/lake.webp","./art/portrait.webp","./art/tablet.webp","./assets/GLTFLoader-nKiatCEH.js","./assets/index-DNnvi0mu.css","./assets/index-DrS8oSgZ.js","./assets/three-BPo6XXg8.js","./assets/three-vrm.module-CLA6g6e9.js","./assets/vrmRig-Drgm9N7a.js","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"],"models":["./models/companion-sample.vrm","./models/companion.vrm"],"version":"c4577eadfcf0bac7"};
// Vite prepends self.PRECACHE with the build hash and generated asset URLs.
const { core, models, version } = self.PRECACHE
const prefix = 'moonlit-shell-'
const name = prefix + version
const files = new Set([...core, ...models])
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      await cache.addAll(core.map((path) => new Request(path, { cache: 'reload' })))
      // A large VRM may exceed the browser's storage limit. Keep the shell usable.
      for (const path of models) {
        try {
          await cache.add(new Request(path, { cache: 'no-cache' }))
        } catch {
          /* The online request can still load it. */
        }
      }
    })()
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((key) => key.startsWith(prefix) && key !== name).map((key) => caches.delete(key))
      )
      await self.clients.claim()
    })()
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  // Chat POST requests, other origins, and unknown URLs never enter the cache.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const base = new URL('./', self.location).pathname
  let path = url.pathname.startsWith(base) ? './' + url.pathname.slice(base.length) : url.pathname
  if (path === './') path = './index.html'
  if (!files.has(path)) {
    if (path.endsWith('.vrm'))
      event.respondWith(fetch(request).catch(() => new Response(null, { status: 204 })))
    return
  }
  event.respondWith(
    (async () => {
      const cached = await (await caches.open(name)).match(path)
      return cached || fetch(request)
    })()
  )
})

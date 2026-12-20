const CACHE_NAME = 'alertavecinal-shell-v3'
const SCOPE_URL = self.registration.scope
const INDEX_URL = new URL('index.html', SCOPE_URL).href
const MANIFEST_URL = new URL('manifest.webmanifest', SCOPE_URL).href
const ICON_URL = new URL('icons/alertavecinal.svg', SCOPE_URL).href


async function cacheShell(response) {
  const html = await response.clone().text()
  const assetUrls = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
    .map(match => new URL(match[1], SCOPE_URL))
    .filter(url => url.origin === self.location.origin)
    .map(url => url.href)
  const urls = [...new Set([SCOPE_URL, MANIFEST_URL, ICON_URL, ...assetUrls])]
  const cache = await caches.open(CACHE_NAME)
  await cache.put(INDEX_URL, response.clone())
  await Promise.all(urls.map(async url => {
    try {
      const asset = await fetch(url, { cache: 'no-cache' })

      if (!asset.ok) {
        if (url === ICON_URL) {
          console.warn('[AlertaVecinal SW] No se pudo guardar el icono:', url)
          return
        }

        throw new Error(`No se pudo guardar ${url} para uso sin conexión.`)
      }

      await cache.put(url, asset)
    } catch (error) {
      if (url === ICON_URL) {
        console.warn('[AlertaVecinal SW] No se pudo guardar el icono:', error)
        return
      }

      throw error
    }
  }))
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(INDEX_URL, { cache: 'no-cache' })
    if (!response.ok) throw new Error('No se pudo guardar la página inicial para uso sin conexión.')
    await cacheShell(response)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith('alertavecinal-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          try { await cacheShell(response) } catch (error) { console.warn('[AlertaVecinal SW] No se actualizó toda la caché:', error) }
        }
        return response
      } catch {
        return (await caches.match(INDEX_URL)) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached
    try {
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') (await caches.open(CACHE_NAME)).put(request, response.clone())
      return response
    } catch {
      return Response.error()
    }
  })())
})

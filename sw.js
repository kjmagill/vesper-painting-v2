const CACHE = 'vesper-offline-v2';
const CORE = [
  '/', '/contact', '/service-areas', '/interior-painting', '/exterior-painting', '/cabinet-refinishing', '/privacy', '/offline.html',
  '/premium.css', '/showcase.css', '/coastal.css', '/polish.css', '/footer.css', '/service-areas.css', '/pwa.css',
  '/premium.js', '/showcase.js', '/pwa.js', '/assets/vesper-logo.png', '/assets/vesper-logo-footer.png', '/assets/maps/cape-may-service-area.svg'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('vesper-offline-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
function keyFor(url) {
  // Match the production clean URLs, including links authored with .html.
  const path = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return path === '/offline' ? '/offline.html' : path;
}
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname === '/sw.js' || url.pathname === '/site.webmanifest') return;
  const navigation = request.mode === 'navigate';
  const asset = ['style', 'script', 'image', 'font'].includes(request.destination);
  if (!navigation && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = keyFor(url);
    try {
      // Network first: a refresh gets current HTML, CSS, JS, and images.
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      let response;
      try { response = await fetch(request, { signal: controller.signal }); }
      finally { clearTimeout(timeout); }
      if (response.ok && response.type === 'basic') {
        try {
          await cache.put(key, response.clone());
          const keys = await cache.keys();
          const extras = keys.filter(item => !CORE.includes(new URL(item.url).pathname));
          for (const item of extras.slice(0, Math.max(0, extras.length - 60))) await cache.delete(item);
        } catch { /* Storage quota must never break an online response. */ }
      }
      return response;
    } catch {
      const saved = await cache.match(key);
      if (saved) return saved;
      if (navigation) return (await cache.match('/offline.html')) || Response.error();
      return Response.error();
    }
  })());
});

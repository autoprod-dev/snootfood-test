// Retires the previous app-shell worker and clears Snootfood's caches so the
// "not available" page can show. Original worker remains in git history.
// Fix 2026-12-26 (takedown-fix-1):
//  - Only delete caches named "snootfood-*". Cache storage is shared by every
//    project on autoprod-dev.github.io, so deleting all caches wiped other apps.
//  - Reload open pages only when an old Snootfood cache was actually cleared.
//    The page registers this worker on every load, so always reloading caused
//    an endless reload loop.
const PREFIX = 'snootfood-';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const ours = keys.filter((key) => key.startsWith(PREFIX));
    await Promise.all(ours.map((key) => caches.delete(key)));
    await self.clients.claim();
    await self.registration.unregister();
    if (ours.length) {
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) client.navigate(client.url);
    }
  })());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});

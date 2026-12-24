// Lets Kutiram open without internet. The page itself is fetched fresh when online, so updates arrive by themselves.
const NAME = 'kutiram-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), base = new URL('./', self.registration.scope);
  if (r.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(r.mode === 'navigate' ? './' : r, copy))); } return res; };
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(keep).catch(() => caches.match('./')));
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(keep)));
});

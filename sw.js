// Lets Kutiram open without internet. The page itself is fetched fresh when online, so updates arrive by themselves.
const NAME = 'kutiram-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// A customer ordered or called. Shown even when Kutiram is closed; tapping it opens the app.
self.addEventListener('push', e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch { /* shown with plain words */ }
  e.waitUntil(self.registration.showNotification(n.title || 'Kutiram', { body: n.body || 'Open Kutiram to see', tag: n.tag, icon: 'icon-192.png', renotify: !!n.tag }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const w = l.find(c => c.url.startsWith(self.registration.scope) && !c.url.includes('/order/')); return w ? w.focus() : self.clients.openWindow('./'); }));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), base = new URL('./', self.registration.scope);
  if (r.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname) || u.pathname.startsWith(base.pathname + 'order/')) return; // the customers' page is always fetched fresh
  const keep = res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(r.mode === 'navigate' ? './' : r, copy))); } return res; };
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(keep).catch(() => caches.match('./')));
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(keep)));
});

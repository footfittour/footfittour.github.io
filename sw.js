/* Shows the match reminders when the app is closed. It keeps no pages, so a new version is never held back. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'FootFit', { body: d.body || '', tag: d.tag || 'footfit', icon: 'icon-192.png', badge: 'badge.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.registration.scope);
  if (url.origin !== location.origin) return;
  e.waitUntil((async () => {
    const home = new URL(self.registration.scope).pathname;
    const open = (await self.clients.matchAll({ type: 'window' })).find(c => [home, home + 'index.html'].includes(new URL(c.url).pathname));
    if (open) { await open.focus(); open.postMessage({ go: url.hash }); } else await self.clients.openWindow(url.href);
  })());
});

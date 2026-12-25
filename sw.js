/* Shows the match reminders when the app is closed. It keeps no pages, so a new version is never held back. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// The server writes in English; a fan who chose Arabic (the page keeps the choice in the cache) reads it in Arabic.
async function inArabic(d) {
  const r = await caches.match('lang', { cacheName: 'ff-lang' }).catch(() => null);
  if (!r || await r.text() !== 'ar') return d;
  if (d.tag === 'test') return { ...d, title: 'تذكير FootFit شغّال', body: 'هنبعتلك قبل ما مفضلاتك تلعب.' };
  const m = /^Starts at (\S+) (AM|PM), Court (\d+)\. You follow (.+)\.$/.exec(d.body || ''), n = x => '\u2068' + x + '\u2069';
  return m ? { ...d, title: (d.title || '').split(' v ').map(n).join(' ضد '), body: `هتبدأ الساعة ${m[1]} ${m[2] === 'AM' ? 'ص' : 'م'}، ملعب ${m[3]}. إنت بتتابع ${m[4].split(' and ').map(n).join(' و')}.` } : d;
}
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(inArabic(d).then(d => self.registration.showNotification(d.title || 'FootFit', { body: d.body || '', tag: d.tag || 'footfit', icon: 'logo-192.png', badge: 'badge.png', data: { url: d.url || './' } })));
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

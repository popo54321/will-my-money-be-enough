// Will My Money Be Enough? has moved into the Money Tracking app. This replaces the old offline worker:
// it deletes the old app's offline copy, removes itself and reloads open pages, so people who installed
// the old app see the moving notice instead of a stale copy. Only this app's caches are touched,
// because Money Tracking lives on the same site.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.indexOf('wmmbe-') === 0).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({type: 'window'}))
    .then(list => list.forEach(c => c.navigate(c.url))));
});

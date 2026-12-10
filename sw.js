// Service worker: lets Next Mile open offline.
// Network first (so updates arrive), falling back to the saved copy.
const CACHE = 'next-mile-v18';
const FILES = ['./', 'index.html', 'styles.css', 'data.js', 'generator.js', 'app.js', 'newplan.js', 'celebrate.js', 'backup.js', 'account.js', 'version.js', 'manifest.webmanifest', 'icon-192.png', 'logo.svg', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // Only handle our own files and the sign-in library; never cache calls to the database.
  if (u.origin !== location.origin && !u.hostname.endsWith('jsdelivr.net')) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

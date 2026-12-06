// Service Worker: speichert alle App-Dateien für die Offline-Nutzung.
// Bei jeder Änderung an der App VERSION erhöhen, damit Geräte die neue Fassung laden.
const VERSION = 'blattbuch-2.0.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/db.js', 'js/model.js', 'js/migrate.js', 'js/i18n.js', 'js/store.js', 'js/ui.js', 'js/chart.js',
  'js/lang/de.js', 'js/lang/en.js',
  'js/views/overview.js', 'js/views/rate.js', 'js/views/reed.js', 'js/views/new-reed.js',
  'js/views/compare.js', 'js/views/backup.js', 'js/views/settings.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst aus dem Speicher, sonst aus dem Netz (nur eigene Dateien)
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).catch(() => caches.match('index.html')))
  );
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

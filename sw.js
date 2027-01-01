const CACHE_NAME = 'dimagrush-shell-v29';
const ASSETS = [
  './',
  './index.html',
  './offline.html',
  './404.html',
  './styles.css',
  './ios-glass.css',
  './i18n.js',
  './ui-state.js',
  './learning-center.js',
  './study-suite.js',
  './neosoft-ui.js',
  './dimagrush-3.js',
  './ios-glass.js',
  './data/pyq-c10.js',
  './data/pyq-c12.js',
  './data/bank-c9.js',
  './data/bank-c11.js',
  './banks.js',
  './question-engine.js',
  './firebase-sync.js',
  './admin.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

// Never intercept or cache Firebase Auth, Google OAuth, Firestore, Ad scripts, Resend, or API traffic
const AUTH_BYPASS_HOSTS = [
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'accounts.google.com',
  'apis.google.com',
  'oauth2.googleapis.com',
  'firestore.googleapis.com',
  'firebasestorage.googleapis.com',
  'www.googleapis.com',
  'gstatic.com',
  'firebaseapp.com',
  'web.app',
  'bauval.org',
  'api.resend.com'
];

function shouldBypassSW(req) {
  if (!req || req.method !== 'GET') return true;
  let url;
  try { url = new URL(req.url); } catch (_) { return true; }
  if (url.pathname.includes('/api/') || url.pathname.includes('/__/auth/')) return true;
  if (url.origin !== self.location.origin) {
    const host = url.hostname.toLowerCase();
    if (AUTH_BYPASS_HOSTS.some((h) => host === h || host.endsWith('.' + h))) return true;
    return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  // Wait for user tap on "New update available — Tap to refresh" banner via SKIP_WAITING message
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .then((clients) => {
        clients.forEach((client) => {
          try { client.postMessage({ type: 'SW_UPDATED', version: CACHE_NAME }); } catch (_) {}
        });
      })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (shouldBypassSW(req)) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate' || (req.headers.get('Accept') || '').includes('text/html')) {
          const fallback = await caches.match('./offline.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      })
  );
});

// Keep notification click routing clean (unbuilt VAPID push stub removed in Stage 5)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url && client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

const CACHE_NAME = 'dimagrush-shell-v11';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './banks.js',
  './question-engine.js',
  './firebase-sync.js',
  './community.js',
  './admin.js',
  './manifest.json',
  './icon.svg'
];

// Never intercept or cache Firebase Auth, Google OAuth, Firestore, Ad scripts, or API traffic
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
  'bauval.org'
];

function shouldBypassSW(req) {
  if (!req || req.method !== 'GET') return true;
  let url;
  try { url = new URL(req.url); } catch (_) { return true; }
  if (url.pathname.includes('/api/') || url.pathname.includes('/__/auth/')) return true;
  if (url.origin !== self.location.origin) {
    const host = url.hostname.toLowerCase();
    if (AUTH_BYPASS_HOSTS.some((h) => host === h || host.endsWith('.' + h))) return true;
    // Never cache arbitrary cross-origin auth/CDN requests
    return true;
  }
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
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
      .catch(() => caches.match(req))
  );
});

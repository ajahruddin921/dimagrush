const CACHE_NAME = 'dimagrush-shell-v22';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './i18n.js',
  './ui-state.js',
  './learning-center.js',
  './study-suite.js',
  './banks.js',
  './question-engine.js',
  './firebase-sync.js',
  './community.js',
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

// Web Push & Study Reminder Notification Handler
self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try { payload = event.data.json(); }
    catch (_) { payload = { body: event.data.text() }; }
  }
  const title = payload.title || 'DimagRush Study Reminder';
  const options = {
    body: payload.body || 'Time for a quick 5-minute quiz to keep your streak alive!',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: payload.tag || 'dimagrush-study-reminder',
    renotify: false,
    data: { url: payload.url || './' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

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

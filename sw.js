// Service worker : l'appli s'ouvre même sans réseau.
// Version de l'appli (même numéro que version.json et index.html, voir LISEZMOI).
const VERSION = 'ludo-1.11.5';
const SHELL = ['./', './index.html', './config.js', './fb.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon.svg', './icon-maskable-512.png', './emo-fr.js', './ico.js', './ico-pre.js', './f7-dos.svg', './badge-96.png'];
const CDN = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'upload.wikimedia.org', 'cdn.jsdelivr.net'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.endsWith('/version.json')) return; // toujours le réseau
  if (url.origin === self.location.origin) {
    // Fichiers de l'appli : réseau d'abord, en revalidant toujours le cache du navigateur
    // (sinon la page d'accueil « / » pouvait rester une heure dans l'ancienne version), sinon cache.
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (CDN.includes(url.hostname)) {
    // Firebase et polices : cache d'abord, mis à jour en arrière-plan.
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
  // Le reste (base Firestore, connexion) passe directement par le réseau.
});

// Notification envoyée par le relais (Firebase Cloud Messaging) : affichée si l'appli n'est pas à l'écran
// (sinon l'appli l'affiche déjà elle-même).
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (_) {}
  const d = j.data || j.notification || j;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    if (list.some(c => c.visibilityState === 'visible') && !String(d.tag || '').startsWith('test')) return;
    return self.registration.showNotification(d.title || 'Ma ludothèque', { body: d.body || '', icon: 'icon-192.png', badge: 'badge-96.png', tag: d.tag || undefined, renotify: !!d.tag, data: { hash: d.hash || '#accueil' } });
  }));
});

// Notification touchée : on ouvre (ou on remet au premier plan) l'appli au bon endroit.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.hash) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { if (hash && 'navigate' in c) c.navigate(c.url.split('#')[0] + hash).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow('./' + hash);
  }));
});

/* AWAKE Ripples service worker
   - The app shell is cached on install, so the app opens offline.
   - Paintings, narration and music are cached the first time they are used.
   Bump VERSION whenever you deploy changed files. */
const VERSION = 'awake-v53';
const SHELL = [
  './',
  'index.html',
  'css/app.css',
  'js/native.js',
  'js/ripples.js',
  'css/garden.css',
  'js/garden.js',
  'img/rip/r12.jpg',
  'img/rip/r2-t.jpg',
  'img/rip/r9-t.jpg',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'img/enso.png',
  'img/enso-lg.png',
  'img/scene.jpg',
  'img/lantern.png',
  'img/autumn/scene.jpg',
  'img/autumn/lantern.png',
  'img/autumn/thumb.jpg',
  'img/library/teahouse-lantern-blossom-bowl.jpg',
  'fonts/figtree-latin-400-normal.woff2',
  'fonts/figtree-latin-500-normal.woff2',
  'fonts/figtree-latin-600-normal.woff2',
  'fonts/figtree-latin-700-normal.woff2',
  'fonts/lora-latin-400-normal.woff2',
  'fonts/lora-latin-500-normal.woff2',
  'fonts/literata-latin-500-italic.woff2',
  'fonts/literata-latin-600-italic.woff2',
  'fonts/marcellus-latin-400-normal.woff2',
  'audio/music-pad.mp3'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (new URL(req.url).pathname.startsWith('/api/')) return; // reminder server: always live
  // Audio elements send Range requests; serve them from a full cached copy.
  const range = req.headers.get('range');
  const isPage = req.mode === 'navigate';

  if (isPage) {
    // Network first for the page, so deploys show up; fall back to cache offline.
    e.respondWith(
      fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Code and styles: network first, so a new page never runs with old scripts; cache is the offline fallback.
  const path = new URL(req.url).pathname;
  if (/\.(js|css)$/.test(path) && !path.endsWith('/sw.js')) {
    e.respondWith(
      fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(path.replace(/^\//, ''), copy)); } return r; })
        .catch(() => caches.match(path.replace(/^\//, ''), { ignoreSearch: true }).then(h => h || caches.match(req, { ignoreSearch: true })))
    );
    return;
  }

  e.respondWith((async () => {
    const url = req.url.split('#')[0];
    const cache = await caches.open(VERSION);
    let hit = await cache.match(url, { ignoreSearch: true });
    if (!hit) {
      try {
        const full = await fetch(url);
        if (full.ok && full.status === 200) { await cache.put(url, full.clone()); hit = full; }
        else return full;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    }
    if (!range) return hit;
    // Build a 206 partial response from the cached file.
    const buf = await hit.clone().arrayBuffer();
    const size = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range) || [];
    let start, end;
    if (m[1] === '' || m[1] === undefined) {          // "bytes=-N": the LAST N bytes (Safari asks for these near the end)
      const n = parseInt(m[2] || '0', 10); start = Math.max(0, size - n); end = size - 1;
    } else {
      start = parseInt(m[1], 10); end = m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
    }
    if (!(start <= end) || start >= size) {
      return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    return new Response(buf.slice(start, end + 1), {
      status: 206,
      headers: {
        'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': String(end - start + 1),
        'Accept-Ranges': 'bytes'
      }
    });
  })());
});


/* ---------- reminder notifications ---------- */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'AWAKE', {
    body: d.body || 'A Ripple is waiting for you.',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: d.tag || 'awake',
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === location.origin) {
        await w.focus();
        w.postMessage({ type: 'open', url: target });
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});

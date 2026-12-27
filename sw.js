// Permite abrir Smart Office sin internet. Con conexión siempre se usa la versión más reciente.
const CACHE = 'smart-office-v4';
const FILES = ['./', 'app.css', 'manifest.webmanifest', 'iconos/icono-192.png', 'iconos/icono-512.png',
  ...['icons', 'core', 'rich', 'charts', 'formula', 'docs-mas', 'docs', 'sheets-mas', 'sheets', 'slides-mas', 'slides', 'notes', 'agenda', 'io', 'home', 'pdf', 'file', 'install', 'pdf-fonts',
    'lib/purify', 'lib/jszip', 'lib/xlsx', 'lib/docx', 'lib/mammoth', 'lib/pptxgen', 'lib/pdfmake', 'lib/html-to-pdfmake', 'lib/pdfjs', 'lib/pdfjs-worker'].map(f => `js/${f}.js`)];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('smart-office-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin && u.href.startsWith(self.registration.scope);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || !own && !font) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (font) { const hit = await c.match(r); if (hit) return hit; }
    try {
      const res = await fetch(own && r.mode !== 'navigate' ? new Request(r, { cache: 'no-cache' }) : r);
      if (res.ok || res.type === 'opaque') e.waitUntil(c.put(key, res.clone()));
      return res;
    } catch (err) {
      const hit = await c.match(key);
      if (hit) return hit;
      throw err;
    }
  })());
});

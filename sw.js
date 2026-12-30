// Offline copy of the site. Pages come from the network first, so an update shows at once when online.
const SHELL = 'ies-shell-68ea65d0', PAGES = 'ies-pages';
const CORE = ["/offline.html", "/", "/assets/style.css?v=60da4b9e", "/assets/app.js?v=3644ecca", "/assets/assistant.js?v=250f71f2", "/assets/logo.svg", "/assets/icon-192.png", "/assets/img/hero-m.webp", "/assets/img/tax-m.webp", "/assets/img/office-m.webp", "/assets/img/meet-m.webp", "/assets/img/library-m.webp", "/assets/img/audit-m.webp", "/assets/img/formation-m.webp", "/assets/img/invest-m.webp", "/assets/fonts/cairo-arabic-400-normal.woff2", "/assets/fonts/cairo-arabic-600-normal.woff2", "/assets/fonts/cairo-arabic-700-normal.woff2", "/assets/fonts/cairo-latin-400-normal.woff2", "/assets/fonts/cairo-latin-600-normal.woff2", "/assets/fonts/cairo-latin-700-normal.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ies-') && k !== SHELL && k !== PAGES).map(k => caches.delete(k)))).then(() => clients.claim())));
const keep = async (req, res) => { if (res && res.ok && res.type === 'basic' && !res.redirected) { const c = await caches.open(PAGES); const u = new URL(req.url); if (u.search) for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname && k.url !== req.url) c.delete(k); await c.put(req, res); } };
const page = async e => {
  const net = fetch(e.request).then(r => { e.waitUntil(keep(e.request, r.clone())); return r; });
  const slow = new Promise(r => setTimeout(r, 4000));
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  try { const r = await Promise.race([net, slow.then(saved)]); return r || await net; } catch { return (await saved()) || (await caches.match('/offline.html')) || Response.error(); }
};
const file = async e => {
  const hit = await caches.match(e.request), fixed = /[?&]v=|\.woff2$/.test(e.request.url);
  const net = () => fetch(e.request).then(r => { e.waitUntil(keep(e.request, r.clone())); return r; });
  if (hit) { if (!fixed) e.waitUntil(net().catch(() => {})); return hit; }
  return net();
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || u.pathname === '/sw.js') return;
  e.respondWith(e.request.mode === 'navigate' ? page(e) : file(e));
});
// after the first visit the app asks for its main pages, so they open without a connection
self.addEventListener('message', e => { if (e.data && e.data.warm) e.waitUntil((async () => { for (const u of e.data.warm) if (!(await caches.match(u))) { try { const q = new Request(u); await keep(q, await fetch(q)); } catch {} } })()); });

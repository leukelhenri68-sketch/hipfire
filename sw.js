// Behält das Spiel auf dem Gerät: Beim zweiten Start kommt fast alles von dort, und gegen Bots läuft es auch ohne Netz.
// Jede Datei trägt ihre Prüfsumme in der Adresse. Ändert sich eine, wird nur diese neu geladen und die alte gelöscht.
const K = 'spiel', W = self.registration.scope, seite = u => u.origin + u.pathname == W || u.origin + u.pathname == W + 'index.html';
const lege = async (k, n) => { const c = await caches.open(K); await c.put(k, n); for (const q of await c.keys(k, { ignoreSearch: true })) if (q.url != new URL(k.url || k, W).href) await c.delete(q); };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil((async () => { const c = await caches.open(K); for (const a of e.data) { const u = new URL(a, W); if (!u.href.startsWith(W) || u.pathname.endsWith('/sw.js')) continue; const k = seite(u) ? W : u.href; if (!(await c.match(k))) try { const n = await fetch(u.href); if (n.status == 200) await lege(k, n); } catch {} } })()); });
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method != 'GET' || !u.href.startsWith(W) || u.pathname.endsWith('/sw.js')) return;
  const nav = r.mode == 'navigate', k = nav ? (seite(u) ? W : u.origin + u.pathname) : r, netz = q => fetch(r, q).then(n => { if (n.status == 200) e.waitUntil(lege(k, n.clone()).catch(() => {})); return n; });
  e.respondWith((async () => { const a = await (await caches.open(K)).match(k);
    if (nav) { const n = netz({ cache: 'no-cache' }); if (!a) return n; e.waitUntil(n.catch(() => {})); return Promise.race([n, new Promise(f => setTimeout(() => f(a), 4000))]).catch(() => a); } // immer zuerst die neueste Seite
    if (a && u.search) return a; if (!a) return netz(); const n = netz({ cache: 'no-cache' }); e.waitUntil(n.catch(() => {})); return a; })()); });

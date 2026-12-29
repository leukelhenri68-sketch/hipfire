// Netz. Im Artefakt der Raum der Plattform, auf jeder anderen Seite ein eigener kleiner Raum über öffentliche MQTT-Server.
// Die Geräte der Spieler verbinden sich nie direkt miteinander: Jeder spricht nur mit dem Server in der Mitte, und in keiner Meldung steht eine IP-Adresse.
// Alle Meldungen sind mit einem Schlüssel aus dem Raumnamen verschlüsselt. Einen privaten Raum kann also nur mitlesen, wer den Code kennt.
{
const X = window.MR_NET || {}, CAP = 8, SIZE = 8192, APP = 'hipfire/1/', now = () => Date.now(), isO = o => !!o && typeof o == 'object' && !Array.isArray(o), nap = t => new Promise(r => setTimeout(r, t));
// Die ersten zwei sind immer verbunden, der dritte nur, wenn von beiden keiner antwortet. So kennen möglichst wenige Server die Adresse
const URLS = X.mqtt || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'], MAIN = 2;
const parse = (s, max) => { if (typeof s != 'string' || s.length > max) return null; try { const o = JSON.parse(s); return isO(o) ? o : null; } catch { return null; } };
const put = (a, b) => { const o = { ...a }; for (const k in b) if (b[k] === null) delete o[k]; else o[k] = b[k]; return o; }; // null löscht ein Feld, wie im Raum der Plattform
const diff = (a, b) => { const o = {}; for (const k in b) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) o[k] = b[k]; for (const k in a) if (!(k in b)) o[k] = null; return o; };
// Zuhörer: gleich nach dem Anmelden einmal rufen, danach höchstens alle 120 ms
const hub = arg => { const L = new Set(); let t = 0; const run = f => { try { f(arg()); } catch (e) { console.error(e); } }; return { add(f) { L.add(f); setTimeout(() => L.has(f) && run(f), 0); return () => L.delete(f); }, fire() { t ||= setTimeout(() => { t = 0; [...L].forEach(run); }, 120); }, stop() { L.clear(); } }; };
const TE = new TextEncoder(), TD = new TextDecoder(), rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijklmnopqrstuvwxyz234567'[b & 31]).join('');
// Raumname -> Thema auf dem Server und Schlüssel. Der Server kennt nur das Thema, und das verrät den Namen nicht
const seal = async name => { const h = new Uint8Array(await crypto.subtle.digest('SHA-512', TE.encode(APP + name))), key = await crypto.subtle.importKey('raw', h.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { topic: 'hf1/' + Array.from(h.slice(40, 52), b => b.toString(16).padStart(2, '0')).join(''),
    async enc(s) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, TE.encode(s))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; },
    async dec(b) { return b.length > 28 && b.length < 2 * SIZE ? TD.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))) : null; } }; };
// ---- Ein Server: MQTT 3.1.1 über WebSocket, nur was das Spiel braucht (anmelden, abonnieren, senden ohne Quittung, Lebenszeichen) ----
const link = (url, topics, onLink) => { const L = { up: false, good: false }, none = new Uint8Array(0); let ws = null, buf = none, tries = 0, pid = 0, born = 0, seen = 0, ping = 0, probe = 0, tm = 0;
  const str = s => { const b = TE.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const pkt = (head, ...parts) => { const n = parts.reduce((s, p) => s + p.length, 0), len = []; let l = n; do { len.push(l & 127 | (l > 127 ? 128 : 0)); l >>= 7; } while (l); const o = new Uint8Array(1 + len.length + n); o[0] = head; o.set(len, 1); let i = 1 + len.length; for (const p of parts) { o.set(p, i); i += p.length; } return o; };
  const out = b => { if (ws?.readyState == 1) try { ws.send(b); } catch {} }, poke = () => { probe = ping = now(); out(pkt(0xC0)); };
  const drop = () => { const w = ws, was = L.up; if (!w) return; ws = null; w.onopen = w.onmessage = w.onclose = null; try { w.close(); } catch {} L.up = L.good = false; buf = none; if (was && now() - born > 20000) tries = 0; if (was) onLink(); tm ||= setTimeout(() => { tm = 0; L.open(); }, Math.min(30000, 1000 * 2 ** tries++) * (.7 + .6 * Math.random())); };
  const packet = (h, p) => { if (h >> 4 == 2) { if (p[1]) return drop(); L.up = true; for (const t of topics.keys()) L.sub(t); onLink(); } else if (h >> 4 == 3 && p.length > 2) { const n = p[0] << 8 | p[1]; topics.get(TD.decode(p.slice(2, 2 + n)))?.(p.slice(2 + n + (h & 6 ? 2 : 0)), L); } };
  const read = d => { seen = now(); let a = new Uint8Array(d); if (buf.length) { const j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); a = j; } buf = none; let o = 0; // Pakete können geteilt oder mehrere auf einmal kommen
    for (;;) { let i = o + 1, l = 0, m = 1, b = 128; while (b & 128 && i < a.length && i < o + 5) { b = a[i++]; l += (b & 127) * m; m *= 128; } if (l > 65536 || (b & 128 && i == o + 5)) return drop(); if (b & 128 || i + l > a.length) break; packet(a[o], a.subarray(i, i + l)); if (!ws) return; o = i + l; } buf = a.slice(o); };
  L.open = () => { if (ws || tm) return; let w; try { w = new WebSocket(url, 'mqtt'); } catch { return; } ws = w; born = seen = ping = now(); probe = 0; w.binaryType = 'arraybuffer'; w.onopen = () => out(pkt(0x10, str('MQTT'), [4, 2, 0, 60], str('mr' + rnd(18)))); w.onmessage = e => read(e.data); w.onclose = drop; };
  L.wake = () => { if (ws) return L.up && poke(); clearTimeout(tm); tm = tries = 0; L.open(); };
  L.tick = (t, slept) => { if (!ws) return; if (slept) { seen = ping = t; probe = 0; return L.up && out(pkt(0xC0)); } if (!L.up) return t - born > 12000 && drop(); if (t - ping > 20000) { ping = t; out(pkt(0xC0)); } if (t - seen > 45000 || (probe && seen < probe && t - probe > 4000)) drop(); };
  L.sub = (t, un) => { if (!L.up) return; pid = pid % 65535 + 1; out(pkt(un ? 0xA2 : 0x82, [pid >> 8, pid & 255], str(t), un ? [] : [0])); };
  L.pub = (t, b) => { if (L.up && ws.bufferedAmount < 65536) out(pkt(0x30, str(t), b)); };
  return L; };
// ---- Alle Server zusammen. War der Browser kurz weg (Karte laden, Tab verdeckt), zählt die Pause nicht als Funkstille ----
const mkBus = onLink => { const T = new Map(), L = URLS.map(u => link(u, T, onLink)), main = L.slice(0, MAIN), byes = new Map(); let ok = now(), k = now(); main.forEach(l => l.open());
  setInterval(() => { const t = now(), slept = t - k > 3000; k = t; L.forEach(l => l.tick(t, slept)); if (slept || L.some(l => l.good)) ok = t; else if (t - ok > 6000) L.forEach(l => l.open()); }, 1000);
  const wake = () => main.forEach(l => l.wake()), B = { L, byes, told: onLink, links: () => L.filter(l => l.good).length, on(t, f) { T.set(t, f); L.forEach(l => l.sub(t)); }, off(t) { T.delete(t); byes.delete(t); L.forEach(l => l.sub(t, true)); }, send(t, b, to) { L.forEach((l, i) => { if (!to || to.includes(i)) l.pub(t, b); }); } };
  addEventListener('online', wake); addEventListener('pageshow', e => { if (e.persisted) wake(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  addEventListener('pagehide', () => byes.forEach((b, t) => B.send(t, b))); // Abschied liegt fertig verschlüsselt bereit, beim Schließen ist keine Zeit mehr
  return B; };
// ---- Spielraum. Einmal pro Sekunde der ganze Stand über alle Server, dazwischen nur, was sich geändert hat, über den besten ----
const mkRoom = async (bus, S, at) => {
  const id = rnd(16), M = new Map(), lat = [], echo = [], sent = new Map(), bye = await S.enc(JSON.stringify({ i: id, b: 1 })); let me = {}, base = me, bs = 0, seq = 0, chg = 0, call = now(), last = 0, lastFull = 0, tm = 0, tf = 0, gone = false, n0 = 0, first = 0, sat = 0, ways = [], busy = 0, chain = Promise.resolve();
  // Beim Laden der Karte steht ein Browser ein paar Sekunden still: 20 s Geduld. Ob einer noch fliegt, misst das Spiel selbst
  const here = () => { const t = now(); return [...M].filter(([, q]) => q.presence && !q.bye && t - q.seen < 20000); }, alive = () => here().slice(0, CAP - 1), up = () => bus.L.flatMap((l, i) => l.up ? [i] : []);
  const list = () => [{ peer: id, sameTab: true, isMe: true, kind: 'viewer', presence: me, updatedAt: now() }, ...alive().map(([peer, q]) => ({ peer, sameTab: false, isMe: false, kind: 'viewer', presence: q.presence, updatedAt: q.updatedAt }))], H = hub(() => ({ peers: list() }));
  const check = () => { const n = alive().length; if (n != n0) { n0 = n; at(S.topic, n + 1); H.fire(); } };
  // lat = Weg zum Server und zurück, gemessen an den eigenen Meldungen; echo = wann zuletzt eine zurückkam. Gewählt wird der Server, den alle hören, davon der schnellste.
  // Hören nicht alle denselben, dann so viele wie nötig
  const pick = () => { const t = now(), ok = up().filter(i => t - echo[i] < 2500), out = []; let rest = alive().map(([, q]) => q.q); while (rest.length) { let b = -1, v = -1e9; for (const i of ok) { const R = rest.filter(q => q[i] > 0), w = R.length * 1e6 - Math.max(...R.map(q => q[i])) - lat[i] + (ways.includes(i) ? 40 : 0); if (R.length && w > v) { v = w; b = i; } } if (b < 0) return up(); out.push(b); rest = rest.filter(q => !(q[b] > 0)); } return out; };
  // Je mehr Spieler und je zäher der Server, desto seltener senden
  const gap = () => (65 + 15 * n0) * Math.min(3, Math.max(1, ...ways.map(i => (lat[i] || 0) / 350)));
  const flush = full => { if (gone) return; clearTimeout(tm); tm = 0; if (!full && !n0) return; const t = last = now(), s = ++seq, o = { i: id, s, c: chg, a: t - call }; let to = up(); sent.set(s, t); sent.delete(s - 64);
    if (full || !bs) { base = me; bs = s; lastFull = t; o.z = sat; o.q = bus.L.map((l, i) => l.up && t - echo[i] < 2500 ? Math.max(1, Math.round(lat[i])) : 0); o.p = me; } else { o.f = bs; o.p = diff(base, me); ways = to = pick(); }
    S.enc(JSON.stringify(o)).then(b => gone || bus.send(S.topic, b, to)); }, soon = () => { tf ||= setTimeout(() => { tf = 0; flush(true); }, 20 + Math.random() * 150); };
  const take = (o, k) => { const t = now(); if (o.i === id) { const s = sent.get(o.s); if (s) { lat[k] = lat[k] ? lat[k] * .8 + (t - s) * .2 : t - s; echo[k] = t; } return; } // eigene Meldung ist zurück
    if (typeof o.i != 'string' || !/^\w{8,24}$/.test(o.i)) return; let q = M.get(o.i); if (o.b) { if (q) { q.bye = t; check(); H.fire(); } return; } if (!Number.isFinite(o.s) || !isO(o.p)) return;
    if (!q) { if (M.size > 30) return; M.set(o.i, q = { s: 0, bs: 0, base: null, presence: null, c: -1, updatedAt: 0, seen: t, w: 0, n: 0, q: [], z: 0, bye: 0 }); first ||= t; soon(); } // ein Neuer: gleich zeigen, dass ich da bin
    if (t - q.w > 1000) { q.w = t; q.n = 0; } if (++q.n > 60) return; if (q.bye) { if (t - q.bye < 3000) return; q.bye = 0; }
    let p; if (o.f === undefined) { if (o.s <= q.bs) return; q.base = p = o.p; q.bs = o.s; q.q = Array.isArray(o.q) ? o.q.slice(0, 8).map(v => +v || 0) : []; q.z = o.z ? 1 : 0; } else if (o.f === q.bs && q.base) p = put(q.base, o.p); else return;
    q.seen = t; if (o.s <= q.s) return; q.s = o.s; q.presence = p; if (o.c !== q.c) { q.c = o.c; q.updatedAt = t - Math.min(6e4, Math.max(0, +o.a || 0)); } check(); H.fire(); };
  bus.on(S.topic, (raw, l) => { if (busy > 300) return; busy++; chain = chain.then(async () => { const o = gone ? null : parse(await S.dec(raw), SIZE); if (o && !gone) take(o, bus.L.indexOf(l)); }).catch(() => {}).then(() => { busy--; }); }); bus.byes.set(S.topic, bye);
  const iv = setInterval(() => { const t = now(); check(); for (const [k, q] of M) if (t - q.seen > 40000) M.delete(k); if (t - lastFull >= (n0 ? 1000 : 4000)) flush(true); }, 250);
  at(S.topic, 1); flush(true);
  return { connected: () => !gone && bus.links() > 0, peers: list, onPeers: f => H.add(f), onConnection: f => { setTimeout(() => f(!gone), 0); return () => {}; }, info: () => ({ id, lat, ways, n: n0, seq, gap: gap() }),
    met: () => first > 0 && now() - first > 400, full: () => here().filter(([k, q]) => q.z || k < id).length >= CAP, stay() { sat = 1; flush(true); },
    async presence(p) { if (gone || !isO(p)) return; me = put(me, p); chg++; call = now(); const w = gap() - (call - last); if (w <= 0) flush(); else tm ||= setTimeout(flush, w); },
    async leave() { if (gone) return; bus.send(S.topic, bye); gone = true; clearInterval(iv); clearTimeout(tm); clearTimeout(tf); M.clear(); H.stop(); bus.off(S.topic); at('', 0); } }; };
// ---- Vorraum: wer gerade da ist und wie voll welcher Spielraum ist (der steht dort nur als Thema, nicht mit seinem Namen) ----
const mkLobby = async () => {
  const S = await seal('lobby'), id = rnd(12), bye = await S.enc(JSON.stringify({ i: id, b: 1 })), E = new Map(); let me = {}, room = '', cnt = 0, seq = 0, lastPub = 0, tm = 0, n = 0, m = 0;
  const alive = () => { const t = now(); return [...E].filter(([, e]) => !e.bye && t - e.seen < 40000); }, list = () => [{ peer: id, sameTab: true, isMe: true, kind: 'viewer', presence: me, updatedAt: now() }, ...alive().map(([peer, e]) => ({ peer, sameTab: false, isMe: false, kind: 'viewer', presence: e.presence, updatedAt: e.seen }))];
  const H = hub(() => ({ peers: list() })), C = hub(() => bus.links() > 0);
  const pub = () => { clearTimeout(tm); tm = 0; lastPub = now(); const s = JSON.stringify({ i: id, s: ++seq, r: room, c: cnt, p: me }); if (s.length < 3000) S.enc(s).then(b => bus.send(S.topic, b)); }, soon = (ms, gap = 1200) => { if (tm && gap < 1200) { clearTimeout(tm); tm = 0; } tm ||= setTimeout(pub, Math.max(ms, gap - (now() - lastPub))); };
  // Ein Server zählt erst, wenn die eigene Meldung wirklich von ihm zurückkam (good); angemeldet sein (up) reicht nicht
  const bus = mkBus(() => { const k = bus.links(), u = bus.L.filter(l => l.up).length; if (!k != !n) { C.fire(); H.fire(); } if (u > m) { lastPub = 0; soon(50); } n = k; m = u; });
  bus.on(S.topic, async (raw, l) => { let o; try { o = parse(await S.dec(raw), 3000); } catch {} if (!o || typeof o.i != 'string' || !/^\w{6,24}$/.test(o.i)) return; if (o.i == id) { if (l.up && !l.good) { l.good = true; bus.told(); } return; } const e = E.get(o.i), t = now(); if (o.b) { if (e) { e.bye = t; H.fire(); } return; }
    if (!Number.isFinite(o.s) || (e && (o.s <= e.s || (e.bye && t - e.bye < 3000))) || (!e && E.size > 500)) return;
    E.set(o.i, { s: o.s, seen: t, bye: 0, room: String(o.r || '').slice(0, 40), presence: isO(o.p) ? o.p : {} }); if ((!e || e.bye) && Math.random() < 10 / E.size) soon(100 + Math.random() * 900); H.fire(); }); bus.byes.set(S.topic, bye);
  setInterval(() => { const t = now(); if (t - lastPub > Math.max(11000, E.size * 250)) pub(); for (const [k, e] of E) if (t - e.seen > 90000) E.delete(k); else if (!e.bye && !e.out && t - e.seen > 40000) { e.out = true; H.fire(); } }, 1000);
  addEventListener('pageshow', e => { if (e.persisted) soon(50); });
  const inRoom = r => alive().filter(([, e]) => e.room == r).length, at = (r, k) => { if (r != room || k != cnt) { room = r; cnt = k; soon(10, 250); } };
  return { web: true, connected: () => bus.links() > 0, peers: list, onPeers: f => H.add(f), onConnection: f => C.add(f), leave: async () => bus.send(S.topic, bye), async presence(p) { if (isO(p)) { me = put(me, p); soon(150); } }, bus,
    async join(name) { for (let k = 0; ; k++) { const R = await seal(name + '~' + k), sit = inRoom(R.topic); if (sit >= CAP && k < 9) continue; // volle Räume überspringen, zu den anderen dazusetzen
        const r = await mkRoom(bus, R, at), t = now(); while (!r.met() && now() - t < (sit ? 4000 : alive().length ? 1200 : 0)) await nap(40); // kurz schauen, wer schon drin sitzt
        if (!r.full() || k > 11) { r.stay(); return r; } await r.leave(); } } }; };
let P;
W.net = async () => { if (window.claude) { try { return await window.claude.use('room') || null; } catch { return null; } }
  if (!window.WebSocket || !window.crypto?.subtle) return null;
  try { return await (P ||= mkLobby()); } catch { return null; } };
}

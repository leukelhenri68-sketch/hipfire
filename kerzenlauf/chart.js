// Kerzenchart auf Canvas: Verschieben, Zoomen, Zeichnungen, ziehbare Orderlinien.
import { ort, zeitText, versatzZone } from './kurse.js';
import { sma, ema, bollinger, rsi, atr, macd, vwap } from './rechnen.js';

const ACHSE = 68, UNTEN = 24, FINGER = matchMedia('(pointer:coarse)').matches ? 18 : 8;
export const FIBO = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
export const WERKZEUGE = { linie: 2, strahl: 2, waagrecht: 1, kasten: 2, fibo: 2, long: 1, short: 1, text: 1, mass: 2 };
const SITZ = [['Tokio', 'Asia/Tokyo', 9, 15, 'z1'], ['London', 'Europe/London', 8, 16.5, 'z2'], ['New York', 'America/New_York', 8, 17, 'z3']];

export class Chart {
  constructor(el, host) {
    this.el = el; this.host = host; this.ctx = el.getContext('2d');
    this.bw = 9; this.off = 8; this.hand = null; this.finger = new Map(); this.kreuz = null; this.tf = 15;
    this.ro = new ResizeObserver(() => this.zeichne()); this.ro.observe(el);
    el.addEventListener('pointerdown', e => this.runter(e));
    el.addEventListener('pointermove', e => this.zieh(e));
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => this.hoch(e));
    el.addEventListener('pointerleave', () => { if (!this.akt) { this.kreuz = null; this.host.kreuz(this, null); this.bald(); } });
    el.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { this.off += (e.deltaX || e.deltaY) / this.bw; this.klemme(); } else this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), this.ort(e).x); this.bald(); }, { passive: false });
    el.addEventListener('dblclick', e => { const p = this.ort(e); if (p.x > this.w) { this.hand = null; this.bald(); } else { const d = this.treffer(p); if (d?.z?.typ === 'text') host.textBearbeiten(d.z); } });
  }
  ort(e) { const r = this.el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  bald() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.zeichne(); }); }
  klemme() { const s = this.w / this.bw; this.off = Math.min(s * .8, Math.max(-(this.n || 1) + 5, this.off)); }
  zoom(f, x = this.w) { const i = this.iX(x); this.bw = Math.min(60, Math.max(.6, this.bw * f)); this.off += i - this.iX(x); this.klemme(); }
  ende() { const w = Math.max(200, this.el.clientWidth - ACHSE); this.off = Math.max(6, Math.min(12, w / this.bw * .18)); this.hand = null; }
  neueKerzen(alt, neu) { if (this.off < 0) this.off -= neu - alt; }
  zeige(t) { const i = this.iT(t); this.off = i - (this.n - 1) + this.w / this.bw / 2; this.hand = null; this.klemme(); this.zeichne(); }

  // Koordinaten: Kerzenindex i (auch gebrochen und in der Zukunft) <-> x, Kurs <-> y, Zeit <-> i
  x(i) { return this.w - (this.n - 1 - i + this.off + .5) * this.bw; }
  iX(x) { return this.n - 1 + this.off + .5 - (this.w - x) / this.bw; }
  y(p) { return this.h * .06 + (this.max - p) / (this.max - this.min) * this.h * .88; }
  p(y) { return this.max - (y - this.h * .06) / (this.h * .88) * (this.max - this.min); }
  iT(t) {
    const a = this.host.serie.agg(this.tf).t; let lo = 0, hi = this.n - 1;
    if (t >= a[hi]) return hi + (t - a[hi]) / this.tf; if (t < a[0]) return (t - a[0]) / this.tf;
    while (lo < hi) { const m = lo + hi + 1 >> 1; if (a[m] <= t) lo = m; else hi = m - 1; }
    return lo + Math.min(1, (t - a[lo]) / this.tf) * (this.tf > 1 ? 1 : 0);
  }
  tI(i) { const a = this.host.serie.agg(this.tf).t, l = this.n - 1, k = Math.round(i); return k > l ? a[l] + (k - l) * this.tf : k < 0 ? a[0] + k * this.tf : a[k]; }
  punkt(q) {
    let p = this.p(q.y); const i = Math.round(this.iX(q.x));
    if (this.host.magnet && this.f) { const j = i - this.f.von; if (this.f.c[j] !== undefined) { let b = 12; for (const k of ['o', 'h', 'l', 'c']) { const d = Math.abs(this.y(this.f[k][j]) - q.y); if (d < b) { b = d; p = this.f[k][j]; } } } }
    return { t: this.tI(i), p: this.host.runde(p) };
  }

  // ---- Eingabe ----
  runter(e) {
    const q = this.ort(e); this.el.setPointerCapture(e.pointerId); this.finger.set(e.pointerId, q); this.host.aktiv(this);
    if (this.finger.size === 2) { const [a, b] = [...this.finger.values()]; this.akt = { art: 'kneif', d: Math.hypot(a.x - b.x, a.y - b.y) }; this.bau = null; return; }
    if (e.button) return;
    this.start = q;
    if (q.x > this.w) { this.akt = { art: 'achse', y: q.y, min: this.min, max: this.max }; return; }
    if (q.y > this.h) { this.akt = { art: 'schieb', x: q.x, y: q.y, off: this.off }; return; }
    const w = this.host.werkzeug;
    if (w) {
      const P = this.punkt(q);
      if (this.bau) { this.bau.p[1] = P; this.akt = { art: 'bau', zwei: true }; }
      else if (WERKZEUGE[w] === 1) { this.akt = { art: 'setz', w }; }
      else { this.bau = { typ: w, p: [P, { ...P }] }; this.akt = { art: 'bau' }; }
      this.bald(); return;
    }
    const l = this.linien?.filter(l => l.zieh && Math.abs(this.y(l.preis) - q.y) < FINGER).sort((a, b) => Math.abs(this.y(a.preis) - q.y) - Math.abs(this.y(b.preis) - q.y))[0];
    if (l) { this.akt = { art: 'linie', l }; return; }
    const z = this.treffer(q);
    if (z) { this.host.waehle(z.z); this.akt = { art: 'form', ...z, von: this.punkt(q), alt: JSON.stringify(z.z) }; this.bald(); return; }
    this.akt = { art: 'schieb', x: q.x, y: q.y, off: this.off, frei: true, min: this.min, max: this.max };
  }
  zieh(e) {
    const q = this.ort(e);
    if (this.finger.has(e.pointerId)) this.finger.set(e.pointerId, q);
    const a = this.akt; this.kreuz = q;
    if (!a) { if (this.bau) this.bau.p[1] = this.punkt(q); this.cursor(q); }
    else if (a.art === 'kneif' && this.finger.size === 2) { const [u, v] = [...this.finger.values()], d = Math.hypot(u.x - v.x, u.y - v.y); this.zoom(d / a.d, (u.x + v.x) / 2); a.d = d; }
    else if (a.art === 'schieb') {
      this.off = a.off - (q.x - a.x) / this.bw; this.klemme();
      if (this.hand && a.frei) { const d = (q.y - a.y) / (this.h * .88) * (a.max - a.min); this.hand = { min: a.min + d, max: a.max + d }; }
    }
    else if (a.art === 'achse') { const f = Math.exp((q.y - a.y) * .006), m = (a.min + a.max) / 2, r = (a.max - a.min) / 2 * f; this.hand = { min: m - r, max: m + r }; }
    else if (a.art === 'bau' && this.bau) this.bau.p[1] = this.punkt(q);
    else if (a.art === 'linie') { a.preis = this.host.runde(this.p(Math.max(2, Math.min(this.h - 2, q.y)))); this.host.linieZieht(a.l, a.preis); }
    else if (a.art === 'form') this.verschiebe(a, this.punkt(q));
    this.host.kreuz(this, q.x <= this.w ? this.tI(this.iX(q.x)) : null); this.bald();
  }
  hoch(e) {
    const a = this.akt, q = this.ort(e), bew = this.start && Math.hypot(q.x - this.start.x, q.y - this.start.y) > 6;
    this.finger.delete(e.pointerId);
    if (a?.art === 'kneif') { if (this.finger.size) return; this.akt = null; return; }
    this.akt = null;
    if (!a) return;
    if (e.type === 'pointercancel') { this.bau = null; this.bald(); return; }
    if (a.art === 'bau' && this.bau && (a.zwei || bew)) { this.bau.p[1] = this.punkt(q); const b = this.bau; this.bau = null; this.host.fertig(b); }
    else if (a.art === 'setz') {
      const P = this.punkt(q), r = (this.max - this.min) * .1, s = a.w === 'long' ? 1 : -1;
      this.host.fertig(a.w === 'long' || a.w === 'short' ? { typ: 'plan', seite: s, p: [P, { t: this.tI(Math.round(this.iX(q.x)) + Math.max(8, Math.round(130 / this.bw))), p: P.p }], sl: this.host.runde(P.p - s * r), tp: this.host.runde(P.p + s * 2 * r) } : { typ: a.w, p: [P] });
    }
    else if (a.art === 'linie' && a.preis !== undefined) this.host.linieFertig(a.l, a.preis);
    else if (a.art === 'form') { if (a.alt !== JSON.stringify(a.z)) this.host.geaendert(a.z, a.alt); }
    else if (a.art === 'schieb' && !bew) this.host.waehle(null);
    if (e.pointerType === 'touch') { this.kreuz = bew ? null : q; }
    this.bald();
  }
  verschiebe(a, P) {
    const z = a.z, v = JSON.parse(a.alt), R = this.host.runde;
    if (a.griff === 'sl' || a.griff === 'tp') { if ((P.p - z.p[0].p) * z.seite * (a.griff === 'tp' ? 1 : -1) > 0) z[a.griff] = P.p; return; }
    if (a.griff >= 0) { if (z.typ === 'plan') { if (a.griff === 1) z.p[1].t = Math.max(P.t, z.p[0].t + this.tf); else if (P.t < z.p[1].t) { z.p[0].t = P.t; if ((P.p - z.sl) * z.seite > 0 && (z.tp - P.p) * z.seite > 0) z.p[0].p = P.p; } } else z.p[a.griff] = P; return; }
    const di = this.iT(P.t) - this.iT(a.von.t), dp = P.p - a.von.p;
    z.p = v.p.map(p => ({ t: this.tI(this.iT(p.t) + di), p: R(p.p + dp) }));
    if (z.typ === 'plan') { z.sl = R(v.sl + dp); z.tp = R(v.tp + dp); }
  }
  griffe(z) {
    const g = z.p.map((p, i) => [this.x(this.iT(p.t)), this.y(p.p), i]);
    if (z.typ === 'plan') { const m = (g[0][0] + g[1][0]) / 2; g[1][1] = this.y(z.p[0].p); g.push([m, this.y(z.sl), 'sl'], [m, this.y(z.tp), 'tp']); }
    return g;
  }
  treffer(q) {
    const nah = (x1, y1, x2, y2, strahl) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy; let u = l ? ((q.x - x1) * dx + (q.y - y1) * dy) / l : 0; u = Math.max(0, strahl ? u : Math.min(1, u)); return Math.hypot(q.x - x1 - u * dx, q.y - y1 - u * dy) < FINGER; };
    const wahl = this.host.wahl;
    if (wahl) for (const [x, y, griff] of this.griffe(wahl)) if (Math.hypot(q.x - x, q.y - y) < FINGER + 3) return { z: wahl, griff };
    for (const z of [...this.host.formen].reverse()) {
      const g = this.griffe(z), [a, b] = g, im = (y1, y2) => q.x >= Math.min(a[0], b[0]) && q.x <= Math.max(a[0], b[0]) && q.y >= Math.min(y1, y2) && q.y <= Math.max(y1, y2);
      if ((z.typ === 'linie' || z.typ === 'strahl') && nah(a[0], a[1], b[0], b[1], z.typ === 'strahl')) return { z };
      if (z.typ === 'waagrecht' && Math.abs(q.y - a[1]) < FINGER) return { z };
      if (z.typ === 'text' && q.x > a[0] - 6 && q.x < a[0] + (z.breite || 60) + 6 && Math.abs(q.y - a[1]) < 14) return { z };
      if ((z.typ === 'kasten' || z.typ === 'fibo' || z.typ === 'mass') && im(a[1], b[1])) return { z };
      if (z.typ === 'plan' && im(this.y(z.sl), this.y(z.tp))) return { z };
    }
    return null;
  }
  cursor(q) { const l = this.linien?.some(l => l.zieh && Math.abs(this.y(l.preis) - q.y) < FINGER); this.el.style.cursor = q.x > this.w || l ? 'ns-resize' : this.host.werkzeug ? 'crosshair' : this.treffer(q) ? 'move' : 'default'; }

  // ---- Zeichnen ----
  zeichne() {
    const { el, ctx: g, host: H } = this, W = el.clientWidth, HH = el.clientHeight, S = H.serie;
    if (!S || W < 40 || HH < 40) return;
    const dpr = devicePixelRatio || 1;
    if (el.width !== Math.round(W * dpr) || el.height !== Math.round(HH * dpr)) { el.width = Math.round(W * dpr); el.height = Math.round(HH * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const F = H.farben, ind = H.ind, unter = ['rsi', 'macd', 'atr'].filter(k => ind[k]?.an);
    const uh = unter.length ? Math.min(90, (HH - UNTEN) * (unter.length > 1 ? .2 : .24)) : 0;
    this.w = W - ACHSE; this.h = HH - UNTEN - uh * unter.length;
    this.n = S.anzahl(this.tf, H.zeiger);
    const von = Math.max(0, Math.floor(this.iX(0))), bis = Math.min(this.n - 1, Math.ceil(this.iX(this.w)));
    const vor = Math.min(von, 1500), f = this.f = S.fenster(this.tf, H.zeiger, von - vor, bis), a0 = von - f.von, N = f.c.length;
    g.fillStyle = F.grund; g.fillRect(0, 0, W, HH);
    g.font = '500 12px Manrope, system-ui, sans-serif'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (this.hand) Object.assign(this, this.hand);
    else {
      let lo = Infinity, hi = -Infinity;
      for (let j = a0; j < N; j++) { lo = Math.min(lo, f.l[j]); hi = Math.max(hi, f.h[j]); }
      if (!(hi > lo)) { const c = f.c[N - 1] || S.c[H.zeiger]; lo = c - S.spec.pip * 5; hi = c + S.spec.pip * 5; }
      // Orderlinien in der Nähe gehören ins Bild
      const r = hi - lo; if (this.off >= 0) for (const l of H.linien()) if (l.preis > lo - r * .7 && l.preis < hi + r * .7) { lo = Math.min(lo, l.preis); hi = Math.max(hi, l.preis); }
      if (this.akt?.art !== 'linie') { this.min = lo; this.max = hi; }
    }
    const X = j => this.x(f.von + j), Y = p => this.y(p), zone = H.zone;
    g.save(); g.beginPath(); g.rect(0, 0, this.w, HH - UNTEN); g.clip();

    if (ind.sitz?.an && this.tf <= 60) this.sitzungen(f, a0, N, X);
    // Raster
    const { ticks, anz } = preisTicks(this.min, this.max, this.h * .88 / 46, S.spec.anz), zt = this.zeitTicks(f, a0, N, zone);
    g.strokeStyle = F.raster; g.lineWidth = 1; g.beginPath();
    for (const p of ticks) { const y = Math.round(Y(p)) + .5; g.moveTo(0, y); g.lineTo(this.w, y); }
    for (const z of zt) { const x = Math.round(z.x) + .5; g.moveTo(x, 0); g.lineTo(x, HH - UNTEN); }
    g.stroke();
    // Volumen
    if (ind.vol?.an) { let m = 0; for (let j = a0; j < N; j++) m = Math.max(m, f.v[j]); const b = Math.max(1, this.bw * .7); g.globalAlpha = .28; for (let j = a0; j < N; j++) { const v = m ? f.v[j] / m * this.h * .16 : 0; g.fillStyle = f.c[j] >= f.o[j] ? F.auf : F.ab; g.fillRect(X(j) - b / 2, this.h - v, b, v); } g.globalAlpha = 1; }

    const kurve = (a, farbe, yy = Y, dick = 1.5) => { g.strokeStyle = farbe; g.lineWidth = dick; g.beginPath(); let an = false; for (let j = Math.max(0, a0 - 1); j < N; j++) { if (!Number.isFinite(a[j])) { an = false; continue; } an ? g.lineTo(X(j), yy(a[j])) : g.moveTo(X(j), yy(a[j])); an = true; } g.stroke(); };
    const werte = [], zeig = (n, a, farbe) => werte.push({ n, a, farbe });
    const ueber = () => {
      if (ind.boll?.an) { const b = bollinger(f.c, ind.boll.n, 2); for (const k of ['ob', 'un']) kurve(b[k], F.i4, Y, 1); kurve(b.m, F.i4, Y, 1); zeig(`Bollinger ${ind.boll.n}`, b.m, F.i4); }
      if (ind.ema1?.an) { const e = ema(f.c, ind.ema1.n); kurve(e, F.i1); zeig(`EMA ${ind.ema1.n}`, e, F.i1); }
      if (ind.ema2?.an) { const e = ema(f.c, ind.ema2.n); kurve(e, F.i2); zeig(`EMA ${ind.ema2.n}`, e, F.i2); }
      if (ind.sma?.an) { const e = sma(f.c, ind.sma.n); kurve(e, F.i3); zeig(`SMA ${ind.sma.n}`, e, F.i3); }
      if (ind.vwap?.an && this.tf < 1440) { const e = vwap(f); kurve(e, F.i5); zeig('VWAP', e, F.i5); }
    };
    g.save(); g.beginPath(); g.rect(0, 0, this.w, this.h); g.clip();
    ueber(); this.kerzen(f, a0, N, X, Y, kurve); this.trades(Y);
    for (const z of H.formen) this.form(z, z === H.wahl);
    if (this.bau) this.form(this.bau, true);
    g.restore();

    // Unterfenster
    unter.forEach((k, u) => {
      const o = this.h + uh * u, hh = uh; g.fillStyle = F.linie; g.fillRect(0, o, this.w, 1);
      let lo, hi, marken = [], reihen;
      if (k === 'rsi') { reihen = [[rsi(f.c, ind.rsi.n), F.i1]]; lo = 0; hi = 100; marken = [30, 70]; }
      else if (k === 'atr') { reihen = [[atr(f.h, f.l, f.c, ind.atr.n), F.i3]]; }
      else { const m = macd(f.c); reihen = [[m.m, F.i1], [m.sig, F.i2]]; reihen.hist = m.hist; marken = [0]; }
      if (lo === undefined) { lo = Infinity; hi = -Infinity; for (const [a] of reihen) for (let j = a0; j < N; j++) if (Number.isFinite(a[j])) { lo = Math.min(lo, a[j]); hi = Math.max(hi, a[j]); } if (reihen.hist) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); } if (!(hi > lo)) { hi = lo + 1; } }
      const yy = v => o + 8 + (hi - v) / (hi - lo) * (hh - 16);
      g.strokeStyle = F.raster; g.beginPath(); for (const m of marken) { g.moveTo(0, yy(m)); g.lineTo(this.w, yy(m)); } g.stroke();
      if (reihen.hist) for (let j = a0; j < N; j++) { const v = reihen.hist[j]; if (!Number.isFinite(v)) continue; g.globalAlpha = .4; g.fillStyle = v >= 0 ? F.auf : F.ab; const y = yy(Math.max(v, 0)); g.fillRect(X(j) - this.bw * .35, y, Math.max(1, this.bw * .7), Math.max(1, Math.abs(yy(v) - yy(0)))); g.globalAlpha = 1; }
      for (const [a, c] of reihen) kurve(a, c, yy);
      const j = this.hover(f, N), w = reihen[0][0][j], na = k === 'rsi' ? `RSI ${ind.rsi.n}` : k === 'atr' ? `ATR ${ind.atr.n}` : 'MACD 12 26 9';
      g.textAlign = 'left'; g.fillStyle = F.leise; g.fillText(na + '  ' + (Number.isFinite(w) ? H.zahl(w, k === 'rsi' ? 1 : S.spec.anz) : ''), 10, o + 13);
    });
    g.restore();

    // Achsen
    g.fillStyle = F.linie; g.fillRect(this.w, 0, 1, HH - UNTEN); g.fillRect(0, HH - UNTEN, W, 1);
    g.fillStyle = F.leise; g.textAlign = 'left';
    for (const p of ticks) { const y = Y(p); if (y > 8 && y < this.h - 6) g.fillText(H.zahl(p, anz), this.w + 7, y); }
    g.textAlign = 'center'; for (const z of zt) if (z.x > 22 && z.x < this.w - 22) { g.fillStyle = z.fett ? F.tinte : F.leise; g.fillText(z.text, z.x, HH - UNTEN / 2 + 1); }

    // Orderlinien
    this.linien = H.linien();
    const ol = this.linien.map(l => this.akt?.art === 'linie' && this.akt.l.id === l.id && this.akt.l.feld === l.feld && this.akt.preis !== undefined ? { ...l, preis: this.akt.preis } : l).map(l => ({ l, y: Y(l.preis) })).filter(q => q.y >= 0 && q.y <= this.h).sort((a, b) => a.y - b.y);
    // Erst alle Linien, dann die Schilder; enge Schilder rücken auseinander.
    ol.forEach((q, i) => { q.s = i ? Math.max(q.y, ol[i - 1].s + 21) : q.y; }); for (let i = ol.length - 1, m = this.h - 11; i >= 0; i--, m -= 21) ol[i].s = Math.min(ol[i].s, m);
    for (const q of ol) this.orderlinie(q.l, q.y); for (const q of ol) this.orderschild(q.l, q.s, W);
    // Aktueller Kurs
    const c = S.c[H.zeiger], yc = Y(c);
    if (yc > 0 && yc < this.h) { g.strokeStyle = F.tinte; g.globalAlpha = .5; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(0, Math.round(yc) + .5); g.lineTo(this.w, Math.round(yc) + .5); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; this.schild(W, yc, H.zahl(c), F.gelb, F.aufGelb); }

    // Kopfzeile
    const j = this.hover(f, N);
    if (N) {
      const ch = (f.c[j] / f.o[j] - 1) * 100; let x = 10; g.textAlign = 'left'; g.strokeStyle = F.grund; g.lineWidth = 5;
      const schreib = (t, farbe) => { g.strokeText(t, x, 14); g.fillStyle = farbe; g.fillText(t, x, 14); x += g.measureText(t).width + 9; };
      schreib(H.tfName(this.tf), F.tinte);
      if (this.w > 470) for (const [n, k] of [['O', 'o'], ['H', 'h'], ['L', 'l'], ['C', 'c']]) schreib(`${n} ${H.zahl(f[k][j])}`, F.leise);
      else schreib(H.zahl(f.c[j]), F.leise);
      schreib((ch >= 0 ? '+' : '−') + H.zahl(Math.abs(ch), 2) + ' %', ch >= 0 ? F.auf : F.ab);
      let yy = 32; for (const q of werte) if (Number.isFinite(q.a[j])) { g.fillStyle = q.farbe; g.fillRect(10, yy - 1, 10, 3); g.fillStyle = F.leise; g.strokeText(`${q.n}  ${H.zahl(q.a[j])}`, 26, yy); g.fillText(`${q.n}  ${H.zahl(q.a[j])}`, 26, yy); yy += 17; }
    }
    // Fadenkreuz
    const q = this.kreuz, fremd = !q && H.kreuzZeit && H.kreuzChart !== this ? this.x(Math.floor(this.iT(H.kreuzZeit) + 1e-6)) : null;
    if ((q && q.x < this.w && q.y < HH - UNTEN) || fremd !== null) {
      const xi = q ? Math.round(this.iX(q.x)) : 0, x = Math.round(q ? this.x(xi) : fremd) + .5;
      g.strokeStyle = F.leise; g.lineWidth = 1; g.setLineDash([4, 4]); g.beginPath(); if (x < this.w) { g.moveTo(x, 0); g.lineTo(x, HH - UNTEN); } if (q) { g.moveTo(0, Math.round(q.y) + .5); g.lineTo(this.w, Math.round(q.y) + .5); } g.stroke(); g.setLineDash([]);
      if (q) { if (q.y < this.h) this.schild(W, q.y, H.zahl(this.p(q.y)), F.tinte, F.grund);
        const t = this.tI(xi), s = this.tf >= 1440 ? zeitText(t, 'UTC', 'voll').slice(0, -7) : zeitText(t, zone, 'kurz'), b = g.measureText(s).width + 14, xx = Math.max(0, Math.min(this.w - b, x - b / 2)); g.fillStyle = F.tinte; g.fillRect(xx, HH - UNTEN + 2, b, 20); g.fillStyle = F.grund; g.textAlign = 'left'; g.fillText(s, xx + 7, HH - UNTEN / 2 + 1); }
    }
  }
  hover(f, N) { let j = N - 1; if (this.kreuz && this.kreuz.x < this.w) j = Math.max(0, Math.min(N - 1, Math.round(this.iX(this.kreuz.x)) - f.von)); return j; }
  schild(W, y, t, grund, schrift) { const g = this.ctx; g.fillStyle = grund; g.fillRect(this.w + 1, y - 10, W - this.w - 1, 20); g.fillStyle = schrift; g.textAlign = 'left'; g.fillText(t, this.w + 7, y + .5); }
  kerzen(f, a0, N, X, Y, kurve) {
    const g = this.ctx, F = this.host.farben, art = this.host.kerzenArt;
    if (art === 'linie') { kurve(f.c, F.tinte, Y, 1.8); return; }
    const b = Math.max(1, Math.min(this.bw - 1, this.bw * .72)), br = Math.max(1, Math.round(b));
    for (const auf of [true, false]) {
      g.fillStyle = auf ? F.auf : F.ab; g.beginPath();
      for (let j = a0; j < N; j++) {
        if (f.c[j] >= f.o[j] !== auf) continue;
        const x = Math.round(X(j)), yh = Y(f.h[j]), yl = Y(f.l[j]), yo = Y(f.o[j]), yc = Y(f.c[j]);
        g.rect(x, yh, 1, Math.max(1, yl - yh));
        if (this.bw < 2) continue;
        if (art === 'balken') { const k = Math.max(2, br / 2); g.rect(x - k, yo - .5, k, 1.5); g.rect(x + 1, yc - .5, k, 1.5); }
        else g.rect(x - Math.floor(br / 2), Math.min(yo, yc), br | 1, Math.max(1, Math.abs(yo - yc)));
      }
      g.fill();
    }
  }
  sitzungen(f, a0, N, X) {
    const g = this.ctx, F = this.host.farben;
    SITZ.forEach(([name, zone, v, b, farbe], k) => {
      let s = null;
      const male = e => { const x1 = X(s) - this.bw / 2, x2 = X(e) + this.bw / 2, y = this.h - 7 - k * 5; g.fillStyle = F[farbe]; g.globalAlpha = .07; g.fillRect(x1, 0, x2 - x1, this.h); g.globalAlpha = 1; g.fillRect(x1, y, x2 - x1, 3); g.textAlign = 'left'; if (x2 - Math.max(x1, 0) > 60) { g.fillStyle = F.leise; g.fillText(name, Math.max(x1, 0) + 5, this.h - 32 - k * 15); } s = null; };
      for (let j = a0; j < N; j++) { const d = ((f.t[j] + versatzZone(f.t[j], zone)) % 1440) / 60, an = d >= v && d < b; if (an && s === null) s = j; if (!an && s !== null) male(j - 1); }
      if (s !== null) male(N - 1);
    });
  }
  trades(Y) {
    const g = this.ctx, F = this.host.farben, { zu, pos } = this.host.trades();
    const pfeil = (x, y, s, c) => { g.fillStyle = c; g.strokeStyle = F.grund; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + s * 10); g.lineTo(x + 6, y + s * 10); g.closePath(); g.stroke(); g.fill(); };
    for (const t of zu) {
      const x1 = this.x(Math.floor(this.iT(t.t) + 1e-6)), x2 = this.x(Math.floor(this.iT(t.tz) + 1e-6)); if (x2 < -20 || x1 > this.w + 20) continue;
      const c = t.netto >= 0 ? F.auf : F.ab; g.strokeStyle = c; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x1, Y(t.ein)); g.lineTo(x2, Y(t.aus)); g.stroke(); g.setLineDash([]);
      pfeil(x1, Y(t.ein), t.seite, F.tinte); g.fillStyle = c; g.strokeStyle = F.grund; g.lineWidth = 2; g.beginPath(); g.arc(x2, Y(t.aus), 4.5, 0, 7); g.stroke(); g.fill();
    }
    for (const p of pos) pfeil(this.x(Math.floor(this.iT(p.t) + 1e-6)), Y(p.ein), p.seite, F.tinte);
  }
  orderlinie(l, y) {
    const g = this.ctx, F = this.host.farben, c = F[l.farbe]; g.strokeStyle = c; g.lineWidth = l.plan ? 1 : 1.5; g.setLineDash(l.plan ? [6, 4] : []); g.beginPath(); g.moveTo(0, Math.round(y) + .5); g.lineTo(this.w, Math.round(y) + .5); g.stroke(); g.setLineDash([]);
  }
  orderschild(l, y, W) {
    const g = this.ctx, F = this.host.farben, c = F[l.farbe]; g.lineWidth = 1;
    const t = this.w < 420 && l.kurz ? l.kurz : l.text, b = g.measureText(t).width + 16, x = this.w - b - 8;
    g.fillStyle = l.plan ? F.grund : c; g.strokeStyle = c; g.beginPath(); g.roundRect(x, y - 10, b, 20, 4); g.fill(); g.stroke(); g.fillStyle = l.plan ? F.tinte : F.grund; g.textAlign = 'left'; g.fillText(t, x + 8, y + .5);
    this.schild(W, y, this.host.zahl(l.preis), c, F.grund);
  }
  form(z, an) {
    const g = this.ctx, F = this.host.farben, H = this.host, G = this.griffe(z), [a, b] = G, c = F[z.farbe || 'f1'];
    const strich = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const zettel = (t, x, y, grund = F.tinte, sch = F.grund) => { const br = g.measureText(t).width + 14; x = Math.max(2, Math.min(this.w - br - 2, x - br / 2)); g.fillStyle = grund; g.beginPath(); g.roundRect(x, y - 10, br, 20, 4); g.fill(); g.fillStyle = sch; g.textAlign = 'left'; g.fillText(t, x + 7, y + .5); };
    g.strokeStyle = c; g.lineWidth = an ? 2.2 : 1.6;
    if (z.typ === 'linie') strich(a[0], a[1], b[0], b[1]);
    if (z.typ === 'strahl') { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = 5000 / d; strich(a[0], a[1], a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); }
    if (z.typ === 'waagrecht') { strich(0, a[1], this.w, a[1]); g.fillStyle = F.leise; g.textAlign = 'left'; g.fillText(H.zahl(z.p[0].p), 10, a[1] - 9); }
    if (z.typ === 'text') { g.font = '600 14px Manrope, system-ui, sans-serif'; z.breite = g.measureText(z.text || '').width; g.fillStyle = c; g.textAlign = 'left'; g.fillText(z.text || '', a[0], a[1]); g.font = '500 12px Manrope, system-ui, sans-serif'; }
    if (z.typ === 'kasten' || z.typ === 'mass') { const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]); g.fillStyle = z.typ === 'mass' ? (z.p[1].p >= z.p[0].p ? F.auf : F.ab) : c; g.globalAlpha = .14; g.fillRect(x, y, w, h); g.globalAlpha = 1; if (z.typ === 'kasten') g.strokeRect(x, y, w, h); }
    if (z.typ === 'mass') { const d = z.p[1].p - z.p[0].p, s = d >= 0 ? '+' : '−', k = Math.round(this.iT(z.p[1].t) - this.iT(z.p[0].t)); zettel(`${s}${H.zahl(Math.abs(d) / H.serie.spec.pip, 1)} Pips, ${s}${H.zahl(Math.abs(d / z.p[0].p * 100), 2)} %, ${Math.abs(k)} Kerzen`, (a[0] + b[0]) / 2, b[1] + (d >= 0 ? -14 : 14)); }
    if (z.typ === 'fibo') { const x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0], x1 + 60), d = z.p[0].p - z.p[1].p; g.globalAlpha = .08; g.fillStyle = c; g.fillRect(x1, this.y(z.p[1].p + d * .618), x2 - x1, this.y(z.p[1].p + d * .5) - this.y(z.p[1].p + d * .618)); g.globalAlpha = 1; g.lineWidth = an ? 1.6 : 1; for (const n of FIBO) { const p = z.p[1].p + d * n, y = this.y(p); strich(x1, y, x2, y); g.fillStyle = F.tinte; g.textAlign = 'left'; g.fillText(`${String(n).replace('.', ',')}  ${H.zahl(p)}`, x1 + 4, y - 8); } }
    if (z.typ === 'plan') {
      const x = a[0], w = b[0] - x, e = this.y(z.p[0].p), s = this.y(z.sl), t = this.y(z.tp); g.globalAlpha = .17; g.fillStyle = F.auf; g.fillRect(x, Math.min(e, t), w, Math.abs(e - t)); g.fillStyle = F.ab; g.fillRect(x, Math.min(e, s), w, Math.abs(e - s)); g.globalAlpha = 1; g.strokeStyle = F.tinte; g.lineWidth = 1.5; strich(x, e, x + w, e);
      if (w > 100 || an) { const pip = H.serie.spec.pip, r = Math.abs(z.tp - z.p[0].p), v = Math.abs(z.p[0].p - z.sl); zettel(`Ziel ${H.zahl(r / pip, 1)} Pips`, x + w / 2, t + (z.seite > 0 ? -13 : 13), F.auf); zettel(`Stop ${H.zahl(v / pip, 1)} Pips`, x + w / 2, s + (z.seite > 0 ? 13 : -13), F.ab); zettel(`${z.seite > 0 ? 'Long' : 'Short'} 1 : ${H.zahl(r / v, 2)}`, x + w / 2, e); }
    }
    if (an) for (const [x, y] of G) { g.fillStyle = F.grund; g.strokeStyle = F.tinte; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); }
  }
  zeitTicks(f, a0, N, zone) {
    const tf = this.tf, stufen = [5, 15, 30, 60, 120, 240, 480, 1440, 2880, 7200, 'm', 'q', 'j'];
    const mind = 74, wert = s => s === 'm' ? 43200 : s === 'q' ? 129600 : s === 'j' ? 525600 : s, s = stufen.find(s => wert(s) >= tf && wert(s) / tf * this.bw >= mind) || 'j';
    const Z = tf >= 1440 ? 'UTC' : zone, key = t => { const l = ort(t, Z); if (typeof s === 'number') return Math.floor(l / s); const d = new Date(l * 6e4), m = d.getUTCFullYear() * 12 + d.getUTCMonth(); return s === 'm' ? m : s === 'q' ? Math.floor(m / 3) : Math.floor(m / 12); };
    const aus = []; let alt = a0 > 0 ? key(f.t[a0 - 1]) : null, tag = null, xl = -1e9;
    for (let j = a0; j < N; j++) {
      const k = key(f.t[j]); if (k === alt) continue; const erst = alt === null; alt = k; if (erst) continue;
      const x = this.x(f.von + j), l = ort(f.t[j], Z), d = Math.floor(l / 1440), neu = d !== tag; if (x - xl < mind * .7) continue;
      tag = d; xl = x; const mitUhr = typeof s === 'number' && s < 1440;
      aus.push({ x, fett: mitUhr && l % 1440 < s && neu, text: !mitUhr ? zeitText(f.t[j], Z, typeof s === 'number' ? 'tag' : 'monat') : l % 1440 < Math.min(s, 60) ? zeitText(f.t[j], Z, 'tag') : zeitText(f.t[j], Z, 'uhr') });
    }
    return aus;
  }
}
export function preisTicks(min, max, ziel, anz) {
  const r = (max - min) / Math.max(2, ziel), z = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(x => x * z).find(x => x >= r), ticks = [], rand = (max - min) * .07;
  for (let p = Math.ceil((min - rand) / s) * s; p <= max + rand; p += s) ticks.push(p);
  return { ticks, anz: Math.min(anz, Math.max(0, Math.ceil(-Math.log10(s) + (String(s / z).includes('.') ? 1 : 0) - 1e-9))) };
}

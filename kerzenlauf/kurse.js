// Kursdaten: laden, CSV lesen, zu Zeiteinheiten zusammenfassen. Zeiten sind Minuten seit 1970 (UTC).

export const MAERKTE = {
  EURUSDT: { name: 'EUR/USD', quelle: 'EURUSDT, Binance Spot', pip: 0.0001, kontrakt: 100000, anz: 5, spread: 0.8, umrechnung: 'quote' },
  PAXGUSDT: { name: 'Gold', quelle: 'PAXGUSDT, Binance Spot', pip: 0.1, kontrakt: 100, anz: 2, spread: 3, umrechnung: 'quote' },
  BTCUSDT: { name: 'Bitcoin', quelle: 'BTCUSDT, Binance Spot', pip: 1, kontrakt: 1, anz: 1, spread: 10, umrechnung: 'quote' },
  ETHUSDT: { name: 'Ethereum', quelle: 'ETHUSDT, Binance Spot', pip: 0.1, kontrakt: 1, anz: 2, spread: 5, umrechnung: 'quote' },
};

export const ZEITEN = [[1, '1m'], [3, '3m'], [5, '5m'], [15, '15m'], [30, '30m'], [60, '1h'], [240, '4h'], [1440, '1T'], [10080, '1W']];
export const tfName = tf => (ZEITEN.find(z => z[0] === tf) || [0, tf + 'm'])[1];

// 1970-01-01 war ein Donnerstag, Wochen beginnen hier am Montag.
export const eimer = (t, tf) => tf === 10080 ? Math.floor((t + 4320) / 10080) : Math.floor(t / tf);

export class Serie {
  constructor({ t, o, h, l, c, v }, spec) {
    Object.assign(this, { t, o, h, l, c, v, spec, n: t.length, zwischen: new Map() });
    // Basis = häufigster Abstand am Anfang der Reihe
    const z = {};
    for (let i = 1; i < Math.min(this.n, 2000); i++) { const d = t[i] - t[i - 1]; z[d] = (z[d] || 0) + 1; }
    this.basis = +(Object.entries(z).sort((a, b) => b[1] - a[1])[0]?.[0] || 1);
  }
  // Index der letzten Kerze mit Zeit <= t (oder -1)
  index(t) { return suche(this.t, t); }
  // Vollständige Zusammenfassung; Anzeige nur über fenster(), das nichts nach dem Zeiger verrät.
  agg(tf) {
    let a = this.zwischen.get(tf);
    if (a) return a;
    const s = [], o = [], h = [], l = [], c = [], v = [], zt = [];
    let e = null, k = -1;
    for (let i = 0; i < this.n; i++) {
      const b = eimer(this.t[i], tf);
      if (b !== e) { e = b; k++; s.push(i); o.push(this.o[i]); h.push(this.h[i]); l.push(this.l[i]); v.push(0); zt.push(tf === 10080 ? b * 10080 - 4320 : b * tf); }
      if (this.h[i] > h[k]) h[k] = this.h[i];
      if (this.l[i] < l[k]) l[k] = this.l[i];
      c[k] = this.c[i]; v[k] += this.v[i];
    }
    a = { s, o, h, l, c, v, t: zt };
    this.zwischen.set(tf, a);
    return a;
  }
  // Kerzen [von, bis] bis einschließlich Zeiger; die letzte ist nur so weit gebildet wie die Zeit im Replay.
  anzahl(tf, zeiger) { return suche(this.agg(tf).s, zeiger) + 1; }
  fenster(tf, zeiger, von, bis) {
    const a = this.agg(tf), n = this.anzahl(tf, zeiger);
    von = Math.max(0, von); bis = Math.min(n - 1, bis);
    const f = { von, n };
    for (const k of ['t', 'o', 'h', 'l', 'c', 'v']) f[k] = a[k].slice(von, bis + 1);
    if (bis === n - 1 && bis >= von) {
      const j = bis - von, s = a.s[bis];
      let h = -Infinity, l = Infinity, v = 0;
      for (let i = s; i <= zeiger; i++) { if (this.h[i] > h) h = this.h[i]; if (this.l[i] < l) l = this.l[i]; v += this.v[i]; }
      f.h[j] = h; f.l[j] = l; f.v[j] = v; f.c[j] = this.c[zeiger];
    }
    return f;
  }
  // Index der letzten Basiskerze des Abschnitts, der nach dem Zeiger als nächster endet
  schrittZiel(zeiger, tf) {
    if (zeiger + 1 >= this.n) return this.n - 1;
    const e = eimer(this.t[zeiger + 1], tf);
    let i = zeiger + 1;
    while (i + 1 < this.n && eimer(this.t[i + 1], tf) === e) i++;
    return i;
  }
}

export function suche(a, x) {
  let lo = 0, hi = a.length - 1, r = -1;
  while (lo <= hi) { const m = lo + hi >> 1; if (a[m] <= x) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
}

export function entpacke(buf, info, spec) {
  const n = info.n, f = 10 ** info.dez;
  const t = new Int32Array(n), o = new Float64Array(n), h = new Float64Array(n), l = new Float64Array(n), c = new Float64Array(n), v = new Float32Array(n);
  let p = 0, pc = 0, zeit = info.start, g = 0;
  const vi = () => { let r = 0, s = 0, b; do { b = buf[p++]; r |= (b & 127) << s; s += 7; } while (b > 127); return r >>> 0; };
  const zz = () => { const x = vi(); return x & 1 ? -((x + 1) / 2) : x / 2; };
  for (let i = 0; i < n; i++) {
    if (g < info.luecken.length && info.luecken[g][0] === i) zeit = info.luecken[g++][1];
    const op = pc + zz(), cl = op + zz(), hi = Math.max(op, cl) + vi(), lo = Math.min(op, cl) - vi();
    t[i] = zeit++; o[i] = op / f; h[i] = hi / f; l[i] = lo / f; c[i] = cl / f; v[i] = 2 ** (buf[p++] / 8) - 1;
    pc = cl;
  }
  return new Serie({ t, o, h, l, c, v }, spec);
}

let verzeichnis;
export async function ladeVerzeichnis() {
  if (!verzeichnis) { const r = await fetch('daten/verzeichnis.json'); if (!r.ok) throw new Error('Kursverzeichnis fehlt (' + r.status + ')'); verzeichnis = await r.json(); }
  return verzeichnis;
}
export async function ladeMarkt(sym, fortschritt = () => {}) {
  const info = (await ladeVerzeichnis())[sym];
  if (!info) throw new Error('Unbekannter Markt: ' + sym);
  const r = await fetch(`daten/${sym}.bin?v=${info.bytes}`);
  if (!r.ok) throw new Error('Kursdatei nicht ladbar (' + r.status + ')');
  const buf = new Uint8Array(info.bytes);
  let p = 0;
  for (const leser = r.body.getReader(); ;) {
    const { done, value } = await leser.read();
    if (done) break;
    if (p + value.length > buf.length) throw new Error('Kursdatei passt nicht zum Verzeichnis');
    buf.set(value, p); p += value.length; fortschritt(p / info.bytes);
  }
  if (p !== info.bytes) throw new Error('Kursdatei unvollständig geladen');
  return entpacke(buf, info, MAERKTE[sym]);
}

// ---- CSV: MetaTrader 4/5, HistData, Dukascopy, TradingView, Binance ----
function zeitAus(a, b) {
  let m;
  if (/^\d{9,16}$/.test(a)) { const x = +a; return Math.floor(x / (x > 1e14 ? 6e7 : x > 1e11 ? 6e4 : 60)); }
  const s = b === undefined ? a : a + ' ' + b;
  if ((m = s.match(/^(\d{4})[.\-/]?(\d\d)[.\-/]?(\d\d)(?:[T ]+(\d\d):?(\d\d)(?::?\d\d(?:\.\d+)?)?)?\s*(.*)$/))) return Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) / 6e4 - versatz(m[6]);
  if ((m = s.match(/^(\d\d)\.(\d\d)\.(\d{4})(?:[T ]+(\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?)?\s*(.*)$/))) return Date.UTC(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) / 6e4 - versatz(m[6]);
  return NaN;
}
const versatz = s => { const m = s && s.match(/([+-])(\d\d):?(\d\d)/); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };

export function leseCsv(text, versatzMin = 0) {
  const zeilen = text.replace(/^\uFEFF/, '').split(/\r?\n/), aus = [];
  const kopf = zeilen.find(z => z.trim()) || '';
  const tr = ['\t', ';', ','].sort((a, b) => kopf.split(b).length - kopf.split(a).length)[0];
  let schlecht = 0;
  for (const z of zeilen) {
    if (!z.trim()) continue;
    const f = z.split(tr).map(x => x.trim().replace(/^"|"$/g, ''));
    const getrennt = /^\d\d:?\d\d(:?\d\d(\.\d+)?)?$/.test(f[1] || '') && !/^\d{9,}$/.test(f[0]);
    const t = getrennt ? zeitAus(f[0], f[1]) : zeitAus(f[0]);
    const k = getrennt ? 2 : 1, x = f.slice(k, k + 5).map(y => tr === ',' ? +y : +y.replace(',', '.'));
    const [o, h, l, c] = x;
    if (!Number.isFinite(t) || f.length < k + 4 || ![o, h, l, c].every(y => Number.isFinite(y) && y > 0) || h < Math.max(o, c) || l > Math.min(o, c)) { schlecht++; continue; }
    aus.push([t - versatzMin, o, h, l, c, Number.isFinite(x[4]) ? x[4] : 0]);
  }
  aus.sort((a, b) => a[0] - b[0]);
  const r = aus.filter((a, i) => !i || a[0] !== aus[i - 1][0]);
  if (r.length < 50) throw new Error(`Nur ${r.length} lesbare Kerzen gefunden. Erwartet wird: Zeit, Open, High, Low, Close, Volumen.`);
  const sp = i => Float64Array.from(r, a => a[i]);
  return { daten: { t: Int32Array.from(r, a => a[0]), o: sp(1), h: sp(2), l: sp(3), c: sp(4), v: Float32Array.from(r, a => a[5]) }, schlecht: Math.max(0, schlecht - 1) };
}
export function rateSpec(name, kurs) {
  const s = name.toUpperCase().replace(/[^A-Z]/g, '');
  if (/XAU|GOLD/.test(s)) return { pip: 0.1, kontrakt: 100, anz: 2, spread: 3, umrechnung: 'quote' };
  if (/USDJPY/.test(s)) return { pip: 0.01, kontrakt: 100000, anz: 3, spread: 1, umrechnung: 'basis' };
  if (/USD(CHF|CAD)/.test(s)) return { pip: 0.0001, kontrakt: 100000, anz: 5, spread: 1.2, umrechnung: 'basis' };
  if (kurs < 10) return { pip: 0.0001, kontrakt: 100000, anz: 5, spread: 1, umrechnung: 'quote' };
  return { pip: kurs > 1000 ? 1 : 0.1, kontrakt: 1, anz: 2, spread: 1, umrechnung: 'quote' };
}

// ---- Zeitzonen ----
export const ZONEN = [['UTC', 'UTC'], ['Europe/Berlin', 'Berlin/Wien'], ['Europe/London', 'London'], ['America/New_York', 'New York'], ['Asia/Tokyo', 'Tokio']];
const merker = new Map(), fmt = {};
export function versatzZone(t, zone) {
  if (zone === 'UTC') return 0;
  const st = Math.floor(t / 60), k = zone + st;
  let v = merker.get(k);
  if (v === undefined) {
    fmt[zone] ||= new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    const p = {};
    for (const x of fmt[zone].formatToParts(st * 36e5)) p[x.type] = +x.value;
    v = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 6e4 - st * 60;
    if (merker.size > 60000) merker.clear();
    merker.set(k, v);
  }
  return v;
}
export const ort = (t, zone) => t + versatzZone(t, zone);
const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'], TAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const z2 = x => String(x).padStart(2, '0');
export function zeitText(t, zone, art = 'voll') {
  const d = new Date(ort(t, zone) * 6e4), uhr = z2(d.getUTCHours()) + ':' + z2(d.getUTCMinutes()), tag = `${d.getUTCDate()}. ${MON[d.getUTCMonth()]}`;
  return art === 'uhr' ? uhr : art === 'tag' ? tag : art === 'monat' ? `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}` : art === 'kurz' ? `${tag} ${uhr}` : `${TAG[d.getUTCDay()]}, ${tag} ${d.getUTCFullYear()}, ${uhr}`;
}

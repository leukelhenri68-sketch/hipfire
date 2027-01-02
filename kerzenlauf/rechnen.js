// Indikatoren und Auswertung, reine Funktionen.
export function sma(a, n) { const r = Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; if (i >= n - 1) r[i] = s / n; } return r; }
export function ema(a, n) {
  const r = Array(a.length).fill(NaN), k = 2 / (n + 1); let s = 0, m = 0, e;
  for (let i = 0; i < a.length; i++) { if (Number.isNaN(a[i])) continue; if (m < n) { s += a[i]; if (++m === n) r[i] = e = s / n; } else r[i] = e = a[i] * k + e * (1 - k); }
  return r;
}
export function bollinger(a, n, f) {
  const m = sma(a, n), ob = [], un = [];
  for (let i = 0; i < a.length; i++) { let q = 0; for (let j = Math.max(0, i - n + 1); j <= i; j++) q += (a[j] - m[i]) ** 2; const s = Math.sqrt(q / n); ob.push(m[i] + f * s); un.push(m[i] - f * s); }
  return { m, ob, un };
}
const wilder = (x, n) => { const r = Array(x.length).fill(NaN); let s = 0; for (let i = 0; i < x.length; i++) { if (i < n) { s += x[i]; if (i === n - 1) r[i] = s / n; } else r[i] = (r[i - 1] * (n - 1) + x[i]) / n; } return r; };
export function rsi(a, n) {
  const g = [], v = []; for (let i = 1; i < a.length; i++) { const d = a[i] - a[i - 1]; g.push(Math.max(d, 0)); v.push(Math.max(-d, 0)); }
  const G = wilder(g, n), V = wilder(v, n);
  return [NaN, ...G.map((x, i) => x + V[i] === 0 ? 50 : 100 * x / (x + V[i]))].slice(0, a.length);
}
export function atr(h, l, c, n) { return wilder(h.map((x, i) => i ? Math.max(x - l[i], Math.abs(x - c[i - 1]), Math.abs(l[i] - c[i - 1])) : x - l[i]), n); }
export function macd(a, s = 12, l = 26, g = 9) { const e = ema(a, l), m = ema(a, s).map((x, i) => x - e[i]), sig = ema(m, g); return { m, sig, hist: m.map((x, i) => x - sig[i]) }; }
export function vwap(f) { let tag, pv = 0, v = 0; return f.c.map((c, i) => { const d = Math.floor(f.t[i] / 1440); if (d !== tag) { tag = d; pv = v = 0; } pv += (f.h[i] + f.l[i] + c) / 3 * f.v[i]; v += f.v[i]; return v ? pv / v : c; }); }

export function kennzahlen(tr, start) {
  const g = tr.filter(x => x.netto > 0), v = tr.filter(x => x.netto < 0), sum = a => a.reduce((s, x) => s + x.netto, 0);
  const plus = sum(g), minus = -sum(v), mitR = tr.filter(x => x.r !== null);
  let k = start, hoch = start, dd = 0, ddP = 0, serie = 0, maxSerie = 0;
  for (const x of tr) {
    k += x.netto; hoch = Math.max(hoch, k);
    dd = Math.max(dd, hoch - k); ddP = Math.max(ddP, hoch > 0 ? (hoch - k) / hoch * 100 : 0);
    if (x.netto < 0) maxSerie = Math.max(maxSerie, ++serie); else serie = 0;
  }
  const n = tr.length;
  return {
    n, netto: plus - minus, rendite: (plus - minus) / start * 100, quote: n ? g.length / n * 100 : 0, gewinner: g.length, verlierer: v.length,
    pf: minus ? plus / minus : plus ? Infinity : 0, schnitt: n ? (plus - minus) / n : 0, gewinn: g.length ? plus / g.length : 0, verlust: v.length ? minus / v.length : 0,
    r: mitR.length ? mitR.reduce((s, x) => s + x.r, 0) / mitR.length : null, rSumme: mitR.reduce((s, x) => s + x.r, 0), dd, ddP, maxSerie,
    dauer: n ? tr.reduce((s, x) => s + x.tz - x.t, 0) / n : 0, best: n ? Math.max(...tr.map(x => x.netto)) : 0, schlimm: n ? Math.min(...tr.map(x => x.netto)) : 0,
  };
}
export function gruppen(tr, schluessel) {
  const m = new Map();
  for (const x of tr) for (const k of [].concat(schluessel(x))) { const g = m.get(k) || { k, n: 0, netto: 0, gut: 0 }; g.n++; g.netto += x.netto; if (x.netto > 0) g.gut++; m.set(k, g); }
  return [...m.values()];
}

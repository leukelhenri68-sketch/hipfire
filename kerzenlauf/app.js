import { MAERKTE, ZEITEN, ZONEN, Serie, tfName, ladeMarkt, ladeVerzeichnis, leseCsv, rateSpec, ort, versatzZone, zeitText } from './kurse.js';
import { Motor } from './motor.js';
import { Chart, WERKZEUGE } from './chart.js';
import { atr } from './rechnen.js';
import { auswertung, tradeTafel, esc, zahl, geld, plus, art } from './auswertung.js';

const $ = id => document.getElementById(id), NAME = 'kerzenlauf';
// Deutsche und englische Schreibweise. „1.145“ ist mehrdeutig: es gilt, was näher am Bezugswert liegt (Kurs, Kapital).
const lies = (s, bezug) => {
  s = String(s).trim().replace(/\s/g, ''); if (s === '') return NaN;
  if (s.includes(',')) return +s.replace(/\./g, '').replace(',', '.');
  if (bezug && /^\d{1,3}(\.\d{3})+$/.test(s)) { const a = +s.replace(/\./g, ''), b = +s, w = x => Math.abs(Math.log(x / bezug)); return !(b > 0) || w(a) < w(b) ? a : b; }
  return +s;
};
const liesKurs = s => lies(s, serie.c[zeiger]);
const klon = x => JSON.parse(JSON.stringify(x));

// ---- Speicher ----
const IND = { ema1: { an: true, n: 20 }, ema2: { an: true, n: 50 }, sma: { an: false, n: 200 }, boll: { an: false, n: 20 }, vwap: { an: false }, vol: { an: true }, sitz: { an: false }, rsi: { an: false, n: 14 }, macd: { an: false }, atr: { an: false, n: 14 } };
let D = { v: 1, sitzungen: [], aktiv: null, eigene: {}, ein: {} };
try { D = { ...D, ...JSON.parse(localStorage.getItem(NAME) || '{}') }; } catch { }
D.ein = { tempo: 3, schritt: 'tf', zone: 'Europe/Berlin', kerzen: 'kerzen', magnet: true, zwei: false, tf: [15, 240], modus: 'risiko', risiko: 1, lot: 0.1, ...D.ein };
D.ein.ind = { ...klon(IND), ...D.ein.ind };
let warnte = false, sp;
function speichere(sofort) {
  clearTimeout(sp);
  const tu = () => { try { localStorage.setItem(NAME, JSON.stringify(D)); } catch { if (!warnte) { warnte = true; melde('Dieser Browser speichert nichts. Kopiere eine Sicherung, bevor du schließt.'); } } };
  sofort ? tu() : sp = setTimeout(tu, 400);
}
addEventListener('pagehide', () => speichere(true));

const db = () => new Promise((ok, nein) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('kurse'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
const dbTu = async (modus, f) => { const d = await db(); try { return await new Promise((ok, nein) => { const t = d.transaction('kurse', modus), r = f(t.objectStore('kurse')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nein(t.error); }); } finally { d.close(); } };

const serien = new Map();
async function holeSerie(markt, fort) {
  if (serien.has(markt)) return serien.get(markt);
  let s;
  if (MAERKTE[markt]) s = await ladeMarkt(markt, fort);
  else { const r = await dbTu('readonly', o => o.get(markt)); if (!r) throw new Error('Diese eigenen Kurse liegen nicht in diesem Browser. Lade die CSV-Datei erneut.'); s = new Serie(r.daten, r.spec); }
  serien.set(markt, s); return s;
}

// ---- Zustand ----
let S = null, serie = null, M = null, zeiger = 0, von = 0, laeuft = 0, charts = [], aktivChart, wahl = null, rueck = [], ticket = null, reiter = 'offen', ansicht = '', ladeNr = 0;
const z = () => D.ein.zone;
function melde(t) { const m = $('meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(melde.t); melde.t = setTimeout(() => m.classList.remove('an'), 3200); }

const farben = {};
function leseFarben() {
  const t = document.createElement('i'); document.body.append(t);
  const f = n => { t.style.color = `var(--${n})`; return getComputedStyle(t).color; };
  Object.assign(farben, { grund: f('bg'), tinte: f('ink'), leise: f('leise'), linie: f('linie'), raster: f('raster'), auf: f('auf'), ab: f('ab'), gelb: '#ffd84a', aufGelb: '#101418', i1: f('i1'), i2: f('i2'), i3: f('i3'), i4: f('i4'), i5: f('i5'), f1: f('i1'), f2: f('i2'), f3: f('i3'), f4: f('ink'), z1: f('i3'), z2: f('i1'), z3: f('i2') });
  t.remove();
}
leseFarben();
const neuFarben = () => { leseFarben(); charts.forEach(c => c.bald()); zeitband(); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', neuFarben);
new MutationObserver(neuFarben).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

const host = {
  farben, tfName, werkzeug: null, kreuzZeit: null, kreuzChart: null,
  get serie() { return serie; }, get zeiger() { return zeiger; }, get ind() { return D.ein.ind; }, get zone() { return z(); }, get magnet() { return D.ein.magnet; }, get kerzenArt() { return D.ein.kerzen; },
  get formen() { return S.zeichnungen; }, get wahl() { return wahl; },
  zahl: (x, n = serie.spec.anz) => zahl(x, n), runde: p => +p.toFixed(serie.spec.anz), trades: () => M,
  linien, linieZieht: ziehLinie, linieFertig: fertigLinie,
  aktiv(c) { if (aktivChart !== c) { aktivChart = c; maleLeiste(); } },
  kreuz(c, t) { host.kreuzZeit = t; host.kreuzChart = c; if (D.ein.zwei) charts.forEach(x => x !== c && x.bald()); },
  waehle(f) { if (wahl === f) return; wahl = f; maleWahl(); alleCharts(); },
  geaendert(f, alt) { const i = S.zeichnungen.indexOf(f); const v = S.zeichnungen.map((x, k) => k === i ? JSON.parse(alt) : klon(x)); merke(v); },
  fertig(f) { merke(klon(S.zeichnungen)); f.farbe = 'f1'; S.zeichnungen.push(f); host.werkzeug = null; wahl = f; maleWerk(); maleWahl(); alleCharts(); if (f.typ === 'text') host.textBearbeiten(f); speichere(); },
  async textBearbeiten(f) { const r = await frage(`<h2>Text im Chart</h2><label>Text<input id="d-text" name="text" maxlength="80" value="${esc(f.text || '')}"></label>`, 'Übernehmen'); if (r?.text?.trim()) f.text = r.text.trim(); else if (!f.text) { S.zeichnungen = S.zeichnungen.filter(x => x !== f); wahl = null; maleWahl(); } alleCharts(); speichere(); },
};
function merke(v) { rueck.push(v); if (rueck.length > 50) rueck.shift(); speichere(); }
function zurueckZeichnung() { if (!rueck.length) return melde('Nichts zum Zurücknehmen.'); S.zeichnungen = rueck.pop(); wahl = null; maleWahl(); alleCharts(); speichere(); }
const alleCharts = () => charts.forEach(c => c.bald());

// ---- Dialoge ----
function frage(html, ok = 'OK', { nein = 'Abbrechen', bereit, pruef } = {}) {
  halt();
  return new Promise(fertig => {
    const d = $('dlg'); let aus = null;
    d.innerHTML = `<form method="dialog">${html}<p id="d-fehler" role="alert" class="minus"></p><div class="reihe">${nein ? `<button type="button" id="d-nein">${nein}</button>` : ''}<button class="haupt" id="d-ok">${ok}</button></div></form>`;
    const f = d.firstChild;
    f.onsubmit = async e => { e.preventDefault(); const w = Object.fromEntries(new FormData(f)); $('d-ok').disabled = true; let fehler; try { fehler = pruef && await pruef(w); } catch (x) { fehler = x.message; } if (fehler) { $('d-fehler').textContent = fehler; $('d-ok').disabled = false; return; } aus = w; d.close(); };
    if (nein) $('d-nein').onclick = () => d.close();
    d.onclose = () => fertig(aus);
    if (d.open) d.close();
    bereit?.(f); d.showModal();
  });
}

// ---- Sitzungen ----
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const baueSitzung = x => ({ id: neueId(), name: 'Sitzung', markt: 'EURUSDT', saldo: 10000, spread: .8, komm: 0, regeln: null, aktionen: [], zeichnungen: [], notizen: {}, angelegt: Date.now(), ergebnis: null, ...x });
const marktName = m => MAERKTE[m]?.name || D.eigene[m]?.name || m;

async function oeffneSitzung(s) {
  const nr = ++ladeNr; halt(); $('warte').hidden = false; $('warte').innerHTML = `<p>Kurse für ${esc(marktName(s.markt))} werden geladen</p><progress max="1" value="0"></progress>`;
  const pr = $('warte').querySelector('progress');
  try {
    const neu = await holeSerie(s.markt, x => { if (nr === ladeNr) pr.value = x; });
    if (nr !== ladeNr) return false;
    serie = neu; S = s; D.aktiv = s.id; rueck = []; wahl = null; host.werkzeug = null;
    von = Math.max(0, serie.index(s.start)); zeiger = Math.max(von, Math.min(serie.n - 1, serie.index(s.zeit ?? s.start)));
    M = new Motor(serie, { saldo: s.saldo, spread: s.spread, komm: s.komm, regeln: s.regeln }); M.baue(von, zeiger, s.aktionen);
    D.ein.tf = D.ein.tf.map(t => t >= serie.basis ? t : ZEITEN.find(x => x[0] >= serie.basis)[0]);
    charts.forEach((c, i) => { c.tf = D.ein.tf[i]; c.ende(); }); neuesTicket(); $('warte').hidden = true; maleAlles(); ergebnis(); speichere(); return true;
  } catch (e) {
    if (nr !== ladeNr) return false;
    $('warte').innerHTML = `<p>${esc(e.message)}</p><div class="reihe" style="justify-content:center"><button id="nochmal">Erneut versuchen</button></div>`; $('nochmal').onclick = () => oeffneSitzung(s); return false;
  }
}
function ergebnis() { if (S && M) S.ergebnis = { konto: M.konto, n: M.zu.length, zeit: serie.t[zeiger], gut: M.zu.filter(t => t.netto > 0).length, ende: serie.t[serie.n - 1] }; }

async function neueSitzung() {
  let info = {}; try { info = await ladeVerzeichnis(); } catch (e) { return melde(e.message); }
  const bereich = m => MAERKTE[m] ? [info[m].start, info[m].start + 1440 * 365] : D.eigene[m].bereich;
  const iso = t => new Date(t * 6e4).toISOString().slice(0, 10);
  const r = await frage(`<h2>Neue Sitzung</h2><label>Name<input id="d-name" name="name" maxlength="60" value="Sitzung ${D.sitzungen.length + 1}"></label>
  <div class="zwei"><label>Markt<select id="d-markt" name="markt">${[...Object.keys(MAERKTE), ...Object.keys(D.eigene)].map(m => `<option value="${esc(m)}">${esc(marktName(m))}</option>`).join('')}</select></label><label>Startkapital ($)<input id="d-saldo" name="saldo" inputmode="decimal" value="10.000"></label></div>
  <div class="zwei"><label>Beginn<input id="d-start" name="start" type="date"></label><label>&nbsp;<button type="button" id="d-zufall">Zufälliger Tag</button></label></div><p class="klein" id="d-bereich"></p>
  <details><summary>Kosten und Prüfungsregeln</summary><div class="zwei"><label>Spread (Pips)<input id="d-spread" name="spread" inputmode="decimal"></label><label>Gebühr je Lot und Seite ($)<input id="d-komm" name="komm" inputmode="decimal" value="0"></label></div><p class="klein" style="margin:10px 0">Mit Regeln übst du wie in einer Prüfung für ein finanziertes Konto. Leere Felder gelten nicht.</p><div class="zwei" style="grid-template-columns:repeat(3,1fr)"><label>Ziel (%)<input id="d-ziel" name="ziel" inputmode="decimal"></label><label>Tagesverlust (%)<input id="d-tag" name="tag" inputmode="decimal"></label><label>Gesamtverlust (%)<input id="d-max" name="max" inputmode="decimal"></label></div></details>`, 'Sitzung starten', {
    bereit(f) {
      const neu = () => { const m = f.markt.value, [a, b] = bereich(m); f.start.min = iso(a); f.start.max = iso(b); f.start.value = iso(Math.min(a + 1440 * 42, (a + b) / 2)); f.spread.value = String((MAERKTE[m] || D.eigene[m].spec).spread).replace('.', ','); $('d-bereich').textContent = `Kurse von ${zeitText(a, 'UTC', 'tag')} ${iso(a).slice(0, 4)} bis ${zeitText(b, 'UTC', 'tag')} ${iso(b).slice(0, 4)}. Was vor dem Beginn liegt, siehst du als Vorgeschichte.`; };
      f.markt.onchange = neu; neu();
      $('d-zufall').onclick = () => { const [a, b] = bereich(f.markt.value), r = b - a; f.start.value = iso(a + r * (.1 + Math.random() * .75)); };
    },
    pruef(w) {
      const [a, b] = bereich(w.markt), t = Date.parse(w.start) / 6e4; const n = x => x.trim() === '' ? 0 : lies(x);
      if (!(lies(w.saldo, 1e4) >= 10)) return 'Das Startkapital muss mindestens 10 $ betragen.';
      if (!(t >= Math.floor(a / 1440) * 1440 && t < b)) return 'Der Beginn liegt außerhalb der vorhandenen Kurse.';
      if (!(n(w.spread) >= 0 && n(w.komm) >= 0)) return 'Spread und Gebühr dürfen nicht negativ sein.';
      if (![w.ziel, w.tag, w.max].every(x => n(x) >= 0 && n(x) <= 1000)) return 'Die Regeln brauchen Prozentwerte ab 0.';
    },
  });
  if (!r) return;
  const n = x => x.trim() === '' ? 0 : lies(x), regeln = { ziel: n(r.ziel), tag: n(r.tag), max: n(r.max) }, a = bereich(r.markt)[0];
  const s = baueSitzung({ name: r.name.trim() || 'Sitzung', markt: r.markt, saldo: lies(r.saldo, 1e4), spread: n(r.spread), komm: n(r.komm), regeln: regeln.ziel || regeln.tag || regeln.max ? regeln : null, start: Math.max(Date.parse(r.start) / 6e4 + 420, a) });
  D.sitzungen.unshift(s); D.aktiv = s.id; S = null; speichere(true); geh('replay');
}

// Beispiel beim ersten Start: einfache Regel auf echten Kursen, damit Chart und Auswertung gefüllt sind.
async function beispiel() {
  const s = baueSitzung({ name: 'Beispiel: Ausbruch in London', beispiel: true, start: Date.UTC(2026, 1, 2, 6) / 6e4 }), K = await holeSerie('EURUSDT', x => { const p = $('warte').querySelector('progress'); if (p) p.value = x; });
  let i = K.index(s.start), id = 0; const E = K.index(Date.UTC(2026, 2, 13, 10, 45) / 6e4), m = new Motor(K, s), a0 = i, pip = K.spec.pip;
  const aktion = (a, i) => { a.t = K.t[i]; s.aktionen.push(a); m.tu(a, i); };
  let hi, lo, tag;
  for (; i < E; i++) {
    if (i > a0) m.kerze(i);
    const l = ort(K.t[i], 'Europe/London'), d = Math.floor(l / 1440), u = l % 1440;
    if (d !== tag) { tag = d; hi = 0; lo = 9; }
    if (u < 480) { hi = Math.max(hi, K.h[i]); lo = Math.min(lo, K.l[i]); }
    else if (u < 660 && hi && !m.pos.length && !m.zu.some(t => Math.floor(ort(t.t, 'Europe/London') / 1440) === d)) {
      const c = K.c[i], seite = c > hi + pip ? 1 : c < lo - pip ? -1 : 0;
      if (seite) { const w = Math.max(12, Math.min(25, (hi - lo) / pip * .6)) * pip, e = m.markt(seite, i), sl = +(e - seite * w).toFixed(5), tp = +(e + seite * w * 1.8).toFixed(5); aktion({ typ: 'auf', id: ++id, seite, art: 'markt', lot: m.groesse(m.konto * .01, w, e), sl, tp }, i); s.notizen[id] = { tags: [hi - lo > 30 * pip ? 'Weite Spanne' : 'Enge Spanne'], text: '', note: 0 }; }
    }
    if (u === 1200) for (const p of m.pos.slice()) aktion({ typ: 'zu', id: p.id }, i);
  }
  // Notizen von Teilschließungen gibt es hier nicht, IDs sind also Trade-IDs.
  s.zeit = K.t[E - 1]; s.naechste = id + 1; return s;
}

// ---- Replay ----
function gehVor(ziel, haltBei = false) {
  ziel = Math.min(ziel, serie.n - 1); let n = 0;
  const alt = charts.map(c => serie.anzahl(c.tf, zeiger));
  M.ereignisse = [];
  while (zeiger < ziel) { M.kerze(++zeiger); n++; if (haltBei && M.ereignisse.length) break; }
  charts.forEach((c, i) => c.neueKerzen(alt[i], serie.anzahl(c.tf, zeiger)));
  const er = M.ereignisse; M.ereignisse = [];
  if (er.length) { meldeEreignisse(er); if (laeuft && haltBei) halt(); ergebnis(); }
  S.zeit = serie.t[zeiger];
  maleLauf(er.length > 0); speichere();
  if (zeiger >= serie.n - 1) { halt(); if (n || ziel === zeiger) melde('Ende der Kursdaten erreicht.'); }
}
function meldeEreignisse(er) {
  const e = er.at(-1);
  melde(e.art === 'auf' ? `${e.p.seite > 0 ? 'Long' : 'Short'} eröffnet bei ${host.zahl(e.kurs)}` : e.art === 'zu' ? `${{ Stop: 'Stop erreicht', Ziel: 'Ziel erreicht', Hand: 'Geschlossen', Regel: 'Regel verletzt, geschlossen' }[e.tr.grund]}: ${plus(e.tr.netto)}` : e.art === 'regel' ? `${e.was} überschritten. Die Prüfung ist beendet.` : 'Gewinnziel erreicht. Prüfung bestanden!');
}
const schrittTf = () => D.ein.schritt === 'tf' ? aktivChart.tf : Math.max(serie.basis, +D.ein.schritt);
const vor = () => gehVor(serie.schrittZiel(zeiger, schrittTf()), laeuft > 0);
async function zurueck() {
  const tf = schrittTf(), v = tf === 10080 ? 4320 : 0, T = serie.t[zeiger] + serie.basis + v;
  await spule(Math.min(zeiger - 1, serie.index((Math.ceil(T / tf) - 1) * tf - v - serie.basis)));
}
async function spule(i) {
  i = Math.max(von, i); if (i >= zeiger) { if (i > zeiger) gehVor(i, true); return; }
  const weg = S.aktionen.filter(a => a.t > serie.t[i]);
  if (weg.length && !await frage(`<h2>Zurückspulen?</h2><p>Nach ${zeitText(serie.t[i] + serie.basis, z(), 'kurz')} hast du noch ${weg.length === 1 ? 'eine Handlung' : weg.length + ' Handlungen'} (Orders, Änderungen, Schließungen). Sie werden gelöscht.</p>`, 'Zurückspulen')) { zeitband(); return; }
  halt(); const alt = charts.map(c => serie.anzahl(c.tf, zeiger));
  S.aktionen = S.aktionen.filter(a => a.t <= serie.t[i]); zeiger = i; M.baue(von, zeiger, S.aktionen); S.zeit = serie.t[zeiger];
  charts.forEach((c, k) => { const n = serie.anzahl(c.tf, zeiger); if (c.off < 0) c.off = Math.max(6, c.off + n - alt[k]); });
  ergebnis(); maleLauf(true); speichere();
}
let uhrwerk;
function halt() { if (!laeuft) return; laeuft = 0; clearTimeout(uhrwerk); maleTasten(); }
function start() {
  if (!serie || laeuft) return; if (zeiger >= serie.n - 1) return melde('Ende der Kursdaten erreicht.');
  laeuft = 1; maleTasten(); let naechst = performance.now();
  const tick = () => { if (!laeuft) return; const jetzt = performance.now(), takt = 1000 / D.ein.tempo; let k = 0; while (laeuft && naechst <= jetzt && k++ < 4) { vor(); naechst += takt; } if (naechst < jetzt) naechst = jetzt + takt; if (laeuft) uhrwerk = setTimeout(tick, Math.max(8, naechst - performance.now())); };
  tick();
}
async function springe(w) {
  halt(); const t = serie.t[zeiger] + serie.basis, zuUhr = (zone, min) => { let i = zeiger + 1; const passt = i => { const l = ort(serie.t[i] + serie.basis, zone), d = (Math.floor(l / 1440) + 4) % 7; return l % 1440 >= min && l % 1440 < min + Math.max(60, serie.basis) && d > 0 && d < 6; }; while (i < serie.n && passt(i)) i++; while (i < serie.n && !passt(i)) i++; return i; };
  const finde = f => { let i = zeiger + 1; while (i < serie.n && !f(serie.t[i])) i++; return i; };
  if (w === 'london') gehVor(zuUhr('Europe/London', 480), true);
  if (w === 'ny') gehVor(zuUhr('America/New_York', 570), true);
  if (w === 'tag') { const d = Math.floor(ort(t, z()) / 1440); gehVor(finde(x => Math.floor(ort(x + serie.basis, z()) / 1440) > d), true); }
  if (w === 'woche') { const d = Math.floor((t + 4320) / 10080); gehVor(finde(x => Math.floor((x + serie.basis + 4320) / 10080) > d), true); }
  if (w === 'ereignis') { if (!M.pos.length && !M.orders.length) return melde('Es gibt keine offene Position oder Order.'); if (!M.orders.length && M.pos.every(p => p.sl === null && p.tp === null)) return melde('Deine Position hat weder Stop noch Ziel, es gäbe also keine Ausführung.'); gehVor(serie.n - 1, true); }
  if (w === 'datum') {
    const iso = t => new Date(ort(t, z()) * 6e4).toISOString().slice(0, 16);
    const r = await frage(`<h2>Zu einem Zeitpunkt</h2><label>Datum und Uhrzeit (${ZONEN.find(x => x[0] === z())[1]})<input id="d-zeit" type="datetime-local" name="zeit" value="${iso(t)}" min="${iso(serie.t[von])}" max="${iso(serie.t[serie.n - 1])}"></label><p class="klein">Beim Vorspulen hält das Replay an, sobald eine Order ausgeführt wird.</p>`, 'Springen', { pruef: w => Number.isFinite(Date.parse(w.zeit + 'Z')) ? '' : 'Bitte Datum und Uhrzeit angeben.' });
    if (r) { const l = Date.parse(r.zeit + 'Z') / 6e4; let u = l - versatzZone(l, z()); u = l - versatzZone(u, z()); await spule(Math.max(von, serie.index(u - serie.basis))); }
  }
}

// ---- Handel ----
function handle(a) {
  const f = M.pruefe(a, zeiger); if (f) { melde(f); return f; }
  a.t = serie.t[zeiger]; M.ereignisse = []; M.tu(a, zeiger); S.aktionen.push(a);
  const er = M.ereignisse; M.ereignisse = []; if (er.length) meldeEreignisse(er);
  ergebnis(); maleLauf(true); speichere(); return null;
}
function neuesTicket() {
  const f = serie.fenster(15 >= serie.basis ? 15 : serie.basis, zeiger, Math.max(0, serie.anzahl(Math.max(15, serie.basis), zeiger) - 100), 1e9), a = atr(f.h, f.l, f.c, Math.min(14, f.c.length)).at(-1) || serie.spec.pip * 20;
  const d = Math.max(serie.spec.pip * 2, Math.round(a * 2 / serie.spec.pip) * serie.spec.pip);
  ticket = { seite: 1, art: 'markt', preis: null, slAn: true, tpAn: true, sl: d, tp: d * 2 };
}
const einstieg = () => ticket.art === 'markt' ? M.markt(ticket.seite, zeiger) : ticket.preis;
function rechne() {
  const e = einstieg(), t = ticket, r = host.runde, sl = t.slAn ? r(e - t.seite * t.sl) : null, tp = t.tpAn ? r(e + t.seite * t.tp) : null, eq = M.eigenkapital(zeiger);
  const lot = D.ein.modus === 'lot' ? D.ein.lot : t.slAn ? M.groesse(eq * D.ein.risiko / 100, t.sl, e) : 0;
  return { e, sl, tp, lot, verlust: t.slAn ? M.geld(t.sl, lot, e) + 2 * M.komm * lot : null, gewinn: t.tpAn ? M.geld(t.tp, lot, e) - 2 * M.komm * lot : null, eq };
}
function sendeTicket() {
  const r = rechne(), t = ticket;
  if (D.ein.modus === 'risiko' && !t.slAn) return fehler('Für die Größe nach Risiko brauchst du einen Stop.');
  if (!(r.lot >= .01)) return fehler('Das Risiko ist zu klein für 0,01 Lot. Erhöhe das Risiko oder setze den Stop enger.');
  const a = { typ: 'auf', id: S.naechste || 1, seite: t.seite, art: 'markt', lot: r.lot, sl: r.sl, tp: r.tp };
  if (t.art === 'order') { if (!(t.preis > 0)) return fehler('Gib einen Einstiegskurs ein.'); a.preis = host.runde(t.preis); a.art = (a.preis - M.markt(t.seite, zeiger)) * t.seite < 0 ? 'limit' : 'stop'; }
  const f = handle(a); if (f) return fehler(f);
  S.naechste = a.id + 1; if (t.art === 'order') { t.art = 'markt'; t.preis = null; melde(`${a.art === 'limit' ? 'Limit' : 'Stop'}-Order liegt bei ${host.zahl(a.preis)}`); }
  fehler(''); reiter = 'offen'; maleTicket(); maleTafel(); alleCharts();
}
const fehler = t => { $('t-fehler').textContent = t; };

function linien() {
  const aus = [], sp = serie.spec.pip, c = serie.c[zeiger];
  for (const p of M.pos) {
    const v = x => plus(M.geld((x - p.ein) * p.seite, p.lot, x) - 2 * M.komm * p.lot), o = M.offen(p, c);
    aus.push({ id: p.id, feld: 'ein', preis: p.ein, farbe: 'tinte', text: `${p.seite > 0 ? 'Long' : 'Short'} ${zahl(p.lot)}  ${plus(o)}`, kurz: plus(o) });
    if (p.sl !== null) aus.push({ id: p.id, feld: 'sl', preis: p.sl, farbe: 'ab', text: `Stop  ${v(p.sl)}`, zieh: true });
    if (p.tp !== null) aus.push({ id: p.id, feld: 'tp', preis: p.tp, farbe: 'auf', text: `Ziel  ${v(p.tp)}`, zieh: true });
  }
  for (const o of M.orders) {
    aus.push({ id: o.id, feld: 'preis', preis: o.preis, farbe: 'i1', text: `${o.seite > 0 ? 'Kauf' : 'Verkauf'} ${o.art === 'limit' ? 'Limit' : 'Stop'} ${zahl(o.lot)}`, zieh: true });
    if (o.sl !== null) aus.push({ id: o.id, feld: 'sl', preis: o.sl, farbe: 'ab', text: 'Stop', zieh: true, plan: true }); if (o.tp !== null) aus.push({ id: o.id, feld: 'tp', preis: o.tp, farbe: 'auf', text: 'Ziel', zieh: true, plan: true });
  }
  if (ticket && !M.verletzt && (!M.pos.length && !M.orders.length || ticket.art === 'order')) {
    const r = rechne(); if (!(r.e > 0)) return aus;
    if (ticket.art === 'order') aus.push({ id: 't', feld: 'preis', preis: r.e, farbe: 'i1', text: 'Entwurf: Einstieg', kurz: 'Einstieg', zieh: true, plan: true });
    if (r.sl !== null) aus.push({ id: 't', feld: 'sl', preis: r.sl, farbe: 'ab', text: `Entwurf: Stop ${zahl(ticket.sl / sp, 1)} Pips`, kurz: 'Stop', zieh: true, plan: true });
    if (r.tp !== null) aus.push({ id: 't', feld: 'tp', preis: r.tp, farbe: 'auf', text: `Entwurf: Ziel ${zahl(ticket.tp / sp, 1)} Pips`, kurz: 'Ziel', zieh: true, plan: true });
  }
  return aus;
}
function ziehLinie(l, p) {
  if (l.id !== 't') return;
  if (l.feld === 'preis') ticket.preis = p; else { const d = (p - einstieg()) * ticket.seite * (l.feld === 'tp' ? 1 : -1); if (d >= serie.spec.pip) ticket[l.feld] = d; }
  maleTicket(); alleCharts();
}
function fertigLinie(l, p) { if (l.id !== 't') handle({ typ: 'aendern', id: l.id, [l.feld]: p }); alleCharts(); }

async function bearbeite(id) {
  const p = M.pos.find(x => x.id === id) || M.orders.find(x => x.id === id), offen = M.pos.includes(p), f = x => x == null ? '' : zahl(x, serie.spec.anz).replace(/\./g, '');
  const r = await frage(`<h2>${offen ? 'Position' : 'Order'} ändern</h2>${offen ? '' : `<label>Einstieg<input id="d-preis" name="preis" inputmode="decimal" value="${f(p.preis)}"></label>`}<div class="zwei"><label>Stop (Kurs)<input id="d-sl" name="sl" inputmode="decimal" value="${f(p.sl)}"></label><label>Ziel (Kurs)<input id="d-tp" name="tp" inputmode="decimal" value="${f(p.tp)}"></label></div>${offen ? '<button type="button" id="d-be">Stop auf Einstieg setzen</button>' : ''}<p class="klein">Leer lassen heißt: ohne Stop oder Ziel. Du kannst die Linien auch direkt im Chart ziehen.</p>`, 'Übernehmen', {
    bereit: fo => { if (offen) $('d-be').onclick = () => fo.sl.value = f(p.ein); },
    pruef(w) { const a = { typ: 'aendern', id, sl: w.sl.trim() ? liesKurs(w.sl) : null, tp: w.tp.trim() ? liesKurs(w.tp) : null }; if (w.preis !== undefined) a.preis = liesKurs(w.preis); if ([a.sl, a.tp, a.preis ?? 1].some(x => x !== null && !(x > 0))) return 'Bitte gültige Kurse eingeben.'; return handle(a); },
  });
  return r;
}
async function notiere(id) {
  const t = M.zu.find(x => x.id === id), n = S.notizen[id] || {}; if (!t) return;
  const r = await frage(`<h2>${t.seite > 0 ? 'Long' : 'Short'}, <span class="${art(t.netto)}">${plus(t.netto)}</span></h2><p class="klein">${zeitText(t.t, z(), 'kurz')} bis ${zeitText(t.tz, z(), 'kurz')}. Zwischendurch lief der Trade bis ${zahl(t.gut / serie.spec.pip, 1)} Pips ins Plus und ${zahl(-t.schlecht / serie.spec.pip, 1)} Pips ins Minus.</p>
  <label>Setup (mit Komma trennen)<input id="d-tags" name="tags" list="d-vorrat" value="${esc((n.tags || []).join(', '))}" placeholder="z. B. Ausbruch, Rücktest"></label><datalist id="d-vorrat">${[...new Set(Object.values(S.notizen).flatMap(x => x.tags || []))].map(x => `<option>${esc(x)}</option>`).join('')}</datalist>
  <label>Plan eingehalten?<select id="d-note" name="note">${['Keine Angabe', 'Ja', 'Teilweise', 'Nein'].map((x, i) => `<option value="${i}"${+n.note === i ? ' selected' : ''}>${x}</option>`).join('')}</select></label><label>Notiz<textarea id="d-notiz" name="text" rows="4">${esc(n.text || '')}</textarea></label><button type="button" id="d-zeig">Im Chart zeigen</button>`, 'Speichern', { bereit: () => $('d-zeig').onclick = () => { $('dlg').close(); geh('replay'); setTimeout(() => charts.forEach(c => c.zeige(t.t)), 60); } });
  if (!r) return;
  S.notizen[id] = { tags: [...new Set(r.tags.split(',').map(x => x.trim()).filter(Boolean))], text: r.text, note: +r.note }; speichere(); ansicht === 'auswertung' ? maleAuswertung() : maleTafel();
}

// ---- Anzeigen ----
const P = { zeiger: '<path d="M5 3l6 17 2.500-7 7-2.500z"/>', linie: '<path d="M5 19L19 5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>', strahl: '<path d="M4 18L21 7"/><circle cx="4" cy="18" r="2"/><path d="M16 6l5 1-2 5"/>', waagrecht: '<path d="M2 12h20"/><circle cx="12" cy="12" r="2"/>', kasten: '<rect x="4" y="6" width="16" height="12"/>', fibo: '<path d="M3 4h18M3 10h18M3 14h18M3 20h18"/>', long: '<path d="M4 4h16v9H4zM4 13h16v6H4z"/><path d="M12 11V6.500M9.500 8.500L12 6l2.500 2.500"/>', short: '<path d="M4 5h16v6H4zM4 11h16v9H4z"/><path d="M12 13v4.500M9.500 15.500L12 18l2.500-2.500"/>', text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', mass: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l3 3M13 6l2 2"/>', magnet: '<path d="M5 4v8a7 7 0 0014 0V4h-4v8a3 3 0 01-6 0V4zM5 8h4M15 8h4"/>', rueck: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3"/>', leeren: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', bild: '<path d="M4 12h12M11 7l5 5-5 5M20 4v16"/>' };
const WN = { zeiger: 'Auswählen (Esc)', linie: 'Trendlinie', strahl: 'Strahl', waagrecht: 'Waagrechte Linie', kasten: 'Rechteck', fibo: 'Fibonacci', long: 'Long planen', short: 'Short planen', text: 'Text', mass: 'Messen' };
function maleWerk() {
  const kn = (k, t, an) => `<button data-w="${k}" title="${t}" aria-label="${t}"${an === undefined ? '' : ` aria-pressed="${an}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg></button>`;
  $('werk').innerHTML = Object.entries(WN).map(([k, t]) => kn(k, t, k === 'zeiger' ? !host.werkzeug : host.werkzeug === k)).join('') + kn('magnet', 'Magnet: rastet an Kerzen ein', D.ein.magnet) + kn('rueck', 'Zeichnung zurücknehmen (Strg Z)') + kn('leeren', 'Alle Zeichnungen löschen') + kn('bild', 'Zur letzten Kerze');
}
$('werk').onclick = e => {
  const w = e.target.closest('button')?.dataset.w; if (!w || !S) return;
  if (w === 'magnet') { D.ein.magnet = !D.ein.magnet; speichere(); } else if (w === 'rueck') zurueckZeichnung(); else if (w === 'bild') { charts.forEach(c => c.ende()); alleCharts(); }
  else if (w === 'leeren') { if (!S.zeichnungen.length) return; merke(klon(S.zeichnungen)); S.zeichnungen = []; wahl = null; maleWahl(); alleCharts(); melde('Zeichnungen gelöscht. Mit Zurücknehmen holst du sie wieder.'); }
  else { host.werkzeug = w === 'zeiger' || host.werkzeug === w ? null : w; charts.forEach(c => c.bau = null); if (host.werkzeug) { wahl = null; maleWahl(); } alleCharts(); }
  maleWerk();
};
function maleWahl() {
  const b = $('wahlbox'); b.hidden = !wahl; if (!wahl) return;
  b.innerHTML = (wahl.typ === 'plan' ? '<button data-a="order">Ins Orderticket</button>' : ['f1', 'f2', 'f3', 'f4'].map((f, i) => `<button class="f" data-f="${f}" aria-label="Farbe ${i + 1}" style="background:${farben[f]}"></button>`).join('')) + '<button data-a="weg">Löschen</button>';
}
function loescheWahl() { if (!wahl) return; merke(klon(S.zeichnungen)); S.zeichnungen = S.zeichnungen.filter(x => x !== wahl); wahl = null; maleWahl(); alleCharts(); }
$('wahlbox').onclick = e => {
  const b = e.target.closest('button'); if (!b || !wahl) return;
  if (b.dataset.f) { merke(klon(S.zeichnungen)); wahl.farbe = b.dataset.f; alleCharts(); } else if (b.dataset.a === 'weg') loescheWahl();
  else { const f = wahl, p = f.p[0].p; Object.assign(ticket, { seite: f.seite, art: 'order', preis: p, slAn: true, tpAn: true, sl: Math.abs(p - f.sl), tp: Math.abs(f.tp - p) }); host.waehle(null); maleTicket(); alleCharts(); melde('Im Orderticket übernommen. Prüfe die Größe und sende die Order.'); }
};
function maleLeiste() {
  if (!serie) return; $('markt').textContent = marktName(S.markt); $('sitzname').textContent = S.name;
  $('tfs').innerHTML = ZEITEN.filter(t => t[0] >= serie.basis).map(([m, n]) => `<button data-v="${m}" aria-pressed="${aktivChart.tf === m}">${n}</button>`).join('');
  $('b-zwei').setAttribute('aria-pressed', D.ein.zwei); $('charts').classList.toggle('doppelt', D.ein.zwei); charts[1].el.hidden = !D.ein.zwei; charts.forEach(c => c.el.classList.toggle('an', c === aktivChart));
  $('kerzenart').value = D.ein.kerzen; $('zone').value = z(); $('tempo').value = D.ein.tempo; $('schritt').value = D.ein.schritt;
}
const maleTasten = () => { const b = $('play'); b.setAttribute('aria-label', laeuft ? 'Anhalten' : 'Abspielen'); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${laeuft ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 4l15 8-15 8z'}"/></svg>`; };
let tafelZeit = 0;
function maleLauf(voll) {
  const t = serie.t[zeiger] + serie.basis, [tag, uhr] = [zeitText(t, z()).replace(/, \d\d:\d\d$/, ''), zeitText(t, z(), 'uhr')];
  $('uhr').innerHTML = `${uhr} Uhr<small>${tag}</small>`; $('zur').disabled = zeiger <= von; $('vor').disabled = zeiger >= serie.n - 1;
  const eq = M.eigenkapital(zeiger), o = eq - M.konto; $('k-eq').textContent = geld(eq); $('k-offen').textContent = M.pos.length ? plus(o) : 'keine'; $('k-offen').className = M.pos.length ? art(o) : '';
  maleRegeln(eq); maleTicket(); if (voll || (M.pos.length && reiter === 'offen' && performance.now() - tafelZeit > 120)) maleTafel(); zeitband(); alleCharts();
}
function maleRegeln(eq) {
  const b = $('regelbox'), R = S.regeln; b.hidden = !R; if (!R) return;
  const balk = (n, w, g) => `<div><div><span>${n}</span><b>${zahl(Math.max(0, w), 1)} von ${zahl(g, 1)} %</b></div><div class="balken"><i style="width:${Math.min(100, Math.max(0, w / g * 100))}%;background:var(${n === 'Gewinnziel' ? '--auf' : w / g > .7 ? '--ab' : '--ink'})"></i></div></div>`;
  b.innerHTML = (M.verletzt ? `<b class="minus">${M.verletzt.was} überschritten am ${zeitText(M.verletzt.t, z(), 'kurz')}. Spule zurück oder starte neu.</b>` : M.geschafft ? `<b class="plus">Bestanden am ${zeitText(M.geschafft.t, z(), 'kurz')}</b>` : '') + (R.ziel ? balk('Gewinnziel', (M.konto / S.saldo - 1) * 100, R.ziel) : '') + (R.tag ? balk('Tagesverlust', (M.tagStart - eq) / S.saldo * 100, R.tag) : '') + (R.max ? balk('Gesamtverlust', (1 - eq / S.saldo) * 100, R.max) : '');
}
const setze = (e, v) => { if (document.activeElement !== e) e.value = v; };
function maleTicket() {
  if (!ticket) return; const t = ticket, r = rechne(), pip = serie.spec.pip, druck = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
  druck('seite', t.seite); druck('art', t.art); $('l-preis').hidden = t.art === 'markt'; if (t.art === 'order') setze($('t-preis'), zahl(t.preis, serie.spec.anz));
  $('t-slan').checked = t.slAn; $('t-tpan').checked = t.tpAn; $('t-sl').disabled = !t.slAn; $('t-tp').disabled = !t.tpAn; setze($('t-sl'), zahl(t.sl / pip, 1)); setze($('t-tp'), zahl(t.tp / pip, 1));
  $('t-slk').textContent = r.sl === null ? 'ohne Stop' : 'bei ' + host.zahl(r.sl); $('t-tpk').textContent = r.tp === null ? 'ohne Ziel' : 'bei ' + host.zahl(r.tp);
  setze($('t-modus'), D.ein.modus); $('t-wl').textContent = D.ein.modus === 'lot' ? 'Lots' : 'Risiko in %'; setze($('t-wert'), zahl(D.ein.modus === 'lot' ? D.ein.lot : D.ein.risiko, 2));
  $('t-summe').innerHTML = [['Größe', zahl(r.lot) + ' Lot'], r.verlust !== null && ['Verlust am Stop', `${geld(r.verlust)} (${zahl(r.verlust / r.eq * 100, 1)} %)`], r.gewinn !== null && ['Gewinn am Ziel', geld(r.gewinn)], t.slAn && t.tpAn && ['Chance zu Risiko', zahl(t.tp / t.sl, 2) + ' : 1']].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('t-los').textContent = t.art === 'markt' ? `${t.seite > 0 ? 'Long' : 'Short'} zu ${host.zahl(r.e)}` : `${t.seite > 0 ? 'Long' : 'Short'}-Order platzieren`; $('t-los').disabled = !!M.verletzt;
}
function maleTafel() {
  tafelZeit = performance.now(); const el = $('tafel'), a = serie.spec.anz, c = serie.c[zeiger];
  $('reiter').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === reiter); b.textContent = b.dataset.v === 'offen' ? `Offen (${M.pos.length + M.orders.length})` : `Verlauf (${M.zu.length})`; });
  if (reiter === 'zu') { el.innerHTML = M.zu.length ? tradeTafel(M.zu.slice().reverse().slice(0, 100), S.notizen, z(), a) : '<p class="leer">Noch kein abgeschlossener Trade.</p>'; return; }
  const k = x => x === null || x === undefined ? 'ohne' : zahl(x, a);
  el.innerHTML = M.pos.length + M.orders.length ? `<table><thead><tr><th>Richtung</th><th>Lots</th><th>Einstieg</th><th>Stop</th><th>Ziel</th><th>Ergebnis</th><th></th></tr></thead><tbody>${M.pos.map(p => { const o = M.offen(p, c); return `<tr><td>${p.seite > 0 ? 'Long' : 'Short'}</td><td>${zahl(p.lot)}</td><td>${k(p.ein)}</td><td>${k(p.sl)}</td><td>${k(p.tp)}</td><td class="${art(o)}"><b>${plus(o)}</b></td><td><button data-a="aendern" data-i="${p.id}">Ändern</button> ${p.lot >= .02 ? `<button data-a="halb" data-i="${p.id}">Hälfte zu</button> ` : ''}<button data-a="zu" data-i="${p.id}">Schließen</button></td></tr>`; }).join('')}${M.orders.map(o => `<tr><td>${o.seite > 0 ? 'Kauf' : 'Verkauf'} ${o.art === 'limit' ? 'Limit' : 'Stop'}</td><td>${zahl(o.lot)}</td><td>${k(o.preis)}</td><td>${k(o.sl)}</td><td>${k(o.tp)}</td><td>wartet</td><td><button data-a="aendern" data-i="${o.id}">Ändern</button> <button data-a="weg" data-i="${o.id}">Löschen</button></td></tr>`).join('')}</tbody></table>` : '<p class="leer">Keine offene Position. Wähle rechts Long oder Short, ziehe Stop und Ziel im Chart zurecht und eröffne den Trade.</p>';
  if (innerWidth <= 900) el.innerHTML = el.innerHTML.replace('Wähle rechts', 'Wähle oben');
}
function zeitband() {
  const el = $('band'); if (!serie || !el.clientWidth) return; const W = el.clientWidth, H = el.clientHeight, d = devicePixelRatio || 1, g = el.getContext('2d'); el.width = W * d; el.height = H * d; g.scale(d, d);
  const a = serie.agg(Math.max(60, serie.basis)), e = serie.anzahl(Math.max(60, serie.basis), zeiger), v0 = serie.anzahl(Math.max(60, serie.basis), von) - 1, T0 = serie.t[von];
  // Die Leiste wächst in Stufen mit, damit ihr Ende nichts über die Zukunft verrät.
  while (serie.t[zeiger] > T0 + (zeitband.sp = zeitband.sp || 43200) * .8) zeitband.sp *= 1.6; while (zeitband.sp > 43200 && serie.t[zeiger] < T0 + zeitband.sp * .3) zeitband.sp /= 1.6;
  const X = t => (t - T0) / zeitband.sp * W; zeitband.t = x => T0 + x / W * zeitband.sp;
  let lo = Infinity, hi = -Infinity; for (let i = v0; i < e; i++) { const c = i === e - 1 ? serie.c[zeiger] : a.c[i]; lo = Math.min(lo, c); hi = Math.max(hi, c); } if (!(hi > lo)) hi = lo + 1;
  const Y = p => 9 + (hi - p) / (hi - lo) * (H - 22), xe = X(serie.t[zeiger]);
  g.fillStyle = farben.raster; g.fillRect(0, 0, xe, H); g.strokeStyle = farben.leise; g.lineWidth = 1.2; g.beginPath(); for (let i = v0; i < e; i++) g.lineTo(Math.min(xe, X(a.t[i])), Y(i === e - 1 ? serie.c[zeiger] : a.c[i])); g.stroke();
  for (const t of M.zu) { g.fillStyle = t.netto >= 0 ? farben.auf : farben.ab; g.fillRect(X(t.tz) - 1, H - 7, 2, 7); }
  g.fillStyle = farben.gelb; g.fillRect(xe - 2, 0, 4, H); g.fillStyle = farben.tinte; g.fillRect(xe - .5, 0, 1, H);
}
{ const b = $('band'); let an = false; const zu = e => serie.index(Math.round(zeitband.t(e.clientX - b.getBoundingClientRect().left))); const zeig = e => { const g = b.getContext('2d'), x = e.clientX - b.getBoundingClientRect().left; zeitband(); g.fillStyle = farben.tinte; g.fillRect(x, 0, 1, b.clientHeight); g.font = '600 12px Manrope'; const i = Math.max(von, Math.min(serie.n - 1, zu(e))), t = zeitText(serie.t[i], z(), 'kurz'), w = g.measureText(t).width + 10, xx = Math.min(b.clientWidth - w, x + 3); g.fillRect(xx, 0, w, 18); g.fillStyle = farben.grund; g.fillText(t, xx + 5, 13); };
  b.onpointerdown = e => { if (!serie) return; halt(); an = true; b.setPointerCapture(e.pointerId); zeig(e); }; b.onpointermove = e => { if (serie && (an || e.pointerType === 'mouse')) zeig(e); }; b.onpointerup = e => { if (!an) return; an = false; spule(Math.max(von, zu(e))); }; b.onpointerleave = () => { if (!an) zeitband(); }; b.onpointercancel = () => { an = false; zeitband(); }; new ResizeObserver(() => zeitband()).observe(b); }
function maleAlles() { maleLeiste(); maleWerk(); maleWahl(); maleTasten(); fehler(''); maleLauf(true); }
function maleAuswertung() { ergebnis(); auswertung($('v-auswertung'), { sitzung: S, motor: M, zone: z(), oeffne: notiere, kopiere }); }

function maleListe() {
  $('liste').innerHTML = D.sitzungen.length ? D.sitzungen.map(s => { const e = s.ergebnis || { konto: s.saldo, n: 0 }, d = e.konto - s.saldo; return `<article class="sitz"><div><b>${esc(s.name)}</b><span>${esc(marktName(s.markt))}${s.regeln ? ', mit Prüfungsregeln' : ''}</span></div><div><span>Ergebnis</span><em class="${art(d)}">${plus(d, 0)}</em></div><div><span>Trades</span><em>${e.n}</em></div><div><span>Stand</span><em>${zeitText(s.zeit ?? s.start, z(), 'tag')}</em></div><div class="reihe"><button data-a="auf" data-i="${s.id}">Fortsetzen</button><button data-a="wert" data-i="${s.id}">Auswerten</button><button data-a="mehr" data-i="${s.id}">Mehr</button></div></article>`; }).join('') : '<p class="leer">Noch keine Sitzung. Lege eine an und wähle Markt, Beginn und Startkapital.</p>';
}
$('liste').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const s = D.sitzungen.find(x => x.id === b.dataset.i);
  if (b.dataset.a !== 'mehr') { D.aktiv = s.id; return geh(b.dataset.a === 'auf' ? 'replay' : 'auswertung'); }
  let was = 'name';
  const r = await frage(`<h2>Sitzung verwalten</h2><label>Name<input id="d-name" name="name" maxlength="60" value="${esc(s.name)}"></label><div class="reihe" style="justify-content:flex-start"><button type="button" id="d-neu">Von vorn beginnen</button><button type="button" id="d-weg" class="minus">Sitzung löschen</button></div><p id="d-sicher" class="klein"></p>`, 'Speichern', { bereit(f) { for (const [i, w, t] of [['d-neu', 'neu', 'Alle Trades und Notizen dieser Sitzung werden gelöscht. Bestätige mit dem Knopf unten.'], ['d-weg', 'weg', 'Die Sitzung wird endgültig gelöscht. Bestätige mit dem Knopf unten.']]) f.querySelector('#' + i).onclick = () => { was = w; f.querySelector('#d-sicher').textContent = t; f.querySelector('#d-ok').textContent = w === 'neu' ? 'Von vorn beginnen' : 'Endgültig löschen'; }; } });
  if (!r) return;
  if (was === 'name') s.name = r.name.trim() || s.name; else if (was === 'neu') { Object.assign(s, { aktionen: [], notizen: {}, zeit: s.start, naechste: 1, ergebnis: null }); if (S === s) S = null; } else { D.sitzungen = D.sitzungen.filter(x => x !== s); if (S === s) S = null; if (D.aktiv === s.id) D.aktiv = D.sitzungen[0]?.id || null; }
  speichere(true); maleListe();
};

// ---- Import, Sicherung ----
async function csvDialog() {
  let text = '', datei = '';
  const r = await frage(`<h2>Eigene Kurse laden</h2><p class="klein">CSV aus MetaTrader, Dukascopy, HistData, TradingView oder Binance. Spalten: Zeit, Open, High, Low, Close, Volumen. Je feiner die Kerzen, desto genauer die Ausführung, am besten 1 Minute.</p><label>Datei<input id="d-datei" type="file" accept=".csv,.txt"></label><label>Name des Marktes<input id="d-name" name="name" maxlength="30" placeholder="z. B. GBP/USD"></label><label>Zeit in der Datei<select id="d-versatz" name="versatz">${[['0', 'UTC'], ['60', 'UTC+1'], ['120', 'UTC+2 (viele Broker, Winter)'], ['180', 'UTC+3 (viele Broker, Sommer)'], ['-300', 'UTC−5 (HistData)'], ['-240', 'UTC−4']].map(([a, b]) => `<option value="${a}">${b}</option>`).join('')}</select></label>
  <div class="zwei"><label>Pip-Größe<input id="d-pip" name="pip" inputmode="decimal"></label><label>Einheiten je Lot<input id="d-kontrakt" name="kontrakt" inputmode="decimal"></label></div><label>Kurs ist angegeben in<select id="d-um" name="um"><option value="quote">US-Dollar (z. B. GBP/USD, Gold)</option><option value="basis">Fremdwährung je Dollar (z. B. USD/JPY)</option></select></label>`, 'Laden', {
    bereit(f) { const rate = () => { if (!text) return; try { const s = rateSpec(f.name.value || datei, leseCsv(text.slice(0, 20000).replace(/\n[^\n]*$/, '')).daten.c[0]); f.pip.value = String(s.pip).replace('.', ','); f.kontrakt.value = s.kontrakt; f.um.value = s.umrechnung; } catch (e) { $('d-fehler').textContent = e.message; } }; f.querySelector('#d-datei').onchange = async e => { const d = e.target.files[0]; if (!d) return; $('d-fehler').textContent = ''; datei = d.name; text = await d.text(); if (!f.elements.name.value) f.elements.name.value = datei.replace(/\.[^.]+$/, '').slice(0, 30); rate(); }; f.elements.name.onchange = rate; },
    async pruef(w) {
      if (!text) return 'Wähle zuerst eine Datei.'; const pip = lies(w.pip), ko = lies(w.kontrakt, 1e5); if (!(pip > 0 && ko > 0)) return 'Pip-Größe und Einheiten je Lot müssen größer als 0 sein.';
      const { daten, schlecht } = leseCsv(text, +w.versatz), id = 'eigen-' + neueId(), g = rateSpec(w.name, daten.c[0]), spec = { ...g, pip, kontrakt: ko, umrechnung: w.um, anz: Math.max(0, Math.min(6, Math.round(-Math.log10(pip)) + 1)) };
      const s = new Serie(daten, spec); if (s.basis > 1440) return 'Die Kerzen sind zu grob. Nötig sind Tageskerzen oder feinere.';
      serien.set(id, s); D.eigene[id] = { name: w.name.trim() || 'Eigener Markt', spec, bereich: [daten.t[0], daten.t[s.n - 1]] };
      try { await dbTu('readwrite', o => o.put({ daten, spec }, id)); } catch { D.eigene[id].name += ' (nur bis zum Schließen)'; }
      w.text = `${zahl(s.n, 0)} Kerzen geladen${schlecht ? `, ${schlecht} unlesbare Zeilen übersprungen` : ''}.`;
    },
  });
  if (r) { speichere(true); melde(r.text + ' Du findest den Markt unter „Neue Sitzung“.'); }
}
async function kopiere(t, ok) {
  try { await navigator.clipboard.writeText(t); melde(ok); }
  catch { await frage(`<h2>Zum Kopieren</h2><label>Alles markieren und kopieren<textarea id="d-kopie" rows="8" readonly>${esc(t)}</textarea></label>`, 'Fertig', { nein: '', bereit: f => { const a = f.querySelector('textarea'); a.onfocus = () => a.select(); } }); }
}
async function wieder() {
  const r = await frage('<h2>Sicherung einspielen</h2><label>Text der Sicherung<textarea id="d-sich" name="t" rows="7"></textarea></label><p class="klein">Vorhandene Sitzungen bleiben. Gleiche werden durch die Sicherung ersetzt. Eigene CSV-Kurse sind nicht enthalten.</p>', 'Einspielen', { pruef(w) { let x; try { x = JSON.parse(w.t); } catch { return 'Das ist keine gültige Sicherung.'; } if (x?.kerzenlauf !== 1 || !Array.isArray(x.sitzungen) || !x.sitzungen.every(gueltig)) return 'Das ist keine gültige Sicherung.'; for (const s of x.sitzungen) { D.sitzungen = D.sitzungen.filter(y => y.id !== s.id); D.sitzungen.unshift(s); } for (const [k, v] of Object.entries(x.eigene || {})) D.eigene[k] ||= v; } });
  if (r) { S = null; speichere(true); maleListe(); melde('Sicherung eingespielt.'); }
}
const gueltig = s => s && /^[a-z0-9]+$/.test(s.id) && typeof s.name === 'string' && typeof s.markt === 'string' && [s.saldo, s.spread, s.komm, s.start].every(Number.isFinite) && Array.isArray(s.aktionen) && s.aktionen.every(a => Number.isFinite(a.t) && Number.isFinite(a.id)) && Array.isArray(s.zeichnungen) && s.notizen && typeof s.notizen === 'object';

// ---- Bedienung ----
const klick = (id, f) => $(id).onclick = f;
klick('neu', neueSitzung); klick('csvauf', csvDialog); klick('wieder', wieder); klick('sichern', () => kopiere(JSON.stringify({ kerzenlauf: 1, sitzungen: D.sitzungen, eigene: D.eigene }), 'Sicherung kopiert. Füge sie in eine Notiz oder Mail ein.'));
klick('play', () => laeuft ? halt() : start()); klick('vor', () => { halt(); vor(); }); klick('zur', () => { halt(); zurueck(); }); klick('t-los', sendeTicket);
$('tfs').onclick = e => { const v = +e.target.dataset.v; if (!v) return; aktivChart.tf = v; aktivChart.ende(); D.ein.tf[charts.indexOf(aktivChart)] = v; speichere(); maleLeiste(); aktivChart.bald(); };
klick('b-zwei', () => { D.ein.zwei = !D.ein.zwei; if (!D.ein.zwei) aktivChart = charts[0]; speichere(); maleLeiste(); alleCharts(); });
klick('b-ind', async () => {
  const N = { ema1: ['EMA', 'i1'], ema2: ['EMA', 'i2'], sma: ['SMA', 'i3'], boll: ['Bollinger-Bänder', 'i4'], vwap: ['VWAP (bis 4h)', 'i5'], vol: ['Volumen'], sitz: ['Handelszeiten Tokio, London, New York (bis 1h)'], rsi: ['RSI'], macd: ['MACD'], atr: ['ATR'] };
  const r = await frage(`<h2>Indikatoren</h2><div>${Object.entries(N).map(([k, [n, f]]) => `<div class="indz"><label><input type="checkbox" id="d-${k}" name="${k}"${D.ein.ind[k].an ? ' checked' : ''}> ${f ? `<i style="background:var(--${f})"></i>` : ''}${n}</label>${IND[k].n ? `<input id="d-${k}-n" name="${k}-n" inputmode="numeric" aria-label="${n} Länge" value="${D.ein.ind[k].n}">` : '<span></span>'}</div>`).join('')}</div>`, 'Übernehmen', { pruef: w => Object.entries(w).some(([k, v]) => k.endsWith('-n') && !(Number.isInteger(+v) && +v >= 2 && +v <= 400)) ? 'Längen müssen ganze Zahlen von 2 bis 400 sein.' : '' });
  if (r) { for (const k in N) { D.ein.ind[k].an = k in r; if (IND[k].n) D.ein.ind[k].n = +r[k + '-n']; } speichere(); alleCharts(); }
});
$('zone').innerHTML = ZONEN.map(([a, b]) => `<option value="${a}">${b}</option>`).join('');
$('schritt').innerHTML = '<option value="tf">wie Chart</option>' + ZEITEN.slice(0, 7).map(([m, n]) => `<option value="${m}">${n}</option>`).join('');
for (const [id, k, f] of [['kerzenart', 'kerzen'], ['zone', 'zone'], ['tempo', 'tempo', Number], ['schritt', 'schritt']]) $(id).onchange = e => { D.ein[k] = (f || String)(e.target.value); speichere(); maleLauf(true); };
$('sprung').onchange = e => { const v = e.target.value; e.target.value = ''; e.target.blur(); if (v) springe(v); };
$('reiter').onclick = e => { if (e.target.dataset.v) { reiter = e.target.dataset.v; maleTafel(); } };
$('tafel').onclick = e => { const b = e.target.closest('button[data-a]'), r = e.target.closest('tr[data-id]'); if (r) return notiere(r.dataset.id); if (!b) return; const id = +b.dataset.i, a = b.dataset.a; if (a === 'aendern') bearbeite(id); else handle(a === 'weg' ? { typ: 'weg', id } : { typ: 'zu', id, teil: a === 'halb' ? .5 : 1 }); };
$('seite').onclick = e => { if (e.target.dataset.v) { ticket.seite = +e.target.dataset.v; fehler(''); maleTicket(); alleCharts(); } };
$('art').onclick = e => { const v = e.target.dataset.v; if (!v) return; ticket.art = v; if (v === 'order' && !ticket.preis) ticket.preis = host.runde(serie.c[zeiger] - ticket.seite * ticket.sl * .5); fehler(''); maleTicket(); alleCharts(); };
$('t-slan').onchange = e => { ticket.slAn = e.target.checked; if (!ticket.slAn && D.ein.modus === 'risiko') { D.ein.modus = 'lot'; } maleTicket(); alleCharts(); };
$('t-tpan').onchange = e => { ticket.tpAn = e.target.checked; maleTicket(); alleCharts(); };
for (const k of ['sl', 'tp']) $('t-' + k).oninput = e => { const v = lies(e.target.value); if (v > 0) { ticket[k] = v * serie.spec.pip; fehler(''); maleTicket(); alleCharts(); } else fehler('Der Abstand muss größer als 0 sein.'); };
$('t-preis').oninput = e => { const v = liesKurs(e.target.value); if (v > 0) { ticket.preis = v; fehler(''); maleTicket(); alleCharts(); } };
$('t-modus').onchange = e => { D.ein.modus = e.target.value; if (D.ein.modus === 'risiko') ticket.slAn = true; e.target.blur(); speichere(); maleTicket(); alleCharts(); };
$('t-wert').oninput = e => { const v = lies(e.target.value), r = D.ein.modus === 'risiko'; if (!(v > 0) || (r && v > 100)) return fehler(r ? 'Das Risiko muss zwischen 0 und 100 % liegen.' : 'Die Größe muss größer als 0 sein.'); fehler(''); D.ein[r ? 'risiko' : 'lot'] = r ? v : Math.floor(v * 100 + 1e-9) / 100; speichere(); maleTicket(); alleCharts(); };
for (const i of ['t-sl', 't-tp', 't-preis', 't-wert']) { $(i).onblur = () => { fehler(''); maleTicket(); }; $(i).onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; }
addEventListener('keydown', e => {
  if (ansicht !== 'replay' || $('dlg').open || !serie || !$('warte').hidden || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key; if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); return zurueckZeichnung(); } if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === ' ') { if (e.target.tagName === 'BUTTON' && e.target.id !== 'play') e.target.blur(); e.preventDefault(); if (!e.repeat) laeuft ? halt() : start(); }
  else if (k === 'ArrowRight') { e.preventDefault(); halt(); vor(); } else if (k === 'ArrowLeft') { e.preventDefault(); halt(); zurueck(); }
  else if (k === 'Escape') { host.werkzeug = null; charts.forEach(c => c.bau = null); host.waehle(null); maleWerk(); alleCharts(); } else if (k === 'Delete' || k === 'Backspace') loescheWahl();
});
document.addEventListener('visibilitychange', () => document.hidden && halt());

// ---- Seiten ----
const geh = s => { if (location.hash === '#' + s) zeige(); else location.hash = s; };
async function zeige() {
  halt(); const a = ['start', 'replay', 'auswertung'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'replay'; ansicht = a;
  for (const v of ['start', 'replay', 'auswertung']) $('v-' + v).hidden = v !== a; document.body.classList.toggle('fest', a === 'replay');
  document.querySelectorAll('nav a').forEach(x => x.hash === '#' + a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (a === 'start') { ergebnis(); return maleListe(); }
  const s = D.sitzungen.find(x => x.id === D.aktiv) || D.sitzungen[0];
  if (!s) return geh('start');
  if (S !== s) { if (a === 'auswertung') $('v-auswertung').innerHTML = '<section class="band"><p>Kurse werden geladen</p></section>'; const ok = await oeffneSitzung(s); if (!ok) { if (ansicht === 'auswertung') geh('replay'); return; } }
  if (ansicht === 'auswertung') maleAuswertung(); else if (ansicht === 'replay') maleAlles();
}
charts = [...$('charts').querySelectorAll('canvas')].map(c => new Chart(c, host)); aktivChart = charts[0];
addEventListener('hashchange', zeige);
document.fonts?.ready.then(alleCharts);
if (!D.sitzungen.length && !D.gesehen) { $('v-replay').hidden = false; document.body.classList.add('fest'); try { const s = await beispiel(); D.sitzungen = [s]; D.aktiv = s.id; D.gesehen = true; } catch (e) { melde(e.message); } }
zeige();

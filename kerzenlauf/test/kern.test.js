import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Serie, entpacke, leseCsv, MAERKTE, eimer, versatzZone, suche } from '../kurse.js';
import { Motor } from '../motor.js';
import { ema, rsi, kennzahlen } from '../rechnen.js';

const spec = { pip: 1, kontrakt: 1, anz: 1, umrechnung: 'quote' };
const serie = (k, s = spec) => new Serie({ t: Int32Array.from(k, (_, i) => i), o: k.map(x => x[0]), h: k.map(x => x[1]), l: k.map(x => x[2]), c: k.map(x => x[3]), v: k.map(() => 1) }, s);
const motor = (k, o = {}) => new Motor(serie(k), { saldo: 1000, spread: 0, ...o });
const nah = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('Long trifft Ziel, R stimmt', () => {
  const m = motor([[100, 100, 100, 100], [100, 121, 95, 110]]);
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 2, sl: 90, tp: 120 }]);
  assert.equal(m.zu[0].grund, 'Ziel'); nah(m.konto, 1040); nah(m.zu[0].r, 2);
});
test('Stop und Ziel in einer Kerze: der Stop zählt', () => {
  const m = motor([[100, 100, 100, 100], [100, 130, 80, 110]]);
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 1, sl: 90, tp: 120 }]);
  assert.equal(m.zu[0].grund, 'Stop'); nah(m.konto, 990);
});
test('Kurslücke über den Stop füllt zum Eröffnungskurs', () => {
  const m = motor([[100, 100, 100, 100], [80, 85, 70, 75]]);
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 1, sl: 90 }]);
  nah(m.zu[0].aus, 80);
});
test('Spread kostet Long wie Short einmal', () => {
  for (const seite of [1, -1]) {
    const m = motor([[100, 100, 100, 100], [100, 100, 100, 100]], { spread: 2, komm: 1 });
    m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite, art: 'markt', lot: 1 }, { t: 1, typ: 'zu', id: 1 }]);
    nah(m.konto, 1000 - 2 - 2);
  }
});
test('Short-Stop löst am Briefkurs aus', () => {
  const m = motor([[100, 100, 100, 100], [100, 109, 99, 100]], { spread: 2 });
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: -1, art: 'markt', lot: 1, sl: 110 }]);
  nah(m.zu[0].aus, 110);
});
test('Limit und Stop-Order, Einstiegskerze verschenkt kein Ziel', () => {
  const m = motor([[100, 100, 100, 100], [100, 125, 94, 97], [97, 121, 96, 120]]);
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'limit', preis: 95, lot: 1, sl: 90, tp: 120 }]);
  assert.equal(m.pos.length, 1); nah(m.pos[0].ein, 95);
  m.baue(0, 2, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'limit', preis: 95, lot: 1, sl: 90, tp: 120 }]);
  nah(m.konto, 1025);
  const s = motor([[100, 100, 100, 100], [110, 112, 108, 111]]);
  s.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'stop', preis: 105, lot: 1 }]);
  nah(s.pos[0].ein, 110);
});
test('Teilschließung, falsche Stopseite, Positionsgröße', () => {
  const m = motor([[100, 100, 100, 100], [100, 110, 100, 110]]);
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 1 }, { t: 1, typ: 'zu', id: 1, teil: .5 }]);
  nah(m.konto, 1005); nah(m.pos[0].lot, .5); nah(m.eigenkapital(1), 1010);
  assert.match(m.pruefe({ typ: 'aendern', id: 1, sl: 120 }, 1), /Stop/);
  nah(m.groesse(10, 5, 100), 2);
});
test('USD als Basis: Gewinn wird durch den Kurs geteilt', () => {
  const m = new Motor(serie([[150, 150, 150, 150], [150, 151, 150, 151]], { pip: .01, kontrakt: 100000, anz: 3, umrechnung: 'basis' }), { saldo: 1e4, spread: 0 });
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 1 }, { t: 1, typ: 'zu', id: 1 }]);
  nah(m.konto, 1e4 + 1e5 / 151);
});
test('Regelbruch schließt alles und sperrt', () => {
  const m = motor([[100, 100, 100, 100], [100, 100, 40, 45]], { regeln: { ziel: 10, tag: 5, max: 10 } });
  m.baue(0, 1, [{ t: 0, typ: 'auf', id: 1, seite: 1, art: 'markt', lot: 2 }]);
  assert.equal(m.verletzt.was, 'Gesamtverlust'); assert.equal(m.pos.length, 0);
  assert.match(m.pruefe({ typ: 'auf', seite: 1, lot: 1, art: 'markt' }, 1), /Regel/);
});

const verz = JSON.parse(fs.readFileSync(new URL('../daten/verzeichnis.json', import.meta.url)));
test('Kursdateien: plausibel, lückenlos sortiert, kein Blick in die Zukunft', () => {
  for (const [sym, info] of Object.entries(verz)) {
    const s = entpacke(fs.readFileSync(new URL(`../daten/${sym}.bin`, import.meta.url)), info, MAERKTE[sym]);
    assert.equal(s.basis, 1);
    for (let i = 1; i < s.n; i++) if (!(s.t[i] > s.t[i - 1] && s.h[i] >= s.l[i] && s.l[i] > 0 && Math.abs(s.c[i] / s.c[i - 1] - 1) < .2)) assert.fail(sym + ' ' + i);
    for (const tf of [5, 60, 1440, 10080]) {
      const z = 123456, f = s.fenster(tf, z, 0, 1e9), k = f.c.length - 1;
      assert.equal(f.c[k], s.c[z]);
      assert.equal(eimer(f.t[k], tf), eimer(s.t[z], tf));
      let h = 0; for (let i = z; i >= 0 && eimer(s.t[i], tf) === eimer(s.t[z], tf); i--) h = Math.max(h, s.h[i]);
      assert.equal(f.h[k], h);
    }
    const zi = s.schrittZiel(1000, 15); assert.equal((s.t[zi] + 1) % 15, 0);
  }
  const e = entpacke(fs.readFileSync(new URL('../daten/EURUSDT.bin', import.meta.url)), verz.EURUSDT, MAERKTE.EURUSDT);
  const i = e.index(1772353140000 / 60000); // Stichprobe aus dem Original
  if (e.t[i] === 1772353140000 / 60000) assert.deepEqual([e.o[i], e.h[i], e.l[i], e.c[i]], [1.1805, 1.1805, 1.1803, 1.1804]);
});
test('Zurückspulen ergibt denselben Zustand wie Vorlauf', () => {
  const s = entpacke(fs.readFileSync(new URL('../daten/PAXGUSDT.bin', import.meta.url)), verz.PAXGUSDT, MAERKTE.PAXGUSDT);
  const a = []; for (let k = 0; k < 40; k++) { const i = 5000 + k * 700, c = s.c[i], d = k % 2 ? 1 : -1; a.push({ t: s.t[i], typ: 'auf', id: k + 1, seite: d, art: 'markt', lot: .1, sl: c - d * 20, tp: c + d * 30 }); }
  const m = new Motor(s, { saldo: 1e4, spread: 3 }); m.baue(4000, 40000, a); const x = JSON.stringify([m.konto, m.zu, m.pos]);
  m.baue(4000, 20000, a); m.baue(4000, 40000, a); assert.equal(JSON.stringify([m.konto, m.zu, m.pos]), x);
  assert.ok(m.zu.length > 30);
  nah(Math.round((m.konto - 1e4 - kennzahlen(m.zu, 1e4).netto) * 1e6), 0);
});
test('CSV-Formate', () => {
  const k = (f) => leseCsv(Array.from({ length: 60 }, (_, i) => f(String(i).padStart(2, '0'))).join('\n')).daten;
  const soll = Date.UTC(2024, 0, 2, 13, 5) / 6e4;
  for (const d of [
    k(m => `2024.01.02,13:${m},1.1,1.2,1.0,1.15,100`),
    k(m => `20240102 13${m}00;1.1;1.2;1.0;1.15;0`),
    k(m => `2024-01-02T13:${m}:00Z,1.1,1.2,1.0,1.15`),
    k(m => `02.01.2024 14:${m}:00.000 GMT+0100,1.1,1.2,1.0,1.15,3`),
    k(m => `2024.01.02\t13:${m}:00\t1.1\t1.2\t1.0\t1.15\t5\t0\t1`),
    k(m => `${(Date.UTC(2024, 0, 2, 13) + m * 6e4)},1.1,1.2,1.0,1.15,3`),
  ]) { assert.equal(d.t[5], soll); assert.equal(d.c[5], 1.15); assert.equal(d.t.length, 60); }
  assert.throws(() => leseCsv('a,b\n1,2'), /lesbare Kerzen/);
});
test('Indikatoren, Zeitzonen, Suche', () => {
  nah(ema([1, 2, 3, 4], 3)[3], 3); assert.equal(rsi([1, 2, 3, 4, 5], 3)[4], 100);
  assert.equal(versatzZone(Date.UTC(2026, 6, 1) / 6e4, 'Europe/Berlin'), 120); assert.equal(versatzZone(Date.UTC(2026, 0, 1) / 6e4, 'America/New_York'), -300);
  assert.equal(suche([1, 3, 5], 4), 1);
});

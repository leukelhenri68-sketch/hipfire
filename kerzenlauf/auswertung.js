// Auswertungsseite einer Sitzung
import { kennzahlen, gruppen } from './rechnen.js';
import { ort, zeitText } from './kurse.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nf = {}; export const zahl = (x, n = 2) => (nf[n] ||= new Intl.NumberFormat('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n })).format(x).replace('-', '−');
export const geld = (x, n = 2) => zahl(x, n) + ' $';
export const plus = (x, n = 2) => (x > 0 ? '+' : '') + geld(x, n);
export const art = x => x > 0 ? 'plus' : x < 0 ? 'minus' : '';
export const dauer = m => m < 60 ? Math.round(m) + ' Min.' : m < 1440 ? zahl(m / 60, 1) + ' Std.' : zahl(m / 1440, 1) + ' Tage';
const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
let filter = { seite: '', tag: '' };

export function auswertung(el, { sitzung: s, motor: m, zone, oeffne, kopiere }) {
  const alle = m.zu, noten = s.notizen || {}, tags = [...new Set(Object.values(noten).flatMap(n => n.tags || []))].sort();
  if (!tags.includes(filter.tag)) filter.tag = '';
  const tr = alle.filter(t => (!filter.seite || t.seite === +filter.seite) && (!filter.tag || noten[t.id]?.tags?.includes(filter.tag)));
  const k = kennzahlen(tr, s.saldo), loc = t => new Date(ort(t, zone) * 6e4);
  const reihen = (g, name) => { const x = Math.max(1e-9, ...g.map(a => Math.abs(a.netto))); return `<div class="reihen">${g.map(a => `<div title="${a.n} Trades, ${zahl(a.gut / a.n * 100, 0)} % Gewinner"><span>${esc(name(a.k))} <small>(${a.n})</small></span><div class="spur"><i class="${a.netto < 0 ? 'm' : 'p'}" style="width:${Math.abs(a.netto) / x * 100}%"></i></div><span class="${art(a.netto)}">${plus(a.netto, 0)}</span></div>`).join('')}</div>`; };
  const std = gruppen(tr, t => loc(t.t).getUTCHours()).sort((a, b) => a.k - b.k), wt = gruppen(tr, t => loc(t.t).getUTCDay()).sort((a, b) => (a.k + 6) % 7 - (b.k + 6) % 7);
  const su = gruppen(tr, t => noten[t.id]?.tags?.length ? noten[t.id].tags : ['ohne Setup']).sort((a, b) => b.netto - a.netto), gr = gruppen(tr, t => t.grund);
  el.innerHTML = `<section class="band"><div class="titel"><h1>${esc(s.name)}</h1><button id="a-csv" ${tr.length ? '' : 'disabled'}>Trades als CSV kopieren</button></div>
  <div class="filter"><label>Richtung<select id="a-seite"><option value="">Alle</option><option value="1">Long</option><option value="-1">Short</option></select></label><label>Setup<select id="a-tag"><option value="">Alle</option>${tags.map(t => `<option>${esc(t)}</option>`).join('')}</select></label></div>
  ${!tr.length ? `<p class="leer">${alle.length ? 'Kein Trade passt zu diesem Filter.' : 'Noch keine abgeschlossenen Trades. Öffne das Replay und handle los, die Auswertung füllt sich von selbst.'}</p>` : `
  <div class="zahlen"><div><b>${plus(k.netto, 0)}</b><span>${zahl(k.rendite, 1)} % nach ${k.n} Trades</span></div>
  ${[['Trefferquote', zahl(k.quote, 0) + ' %', `${k.gewinner} gewonnen, ${k.verlierer} verloren`], ['Profitfaktor', k.pf === Infinity ? '∞' : zahl(k.pf), 'Gewinne geteilt durch Verluste'], ['Erwartung je Trade', k.r === null ? plus(k.schnitt) : zahl(k.r) + ' R', k.r === null ? 'ohne Stop kein R' : plus(k.schnitt)], ['Größter Rückgang', zahl(k.ddP, 1) + ' %', geld(k.dd, 0)], ['Schnitt Gewinn / Verlust', `${zahl(k.gewinn, 0)} / ${zahl(k.verlust, 0)}`, `in $, bester ${plus(k.best, 0)}`], ['Haltedauer', dauer(k.dauer), `längste Verlustserie: ${k.maxSerie}`]].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><span>${c}</span></div>`).join('')}</div>
  <h2>Kontostand Trade für Trade</h2><div class="bild"><svg id="a-kurve" role="img" aria-label="Verlauf des Kontostands"></svg><div class="tipp" hidden></div></div>
  <div class="gitter"><section><h2>Nach Setup</h2>${reihen(su, x => x)}</section><section><h2>Nach Wochentag</h2>${reihen(wt, x => TAGE[x])}</section><section><h2>Nach Einstiegsstunde</h2>${reihen(std, x => x + ' Uhr')}</section><section><h2>Nach Ausstieg</h2>${reihen(gr, x => x)}</section></div>`}</section>
  ${tr.length ? `<section class="band grau"><h2>Kalender</h2><div class="gitter">${kalender(tr, loc)}</div></section><section class="band"><h2>Alle Trades</h2>${tradeTafel(tr.slice().reverse(), noten, zone, m.serie.spec.anz)}</section>` : ''}`;
  const $ = q => el.querySelector(q);
  $('#a-seite').value = filter.seite; $('#a-tag').value = filter.tag;
  for (const [q, f] of [['#a-seite', 'seite'], ['#a-tag', 'tag']]) $(q).onchange = e => { filter[f] = e.target.value; auswertung(el, { sitzung: s, motor: m, zone, oeffne, kopiere }); };
  $('#a-csv').onclick = () => kopiere(csv(tr, noten, m.serie.spec.anz), 'Trades kopiert. Du kannst sie in Excel oder Sheets einfügen.');
  el.querySelectorAll('tr[data-id]').forEach(r => r.onclick = () => oeffne(r.dataset.id));
  const sv = $('#a-kurve'); if (sv) { kurve(sv, $('.tipp'), tr, s.saldo, zone); }
}
export function tradeTafel(tr, noten, zone, anz) {
  return `<div class="scroll"><table><thead><tr><th>Einstieg</th><th>Richtung</th><th>Lots</th><th>Ein</th><th>Aus</th><th>Pips</th><th>R</th><th>Ergebnis</th><th>Grund</th><th>Setup</th></tr></thead><tbody>${tr.map(t => `<tr data-id="${esc(t.id)}"><td>${zeitText(t.t, zone, 'kurz')}</td><td>${t.seite > 0 ? 'Long' : 'Short'}</td><td>${zahl(t.lot)}</td><td>${zahl(t.ein, anz)}</td><td>${zahl(t.aus, anz)}</td><td>${zahl(t.pips, 1)}</td><td>${t.r === null ? '' : zahl(t.r)}</td><td class="${art(t.netto)}"><b>${plus(t.netto)}</b></td><td>${esc(t.grund)}</td><td>${esc((noten[t.id]?.tags || []).join(', ')) || '<button>Notiz</button>'}</td></tr>`).join('')}</tbody></table></div>`;
}
function csv(tr, noten, anz) {
  const iso = t => new Date(t * 6e4).toISOString().slice(0, 16).replace('T', ' '), q = s => `"${String(s).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
  return ['Nr;Einstieg (UTC);Ausstieg (UTC);Richtung;Lots;Ein;Aus;Stop;Ziel;Pips;R;Ergebnis USD;Grund;Setup;Notiz', ...tr.map(t => [t.id, iso(t.t), iso(t.tz), t.seite > 0 ? 'Long' : 'Short', t.lot, t.ein.toFixed(anz), t.aus.toFixed(anz), t.sl?.toFixed(anz) ?? '', t.tp?.toFixed(anz) ?? '', t.pips.toFixed(1), t.r?.toFixed(2) ?? '', t.netto.toFixed(2)].map(x => typeof x === 'string' && /^-?[\d.]+$/.test(x) ? x.replace('.', ',') : String(x).replace(/^(\d+)\.(\d+)$/, '$1,$2')).concat([t.grund, q((noten[t.id]?.tags || []).join(', ')), q(noten[t.id]?.text || '')]).join(';'))].join('\n');
}
function kalender(tr, loc) {
  const tage = new Map(gruppen(tr, t => loc(t.tz).toISOString().slice(0, 10)).map(g => [g.k, g])), monate = [...new Set([...tage.keys()].map(k => k.slice(0, 7)))].sort().slice(-6);
  return monate.map(mo => { const [j, m] = mo.split('-').map(Number), vor = (new Date(Date.UTC(j, m - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(j, m, 0)).getUTCDate(), sum = [...tage].filter(([k]) => k.startsWith(mo)).reduce((s, [, g]) => s + g.netto, 0);
    return `<section><p><b>${new Date(Date.UTC(j, m - 1, 1)).toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</b> <span class="${art(sum)}">${plus(sum, 0)}</span></p><div class="kal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(t => `<div class="w">${t}</div>`).join('')}${'<div class="o"></div>'.repeat(vor)}${Array.from({ length: n }, (_, i) => { const g = tage.get(`${mo}-${String(i + 1).padStart(2, '0')}`); return `<div class="${g ? g.netto >= 0 ? 'gp' : 'gm' : ''}"${g ? ` title="${g.n} Trades, ${plus(g.netto)}"` : ''}>${i + 1}${g ? `<b>${zahl(g.netto, 0)}</b>` : ''}</div>`; }).join('')}</div></section>`; }).join('');
}
let ro;
function kurve(sv, tipp, tr, start, zone) {
  const w = [start]; for (const t of tr) w.push(w.at(-1) + t.netto);
  const male = () => {
    const W = sv.clientWidth, H = 280, L = 62, R = 8, lo0 = Math.min(...w), hi0 = Math.max(...w), r = hi0 - lo0 || 1, lo = lo0 - r * .08, hi = hi0 + r * .08;
    if (!W) return;
    const X = i => L + i / (w.length - 1) * (W - L - R), Y = v => 8 + (hi - v) / (hi - lo) * (H - 36), roh = (hi - lo) / 4, z = 10 ** Math.floor(Math.log10(roh)), st = [1, 2, 5, 10].map(x => x * z).find(x => x >= roh), ti = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) ti.push(v);
    const d = w.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    sv.innerHTML = ti.map(v => `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--raster)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${zahl(v, st < 1 ? 2 : 0)}</text>`).join('') + `<line x1="${L}" x2="${W}" y1="${Y(start)}" y2="${Y(start)}" stroke="var(--leise)" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><text x="${L}" y="${H - 6}">Start</text><text x="${W - R}" y="${H - 6}" text-anchor="end">Trade ${tr.length}</text><g hidden><line y1="0" y2="${H - 28}" stroke="var(--leise)"/><circle r="5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/></g>`;
    const g = sv.querySelector('g'); g.style.display = 'none';
    sv.onpointermove = e => { const i = Math.max(0, Math.min(w.length - 1, Math.round((e.clientX - sv.getBoundingClientRect().left - L) / (W - L - R) * (w.length - 1)))); g.style.display = ''; g.firstChild.setAttribute('x1', X(i)); g.firstChild.setAttribute('x2', X(i)); g.lastChild.setAttribute('cx', X(i)); g.lastChild.setAttribute('cy', Y(w[i])); tipp.hidden = false; tipp.textContent = `${geld(w[i], 0)}${i ? `, Trade ${i}: ${plus(tr[i - 1].netto)} am ${zeitText(tr[i - 1].tz, zone, 'kurz')}` : ', Start'}`; tipp.style.left = Math.max(0, Math.min(W - tipp.offsetWidth, X(i) - tipp.offsetWidth / 2)) + 'px'; };
    sv.onpointerleave = () => { g.style.display = 'none'; tipp.hidden = true; };
  };
  ro?.disconnect(); ro = new ResizeObserver(male); ro.observe(sv);
}

// Controller: Xbox, PlayStation, Switch und Verwandte. Liest in jedem Bild, was gedrückt ist, kennt die Namen der Knöpfe, rüttelt und führt durch die Menüs
{
  // Reihenfolge wie im Browser: unten, rechts, links, oben, Schultern, Auslöser, zwei kleine in der Mitte, Sticks, Steuerkreuz
  const F = {
    xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu'],
    ps: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options'],
    switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'Minus', 'Plus'] };
  const REST = ['L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home'];
  const art = id => /xbox|x-box|xinput|045e|microsoft/i.test(id) ? 'xbox' : /054c|sony|playstation|dualshock|dualsense|^wireless controller/i.test(id) ? 'ps' : /057e|nintendo|switch|joy-?con|^pro controller/i.test(id) ? 'switch' : 'xbox';
  W.PADT = { xbox: 'Xbox controller', ps: 'PlayStation controller', switch: 'Switch controller' };
  W.padName = (k, b) => F[k][b] || REST[b - 10] || '–';
  // Zeichen für einen Knopf: runde Farbknöpfe, eckige Schultertasten, Steuerkreuz mit hellem Arm
  const FORM = ['M7 7l10 10M17 7L7 17', 'M12 5.5a6.500 6.500 0 1 0 .01 0z', 'M6.500 6.500h11v11h-11z', 'M12 5.500l7 12H5z'], ARM = ['M9 2h6v6l-3 3-3-3z', 'M9 22h6v-6l-3-3-3 3z', 'M2 9h6l3 3-3 3H2z', 'M22 9h-6l-3 3 3 3h6z'];
  W.padKey = (k, b) => { const e = document.createElement('b'), txt = typeof b == 'string', kr = b > 11 && b < 16; e.className = 'pk ' + (txt ? '' : b < 4 ? `r ${k} k${b}` : kr ? 'r d' : ''); if (txt) { e.textContent = b; return e; }
    if (b < 4 && k == 'ps') e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FORM[b]}"/></svg>`; else if (kr) e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ARM.map((d, i) => `<path d="${d}"${i == b - 12 ? ' class="v"' : ''}/>`).join('')}</svg>`; else e.textContent = W.padName(k, b);
    e.setAttribute('role', 'img'); e.setAttribute('aria-label', W.padName(k, b)); return e; };

  // ---- Lesen ----
  const wert = q => q == null ? 0 : typeof q == 'number' ? q : q.value > 0 && q.value < 1 ? q.value : q.pressed ? 1 : q.value || 0;
  // Ohne Standardbelegung (Firefox unter Linux, alte USB-Controller) liegen Auslöser und Steuerkreuz auf Achsen
  const lesen = (g, seen) => { const A = g.axes, B = g.buttons, v = i => wert(B[i]), a = i => A[i] || 0, S = { a: [a(0), a(1), a(2), a(3)], b: Array.from({ length: 17 }, (_, i) => v(i)) }; if (g.mapping == 'standard' || A.length < 6) return S;
    if (A.length > 9) { const h = a(9), on = h && Math.abs(h) <= 1.01, w = on ? Math.round((h + 1) * 3.5) : -1, d = (...L) => L.includes(w) ? 1 : 0; return { a: [a(0), a(1), a(2), a(5)], b: [v(1), v(2), v(0), v(3), v(4), v(5), v(6), v(7), v(8), v(9), v(10), v(11), d(7, 0, 1), d(3, 4, 5), d(5, 6, 7), d(1, 2, 3), v(12)] }; }
    const T = i => { if (a(i) < -.5) seen[i] = 1; return seen[i] ? (a(i) + 1) / 2 : 0; }, kr = [a(7) < -.5, a(7) > .5, a(6) < -.5, a(6) > .5].map(Number), P = art(g.id) == 'ps' ? [0, 1, 3, 2, 4, 5, 8, 9, 11, 12, 10] : [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 8], p = P.map(v);
    return { a: [a(0), a(1), a(3), a(4)], b: [...p.slice(0, 6), T(2), T(5), ...p.slice(6, 10), ...kr, p[10]] }; };
  const tot = (x, y, t) => { const l = Math.hypot(x, y), m = l < t ? 0 : Math.min(1, (l - t) / (.94 - t)) / l; return [x * m, y * m]; };

  // on: gerade in Gebrauch, there: angeschlossen, shut: der Browser sperrt Controller auf dieser Seite, weg: eben abgezogen
  W.pad = () => {
    const P = { on: false, there: false, shut: false, weg: false, kind: 'xbox', lx: 0, ly: 0, rx: 0, ry: 0, b: new Array(17).fill(false), dn: [], up: [], act: false }; let nr = -1, g = null, n = 0, seen = {}, ruhe = false, rT = 0, rS = 0;
    try { if ('gamepadInputEmulation' in navigator) navigator.gamepadInputEmulation = 'gamepad'; } catch {}
    addEventListener('gamepadconnected', () => { n = 3; });
    const laut = q => q.buttons.some(b => wert(b) > .5) || (q.mapping == 'standard' && ruhe && Math.hypot(q.axes[0], q.axes[1]) > .6);
    P.read = t => {
      P.dn.length = P.up.length = 0; P.act = P.weg = false; if (!P.there && (n = (n + 1) % 4)) return;
      let L = []; try { L = Array.from(navigator.getGamepads?.() || []).filter(q => q && q.connected !== false); P.shut = false; } catch { P.shut = true; }
      let q = L.find(q => q.index == nr); if (!q || !laut(q)) q = L.find(q => q.index != nr && laut(q)) || q || L.find(q => q.mapping == 'standard');
      if (!q) { if (P.there) { P.there = false; P.weg = true; for (let i = 0; i < 17; i++) if (P.b[i]) { P.b[i] = false; P.up.push(i); } P.lx = P.ly = P.rx = P.ry = 0; nr = -1; g = null; } return; }
      if (q.index != nr || !P.there) { nr = q.index; seen = {}; ruhe = false; P.kind = art(q.id || ''); } g = q; P.there = true; const S = lesen(q, seen);
      for (let i = 0; i < 17; i++) { const v = S.b[i], w = P.b[i]; P.b[i] = v > (w ? .25 : i == 6 || i == 7 ? .35 : .5); if (P.b[i] != w) (w ? P.up : P.dn).push(i); }
      [P.lx, P.ly] = tot(S.a[0], S.a[1], t); [P.rx, P.ry] = tot(S.a[2], S.a[3], t); const l = Math.max(Math.hypot(P.lx, P.ly), Math.hypot(P.rx, P.ry)); if (l < .3) ruhe = true; if (!ruhe) P.lx = P.ly = P.rx = P.ry = 0; P.act = P.dn.length > 0 || (ruhe && l > .4); };
    // Ein kräftiger Stoß wird von schwächeren nicht abgelöst, solange er läuft
    P.rumble = (s, w, ms) => { s = Math.min(1, Math.max(0, s)); w = Math.min(1, Math.max(0, w)); const t = performance.now(), k = Math.max(s, w); if (!g || (t < rT && k < rS * .8)) return; rT = t + ms; rS = k; try { const v = g.vibrationActuator; (v?.playEffect ? v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: s, weakMagnitude: w }) : g.hapticActuators?.[0]?.pulse?.(k, ms))?.catch?.(() => {}); } catch {} };
    P.name = b => W.padName(P.kind, b); P.key = b => W.padKey(P.kind, b); return P;
  };

  // ---- Menüs ----
  // Steuerkreuz und linker Stick wandern von Feld zu Feld, A wählt, B geht zurück, Schultertasten blättern, der rechte Stick rollt die Seite.
  // o: root() offene Tafel, first(r) Startfeld, wait(r) Sekunden ohne Auswahl, cross(r) nur Steuerkreuz, back/menu/y/side/moved(r) Folgen
  W.padMenu = o => {
    let R = null, cur = null, cx = 0, cy = 0, zu = 0, rep = 0, dir = -1, frei = false, weg = []; const mem = new Map();
    const box = e => e.closest('label') || e, rc = e => box(e).getBoundingClientRect(), sicht = e => e.isConnected && !e.disabled && e.getClientRects().length > 0, felder = () => [...R.querySelectorAll('button,input,a[href]')].filter(e => sicht(e) && getComputedStyle(e).visibility != 'hidden');
    // Viele Listen bauen sich nach einem Druck neu: dann gilt dieselbe Stelle im Baum, sonst das nächste Feld
    const merk = () => { const q = rc(cur); cx = q.left + q.width / 2; cy = q.top + q.height / 2; weg = []; for (let e = cur; e && e != R; e = e.parentElement) weg.unshift([...e.parentElement.children].indexOf(e)); };
    const set = e => { if (cur) box(cur).classList.remove('pf'); cur = e || null; if (!cur) return; box(cur).classList.add('pf'); mem.set(R, cur); box(cur).scrollIntoView({ block: 'nearest', inline: 'nearest' }); merk(); };
    const nah = () => { const t = weg.reduce((e, i) => e?.children[i], R); if (t && t != R && /^(BUTTON|INPUT|A)$/.test(t.tagName) && sicht(t)) return t; let b = null, s = 1e9; for (const e of felder()) { const q = rc(e), d = Math.hypot(q.left + q.width / 2 - cx, (q.top + q.height / 2 - cy) * 1.4); if (d < s) { s = d; b = e; } } return b; };
    // Nächstes Feld in einer Richtung: kurzer Weg zählt, seitlicher Versatz zählt dreifach
    const go = d => { o.moved?.(R); if (!cur) return set(o.first?.(R) || felder()[0]); const q = rc(cur), h = d > 1, v = d % 2 ? 1 : -1; if (h && cur.type == 'range') { const s = Math.max(1, Math.round((cur.max - cur.min) / 28)); cur.value = +cur.value + v * s; cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
      const luecke = (a, b, c, e) => Math.max(0, c - b, a - e); let best = null, bs = 1e9; for (const e of felder()) { if (e == cur) continue; const p = rc(e), m = h ? (p.left + p.width / 2 - q.left - q.width / 2) * v : (p.top + p.height / 2 - q.top - q.height / 2) * v, w = h ? (v > 0 ? p.left - q.right : q.left - p.right) : v > 0 ? p.top - q.bottom : q.top - p.bottom; if (m < 3 || w < -Math.min(h ? p.width : p.height, h ? q.width : q.height) * .5) continue; const s = h ? luecke(q.top, q.bottom, p.top, p.bottom) : luecke(q.left, q.right, p.left, p.right), a = h ? Math.abs(p.top + p.height / 2 - q.top - q.height / 2) : Math.abs(p.left + p.width / 2 - q.left - q.width / 2), k = Math.max(0, w) + s * 3 + a * .15; if (h && s > 40 && !o.weit?.(R)) continue; if (k < bs) { bs = k; best = e; } } if (best) { set(best); o.tick?.(); } else if (!h) R.scrollTop += v * 120; };
    const druck = () => { if (!cur) return; if (cur.type == 'text') { cur.focus(); cur.select?.(); return; } cur.click(); };
    const step = (dt, P, stumm) => { const r = o.root(); if (r !== R) { if (cur) box(cur).classList.remove('pf'); cur = null; R = r; frei = false; dir = -1; zu = r ? o.wait?.(r) || 0 : 0; if (r) { const a = mem.get(r); set(a && sicht(a) && !o.neu?.(r) ? a : o.first?.(r) || felder()[0]); } } if (!r) return false; if (zu > 0) zu -= dt; if (cur && !sicht(cur)) { box(cur).classList.remove('pf'); cur = null; set(nah()); } else if (!cur) set(o.first?.(r) || felder()[0]); else if (!box(cur).classList.contains('pf')) box(cur).classList.add('pf');
      let d = P.b[12] ? 0 : P.b[13] ? 1 : P.b[14] ? 2 : P.b[15] ? 3 : -1; if (d < 0 && !o.cross?.(r) && Math.hypot(P.lx, P.ly) > (dir < 0 ? .55 : .35)) d = Math.abs(P.lx) > Math.abs(P.ly) ? (P.lx < 0 ? 2 : 3) : P.ly < 0 ? 0 : 1; if (!frei) { if (d < 0 || P.dn.some(i => i > 11 && i < 16)) frei = true; else d = -1; } if (stumm) { dir = d; rep = .5; return true; }
      if (d != dir) { dir = d; rep = .36; if (d >= 0) go(d); } else if (d >= 0 && (rep -= dt) < 0) { rep = .1; go(d); }
      if (Math.abs(P.ry) > .1) { r.scrollTop += P.ry * Math.abs(P.ry) * 1500 * dt; if (cur) merk(); }
      for (const i of P.dn) { if (o.root() !== R) break; if (i == 1) { if (/^(INPUT)$/.test(document.activeElement?.tagName) && document.activeElement.type == 'text') document.activeElement.blur(); else o.back?.(r); } else if (i == 9) o.menu?.(r); else if (i == 4 || i == 5) { o.moved?.(r); o.side?.(r, i == 4 ? -1 : 1); } else if (zu > 0) continue; else if (i == 0) { if (cur && !sicht(cur)) set(nah()); druck(); } else if (i == 3) o.y?.(r); } return true; };
    return { step, set, get cur() { return cur; }, get root() { return R; }, aus: () => { if (cur) box(cur).classList.remove('pf'); cur = null; R = null; } };
  };
}

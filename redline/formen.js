// Redline Riot – eigene Silhouette je Auto. Arbeitet in den Koordinaten des Grundmodells, bevor cars.js Radstand, Breite und Höhe streckt.
// sil  = Dachlinie: [[z, Höhe dazu], …]   kab = Kabine nach vorn (+) oder hinten (−)   tun = Mitte hinten abgesenkt (Strebenheck)   ein = Kabine oben schmaler
// hai  = Nasenoberkante vor (+) oder zurück (−)   pf = Nase zur Mitte hin spitz   nh = Nase höher oder tiefer
// bl   = Flächen in Wagenfarbe: d Dach, h Haubeneinsatz, s Seite unten, e Ecken hinten, v Ecken vorn
// gz   = Heckscheibe endet bei z, dahinter Blech   blind = kein hinteres Seitenfenster
{
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // Obere Linie des Grundmodells in der Mitte
  const T0 = [[-1.95, .80], [-1.9, .821], [-1.75, .956], [-1.6, 1.007], [-1.45, 1.036], [-1.3, 1.06], [-1, 1.10], [-.7, 1.128], [-.4, 1.146], [-.1, 1.149], [.2, 1.135], [.5, 1.093], [.8, 1.018], [1.1, .958], [1.4, .905], [1.7, .835], [2, .77], [2.15, .71], [2.3, .64], [2.45, .5]];
  // Weiche Kurve durch Stützpunkte (monotone kubische Hermite), als Tabelle
  const Z0 = -2.1, Z1 = 2.6, N = 940, DZ = (Z1 - Z0) / N;
  const kurve = P => { const n = P.length, d = [], m = [], T = new Float32Array(N + 2); for (let i = 0; i + 1 < n; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) m.push(i == 0 ? d[0] : i == n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); for (let j = 0, i = 0; j < N + 2; j++) { const z = Z0 + j * DZ; if (z <= P[0][0]) { T[j] = P[0][1]; continue; } if (z >= P[n - 1][0]) { T[j] = P[n - 1][1]; continue; } while (z > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (z - P[i][0]) / h, a = t * t, b = a * t; T[j] = (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; } return z => { const f = Math.min(N, Math.max(0, (z - Z0) / DZ)), i = f | 0; return T[i] + (T[i + 1] - T[i]) * (f - i); }; };
  const top = kurve(T0);
  W.form = s => { if (!s.sil && !s.kab && !s.tun && !s.ein && !s.hai && !s.pf && !s.nh) return null; const S = s.sil ? kurve([...s.sil].sort((a, b) => a[0] - b[0])) : () => 0, kab = s.kab || 0, tun = s.tun || 0, ein = s.ein || 0, hai = s.hai || 0, pf = s.pf || 0, nh = s.nh || 0;
    return (x, y, z, o) => { const a = Math.abs(x), t = top(z), rd = sm(.70, .88, a), yb = .52 + .22 * rd, g = sm(yb, Math.max(t - .02, yb + .15), y), h = S(z); let Y = y + h * g * (h < 0 ? 1 - .55 * rd * sm(.9, 1.3, Math.abs(z + .1)) : 1), X = x, Zz = z;
      if (tun) Y -= tun * sm(.50, .36, a) * sm(.86, t - .03, y) * sm(-.48, -.86, z) * sm(-1.82, -1.45, z);
      if (ein) X *= 1 - ein * sm(.92, 1.10, y) * sm(-1.7, -1, z) * sm(1.5, .8, z);
      if (kab) Zz += kab * sm(-1.88, -.5, z) * sm(2.02, 1.28, z) * Math.max(sm(.87, .98, y), sm(.90, .70, a) * sm(.42, .62, y));
      if (z > 1.6) { const q = sm(1.9, 2.4, z), rs = 1 - .75 * sm(.55, .95, a); /* Nase: oben vor (Hai) oder zurück, in der Mitte spitzer (Pfeil), Spitze höher oder tiefer; die Ecken bleiben ruhig */ if (hai) Zz += hai * q * rs * (Math.min(.75, y) - .42) / .3; if (pf) Zz += pf * sm(1.65, 2.35, z) * (1 - sm(0, .95, a)) * 1.5; if (nh) Y += nh * q * sm(.14, .5, y); }
      o[0] = X; o[1] = Y; o[2] = Zz; }; };
  const schnittZ = (m, zc) => { /* Dreieck an der Ebene z = zc teilen: vorn bleibt Glas, hinten wird Blech */ const S = BINs(), A = { p: [], q: [], i: [] }, B = { p: [], q: [], i: [] }, c = zc * S;
    const hol = i => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], m.q[i * 4], m.q[i * 4 + 1], m.q[i * 4 + 2], m.q[i * 4 + 3]], setz = (T, P) => { const o = T.p.length / 3; for (const v of P) { T.p.push(v[0], v[1], v[2]); T.q.push(v[3], v[4], v[5], v[6]); } for (let k = 1; k + 1 < P.length; k++) T.i.push(o, o + k, o + k + 1); };
    for (let k = 0; k < m.i.length; k += 3) { const P = [hol(m.i[k]), hol(m.i[k + 1]), hol(m.i[k + 2])], oben = P.reduce((a, v) => a + Math.abs(v[4]) - Math.abs(v[3]), 0) > 0; if (!oben || P.every(v => v[2] >= c)) { setz(A, P); continue; } if (P.every(v => v[2] <= c)) { setz(B, P); continue; } const V = [], H = []; for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; (a[2] >= c ? V : H).push(a); if ((a[2] >= c) != (b[2] >= c)) { const f = (c - a[2]) / (b[2] - a[2]), n = a.map((x, j) => x + (b[j] - x) * f); V.push(n); H.push(n); } } setz(A, V); setz(B, H); }
    const fertig = T => ({ ...m, k: T.p.length / 3, p: T.p, q: T.q, i: T.i }); return [fertig(A), fertig(B)]; };
  let SK = 4000; const BINs = () => SK;
  // Glasteile eines Autos: liefert [Glas, Blech|null]
  W.scheiben = (m, s, S) => { SK = S; let g = m, b = null; if (s.gz != null) [g, b] = schnittZ(m, s.gz); if (s.blind) { const V = [], H = []; for (let k = 0; k < g.i.length; k += 3) { const t = [g.i[k], g.i[k + 1], g.i[k + 2]], seit = t.reduce((a, i) => a + Math.abs(g.q[i * 4]) - Math.abs(g.q[i * 4 + 1]), 0) > 0, z = t.reduce((a, i) => a + g.p[i * 3 + 2], 0) / 3 / S; (seit && z < -.46 ? H : V).push(...t); } const o = b || { ...m, k: 0, p: [], q: [], i: [] }, n = o.k; for (const i of H) { o.p.push(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]); o.q.push(g.q[i * 4], g.q[i * 4 + 1], g.q[i * 4 + 2], g.q[i * 4 + 3]); } H.forEach((_, i) => o.i.push(n + i)); o.k = n + H.length; b = o; g = { ...g, i: V }; } return [g, b && b.k ? b : null]; };
  // Zweitfarbe-Flächen des Grundmodells nach Wunsch in Wagenfarbe (0); x, y, z in Metern
  W.flaeche1 = (s, x, y, z) => { const b = s.bl || ''; return y > 1.06 ? (b.includes('d') ? 0 : 1) : z > 1.4 && y > .6 ? (b.includes('h') ? 0 : 1) : z > 1.7 ? (b.includes('v') ? 0 : 1) : z < -1.5 ? (b.includes('e') ? 0 : 1) : y < .6 && x * x > .25 ? (b.includes('s') ? 0 : 1) : 1; };
}

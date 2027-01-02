// Rennstrecken. New York: echte Straßen (OpenStreetMap), Ecken gerundet. Alpen: die Landstraße aus world.js.
{
const { V, clamp, mix } = W;
// Eckpunkte [x, z, Kurvenradius]
const NY = {
  times: [[-712, -667, 25], [-712, 1345, 25], [-127, 1345, 25], [-127, -667, 25]],
  west: [[-2094, -1705, 26], [-2094, -1000, 300], [-2106, -600, 200], [-2036, -290, 200], [-2016, 300, 300], [-2020, 520, 200], [-2092, 780, 200], [-2093, 1343, 26], [-127, 1345, 25], [-127, -667, 25], [-950, -668, 30], [-1518, -1640, 50], [-1580, -1705, 26]],
  park: [[-127.6, -496, 25], [-125.6, -1180, 300], [-123, -2278, 25], [496.3, -2277.2, 25], [495.2, -1200, 300], [493, -495.6, 25]],
  cross: [[-987, 460.8, 25], [-284, 462.4, 300], [709, 464.5, 25], [707, 1667.8, 25], [-52, 1666.9, 300], [-987.8, 1665, 25]]
};
const poly = (P, step) => { const n = P.length, o = [], C = P.map(([x, z, r], i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], la = Math.hypot(a[0] - x, a[1] - z), lb = Math.hypot(b[0] - x, b[1] - z), ux = (a[0] - x) / la, uz = (a[1] - z) / la, wx = (b[0] - x) / lb, wz = (b[1] - z) / lb, al = Math.acos(clamp(ux * wx + uz * wz, -1, 1)), t = Math.min(r / Math.tan(al / 2), la * .48, lb * .48); return { x, z, ux, uz, wx, wz, t, al }; });
  const raw = []; for (const c of C) { const A = [c.x + c.ux * c.t, c.z + c.uz * c.t], B = [c.x + c.wx * c.t, c.z + c.wz * c.t], r = c.t * Math.tan(c.al / 2), bx = c.ux + c.wx, bz = c.uz + c.wz, bl = Math.hypot(bx, bz) || 1, h = r / Math.sin(c.al / 2), mx = c.x + bx / bl * h, mz = c.z + bz / bl * h; let a0 = Math.atan2(A[1] - mz, A[0] - mx), a1 = Math.atan2(B[1] - mz, B[0] - mx), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); const k = Math.max(2, Math.ceil(Math.abs(da) * r)); if (r > 5000 || !isFinite(r)) { raw.push([c.x, c.z]); continue; } for (let i = 0; i <= k; i++) { const a = a0 + da * i / k; raw.push([mx + Math.cos(a) * r, mz + Math.sin(a) * r]); } }
  return raw; };
// gleichmäßig neu abtasten
const even = (raw, closed, step) => { const P = closed ? [...raw, raw[0]] : raw, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], n = Math.round(T / step), o = []; for (let i = 0, k = 0; i < (closed ? n : n + 1); i++) { const s = i * T / n; while (k < L.length - 2 && L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1); o.push(P[k].map((v, m) => mix(v, P[k + 1][m], f))); } return o; };
W.UMRISS = {"times":"M14.2 4.9L14.2 39.6L14.7 40L25.3 40L25.8 39.5L25.8 0.4L25.3 0L14.5 0L14.2 0.4L14.2 4.8Z","west":"M7.2 1.4L7 14.3L7.9 18.6L8.2 26.3L8.1 29.2L7.2 32.8L7.2 39.8L32.6 40L33 39.6L32.9 13.7L22.2 13.6L14.8 0.9L14 0.1L7.5 0L7.2 1.3Z","fifth":"M25.8 5.7L25.8 39.6L25.3 40L14.7 40L14.2 39.5L14.2 0.4L14.7 0L25.5 0.1L25.8 0.5L25.8 5.6Z","park":"M13 35.8L13.3 0.1L26.4 0L26.9 0.3L27 24.2L26.7 39.9L13.4 40L13 39.5L13 35.9Z","cross":"M4.4 5.8L39.8 6L40 33.7L39.4 34.2L0.6 34.2L0 33.6L0 6.3L0.5 5.8L4.3 5.8Z","cliff":"M30.9 1.5L29.4 0.8L25.6 0L21.9 0.2L18.4 1.1L14.9 3.3L11.1 7.9L9.1 14.6L8.4 19.1L8.6 22.1L9.3 25.6L11 29.1L15.4 34.3L20 36.1L24.2 39.8L24.6 40L31.6 1.9L30.9 1.5","valley":"M7.7 37.8L9 38.7L12.3 39.9L16.2 40L18.2 39.6L23.1 37.5L28.1 32.5L29 30.5L30.3 28.6L32.8 22.6L33.1 17.9L32.7 15.1L31.4 10.7L29.3 7.5L26.9 4.7L23.6 2.5L18.9 0.9L17.4 0L6.9 37.4L7.6 37.8","tour":"M38.6 26.8L39.7 24L39.5 18.5L38.3 14.2L36.5 11.3L34.6 8.9L31.7 7L26.8 5.2L23.9 3.6L22.4 2.1L20.6 1L16.3 0L10.1 0.8L6.3 3.2L2.5 8.1L1 13.2L0.2 17.8L1.2 24.2L2.9 27.5L6.7 31.9L11.1 33.8L15.1 37.2L16.8 37.8L18.5 38.9L21.7 40L25.5 39.9L30.5 38L35.2 33.6L37.3 30L38.6 26.9Z","down":"M23.9 39.6L20.1 36.2L15.4 34.3L11 29.1L9.3 25.6L8.6 22.1L8.4 19.1L9.2 14.4L11.2 7.9L14.9 3.3L18.5 1L21.9 0.2L25.7 0L29.5 0.8L31.6 1.9L24.6 40L24 39.6","ocean":"M7.9 6.9L4.7 7.4L2.6 9.1L2 10.4L2.2 13.4L0.5 15.5L0.1 16.5L0.3 18.9L3.3 21.5L3.8 24.3L4.4 25.2L10.1 27.4L12.6 29.8L13.9 30.6L24.2 33L28.6 33.5L32.9 33.5L36.5 32.9L40 31.8L8.6 6.5L7.9 6.9","skyway":"M33.7 37.9L35.6 33.9L38.7 30.9L39.7 28.7L39.9 26L38.2 22.3L39.5 18.8L39.6 17.2L38.6 13.5L35.6 10.6L33.9 6.8L31.9 4.6L29.3 2.8L26.7 2.1L18.4 1.4L12.7 2.7L8.1 1.9L5.6 2.5L3.6 3.6L1.2 7.1L0 8.2L33.1 38.6L33.7 37.9","strip":"M39.2 32.2L35.7 33.1L31.7 33.5L27.5 33.4L23.4 32.8L13.9 30.6L12.6 29.8L10.1 27.4L4.5 25.2L3.8 24.3L3.4 21.6L0.6 19.3L0 17.3L0.4 15.7L2.2 13.3L2.1 9.8L3.2 8.4L4.8 7.4L7.4 7.1L8.6 6.5L40 31.8L39.2 32.2","lagoon":"M17.9 34.2L21.6 34.8L25.2 35L28.7 34.6L31.7 33.8L33.5 32.7L35.1 31.3L37 27.9L39.5 25.1L40 22.5L38.7 19.8L39.7 16.9L39.3 14.1L36.9 11.4L35 8L33.1 6.4L31.3 5.7L25.1 5L21 6L18 5.4L15.9 5.8L14.1 6.8L12 9.7L8.9 11.4L6.4 13.6L3.4 14.2L1.7 15.9L1.8 18.7L0.2 20.8L0 22.5L0.5 23.7L2.7 25.4L3.3 28.1L4.5 28.8L8.1 30.1L11 32.5L17.9 34.2Z"};
W.COURSES = [
  { id: 'times', map: 'city', n: 'Times Square Loop', d: 'Seventh Avenue, 34th Street, Fifth Avenue, Central Park South', pts: NY.times, closed: 1, start: 260 },
  { id: 'west', map: 'city', n: 'West Side Blitz', d: 'Flat out down the Hudson, then right through Midtown', pts: NY.west, closed: 1, start: 120 },
  { id: 'fifth', map: 'city', n: 'Midtown Reverse', d: 'Times Square Loop the other way round', pts: [...NY.times].reverse(), closed: 1, start: 300 },
  { id: 'park', map: 'city', n: 'Park Side Sprint', d: 'Up Fifth along Central Park, back down Third', pts: NY.park, closed: 1, start: 200 },
  { id: 'cross', map: 'city', n: 'Crosstown', d: '45th Street across town, back along 30th', pts: NY.cross, closed: 1, start: 200 },
  { id: 'cliff', map: 'land', n: 'Cliff Run', d: 'Sprint along the rock faces and the lake', a: 640, b: 1640, closed: 0, start: 80 },
  { id: 'valley', map: 'land', n: 'Valley Sprint', d: 'Meadows, pine woods, a village and very long straights', a: 1660, b: 2640, closed: 0, start: 80 },
  { id: 'tour', map: 'land', n: 'Grand Alpine Tour', d: 'Thirteen kilometres, once around the whole valley', a: 60, b: 2140, closed: 1, start: 60 },
  { id: 'down', map: 'land', n: 'Pass Descent', d: 'Cliff Run from the other end, fast and blind', a: 640, b: 1640, rev: 1, closed: 0, start: 80 },
  { id: 'ocean', map: 'isle', n: 'Ocean Drive', d: 'Three island bridges, then flat out past the beach hotels', a: 2242, b: 3708, closed: 0, start: 80 },
  { id: 'skyway', map: 'isle', n: 'Skyway Coast', d: 'Sea cliffs, jungle and a kilometre of cable bridge', a: 540, b: 2070, closed: 0, start: 80 },
  { id: 'strip', map: 'isle', n: 'Sunset Strip', d: 'Out of town and over the lagoon, neon behind you', a: 2242, b: 3708, rev: 1, closed: 0, start: 80 },
  { id: 'lagoon', map: 'isle', n: 'Island Grand Loop', d: 'Thirteen kilometres around the volcano', a: 0, b: 0, closed: 1, start: 60 }
];
const LP = ['times', 'west', 'park', 'cross'];
W.cityPts = LP.flatMap(k => even(poly(NY[k]), 1, 14));
W.cityLoops = LP.map(k => even(poly(NY[k]), 1, 4)); W.citySegs = W.cityLoops.flat();
{ const G = new Map(); for (const p of W.citySegs) { const k = Math.floor(p[0] / 40) * 4096 + Math.floor(p[1] / 40); (G.get(k) || G.set(k, []).get(k)).push(p); } W.onTrack = (x, z, m) => { const a = Math.floor(x / 40), b = Math.floor(z / 40); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of G.get((a + i) * 4096 + b + j) || []) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < m * m) return true; return false; }; }
W.course = id => { const c = W.COURSES.find(c => c.id == id), city = c.map == 'city', ST = 2; let P;
  if (city) P = even(poly(c.pts), 1, ST).map(([x, z]) => [x, 3.26, z]);
  else { const R = W.road, isle = c.map == 'isle', raw = isle ? W.inselBahn(c) : []; if (!isle) { for (let u = c.a; u < c.b; u++) { const p = R.pos(u); raw.push([p.x, p.z, p.y]); } if (c.rev) raw.reverse(); } P = even(raw, c.closed, ST).map(([x, z, y]) => [x, y + .1, z]); for (let q = 0; q < 6; q++) P = P.map((p, i) => { const n = P.length, a = P[c.closed ? (i + n - 3) % n : Math.max(0, i - 3)], b = P[c.closed ? (i + 3) % n : Math.min(n - 1, i + 3)]; return i < 3 && !c.closed || i > n - 4 && !c.closed ? p : [p[0] * .5 + (a[0] + b[0]) * .25, p[1] * .5 + (a[1] + b[1]) * .25, p[2] * .5 + (a[2] + b[2]) * .25]; }); }
  const n = P.length, cl = c.closed, w = i => cl ? (i % n + n) % n : clamp(i, 0, n - 1), K = new Float32Array(n), T = [], S = new Float32Array(n + 1); let L = 0;
  for (let i = 0; i < n; i++) { const a = P[w(i - 1)], b = P[w(i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, g = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); T.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]); }
  for (let i = 0; i < n; i++) { S[i] = L; const b = P[w(i + 1)]; L += Math.hypot(b[0] - P[i][0], b[2] - P[i][2]); } S[n] = L; const step = L / (cl ? n : n - 1);
  // Krümmung: positiv = Rechtskurve (d wächst nach rechts)
  for (let i = 0; i < n; i++) { const a = T[w(i - 2)], b = T[w(i + 2)]; K[i] = (a[0] * b[2] - a[2] * b[0]) / (4 * step); } const K1 = K.slice(); for (let i = 0; i < n; i++) { let s = 0; for (let k = -3; k <= 3; k++) s += K1[w(i + k)]; K[i] = s / 7; }
  const o = { ...c, city, isle: c.map == 'isle', P, T, K, L, n, step, hw: city ? 8.8 : 7.6 };
  const ix = s => { let f = s / step; if (cl) f = (f % n + n) % n; else f = clamp(f, 0, n - 1.001); const i = f | 0; return [i, w(i + 1), f - i]; };
  o.k = s => { const [i, j, f] = ix(s); return K[i] + (K[j] - K[i]) * f; };
  o.at = (s, d = 0, y = 0, out = V(0, 0, 0)) => { const [i, j, f] = ix(s), a = P[i], b = P[j], t = T[i], u = T[j], tx = t[0] + (u[0] - t[0]) * f, tz = t[2] + (u[2] - t[2]) * f, l = Math.hypot(tx, tz) || 1; return out.set(a[0] + (b[0] - a[0]) * f - tz / l * d, a[1] + (b[1] - a[1]) * f + y, a[2] + (b[2] - a[2]) * f + tx / l * d); };
  o.dir = (s, out = V(0, 0, 0)) => { const [i, j, f] = ix(s), t = T[i], u = T[j]; return out.set(t[0] + (u[0] - t[0]) * f, t[1] + (u[1] - t[1]) * f, t[2] + (u[2] - t[2]) * f); };
  o.ang = s => { const [i, j, f] = ix(s), t = T[i], u = T[j]; return Math.atan2(t[0] + (u[0] - t[0]) * f, t[2] + (u[2] - t[2]) * f); }; // Drehung um y, 0 = +z
  o.kmax = (s, l) => { let m = 0; for (let q = 0; q < l; q += 4) { const [i] = ix(s + q); m = Math.max(m, Math.abs(K[i])); } return m; };
  return o; };
}

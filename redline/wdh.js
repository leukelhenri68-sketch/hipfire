// Wiederholung: nimmt das Rennen mit und schneidet daraus Höhepunkte, gefilmt wie im Fernsehen.
// W.tape(G, x) -> { fx, mark, rec, start }. x = { t, fx, hw, goal }
{
const { V, clamp, mix, sm } = W, abs = Math.abs;
const NR = 14, NT = 7, HZ = 1 / 30, CH = 512;
W.CAMS = ['Auto', 'Trackside', 'Helicopter', 'Wheel', 'Front', 'Side'];
W.tape = (G, x) => {
  const { t, hw } = x, R = G.R, TF = G.TF, N = R.length * NR, M = N + TF.length * NT, T = [], B = [], E = [], K = []; let last = -1, jump = 0, lead = 0;
  // Explosionen werden mitgeschrieben und laufen in der Wiederholung noch einmal
  const fx = Object.create(x.fx); fx.boom = (o, v, c) => { if (!G.rp && E.length < 200) E.push([G.t, o.clone(), v.clone(), c]); x.fx.boom(o, v, c); };
  const mark = (k, w, r, n = '') => { if (!G.rp) K.push({ t: G.t, k, w, r: r ? R.indexOf(r) : 0, n }); };
  const rec = () => { if (G.t - last < HZ || T.length > 30 * 420) return; last = G.t; const i = T.length, f = i % CH ? B[B.length - 1] : (B.push(new Float32Array(CH * M)), B[B.length - 1]); let o = (i % CH) * M; T.push(G.t);
    for (const r of R) { const k = r.tk; f.set([r.s, r.d, r.y, r.h, r.slip, r.v, r.stv, (r.br ? 1 : 0) | (r.dr ? 2 : 0) | (r.inv > 0 ? 4 : 0) | (r.out ? 8 : 0) | (r.ho ? 16 : 0) | (r.lv || 0) << 5, r.wr > 0 ? r.wr : 0, r.tum, k ? k.t : -1, k ? k.T : 1, k ? k.e * k.n : 0, k?.sp ? 1 : 0], o); o += NR; }
    for (const q of TF) { f.set([q.on ? q.dir : 0, q.s, q.d, q.y || 0, q.rx || 0, q.rz || 0, q.fly ? 1 : 0], o); o += NT; }
    const m = G.me; if (G.ph == 'race') { if (m.air > 1.05 && !m.tk) { if (!jump) mark('Big air', 2.6, m); jump = 1; } else if (!m.air) jump = 0; if (m.pos == 1 && lead > 1 && G.t > 9) mark('Into the lead', 3.1, m); lead = m.pos; } };
  // Die besten Szenen: nach Wert ausgesucht, der Reihe nach gezeigt, das Ziel zum Schluss
  const cut = () => { const end = T[T.length - 1], f = G.me.fin || end, L = []; for (const m of [...K].sort((a, b) => b.w - a.w || a.t - b.t)) { if (L.length > 4) break; if (m.t > f - 7.5 || L.some(o => abs(o.m.t - m.t) < 5.2)) continue; L.push({ m, a: Math.max(.05, m.t - 2.1), b: m.t + 2.7 }); } L.sort((a, b) => a.a - b.a);
    if (L.length < 2) L.unshift({ m: { t: .6, k: 'The start', r: 0, n: '' }, a: .05, b: Math.min(5.2, f - 7) }); if (L[0].b - L[0].a < 1) L.shift(); L.push({ m: { t: f, k: 'The finish', r: 0, n: '' }, a: Math.max(0, f - 5), b: Math.min(end, f + 1.5) }); return L; };
  const start = (say, done) => {
    const L = cut(), me = G.me, keep = R.map(r => ({ ...r, wp: undefined })), kq = TF.map(q => ({ ...q })), kt = G.t, kp = G.ph, ks = G.slow; let ci = 0, now = L[0].a, sp = 1, ei = 0, fresh = true, cam0 = 0, ct = 0, f0 = 50; const cp = V(0, 0, 0), cl = V(0, 0, 0), cl2 = V(0, 0, 0), cx = V(0, 0, 0), off = V(0, 0, 0);
    const idx = a => { let l = 0, h = T.length - 2; while (l < h) { const m = (l + h + 1) >> 1; if (T[m] <= a) l = m; else h = m - 1; } return l; };
    const at = (i, o) => B[i / CH | 0][(i % CH) * M + o];
    const load = a => { const i = idx(a), k = clamp((a - T[i]) / Math.max(T[i + 1] - T[i], .001), 0, 1); let o = 0; const g = (q, far = 9) => { const A = at(i, o + q), Z = at(i + 1, o + q); return abs(Z - A) > far ? A : mix(A, Z, k); };
      for (const r of R) { const fl = at(i, o + 7), tk = at(i, o + 10); r.s = g(0, 40); r.d = g(1); r.y = g(2); r.h = g(3, 1); r.slip = g(4, 1); r.v = g(5, 99); r.stv = g(6); r.br = fl & 1; r.dr = fl >> 1 & 1; r.inv = 0; r.out = fl >> 3 & 1; r.ho = fl >> 4 & 1; r.lv = fl >> 5; r.over = 0; r.wr = at(i, o + 8) > 0 ? g(8, 1) : 0; r.tum = at(i, o + 9); r.tk = tk >= 0 && !r.wr ? { t: g(10, .5), T: at(i, o + 11), e: Math.sign(at(i, o + 12)), n: abs(at(i, o + 12)), sp: at(i, o + 13) } : null; if (r.out) r.c.root.visible = false; o += NR; }
      for (const q of TF) { const d = at(i, o); q.on = d ? 1 : 0; q.g.visible = !!d; if (d) { q.dir = d; q.s = g(1, 12); q.d = g(2); q.y = g(3); q.rx = g(4); q.rz = g(5); q.fly = at(i, o + 6); } o += NT; } };
    const enter = () => { const c = L[ci]; now = c.a; x.fx.clear(); ei = E.findIndex(e => e[0] >= now); if (ei < 0) ei = E.length; for (const r of R) { r.wk = undefined; r.pv0 = undefined; r.pi = 0; r.ro = 0; } fresh = true; ct = 0; load(c.m.t); const m = c.m, hit = R[m.r] || me;
      // feste Kamera am Streckenrand, immer innerhalb der Leitplanken
      const sd = (me.d > 0 ? -1 : 1); c.vic = hit; c.cs = m.k == 'Takedown' ? hit.s + 15 : m.k == 'The finish' ? me.s + 30 : m.k == 'The start' ? me.s + 34 : me.s + 30; c.cd = sd * (hw - .75); c.ch = m.k == 'The finish' ? 1.5 : .95; c.cut = { Takedown: 1, 'Big air': 1, 'Barrel roll': 1, 'Double roll': 1, 'Flat spin': 1, Overdrive: 3, 'Into the lead': 5, 'The start': 2, 'The finish': 1, Wrecked: 1 }[m.k] || 1;
      load(now); say?.(m.k, m.n, ci, L.length); };
    const quit = () => { if (!G.rp) return; G.rp = null; R.forEach((r, i) => { const k = keep[i]; delete k.wp; Object.assign(r, k); r.wk = undefined; }); TF.forEach((q, i) => { Object.assign(q, kq[i]); q.g.visible = !!q.on; }); G.t = kt; G.ph = kp; G.slow = ks; x.fx.clear(); };
    G.rp = { get cam() { return cam0; }, set cam(v) { cam0 = v; fresh = true; }, quit, L,
      step(raw) { const c = L[ci], q = now - c.m.t, k = c.m.k, slo = k == 'Takedown' || k == 'Wrecked' || k == 'Roadblock' ? q > -.30 && q < 1.15 : k == 'The finish' ? q > -.35 && q < .5 : /roll|spin|air/i.test(k) ? q > -.1 && q < .9 : false; sp += ((slo ? .32 : 1) - sp) * (1 - Math.exp(-9 * raw)); const dt = raw * sp; ct += raw; now += dt; if (now >= c.b) { if (ci + 1 >= L.length) { done?.(); return 0; } ci++; enter(); return 0; } load(now); G.t = now; while (ei < E.length && E[ei][0] <= now) { const e = E[ei++]; x.fx.boom(e[1], e[2], e[3]); } G.slow = sp; return dt; },
      camera(cam, raw) { const c = L[ci], m = c.m, v = cam0 || (c.cut == 1 && m.k != 'The finish' && now < m.t - 1.15 ? 4 : m.k == 'Overdrive' && now > m.t + .9 ? 1 : c.cut), q = me.c.root.position, a = t.ang(me.s), sn = Math.sin(a), cs = Math.cos(a), sd = Math.sign(c.cd); let f = 50, k = 12; if (v != G.rp.v) { fresh = true; G.rp.v = v; }
        if (v == 1) { let s = c.cs, d = c.cd, h = c.ch; if (cam0 && abs(me.s - (G.rp.cs ?? -1e9)) > 90) { G.rp.cs = me.s + 62; G.rp.cd = (ci + Math.round(me.s / 60)) % 2 ? hw - .75 : .75 - hw; } if (cam0) { s = G.rp.cs; d = G.rp.cd; h = 1.3; } t.at(s, d, h, cp); cx.copy(q); cx.y += .5; if (m.k == 'Takedown' && !cam0) { const w = c.vic.c.root.position, e = .35 + .4 * sm(-.3, .2, now - m.t); cx.lerp(w, e); } const D = cp.distanceTo(cx); f = clamp(2 * Math.atan(3.9 / Math.max(D, 1)) * 57.3, 13, 62); k = 16; }
        else if (v == 2) { const p = ct * .25; t.at(me.s - 17 + p * 5, clamp(me.d + 7, -hw, hw), 14 - p * 1.2, cp); cx.copy(q); cx.x += sn * 5; cx.z += cs * 5; f = 42; k = 4; }
        else if (v == 3) { off.set(sd * 1.38, .46, -2.15).applyEuler(me.c.root.rotation); cp.copy(q).add(off); off.set(sd * .95, .62, 6).applyEuler(me.c.root.rotation); cx.copy(q).add(off); f = 66; k = 60; }
        else if (v == 4) { t.at(me.s + 5.4 + ct * .25, clamp(me.d + sd * 1.7, .7 - hw, hw - .7), .72 + me.y * .7, cp); cx.copy(q); cx.y += .55; f = 50; k = 9; }
        else { t.at(me.s + 1.2 - ct * .4, clamp(me.d + sd * 4.6, .7 - hw, hw - .7), .85 + me.y * .6, cp); cx.copy(q); cx.y += .5; f = 54; k = 9; }
        if (fresh) { cl.copy(cx); f0 = f; fresh = false; } else { cl.lerp(cx, 1 - Math.exp(-Math.max(k, 20) * raw)); if (cl.distanceTo(cx) > 3) cl.copy(cx); f0 += (f - f0) * (1 - Math.exp(-8 * raw)); }
        const j = v == 3 ? .012 * clamp(me.v / 60, 0, 1) : 0; if (t.inGal?.(me.s, 16)) cp.y = Math.min(cp.y, t.at(me.s, 0, 5.4, cl2).y); cam.position.copy(cp); cam.position.y += (Math.random() - .5) * j; cam.up.set(0, 1, 0); cam.lookAt(cl); cam.fov = cam.aspect < 1 ? Math.min(100, f0 * 1.5) : f0; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); } };
    G.ph = 'rp'; enter(); return G.rp; };
  return { fx, mark, rec, start, get n() { return T.length; } };
};
}

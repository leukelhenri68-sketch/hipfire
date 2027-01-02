#!/usr/bin/env python3
# Erzeugt die Karte der offenen Welt: Höhen (a/f_h.png), Straßen und Wege (redline/wilddaten.js) und eine Vorschau.
# Aufruf: python3 t/welt.py [Ordner für die Vorschau]
import sys, os, math, heapq, zlib, struct, json
import numpy as np
HIER = os.path.dirname(os.path.abspath(__file__)); WURZEL = os.path.dirname(os.path.dirname(HIER))
VOR = sys.argv[1] if len(sys.argv) > 1 else None
n, S = 1024, 8400.; c = S / n; rs = np.random.default_rng(20270102)
ax = (np.arange(n) + .5) * c - S / 2; X, Z = np.meshgrid(ax, ax)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def perlin(x, y, seed):
    r = np.random.default_rng(seed); g = r.random((256, 256)) * 2 * np.pi; gx, gy = np.cos(g), np.sin(g)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - i, y - j; u, v = fx ** 3 * (fx * (fx * 6 - 15) + 10), fy ** 3 * (fy * (fy * 6 - 15) + 10)
    def d(a, b): q, w = (i + a) & 255, (j + b) & 255; return gx[w, q] * (fx - a) + gy[w, q] * (fy - b)
    return (d(0, 0) * (1 - u) + d(1, 0) * u) * (1 - v) + (d(0, 1) * (1 - u) + d(1, 1) * u) * v
def fbm(s, o, seed, rid=0, x=X, z=Z):
    a, t, g = 1., 0., 0.
    w = 1.
    for k in range(o):
        p = perlin(x / s + 11.3 * k, z / s + 7.9 * k, seed + k)
        if rid: p = (1 - np.abs(p) * 2.1); p = np.clip(p, 0, 1) ** 2 * w; w = np.clip(p * 1.7, 0, 1)
        t = t + a * p; g += a; a *= .5; s /= 2.03
    return t / g
def pdist(P, x, z, zu=True):   # Abstand zum Streckenzug / Vieleck (innen positiv)
    m = np.full(x.shape, 1e18); inn = np.zeros(x.shape, bool); N = len(P)
    for k in range(N if zu else N - 1):
        a, b = P[k], P[(k + 1) % N]; bx, bz = b[0] - a[0], b[1] - a[1]
        t = np.clip(((x - a[0]) * bx + (z - a[1]) * bz) / (bx * bx + bz * bz), 0, 1); m = np.minimum(m, (x - a[0] - bx * t) ** 2 + (z - a[1] - bz * t) ** 2)
        if zu and bz != 0: q = (a[1] > z) != (b[1] > z); inn ^= q & (x < bx * (z - a[1]) / bz + a[0])
    m = np.sqrt(m); return np.where(inn, m, -m) if zu else m
def cat(P, k, zu):
    P = [tuple(p) for p in P]; N = len(P); o = []
    for i in range(N if zu else N - 1):
        q = [P[(i + d) % N] if zu else P[min(max(i + d, 0), N - 1)] for d in (-1, 0, 1, 2)]
        for s in range(k):
            t = s / k; o.append([.5 * (2 * q[1][m] + (q[2][m] - q[0][m]) * t + (2 * q[0][m] - 5 * q[1][m] + 4 * q[2][m] - q[3][m]) * t * t + (3 * q[1][m] - q[0][m] - 3 * q[2][m] + q[3][m]) * t ** 3) for m in range(len(q[0]))])
    if not zu: o.append(list(P[-1]))
    return o
def rect(x0, x1, z0, z1, x=X, z=Z): dx = np.maximum(np.maximum(x0 - x, x - x1), 0); dz = np.maximum(np.maximum(z0 - z, z - z1), 0); return np.hypot(dx, dz)
# ---- Plätze: Stadt, Flughafen, Geländepark, Dorf. [x0, x1, z0, z1, Höhe, Übergang] ----
STADT = (700, 2436, 700, 2332, 8., 320.); FLUG = (-3330, -720, 1130, 2160, 10., 300.); PARK = (-1560, -980, 120, 560, 30., 190.); DORF = (-2640, -2240, -760, -400, 74., 260.)
KUESTE = [(-3500, 2300), (-3000, 2650), (-2200, 2600), (-1300, 2680), (-600, 2750), (300, 2760), (900, 2820), (1700, 2860), (2400, 2780), (2900, 2450), (3050, 2000), (3350, 1500), (3450, 800), (3600, 100), (3500, -700), (3650, -1500), (3500, -2400), (3000, -3100), (2200, -3400), (1300, -3350), (400, -3600), (-600, -3450), (-1500, -3600), (-2400, -3350), (-3200, -2900), (-3550, -2100), (-3450, -1200), (-3650, -400), (-3500, 400), (-3680, 1300)]
FLUSS = [(-280, -250), (-120, 250), (-300, 800), (-160, 1400), (-330, 2000), (-200, 2500), (-120, 3000)]
d = pdist(cat(KUESTE, 6, True), X, Z); st = sm(500, 60, rect(*STADT[:4])); fl = sm(400, 60, rect(*FLUG[:4]))
d = d + (fbm(620, 4, 50) * 330 + fbm(130, 3, 60) * 60) * (1 - .8 * np.maximum(st, fl))
fd = pdist(cat(FLUSS, 8, False), X, Z, False) - (48 + 26 * fbm(300, 2, 70)) - 60 * sm(2300, 2900, Z)
se = (1 - np.hypot((X + 380) / 760, (Z + 520) / 430)) * 430 + fbm(260, 3, 80) * 170; isl = 85 - np.hypot(X + 520, Z + 560) + fbm(90, 2, 90) * 40
w = np.maximum(-fd, se); w = np.minimum(w, -isl); d = np.minimum(d, -w)                                    # d > 0 Land, < 0 Wasser
# ---- Landschaft ----
L = np.maximum(d, 0)
RK = pdist(cat([(-3050, -2050), (-2300, -2450), (-1400, -2350), (-500, -2650), (400, -2500), (1300, -2650), (2200, -2350), (3050, -2250)], 6, False), X, Z, False); RK = RK + fbm(700, 3, 100) * 420
berg = np.exp(-(RK / 620.) ** 2); vor = np.exp(-(RK / 1150.) ** 2)
rg = fbm(980, 7, 110, 1); r2 = fbm(430, 6, 130, 1)
h = 5 * sm(0, 90, L) + 9 * sm(60, 900, L) + (fbm(540, 5, 150) * .5 + .5) * 26 * sm(60, 700, L)
h += sm(40, 900, L) * (berg ** 1.15 * (330 + 760 * rg) + vor * 120 * (.35 + r2))
wald = sm(-100, 700, X) * sm(520, -250, Z) * sm(-1900, -1100, Z); h += wald * sm(60, 600, L) * (20 + 185 * fbm(760, 6, 170, 1) + 45 * fbm(210, 4, 180))
osts = np.exp(-((X - 3150) / 420) ** 2) * sm(1500, 500, Z) * sm(-2100, -1000, Z); h += osts * sm(40, 500, L) * (60 + 210 * fbm(520, 6, 190, 1))
trocken = sm(-2300, -2850, X + fbm(400, 3, 200) * 300) * sm(-420, -50, Z + fbm(300, 3, 205) * 200) * sm(1150, 860, Z)
me = fbm(430, 4, 210) * 1.5 + .45; tafel = sum(sm(a, a + .07, me) for a in (.18, .42, .66)) / 3; h += trocken * sm(50, 260, L) * (150 * tafel + 8)
wr = sm(-900, -2000, X) * sm(700, -250, Z) * sm(-1500, -900, Z) * (1 - trocken); h += wr * sm(60, 700, L) * (50 + 90 * fbm(620, 5, 220, 1))
h -= 0; h *= sm(0, 40, L) ** .5
def flach(h, R, k=1.): q = rect(*R[:4]); return h * (1 - sm(R[5], 0, q) * k) + R[4] * sm(R[5], 0, q) * k
for R in (STADT, FLUG, PARK, DORF): h = np.where(d > 0, flach(h, R), h)
# ---- Erosion: viele Tropfen gleichzeitig ----
def erodieren(h, runden, m, seed):
    r = np.random.default_rng(seed); H = h.copy().ravel(); hart = (1 - .9 * np.maximum(st, fl)).ravel()
    for q in range(runden):
        p = r.random((m, 2)) * (n - 3) + 1; w0 = (H[(p[:, 1].astype(int)) * n + p[:, 0].astype(int)] > 12); p = p[w0]; k = len(p); dr = np.zeros((k, 2)); sp = np.ones(k); wa = np.ones(k); se = np.zeros(k); an = np.ones(k, bool)
        for s in range(64):
            i = p.astype(int); f = p - i; o = i[:, 1] * n + i[:, 0]; a, b, e, g = H[o], H[o + 1], H[o + n], H[o + n + 1]
            gx = (b - a) * (1 - f[:, 1]) + (g - e) * f[:, 1]; gz = (e - a) * (1 - f[:, 0]) + (g - b) * f[:, 0]; h0 = (a * (1 - f[:, 0]) + b * f[:, 0]) * (1 - f[:, 1]) + (e * (1 - f[:, 0]) + g * f[:, 0]) * f[:, 1]
            dr = dr * .25 - np.stack([gx, gz], 1) * .75; l = np.hypot(dr[:, 0], dr[:, 1]) + 1e-9; dr = dr / l[:, None]; p2 = p + dr; an &= (p2[:, 0] > 1) & (p2[:, 0] < n - 2) & (p2[:, 1] > 1) & (p2[:, 1] < n - 2); p2 = np.where(an[:, None], p2, p)
            j = p2.astype(int); f2 = p2 - j; o2 = j[:, 1] * n + j[:, 0]; h1 = (H[o2] * (1 - f2[:, 0]) + H[o2 + 1] * f2[:, 0]) * (1 - f2[:, 1]) + (H[o2 + n] * (1 - f2[:, 0]) + H[o2 + n + 1] * f2[:, 0]) * f2[:, 1]
            dh = h1 - h0; cap = np.maximum(-dh, .05) * sp * wa * 1.6; ab = np.where(dh > 0, np.minimum(dh, se), np.maximum(0, (se - cap) * .12)); auf = np.where((dh <= 0) & (cap > se), np.minimum((cap - se) * .16, -dh), 0) * hart[o] * an
            v = (ab - auf) * an; se = se - v; W4 = [(1 - f[:, 0]) * (1 - f[:, 1]), f[:, 0] * (1 - f[:, 1]), (1 - f[:, 0]) * f[:, 1], f[:, 0] * f[:, 1]]
            H += np.bincount(np.concatenate([o, o + 1, o + n, o + n + 1]), np.concatenate([v * z for z in W4]), n * n); sp = np.sqrt(np.maximum(sp * sp - dh * 3.2, .01)).clip(0, 7); wa *= .985; an &= H[o] > 3; p = p2
            if not an.any(): break
    return H.reshape(n, n)
def weich(h, k=1):
    for _ in range(k): q = np.pad(h, 1, mode='edge'); h = (4 * q[1:-1, 1:-1] + 2 * (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) + q[:-2, :-2] + q[2:, 2:] + q[:-2, 2:] + q[2:, :-2]) / 16
    return h
h = np.clip(erodieren(h, 9, 70000, 5), 1, 1150); q = np.pad(h, 1, mode='edge'); gr = np.hypot(q[1:-1, 2:] - q[1:-1, :-2], q[2:, 1:-1] - q[:-2, 1:-1]) / (2 * c); h = h * .55 + weich(h) * .45
for R in (STADT, FLUG, PARK, DORF): h = np.where(d > 0, flach(h, (*R[:5], R[5] * .6)), h)
# Strand und Meeresboden
tief = np.maximum(-d, 0); grund = -np.minimum(tief * .05, 2.2 + .012 * tief); grund = np.where(tief > 380, grund - 34 * sm(380, 900, tief), grund); flu = sm(40, -30, fd) * (d < 0) + sm(-30, 40, se) * (d < 0); grund = np.where(flu > .01, np.minimum(grund, -np.minimum(tief * .12, 5.5)), grund)
h = np.where(d > 0, h * sm(-2, 26, d) + 1.9 * (1 - np.exp(-L / 16)) * (1 - sm(0, 60, h)), grund)
# ---- Straßen: [Art, Name, Punkte, suchen, geschlossen]. Art 0 Schnellstraße, 1 Landstraße, 2 Schotterweg ----
def at(x, z, A=None):
    A = h if A is None else A; u, v = (np.asarray(x) + S / 2) / c - .5, (np.asarray(z) + S / 2) / c - .5; i, j = np.clip(np.floor(u).astype(int), 0, n - 2), np.clip(np.floor(v).astype(int), 0, n - 2); a, b = u - i, v - j
    return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b
G = 420; gc = S / G; gax = (np.arange(G) + .5) * gc - S / 2; GX, GZ = np.meshgrid(gax, gax); GH = at(GX, GZ, weich(h, 3)); GN = perlin(GX / 170, GZ / 170, 999) + .5
sperr = np.zeros((G, G)); sperr[rect(*STADT[:4], GX, GZ) < 40] = 1; sperr[rect(FLUG[0], FLUG[1], 1380, 2160, GX, GZ) < 30] = 1; sperr[GH < 1.2] = 1
NB = [(a, b) for a in range(-2, 3) for b in range(-2, 3) if math.gcd(abs(a), abs(b)) == 1]
def suche(a, b, grad, kurv, belegt=None):   # A* mit Steigungsgrenze; merkt sich die Richtung, damit keine Zickzacklinien entstehen
    f = lambda p: (int((p[0] + S / 2) / gc), int((p[1] + S / 2) / gc)); A, B = f(a), f(b); best = {}; Q = [(0, 0, A, -1, None)]; vor = {}
    while Q:
        _, g, p, r, v = heapq.heappop(Q)
        if (p, r) in vor: continue
        vor[(p, r)] = v
        if p == B:
            o = []; k = (p, r)
            while k: o.append(k[0]); k = vor[k]
            return [((i + .5) * gc - S / 2, (j + .5) * gc - S / 2) for i, j in o[::-1]]
        for k, (di, dj) in enumerate(NB):
            i, j = p[0] + di, p[1] + dj
            if not (2 < i < G - 2 and 2 < j < G - 2): continue
            if sperr[j, i] and (i, j) != B and abs(i - B[0]) + abs(j - B[1]) > 5 and abs(i - A[0]) + abs(j - A[1]) > 5: continue
            l = math.hypot(di, dj) * gc; s = abs(GH[j, i] - GH[p[1], p[0]]) / l; e = l * (1 + .5 * GN[j, i] + (s / grad) ** 2 * 1.2 + (40 * (s - grad) / grad if s > grad else 0))
            if r >= 0:
                u = NB[r]; co = (u[0] * di + u[1] * dj) / math.hypot(*u) / math.hypot(di, dj)
                if co < -.1: continue
                e += kurv * (1 - co) * gc * 2
            if belegt is not None and belegt[j, i]: e *= 7
            t = g + e; key = ((i, j), k)
            if t < best.get(key, 1e18): best[key] = t; heapq.heappush(Q, (t + math.hypot(i - B[0], j - B[1]) * gc, t, (i, j), k, (p, r)))
    raise SystemExit(f'kein Weg {a} -> {b}')
def gleich(P, schritt, zu=False, glatt=0):
    P = [list(p) for p in P]
    for _ in range(glatt): N = len(P); P = [P[i] if not zu and i in (0, N - 1) else [(P[i - 1][m] + 2 * P[i][m] + P[(i + 1) % N][m]) / 4 for m in (0, 1)] for i in range(N)]
    Q = P + [P[0]] if zu else P; l = [0.]
    for a, b in zip(Q, Q[1:]): l.append(l[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    N = max(2, round(l[-1] / schritt)); t = np.arange(N + (0 if zu else 1)) * l[-1] / N; return [[float(u), float(v)] for u, v in zip(np.interp(t, l, [p[0] for p in Q]), np.interp(t, l, [p[1] for p in Q]))]
SZ = 12.; W = []
def strasse(art, name, P, such=None, zu=False, glatt=6, anb=(None, None)):
    if such:
        T = []
        for a, b in zip(P, P[1:]): T += suche(a, b, *such, belegt=BEL)[:-1]
        T.append(P[-1]); T[0] = P[0]; P = gleich(T, SZ, zu, 0); P = gleich(P, SZ, zu, 9 if art < 2 else 6)
    else: P = gleich(cat(P, 24, zu), SZ, zu, glatt)
    N = len(P); x = np.array([p[0] for p in P]); z = np.array([p[1] for p in P]); y = at(x, z); wasser = y < 1.2; y = np.maximum(y, 2.6) + .2
    for a in range(N):   # Brücken über Wasser anheben
        if wasser[a]: y[a] = max(y[a], 13 if art < 2 else 4)
    s = {0: 9, 1: 6, 2: 2.2}[art]; gd = {0: .07, 1: .115, 2: .24}[art]; K = np.exp(-np.arange(-int(s * 3), int(s * 3) + 1) ** 2 / (s * s)); K /= K.sum()
    def gl(y): r = len(K) // 2; q = np.concatenate([y[-r:], y, y[:r]]) if zu else np.concatenate([np.full(r, y[0]), y, np.full(r, y[-1])]); return np.convolve(q, K, 'valid')
    ab = np.abs(np.arange(N)[:, None] - np.arange(N)[None]) * SZ * gd   # Steigung begrenzen: Mitte zwischen unterer und oberer Hülle
    for it in range(3): y = gl(y); y = ((y[None] + ab).min(1) + (y[None] - ab).max(1)) / 2
    for e, g in zip((0, -1), anb):   # an vorhandene Straße anschließen
        if g is None: continue
        ziel = naechst(x[e], z[e]) if g is True else g; r = (np.arange(N) if e == 0 else N - 1 - np.arange(N)).astype(float); q = sm(9, 1, r); k = np.maximum(r - 1, 0) * SZ * gd * 1.1; y = np.clip(y * (1 - q) + ziel * q, ziel - k, ziel + k)
    W.append(dict(t=art, n=name, z=int(zu), x=x, y=y, zz=z))
    for a, b in zip(x, z): BEL[max(0, int((b + S / 2) / gc) - 1):int((b + S / 2) / gc) + 2, max(0, int((a + S / 2) / gc) - 1):int((a + S / 2) / gc) + 2] = 1
    return W[-1]
def naechst(x, z): b = min(((w['x'][i] - x) ** 2 + (w['zz'][i] - z) ** 2, w['y'][i]) for w in W for i in range(0, len(w['x']))); return b[1]
def auf(name, x, z):   # nächster Punkt auf einer vorhandenen Straße
    w = next(w for w in W if w['n'] == name); i = int(np.argmin((w['x'] - x) ** 2 + (w['zz'] - z) ** 2)); return (float(w['x'][i]), float(w['zz'][i]))
BEL = np.zeros((G, G), bool)
# Stadtraster: Blöcke 96 x 72, Straßen 20 und 16 breit → Hauptstraße bei z = 1188 (Mitte); Anschlüsse am Stadtrand
ZM = 1172.; RI = strasse(0, 'ring', [(690, ZM), (560, ZM), (300, 1150), (-180, 1110), (-650, 1010), (-1250, 820), (-1900, 830), (-2500, 900), (-2960, 700), (-3090, 250), (-2960, -200), (-2780, -620), (-2420, -900), (-1900, -1080), (-1300, -1230), (-700, -1260), (-60, -1210), (620, -1090), (1250, -1010), (1850, -800), (2380, -420), (2680, 60), (2780, 560), (2740, 980), (2600, ZM), (2446, ZM)], glatt=10, anb=(8.1, 8.1))
strasse(1, 'kueste', [(690, 2064), (520, 2070), (200, 2130), (-260, 2250), (-700, 2370), (-1400, 2390), (-2300, 2380), (-3050, 2370), (-3440, 2180), (-3510, 1750), (-3420, 1300), (-3050, 1040), auf('ring', -2660, 860)], anb=(8.1, True))
strasse(1, 'terminal', [auf('ring', -1900, 830), (-1935, 960), (-1960, 1120), (-1990, 1235)], anb=(True, 10.1))
a = auf('ring', -1000, -1260); b = auf('ring', 1500, -950)
gip = [(x, z) for x in range(-500, 1100, 40) for z in range(-2700, -2100, 40)]; gip = max(gip, key=lambda p: -abs(float(at(*p)) - 520) - 900 * abs(float(at(p[0] + 40, p[1])) - float(at(p[0] - 40, p[1]))) / 80 - 900 * abs(float(at(p[0], p[1] + 40)) - float(at(p[0], p[1] - 40))) / 80)
strasse(1, 'pass', [a, gip, b], (.10, 2.2), anb=(True, True))
strasse(1, 'wald', [auf('ring', 1250, -1010), (1060, -480), (1260, 200), (1556, 690)], (.09, 1.5), anb=(True, 8.1))
strasse(1, 'dorf', [auf('ring', -2420, -900), (-2440, -740), (-2440, -580), (-2380, -420), (-1900, -260), (-1560, 120), (-1270, 110), (-1000, 420), auf('ring', -1050, 880)], anb=(True, True))
strasse(2, 'see', [auf('ring', -60, -1210), (560, -820), (640, -300), (330, 260), (420, 760), auf('ring', 430, 1160)], (.18, .8), anb=(True, True))
strasse(2, 'seewest', [auf('ring', -700, -1260), (-1280, -760), (-1230, -200), (-760, 60), (-620, 520), auf('ring', -650, 1010)], (.18, .8), anb=(True, True))
strasse(2, 'wildpfad', [auf('ring', 1850, -800), (2050, -1350), (2900, -1450), (3150, -700), (2950, -150), auf('ring', 2700, 120)], (.2, .7), anb=(True, True))
strasse(2, 'forst', [auf('wald', 1060, -480), (1500, -380), (1950, -250), (2100, 250), auf('ring', 2780, 560)], (.18, .7), anb=(True, True))
strasse(2, 'canyon', [auf('ring', -3090, 250), (-3330, 520), (-3420, 60), (-3330, -300), auf('ring', -2960, -200)], (.24, .5), anb=(True, True))
strasse(2, 'alm', [auf('ring', -2420, -900), (-2620, -1500), (-2050, -1750), auf('ring', -1300, -1230)], (.2, .6), anb=(True, True))
gi = max(((float(h[j, i]), ax[i], ax[j]) for j in range(0, n, 3) for i in range(0, n, 3) if -900 < ax[i] < 1700))
# Gipfelweg: zum höchsten Punkt, der mit 30 Prozent Steigung erreichbar ist
strasse(2, 'gipfel', [auf('pass', *gip), (gi[1], gi[2])], (.30, .35), anb=(True, None))
strasse(2, 'strand', [auf('kueste', 200, 2130), (420, 2480), (900, 2560), (1700, 2600), (2450, 2500), (2700, 1900), (2760, 1450), auf('ring', 2770, 900)], (.15, .5), anb=(True, True))
# ---- Ausgabe ----
am = sm(.34, .75, gr) * sm(18, 60, h) * (1 - np.maximum(st, fl)); q = np.round((h + 60) * 20).astype(np.int64)   # 5 cm genau
I = q; D2 = I.copy(); D2[:, 1:] -= I[:, :-1]; D2[1:, :] -= I[:-1, :]; D2[1:, 1:] += I[:-1, :-1]; D2[0, 0] = I[0, 0]; D2 = ((D2 + 32768) & 65535) - 32768; zz = np.where(D2 < 0, -2 * D2 - 1, 2 * D2).astype(np.uint32); pl = np.vstack([zz >> 8, zz & 255]).astype(np.uint8)
maske = np.round(np.clip(trocken, 0, 1) * 255).astype(np.uint8)[::4, ::4]; rest = np.zeros((256, n), np.uint8); rest[:256, :256] = maske; pl = np.vstack([pl, rest])
def png(f, a): raw = b''.join(b'\0' + r.tobytes() for r in a); k = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d)); open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + k(b'IHDR', struct.pack('>IIBBBBB', a.shape[1], a.shape[0], 8, 0, 0, 0, 0)) + k(b'IDAT', zlib.compress(raw, 9)) + k(b'IEND', b''))
png(os.path.join(WURZEL, 'a', 'f_h.png'), pl)
js = []
for w in W:
    P = np.round(np.stack([w['x'] * 2, w['y'] * 10, w['zz'] * 2], 1)).astype(int); Dl = np.diff(P, axis=0, prepend=np.zeros((1, 3), int)); js.append([w['t'], w['n'], w['z'], Dl.ravel().tolist()])
open(os.path.join(WURZEL, 'redline', 'wilddaten.js'), 'w').write('// Erzeugt von t/welt.py: Straßen und Wege der offenen Welt. Je Weg [Art, Name, geschlossen, Abstände zum Vorgänger: x in halben, y in zehntel, z in halben Metern]\nW.wildD = ' + json.dumps(dict(w=js, stadt=STADT, flug=FLUG, park=PARK, dorf=DORF, zm=ZM), separators=(',', ':')) + ';\n')
print('Höhe', h.min().round(1), h.max().round(1), 'Gipfel', gi, 'Pass', gip, 'PNG', os.path.getsize(os.path.join(WURZEL, 'a', 'f_h.png')) // 1024, 'KB')
for w in W: L = len(w['x']) * SZ / 1000; print(w['t'], w['n'], round(L, 1), 'km, y', w['y'].min().round(0), w['y'].max().round(0), 'max Steigung', round(float(np.abs(np.diff(w['y'])).max() / SZ), 3))
if VOR:
    from PIL import Image, ImageDraw
    lx, ly, lz = .5, .65, -.57; gx = np.gradient(h, c, axis=1); gz = np.gradient(h, c, axis=0); l = np.sqrt(gx ** 2 + gz ** 2 + 1); nl = np.clip((-gx * lx + ly - gz * lz) / l, 0, 1)
    F = np.zeros((n, n, 3)); F[:] = (95, 130, 60); F[wald > .5] = (55, 95, 45); F = np.where((trocken > .5)[..., None], (190, 130, 80), F); F = np.where((gr > .6)[..., None], (125, 118, 110), F); F = np.where((h > 520)[..., None], (235, 240, 248), F); F = F * (.35 + nl[..., None] * .95); F = np.where((d < 0)[..., None], np.stack([30 + h, 90 + h * 1.5, 140 + h * 1.2], -1).clip(0, 255), F)
    im = Image.fromarray(F.clip(0, 255).astype(np.uint8)); dr = ImageDraw.Draw(im)
    for w in W: dr.line([((a + S / 2) / c, (b + S / 2) / c) for a, b in zip(w['x'], w['zz'])], fill=[(255, 220, 60), (255, 255, 255), (200, 120, 40)][w['t']], width=[3, 2, 1][w['t']])
    for R in (STADT, FLUG, PARK, DORF): dr.rectangle([(R[0] + S / 2) / c, (R[2] + S / 2) / c, (R[1] + S / 2) / c, (R[3] + S / 2) / c], outline=(255, 0, 0))
    im.save(os.path.join(VOR, 'welt.png')); np.save(os.path.join(VOR, 'h.npy'), h)

// Fortschritt: Fahrerlevel, Tagesaufgaben, Tagesbonus, Erfolge, Statistik. Rechnet nur auf dem Spielstand S, die Anzeige macht game.js
W.meta = (S, save, cars) => {
  const today = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), yest = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
  const T = S.st = { races: 0, wins: 0, takes: 0, near: 0, drift: 0, air: 0, maxAir: 0, od: 0, draft: 0, perfect: 0, night: 0, rain: 0, wet: 0, snow: 0, dusk: 0, km: 0, top: 0, stunt: 0, smash: 0, esc: 0, cop: 0, ...S.st }; S.xp ||= 0; S.ach ||= {}; S.day ||= {}; S.fin ||= {};
  // Level: jede Stufe braucht etwas mehr
  const need = l => 300 + l * 180, level = (x = S.xp) => { let l = 1; while (x >= need(l)) { x -= need(l); l++; } return { l, x, n: need(l) }; }, LV = l => 1500 + l * 500;
  // Lackarten mit Freischaltung ab Level
  const FIN = [['Gloss', 1], ['Metallic', 2], ['Pearl', 4], ['Matte', 6], ['Chrome', 9]];
  // Unterbodenlicht und Nitrofarbe: [Name, Farbe, ab Level]
  const GLOW = [['Off', '', 1], ['Ice', '#19a8ff', 1], ['Red', '#ff1020', 2], ['Toxic', '#3dff14', 3], ['Violet', '#8a1cff', 5], ['Gold', '#ff9a08', 7], ['Pink', '#ff1f9a', 9], ['White', '#dfe9ff', 11]], FLA = [['Classic', '', 1], ['Ice', '#2fd0ff', 2], ['Green', '#2bff30', 4], ['Violet', '#8c2bff', 6], ['Ruby', '#ff1426', 8], ['Gold', '#ffae14', 10], ['Rainbow', 'bunt', 12]];
  const JOB = { near: ['Pass traffic closely', [8, 14, 20], 'times'], takes: ['Take down', [3, 5, 7], 'rivals'], drift: ['Drift for', [20, 35, 50], 'seconds'], wins: ['Win', [1, 2, 3], 'races'], races: ['Finish', [2, 3, 4], 'races'], air: ['Spend', [3, 5, 8], 'seconds in the air'], stunt: ['Land', [2, 4, 6], 'stunts off ramps'], smash: ['Smash', [15, 30, 45], 'things on the roadside'], od: ['Start Overdrive', [2, 3, 4], 'times'], draft: ['Ride the slipstream for', [15, 25, 40], 'seconds'], night: ['Finish', [1, 2, 2], 'races at night'], rain: ['Finish', [1, 2, 2], 'races in the rain'], snow: ['Finish', [1, 2, 2], 'races in the snow'], dusk: ['Finish', [1, 2, 2], 'races at sunset'], esc: ['Escape the police', [1, 1, 2], 'times'], perfect: ['Hit', [1, 2, 3], 'perfect starts'], km: ['Drive', [10, 16, 24], 'kilometres'] };
  const GIFT = [2000, 3000, 4000, 6000, 8000, 11000, 20000], JR = [4000, 6000, 9000], ALLB = 12000;
  // Drei Aufgaben am Tag, für alle gleich aus dem Datum gewürfelt
  const roll = () => { const t = today(), D = S.day; if (D.d == t) return D; let s = [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647, K = Object.keys(JOB); for (let i = 0; i < 4; i++) R(); const q = [0, 1, 2].map(i => { const k = K.splice(R() * K.length | 0, 1)[0]; return { k, n: JOB[k][1][i], h: 0, c: 0 }; }); S.day = { d: t, q, all: 0, gift: D.gift || '', run: D.run || 0 }; save(); return S.day; };
  const gift = () => { const D = roll(); return D.gift == D.d ? 0 : GIFT[Math.min(6, D.gift == yest() ? D.run % 7 : 0)]; };
  const open = () => { const D = roll(); return (gift() ? 1 : 0) + D.q.filter(x => !x.c && x.h >= x.n).length + (!D.all && D.q.every(x => x.c) ? 1 : 0); };
  const star = () => Object.values(S.stars).reduce((a, b) => a + b, 0), boss = i => !!S.stars[i + '.5'];
  const ACH = [
    ['First blood', 'Win a race', () => T.wins, 1, 2000], ['Regular', 'Win 10 races', () => T.wins, 10, 8000], ['Untouchable', 'Win 50 races', () => T.wins, 50, 40000],
    ['Bully', 'Take down 10 rivals', () => T.takes, 10, 5000], ['Demolition', 'Take down 100 rivals', () => T.takes, 100, 30000],
    ['Paint swap', 'Pass traffic closely 50 times', () => T.near, 50, 6000], ['Ice veins', 'Pass traffic closely 400 times', () => T.near, 400, 25000],
    ['Sideways', 'Drift for 5 minutes in total', () => T.drift, 300, 10000], ['Airborne', 'Stay in the air for 2.5 seconds', () => T.maxAir, 2.5, 6000], ['Corkscrew', 'Land 5 barrel rolls or flat spins', () => T.stunt, 5, 5000], ['Gravity optional', 'Land 60 barrel rolls or flat spins', () => T.stunt, 60, 25000], ['Overdriven', 'Start Overdrive 25 times', () => T.od, 25, 10000],
    ['Gone', 'Escape the police', () => T.esc, 1, 3000], ['Most wanted', 'Escape the police 15 times', () => T.esc, 15, 20000], ['Budget cuts', 'Wreck 50 police cars', () => T.cop, 50, 15000],
    ['Night shift', 'Finish 10 races at night', () => T.night, 10, 8000], ['Rain dance', 'Win in the rain at night', () => T.wet, 1, 8000], ['Snow day', 'Finish 10 races in the snow', () => T.snow, 10, 8000], ['Golden hour', 'Finish 10 races at sunset', () => T.dusk, 10, 8000],
    ['400 club', 'Reach 400 km/h', () => T.top, 400, 15000], ['Road trip', 'Drive 200 km', () => T.km, 200, 12000], ['Sun up', 'Drive 1,000 km', () => T.km, 1000, 50000],
    ['Collector', 'Own 4 cars', () => S.own.length, 4, 10000], ['Full garage', 'Own every car', () => S.own.length, cars, 50000],
    ['Stardust', 'Collect 45 stars', () => star(), 45, 20000], ['Perfectionist', 'Collect all 108 stars', () => star(), 108, 100000],
    ['Giant killer', 'Beat all six bosses', () => [0, 1, 2, 3, 4, 5].filter(boss).length, 6, 60000], ['Clean launch', 'Hit 10 perfect starts', () => T.perfect, 10, 6000], ['Creature of habit', 'Collect the daily bonus 7 days in a row', () => S.day.run || 0, 7, 20000]];
  const scan = () => { const a = []; ACH.forEach(([n, , f, m, c]) => { if (!S.ach[n] && f() >= m - 1e-6) { S.ach[n] = 1; S.cash += c; a.push([n, c]); } }); return a; };
  return { FIN, GLOW, FLA, JOB, GIFT, JR, ALLB, ACH, T, level, roll, gift, open, scan, LV,
    // Ein Rennen auswerten: c = Zähler aus race.js
    done(G, e, st) { const c = G.cnt, l0 = level().l, win = e.mode == 'time' ? st == 3 : e.mode == 'take' ? st >= 2 : e.mode == 'cops' ? st >= 1 : G.me.pos == 1, D = roll(), add = { races: 1, wins: win ? 1 : 0, takes: G.takes, near: G.near, drift: c.drift, air: c.air, od: c.od, stunt: c.stunt, smash: c.smash || 0, draft: c.draft, perfect: c.perfect, night: e.night ? 1 : 0, rain: e.rain ? 1 : 0, wet: win && e.night && e.rain ? 1 : 0, snow: e.snow ? 1 : 0, dusk: e.dusk ? 1 : 0, esc: win && e.mode == 'cops' ? 1 : 0, cop: e.mode == 'cops' ? G.takes : 0, km: c.km };
      for (const k in add) T[k] += add[k]; T.maxAir = Math.max(T.maxAir, c.maxAir); T.top = Math.max(T.top, c.top); const fresh = []; for (const q of D.q) { const o = q.h; q.h = Math.min(q.n, q.h + (add[q.k] || 0)); if (o < q.n && q.h >= q.n) fresh.push(q); }
      const xp = Math.round(90 + st * 70 + (win ? 60 : 0) + G.takes * 25 + G.near * 6 + c.drift * 4 + c.air * 6 + c.stunt * 20 + (e.boss && st ? 200 : 0)); S.xp += xp; const L = level(); let lc = 0; for (let l = l0 + 1; l <= L.l; l++) lc += LV(l); S.cash += lc; const ach = scan(); save(); return { xp, L, up: L.l > l0, lc, ach, jobs: fresh, unl: [...FIN.filter(f => f[1] > l0 && f[1] <= L.l).map(f => f[0] + ' paint'), ...GLOW.filter(f => f[2] > l0 && f[2] <= L.l).map(f => f[0] + ' neon'), ...FLA.filter(f => f[2] > l0 && f[2] <= L.l).map(f => f[0] + ' nitro')] }; },
    take(i) { const D = roll(), q = D.q[i]; if (!q || q.c || q.h < q.n) return 0; q.c = 1; S.cash += JR[i]; S.xp += 120; save(); return JR[i]; },
    bonus() { const D = roll(); if (D.all || !D.q.every(x => x.c)) return 0; D.all = 1; S.cash += ALLB; S.xp += 200; save(); return ALLB; },
    claim() { const g = gift(), D = S.day; if (!g) return 0; D.run = D.gift == yest() ? D.run + 1 : 1; D.gift = D.d; S.cash += g; save(); return g; } };
};

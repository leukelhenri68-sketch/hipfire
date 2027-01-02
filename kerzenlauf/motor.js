// Handelslogik. Der Zustand entsteht immer aus Kursen + Aktionsliste, darum kann das Replay beliebig zurückspulen.
// Kurse sind Geldkurse (Bid). Käufe laufen zum Brief (Bid + Spread), Verkäufe zum Geld.

export class Motor {
  constructor(serie, { saldo, spread, komm = 0, regeln = null }) {
    this.serie = serie; this.start = saldo; this.sp = spread * serie.spec.pip; this.komm = komm; this.regeln = regeln;
    this.leeren();
  }
  leeren() {
    this.konto = this.start; this.pos = []; this.orders = []; this.zu = []; this.ereignisse = [];
    this.verletzt = null; this.geschafft = null; this.tag = null; this.tagStart = this.start;
  }
  geld(d, lot, kurs) { const x = d * lot * this.serie.spec.kontrakt; return this.serie.spec.umrechnung === 'basis' ? x / kurs : x; }
  markt(seite, i) { return this.serie.c[i] + (seite > 0 ? this.sp : 0); }
  // Ausstiegskurs einer Position bei Bid b
  raus(p, b) { return p.seite > 0 ? b : b + this.sp; }
  offen(p, b) { const k = this.raus(p, b); return this.geld((k - p.ein) * p.seite, p.lot, k) - 2 * this.komm * p.lot; }
  eigenkapital(i) { const b = this.serie.c[i]; return this.pos.reduce((s, p) => s + this.offen(p, b), this.konto); }

  // Prüft eine Aktion; gibt einen Fehlertext oder null zurück.
  pruefe(a, i) {
    if (a.typ === 'auf') {
      if (this.verletzt) return 'Regel verletzt: In dieser Sitzung wird nicht mehr gehandelt.';
      if (!(a.lot > 0)) return 'Die Positionsgröße muss größer als 0 sein.';
      const m = this.markt(a.seite, i), e = a.art === 'markt' ? m : a.preis;
      if (!(e > 0)) return 'Der Einstiegskurs fehlt.';
      if (a.art === 'limit' && (a.preis - m) * a.seite >= 0) return 'Eine Limit-Order muss besser als der Marktkurs liegen.';
      if (a.art === 'stop' && (a.preis - m) * a.seite <= 0) return 'Eine Stop-Order muss hinter dem Marktkurs liegen.';
      const raus = a.art === 'markt' ? e - a.seite * this.sp : e;
      return seiten(a.seite, raus, a.sl, a.tp);
    }
    if (a.typ === 'aendern') {
      const p = this.pos.find(x => x.id === a.id), o = this.orders.find(x => x.id === a.id);
      if (p) return seiten(p.seite, this.raus(p, this.serie.c[i]), 'sl' in a ? a.sl : null, 'tp' in a ? a.tp : null);
      if (!o) return 'Die Position gibt es nicht mehr.';
      const n = { ...o, ...a }, m = this.markt(o.seite, i);
      if ((n.preis - m) * o.seite * (o.art === 'limit' ? 1 : -1) >= 0) return 'Der Orderkurs läge auf der falschen Marktseite.';
      return seiten(o.seite, n.preis, n.sl, n.tp);
    }
    return null;
  }
  tu(a, i) {
    const t = this.serie.t[i];
    if (a.typ === 'auf') {
      const o = { id: a.id, seite: a.seite, art: a.art, lot: a.lot, preis: a.preis, sl: a.sl ?? null, tp: a.tp ?? null, seit: t };
      if (a.art === 'markt') this.fuelle(o, this.markt(a.seite, i), i, true); else this.orders.push(o);
    } else if (a.typ === 'aendern') {
      const p = this.pos.find(x => x.id === a.id);
      if (p) { for (const k of ['sl', 'tp']) if (k in a) p[k] = a[k]; if (p.risiko === null && p.sl !== null && (p.ein - p.sl) * p.seite > 0) p.risiko = p.ein - p.sl; if (p.risiko !== null) p.risiko = Math.abs(p.risiko); return; }
      const o = this.orders.find(x => x.id === a.id);
      if (o) for (const k of ['sl', 'tp', 'preis']) if (k in a) o[k] = a[k];
    } else if (a.typ === 'zu') {
      const p = this.pos.find(x => x.id === a.id);
      if (p) this.schliesse(p, this.raus(p, this.serie.c[i]), i, 'Hand', a.teil || 1);
    } else if (a.typ === 'weg') this.orders = this.orders.filter(x => x.id !== a.id);
  }
  fuelle(o, kurs, i, fertig = false) {
    const p = { id: o.id, seite: o.seite, art: o.art, lot: o.lot, ein: kurs, sl: o.sl, tp: o.tp, i, t: this.serie.t[i], fertig, risiko: o.sl === null ? null : Math.abs(kurs - o.sl), gut: 0, schlecht: 0, teile: 0 };
    this.pos.push(p);
    this.ereignisse.push({ art: 'auf', p, kurs });
    return p;
  }
  schliesse(p, kurs, i, grund, teil = 1) {
    let lot = teil >= 1 ? p.lot : Math.round(p.lot * teil * 100) / 100;
    if (lot <= 0 || lot >= p.lot) lot = p.lot;
    const d = (kurs - p.ein) * p.seite, netto = this.geld(d, lot, kurs) - 2 * this.komm * lot;
    const r = p.risiko ? netto / this.geld(p.risiko, lot, kurs) : null;
    this.konto += netto;
    const tr = { id: p.id + (lot < p.lot || p.teile ? '.' + ++p.teile : ''), pos: p.id, seite: p.seite, lot, ein: p.ein, aus: kurs, sl: p.sl, tp: p.tp, t: p.t, tz: this.serie.t[i], netto, r, pips: d / this.serie.spec.pip, grund, gut: p.gut, schlecht: p.schlecht, konto: this.konto };
    this.zu.push(tr);
    p.lot = Math.round((p.lot - lot) * 1e6) / 1e6;
    if (p.lot <= 0) this.pos = this.pos.filter(x => x !== p);
    this.ereignisse.push({ art: 'zu', p, tr });
  }
  // Eine neue Basiskerze. Reihenfolge innerhalb der Kerze ist unbekannt, deshalb gilt im Zweifel der Stop zuerst.
  kerze(i) {
    const { o: O, h: H, l: L, c: C, t: T } = this.serie, o = O[i], h = H[i], l = L[i], c = C[i], sp = this.sp;
    if (this.regeln) {
      const tag = Math.floor(T[i] / 1440);
      if (tag !== this.tag) { this.tag = tag; this.tagStart = i ? this.eigenkapital(i - 1) : this.konto; }
    }
    if (!this.pos.length && !this.orders.length) return;
    for (const a of this.orders.slice()) {
      const kauf = a.seite > 0, lo = kauf ? l + sp : l, hi = kauf ? h + sp : h, op = kauf ? o + sp : o, fall = kauf === (a.art === 'limit');
      if (fall ? lo <= a.preis : hi >= a.preis) {
        this.orders = this.orders.filter(x => x !== a);
        this.fuelle(a, fall ? Math.min(a.preis, op) : Math.max(a.preis, op), i);
      }
    }
    for (const p of this.pos.slice()) {
      const s = p.seite, zus = s > 0 ? 0 : sp, op = o + zus, hi = h + zus, lo = l + zus, cl = c + zus, neu = p.i === i && !p.fertig;
      const best = s > 0 ? hi : lo, schl = s > 0 ? lo : hi;
      p.gut = Math.max(p.gut, ((neu ? cl : best) - p.ein) * s); p.schlecht = Math.min(p.schlecht, (schl - p.ein) * s);
      if (p.sl !== null && (schl - p.sl) * s <= 0) {
        const k = neu ? ((p.sl - p.ein) * s > 0 ? p.ein : p.sl) : ((op - p.sl) * s < 0 ? op : p.sl);
        this.schliesse(p, k, i, 'Stop');
      } else if (p.tp !== null && ((neu ? cl : best) - p.tp) * s >= 0) {
        const k = neu ? ((p.tp - p.ein) * s < 0 ? p.ein : p.tp) : ((op - p.tp) * s > 0 ? op : p.tp);
        this.schliesse(p, k, i, 'Ziel');
      }
    }
    if (this.regeln && !this.verletzt) this.pruefeRegeln(i, h, l);
  }
  pruefeRegeln(i, h, l) {
    const R = this.regeln;
    const tief = this.pos.reduce((s, p) => s + this.offen(p, p.seite > 0 ? l : h), this.konto);
    const bruch = R.max && tief <= this.start * (1 - R.max / 100) ? 'Gesamtverlust' : R.tag && tief <= this.tagStart - this.start * R.tag / 100 ? 'Tagesverlust' : null;
    if (bruch) {
      this.verletzt = { was: bruch, t: this.serie.t[i] }; this.orders = [];
      for (const p of this.pos.slice()) this.schliesse(p, this.raus(p, p.seite > 0 ? l : h), i, 'Regel');
      this.ereignisse.push({ art: 'regel', was: bruch });
    } else if (R.ziel && !this.geschafft && this.konto >= this.start * (1 + R.ziel / 100)) {
      this.geschafft = { t: this.serie.t[i] }; this.ereignisse.push({ art: 'ziel' });
    }
  }
  // Zustand bis Kerze `bis` neu aufbauen. aktionen: [{t, ...}] nach Zeit sortiert.
  baue(von, bis, aktionen) {
    this.leeren();
    let k = 0;
    const T = this.serie.t;
    for (let i = von; i <= bis; i++) {
      if (i > von) this.kerze(i);
      while (k < aktionen.length && aktionen[k].t <= T[i]) this.tu(aktionen[k++], i);
    }
    this.ereignisse = [];
  }
  groesse(risikoGeld, abstand, kurs) {
    const je = this.geld(abstand, 1, kurs) + 2 * this.komm;
    return je > 0 ? Math.floor(risikoGeld / je * 100 + 1e-9) / 100 : 0;
  }
}
function seiten(s, kurs, sl, tp) {
  if (sl != null && !((kurs - sl) * s > 0)) return s > 0 ? 'Der Stop muss unter dem Kurs liegen.' : 'Der Stop muss über dem Kurs liegen.';
  if (tp != null && !((tp - kurs) * s > 0)) return s > 0 ? 'Das Ziel muss über dem Kurs liegen.' : 'Das Ziel muss unter dem Kurs liegen.';
  return null;
}

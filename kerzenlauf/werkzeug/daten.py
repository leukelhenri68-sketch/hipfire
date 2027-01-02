#!/usr/bin/env python3
"""Packt Binance-Monatsarchive (1m-Klines) in das kompakte Format von kurse.js.

Aufruf: daten.py <ordner-mit-zips> <zielordner>
Quelle: https://data.binance.vision/data/spot/monthly/klines/<SYMBOL>/1m/

Je Kerze: zigzag-varint (open - letzter close), zigzag-varint (close - open),
varint (high - max), varint (min - low), 1 Byte Volumen (logarithmisch).
Zeitlücken stehen im Verzeichnis, alle anderen Kerzen folgen im Minutentakt.
"""
import csv, datetime as dt, glob, io, json, math, sys, zipfile

# Symbol: (Name, Dezimalen in der Datei, Wochenende weglassen)
MAERKTE = {
    'EURUSDT': ('EUR/USD', 4, True),
    'PAXGUSDT': ('Gold', 1, True),
    'BTCUSDT': ('Bitcoin', 0, False),
    'ETHUSDT': ('Ethereum', 1, False),
}

def wochenende(t):
    d = dt.datetime.fromtimestamp(t * 60, dt.timezone.utc)
    w = d.weekday()
    return w == 5 or (w == 4 and d.hour >= 22) or (w == 6 and d.hour < 22)

def varint(b, n):
    while n > 127:
        b.append(n & 127 | 128); n >>= 7
    b.append(n)

def zz(n): return n * 2 if n >= 0 else -n * 2 - 1

def main(quelle, ziel):
    verz = {}
    for sym, (name, dez, frei) in MAERKTE.items():
        f = 10 ** dez
        buf, luecken, n, zuletzt, start, pc = bytearray(), [], 0, None, None, 0
        for z in sorted(glob.glob(f'{quelle}/{sym}-1m-*.zip')):
            a = zipfile.ZipFile(z)
            for r in csv.reader(io.TextIOWrapper(a.open(a.namelist()[0]))):
                if not r[0].isdigit(): continue
                ms = int(r[0]); ms = ms // 1000 if ms > 1e14 else ms
                t = ms // 60000
                if frei and wochenende(t): continue
                o, h, l, c = (round(float(x) * f) for x in r[1:5])
                if start is None: start = t
                elif t != zuletzt + 1: luecken.append([n, t])
                zuletzt = t
                varint(buf, zz(o - pc)); varint(buf, zz(c - o))
                varint(buf, h - max(o, c)); varint(buf, min(o, c) - l)
                buf.append(min(255, round(math.log2(1 + float(r[7])) * 8)))
                pc = c; n += 1
        open(f'{ziel}/{sym}.bin', 'wb').write(buf)
        verz[sym] = dict(name=name, dez=dez, start=start, n=n, bytes=len(buf), luecken=luecken)
        print(sym, n, len(buf), len(luecken))
    json.dump(verz, open(f'{ziel}/verzeichnis.json', 'w'), separators=(',', ':'))

if __name__ == '__main__': main(*sys.argv[1:3])

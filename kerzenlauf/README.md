# Kerzenlauf

Vergangene Kurse Kerze für Kerze abspielen, Trades üben, Ergebnisse auswerten. Kostenlos, ohne Konto, ohne Server.

- **Replay**: Tempo, Schrittweite, Sprung zu London, New York, Tag, Datum oder nächster Ausführung, Zurückspulen
- **Chart**: 1 Minute bis 1 Woche, zwei Charts nebeneinander, EMA, SMA, Bollinger, VWAP, RSI, MACD, ATR, Volumen, Handelszeiten, neun Zeichenwerkzeuge
- **Handel**: Markt, Limit, Stop, Größe nach Risiko, Stop und Ziel im Chart ziehen, Teilschließung, Spread und Gebühren, Prüfungsregeln
- **Auswertung**: Kontoverlauf, Trefferquote, Profitfaktor, R, Rückgang, Kalender, Aufteilung nach Setup und Zeit, Notizen, CSV
- **Eigene Kurse**: CSV aus MetaTrader, Dukascopy, HistData, TradingView, Binance

## Starten und testen

Im Ordner `python3 -m http.server`, dann `http://localhost:8000`. Tests: `npm test` (Node 22, keine Pakete nötig).

## Aufbau

- `kurse.js` Daten laden, CSV lesen, Zeiteinheiten, Zeitzonen
- `motor.js` Handelslogik; der Zustand entsteht immer aus Kursen und Aktionsliste
- `rechnen.js` Indikatoren und Kennzahlen
- `chart.js` Canvas-Chart, `auswertung.js` Auswertungsseite, `app.js` Oberfläche
- `werkzeug/daten.py` packt Binance-Monatsarchive nach `daten/`

## Grenzen

EUR/USD ist EUR/USDT, Gold ist PAXG/USDT: nah am Original, nicht identisch. Swaps fehlen. Liegen Stop und Ziel in einer Kerze, zählt der Stop. Sitzungen liegen nur im Browser (Sicherung über „Sitzungen“).

## Quellen

Kurse: [Binance Public Data](https://data.binance.vision/). Schrift: Manrope, SIL Open Font License 1.1 (`OFL-Manrope.txt`).

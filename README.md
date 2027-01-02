# Hipfire

Hipfire is a fast 3D multiplayer arena shooter that runs right in the browser, on phone and desktop. Nine classes, eleven weapons, five modes, private rooms for friends, bots when you are offline. No ads, no download, no account.

![Hipfire](vorschau.jpg)

## Spielen

Hier: https://leukelhenri68-sketch.github.io/hipfire/

Auf dem iPhone: in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Dann läuft das Spiel im Vollbild wie eine App.

## Aufbau

Eine statische Seite ohne Baukasten und ohne Server: `index.html`, dazu JavaScript-Dateien, Bilder und Modelle in `a/`, Schriften in `fonts/`.

- `riot.js` ist das Spiel selbst: Regeln, Figuren, Waffen, Menüs
- `maps.js` und `arena.js` bauen die Arenen, `race.js` die Rennstrecken
- `sky.js`, `world.js`, `city.js`, `jets.js` zeichnen Himmel, Landschaft, New York und Jets
- `net.js` verbindet Spieler. Es nutzt öffentliche MQTT-Server, alle Nachrichten sind verschlüsselt. Eigene Server: vor `net.js` `window.MR_NET = { mqtt: ['wss://mein-server/mqtt'] }` setzen
- `sw.js` behält das Spiel auf dem Gerät, `hash.js` enthält die Prüfsummen der Dateien

Lokal starten: `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen.

## Kerzenlauf

Im Ordner [`kerzenlauf/`](kerzenlauf/) liegt eine zweite, unabhängige App: ein Übungsplatz für Trader, der echte Kurse Kerze für Kerze abspielt. Mehr dazu in [kerzenlauf/README.md](kerzenlauf/README.md).

## Quellen

Modelle, Bilder und Schriften anderer stehen mit Lizenz in [CREDITS.md](CREDITS.md). Datenschutz: [privacy.html](privacy.html).

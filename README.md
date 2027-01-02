# Hipfire

Hipfire is a fast 3D multiplayer arena shooter that runs right in the browser, on phone and desktop. Nine classes, eleven weapons, five modes, private rooms for friends, bots when you are offline. No ads, no download, no account.

![Hipfire](vorschau.jpg)

## Spielen

Hier: https://leukelhenri68-sketch.github.io/hipfire/

Auf dem iPhone: in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Dann läuft das Spiel im Vollbild wie eine App.

## Steuerung

| Was | Tastatur und Maus | Xbox-Controller | PlayStation-Controller |
| --- | --- | --- | --- |
| Laufen | W A S D oder Pfeile | linker Stick | linker Stick |
| Umsehen | Maus | rechter Stick | rechter Stick |
| Springen, in der Luft nochmal | Leertaste | A | Kreuz |
| Rutschen (im Lauf), ducken (im Stand) | Umschalt links oder C | B | Kreis |
| Dash | E | LB oder L3 | L1 oder L3 |
| Schießen | linke Maustaste | RT | R2 |
| Zielen | rechte Maustaste | LT | L2 |
| Nachladen | R | X | Quadrat |
| Granate | G | RB | R1 |
| Luftschlag, nach fünf Ausgeschalteten in Folge | X | Steuerkreuz rechts | Steuerkreuz rechts |
| Waffe wechseln | Q, Mausrad oder 1, 2, 3 | Y, Messer: R3 | Dreieck, Messer: R3 |
| Waffe ansehen | F | Steuerkreuz unten | Steuerkreuz unten |
| Emotes | B | Steuerkreuz oben | Steuerkreuz oben |
| Rangliste | Tab halten | View halten | Create halten |
| Pause | Esc oder P | Menu | Options |

Auf dem Handy: linke Bildhälfte laufen, rechte Bildhälfte umsehen, der Rest sind Knöpfe. Beim Switch-Controller zählt die Lage der Knöpfe, also B zum Springen und A zum Rutschen. Im Spiel steht alles unter Settings, Controls, dort lässt sich jede Taste und jeder Knopf ändern.

## Aufbau

Eine statische Seite ohne Baukasten und ohne Server: `index.html`, dazu JavaScript-Dateien, Bilder und Modelle in `a/`, Schriften in `fonts/`.

- `riot.js` ist das Spiel selbst: Regeln, Figuren, Waffen, Menüs
- `maps.js` und `arena.js` bauen die Arenen, `race.js` die Rennstrecken
- `sky.js`, `world.js`, `city.js`, `jets.js` zeichnen Himmel, Landschaft, New York und Jets
- `pad.js` liest Controller, kennt ihre Knöpfe und führt mit ihnen durch die Menüs
- `net.js` verbindet Spieler. Es nutzt öffentliche MQTT-Server, alle Nachrichten sind verschlüsselt. Eigene Server: vor `net.js` `window.MR_NET = { mqtt: ['wss://mein-server/mqtt'] }` setzen
- `sw.js` behält das Spiel auf dem Gerät, `hash.js` enthält die Prüfsummen der Dateien

Lokal starten: `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen.

## Quellen

Modelle, Bilder und Schriften anderer stehen mit Lizenz in [CREDITS.md](CREDITS.md). Datenschutz: [privacy.html](privacy.html).

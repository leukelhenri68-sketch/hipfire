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

## Redline Riot

`redline/` is a second, stand-alone game on the same engine: an arcade car racer through New York and the Alps. Open `redline/index.html` through a web server.

| File | Content |
| --- | --- |
| `sky.js`, `world.js`, `city.js` | generated from the files in the root by `python3 redline/t/patch.py`; change the patch, not the result |
| `courses.js`, `track.js` | six courses, road surface, barriers, ramps, pickups |
| `cars.js`, `m/car.bin` | eight own car designs shaped from one base model in three levels of detail, paint shader |
| `fxr.js`, `audio.js` | smoke, sparks, skid marks, flames; engine sound and music |
| `race.js`, `game.js` | driving, rivals, traffic, cameras; menus, career, garage, input |
| `t/` | tests: `sim.js` drives whole races without drawing, `g1.js` takes pictures, `flow.js` clicks through the menus, `cheat.js` checks codes and the traffic switch, `block.js` looks for anything standing in the lane, `dist.sh` builds the stand-alone folder |

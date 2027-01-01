# Redline Riot

Arcade racer that runs in the browser. Six leagues with 36 events, nine tracks in New York and the Alps, five modes, eight cars, four kinds of weather.

## Run

Serve the repository root with any web server and open `/redline/`. There is no build step. `sh redline/t/dist.sh <target folder> <file list>` collects everything the game needs into one folder that can be uploaded as it is.

## Where things live

| File | Content |
| --- | --- |
| `courses.js` | Tracks as points along real streets and the alpine road |
| `track.js`, `crowd.js` | Road, barriers, ramps, pickups, spectators |
| `cars.js`, `heck.js` | Car bodies, materials, front and rear details |
| `race.js` | Driving, rivals, traffic, modes, camera |
| `game.js`, `meta.js` | Menus, career, save data, levels, daily jobs, cheat codes |
| `audio.js`, `fxr.js`, `room.js` | Sound and music, effects, showroom |
| `sky.js`, `world.js`, `city.js` | Generated from the files in the repository root. Edit `t/patch.py`, then run `python3 t/patch.py` inside `redline/` |

## Tests

They live in `t/` and run with Node and Playwright. `flow.js` clicks through the whole game, `sim.js` drives complete races without a picture, `block.js` looks for anything that sticks into the road, `perf.js` counts draw calls and triangles.

## Licences that matter when the game earns money

All sources are listed in `../CREDITS.md`. The material used by Redline Riot may be used commercially, with these conditions:

* **Car body** (CC BY 4.0): keep the author credit in the game and the note that the model was changed.
* **New York map** (OpenStreetMap, ODbL): keep the credit. Whoever changes and passes on the map data itself must offer it under the same licence.
* **Aerial pictures of the Alps** (basemap.at, CC BY 4.0): keep the credit.
* **Textures and props** (Poly Haven, ambientCG, CC0): no conditions.

Car names, sponsors and drivers are invented. Real brand names, logos or recognisable copies of real cars need a licence from the manufacturer before the game is sold or shows ads.

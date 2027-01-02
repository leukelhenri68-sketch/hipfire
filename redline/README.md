# Redline Riot

Arcade racer that runs in the browser. Six leagues with 48 events, thirteen tracks in New York, the Alps and on a tropical island, six modes, twelve cars, seven kinds of weather (day, night, rain, rainy night, sunset, snow, snowy night), a race of the day and replays with TV cameras.

## Run

Serve the repository root with any web server and open `/redline/`. There is no build step. `sh redline/t/dist.sh <target folder> redline/t/files.txt` collects everything the game needs into one folder that can be uploaded as it is.

## Where things live

| File | Content |
| --- | --- |
| `courses.js` | Tracks as points along real streets and the alpine road |
| `track.js`, `crowd.js` | Road, barriers, ramps, pickups, spectators |
| `polizei.js` | Police chase: patrol cars with light bars that follow, ram and brake in front of you, roadblocks with one gap, the busted bar |
| `laden.js` | Painted shop interiors (back wall and foreground as two layers, the facade shader turns them into real depth) and shop signs |
| `galerie.js` | Avalanche galleries in the Alps: board-marked concrete roofs with light falling through the columns, mossy wing walls |
| `insel.js` | The island: ring road, terrain, beach, lagoon and sea shader, bridges over the water |
| `palmen.js` | Palms (three models, far ones as pictures from eight directions), jungle and bushes |
| `wasserfall.js` | Six waterfalls in the island's hillside: rock wall shaped into the terrain, pool, spray with rainbow, boulders, sound; ten tall falls that run down the alpine walls and freeze in winter |
| `inseldeko.js` | What people built there: art deco hotels with neon, promenade, villas, cable bridge, water bungalows, lighthouse, boats, gulls |
| `rand.js`, `leben.js`, `kram.js` | Grass and flowers along the road; cows, balloons, TV helicopter, blimp; cones, boxes, hay bales and other things to smash |
| `meer.js` | Life on the water: leaping dolphins, jet skis and a parasailing boat with wakes, a cruise ship, people on the beach, volleyball |
| `strasse.js` | New York street life: crossings found from the real building gaps with traffic lights, street name signs and zebra stripes, steam stacks and manholes, hot dog carts, news stands, subway entrances, ad columns, flags on the lamp posts |
| `boden.js` | Paint on the road: arrows before sharp corners, big lettering on the straights |
| `sammeln.js` | Nitro canisters and star coins |
| `cars.js`, `formen.js`, `heck.js`, `typen.js` | Car bodies, one silhouette per car, materials, front and rear details; driver, roadster, rally car, electric car, prototype |
| `baeume.js`, `fassade.js` | Real 3D trees close to the camera; fire escapes, sills, air conditioners and cornices on the brick houses |
| `wild.js`, `wilddaten.js` | Open World: terrain of an 8.4 km island with mountains, canyon, lake, river and forest, roads and gravel tracks |
| `wildstadt.js`, `wildbau.js` | The big city with its park, airport, village, off-road park and ramps |
| `wildgras.js` | Grass blades, flower meadows and crop fields, all placed by the graphics card |
| `wilddeko.js` | Places: lake castle with stone bridge, harbour, amusement park with giant wheel and roller coaster, wind farm, lighthouses, farms, fuel stations, cable car, power lines, balloons, boats, people |
| `wildflur.js` | Countryside: hedgerows along the fields, tree avenues, real bushes near the camera, stone shader for rocks, canyon arches, rock pillars, cacti, tumbleweeds, fallen logs, stumps and mushrooms |
| `wildkraut.js` | Plants around the camera in the open world: ferns, lupines along roads, sun rays between trees, pollen by day and fireflies at night |
| `frei.js`, `gel.js` | Free driving: physics, tricks in the air, crates, timed runs, speed cameras, painted map; the four off-road vehicles |
| `cockpit.js` | Cockpit view: dashboard, live display, steering wheel, hands and arms |
| `race.js`, `wdh.js` | Driving, rivals, traffic, modes, combos, camera; recording and replay |
| `game.js`, `meta.js` | Menus, career, save data, levels, daily jobs, cheat codes |
| `audio.js`, `fxr.js`, `room.js` | Sound and music, effects, showroom |
| `sky.js`, `world.js`, `city.js`, `props.js` | Generated from the files in the repository root. Edit `t/patch.py`, `t/tone.js`, `t/verkehr_neu.js` or `t/parkautos.js`, then run `python3 t/patch.py` inside `redline/` |

## Tests

Open World: `weltdrift.js` measures drift angles and how often a random driver ends up in the water, `weltlogik.js` checks crates, timed runs, water and walls without a picture, `welttest.js` and `weltmenu.js` click and drive, `wildbild.js` (`gr.sh`) and `wildheld.js` take pictures, `wildfahrt.js` shows what the driver sees (phone or desktop, any weather), `weltkarte.js` shows the painted map, `last.js` counts triangles per view.

They live in `t/` and run with Node and Playwright. `flow.js` clicks through the whole game, `sim.js` drives complete races without a picture, `block.js` looks for anything that sticks into the road, `perf.js` counts draw calls and triangles. `strasse.js` and `moebel.js` show New York crossings and street furniture close up. `wdh.js` checks the replay, `erg.js` the result page on small screens, `tag.js` the race of the day, `enth.js` the reveal of a new car. `fahrzeug.js` shows the traffic, `meer.js` the life around the island, `felgen.js` rims, `samm.js` pickups, `zusch.js` spectators, `banner.js` the sponsor boards, `licht.js` compares light settings of one place. `leben.js`, `sicht.js`, `flug.js` and `front.js` take pictures of tracks and cars. `cockpit.js` shows the cockpit and the other cameras, `kamera.js` checks the camera button and the look back, `r16.js` shows the rear of each car close up. Set `ERSATZ=cars.js:other.js` to compare two versions of one file.

## Licences that matter when the game earns money

All sources are listed in `../CREDITS.md`. The material used by Redline Riot may be used commercially, with these conditions:

* **Car body** (CC BY 4.0): keep the author credit in the game and the note that the model was changed.
* **New York map** (OpenStreetMap, ODbL): keep the credit. Whoever changes and passes on the map data itself must offer it under the same licence.
* **Aerial pictures of the Alps** (basemap.at, CC BY 4.0): keep the credit.
* **Textures and props** (Poly Haven, ambientCG, CC0): no conditions.

Car names, sponsors and drivers are invented. Real brand names, logos or recognisable copies of real cars need a licence from the manufacturer before the game is sold or shows ads.

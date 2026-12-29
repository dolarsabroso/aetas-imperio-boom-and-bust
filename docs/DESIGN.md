# Aetas Imperio: design

A medieval real-time strategy game for tablets, phones and PCs on one network. It belongs to the classic gather, build and besiege
genre: the units, the buildings and what they do follow the rules people know from the classics of the genre. Everything that can be seen and heard is our own: the name, the world, the twelve realms and their own troops, the
maps, models, pictures, interface, music and voices. Nothing is taken from another game's files, and no picture or melody of one was
used as a template.

## The idea in one line

Winter is coming round again: the river that protects you today is a road for your enemy in four minutes.

## What makes it its own game

- **The year turns.** Four seasons of 90 seconds. Farms give most in summer and almost nothing in winter, so food has to be stored.
- **Rivers freeze.** In winter the river is a road. When it thaws, whoever is still on the ice is in trouble. Ten seconds of warning.
- **Warmth.** Soldiers far from any fire weaken in winter (never below 40 % health). Halls, castles, towers and Fire Wagons keep them warm.
- **Eight ages.** Camps, Villages, Towns and Crowns, then the Steam, Industrial, Modern and Space Age (`src/sim/later.js`). A host chooses the
  first and the last age of a match.

## The rules

Food, wood, stone, gold. Everything is in `src/sim/data.js` and `src/sim/later.js`: 42 kinds of troops, ships and animals that everybody has, one
troop of its own for every realm, 28 buildings, 177 studies. A troop keeps one place in the army through the ages: line infantry become riflemen,
assault soldiers, then star marines.

- **What needs what:** two different buildings of the present age open the next one. Farms and the Market want a Mill, ranges and stables a
  Barracks, the Siege Workshop a Blacksmith, the Airfield a workshop, the Research Lab a University. The Tech Tree (`src/ui/tree.js`) shows all of it,
  in a match with what is done, what can be had now and what comes later.
- **Plots:** House and camps 2 × 2, military buildings and farms 3 × 3, Town Center, Castle, Market, Siege Workshop and University 4 × 4, Wonder 5 × 5, towers 1 × 1.

- **Winning:** beat everybody, hold all relics for two full years, or keep a finished Wonder standing for a full year.
- **Who beats whom:** Spearman beats cavalry, cavalry beats archers and engines, Archer beats infantry, Skirmisher beats Archer, camel beats
  Knight, Monk converts, Battering Ram and Trebuchet break buildings, Mangonel and Scorpion break crowds, Petard opens walls.
- **At sea:** Fishing Ship, Transport Ship, Trade Cog, Galley, Fire Ship, Demolition Ship, Cannon Galleon; Dock and Fish Trap.
- **Also as people know it:** sheep, deer and boar, gates, garrisons and the town bell, formations and stances, patrol, guard, attack
  ground, gifts between allies, trade carts, a market whose prices move with every trade.
- **The computer players** (`src/sim/ai.js`) live inside the match and give the same orders a person gives. They only go for what they can
  reach, trade what they have too much of, and raise a Wonder when a war lasts too long.

## The twelve realms

All invented. Each has two strengths and one troop of its own, trained at the keep: see `REALMS` in `src/sim/data.js`.
`src/blocks/realms.js` says how each of them builds: which region's style it has up to the Steam Age, and which political line from the Industrial Age on. That is
only a look so far; the rules know nothing of politics yet.

## Kinds of game, kinds of land

Eight kinds of game (`src/sim/modes.js`): Conquest, The Long Fire, Great Winter, Truce till the Thaw, Quick March, Guard the King, Full Stores, Boom and Bust.

**Boom and Bust** (`src/sim/credit.js`, `src/ui/ledger.js`): any two realms, friends or foes, can agree on a loan of gold with interest and a number of seasons. An offer goes to one realm
or to the open market, where the first to say yes gets it; the average of the last five deals is the market interest rate. Every season the debtor pays the interest and an equal part of the rest. What is
missing stays on the bill. **Free trade:** each realm one has an honoured deal with takes a quarter off the market's fee, up to three, for both sides. **Economies** are judged
every half minute by debts against a year's income, payments against a season's income, and payments missed: Super Economy (sound, and an income a fifth above the average: people bring in 10 % more),
Healthy, Leveraged, Debt Crisis, Fiscal Bomb (10 % less). A debt ends when either realm falls. The other kinds of game know nothing of this.
24 kinds of land (`src/sim/map.js`): open country, woods, passes, rings, coasts, islands, marsh, cliffs, walled towns and one without any Town Center
to begin with. Each has a climate (temperate, south, desert, steppe, jungle, marsh, north) that decides trees, ground and light. The host also chooses the most people a realm may have and how hard the winter is. A land is made from a seed; the short code in the lobby holds
kind, size and seed, so the same land can be played again. The map editor (`src/ui/editor.js`, `things.js`) paints water, marsh, woods, rock, sand, cliffs, meadow
and fish with a brush, sets buildings, people, animals and relics for any side, moves starting places, and can mirror everything so the land is fair.

## Touch first

- One finger drags the land, two fingers pinch and turn the view (with a mouse: Alt and the wheel). A compass button turns it back. Tap selects, tap again on ground or a target gives the order.
- Hold, then drag: a selection box. Double tap: every troop of that kind on screen.
- Command buttons sit in the corners at thumb height, as in Conquest on the big iPad.
- Every mode (placing a building, rally point) has a visible Done / Cancel button. Nothing depends on Esc or a right click.
- Mouse and keyboard keep the habits of the genre: right click orders, drag boxes, Ctrl+number groups.

### On a phone

The land comes first; everything else sits in two slim bars at the edges. Held sideways: a bar left (stores, clock, idle, army, select) and
a bar right (menu, voice, talk, map, build). Held upright: stores and menu on top, the buttons at the bottom under the thumbs.

- Each button is an icon with one small word. A panel (build, orders, map, ranking) opens only when tapped, one at a time, and closes when the land is touched.
- A chosen building opens its own panel at once. While a finger moves the land, open panels fade.
- The map button is a small live map; it blinks red when something of yours is under attack.
- The map editor has the same bars; its tools are a strip to swipe.
- Tablets and computers keep the corner layout. The switch is made in `src/ui/hud.js` (`small`) and at the end of `src/ui/style.css`: up to 600 px wide upright, up to 500 px high sideways.

## How it is built

| Part | Rule |
|---|---|
| `src/sim` | The match itself. No three.js, no DOM, no clock, no `Math.random`, no `Math.sin`: only + - * / and square root, which give the same bits on every device. 20 steps a second. |
| `src/view` | Draws the match. Reads the simulation, never writes to it. three.js WebGPURenderer, which falls back to WebGL2. |
| `src/ui` | Touch, mouse, buttons. Turns gestures into commands. |
| `src/net`, `server` | Lockstep: the LAN server collects commands and hands everyone the same numbered turn. A player who drops out gets the list of turns and catches up. On the internet the same referee runs in the browser of the player who keeps the table (`src/net/online.js`); the others hold one WebRTC line to it, or go through the meeting place (`server/meet.js`) when that fails. If the keeper goes away, another device takes over with its own list of turns. Devices with other rules (`__RULES__`, a sum over `src/sim`) are turned away. |
| `tools` | Art, models and music made on the local GPU. |

## How the pictures are made

- **Buildings** (`src/blocks/`): built by code while the match runs, about 13,000 triangles and 20 ms each, in a worker (`worker.js`). `kit.js` makes the shapes, `parts.js` the
  shared pieces and the colours of each region, `old.js` ages 1 to 4, `steam.js` the Steam Age, `late.js` ages 5 to 8, `politics.js` and `regimes.js` how the lines build,
  `homes.js` houses that differ, `pieces.js` walls and gates, `dress.js` the things in the yards, `props.js` the scenery, `ruin.js` what breaks and falls. `index.js` lists them.
- **Their surfaces** (`skins.js`, `livery.js`, `tools/art/textures.py`): every paint knows what it is made of and finds one of 20 photographed surfaces. Wear, moss, rust, soot, bars and rooms behind
  the windows, snow and damage are worked out in the material (`src/view/blocks.js`). `air.js` measures how much sky every point sees. The owner's colour is on roofs, cloths and flags.
- **In a match** `src/view/mason.js` has them built, `town.js` sets them down, with streets between them, ghosts, scaffolds, damage and collapse; `scenery.js` strews
  ruins, boulders, boats and old battlefields over the land and sets lamps along the streets. Scenery is only for the eye: nobody walks into it.

Everything else is modelled in detail once, lit in Blender, and the light and detail are baked onto light bodies. They stay real 3D models, not flat pictures.

- **The older finished buildings**, still to be seen in the editor (`tools/art/designs.py`, `workshop.py`, `bake.py`, `finish.py`): sun and shade are baked in, because buildings and sun never move.
- **Buildings of the other ages, and the great houses of the Middle Ages** (`town.py` → picture model → TRELLIS.2 → `townbake.py` → `finish.py`): drawn from
  our own words, made solid, then baked onto the same light bodies with the same sun. `public/models/ages.json` lists what each set has.
- **Walls, gates and fields of the later ages** (`laterwalls.py`, through `bake.py`): built from plain shapes, because long rows of small pieces have to fit each other exactly.
- **Figures made by hand** (sample: the Rifles): `tools/art/wardrobe.py` dresses a real CC0 body: clothes are cut from its own skin and dropped as cloth, leather, metal and hair are built piece by piece (`tools/art/tailor.py`), then `castbake.py` and `folkpack.py` make the light body of the game.
- **Explosions**: `tools/art/boom.py` works out hot gas, soot and dust in a box of air on the graphics card and photographs it 32 times from the height of the game's camera: how it is lit from five sides, how thick, how hot, and where it moves next. `src/view/blast.js` lights it with the game's own sun and melts one picture into the next along that movement.
- **Masters**: the drawings and the detailed models lie in `art/` (about a gigabyte, not part of the game and not in the repository); the scripts that drew them and made them solid in `tools/art/make`. `castall.py` bakes the figures again, `townbake.py` the buildings.
- **Loading**: a match starts as soon as the buildings of its first minutes are there (`firstHouses` in `src/view/town.js`). The rest comes in while people play, and whatever
  somebody builds comes at once; a scaffold stands in until then. Ships and later armies fetch their sheets when the first one is needed.
- **Streets**: the ground around buildings and the ways between them follow the age: trodden earth, cobbles, concrete, pavement with asphalt, deck plates (`street` in `src/view/land.js`).
- **Ore, stone and crags** (`town.py` → `orebake.py`).
- **People, riders, beasts and machines** (`cast.py` → picture model → TRELLIS.2 → `rig.py`, `castbake.py` with the recipes in `host.py` → `folkpack.py`): one body and one
  set of joints wears everything from a peasant's tunic to powered armour. Paint, the shade of the hollows and the fine relief are baked; the sun is
  worked out live, because people turn. Joints move on the graphics card. Older engines and ships still come from `folk.py` and `herd.py`.
- **Machines** in `host.py`: `camo` lays soft patches of paint over them and leaves the player's colour in bands; `legs` lets a machine walk (`strider`), `rotor` and `prop` turn on the
  graphics card. A drawing must show no badge or lettering: the picture model likes to invent them, and some look like real ones. Look at every drawing before it is made solid.
- **What becomes a good solid**: broad simple shapes. Pipes, ladders and wires turn into crumpled clutter once a model is thinned out, so the words in `town.py` ask for none.
- **Trees** (`grow.cjs` → `woods.py` → `woodpack.py`): 30 trees and 8 bushes grown with our own tree generator. In the game each one is a
  picture on a relief that has real depth, photographed from eight sides: only the side the camera looks from is loaded, the next one when somebody turns the view. Measured against light 3D trees: 160 times fewer triangles
  and about a tenth of the drawing time, for more picture memory. Tried on soldiers and buildings as well: soldiers looked melted and
  buildings cost nothing to begin with, so both stay 3D (`impostors.html` shows the trial, `lab.html` the numbers).
- **The street** on the title screen (`streetkit.py`, `street.py`, `signs.py` → `streetpack.py pack`): rendered once as separate light from
  sun, sky and lamps, laid on a relief. So hour and season can change over it, and the people walking there are the game's own.
- **The journey** behind the menu: the same lane in thirteen streets, from the village over three lands, the Steam Age and the three governments to the
  colony, and back with the end of the world. `src/view/epochs.js` is the timetable (which street, hour, season, people and caption; no drawing),
  `src/view/street.js` shows it, `src/ui/journey.js` is the bar with the ages and the choice. The next street loads while the present one stands; then a front
  comes down the lane, takes the old street apart brick by brick and raises the new one behind it. A fifth picture per street says where snow lies and
  what is a leaf. Devices that ask for less motion get a soft fade instead; the bar has a switch. The houses are built by the game's own block kit
  (`epochblocks.mjs`) and dressed in Blender (`epochs*.py`, `epochkit.py`, `facades.py`): `sh tools/art/epochs.sh`, then `streetpack.py epochs`.
  For a look: `?street=spc_ws` stays in one street, `?hour=19` and `?season=winter` fix the light, `?motion=full` or `calm` the change.
- The player's colour is a mask in the picture, so one bake serves all eight sides.
- **Memory:** whatever only one match needs is given back when it ends (`dispose` in `view.js`, `stop` in `street.js`). A new picture made for a
  match has to be freed there too, or a tablet gives up after a few matches.
- After adding new files to `public`, restart the dev server.

## How the sound is made

Every instrument is calculated (`tools/audio/instruments.py`) and packed into one sheet of single notes. `src/audio/score.js` holds the pieces as
text, `band.js` plays them live: each season has its own piece, each realm family its own instruments, and fighting brings the war music.
The people's voices are original lines spoken by preset voices (`tools/audio/people.py`).
The later ages have a second orchestra (`tools/audio/later.py`), their own pieces (`src/audio/later.js`: two for peace and one for war in each age) and their own voices
(`tools/audio/people_later.py`), from factory hands to troopers in sealed suits. All of it is fetched only when a match reaches the fifth age. `listen.html` plays every piece, instrument and noise on its own.

## Voice between friends

Straight from device to device (WebRTC); if that fails, through the party server. The browser allows the microphone only on the https address.

## Watching a match

Anybody may watch any match that is being played on the internet; nobody has to be asked. "Play with friends" lists them all, the most watched first. Up to sixteen
people for each match, from the start or in the middle of it; four of the places are kept for friends who have the code.

- **The list.** While a match runs, the browser that keeps the table shows it at the meeting place (`show`): the players' names, the land, the kind of game, how long it has
  been going, how many watch. Whatever nobody has shown for two minutes disappears (`src/ui/live.js`, `browse` in `src/net/online.js`).
- **The code** leads straight to a friend's table, and it is needed for a seat there. The list never gives it away: a match has a second word of eight letters, its eye, which is
  good for watching and for nothing else (`?watch=EYE`). The referee asks for the code before it gives anybody a seat (`guarded`).
- **No fuss.** Strangers come and go without a word for each of them; now and then the players read how many there are. Whom the host sends away stays away.

- **Coming late.** Every device plays the same match, so one of the players' devices can hand over a picture of it (`src/net/snap.js`, 40 to 100 KB). The referee
  orders it with a turn (`{ k: 'look' }`) that everybody plays, because at that moment every device has to forget the ways it remembered; otherwise the copy
  would walk differently a little later. A match younger than half a minute is simply played from the start. If a device does not answer, the next one is asked.
- **The screen** (`src/ui/watch.js`): all players with score, people, soldiers and stores; everything is in sight, or only what one player sees. No orders: the referee
  ignores them too.
- **Talking** is the one thing that needs a player's yes. A spectator hears no player and is heard by nobody but the other spectators until a player lets them in, and any player can take them out again. They can ask. The referee
  holds back both their written lines and their voice. Between matches they can sit down and play, and a player can stand up and only watch.

## How soldiers behave by themselves

`eager()` in `src/sim/sim.js` says how far somebody looks for a fight of their own accord: attack: as far as they see; defend: four tiles, and back to the place afterwards;
stand: only what is in reach; peace: never. At peace a fight is dropped at once, also in the middle of a march or when they are hit; only an attack ordered
afterwards counts, and it ends with that one enemy. On a touch screen people at peace attack only when the finger is right on somebody. `test/stance.test.js` tries every stance with every kind of unit.

## The codes for trying things out

They are hidden. Pressing 9 three times brings them out, and hides them again; on a phone or tablet three quick taps on the clock do it. With friends they only work when the host allows them at the table.

## Pictures on http and https

WebGPU exists only on https or localhost. On plain `http://192.168…` tablets use WebGL2, so the look must hold up on both.

## Choosing a land

The setup page draws every land in miniature with the game's own generator and the same seed (`src/ui/sketch.js`), so the picture shows exactly the land that will be played.

## Checking it

- `npm test`: the rules, the same match on every device, the party server.
- `node tools/league.mjs 96 conquest 60 normal` lets the computer play 96 matches against itself and counts who wins, by realm, land and
  seat (`all` instead of `conquest`: every kind of game; `MAP=longshore` picks lands). Two minutes.
- `gallery.html`: every unit, building and land in one grid. `look.html`: one model up close.

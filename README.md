# Aetas Imperio

A real-time strategy game that runs in the browser: gather, build and besiege, from timber huts to star ships. Alone against the computer, or with
friends on one Wi-Fi: PCs, Macs, iPads, tablets and phones in the same match. No account, no internet, no installation on the devices.

![A medieval town with a castle, market and windmill](docs/pictures/medieval-town.jpg)

- **Eight ages**, twelve realms, up to eight sides, eight kinds of game and 24 kinds of land.
- **Governments from the Industrial Age on.** Three to choose from, and changing your mind takes a revolution. In the Space Age the buildings of the free market
  take off and land elsewhere, those of the social democrats mend themselves, and those of the communists go below ground behind blast doors.
- **Missiles, late and dear.** A launch sounds the sirens on every side and forces the blast doors open. What it hits stays poisoned.
- **The year turns.** Farms give little in winter, and rivers freeze: the water that protects you today is a road for your enemy.
- **Every building is made by code**, in the style of its region, age and politics. No two houses are alike; they get damaged, burn and collapse.
- **A map editor** with brushes for water, woods, cliffs and marsh, and with buildings, troops, animals and 50 pieces of scenery to set down.
- **Made for fingers and for a mouse**: everything has a button within reach of a thumb.
- **Voice between friends**, straight from device to device.
- **Friends anywhere**: open a table, send the link, play. The matches run between the players' own browsers, and when the host drops out, somebody else takes over.
- **Watching**: every match on the internet is in a list, and anybody can look on, from the start or in the middle. To play at a table you need its code. Spectators talk with the players only when a player lets them.

## Play offline

You need nothing but this folder and a browser. On a Mac or with Linux, Node.js or Python 3 has to be there, which it often is.

1. Get the folder: the green **Code** button, then **Download ZIP**, and unpack it.
2. Start it:

| System | What to do |
|---|---|
| Windows | Double-click `Play offline.cmd`. If Windows asks, choose "More info", then "Run anyway". |
| Mac | Right-click `play-offline.command`, then "Open". |
| Linux | `sh play-offline.command` |

The game opens in your browser. Keep the small window open while you play; closing it ends the game. Nothing gets installed, nothing goes to the internet.

Best in a current Chrome, Edge or Safari. The game draws with WebGPU and falls back to WebGL 2 where that is missing. If it is slow, choose lighter
pictures in the settings.

## Play with friends over the internet

"Play with friends" opens a table with a code of five letters. Friends open the link or type the code. For this, the game needs a small meeting place where the
browsers find each other; it never sees the match, unless two devices cannot reach each other directly, and then it passes their messages on. It also keeps the list of running matches,
with the names the players have typed, so that anybody can watch one. A match leaves the list when it ends.

- **To try it**: `npm run meet` starts one on this computer, and `npm run dev` finds it by itself.
- **For your own website**: run `server/meet-here.js` on a server behind https, or put `server/aws/template.yaml` on AWS. Then build the game with the address:
  `VITE_HM_MEET=wss://play.example.com npm run build`. Without an address the game offers only the LAN party.
- To find each other's address, the browsers ask a public STUN server. Set your own servers with `VITE_HM_ICE`, a JSON list as in `RTCPeerConnection`.

## Play with friends on one Wi-Fi

This needs [Node.js](https://nodejs.org) on one PC, and the internet once, for the first start.

1. On that PC, double-click `Start LAN party.cmd` (or run `npm install`, then `npm run lan`). The first start builds the game, which takes a moment.
2. If Windows asks whether Node.js may use the network, allow it for **private** networks. Without that, no other device can connect.
3. The window shows two addresses. Everybody opens one of them, or scans the code shown in the lobby.

| Address | What you get |
|---|---|
| `http://…:8790` | Works everywhere at once. No microphone. |
| `https://…:8791` | Microphone, and the better pictures where the device can draw them. |

The https address shows a warning once on every device, because its certificate was made on that PC and not bought from a company.
Choose "Advanced", then "Continue". Only do that for this address, on your own network.

The host's PC only passes messages on; close the window to end the party. A player who drops out opens the same address again and catches up.

## Controls

| | Fingers | Mouse and keys |
|---|---|---|
| Move | drag with one finger | arrow keys, the edge of the screen, or hold the wheel |
| Zoom | pinch | wheel |
| Turn the view | twist with two fingers | Alt and wheel |
| Choose | tap; tap twice for everybody of that kind | left button, or drag a box |
| Choose a group | hold, then drag a box | drag a box; Ctrl and 1 to 9 keep a group |
| Order | tap the ground, a tree or an enemy | right button; Shift adds to the orders |
| Build | tap a building, drag it into place, then ✓ | the same, or its letter |
| What is it? | hold a finger on any button | point at it |

`Play alone` sets up a match against the computer. `Make a land` opens the editor; every land has a short code, so the same one can be played again.
For trying things out, press 9 three times in a match (on a phone or tablet, tap the clock three times). That shows a button with cheat pages, where you can also type `army 20`, `gold 5000`, `age 7`, `map` or `speed 4`.

![The same game in later ages](docs/pictures/later-ages.jpg)

![In the Space Age a town of the free market takes off](docs/pictures/town-takes-off.jpg)

## For whoever works on it

| Command | What it does |
|---|---|
| `npm install` | Fetches three.js, vite and the rest, once |
| `npm run dev` | The game on http://localhost:5200, reloading on every change |
| `npm test` | The rules, "same match on every device", and the party server |
| `npm run build` | The finished game in `dist`, for any web server |
| `npm run build:play` | The ready game in `play`, for playing offline. Run it before you commit a change to the game |
| `npm run lan` | The party server |

| Folder | What is in it |
|---|---|
| `src/sim` | The rules. The same input gives the same match on every device |
| `src/blocks` | The buildings and scenery, made from shapes by code |
| `src/view` | Drawing: land, water, weather, buildings, troops |
| `src/ui`, `src/audio`, `src/net` | Buttons and menus, music and sound, the network |
| `server` | The LAN party, and the meeting place for friends on the internet |
| `public` | Pictures, bodies, sounds |
| `tools` | The scripts that made the art, the music and the voices |

`docs/DESIGN.md` explains how it is built, `CREDITS.md` where everything comes from.
`server/.local` holds the private certificate key of the PC that hosts a party: never publish or send that folder.

## Forks, ports and pull requests

All free, all welcome, and nobody has to ask first: fork the game, port it to another engine or device, publish it, sell it, or send your changes back as a pull request.
[CONTRIBUTING.md](CONTRIBUTING.md) says where to begin.

## Licence

The game is under the [MIT licence](LICENSE): use it, change it, pass it on, as long as the licence text stays with it. That goes for the code and for the
pictures, bodies, sounds, music and voices made for it. What comes from others keeps its own licence: `CREDITS.md` lists it, and
`THIRD-PARTY.txt` holds the licence texts of three.js and the lettering.

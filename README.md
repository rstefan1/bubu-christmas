# Bubu și cadourile pierdute

A static, third-person Christmas treasure hunt with Romanian UI. Help Bubu
find six lost presents in each of nine levels and carry them to the decorated
tree, one at a time.
The game needs WebGL 2. There is no build step, backend or external CDN.

## Run locally

From the repository root, run `python3 -m http.server 8026`, then open
[the game](http://localhost:8026/) or [the model viewer](http://localhost:8026/preview.html).
Use HTTP, since browsers restrict module loading from file URLs.

## Levels

All nine levels are available immediately from the homepage. The menu uses
static previews and loads no 3D engine. The pause and victory menus link
back to the homepage. A victory also offers the next level when available.

| Level | Direct link | Jump target |
| --- | --- | --- |
| Camera de Crăciun | [Room](./play.html?level=room) | Books |
| Laboratorul de informatică | [Lab](./play.html?level=lab) | Cable box |
| Bucătăria | [Kitchen](./play.html?level=kitchen) | Biscuit tin |
| Casa bunicilor | [House](./play.html?level=house) | Bench in the second room |
| Curtea înzăpezită | [Yard](./play.html?level=yard) | Sled |
| Pădurea fermecată | [Forest](./play.html?level=forest) | Tree stump |
| Târgul de Crăciun | [Market](./play.html?level=market) | Toy crate |
| Gara de munte | [Station](./play.html?level=station) | Blue suitcase |
| Curtea școlii | [School](./play.html?level=school) | Podium |

## Play

| Action | Desktop | Touch |
| --- | --- | --- |
| Move relative to the camera | WASD or arrows | Left joystick |
| Look around | Drag, or Q and R to turn | Drag the scene |
| Jump | Space | Up button |
| Pick up or deliver a present | E | Present button |
| Toggle direction hints | H or light bulb | Light bulb |
| Pause and read instructions | Escape or pause | Pause |

Jump to reach the elevated present in each level. Bring each present
close to the tree and interact again. The counter tracks delivered gifts.
Delivered and carried gifts are saved by level in browser local storage.
Bubu returns to the starting point on reload. Completed levels can be replayed.

## Publish

Serve the repository as static files, including `assets/`, `shared/`,
`levels/`, `room/` and `vendor/`. All game URLs are relative. To integrate with
`lumea-lui-bubu` after the desired revision is available on GitHub,
add this repository as a submodule in the parent site, following its
existing train layout.

```sh
git submodule add -b master https://github.com/rstefan1/bubu-gift.git gift
```

Link to `./gift/` from the village. Test the parent site with `make serve`.
The game does not modify or publish the parent repository.

## Implementation

- `levels/catalog.js` lists the level names and dynamic imports for both pages.
- `levels/scene.js` builds shared scenery and `levels/winter.js` adds snow.
- `game.js` handles input, physics, the camera, audio and game progress.
- `room/room.js` defines the first level, its spawn point, colliders,
  presents and tree. Positions are in decimetres. Y is up.
- `shared/bubu.js` builds Bubu using smooth geometry based on the plush toy.
  Bubu is about 13.5 cm tall including the antennae.
- `shared/art.js` provides geometry, textures and draw batching.
- `vendor/` contains Three.js r170 and its MIT license.

## Graphics quality

Quality starts on **Automat** every visit. The pause menu shows the active
profile and lets players lock a profile for the current session. Changing
quality replaces visual models without resetting progress.

| Profile | Floor and rug textures | Shadow map | Maximum 3D pixels |
| --- | --- | --- | --- |
| Economic | 512 × 512 | Contact shadows only | 380,000 |
| Normal | 1024 × 1024 | 512 × 512 | 960,000 |
| Ridicat | 2048 × 2048 | 1024 × 1024 | 2,100,000 |

Automatic mode starts at Normal, or Economic when the browser reports at
most 2 GB of memory, at most four logical processors, or data saving.
It steps down after two slow samples (under 27 FPS) or one very slow
sample (under 16 FPS). Two further resolution reductions are available
on Economic. Promotion takes six fast samples (over 49 FPS) and is
blocked for 45 seconds after a downgrade. With data saving enabled,
automatic mode stays within Economic. UI and controls retain CSS resolution.

Manual Economic targets at most 30 FPS. Other modes target at most 60 FPS.
These are limits, not guaranteed frame rates. Hardware WebGL 2 acceleration
is recommended. The game has no WebGL 1 or 2D fallback.

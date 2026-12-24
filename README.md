# Bubu și magia Crăciunului

A static third-person Christmas adventure in Romanian. The game uses local
Three.js modules, procedural models and Web Audio. It requires WebGL 2.
There is no build step, backend or external CDN.

## Run locally

Run `python3 -m http.server 8026` in the repository root and open
[the game](http://localhost:8026/) or [the model viewer](http://localhost:8026/preview.html).
Use HTTP, since browsers restrict module loading from file URLs.

## Adventures

All nine main levels are available immediately. Each has four missions.
The fourth mission awards a star and a wearable item. Finishing all nine
main levels unlocks Santa's village, including the direct link. Completing
the village unlocks a crown and [a printable diploma](./diploma.html).

| Level | First three missions | Final mission |
| --- | --- | --- |
| [Camera de Crăciun](./play.html?level=room) | Return gifts, climb to the star and start the toy train | Push blocks off the rug to free a teddy bear |
| [Laboratorul de informatică](./play.html?level=lab) | Catch the mouse, design a card and land on the keys 1, 2, 3 and 4 times | Enter the monitor and jump across numbered chips on a motherboard |
| [Bucătăria](./play.html?level=kitchen) | Jump onto the table to fill the bowl, decorate biscuits, bake and serve | Roll yarn through the kitchen for the kitten |
| [Casa bunicilor](./play.html?level=house) | Repeat a melody, open the chest and light lanterns | Play eight phrases of “Astăzi s-a născut Hristos” and hear the concert |
| [Curtea înzăpezită](./play.html?level=yard) | Roll a snowman, clear a path and steer a sled | Dodge incoming snowballs and hit the snowman six times |
| [Pădurea fermecată](./play.html?level=forest) | Reunite a rabbit family, cross the stream and follow fireflies | Take gifts from under the tree to the rabbit, fox and owl |
| [Târgul de Crăciun](./play.html?level=market) | Hit targets, shop at stalls and repair the carousel | Steer a balloon through hoops for golden snowflakes |
| [Gara de munte](./play.html?level=station) | Match bags to cars, repair a coupling and dispatch the train | Operate points and drive a miniature train |
| [Curtea școlii](./play.html?level=school) | Score goals and baskets, run the relay and reach the podium | Skate a star on the ice |
| [Satul lui Moș Crăciun](./play.html?level=village) | Lead the reindeer, assemble toys and deliver presents by sleigh | Crown and diploma |

## Play

- Walk with WASD, arrows or the touch stick. Drag to look around or turn with Q and R.
- Use Space or the jump button to jump. Use E or the on-screen E to interact.
- Tap the direction arrow to face the objective. H toggles hints or activates extra help in a finale.
- Esc opens the pause menu. Preview changes and press Confirmă to keep a choice.
- Use the top left arrow to return to the menu. Fullscreen is available in supported browsers.
- Use the [wardrobe](./wardrobe.html) to combine accessories. Items in the same slot replace one another.

Finish all nine final missions for the magic wings. Hold the jump button
or Space to glide for up to 2.5 seconds after reaching the top of a jump.
Toggle the wings in the wardrobe. The wings work in free exploration across
all maps. Forest deliveries use the regular map and controls. Each pickup and
delivery saves progress. The other finales have their own controls.

The game saves a checkpoint before entering a separate finale. Returning to the
map during a finale restarts that activity on the next attempt. Pause after
finishing a level to replay its finale independently. Players who finished a
three-mission level in a previous version keep its star and accessory and
can go straight to the new finale. The wings require the nine new finales.

Progress, outfits and preferences use browser-local storage under
`bubu-christmas:v2:`. IndexedDB keeps a second copy for recovery when a
localStorage entry is missing or damaged. Replaying a level keeps the furthest
checkpoint and earned rewards. Reload resumes the replay in that history entry.
Clearing all site data removes both copies. The original gift hunt's
`bubu-gift:v1:` data is separate. The diploma name is drawn locally and is
never sent or saved by the game.

## Snowball fight

Move left or right to line up a throw. The dotted line turns green when
Bubu faces the snowman. Use E to throw straight ahead. When the snowman raises
a snowball, dodge sideways or take cover behind a wall. A hit scores
100 points and a dodge or block scores 25. Six hits finish the round.

## Music and cameras

Five instrumental arrangements play locally as soon as the level is ready, or
after the first input when the browser blocks sound until then. The sound
button controls music and effects together. Opening the pause menu suspends
the audio clock. In the house the backing music falls silent during the bell
exercises so the player can hear each cue. The final song plays in full once
the eight fragments are complete.

The main camera keeps the player's chosen orbit. Static scenery retains
per-object index ranges inside the material batches, so an obstructing wall
or piece of furniture can disappear without hiding unrelated objects.
Separate finales frame their own play area.

## Project structure

- `start.js` validates the route before loading the renderer.
- `levels/catalog.js` lists the level names and lazy imports. `levels/` and
  `room/` build the world in decimetres with Y up.
- `game.js` handles physics, third-person camera, input and rendering.
- `missions/core.js` handles checkpoints, actions and hints. Each level has
  a script under `missions/` with the same ID as its catalog entry.
- `finales/session.js` isolates the temporary scene and its camera, using the
  same renderer as the main level. Separate finales live under `finales/`.
- `shared/bubu.js` builds Bubu using smooth geometry based on the plush toy.
  Bubu is about 13.5 cm tall including the antennae.
- `tools/plush.py` paints Bubu's fur strand by strand into `assets/plush*.webp`,
  including the soft shade between parts. The game only shows this texture. The
  wardrobe and the model viewer add four thin fur layers on the Ridicat profile.
- `shared/art.js` provides geometry, textures and draw batching.
- `vendor/` contains Three.js r170 and its MIT license.

## Browser checks

With Python Playwright and its Chromium installed, run `python3 tests/browser.py`.
The test serves local files under a simulated subdirectory and uses a fresh
browser context. It advances the mission clock and finds free positions
near objectives. It also tests audio output, live previews, keyboard and
touch jumps, saving partial progress, a wrong wagon, sled
boarding, all nine final missions, cancellation and replay, touch layouts,
a quality change, the nine-star gate, gliding and the PNG download. Test instrumentation is only added by Playwright.

## Graphics quality

Quality defaults to **Automat**. The monitor button opens **Setări video** in every level. It shows the active
profile and saves the selection across levels in this browser. Changing
quality replaces visual models without resetting progress.

| Profile | Floor and rug textures | Shadow map | Maximum 3D pixels |
| --- | --- | --- | --- |
| Economic | 512 × 512 | Contact shadows only | 380,000 |
| Normal | 1024 × 1024 | 512 × 512 | 960,000 |
| Ridicat | 2048 × 2048 | 1024 × 1024 | 2,100,000 |

Automatic mode starts at Normal, or Economic when the browser reports at
most 2 GB of memory, at most four logical processors, or data saving.
While the loading message is visible, it times a few frames and switches to a
lighter profile, or to a lower resolution on Economic, if they take over 30 ms.

During play it changes the resolution, in three steps, because changing the
profile rebuilds the level and freezes the screen. One slow second changes nothing.
The resolution drops one step after three slow samples in a row (under 27 FPS)
and to the minimum after two very slow ones (under 16 FPS). It rises after six
fast samples (over 49 FPS) or twelve over 37 FPS, but not within 20 seconds of a
drop. If the higher resolution is too slow again, each new attempt waits twice
as long. Only phones and tablets use the lowest of the three steps: a laptop
keeps at least 640,000 pixels, or 380,000 on Economic. Only a game that stays slow at the lowest
resolution moves to Economic on the spot, once, with a message.

The profile that suits the device is saved and used from the next level on:
a higher one after such fast samples at full resolution, a lower one if loading
or a phone's lowest resolution showed that it is too heavy. If the game climbs back to
full resolution, the next level keeps the profile. After a slowdown, automatic mode
does not try a higher profile for a day. With data saving enabled it stays
within Economic. UI and controls retain CSS resolution.

Manual Economic targets at most 30 FPS. Other modes target at most 60 FPS.
These are limits, not guaranteed frame rates. Hardware WebGL 2 acceleration
is recommended. The game has no WebGL 1 or 2D fallback.

### Testing the WebGL 2 help screen

Open `index.html?test=webgl2`, `play.html?level=room&test=webgl2` or
`wardrobe.html?test=webgl2`. The preview applies only to that URL.
**Încearcă din nou** removes the test parameter and checks the same page
again, preserving the selected level. To test a real context failure,
launch Chromium with `--disable-webgl` and open the regular URLs.

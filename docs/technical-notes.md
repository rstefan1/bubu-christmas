# Technical notes

How the game gives rewards, saves progress, plays music, moves the camera and adapts to the device.
For an overview of the project, see the [README](../README.md).

## Rewards and finales

- The magic wings need all nine finales. They glide for up to 2.5 seconds after the top of a jump, in free exploration
  on every map, and can be turned off in the wardrobe.
- Accessories in the same slot replace one another.
- After a level is finished, its finale can be replayed on its own from the pause menu.
- In the snowball fight, the dotted line turns green when Bubu faces the snowman. A hit scores 100 points and a dodge
  or a block scores 25. Six hits finish the round.

## Saved progress

Progress, outfits and preferences use browser-local storage under `bubu-christmas:v2:`. IndexedDB keeps a second
copy for recovery when a localStorage entry is missing or damaged. Clearing all site data removes both.

- Replaying a level keeps the furthest checkpoint and the earned rewards. Reloading resumes the replay in that
  history entry.
- The game saves a checkpoint before entering a separate finale. Returning to the map during a finale restarts that
  activity on the next attempt.
- In the forest, whose finale uses the regular map and controls, each pickup and delivery saves progress.
- Players who finished a three-mission level in a previous version keep its star and accessory and can go straight
  to the new finale. The wings require the nine new finales.
- The original gift hunt's `bubu-gift:v1:` data is separate.
- The name on the diploma is drawn locally and is never sent or saved.

## Music

Five instrumental arrangements play as soon as the level is ready, or after the first input when the browser blocks
sound until then. The sound button controls music and effects together, and the pause menu suspends the audio clock.

In Grandmother's house the backing music falls silent during the bell exercises, so the player can hear each cue.
The final song plays in full once its eight fragments are complete.

## Camera

The main camera keeps the player's chosen orbit. Static scenery retains per-object index ranges inside the material
batches, so an obstructing wall or piece of furniture can disappear without hiding unrelated objects. Separate
finales frame their own play area.

## Graphics quality

The monitor button opens **Setări video** in every level. It shows the active profile and saves the selection across
levels in this browser. Changing quality replaces the visual models without resetting progress.

| Profile | Floor and rug textures | Shadow map | Maximum 3D pixels |
|---|---|---|---|
| Economic | 512 × 512 | Contact shadows only | 380,000 |
| Normal | 1024 × 1024 | 512 × 512 | 960,000 |
| Ridicat | 2048 × 2048 | 1024 × 1024 | 2,100,000 |

Manual Economic targets at most 30 FPS; the other modes target at most 60 FPS. These are limits, not guaranteed frame
rates. The interface and controls always keep the full CSS resolution.

### Automatic mode

**Automat** is the default. It starts at Normal, or at Economic when the browser reports at most 2 GB of memory, at
most four logical processors, or data saving. While the loading message is visible, it times a few frames and switches
to a lighter profile, or to a lower resolution on Economic, if they take over 30 ms.

During play it changes the resolution, in three steps, because changing the profile rebuilds the level and freezes the
screen:

- One slow second changes nothing.
- The resolution drops one step after three slow samples in a row (under 27 FPS), and to the minimum after two very
  slow ones (under 16 FPS).
- It rises after six fast samples (over 49 FPS) or twelve over 37 FPS, but not within 20 seconds of a drop. If the
  higher resolution is too slow again, each new attempt waits twice as long.
- Only phones and tablets use the lowest step. A laptop keeps at least 640,000 pixels, or 380,000 on Economic.
- Only a game that stays slow at the lowest resolution moves to Economic on the spot, once, with a message.

The profile that suits the device is saved and used from the next level on: a higher one after such fast samples at
full resolution, a lower one if loading or a phone's lowest resolution showed that it is too heavy. If the game climbs
back to full resolution, the next level keeps the profile. After a slowdown, automatic mode does not try a higher
profile for a day. With data saving enabled it stays within Economic.

## Bubu's fur

`tools/plush.py` paints the fur strand by strand into `assets/plush*.webp`, including the soft shade between parts.
The game only shows this texture. The wardrobe and the model viewer add four thin fur layers on the Ridicat profile.

## The WebGL 2 help screen

The game has no WebGL 1 or 2D fallback; without WebGL 2 it shows a help screen. To preview it, open
`index.html?test=webgl2`, `play.html?level=room&test=webgl2` or `wardrobe.html?test=webgl2`. The preview applies only to
that address: **Încearcă din nou** removes the parameter and checks the same page again, preserving the selected level.

To test a real context failure, launch Chromium with `--disable-webgl` and open the regular addresses.

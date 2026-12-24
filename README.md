# Bubu și magia Crăciunului

**A 3D Christmas adventure for children, played in the browser.**

A whirl of snow has scattered the stars that show the way to Santa's village. Bubu, a plush ladybug, explores nine
winter worlds, helps her friends and gathers the stars again, one mission at a time. The game is in Romanian.

![Bubu in the Christmas room, in front of the fireplace and the tree](docs/room.jpg)

| | |
|---|---|
| ![Bubu at the mountain station, next to a steam train](docs/station.jpg) | ![Bubu in the snowy schoolyard, among footballs and basketballs](docs/school.jpg) |
| ![Bubu with magic wings in Santa's village](docs/village.jpg) | ![The wardrobe, where Bubu wears a Santa hat, a scarf and wings](docs/wardrobe.jpg) |

## Highlights

- **Ten worlds, 39 missions.** Bake biscuits, drive a train, steer a sled, conduct a bell concert, win a snowball fight.
- **Rewards worth wearing.** Every world gives Bubu an accessory; all nine finales give her wings, and Santa's village a printable diploma.
- **Works on laptops, tablets and phones**, with a keyboard and mouse or by touch.
- **Adapts to the device.** Resolution and detail follow the measured speed, so modest hardware can play too.
- **Music made in code.** Five traditional carols and every sound are synthesised with Web Audio; there are no recordings.
- **No build step and no packages to install.** Plain HTML, CSS and JavaScript modules; Three.js is included in the repository.
- **Private.** No accounts and no tracking; progress stays in the browser.

## Getting started

You need Python 3, only to serve the files, and a browser with WebGL 2.

```sh
git clone https://github.com/rstefan1/bubu-christmas.git
cd bubu-christmas
python3 -m http.server 8026
```

Open <http://localhost:8026>. To play on a phone or tablet in the same network, open
`http://<your computer's address>:8026` on it.

### Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or the arrows | the stick |
| Look around | drag, or <kbd>Q</kbd> and <kbd>R</kbd> | drag |
| Jump | <kbd>Space</kbd> | the jump button |
| Glide, with the wings | hold <kbd>Space</kbd> | hold the jump button |
| Pick up, use, throw | <kbd>E</kbd> | the action button |
| Hint | <kbd>H</kbd> | the light bulb |
| Pause | <kbd>Esc</kbd> | the pause button |

## The ten worlds

The first nine are open from the start, in any order. Each has three missions and a finale, which awards a star and an
accessory. The nine stars open the way to Santa's village.

| | World | Missions | Finale |
|--:|---|---|---|
| 1 | Camera de Crăciun | return the gifts, climb to the star, start the toy train | free a teddy bear from the toy blocks |
| 2 | Laboratorul de informatică | catch the mouse, design a card, jump on giant keys | cross a motherboard, from chip to chip |
| 3 | Bucătăria | fill the bowl, decorate biscuits, bake and serve | roll a ball of yarn to the kitten |
| 4 | Casa bunicilor | repeat a melody, open the chest, light the lanterns | play a carol on bells |
| 5 | Curtea înzăpezită | roll a snowman, clear the path, steer a sled | win a snowball fight |
| 6 | Pădurea fermecată | reunite a rabbit family, cross the stream, follow fireflies | bring gifts to the rabbit, the fox and the owl |
| 7 | Târgul de Crăciun | hit the targets, shop at the stalls, repair the carousel | fly a balloon through hoops |
| 8 | Gara de munte | sort the luggage, repair a coupling, send off the train | switch the points and drive a small train |
| 9 | Curtea școlii | score goals and baskets, run the relay, reach the podium | skate a star on the ice |
| ★ | Satul lui Moș Crăciun | lead the reindeer, assemble toys, deliver presents by sleigh | receive the crown and the diploma |

## Project structure

```text
index.html, home.*      the menu
play.html, game.*       a level: physics, camera, input and rendering
wardrobe.*, diploma.*   Bubu's accessories and the printable diploma
preview.html            viewer for the 3D model of Bubu
start.js                checks the address before loading the renderer
levels/, room/          the scenery of each world; levels/catalog.js lists them
missions/               the missions of each world; core.js handles checkpoints, actions and hints
finales/                the finales played in a scene of their own
shared/                 Bubu, animals, drawing, music, saved progress, graphics quality
assets/                 textures and menu pictures
tests/                  browser checks
tools/                  the script that paints Bubu's fur
vendor/                 Three.js r170
docs/                   technical notes and the pictures on this page
```

A world keeps the same ID everywhere: `station` is listed in `levels/catalog.js`, built in `levels/station.js` and
played through `missions/station.js` and `finales/station.js`. The forest and Santa's village have no separate finale
file: they are played entirely on their own map. Distances are in decimetres, with Y up; Bubu is about
13.5 cm tall.

[Technical notes](docs/technical-notes.md) explain the rewards, saved progress, music, the camera and the graphics
profiles.

## Development

There is nothing to compile: edit a file and reload the page. Local scripts are imported with a version, such as
`art.js?v=20261223-5`. Change it wherever the file is imported when you publish a new version, so that browsers do not
keep the old one.

### Checks

The checks play the game in a real browser through [Playwright](https://playwright.dev/python/).

```sh
pip install playwright
playwright install chromium
python3 tests/browser.py
```

They go through all the missions and finales, on several screen sizes, and also cover saved progress, rewards, touch
controls, automatic quality and the diploma.

### Bubu's fur

The painted textures are in `assets/`, so the game does not need this tool. To paint them again:

```sh
pip install numpy opencv-python-headless pillow
python3 tools/plush.py
```

## License

- **Code**, including the 3D models, drawings and sound effects it makes: [MIT](LICENSE).
- **Pictures, musical arrangements and texts:** [CC BY-NC-ND 4.0](LICENSE-CONTENT.txt). They may be shared with
  attribution, but not sold or published in a modified form.
- **Not covered:** the likeness of Bubu, which is based on a commercially sold plush toy; the traditional melodies of
  the carols; and Three.js, which has [its own MIT license](vendor/LICENSE).

Created by Robert Ștefan.

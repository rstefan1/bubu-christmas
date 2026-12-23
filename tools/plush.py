"""Paint Bubu's plush strand by strand into assets/plush*.webp.

  python3 tools/plush.py          (needs numpy, opencv-python-headless and pillow)

Each part is an ellipsoid with the UVs of a Three.js SphereGeometry. The layout
must match `parts` in shared/bubu.js. Colour includes the shade between strands
and near neighbouring parts, so the game does not have to compute it. Alpha holds
the height of the pile for the fur layers.
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
SIZE, GUTTER, FINE = 1024, 6, 2

# name: atlas x, y, width, height, centre and radii in cm (x, up, forward) as in
# shared/bubu.js, colour, tufts, strand length, darkest shade
PARTS = {
    'shell': (0, 0, 1024, 448, (0, 5.7, -2.8), (6.1, 5.35, 8.54), '#d8241b', 9500, .5, .4),
    'cheeks': (0, 448, 1024, 256, (0, 6.25, 7.9), (4.42, 3.71, 2.58), '#f8c0a6', 6500, .34, .5),
    'head': (0, 704, 512, 160, (0, 6.7, 6.0), (4.87, 4.75, 3.45), '#231b1b', 5600, .4, .35),
    'collar': (512, 704, 512, 160, (0, 6.2, 3.65), (4.92, 4.59, 1.9), '#f6efdc', 2600, .6, .42),
    'nose': (0, 864, 512, 160, (0, 6.42, 10.6), (1.32, 1.31, .95), '#f8b99c', 900, .26, .5),
    'leg': (512, 864, 512, 160, (0, 1.1, 0), (1.69, 1.04, 2.06), '#231b1b', 1500, .28, .35),
}
TILT = .28  # the face looks slightly up

# Spots of the shell: side, height, toward the head, radius (as directions).
SPOTS = [(0, .8, -.62, .125), (0, 1, .1, .135), (0, .72, .72, .13),
         (.62, .6, -.55, .15), (.66, .72, .02, .165), (.55, .52, .66, .155),
         (.93, .12, -.3, .15), (.92, .1, .42, .15), (.35, .05, -.95, .14)]


def linear(text):
    c = np.array([int(text[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def smooth(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def strands(name, width, height, rng):
    """Shade and height of the pile, painted from the roots to the tips."""
    *_, radii, _, tufts, length, dark = PARTS[name]
    radii = np.array(radii)
    each, joints = 14, 4
    # Even cover of the ellipsoid: keep directions in proportion to their area.
    way = unit(rng.normal(size=(tufts * 6, 3)))
    way = way[rng.random(len(way)) < (lambda a: a / a.max())(np.linalg.norm(way / radii, axis=1))][:tufts]
    normal = unit(way / radii)
    root = way * radii

    def tangent(v, n):
        return v - n * (v * n).sum(-1, keepdims=True)
    lean = tangent(rng.normal(size=root.shape) + (0, -.35, -.5), normal)
    tip = root + lean * length * .5
    # Strands start spread around their tuft and meet near its tip.
    spread = tangent(rng.normal(size=(len(root), each, 3)), normal[:, None]) * length * .42
    start = root[:, None] + spread
    end = tip[:, None] + spread * .3 + tangent(rng.normal(size=spread.shape), normal[:, None]) * length * .1
    wild = rng.uniform(.8, 1.15, (len(root), each)) * rng.uniform(.8, 1.1, (len(root), 1))
    reach = rng.uniform(.6, 1, (len(root), each)) * rng.uniform(.7, 1, (len(root), 1))
    along = unit(end - start)
    side = unit(np.cross(along, normal[:, None])) * .022

    def spot(p):
        d = unit(p / radii)
        turn = np.arctan2(d[..., 2], -d[..., 0]) % (2 * np.pi)
        angle = np.arccos(np.clip(d[..., 1], -1, 1))
        return np.stack([turn / (2 * np.pi) * width, angle / np.pi * height], -1)

    jobs = []
    for joint in range(joints):
        a, b = joint / joints, (joint + 1) / joints
        quad = np.stack([spot(start + (end - start) * t + side * s * (1 - .45 * t))
                         for t, s in ((a, -1), (a, 1), (b, 1), (b, -1))], -2).reshape(-1, 4, 2)
        # Strands across the seam continue on the other edge.
        x = quad[..., 0]
        wide = np.ptp(x, axis=1) > width / 2
        x[wide] += np.where(x[wide] < width / 2, width, 0)
        shade = 255 / 1.3 * wild * (dark + (1.12 - dark) * b)
        jobs.append((quad, shade.ravel(), (255 * reach * b).ravel()))
    return jobs


def slice_of(name, width, height, left, right):
    """The strands of one vertical slice, from the roots to the tips."""
    paper = np.zeros((height, right - left, 3), np.uint8)
    paper[..., 0] = 255 * PARTS[name][-1] * .62
    for quad, shade, tall in strands(name, width, height, np.random.default_rng(sum(map(ord, name)))):
        for shift in (0, -width):
            moved = quad + (shift - left, 0)
            x = moved[..., 0]
            seen = (x.max(1) > 0) & (x.min(1) < right - left) & (np.ptp(x, axis=1) < width / 4)
            for i in np.flatnonzero(seen):
                cv2.fillConvexPoly(paper, np.round(moved[i] * 16).astype(np.int32),
                                   (float(shade[i]), float(tall[i]), 0), cv2.LINE_8, 4)
    return paper[..., :2]


def near(point, name, reach):
    """Shade close to another part: 0 in the crease, 1 beyond `reach` cm."""
    centre, radii = (np.float32(PARTS[name][i]) for i in (4, 5))
    gap = (np.linalg.norm((point - centre) / radii, axis=-1) - 1) * radii.min()
    return smooth(-.1 * reach, reach, gap)


def paint(name, paper):
    x, y, w, h, centre, radii, color, *_ = PARTS[name]
    inner = np.array([w, h]) - 2 * GUTTER
    height, width = paper.shape[:2]
    shade, tall = (paper[..., i].astype(np.float32) / 255 for i in (0, 1))
    shade *= 1.3
    v, u = np.mgrid[0:height, 0:width].astype(np.float32)
    turn = (u + .5) / width * 2 * np.pi
    angle = (v + .5) / height * np.pi
    d = np.stack([-np.cos(turn) * np.sin(angle), np.cos(angle), np.sin(turn) * np.sin(angle)], -1).astype(np.float32)
    point = d * np.float32(radii)
    if name == 'cheeks':
        c, s = np.cos(TILT), np.sin(TILT)
        point = point @ np.float32([[1, 0, 0], [0, c, -s], [0, s, c]])
    point = point + np.float32(centre)
    rgb = np.broadcast_to(linear(color), d.shape).copy()
    light = shade
    if name == 'shell':
        spots = np.zeros((height, width))
        # The pile blurs the edges of the dye.
        ragged = cv2.GaussianBlur(shade, (0, 0), 2.5) - cv2.GaussianBlur(shade, (0, 0), 14)
        for sx, sy, sz, radius in SPOTS:
            for mirror in {1, -1 if sx else 1}:
                c = unit(np.array([sx * mirror, sy, sz]))
                far = np.arccos(np.clip(d @ c, -1, 1)) + ragged * .05
                spots = np.maximum(spots, smooth(radius + .022, radius - .022, far))
        rgb += (linear('#43131f') - rgb) * spots[..., None]
        seam = np.exp(-(point[..., 0] / .17) ** 2) * smooth(.05, .35, d[..., 1])
        light = light * (1 - .6 * seam)
        light = light * (.5 + .5 * near(point, 'collar', 1.1))
    if name == 'collar':
        light = light * (.55 + .45 * near(point, 'shell', .7)) * (.6 + .4 * near(point, 'head', .6))
    if name == 'head':
        light = light * (.55 + .45 * near(point, 'collar', .8))
    if name == 'cheeks':
        light = light * (.62 + .38 * near(point, 'nose', .85)) * (.7 + .3 * near(point, 'head', .6))
        # The stitches of the smile hold the pile down, as in stitch() of shared/bubu.js.
        gap = np.abs(d[..., 1] + .923 - .54 * (d[..., 0] / .737) ** 2)
        tall = tall * np.where((np.abs(d[..., 0]) < .8) & (d[..., 2] > 0), smooth(.03, .1, gap), 1)
    if name == 'nose':
        light = light * (.7 + .3 * near(point, 'cheeks', .5))
    # Light rarely reaches the belly.
    light = light * (1 - (.32 if name != 'leg' else .2) * smooth(.15, -.85, d[..., 1]))
    # A soft relief, lit from above.
    soft = cv2.GaussianBlur(tall, (0, 0), 1.6)
    light = light * (1 + 1.25 * np.clip(np.roll(soft, -2, 0) - np.roll(soft, 2, 0), -.25, .25))
    full = np.dstack([rgb * light[..., None], tall])
    small = cv2.resize(full, tuple(int(n) for n in inner), interpolation=cv2.INTER_AREA)
    small = np.pad(small, ((0, 0), (GUTTER, GUTTER), (0, 0)), 'wrap')
    return x, y, np.pad(small, ((GUTTER, GUTTER), (0, 0), (0, 0)), 'edge')


def encode(atlas):
    rgb = np.clip(atlas[..., :3], 0, 1)
    rgb = np.where(rgb <= .0031308, rgb * 12.92, 1.055 * rgb ** (1 / 2.4) - .055)
    # Never fully transparent: decoders may drop the colour there.
    alpha = .25 + .75 * np.clip(atlas[..., 3:], 0, 1)
    return np.round(np.dstack([rgb, alpha]) * 255).astype(np.uint8)


def save(image, name, **options):
    Image.fromarray(image).save(ASSETS / name, method=6, **options)


def main():
    cv2.setNumThreads(1)
    atlas = np.zeros((SIZE, SIZE, 4))
    with ProcessPoolExecutor(4) as pool:
        slices = {}
        for name, (_, _, w, h, *_) in PARTS.items():
            width, height = (w - 2 * GUTTER) * FINE, (h - 2 * GUTTER) * FINE
            edges = np.linspace(0, width, 9 if name == 'shell' else 5 if name == 'cheeks' else 2).astype(int)
            slices[name] = [pool.submit(slice_of, name, width, height, a, b) for a, b in zip(edges, edges[1:])]
        papers = {name: np.concatenate([job.result() for job in jobs], 1) for name, jobs in slices.items()}
        for x, y, tile in pool.map(paint, papers, papers.values()):
            atlas[y:y + tile.shape[0], x:x + tile.shape[1]] = tile
        full = encode(atlas)
        half = encode(cv2.resize(atlas, (SIZE // 2, SIZE // 2), interpolation=cv2.INTER_AREA))
        for job in [pool.submit(save, full, 'plush.webp', quality=86, alpha_quality=60, exact=True),
                    pool.submit(save, full[..., :3], 'plush-1024.webp', quality=82),
                    pool.submit(save, half[..., :3], 'plush-512.webp', quality=80)]:
            job.result()


if __name__ == '__main__':
    main()

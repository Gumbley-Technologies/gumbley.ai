"""Turns rendered frames into what the site loads.

    python3 export.py <folder with <scene>/<act>-<frame>.png> [scene ...]

Writes assets/art/<scene>.webp, the still, and assets/scenes/<scene>.mp4, the
loop. The video holds colour in its top half and transparency in its bottom
half, because no single see-through video format plays in every browser. site.js
puts the halves back together. plays.py says in which order the acts play.
Needs ffmpeg.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from plays import LOOPS, STEPS, TRADES

FPS = 15
ROOT = (np.sqrt(np.arange(256) / 255) * 255 + 0.5).astype(np.uint8)   # alpha is stored as its square root, so faint shadows keep their steps
GLASS = np.array([.88, .95, 1], np.float32)                           # the tint of the magnifying glass
NAVY = np.array([.05, .17, .40], np.float32)                          # shadows are the brand's navy, not grey


def blur(a, r):
    k = np.exp(-np.arange(-int(3 * r), int(3 * r) + 1) ** 2 / (2 * r * r)).astype(np.float32); k /= k.sum(); n = len(k) // 2
    for ax in (0, 1):
        pad = [(0, 0)] * a.ndim; pad[ax] = (n, n); b = np.pad(a, pad, mode='edge'); a = sum(w * np.take(b, range(i, i + a.shape[ax]), ax) for i, w in enumerate(k))
    return a


def spread(v, where, r):
    """v, carried from the pixels in `where` over the ones next to them."""
    w = blur(where.astype(np.float32), r); d = v if v.ndim == 3 else v[..., None]; out = blur(d * where[..., None], r) / np.maximum(w, 1e-4)[..., None]
    return (out if v.ndim == 3 else out[..., 0]), w


def magnify(f, layers, k=1.55):
    """Makes everything inside the magnifying glass k times bigger, around its middle."""
    ring = np.array(json.loads(f.read_text()), np.float32); h, w = layers.shape[:2]; m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).polygon([tuple(p * 4) for p in ring], fill=255)
    m = np.asarray(m.resize((w, h), Image.BOX)).astype(np.float32)[..., None] / 255; cx, cy = ring.mean(0)
    big = np.dstack([np.asarray(Image.fromarray(layers[..., i]).transform((w, h), Image.AFFINE, (1 / k, 0, cx - cx / k, 0, 1 / k, cy - cy / k), Image.BICUBIC)) for i in range(layers.shape[2])])
    return layers + (np.clip(big, 0, 1) - layers) * m, m[..., 0]


def frame(f, veil):
    """The render's own edges are rough, because its denoiser leaves transparency alone. So the outline comes from the
    clean cut-out, the colour at the edge from just inside it, and the shadow from just outside it."""
    im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32) / 255; c = np.asarray(Image.open(f.with_name(f.stem + 'm.png')).convert('RGBA'))[..., 3].astype(np.float32) / 255
    h, w = c.shape; lens = None; ring = f.with_suffix('.json')
    if ring.exists(): both, lens = magnify(ring, np.dstack([im, c])); im, c = both[..., :4], both[..., 4]
    rgb, a = im[..., :3], im[..., 3]
    pad = np.pad(c, 1, mode='edge'); inner = np.min([pad[1 + i : h + 1 + i, 1 + j : w + 1 + j] for i in (-1, 0, 1) for j in (-1, 0, 1)], 0) > .995; outer = np.max([pad[1 + i : h + 1 + i, 1 + j : w + 1 + j] for i in (-1, 0, 1) for j in (-1, 0, 1)], 0) < .005
    solid = rgb; near, weight = spread(solid, inner, 1.2); solid = np.where((inner | (weight < .02))[..., None], solid, near)
    y, x = np.mgrid[0:h, 0:w]; edge = np.clip(np.minimum(np.minimum(x, w - 1 - x) / (w * .17), (h - 1 - y) / (h * .17)), 0, 1); edge = edge * edge * (3 - 2 * edge)
    shade, weight = spread(np.where(outer, a, 0), outer, 1.6); shade = np.where(weight > .001, shade, 0); soft = np.clip((shade - veil) / (1 - veil), 0, 1) * edge; toe = np.clip(soft / .22, 0, 1); soft = np.clip(soft * toe * (2 - toe) - .012, 0, 1)      # shadows ease out to nothing instead of stopping at a line
    alpha = c + (1 - c) * soft; mix = (c[..., None] * solid + ((1 - c) * soft)[..., None] * NAVY * .55) / np.maximum(alpha, 1e-4)[..., None]
    if lens is not None: g = (lens * .14)[..., None]; mix = (mix * alpha[..., None] * (1 - g) + GLASS * g) / np.maximum(alpha[..., None] * (1 - g) + g, 1e-4); alpha = alpha * (1 - g[..., 0]) + g[..., 0]
    return (np.dstack([np.clip(mix, 0, 1), alpha]) * 255 + .5).astype(np.uint8)


def fit(f, w):
    """A smaller copy, w wide. Colour is weighed by its alpha, so nothing from outside the outline gets in."""
    h = round(f.shape[0] * w / f.shape[1] / 2) * 2; a = f[..., 3:].astype(np.float32) / 255; v = np.dstack([f[..., :3] * a, a * 255])
    v = np.dstack([np.asarray(Image.fromarray(v[..., i].astype(np.float32)).resize((w, h), Image.LANCZOS)) for i in range(4)]); a = np.clip(v[..., 3:], 0, 255)
    return (np.dstack([np.clip(v[..., :3] * 255 / np.maximum(a, 1), 0, 255) * (a > .5), a]) + .5).astype(np.uint8)


if __name__ == '__main__':
    site = Path(__file__).resolve().parent.parent; src = Path(sys.argv[1])
    for d in ('art', 'scenes'): (site / 'assets' / d).mkdir(exist_ok=True)
    for name in sys.argv[2:] or list(LOOPS):
        path = lambda act, i: src / name / f'{act}-{i:02d}.png'; play = []
        for act, how, rest in LOOPS[name]:
            n = STEPS[name][act]; seq = {'on': [*range(1, n + 1)] + [n] * rest, 'rev': [*range(n - 1, -1, -1)] + [0] * rest, 'back': [0] * rest + [*range(1, n + 1)] + [n] * rest + [*range(n - 1, -1, -1)]}[how]; play += [(act, i) for i in seq]
        first = (LOOPS[name][0][0], 0); play = play if play[0] == first else [first] + play
        a = np.asarray(Image.open(path(*first)).convert('RGBA'))[..., 3] / 255; veil = min(float(np.percentile(np.concatenate([a[:4].ravel(), a[:, :4].ravel(), a[:, -4:].ravel()]), 90)) + .01, .3)
        art = {k: frame(path(*k), veil) for k in sorted(set(play))}
        seen = np.max([f[..., 3] for f in art.values()], 0) > 0; ys, xs = np.where(seen); x0, y0 = xs.min(), ys.min(); w = (xs.max() - x0 + 1) // 2 * 2; h = (ys.max() - y0 + 1) // 2 * 2
        if name in TRADES: x0 = y0 = 0; h, w = seen.shape                                        # these eight share one frame
        if name == 'peek': h = (len(seen) - y0) // 2 * 2; y0 = len(seen) - h                    # he has to reach the very bottom
        art = {k: f[y0 : y0 + h, x0 : x0 + w] for k, f in art.items()}; still = site / f'assets/art/{name}.webp'; Image.fromarray(art[first]).save(still, quality=86, method=6)
        if name in TRADES: art = {k: fit(f, 880) for k, f in art.items()}; h, w = art[first].shape[:2]      # shown at about 450
        out = site / f'assets/scenes/{name}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h * 2}', '-r', str(FPS), '-i', '-',
            '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '20', '-aq-mode', '3', '-g', '48',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', str(out)], stdin=subprocess.PIPE)
        for k in play:
            f = art[k]; a = f[..., 3:].astype(np.uint16); ff.stdin.write(np.vstack([((f[..., :3] * a + 127) // 255).astype(np.uint8), np.repeat(ROOT[f[..., 3:]], 3, 2)]).tobytes())
        ff.stdin.close()
        if ff.wait(): sys.exit(f'ffmpeg failed on {name}')
        print(name, (w, h), round(len(play) / FPS, 1), 'seconds', out.stat().st_size // 1024, 'KB video', still.stat().st_size // 1024, 'KB still', flush=True)

"""Turns the rendered PNGs into the WebP files the site uses.

    python3 export.py <folder with PNGs> [scene ...]

The shadow catcher leaves a faint veil over the whole frame. This removes it,
fades the shadow out before the frame edge, crops to the picture and scales it.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WIDTH = {'hero': 2200, 'herom': 1000, 'models': 1700, 'row': 2000, 'approve': 1200, 'one': 640, 'plus': 640}
# One envelope sticks out of the right side of the hero frame, so it is wiped: x and y from, as fractions.
WIPE = {'hero': (0.952, 0.5)}
out = Path(__file__).parent.parent / 'assets/art'
src = Path(sys.argv[1])
for name in sys.argv[2:] or [p.stem for p in src.glob('*.png')]:
    im = np.asarray(Image.open(src / f'{name}.png').convert('RGBA')).astype(np.float32) / 255
    a = im[..., 3]
    h, w = a.shape
    edge = np.concatenate([a[:4].ravel(), a[:, :4].ravel(), a[:, -4:].ravel()])
    veil = min(float(np.percentile(edge, 90)) + 0.01, 0.3)
    clean = np.clip((a - veil) / (1 - veil), 0, 1)
    y, x = np.mgrid[0:h, 0:w]
    near = np.minimum(np.minimum(x, w - 1 - x) / (w * 0.1), (h - 1 - y) / (h * 0.06))
    solid = a > 0.93  # objects keep their edge, only shadow fades
    im[..., 3] = np.where(solid, a, clean * np.clip(near, 0, 1))
    if name in WIPE:
        wx, wy = WIPE[name]
        im[int(h * wy) :, int(w * wx) :, 3] = 0
        fade = np.clip((w * wx - x) / (w * 0.06), 0, 1)
        fade = np.maximum(fade, np.clip((h * wy - y) / (h * 0.12), 0, 1))
        im[..., 3] = np.where(solid & (fade > 0), im[..., 3], im[..., 3] * fade)
    ys, xs = np.where(im[..., 3] > 0.012)
    pic = Image.fromarray((im * 255 + 0.5).astype(np.uint8)).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    tw = min(WIDTH.get(name, 1000), pic.width)
    pic = pic.resize((tw, round(pic.height * tw / pic.width)), Image.LANCZOS)
    pic.save(out / f'{name}.webp', quality=84, method=6)
    print(name, pic.size, f'veil {veil:.3f}', (out / f'{name}.webp').stat().st_size // 1024, 'KB')

"""Turns rendered frames into what the site loads.

    python3 export.py <folder with <scene>/<act>-<frame>.png> [scene ...]

Writes assets/art/<scene>.webp, the still, and assets/scenes/<scene>.mp4, the
loop. The video holds colour in its top half and transparency in its bottom
half, because no single see-through video format plays in every browser. site.js
puts the halves back together. Needs ffmpeg.

A loop is every act of the scene in turn, each played there and back with a short
rest at both ends. Acts share their first pose, so only act 0 needs its frame 00.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

FPS = 15
REST = 4           # frames he holds still at each end of an act
RESET = {'write'}  # text should not un-write itself: act 0 comes last, holds its end, then the loop starts over
ROOT = (np.sqrt(np.arange(256) / 255) * 255 + 0.5).astype(np.uint8)   # alpha is stored as its square root, so faint shadows keep their steps
site = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1])
for d in ('art', 'scenes'): (site / 'assets' / d).mkdir(exist_ok=True)


def clean(path):
    """Remove the faint veil the shadow catcher leaves, and fade shadows before the frame edge."""
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    a = im[..., 3]; h, w = a.shape
    y, x = np.mgrid[0:h, 0:w]
    near = np.clip(np.minimum(np.minimum(x, w - 1 - x) / (w * 0.1), (h - 1 - y) / (h * 0.1)), 0, 1)
    return im, a, near


for name in sys.argv[2:] or sorted(p.name for p in src.iterdir()):
    files = sorted((src / name).glob('[0-9]-*.png')); frames = []; veil = None
    for f in files:
        im, a, near = clean(f)
        if veil is None: veil = min(float(np.percentile(np.concatenate([a[:4].ravel(), a[:, :4].ravel(), a[:, -4:].ravel()]), 90)) + 0.01, 0.3)
        soft = np.clip((a - veil) / (1 - veil), 0, 1) * near; toe = np.clip(soft / 0.22, 0, 1)
        im[..., 3] = np.where(a > 0.93, a, soft * toe * (2 - toe))      # shadows ease out instead of stopping at a line
        dim = np.clip(1 - im[..., :3].max(-1) / .12, 0, 1) * (a < 0.93); im[..., :3] += dim[..., None] * np.array([.05, .17, .40], np.float32)   # shadows in the brand's navy, not grey
        frames.append((im * 255 + 0.5).astype(np.uint8))
    seen = np.max([f[..., 3] for f in frames], 0) > 4
    ys, xs = np.where(seen); x0, y0 = xs.min(), ys.min(); w = (xs.max() - x0 + 1) // 2 * 2; h = (ys.max() - y0 + 1) // 2 * 2
    frames = [f[y0 : y0 + h, x0 : x0 + w] for f in frames]
    Image.fromarray(frames[0]).save(site / f'assets/art/{name}.webp', quality=86, method=6)
    out = site / f'assets/scenes/{name}.mp4'
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h * 2}', '-r', str(FPS), '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '20', '-aq-mode', '3', '-g', '48',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', str(out)], stdin=subprocess.PIPE)
    acts = {}
    for f, im in zip(files, frames): acts.setdefault(f.name[0], [frames[0]]).append(im)
    acts['0'].pop(0)                                                     # act 0 already starts with its own frame 00
    there_and_back = lambda a: [a[0]] * REST + a[1:] + [a[-1]] * REST + a[-2:0:-1]
    order = sorted(acts, key=lambda k: (k == '0') == (name in RESET))
    play = [f for k in order for f in (acts[k] + [acts[k][-1]] * FPS + acts[k][-5:0:-5] if k == '0' and name in RESET else there_and_back(acts[k]))]
    for f in play:
        a = f[..., 3:].astype(np.uint16)
        ff.stdin.write(np.vstack([((f[..., :3] * a + 127) // 255).astype(np.uint8), np.repeat(ROOT[f[..., 3:]], 3, 2)]).tobytes())
    ff.stdin.close()
    if ff.wait(): sys.exit(f'ffmpeg failed on {name}')
    print(name, (w, h), len(acts), 'acts', round(len(play) / FPS, 1), 'seconds', out.stat().st_size // 1024, 'KB video', (site / f'assets/art/{name}.webp').stat().st_size // 1024, 'KB still', flush=True)

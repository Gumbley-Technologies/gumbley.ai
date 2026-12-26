"""Every scene is a function of p, which runs 0 to 1. Players go there and back, so p=0 and p=1 are the two ends of a loop.

    python3 scenes.py <scale> <samples> <threads, 0 = all> <first> <last> <scene> ...

    Frames run from 0 to STEPS and land in $OUT/<scene>/. Finished frames are skipped.
"""
import os, sys, time
import lib
from lib import *

STEPS = 24
OUT = os.environ.get('OUT', 'frames')
def osc(p, k=1): return .5 - .5 * math.cos(math.pi * k * p)       # 0..1..0, still at both ends
def wag(p, k=2): return math.sin(math.pi * k * p) * math.sin(math.pi * p) ** .5 if 0 < p < 1 else 0
def pop(p, c, w): return math.exp(-((p - c) / w) ** 2)
def mix(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def shut(p, c=.72): return min(1, 1.25 * pop(p, c, .045))
def breath(p, k=2, a=.028): return a * math.cos(math.pi * k * p)

def palm(loc, yaw, s, h):
    """Where a mitten ends up in the world, a touch in front so that things sit in the palm."""
    a = math.radians(yaw); x, y, z = h[0] * 1.04, h[1] - .1, h[2] + .02
    return Vector((loc[0] + s * (x * math.cos(a) - y * math.sin(a)), loc[1] + s * (x * math.sin(a) + y * math.cos(a)), loc[2] + s * z))

def held_pencil(tip, hand, r=.09, length=2.05):
    tip = Vector(tip); pencil(tip, tip + (hand - tip).normalized() * length, r=r)

def held_glass(hand, target, s=1):
    d = (Vector(target) - hand).normalized(); y = d; z = Vector((0, -.45, 1)); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
    e = empty(tuple(hand + d * .95 * s), 0, s); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); magnifier((0, 0, 0), e)

def laptop(loc, yaw=0, s=1, p=1):
    e = empty(loc, yaw, s); A = mat('#DDE3E0', .28, .1, metal=.55); box((1.9, 1.3, .09), (0, 0, .045), A, .045, e); box((.56, .36, .006), (0, -.4, .092), mat('#C5CECA', .35), .02, e, seg=2)
    K = mat('#35423B', .6)
    for r in range(4):
        for c in range(11): box((.118, .1, .03), (-.68 + c * .136, .42 - r * .13, .1), K, .012, e, seg=2)
    sc = empty((0, .62, .09), 0, 1, e, (math.radians(-14), 0, 0)); box((1.9, .07, 1.3), (0, 0, .66), A, .035, sc); box((1.78, .02, 1.16), (0, -.032, .67), mat('#0E1F16', .12, .8), .02, sc, seg=2)
    rows = [(.1, .5, '#FFC93C'), (.25, .8, '#7BE0A2'), (.25, .6, '#FFFFFF'), (.4, .5, '#7BE0A2'), (.25, .35, '#FF9C86'), (.1, .3, '#FFFFFF')]
    for i, (a, b, c) in enumerate(rows):
        f = min(1, max(0, (.35 + .75 * p) * len(rows) - i))
        if f > .06: box((b * f, .012, .06), (-.8 + a + b * f / 2, -.045, 1.08 - i * .155), mat(c, .5, emit=1), .004, sc, seg=1)
    return e

def glasses(e, tall, look=0):
    k = mat('#FFC93C', .22, .8); r = 1.0
    for sd in (-1, 1):
        th = sd * .345 + look * .16; z = 1.12; q = np.interp(z, lib._P[:, 1], lib._P[:, 0]) + .13
        c = Vector((q * math.sin(th), -q * math.cos(th), z * tall)); t = Vector((math.cos(th), math.sin(th), 0))
        tube([tuple(c + t * .27 * math.cos(2 * math.pi * i / 8) + Vector((0, 0, .28 * math.sin(2 * math.pi * i / 8)))) for i in range(8)], .032, k, e, True)
    tube([(-.075, -1.0, 1.17 * tall), (0, -1.03, 1.2 * tall), (.075, -1.0, 1.17 * tall)], .028, k, e)

def house(loc, s=1, yaw=0):
    e = empty(loc, yaw, s); w = rough(mat('#FFF1DC', .8), 14, .3)
    box((.2, 1.9, 2.2), (-1.35, 0, 1.1), w, .05, e); box((.2, 1.9, 2.2), (1.35, 0, 1.1), w, .05, e); box((2.9, .2, 2.4), (0, .9, 1.2), w, .05, e)
    obj([(-1.45, .8, 2.35), (1.45, .8, 2.35), (0, .8, 3.3), (-1.45, 1.0, 2.35), (1.45, 1.0, 2.35), (0, 1.0, 3.3)], [(0, 1, 2), (3, 5, 4)], w, False, e)
    for sd in (-1, 1):
        g = empty((sd * .8, 0, 2.72), parent=e, rot=(0, math.radians(sd * 34), 0)); box((2.05, 2.3, .1), (0, 0, -.03), mat('#D94F31', .7), .03, g)
        for i in range(5):                                            # overlapping shingles
            for j in range(7): box((.5, .325, .07), (sd * (-.8 + i * .4), -.99 + j * .33, .07), mat(('#FF6B4A', '#FF7A59', '#F9613F')[(i * 3 + j) % 3], .85), .03, g, (0, sd * -6, 0), 3)
    box((.34, .34, .8), (.75, .35, 3.1), rough(mat('#E9C9A2', .8), 14, .4), .04, e); return e

def pile():
    envelope((-9.0, -1.2, 0), 18, s=1.15); envelope((-8.7, -1.0, .09), -12, s=1.15, seal='#17B45A', color='#FFF3D6'); envelope((-9.1, -1.1, .18), 35, s=1.15, color='#DCEBFF')
    paper((-7.4, -2.3, 0), -14, s=1.15); paper((-7.2, -2.25, .045), 8, s=1.15, color='#FFF7DE'); calendar((-9.3, 1.1, 0), 14, 1.1); bag((-7.2, 1.3, 0), 20, 1.15); parcel((-10.9, .2, 0), 25, 1.3); parcel((-10.8, .2, .91), 4, .9, c='#E8B98A', tape='#FF7A59')

def S_hero(p):
    floor(); light(1.25, 1.7); pile(); D = .7
    sl = osc(p); HR = (.8 + .3 * sl, -1.12, .74); paper((-3.55, -1.9, 0), -6, s=1.7, mark=3)
    gum((-4.5, .35, 0), 16, 1.12, look=(.25 + .4 * sl, -.8), arms=[(1, HR), (-1, (-1.25, -.4, .5))], lean=(.05 * sl, .06), sq=breath(p), blink=shut(p, .3), mouth=.5 * pop(p, .85, .12), detail=D, seed=2); held_glass(palm((-4.5, .35, 0), 16, 1.12, HR), (-3.9 + .85 * sl, -2.0, .5), .95)
    st = abs(math.sin(math.pi * 3 * p)); x = -1.0 + 1.0 * osc(p)
    g = gum((x, 1.75, .13 * st), 28, 1.0, look=(.4, .3), arms=[(1, (.7, -1.1, .66)), (-1, (-.7, -1.1, .66))], lean=(.07 * math.sin(math.pi * 3 * p), .04), sq=.05 - .09 * st, blink=shut(p, .6), detail=D, seed=3); q = parcel((0, -1.48, .46), 0, .85); q.parent = g
    w = math.sin(math.pi * 10 * p) * .05; HW = (-.95 + .1 * w, -1.12, .8 + w); paper((2.15, -2.15, 0), 8, s=1.6, upto=.45 + .5 * p)
    gum((2.95, .1, 0), -20, 1.12, look=(-.5 - .2 * osc(p), -.8), arms=[(-1, HW), (1, (1.25, -.35, .5))], sq=breath(p, 2), lean=(-.04, .08), blink=shut(p, .8), brow=.4 * osc(p, 2), detail=D, seed=4); held_pencil((1.75 + .5 * osc(p, 3) + w, -1.55 - .6 * p, .06), palm((2.95, .1, 0), -20, 1.12, HW), .085, 1.8)
    pr = pop(p, .5, .1); button((7.0, -1.3, 0), 1.35, press=.03 * pr); wv = math.sin(math.pi * 6 * p)
    gum((8.6, .75, 0), -14, 1.25, look=(-.15 - .4 * pr, .35 - .7 * pr), arms=[(-1, (-1.25, -.8, .95 - .1 * pr)), (1, (1.25 + .14 * wv, -.35, 1.42 + .05 * wv))], sq=breath(p, 4, .035), lean=(.05 * wv, 0), blink=shut(p, .9), mouth=.75 * osc(p), brow=.6 * osc(p), detail=D, seed=5)
    cam((-1.05, -.35, .8), 45.5, 27, 0, 72)

def S_herom(p):
    pr = pop(p, .55, .1); wv = math.sin(math.pi * 6 * p); floor(); light(1.15, 1.2); button((1.15, -1.15, 0), 1.15, press=.04 * pr)
    gum((-.75, .3, 0), 14, 1.35, look=(.15 + .35 * pr, .35 - .9 * pr), arms=[(1, (1.15, -.98, 1.02 - .12 * pr)), (-1, (-1.25 - .13 * wv, -.35, 1.4 + .04 * wv))], sq=breath(p, 4, .035), lean=(-.05 * wv, 0), mouth=.8 * osc(p), brow=.6 * osc(p), blink=shut(p, .85))
    envelope((-2.1, -1.9, 0), 22); envelope((-2.05, -1.85, .08), -6, color='#FFF3D6', seal=GREEN); paper((-.35, -2.7, 0), -10, mark=3); bag((2.2, 1.6, 0), -16, 1.1); parcel((-2.9, 1.3, 0), 20, 1.1); cam((-.1, -.55, .85), 13.6, 28, 0, 68)

def S_write(p):
    w = math.sin(math.pi * 12 * p) * .05; o = osc(p, 3); HW = (.8 + .14 * o, -1.12, .86 + w); floor(); light(1.1); paper((.35, -1.5, 0), 8, s=1.75, upto=.35 + .65 * p)
    gum((-.55, .55, 0), 10, 1.3, look=(.2 + .3 * o, -.75 + .5 * pop(p, .97, .1)), arms=[(1, HW), (-1, (-1.25, -.4, .5))], sq=breath(p), lean=(.05 * o, .09), blink=shut(p, .6), brow=.7 * osc(p, 2), mouth=.45 * pop(p, 1, .12)); held_pencil((-.1 + .75 * o + w, -.95 - .95 * p, .06), palm((-.55, .55, 0), 10, 1.3, HW)); envelope((-2.05, -1.15, 0), 24, s=1.1); envelope((2.35, .3, 0), -18, s=1.1, color='#FFF3D6', seal=GREEN); cam((.1, -.45, .75), 11.8, 30, -6, 70)

def S_read(p):
    o = osc(p); a = pop(p, 1, .16); HR = (.72 + .3 * o, -1.08, .8); floor(); light(1.1); paper((.55, -1.35, 0), -8, s=1.95, mark=3)
    gum((-.85, .6, 0), 20, 1.3, look=(.1 + .5 * o, -.75 + .8 * a), arms=[(1, HR), (-1, (-1.25, -.4, .55 + .7 * a))], sq=breath(p) - .05 * a, lean=(.07 * o, .1 - .1 * a), blink=shut(p, .45), brow=a, mouth=.9 * a)
    held_glass(palm((-.85, .6, 0), 20, 1.3, HR), (.1 + .95 * o, -1.6, .55), 1.05); paper((2.35, .7, 0), -22, s=1.2, color='#FFF7DE'); cam((.3, -.35, .75), 12.2, 32, 6, 70)

def S_plan(p):
    o = osc(p); wv = math.sin(math.pi * 4 * p); floor(); light(1.1)
    gum((-.75, .5, 0), 14, 1.3, look=(.5 - .5 * o, .15 - .7 * o), arms=[(1, (1.15, -.65, .85 + .12 * o)), (-1, (-1.25, -.4, 1.25 + .12 * wv))], sq=breath(p, 4), lean=(.06 * wv, .05 * o), blink=shut(p, .5), brow=.5 * o, mouth=.6 * o)
    bag((1.45, .35, 0), -14 + 2 * wv, 1.45); calendar((-.95, -1.9, 0), 10, 1.2, pick=9 if p < .5 else 6); h = abs(math.sin(math.pi * 2 * p)); x = .95 + .3 * o
    ball(.26, (x, -1.5, .26 + .5 * h), mat('#F2452F', .18, .8, .15), scale=(1 + .06 * (h < .15), 1, 1 - .08 * (h < .15))); ball(.22, (1.75, -1.75, .22), mat('#FF9F1C', .3, .5)); cam((.05, -.5, .85), 11.6, 30, -5, 70)

def S_approve(p):
    lo = pop(p, .3, .16); you = osc(p); floor(); light(1.15, 1.2); button((1.35, -1.1, 0), 1.45, press=.05 * pop(p, .62, .06)); tap = pop(p, .62, .07)
    gum((-.95, .4, 0), 16, 1.6, look=(.45 * lo + .05, -.55 * lo + .35 * you), arms=[(1, (1.12, -.82, 1.12 + .1 * you - .2 * tap)), (-1, (-1.28, -.45, .6 + .55 * you))], sq=breath(p, 2, .03) - .03 * you, lean=(.05 * lo, .06 * lo), blink=shut(p, .48), brow=you, mouth=.7 * pop(p, .9, .2))
    envelope((-1.55, -2.25, 0), 16, s=1.35, seal=GREEN); cam((.1, -.5, 1.0), 13.6, 23, 4, 72)

def S_api(p):
    o = osc(p); floor(); light(1.1); laptop((1.5, .1, 0), -20, 1.35, p); ha = (1.08, -.9, .62 + .1 * o)
    gum((-1.35, .45, 0), 14, 1.25, look=(.55, .15 - .1 * o), arms=[(1, ha), (-1, (-1.25, -.35, 1.1 + .25 * o))], sq=breath(p, 4), lean=(.06 * o, 0), blink=shut(p, .35), brow=.8 * o, mouth=.8 * o); k = mat('#FFC93C', .35, .5)
    tube([tuple(palm((-1.35, .45, 0), 14, 1.25, ha)), (.15, -1.3, .14 + .08 * o), (-.85, -2.0, .09), (.4, -2.35 + .1 * o, .09), (1.4, -1.6, .09), (.75, -.55, .1)], .07, k); capsule((.75, -.55, .1), (.95, -.3, .12), .12, mat('#25302A', .3, .6))
    for i, (x, y, z, c) in enumerate([(3.0, -1.5, 0, '#FF6B4A'), (2.5, -1.85, 0, '#4DA8FF'), (2.78, -1.65, .42, '#FFC93C')]): box((.42, .42, .42), (x, y, z + .21 + (.35 * o if i == 2 else 0)), mat(c, .4, .5), .07, rot=(0, 0, 12 + i * 17 + (50 * o if i == 2 else 0)))
    cam((.4, -.6, .8), 14.2, 28, 0, 70)

def S_models(p):
    o = osc(p); h = abs(math.sin(math.pi * 3 * p)); floor(); light(1.2, 1.4)
    gum((-3.7, -.35, .32 * h), 12, .92, look=(.3, .1), arms=[(1, (1.2, -.45, 1.0 + .5 * h)), (-1, (-1.2, -.45, 1.0 + .4 * h))], sq=.09 - .15 * h, mouth=.4 + .4 * h, brow=.6, blink=shut(p, .5), eye=1.05, detail=.8, seed=2)
    g = gum((0, 0, 0), 0, 1.08, tall=1.42, look=(-.45 + .9 * osc(p, 3), -.6), arms=[(1, (.85, -1.05, .74)), (-1, (-.85, -1.05, .74))], sq=breath(p, 2, .02), blink=shut(p, .75), brow=.5 * osc(p, 2), detail=.8, seed=3); glasses(g, 1.42, -.45 + .9 * osc(p, 3)); paper((0, -1.27, .62), 0, s=1.1, rot=(28, 0, 0))
    house((3.95, .25, 0), 1.12, -6); gum((3.95 - .25 * o, -.1 - .25 * o, 0), -8, .92, look=(-.7 * o, .1), arms=[(-1, (-1.15, -.6, .5 + .75 * osc(p, 1))), (1, (1.12, -.5, .5))], lean=(-.12 * o, 0), sq=breath(p), blink=shut(p, .25), mouth=.5 * o, detail=.8, seed=4); cam((.1, -.2, 1.5), 24.5, 17, 0, 72)

def S_one(p):
    wv = math.sin(math.pi * 5 * p); floor(); light(1.1); gum((0, 0, 0), 10, 1.2, look=(.1, .2), arms=[(1, (1.28 + .16 * wv, -.4, 1.42 + .05 * wv)), (-1, (-1.28, -.45, .52))], sq=breath(p, 4, .03), lean=(.05 * wv, 0), blink=shut(p, .7), mouth=.7 * osc(p), brow=.5 * osc(p)); cam((0, -.1, 1.05), 10, 20, 0, 75)

def S_plus(p):
    a = math.sin(math.pi * 9 * p); floor(); light(1.1); laptop((1.25, -.2, 0), -22, 1.05, p)
    gum((-.75, .2, 0), 14, 1.2, look=(.5, -.3 + .5 * pop(p, 1, .15)), arms=[(1, (1.12, -.8, .55 + .07 * a)), (-1, (-1.2 + .35 * osc(p), -.6, .5 - .05 * a))], sq=breath(p, 4), lean=(.05, .05), blink=shut(p, .4), brow=.6 * osc(p, 2), mouth=.5 * pop(p, 1, .15)); paper((-1.7, -1.5, 0), 14, s=1.0); cam((.05, -.25, .9), 11.5, 22, 0, 75)

def S_team(p):
    o = osc(p); floor(); light(1.15, 1.2)
    for i, (x, y, yw, s, l) in enumerate([(-2.15, .1, 26, 1.0, .3), (-.75, 1.35, 10, 1.12, .1), (.95, 1.3, -10, 1.0, -.1), (2.25, .05, -26, 1.1, -.3)]):
        t = pop(p, (.15, .85, .6, .35)[i], .14); up = (0, 1, 1, 0)[i] * .7 * t
        gum((x, y, 0), yw, s, look=(l + (.6, .5, -.6, -.6)[i] * o * (i % 2 or 1), -.45 + .6 * t), arms=[(1, (1.15, -.65, .6 + up)), (-1, (-1.15, -.65, .6 + (.7 * t if i in (0, 3) else 0)))], sq=breath(p, 2 + 2 * (i % 2), .03), lean=(.05 * t, .05), mouth=.85 * t, brow=t, blink=shut(p, (.5, .3, .9, .7)[i]), detail=.75, seed=i + 2)
    paper((-.35, -1.35, 0), -8, s=1.45, mark=2); paper((.95, -1.5, 0), 12, s=1.15, color='#FFF7DE'); cam((.05, -.15, .8), 14.6, 27, 0, 72)

def S_row(p):
    floor(); light(1.2, 1.7)
    for i, (s, t, l) in enumerate([(.85, 1, .3), (1.15, 1, .15), (.95, 1.25, 0), (1.3, 1, 0), (.9, 1, -.1), (1.1, 1.2, -.2), (.95, 1, -.3)]):
        j = pop(p, .08 + i * .14, .1); pre = pop(p, .08 + i * .14 - .13, .06); a = .52 + 1.0 * j; c = (p * 7 - .5 - i) / 3.5
        gum((-7.2 + i * 2.4, (i % 2) * .6, .55 * j), (3 - i) * 3, s, t, look=(max(-1, min(1, c)) * .7, .3), arms=[(1, (1.2, -.42, a)), (-1, (-1.2, -.42, a))], sq=.09 * pre - .1 * j + .012, mouth=.9 * j, brow=j, blink=shut(p, (.45, .7, .85, .2, .3, .5, .6)[i]), detail=.6, seed=i + 2)
    cam((0, 0, 1.15), 38, 13, 0, 78)

SZ = dict(hero=(1840, 640), herom=(800, 720), write=(880, 800), read=(880, 800), plan=(880, 800), approve=(900, 800), api=(960, 800), models=(1440, 700), one=(560, 480), plus=(560, 480), team=(880, 680), row=(1680, 540))
if __name__ == '__main__':
    scale, spp, thr, a, b = float(sys.argv[1]), *map(int, sys.argv[2:6])
    for k in sys.argv[6:]:
        os.makedirs(f'{OUT}/{k}', exist_ok=True)
        for i in range(a, b + 1):
            out = f'{OUT}/{k}/{i:02d}.png'
            if os.path.exists(out): continue
            w, h = SZ[k]; s = reset(int(w * scale), int(h * scale), spp); t = time.time()
            s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04
            if thr: s.render.threads_mode = 'FIXED'; s.render.threads = thr
            globals()['S_' + k](i / STEPS); render(out); print('T', k, i, round(time.time() - t, 1), flush=True)

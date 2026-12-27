"""Every scene is a function of p, which runs 0 to 1, and of act, which says what happens. Players go there and back
through each act, and every act starts from the same pose at p=0, so acts can follow each other in any order.

    python3 scenes.py <scale> <samples> <threads, 0 = all> <first> <last> <scene>[:act] ...

    Frames run from 0 to STEPS and land in $OUT/<scene>/ as <act>-<frame>.png. Finished frames are skipped.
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
    """Where the tip of a paddle ends up in the world, a touch in front so that things rest against it."""
    a = math.radians(yaw); x, y, z = np.array(h) * lib.REACH + (0, -.16, 0)
    return Vector((loc[0] + s * (x * math.cos(a) - y * math.sin(a)), loc[1] + s * (x * math.sin(a) + y * math.cos(a)), loc[2] + s * z))

def held_pencil(tip, hand, r=.09, length=2.05):
    tip = Vector(tip); pencil(tip, tip + (hand - tip).normalized() * length, r=r)

def held_glass(hand, target, s=1):
    d = (Vector(target) - hand).normalized(); y = d; z = Vector((0, -.45, 1)); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
    e = empty(tuple(hand + d * .95 * s), 0, s); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); magnifier((0, 0, 0), e)

def laptop(loc, yaw=0, s=1, p=1):
    e = empty(loc, yaw, s); A = mat('#DCE2EE', .28, .1, metal=.55); box((1.9, 1.3, .09), (0, 0, .045), A, .045, e); box((.56, .36, .006), (0, -.4, .092), mat('#C4CCDC', .35), .02, e, seg=2)
    K = mat('#343E5C', .6)
    for r in range(4):
        for c in range(11): box((.118, .1, .03), (-.68 + c * .136, .42 - r * .13, .1), K, .012, e, seg=2)
    sc = empty((0, .62, .09), 0, 1, e, (math.radians(-14), 0, 0)); box((1.9, .07, 1.3), (0, 0, .66), A, .035, sc); box((1.78, .02, 1.16), (0, -.032, .67), mat('#0B1640', .12, .8), .02, sc, seg=2)
    rows = [(.1, .5, '#FFC93C'), (.25, .8, '#5FE3D0'), (.25, .6, '#FFFFFF'), (.4, .5, '#5FE3D0'), (.25, .35, '#FF9C86'), (.1, .3, '#FFFFFF')]
    for i, (a, b, c) in enumerate(rows):
        f = min(1, max(0, (.35 + .75 * p) * len(rows) - i))
        if f > .06: box((b * f, .012, .06), (-.8 + a + b * f / 2, -.045, 1.08 - i * .155), mat(c, .5, emit=1), .004, sc, seg=1)
    return e

def glasses(e, tall, look=0):
    k = mat('#FFC531', .22, .8); cr, sr = math.cos(lib.ROLL), math.sin(lib.ROLL); P = []
    def on(x, y):
        X = x * cr - y * sr; z = lib.EYE - .09 + x * sr + y * cr - .036; q = float(np.interp(z, lib._Z, lib._R)); a = X / q + .13 + .2 * look; q += .075
        return (q * math.sin(a) + .05 * z / 2.1, -q * math.cos(a), z * tall)
    for sd in (-1, 1): tube([on(sd * .285 + .185 * math.cos(math.pi * i / 4), .09 + .185 * math.sin(math.pi * i / 4)) for i in range(8)], .03, k, e, True)
    tube([on(-.105, .12), on(0, .15), on(.105, .12)], .026, k, e)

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
    envelope((-9.0, -1.2, 0), 18, s=1.15); envelope((-8.7, -1.0, .09), -12, s=1.15, seal=BLUE, color='#FFF3D6'); envelope((-9.1, -1.1, .18), 35, s=1.15, color='#DCEBFF')
    paper((-7.4, -2.3, 0), -14, s=1.15); paper((-7.2, -2.25, .045), 8, s=1.15, color='#FFF7DE'); calendar((-9.3, 1.1, 0), 14, 1.1); bag((-7.2, 1.3, 0), 20, 1.15); parcel((-10.9, .2, 0), 25, 1.3); parcel((-10.8, .2, .91), 4, .9, c='#E8B98A', tape='#FF7A59')

def S_hero(p):
    floor(); light(1.25, 1.7); pile()
    sl = osc(p); HR = (.8 + .3 * sl, -1.12, .74); paper((-3.55, -1.9, 0), -6, s=1.7, mark=3)
    gum((-4.5, .35, 0), 16, 1.12, look=(.25 + .4 * sl, -.8), arms=[(1, HR), (-1, (-1.25, -.4, .5))], lean=(.05 * sl, .06), sq=breath(p), blink=shut(p, .3), mouth=.5 * pop(p, .85, .12)); held_glass(palm((-4.5, .35, 0), 16, 1.12, HR), (-3.9 + .85 * sl, -2.0, .5), .95)
    st = abs(math.sin(math.pi * 3 * p)); x = -1.0 + 1.0 * osc(p)
    g = gum((x, 1.75, .13 * st), 28, 1.0, look=(.4, .3), arms=[(1, (.7, -1.1, .66)), (-1, (-.7, -1.1, .66))], lean=(.07 * math.sin(math.pi * 3 * p), .04), sq=.05 - .09 * st, blink=shut(p, .6)); q = parcel((0, -1.48, .46), 0, .85); q.parent = g
    w = math.sin(math.pi * 10 * p) * .05; HW = (-.95 + .1 * w, -1.12, .8 + w); paper((2.15, -2.15, 0), 8, s=1.6, upto=.45 + .5 * p)
    gum((2.95, .1, 0), -20, 1.12, look=(-.5 - .2 * osc(p), -.8), arms=[(-1, HW), (1, (1.25, -.35, .5))], sq=breath(p, 2), lean=(-.04, .08), blink=shut(p, .8), brow=.4 * osc(p, 2)); held_pencil((1.75 + .5 * osc(p, 3) + w, -1.55 - .6 * p, .06), palm((2.95, .1, 0), -20, 1.12, HW), .085, 1.8)
    pr = pop(p, .5, .1); button((7.0, -1.3, 0), 1.35, press=.03 * pr); wv = math.sin(math.pi * 6 * p)
    gum((8.6, .75, 0), -14, 1.25, look=(-.15 - .4 * pr, .35 - .7 * pr), arms=[(-1, (-1.25, -.8, .95 - .1 * pr)), (1, (1.25 + .14 * wv, -.35, 1.42 + .05 * wv))], sq=breath(p, 4, .035), lean=(.05 * wv, 0), blink=shut(p, .9), mouth=.75 * osc(p), brow=.6 * osc(p))
    cam((-1.05, -.35, 1.0), 48, 22, 0, 72)

def S_herom(p):
    pr = pop(p, .55, .1); wv = math.sin(math.pi * 6 * p); floor(); light(1.15, 1.2); button((1.15, -1.15, 0), 1.15, press=.04 * pr)
    gum((-.75, .3, 0), 14, 1.35, look=(.15 + .35 * pr, .35 - .9 * pr), arms=[(1, (1.15, -.98, 1.02 - .12 * pr)), (-1, (-1.25 - .13 * wv, -.35, 1.4 + .04 * wv))], sq=breath(p, 4, .035), lean=(-.05 * wv, 0), mouth=.8 * osc(p), brow=.6 * osc(p), blink=shut(p, .85))
    envelope((-2.1, -1.9, 0), 22); envelope((-2.05, -1.85, .08), -6, color='#FFF3D6', seal=BLUE); paper((-.35, -2.7, 0), -10, mark=3); bag((2.2, 1.6, 0), -16, 1.1); parcel((-2.9, 1.3, 0), 20, 1.1); cam((-.1, -.4, 1.1), 15.4, 22, 0, 68)

def S_write(p):
    w = math.sin(math.pi * 12 * p) * .05; o = osc(p, 3); HW = (.8 + .14 * o, -1.12, .86 + w); floor(); light(1.1); paper((.35, -1.5, 0), 8, s=1.75, upto=.35 + .65 * p)
    gum((-.55, .55, 0), 10, 1.3, look=(.2 + .3 * o, -.75 + .5 * pop(p, .97, .1)), arms=[(1, HW), (-1, (-1.25, -.4, .5))], sq=breath(p), lean=(.05 * o, .09), blink=shut(p, .6), brow=.7 * osc(p, 2), mouth=.45 * pop(p, 1, .12)); held_pencil((-.1 + .75 * o + w, -.95 - .95 * p, .06), palm((-.55, .55, 0), 10, 1.3, HW)); envelope((-2.05, -1.15, 0), 24, s=1.1); envelope((2.35, .3, 0), -18, s=1.1, color='#FFF3D6', seal=BLUE); cam((.1, -.35, 1.05), 13.4, 25, -6, 70)

def S_read(p):
    o = osc(p); a = pop(p, 1, .16); HR = (.72 + .3 * o, -1.08, .8); floor(); light(1.1); paper((.55, -1.35, 0), -8, s=1.95, mark=3)
    gum((-.85, .6, 0), 20, 1.3, look=(.1 + .5 * o, -.75 + .8 * a), arms=[(1, HR), (-1, (-1.25, -.4, .55 + 1.05 * a))], point=-1 if a > .3 else None, sq=breath(p) - .05 * a, lean=(.07 * o, .1 - .1 * a), blink=shut(p, .45), brow=a, mouth=.9 * a)
    held_glass(palm((-.85, .6, 0), 20, 1.3, HR), (.1 + .95 * o, -1.6, .55), 1.05); paper((2.35, .7, 0), -22, s=1.2, color='#FFF7DE'); cam((.3, -.25, 1.05), 13.8, 26, 6, 70)

def S_plan(p):
    o = osc(p); wv = math.sin(math.pi * 4 * p); floor(); light(1.1)
    gum((-.75, .5, 0), 14, 1.3, look=(.5 - .5 * o, .15 - .7 * o), arms=[(1, (1.15, -.65, .85 + .12 * o)), (-1, (-1.25, -.4, 1.25 + .12 * wv))], sq=breath(p, 4), lean=(.06 * wv, .05 * o), blink=shut(p, .5), brow=.5 * o, mouth=.6 * o)
    bag((1.45, .35, 0), -14 + 2 * wv, 1.45); calendar((-.95, -1.9, 0), 10, 1.2, pick=9 if p < .5 else 6); h = abs(math.sin(math.pi * 2 * p)); x = .95 + .3 * o
    ball(.26, (x, -1.5, .26 + .5 * h), mat('#F2452F', .18, .8, .15), scale=(1 + .06 * (h < .15), 1, 1 - .08 * (h < .15))); ball(.22, (1.75, -1.75, .22), mat('#FF9F1C', .3, .5)); cam((.05, -.4, 1.1), 13.2, 24, -5, 70)

def S_approve(p):
    lo = pop(p, .3, .16); you = osc(p); floor(); light(1.15, 1.2); button((1.35, -1.1, 0), 1.45, press=.05 * pop(p, .62, .06)); tap = pop(p, .62, .07)
    gum((-.95, .4, 0), 16, 1.6, look=(.45 * lo + .05, -.55 * lo + .35 * you), arms=[(1, (1.12, -.82, 1.12 + .1 * you - .2 * tap)), (-1, (-1.28, -.45, .6 + .55 * you))], sq=breath(p, 2, .03) - .03 * you, lean=(.05 * lo, .06 * lo), blink=shut(p, .48), brow=you, mouth=.7 * pop(p, .9, .2))
    envelope((-1.55, -2.25, 0), 16, s=1.35, seal=BLUE); cam((.1, -.4, 1.45), 15.6, 18, 4, 72)

def S_api(p):
    o = osc(p); floor(); light(1.1); laptop((1.5, .1, 0), -20, 1.35, p); ha = (1.08, -.9, .62 + .1 * o)
    gum((-1.35, .45, 0), 14, 1.25, look=(.55, .15 - .1 * o), arms=[(1, ha), (-1, (-1.25, -.35, 1.1 + .25 * o))], sq=breath(p, 4), lean=(.06 * o, 0), blink=shut(p, .35), brow=.8 * o, mouth=.8 * o); k = mat('#FFC93C', .35, .5)
    tube([tuple(palm((-1.35, .45, 0), 14, 1.25, ha)), (.15, -1.3, .14 + .08 * o), (-.85, -2.0, .09), (.4, -2.35 + .1 * o, .09), (1.4, -1.6, .09), (.75, -.55, .1)], .07, k); capsule((.75, -.55, .1), (.95, -.3, .12), .12, mat('#1A2447', .3, .6))
    for i, (x, y, z, c) in enumerate([(3.0, -1.5, 0, '#FF6B4A'), (2.5, -1.85, 0, '#22D3C5'), (2.78, -1.65, .42, '#FFC93C')]): box((.42, .42, .42), (x, y, z + .21 + (.35 * o if i == 2 else 0)), mat(c, .4, .5), .07, rot=(0, 0, 12 + i * 17 + (50 * o if i == 2 else 0)))
    cam((.4, -.5, 1.05), 15.4, 23, 0, 70)

def S_models(p):
    o = osc(p); h = abs(math.sin(math.pi * 3 * p)); floor(); light(1.2, 1.4)
    gum((-3.7, -.35, .32 * h), 12, .92, look=(.3, .1), arms=[(1, (1.2, -.45, 1.0 + .5 * h)), (-1, (-1.2, -.45, 1.0 + .4 * h))], sq=.09 - .15 * h, mouth=.4 + .4 * h, kick=h, brow=.6, blink=shut(p, .5), eye=1.05)
    g = gum((0, 0, 0), 0, 1.08, tall=1.42, look=(-.45 + .9 * osc(p, 3), -.6), arms=[(1, (.85, -1.05, .74)), (-1, (-.85, -1.05, .74))], sq=breath(p, 2, .02), blink=shut(p, .75), brow=.5 * osc(p, 2)); glasses(g, 1.42, -.45 + .9 * osc(p, 3)); paper((0, -1.66, .8), 0, s=1.1, rot=(38, 0, 0))
    house((3.95, .25, 0), 1.12, -6); gum((3.95 - .25 * o, -.1 - .25 * o, 0), -8, .92, look=(-.7 * o, .1), arms=[(-1, (-1.15, -.6, .5 + .75 * osc(p, 1))), (1, (1.12, -.5, .5))], lean=(-.12 * o, 0), sq=breath(p), blink=shut(p, .25), mouth=.5 * o); cam((.1, -.2, 1.75), 26, 14, 0, 72)

def S_one(p):
    wv = math.sin(math.pi * 5 * p); floor(); light(1.1); gum((0, 0, 0), 10, 1.2, look=(.1, .2), arms=[(1, (1.28 + .16 * wv, -.4, 1.42 + .05 * wv)), (-1, (-1.28, -.45, .52))], sq=breath(p, 4, .03), lean=(.05 * wv, 0), blink=shut(p, .7), mouth=.7 * osc(p), brow=.5 * osc(p)); cam((0, -.1, 1.35), 11.6, 13, 0, 75)

def S_plus(p):
    a = math.sin(math.pi * 9 * p); floor(); light(1.1); laptop((1.25, -.2, 0), -22, 1.05, p)
    gum((-.75, .2, 0), 14, 1.2, look=(.5, -.3 + .5 * pop(p, 1, .15)), arms=[(1, (1.12, -.8, .55 + .07 * a)), (-1, (-1.2 + .35 * osc(p), -.6, .5 - .05 * a))], sq=breath(p, 4), lean=(.05, .05), blink=shut(p, .4), brow=.6 * osc(p, 2), mouth=.5 * pop(p, 1, .15)); paper((-1.7, -1.5, 0), 14, s=1.0); cam((.05, -.25, 1.15), 12.8, 17, 0, 75)

def S_team(p):
    o = osc(p); floor(); light(1.15, 1.2)
    for i, (x, y, yw, s, l) in enumerate([(-3.0, -.1, 22, 1.0, .3), (-1.15, 1.35, 8, 1.12, .1), (1.0, 1.35, -6, 1.02, -.1), (3.25, -.2, -20, 1.06, -.3)]):
        t = pop(p, (.15, .85, .6, .35)[i], .14); up = (0, 1, 1, 0)[i] * .7 * t
        gum((x, y, 0), yw, s, look=(l + (.6, .5, -.6, -.6)[i] * o * (i % 2 or 1), -.45 + .6 * t), arms=[(1, (1.15, -.65, .6 + up)), (-1, (-1.15, -.65, .6 + (.7 * t if i in (0, 3) else 0)))], sq=breath(p, 2 + 2 * (i % 2), .03), lean=(.05 * t, .05), mouth=.85 * t, brow=t, blink=shut(p, (.5, .3, .9, .7)[i]))
    paper((-.35, -1.35, 0), -8, s=1.45, mark=2); paper((.95, -1.5, 0), 12, s=1.15, color='#FFF7DE'); cam((.1, -.1, 1.1), 18.6, 22, 0, 72)

def S_row(p):
    floor(); light(1.2, 1.7)
    for i, (s, t, l) in enumerate([(.85, 1, .3), (1.15, 1, .15), (.95, 1.25, 0), (1.3, 1, 0), (.9, 1, -.1), (1.1, 1.2, -.2), (.95, 1, -.3)]):
        j = pop(p, .08 + i * .14, .1); pre = pop(p, .08 + i * .14 - .13, .06); a = .52 + 1.0 * j; c = (p * 7 - .5 - i) / 3.5
        gum((-7.2 + i * 2.4, (i % 2) * .6, .55 * j), (3 - i) * 3, s, t, look=(max(-1, min(1, c)) * .7, .3), arms=[(1, (1.2, -.42, a)), (-1, (-1.2, -.42, a))], kick=j, sq=.09 * pre - .1 * j + .012, mouth=.9 * j, brow=j, blink=shut(p, (.45, .7, .85, .2, .3, .5, .6)[i]))
    cam((0, 0, 1.45), 41, 10, 0, 78)

# ── More to do: acts 1 and 2 ──
# Each begins in the pose its scene has at p=0. o rises from 0 to 1 and stays there, which gives the player a place to hold.
def hop(p, n=1): return abs(math.sin(math.pi * n * p)) ** 1.0 * (1 if p < 1 else 0)
def go(a, b, o): return tuple(x + (y - x) * o for x, y in zip(a, b))

def A_one(p, act):
    o = osc(p); floor(); light(1.1)
    if act == 1:                                                       # leans over for a closer look at you
        gum((0, 0, 0), 10, 1.2, look=(.1 + .45 * o, .2 - .25 * o), arms=[(1, go((1.28, -.4, 1.42), (1.2, -.6, .6), o)), (-1, go((-1.28, -.45, .52), (-1.05, -.9, .9), o))], sq=breath(p, 4, .03), lean=(.2 * o, .16 * o), blink=shut(p, .55), brow=.9 * o, mouth=.35 * o)
    else:                                                              # jumps for joy
        j = hop(p, 2) * o ** .5; gum((0, 0, .5 * j), 10, 1.2, look=(.1, .2 + .2 * o), arms=[(1, go((1.28, -.4, 1.42), (1.22, -.42, 1.62), o)), (-1, go((-1.28, -.45, .52), (-1.22, -.42, 1.62), o))], sq=.03 * (1 - o) - .1 * j + .05 * o, kick=j, mouth=.95 * o, brow=.8 * o)
    cam((0, -.1, 1.35), 11.6, 13, 0, 75)

def A_plus(p, act):
    o = osc(p); floor(); light(1.1); laptop((1.25, -.2, 0), -22, 1.05, 0 if act == 1 else p); paper((-1.7, -1.5, 0), 14, s=1.0); L, R = (-1.2, -.6, .5), (1.12, -.8, .55)
    if act == 1:                                                       # stops to think
        gum((-.75, .2, 0), 14, 1.2, look=(.5 - .75 * o, -.3 + .95 * o), arms=[(1, go(R, (.7, -1.15, .5), o)), (-1, go(L, (-.62, -1.12, .98), o))], sq=breath(p, 4), lean=(.05 - .12 * o, .05), blink=shut(p, .5), brow=.8 * o)
    else:                                                              # it worked
        h = hop(p, 3) * o ** .5; gum((-.75, .2, .16 * h), 14, 1.2, look=(.5 - .4 * o, -.3 + .6 * o), arms=[(1, go(R, (1.22, -.5, 1.55), o)), (-1, go(L, (-1.22, -.5, 1.55), o))], sq=breath(p, 4) - .05 * h, kick=.6 * h, lean=(.05, .05), mouth=.9 * o, brow=.8 * o)
    cam((.05, -.25, 1.15), 12.8, 17, 0, 75)

def A_write(p, act):
    o = osc(p); floor(); light(1.1); paper((.35, -1.5, 0), 8, s=1.75, upto=.35); envelope((-2.05, -1.15, 0), 24, s=1.1); envelope((2.35, .3, 0), -18, s=1.1, color='#FFF3D6', seal=BLUE); L, R, T = (-1.25, -.4, .5), (.8, -1.12, .86), (-.1, -.95, .06)
    if act == 1:                                                       # lifts the pencil and looks for the word
        HW = go(R, (1.0, -.95, 1.15), o); T = go(T, (.62, -1.35, 1.05), o)
        gum((-.55, .55, 0), 10, 1.3, look=(.2 - .5 * o, -.75 + 1.4 * o), arms=[(1, HW), (-1, go(L, (-.6, -1.12, .98), o))], sq=breath(p), lean=(-.06 * o, .09 - .06 * o), blink=shut(p, .55), brow=.8 * o)
    else:                                                              # leans in to read it back
        HW = go(R, (1.12, -.85, .95), o); T = go(T, (.95, -.95, .3), o)
        gum((-.55, .55, 0), 10, 1.3, look=(.2 + .35 * math.sin(math.pi * 3 * p) * o, -.75 - .1 * o), arms=[(1, HW), (-1, go(L, (-1.1, -.85, .45), o))], sq=breath(p), lean=(.05 * o, .09 + .13 * o), blink=shut(p, .7), brow=.4 * o, mouth=.4 * o)
    held_pencil(T, palm((-.55, .55, 0), 10, 1.3, HW)); cam((.1, -.35, 1.05), 13.4, 25, -6, 70)

def A_read(p, act):
    o = osc(p); floor(); light(1.1); paper((.55, -1.35, 0), -8, s=1.95, mark=3); paper((2.35, .7, 0), -22, s=1.2, color='#FFF7DE'); L, R, T = (-1.25, -.4, .55), (.72, -1.08, .8), (.1, -1.6, .55)
    if act == 1:                                                       # down to the small print
        HR = go(R, (.95, -1.15, .62), o); T = go(T, (.75, -2.15, .4), o)
        gum((-.85, .6, 0), 20, 1.3, look=(.1 + .25 * o, -.75 - .15 * o), arms=[(1, HR), (-1, go(L, (-1.1, -.85, .45), o))], sq=breath(p), lean=(.06 * o, .1 + .13 * o), blink=shut(p, .6), brow=.3 * o)
    else:                                                              # looks up at you, something doesn't add up
        HR = go(R, (1.05, -.9, .7), o); T = go(T, (.6, -1.75, .45), o)
        gum((-.85, .6, 0), 20, 1.3, look=(.1 - .2 * o, -.75 + 1.05 * o), arms=[(1, HR), (-1, go(L, (-.6, -1.12, .98), o))], sq=breath(p), lean=(-.1 * o, .1 - .06 * o), blink=shut(p, .5), brow=.9 * o)
    held_glass(palm((-.85, .6, 0), 20, 1.3, HR), T, 1.05); cam((.3, -.25, 1.05), 13.8, 26, 6, 70)

def A_plan(p, act):
    o = osc(p); floor(); light(1.1); calendar((-.95, -1.9, 0), 10, 1.2, pick=9); ball(.22, (1.75, -1.75, .22), mat('#FF9F1C', .3, .5)); L, R = (-1.25, -.4, 1.25), (1.15, -.65, .85); h = 0
    if act == 1:                                                       # reaches into the bag
        gum((-.75, .5, 0), 14, 1.3, look=(.5 + .35 * o, .15 + .1 * o), arms=[(1, go(R, (1.42, -.5, 1.42), o)), (-1, go(L, (-1.25, -.4, .6), o))], sq=breath(p, 4), lean=(.16 * o, 0), blink=shut(p, .5), brow=.6 * o, mouth=.4 * o); w = 5 * math.sin(math.pi * 6 * p) * math.sin(math.pi * p)
    else:                                                              # checks the date on the calendar
        gum((-.75, .5, 0), 14, 1.3, look=(.5 - 1.0 * o, .15 - 1.0 * o), arms=[(1, go(R, (.75, -1.15, .5), o)), (-1, go(L, (-.95, -1.0, .62), o))], sq=breath(p, 4), lean=(-.05 * o, .14 * o), blink=shut(p, .5), brow=.4 * o); w = 0; h = .5 * hop(p, 3)
    bag((1.45, .35, 0), -14 + w, 1.45); ball(.26, (.95, -1.5, .26 + h), mat('#F2452F', .18, .8, .15), scale=(1.06, 1, .92) if h < .07 else (1, 1, 1)); cam((.05, -.4, 1.1), 13.2, 24, -5, 70)

def A_approve(p, act):
    o = osc(p); l0 = pop(0, .3, .16); floor(); light(1.15, 1.2); button((1.35, -1.1, 0), 1.45); R, L = (1.12, -.82, 1.12), (-1.28, -.45, .6); G = (.45 * l0 + .05, -.55 * l0); N = (.05 * l0, .06 * l0)
    if act == 1:                                                       # reads the letter once more
        gum((-.95, .4, 0), 16, 1.6, look=(G[0] - .6 * o, G[1] - .75 * o), arms=[(1, go(R, (1.2, -.6, .7), o)), (-1, go(L, (-1.0, -1.0, .72), o))], sq=breath(p, 2, .03), lean=(N[0] - .07 * o, N[1] + .13 * o), blink=shut(p, .6), brow=.3 * o)
    else:                                                              # waves you over
        w = math.sin(math.pi * 6 * p) * o; gum((-.95, .4, 0), 16, 1.6, look=(G[0] - .1 * o, G[1] + .4 * o), arms=[(1, go(R, (1.22 + .13 * w, -.5, 1.55 + .05 * w), o)), (-1, go(L, (-1.2, -.6, .5), o))], sq=breath(p, 2, .03), lean=(N[0] + .06 * w, N[1]), blink=shut(p, .45), brow=.8 * o, mouth=.8 * o)
    envelope((-1.55, -2.25, 0), 16, s=1.35, seal=BLUE); cam((.1, -.4, 1.45), 15.6, 18, 4, 72)

def A_api(p, act):
    o = osc(p); floor(); light(1.1); laptop((1.5, .1, 0), -20, 1.35, 0); ha = (1.08, -.9, .62); L = (-1.25, -.35, 1.1); lift = .35 if act == 1 else 0; k = mat('#FFC93C', .35, .5)
    if act == 1: gum((-1.35, .45, 0), 14, 1.25, look=(.55 + .25 * o, .15 - .25 * o), arms=[(1, ha), (-1, go(L, (-.62, -1.12, .98), o))], sq=breath(p, 4), lean=(.1 * o, .05 * o), blink=shut(p, .55), brow=.7 * o)   # watches the blocks
    else:                                                              # turns to you and cheers
        h = hop(p, 3) * o ** .5; gum((-1.35, .45, 0), 14, 1.25, look=(.55 - .5 * o, .15 + .15 * o), arms=[(1, ha), (-1, go(L, (-1.22, -.42, 1.62), o))], sq=breath(p, 4) - .06 * h, lean=(-.05 * o, 0), mouth=.9 * o, brow=.8 * o)
    tube([tuple(palm((-1.35, .45, 0), 14, 1.25, ha)), (.15, -1.3, .14), (-.85, -2.0, .09), (.4, -2.35, .09), (1.4, -1.6, .09), (.75, -.55, .1)], .07, k); capsule((.75, -.55, .1), (.95, -.3, .12), .12, mat('#1A2447', .3, .6))
    for i, (x, y, z, c) in enumerate([(3.0, -1.5, 0, '#FF6B4A'), (2.5, -1.85, 0, '#22D3C5'), (2.78, -1.65, .42, '#FFC93C')]): u = lift * hop(p, 2) * (1.6 if i == 2 else .5 if i == 1 else .8) * (1 if p < 1 else 0); box((.42, .42, .42), (x, y, z + .21 + u), mat(c, .4, .5), .07, rot=(0, 0, 12 + i * 17 + 90 * o * (act == 1) * (i == 2)))
    cam((.4, -.5, 1.05), 15.4, 23, 0, 70)

def A_team(p, act):
    o = osc(p); floor(); light(1.15, 1.2)
    for i, (x, y, yw, s, l) in enumerate([(-3.0, -.1, 22, 1.0, .3), (-1.15, 1.35, 8, 1.12, .1), (1.0, 1.35, -6, 1.02, -.1), (3.25, -.2, -20, 1.06, -.3)]):
        t0 = pop(0, (.15, .85, .6, .35)[i], .14) * (1 - o); u0 = (0, 1, 1, 0)[i] * .7 * t0; R, L = (1.15, -.65, .6 + u0), (-1.15, -.65, .6 + (.7 * t0 if i in (0, 3) else 0)); w = math.sin(math.pi * 6 * p + i) * o
        if act == 1: h = 0; look = (l + (-.35, -.2, .2, .35)[i] * o, -.45 + .6 * t0 + .75 * o); arms = [(1, go(R, (1.22 + .1 * w, -.45, 1.5) if i % 2 == 0 else (1.15, -.65, .6), o)), (-1, go(L, (-1.22 + .1 * w, -.45, 1.5) if i % 2 else (-1.15, -.65, .6), o))]; m = .8 * o   # everyone waves
        else: h = pop(p, .3 + .15 * i, .09) if p < 1 else 0; look = (l + (.3, .2, -.2, -.3)[i] * o, -.45 + .6 * t0 - .2 * o + .7 * h); arms = [(1, go(R, (1.0, -.95, .55 + .9 * h), o)), (-1, go(L, (-1.0, -.95, .55 + .9 * h), o))]; m = .8 * h                                       # one after another they get it
        gum((x, y, .28 * h), yw, s, look=look, arms=arms, sq=breath(p, 2 + 2 * (i % 2), .03) - .05 * h, kick=h, lean=(.05 * t0 + .04 * w * (act == 1), .05), mouth=max(.85 * t0, m), brow=max(t0, m), blink=shut(p, (.5, .4, .65, .55)[i]))
    paper((-.35, -1.35, 0), -8, s=1.45, mark=2); paper((.95, -1.5, 0), 12, s=1.15, color='#FFF7DE'); cam((.1, -.1, 1.1), 18.6, 22, 0, 72)

def A_row(p, act):
    floor(); light(1.2, 1.7); o = osc(p)
    for i, (s, t, l) in enumerate([(.85, 1, .3), (1.15, 1, .15), (.95, 1.25, 0), (1.3, 1, 0), (.9, 1, -.1), (1.1, 1.2, -.2), (.95, 1, -.3)]):
        j0 = pop(0, .08 + i * .14, .1); q0 = pop(0, .08 + i * .14 - .13, .06); u = 1 - min(1, 3 * p); u = u * u; c = (-.5 - i) / 3.5; k0 = max(-1, min(1, c)) * .7; sway = math.sin(math.pi * 3 * p) * (1 if p < 1 else 0)
        j = j0 * u + (hop(p, 3) * .8 * o if act == 2 else 0); a = .52 + 1.0 * j0 * u + (1.0 * o if act == 2 else .15 * abs(sway))     # act 1 sways together, act 2 jumps together
        gum((-7.2 + i * 2.4, (i % 2) * .6, .55 * j), (3 - i) * 3, s, t, look=(k0 * (1 - o) + (.6 * sway if act == 1 else l * .3) * o, .3), arms=[(1, (1.2, -.42, a)), (-1, (-1.2, -.42, a))], kick=j, sq=.09 * q0 * u - .1 * j + .012, lean=(.2 * sway * o if act == 1 else 0, 0), mouth=max(.9 * j0 * u, (.9 if act == 2 else .35) * o), brow=max(j0 * u, .7 * o), blink=shut(p, (.45, .7, .6, .5, .55, .5, .6)[i]))
    cam((0, 0, 1.45), 41, 10, 0, 78)

def A_models(p, act):
    o = osc(p); floor(); light(1.2, 1.4); h = hop(p, 2) * o                                                                                    # the reader looks up, the others wave
    gum((-3.7, -.35, .3 * h), 12, .92, look=(.3 + .4 * o, .1), arms=[(1, (1.2, -.45, 1.0 + .5 * o)), (-1, (-1.2, -.45, 1.0 - .4 * o))], sq=.09 - .13 * h, mouth=.4 + .3 * o, kick=h, brow=.6, blink=shut(p, .5), eye=1.05)
    g = gum((0, 0, 0), 0, 1.08, tall=1.42, look=(-.45 + .5 * o, -.6 + .85 * o), arms=[(1, go((.85, -1.05, .74), (1.05, -.95, .8), o)), (-1, go((-.85, -1.05, .74), (-1.05, -.95, .8), o))], sq=breath(p, 2, .02), blink=shut(p, .55), brow=.8 * o, mouth=.5 * o); glasses(g, 1.42, -.45 + .5 * o); paper((0, -1.66, .8), 0, s=1.1, rot=(38, 0, 0))
    house((3.95, .25, 0), 1.12, -6); w = math.sin(math.pi * 6 * p) * o; gum((3.95, -.1, 0), -8, .92, look=(-.4 * o, .1), arms=[(-1, (-1.15, -.6, .5)), (1, go((1.12, -.5, .5), (1.0 + .08 * w, -.95, 1.35), o))], lean=(.05 * w, 0), sq=breath(p), blink=shut(p, .7), mouth=.6 * o, brow=.5 * o); cam((.1, -.2, 1.75), 26, 14, 0, 72)

def A_hero(p, act):
    o = osc(p); floor(); light(1.25, 1.7); pile(); HR = go((.8, -1.12, .74), (1.05, -.9, .7), o)
    gum((-4.5, .35, 0), 16, 1.12, look=(.25 + .35 * o, -.8 + 1.0 * o), arms=[(1, HR), (-1, go((-1.25, -.4, .5), (-.6, -1.12, .98), o))], lean=(-.06 * o, .06 - .04 * o), sq=breath(p), blink=shut(p, .5), brow=.9 * o); held_glass(palm((-4.5, .35, 0), 16, 1.12, HR), go((-3.9, -2.0, .5), (-3.45, -2.1, .45), o), .95); paper((-3.55, -1.9, 0), -6, s=1.7, mark=3)
    h = hop(p, 3) * o; g = gum((-1.0, 1.75, .12 * h), 28, 1.0, look=(.4 - .9 * o, .3 - .1 * o), arms=[(1, (.7, -1.1, .66 + .12 * h)), (-1, (-.7, -1.1, .66 + .12 * h))], lean=(-.06 * o, .04), sq=.05 - .07 * h, mouth=.7 * o, brow=.6 * o, blink=shut(p, .4)); q = parcel((0, -1.48, .46 + .16 * h), 0, .85); q.parent = g      # tosses the parcel
    HW = go((-.95, -1.12, .8), (-1.05, -.95, 1.05), o); paper((2.15, -2.15, 0), 8, s=1.6, upto=.45)
    gum((2.95, .1, 0), -20, 1.12, look=(-.5 + .55 * o, -.8 + 1.35 * o), arms=[(-1, HW), (1, go((1.25, -.35, .5), (.62, -1.12, .98), o))], sq=breath(p, 2), lean=(-.04 + .08 * o, .08 - .05 * o), blink=shut(p, .6), brow=.8 * o); held_pencil(go((1.75, -1.55, .06), (1.35, -1.5, .75), o), palm((2.95, .1, 0), -20, 1.12, HW), .085, 1.8)   # looks for the word
    j = hop(p, 2) * o; button((7.0, -1.3, 0), 1.35); gum((8.6, .75, .4 * j), -14, 1.25, look=(-.15 - .1 * o, .35), arms=[(-1, go((-1.25, -.8, .95), (-1.22, -.42, 1.6), o)), (1, go((1.25, -.35, 1.42), (1.22, -.42, 1.6), o))], sq=.035 - .1 * j, kick=j, mouth=.9 * o, brow=.8 * o); cam((-1.05, -.35, 1.0), 48, 22, 0, 72)

def A_herom(p, act):
    o = osc(p); j = hop(p, 2) * o; l = -.9 * pop(0, .55, .1); floor(); light(1.15, 1.2); button((1.15, -1.15, 0), 1.15); gum((-.75, .3, .35 * j), 14, 1.35, look=(.15, .35 + l), arms=[(1, go((1.15, -.98, 1.02), (1.22, -.5, 1.58), o)), (-1, go((-1.25, -.35, 1.4), (-1.22, -.42, 1.6), o))], sq=.035 - .1 * j, kick=j, mouth=.95 * o, brow=.8 * o)
    envelope((-2.1, -1.9, 0), 22); envelope((-2.05, -1.85, .08), -6, color='#FFF3D6', seal=BLUE); paper((-.35, -2.7, 0), -10, mark=3); bag((2.2, 1.6, 0), -16, 1.1); parcel((-2.9, 1.3, 0), 20, 1.1); cam((-.1, -.4, 1.1), 15.4, 22, 0, 68)

# Looks over the edge of the footer. The bottom of the picture is the edge, so there is no floor and no shadow.
def over(z, **k): light(1.15); gum((0, 0, z), 4, 2.0, **k); cam((0, 0, 3.6), 17.6, 4, 0, 78)
REST = {1: (1.02, -.75, 1.02), -1: (-1.02, -.75, 1.02)}

def S_peek(p):
    o = osc(p); s = math.sin(math.pi * 2 * p) * math.sin(math.pi * p) ** .5
    over(-.1 + .12 * o, look=(.75 * s, .1 + .15 * o), arms=[(k, REST[k]) for k in REST], sq=breath(p, 2, .02), lean=(.07 * s, .05), blink=shut(p, .5), brow=.6 * o, mouth=.35 * o)

def A_peek(p, act):
    o = osc(p); w = math.sin(math.pi * 6 * p) * o
    if act == 1: over(-.1 + .12 * o, look=(.1 * o, .1 + .15 * o), arms=[(1, REST[1]), (-1, go(REST[-1], (-1.24 + .14 * w, -.45, 1.6 + .04 * w), o))], sq=breath(p, 2, .02), lean=(-.05 * w, .05), blink=shut(p, .3), brow=.8 * o, mouth=.8 * o)   # waves
    else: d = math.sin(math.pi * min(1, p / .5)) ** 2 if p < .5 else 0; h = hop(max(0, p - .5) * 2, 1); over(-.1 - 1.15 * d + .35 * h + .12 * o, look=(0, .1 + .3 * h), arms=[(k, go(REST[k], (k * 1.22, -.42, 1.6), h)) for k in REST], sq=breath(p, 2, .02) + .06 * d - .06 * h, lean=(0, .05), blink=shut(p, .25), brow=.8 * o, mouth=.9 * o)   # ducks, then pops up

SZ = dict(hero=(1840, 640), herom=(800, 720), write=(880, 800), read=(880, 800), plan=(880, 800), approve=(900, 800), api=(960, 800), models=(1440, 700), one=(560, 480), plus=(560, 480), team=(960, 640), row=(1680, 540), peek=(1100, 640))
if __name__ == '__main__':
    scale, spp, thr, a, b = float(sys.argv[1]), *map(int, sys.argv[2:6])
    for k in sys.argv[6:]:
        k, act = (k.split(':') + ['0'])[:2]; act = int(act); os.makedirs(f'{OUT}/{k}', exist_ok=True)
        for i in range(a, b + 1):
            out = f'{OUT}/{k}/{act}-{i:02d}.png'
            if os.path.exists(out): continue
            w, h = SZ[k]; s = reset(int(w * scale), int(h * scale), spp); t = time.time()
            s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04
            if thr: s.render.threads_mode = 'FIXED'; s.render.threads = thr
            globals()['A_' + k](i / STEPS, act) if act else globals()['S_' + k](i / STEPS); render(out); print('T', k, act, i, round(time.time() - t, 1), flush=True)

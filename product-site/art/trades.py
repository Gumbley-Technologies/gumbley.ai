"""Gumbley at eight lines of work, for the picker on the home page. Rendered by scenes.py like every other scene.

All eight share one frame and one camera, so the picture doesn't jump when a visitor picks another one.
"""
import lib
from lib import *
from scenes import Him, Flat, osc, ramp, go, pop, shut, breath, hop, path, L_REST, L_OUT, L_BELLY, R_REST, R_UP

CORAL, SUN, CREAM, INK, WOOD, LEAF = '#FF6B4A', '#FFC531', '#FFF3DC', '#1A2447', '#D99A5B', '#5FA86B'


def frame(): cam((-.02, -.3, 1.56), 14.7, 15, 0, 72)
def steel(): return mat('#C9D1DC', .22, metal=.9)
def turn(o, z, d): """Points an object's own z axis along d."""; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(d).to_track_quat(z, 'Y'); return o


# ── Photographers ──
def print_(x, y, yaw, kind, s=.9):
    """A photo with a white border, turned to face Gumbley."""
    e = empty((x, y, 0), yaw, s); box((1.1, .9, .03), (0, 0, .02), mat('#FFFFFF', .6), .012, e, seg=2); sky, hill, sun = (('#8ED3FF', '#5FBF7A', SUN), ('#FFD0B8', '#C9634A', '#FFF3DC'), ('#BDE8E0', '#2F7FA8', '#FFFFFF'))[kind]
    box((.94, .66, .01), (0, .05, .04), mat(sky, .35, .4), .002, e, seg=1); ball(.1, (.26, .2, .045), mat(sun, .5), e, (1, 1, .08))
    n = 16; obj([(-.47, -.28, .048)] + [(-.47 + .94 * i / n, -.12 + .1 * math.sin(3.3 * i / n + kind * 1.3), .048) for i in range(n + 1)] + [(.47, -.28, .048)], [tuple(range(n + 3))[::-1]], mat(hill, .5), False, e)

def shoot(p, act):
    o = osc(p); him = Him(-1.0, .45, 14, 1.24); floor(); light(1.1); rig = Flat(1.3, -.35, -16, 1); look, lean, mouth, brow, L = (.5, -.05), (.05, .06), .1, 0, L_REST; press = flash = 0
    if act == 0: press = pop(p, .3, .07); flash = pop(p, .36, .07); look = go(look, (.1, .3), ramp(p, .5, .75) * (1 - ramp(p, .88, 1))); mouth = .1 + .6 * ramp(p, .45, .65) * (1 - ramp(p, .85, 1)); brow = .7 * pop(p, .42, .12)
    if act == 1: look = go(look, (-.3, -.85), o); L = go(L, him.reach((-1.75, -1.05, .55)), o); lean = (.05 - .1 * o, .06 + .1 * o); brow = .5 * o; mouth = .1 + .4 * o
    e = empty((rig.x, rig.y, 0), rig.yaw); leg = mat('#38415C', .35, .3)
    for a in (-90, 30, 150): x, y = math.cos(math.radians(a)), math.sin(math.radians(a)); capsule((x * .07, y * .07, 1.38), (x * .62, y * .55, .05), .05, leg, e); ball(.075, (x * .62, y * .55, .07), mat(INK, .6), e)
    cyl(.13, .2, (0, 0, 1.42), leg, e); cyl(.24, .07, (0, 0, 1.53), steel(), e, b=.02); c = empty((0, 0, 1.56), parent=e)
    body = mat(CORAL, .38, .4); box((1.16, .46, .74), (0, 0, .4), body, .12, c); box((1.18, .47, .3), (0, 0, .34), rough(mat('#38415C', .7), 40, .5), .06, c); box((.5, .4, .2), (0, 0, .84), body, .07, c)
    box((.36, .05, .13), (0, -.2, .86), mat('#FFFFFF', .2, .5, emit=.4 + 14 * flash), .025, c); cyl(.33, .3, (0, -.32, .38), mat(INK, .3, .5), c, (90, 0, 0), .05); cyl(.27, .22, (0, -.5, .38), mat('#38415C', .3, .5), c, (90, 0, 0), .04); ball(.21, (0, -.56, .38), mat('#122A6B', .04, 1), c, (1, .35, 1)); ball(.045, (-.07, -.635, .46), mat('#FFFFFF', .2, emit=1), c, (1, .4, 1))
    for i in range(7):                                                 # the flash goes off
        t = math.radians(-15 + 35 * i); r = .24 + .12 * flash
        if flash > .15: capsule((r * 1.25 * math.cos(t), -.24, .9 + r * math.sin(t)), ((r + .3 * flash) * 1.25 * math.cos(t), -.24, .9 + (r + .3 * flash) * math.sin(t)), .03 * flash, mat('#FFFFFF', .3, emit=2.5), c)
    cyl(.1, .1, (-.38, 0, .81 - .035 * press), mat(SUN, .35, .4), c, b=.03); box((.16, .03, .09), (.42, -.23, .66), mat('#FFFFFF', .3, emit=.5), .02, c)
    hand = rig.at(-.44, .02, 2.62 - .035 * press); print_(-1.95, -1.35, 196, 0); print_(-.75, -1.62, 172, 1); print_(.28, -1.55, 188, 2, .82)
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2), lean=lean, blink=max(shut(p, (.36, .5)[act]), 0), brow=brow, mouth=mouth); frame()


# ── Cleaners ──
def mop(p, act):
    o = osc(p); him = Him(-.75, .55, 10, 1.24); floor(); light(1.1); look, lean, mouth, brow, L = (.2, -.6), (.05, .08), .1, 0, L_REST; x = .95; up = 0
    if act == 0: o = osc(p, 2); x = .95 - 1.25 * o; look = go((.45, -.6), (-.25, -.75), o); lean = (.09 - .16 * o, .08 + .05 * o); L = go(L, L_BELLY, o); mouth = .1 + .25 * o
    if act == 1: look = go((.45, -.6), (.1, .3), o); mouth = .1 + .75 * o; brow = .7 * o; L = go(L, L_OUT, o); lean = (.09, .08 - .06 * o)
    foot = np.array((x, -1.28, .3)); hand = np.array(go((.78, -.62, 1.5), (.5, -.75, 1.42), o if act == 0 else 0)); d = hand - foot; d /= np.linalg.norm(d); top = foot + d * 3.0
    capsule(tuple(foot), tuple(top), .055, mat(SUN, .35, .4)); ball(.075, tuple(top), mat(CORAL, .4, .3)); k = empty(tuple(foot)); turn(k, 'Z', d); cyl(.2, .2, (0, 0, -.02), mat(CORAL, .4, .3), k, b=.05)
    yarn = rough(mat('#FFF8EA', .85), 30, .6); drag = .2 * math.sin(math.pi * 2 * p) if act == 0 else 0
    for i in range(46):
        a = i * 2.4; r = .4 + .32 * ((i * 7) % 10) / 10; tube([(foot[0] + .1 * math.cos(a), foot[1] + .08 * math.sin(a), .3), (foot[0] + r * .7 * math.cos(a) + drag * .5, foot[1] + r * .6 * math.sin(a), .17), (foot[0] + r * math.cos(a) + drag, foot[1] + r * .85 * math.sin(a), .06)], .066, yarn, res=5)
    e = empty((1.95, -.15, 0), 0, 1.12); pail = mat('#FF7A59', .35, .5); lathe([(1e-4, .02), (.44, .02), (.47, .06), (.6, .9), (.64, .92), (.64, .98), (.58, .98), (.55, .9), (.44, .12), (1e-4, .12)], pail, e); cyl(.55, .04, (0, 0, .8), mat('#BFE9F7', .15, .8), e, b=.01)
    tube([(-.62, 0, .9), (-.5, -.42, .72), (0, -.72, .62), (.5, -.42, .72), (.62, 0, .9)], .03, steel(), e); foam = mat('#FFFFFF', .25, .6, .2)
    for i, (a, b, c, r) in enumerate([(-.3, -.1, .88, .2), (.05, -.25, .9, .22), (.33, -.05, .88, .19), (.1, .18, .92, .24), (-.2, .22, .88, .2), (-.05, 0, 1.03, .2), (.24, .1, 1.04, .15), (.52, -.32, .86, .12), (-.5, -.28, .9, .1)]): ball(r, (a, b, c + .015 * math.sin(math.pi * 2 * o + i)), foam, e)
    for i, (a, b, c, r) in enumerate([(1.55, -.3, 1.72, .1), (2.2, -.1, 1.98, .14), (1.9, -.35, 2.38, .08), (2.42, -.2, 2.55, .06)]): z = c + .16 * o * (1 if i % 2 else .6); ball(r, (a + .05 * math.sin(math.pi * 2 * o + i), b, z), mat('#E4F6FF', .05, 1, .3), None); ball(r * .22, (a - r * .4, b - r * .8, z + r * .4), mat('#FFFFFF', .2, emit=1))
    him(look=look, arms=[(1, him.reach(hand + (0, .0, 0))), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.5, .3)[act]), brow=brow, mouth=mouth); frame()


# ── Event planners ──
def candle(e, x, y, z, c, p):
    cyl(.035, .3, (x, y, z + .15), mat(c, .5), e, b=.01); k = 1 + .12 * math.sin(math.pi * 6 * p + x * 9); lathe([(1e-4, 0), (.04, .05), (.028, .12 * k), (1e-4, .2 * k)], mat('#FFB020', .5, emit=3), e, (x, y, z + .32), n=20)

def party(p, act):
    o = osc(p); up = 0; floor(); light(1.1); look, lean, mouth, brow, L = (.25, .25), (.05, .02), .3, .3, L_REST; kick = 0
    if act == 0: up = .3 * osc(p); kick = .8 * o; look = go(look, (.35, .85), o); mouth = .3 + .55 * o; brow = .3 + .6 * o; L = go(L, L_OUT, o)      # they nearly carry Gumbley off
    if act == 1: look = go(look, (.7, -.6), o); lean = (.05 + .1 * o, .02 + .1 * o); mouth = .3 + .1 * o
    him = Him(-.85, .35, 12, 1.12); hand = np.array((.38, -.42, 1.62 + up)); him(up, look=look, arms=[(1, tuple(np.array(him.reach(hand)) - (0, 0, up / him.s))), (-1, L)], sq=breath(p, 2) - .12 * up, kick=kick, lean=lean, blink=shut(p, (.2, .5)[act]), brow=brow, mouth=mouth)
    for i, (x, z, r, c, y) in enumerate([(-.02, 3.12, .42, SUN, .1), (.78, 3.38, .46, CORAL, .0), (1.5, 3.0, .42, '#FFFFFF', .1), (.72, 2.62, .38, '#FF9FB0', -.35)]):
        s = .05 * math.sin(math.pi * 2 * o + i * 1.7); q = (x + s, y, z + up * (.9 + .12 * i)); e = empty(q, rot=(0, math.radians(8 * (x - .5) + 40 * s), 0)); m = mat(c, .16, .8, .12)
        lathe([(max(1e-4, r * math.sin(math.pi * k / 28) * (1 - .16 * (1 - k / 28) ** 2)), -r * 1.16 * math.cos(math.pi * k / 28)) for k in range(29)], m, e); lathe([(.02, 0), (.07, -.09), (1e-4, -.07)], m, e, (0, 0, -r * 1.14), n=20); ball(r * .1, (-r * .42, -r * .74, r * .5), mat('#FFFFFF', .3, emit=.7), e, (1.2, .3, 1.7))
        k = (q[0], q[1], q[2] - r * 1.2); tube([k, ((k[0] + hand[0]) / 2 + .05, y - .1, (k[2] + hand[2]) / 2), tuple(hand + (0, -.2, 0)), (hand[0] + .06 * i - .06, hand[1] - .24, hand[2] - .45 - .06 * i)], .012, mat('#FFFFFF', .6), res=4)
    e = empty((1.75, -.5, 0), 0, 1.02); cyl(.32, .06, (0, 0, .03), mat('#FFFFFF', .3, .5), e, b=.02); cyl(.09, .4, (0, 0, .22), mat('#FFFFFF', .3, .5), e); cyl(.9, .07, (0, 0, .44), mat('#FFFFFF', .3, .5), e, b=.03)
    for r, h, z, c, d in ((.74, .5, .72, '#FFB3BE', '#FFFFFF'), (.46, .42, 1.17, CREAM, CORAL)):
        cyl(r, h, (0, 0, z), mat(c, .55, .15, .15), e, b=.06); n = 15
        cyl(r * 1.02, .1, (0, 0, z + h / 2 - .02), mat(d, .35, .5), e, b=.045)
        for i in range(n): a = 2 * math.pi * i / n; l = .1 + .1 * ((i * 5) % 4) / 3; x, y = r * 1.0 * math.cos(a), r * 1.0 * math.sin(a); capsule((x, y, z + h / 2 - .03), (x, y, z + h / 2 - .05 - l), .048, mat(d, .35, .5), e)
    for i, c in enumerate((SUN, '#7AD7F0', CORAL)): candle(e, -.2 + .2 * i, -.05 + .1 * (i % 2), 1.4, c, p)
    b = empty((-2.15, -.95, 0), 18, .95); box((.95, .95, .7), (0, 0, .35), mat(SUN, .45, .3), .04, b); box((1.02, 1.02, .2), (0, 0, .74), mat(SUN, .45, .3), .04, b); w = mat(CORAL, .4, .4); box((.17, 1.04, .86), (0, 0, .43), w, .015, b); box((1.04, .17, .86), (0, 0, .43), w, .015, b)
    for k in (-1, 1): tube([(0, 0, .86), (k * .2, .02, 1.1), (k * .4, 0, 1.0), (k * .28, -.02, .88)], .055, w, b, True)
    frame()


# ── Salons ──
def salon(p, act):
    o = osc(p); him = Him(-1.05, .4, 16, 1.2); floor(); light(1.1); look, lean, mouth, brow, L = (.65, .05), (.06, .04), .25, 0, L_REST; w = math.sin(math.pi * 4 * o); aim = 0
    if act == 0: aim = .16 * w
    if act == 1: look = go(look, (.1, .3), o); mouth = .25 + .5 * o; brow = .6 * o; L = go(L, L_OUT, o); aim = 0
    seat = 1.02; s = empty((1.55, -.3, 0)); cyl(.5, .07, (0, 0, .035), steel(), s, b=.03); cyl(.075, seat - .2, (0, 0, (seat - .2) / 2 + .05), steel(), s, b=.01); cyl(.58, .24, (0, 0, seat - .1), mat(CORAL, .4, .4), s, b=.1); cyl(.59, .05, (0, 0, seat - .19), steel(), s, b=.02)
    gum((1.55, -.3, seat), -12, .72, look=((-.5, .2) if act == 0 else go((-.5, .2), (0, .3), o)), arms=[(1, (1.2, -.6, .5)), (-1, (-1.2, -.6, .5))], sq=.02 + .012 * w, lean=(.1 + .02 * w, .02), blink=1 if act == 0 and .12 < p < .88 else shut(p, .5) if act else 0, mouth=.35 if act == 0 else .35 + .4 * o, tilt=0)
    hand = np.array((.32, -.55, 2.02 + aim)); d = Vector((1.55 - hand[0], .1, 2.12 - hand[2] - .2 * aim)).normalized(); e = empty(tuple(hand + (.05, -.12, .3))); e.rotation_euler = (0, math.atan2(-d.z, d.x) , 0); c = mat(SUN, .3, .5)
    cyl(.24, .62, (.12, 0, 0), c, e, (0, 90, 0), .1); cyl(.17, .3, (.52, 0, 0), mat(INK, .4, .3), e, (0, 90, 0), .03); cyl(.19, .03, (-.2, 0, 0), mat(INK, .5), e, (0, 90, 0), .01); capsule((-.02, 0, -.15), (-.08, 0, -.62), .1, c, e); box((.05, .07, .13), (.07, 0, -.36), mat(CORAL, .4), .02, e)
    tube([tuple(hand + (-.05, -.12, -.35)), (.2, -.8, .9), (.0, -1.2, .06), (-.7, -1.75, .05), (-1.6, -1.6, .05), (-2.6, -1.2, .05)], .03, mat(INK, .5))
    t = empty((.55, -1.5, 0), 12, 1.05); K = mat('#FF9FB0', .4, .4); box((.95, .12, .05), (0, .1, .03), K, .02, t); [box((.03, .26, .035), (-.44 + .068 * i, -.08, .03), K, .01, t, seg=2) for i in range(14)]      # a comb
    b = empty((2.35, -1.15, 0)); lathe([(1e-4, 0), (.24, 0), (.26, .04), (.26, .56), (.2, .68), (.1, .74), (1e-4, .74)], mat('#8FE0D2', .2, .7), b); cyl(.1, .12, (0, 0, .78), mat(INK, .5), b); box((.34, .14, .13), (-.06, 0, .89), mat(INK, .5), .04, b); box((.27, .02, .24), (0, -.262, .32), mat('#FFFFFF', .6), .01, b)
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.55, .5)[act]), brow=brow, mouth=mouth); frame()


# ── Trades ──
def hexnut(loc, r, h, m): o = lathe([(1e-4, -h / 2), (r * .93, -h / 2), (r, -h / 2 + .03), (r, h / 2 - .03), (r * .93, h / 2), (1e-4, h / 2)], m, None, loc, n=6); o.data.shade_flat(); return o

def pipe(p, act):
    o = osc(p); him = Him(-.95, .4, 14, 1.24); floor(); light(1.1); look, lean, mouth, brow, L = (.6, -.3), (.06, .08), .1, 0, L_REST; a = 0
    if act == 0: a = 34 * o; lean = (.06 + .04 * o, .08 + .1 * o); L = go(L, L_BELLY, o)
    if act == 1: look = go(look, (.1, .3), o); mouth = .1 + .7 * o; brow = .6 * o; L = go(L, (-1.24, -.42, 1.5), o)
    cu = mat('#E58A55', .24, .4, metal=.75); x, y, z = 1.35, -.5, .92; big = .2
    tube([(x, y, .02), (x, y, .8), (x, y, 1.95), (x + .12, y, 2.3), (x + .45, y, 2.42), (x + .9, y, 2.42), (x + 1.2, y, 2.28), (x + 1.3, y, 1.95), (x + 1.3, y, .9), (x + 1.3, y, .02)], big, cu)
    for q in ((x, 0), (x + 1.3, 0)): cyl(.36, .1, (q[0], y, .05), steel(), b=.03)
    for q in ((x, 1.86), (x + 1.3, 1.86)): cyl(big + .06, .14, (q[0], y, q[1]), cu, b=.03)
    cyl(big + .05, .5, (x, y, z), steel(), b=.03); nut = hexnut((x, y, z), .36, .3, mat(SUN, .3, .5)); nut.rotation_euler = (0, 0, math.radians(a + 6))
    g = empty((x + .72, y - .05, 2.42)); cyl(.12, .3, (0, -.2, 0), cu, g, (90, 0, 0)); w = mat(CORAL, .35, .4); tube([(.28 * math.cos(t), -.4, .28 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 9)[:-1]], .055, w, g, True); [capsule((0, -.4, 0), (.27 * math.cos(t), -.4, .27 * math.sin(t)), .035, w, g) for t in np.linspace(.5, .5 + 2 * math.pi, 5)[:-1]]
    e = empty((x, y, z), 188 + a); S = steel(); wid = .16                 # a wrench that opens away from its handle
    n = 26; jaw = [(.5 * math.cos(t), .5 * math.sin(t)) for t in np.linspace(math.radians(52), math.radians(308), n)]; inn = [(.375 * math.cos(t), .375 * math.sin(t)) for t in np.linspace(math.radians(308), math.radians(52), n)]
    ring = [(-u, v) for u, v in jaw + inn]; k = len(ring); v = [(u, w_, -wid / 2) for u, w_ in ring] + [(u, w_, wid / 2) for u, w_ in ring]; f = []
    for i in range(k): j = (i + 1) % k; f.append((i, j, k + j, k + i))
    for i in range(n - 1): f += [(i, i + 1, k - 2 - i, k - 1 - i)[::-1], (k + i, k + i + 1, k + k - 2 - i, k + k - 1 - i)]
    obj(v, f, S, False, e); box((1.05, .2, .13), (.98, 0, 0), S, .05, e); cyl(.16, .14, (1.5, 0, 0), S, e, b=.05)
    q = e.rotation_euler.z; hand = np.array((x + 1.36 * math.cos(q), y + 1.36 * math.sin(q), z + .22))
    b = empty((-2.0, -1.15, 0), 14, 1.0); C = mat(CORAL, .4, .4); box((1.35, .72, .08), (0, 0, .06), C, .03, b); [box((1.35, .07, .5), (0, k * .33, .27), C, .03, b) for k in (-1, 1)]; [box((.07, .72, .5), (k * .64, 0, .27), C, .03, b) for k in (-1, 1)]; [box((.07, .16, .5), (k * .64, 0, .66), C, .03, b) for k in (-1, 1)]; capsule((-.62, 0, .92), (.62, 0, .92), .06, mat(INK, .5), b)
    for i, (u, c) in enumerate(((-.36, SUN), (.0, '#8FE0D2'), (.34, SUN))): capsule((u, .14, .3), (u + .1, .16, .74), .075, mat(c, .4, .4), b)
    box((.3, .012, .12), (0, -.37, .3), S, .02, b)
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2) + .03 * o * (act == 0), lean=lean, blink=shut(p, (.5, .3)[act]), brow=brow, mouth=mouth); frame()


# ── Venues ──
def plate(e, x, y, s=1): lathe([(1e-4, 0), (.2, 0), (.34, .04), (.35, .055), (.2, .02), (1e-4, .02)], mat('#FFFFFF', .2, .7), e, (x, y, 0), scale=(s,) * 3); lathe([(.27, .036), (.285, .046), (.27, .046)], mat('#E9B44C', .3, metal=.8), e, (x, y, 0), scale=(s,) * 3)
def goblet(e, x, y): lathe([(1e-4, 0), (.1, .005), (.1, .02), (.018, .04), (.018, .24), (.08, .3), (.11, .42), (.095, .54), (.085, .54), (.1, .42), (.07, .32), (1e-4, .28)], mat('#DDF2FB', .06, 1), e, (x, y, 0), n=40)

def venue(p, act):
    o = osc(p); him = Him(-1.1, .45, 14, 1.2); floor(); light(1.1); look, lean, mouth, brow, L = (.6, -.45), (.06, .08), .2, 0, L_REST; lift = 0
    if act == 0: lift = o; look = go(look, (.5, -.05), o); brow = .4 * o
    if act == 1: look = go(look, (.1, .3), o); mouth = .2 + .55 * o; brow = .5 * o; L = go(L, L_OUT, o)
    tz = 1.18; T = empty((1.3, -.35, 0)); n = 144; pts = []; cloth = rough(mat('#FFFFFF', .75), 50, .15); v = []; f = []; prof = [(.0001, tz, 0), (.9, tz, 0), (1.12, tz, 0), (1.18, tz - .04, .1), (1.2, tz - .16, .35), (1.24, tz - .45, .8), (1.3, .02, 1.3)]
    for r, z, k in prof:
        for i in range(n): t = 2 * math.pi * i / n; q = r + k * (.055 * math.sin(14 * t) + .02 * math.sin(5 * t + 1)); v.append((q * math.cos(t), q * math.sin(t), z))
    for j in range(len(prof) - 1):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)[::-1])
    obj(v, f, cloth, True, T); e = empty((0, 0, tz + .01), parent=T); plate(e, .1, -.72, 1.1); plate(e, .78, -.1, 1.1); goblet(e, .52, -.56); goblet(e, -.35, -.62)
    lathe([(1e-4, 0), (.16, 0), (.2, .08), (.17, .24), (.12, .3), (.14, .34)], mat(CORAL, .3, .5), e, (.1, .12, 0)); G = mat(LEAF, .6)
    for i in range(9):
        a = i * 2.4; r = .1 + .11 * (i % 3); x, y, z = .1 + r * math.cos(a), .12 + r * math.sin(a), .52 + .1 * ((i * 5) % 4) / 3; tube([(.1, .12, .28), (x, y, z)], .014, G, e, res=3); bloom(e, (x, y, z), .12, ('#FFFFFF', '#FFB3BE', SUN)[i % 3])
    for x, y in ((-.3, .2), (.5, .22)): candle(e, x, y, 0, '#FFFFFF', p)
    card = np.array((1.3 - .62, -.35 - .42, tz + .02 + .42 * lift)); c = empty(tuple(card), -8); [box((.36, .012, .24), (0, k * .055, .11), mat('#FFFFFF', .6), .004, c, (k * 26, 0, 0), 2) for k in (-1, 1)]; box((.2, .006, .03), (0, -.075, .11), mat(INK, .6), .001, c, (-26, 0, 0), 1)
    hand = card + (-.27, .1, .3)
    gold = mat('#E9B44C', .3, .3, metal=.55); s = empty((2.72, .25, 0), -62, 1.05)
    for a, b in ((-.36, -.34), (.36, -.34)): capsule((a, b, .05), (a, b, .92), .04, gold, s)
    for a in (-.36, .36): tube([(a, .36, .05), (a, .34, .95), (a, .42, 1.95)], .04, gold, s)
    box((.84, .8, .1), (0, 0, .95), mat('#FFFFFF', .6), .05, s); [tube([(-.36, .34 + .07 * (z - .95), z), (.36, .34 + .07 * (z - .95), z)], .034, gold, s) for z in (1.35, 1.9)]; [tube([(a, .37, 1.35), (a, .41, 1.9)], .022, gold, s) for a in (-.18, 0, .18)]
    post = rough(mat(WOOD, .6), 12, .3)
    for x in (-2.75, 3.3): capsule((x, 1.2, .05), (x, 1.2, 3.72), .06, post); cyl(.3, .1, (x, 1.2, .05), post, b=.04)
    wire = [(-2.75 + 6.05 * i / 12, 1.2, 3.7 - .62 * math.sin(math.pi * i / 12)) for i in range(13)]; tube(wire, .016, mat(INK, .6), res=3); wire = wire[1:-1]
    for i, w in enumerate(wire): ball(.085, (w[0], w[1], w[2] - .14), mat('#FFD98A', .3, emit=2.2 + .8 * math.sin(math.pi * 2 * p + i * 1.9)), None, (1, 1, 1.25)); cyl(.04, .08, (w[0], w[1], w[2] - .03), mat(INK, .6), b=.01, n=20)
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.5, .4)[act]), brow=brow, mouth=mouth); frame()


# ── Florists ──
def bloom(e, at, r, c, d=(0, -.35, 1)):
    """A flower with five or more petals around a yellow middle, looking along d."""
    q = turn(empty(at, parent=e), 'Z', d); m = mat(c, .5, .1, .25); n = 7
    for i in range(n): a = 2 * math.pi * i / n; ball(r * .5, (r * .56 * math.cos(a), r * .56 * math.sin(a), .02 * (i % 2)), m, q, (1.05, .62, .3), (0, -14, math.degrees(a)))
    ball(r * .32, (0, 0, r * .1), mat(SUN if c != SUN else '#C9762B', .6), q, (1, 1, .6))

def tulip(e, at, r, c, d=(0, 0, 1)):
    q = turn(empty(at, parent=e), 'Z', d); m = mat(c, .45, .2, .25)
    for i in range(6): a = 2 * math.pi * i / 6 + (.5 if i % 2 else 0); ball(r, (r * .34 * math.cos(a), r * .34 * math.sin(a), r * .7), m, q, (.62, .3, 1.25), (0, 9, math.degrees(a)))

def euca(e, a, b, k=6):
    """A stem of eucalyptus: round, pale leaves in pairs."""
    a, b = Vector(a), Vector(b); m = (a + b) / 2 + Vector((.05, 0, .06)); P = curve(tuple(a), tuple(m), tuple(b), 24); g = mat('#7FB79B', .6, .1); tube([tuple(q) for q in P[::5]], .016, mat('#5D8F78', .6), e, res=3)
    for i in range(k):
        q = P[int(23 - i * 2.6)]
        for s in (-1, 1): ball(.095 + .008 * i, (q[0] + s * .1, q[1] - .03, q[2] + .02), g, e, (1, .22, .85), (18, s * 24, 0))
    ball(.075, tuple(P[-1]), g, e, (.7, .3, 1.1))

def florist(p, act):
    o = osc(p); him = Him(-1.05, .45, 14, 1.22); floor(); light(1.1); look, lean, mouth, brow, L = (.65, .0), (.06, .06), .25, 0, L_REST; out = 0
    if act == 0: out = o; look = go(look, (.45, .35), o); mouth = .25 + .3 * o; L = go(L, L_BELLY, o)      # tries it a little higher
    if act == 1: look = go(look, (.1, .3), o); mouth = .25 + .5 * o; brow = .6 * o; lean = (.06 - .08 * o, .06)
    e = empty((1.35, -.45, 0), 0, 1.08); tin = mat('#D5DCE6', .3, .1, metal=.7); lathe([(1e-4, .02), (.5, .02), (.53, .05), (.68, 1.02), (.73, 1.04), (.73, 1.1), (.66, 1.1), (.63, 1.02), (1e-4, .95)], tin, e); [lathe([(q - .005, z - .03), (q + .02, z), (q - .005, z + .03)], tin, e) for q, z in ((.565, .3), (.625, .72))]; box((.42, .02, .26), (0, -.655, .52), mat(CREAM, .7), .03, e, (-9, 0, 0)); box((.26, .02, .035), (0, -.668, .53), mat(INK, .7), .005, e, (-9, 0, 0), 1)
    G = mat(LEAF, .6)
    for a, b in (((-.2, .1, 1), (-.75, .25, 2.05)), ((.2, .1, 1), (.88, .2, 2.0)), ((0, .2, 1), (.3, .45, 2.5)), ((-.1, .2, 1), (-.35, .4, 2.42)), ((.3, -.2, 1), (.95, -.35, 1.55)), ((-.3, -.2, 1), (-.8, -.4, 1.5))): euca(e, a, b)
    for i, (x, y, z, r, c, k) in enumerate([(-.42, -.3, 1.52, .27, '#FFFFFF', 0), (.05, -.45, 1.6, .3, '#FFB3BE', 0), (.5, -.3, 1.55, .27, SUN, 0), (-.18, 0, 1.95, .27, SUN, 0), (.3, -.05, 2.02, .3, '#FFFFFF', 0), (.62, .1, 1.88, .19, CORAL, 1), (-.55, .12, 1.8, .19, CORAL, 1), (.08, .2, 2.3, .19, CORAL, 1), (-.28, -.52, 1.3, .22, CORAL, 0), (.4, -.55, 1.28, .2, '#FFFFFF', 0)]):
        tube([(x * .4, y * .4, .95), (x * .8, y * .8, (z + 1) / 2 + .1), (x, y, z)], .02, G, e, res=3); (tulip if k else bloom)(e, (x, y, z), r, c, (x * .5, -.55 if not k else y * .3, 1))
    hand = np.array((.42, -.52, 1.98 + .22 * out)); q = np.array((.62 - .06 * out, -.74, 1.32 + .3 * out)); top = np.array((.5 - .16 * out, -.78, 2.72 + .26 * out)); capsule(tuple(q), tuple(top), .026, G); tulip(None, tuple(top), .24, '#FF5C7A', tuple(top - q)); tube([tuple(q + (0, 0, .5)), (.32, -.86, 2.18 + .2 * out), (.2, -.86, 2.42 + .22 * out)], .04, G)
    r = empty((-1.75, -1.35, 0), 28); cyl(.2, 1.35, (0, 0, .2), rough(mat('#DFAA70', .85), 18, .4), r, (0, 90, 0), .02); cyl(.07, 1.38, (0, 0, .2), mat('#A9723E', .8), r, (0, 90, 0), .01); t = empty((-.35, -1.62, 0)); lathe([(.1, .0), (.26, .0), (.28, .03), (.28, .2), (.26, .23), (.1, .23)], mat(CORAL, .4, .4), t); tube([(.27, 0, .12), (.5, -.15, .04), (.75, .05, .03), (1.0, -.1, .03)], .025, mat(CORAL, .4, .4), t)
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.5, .4)[act]), brow=brow, mouth=mouth); frame()


# ── Tutors and coaches ──
GLYPH = {'3': [[(0, .9), (.25, 1), (.5, .8), (.2, .55), (.55, .3), (.3, 0), (0, .12)]], '4': [[(.4, 1), (0, .32), (.62, .32)], [(.42, .62), (.42, 0)]], '×': [[(.08, .7), (.5, .24)], [(.5, .7), (.08, .24)]], '=': [[(.05, .6), (.55, .6)], [(.05, .34), (.55, .34)]], '1': [[(.1, .8), (.3, 1)], [(.3, 1), (.3, 0)]], '2': [[(0, .78), (.27, 1), (.52, .74), (.25, .36), (0, 0), (.56, 0)]]}

def teach(p, act):
    o = osc(p); him = Him(-1.2, .45, 14, 1.2); floor(); light(1.1); look, lean, mouth, brow, L = (.6, .3), (.06, .02), .3, .1, L_REST; q = 0
    if act == 0: q = o; look = go(look, (.8, .3), o); L = go(L, L_BELLY, o); mouth = .3 + .25 * abs(math.sin(math.pi * 4 * p))
    if act == 1: look = go(look, (.05, .3), o); mouth = .3 + .5 * o; brow = .1 + .7 * o; L = go(L, (-1.4, -.6, 1.2), o)
    B = empty((1.45, .15, 0), -10); w = rough(mat(WOOD, .6), 12, .3); [capsule((k * .5, .26, 2.95), (k * 1.0, -.08, .06), .06, w, B) for k in (-1, 1)]; capsule((0, .3, 2.9), (0, 1.1, .06), .06, w, B); box((2.35, .14, .1), (0, -.26, .92), w, .03, B)
    b = empty((0, -.17, 1.0), rot=(math.radians(-6), 0, 0), parent=B); box((2.5, .12, 1.72), (0, .02, .86), w, .06, b); box((2.24, .04, 1.46), (0, -.045, .86), rough(mat('#1F5C52', .85), 30, .15), .02, b); chalk = mat('#FFFFFF', .8, emit=.25)
    x = -1.0
    for ch in '3×4=12':
        for s in GLYPH[ch]: tube([(x + u * .46, -.075, .92 + v * .46) for u, v in s], .024, chalk if ch not in '12' else mat('#FFD75E', .8, emit=.25), b, res=4)
        x += .34
    for r in range(3):
        for c in range(4): ball(.055, (-.5 + c * .3, -.07, .62 - r * .17), mat('#FF9FB0', .7, emit=.2), b, (1, .4, 1))
    tip = B_at = None; a = math.radians(-10); at = lambda u, v: (1.45 + u * math.cos(a) + .3 * math.sin(a), .15 + u * math.sin(a) - .36, v); tip = np.array(go(at(-.86, 1.86), at(-.2, 1.72), q)); hand = np.array(go((.1, -.62, 1.55), (.18, -.66, 1.52), q)); d = tip - hand; d /= np.linalg.norm(d); capsule(tuple(hand - d * .3), tuple(tip), .035, w); ball(.06, tuple(tip), mat(CORAL, .4, .4))
    s = empty((-2.15, -1.15, 0), 0); z = 0
    for i, (c, yw, t) in enumerate((('#FF6B4A', 8, .24), ('#8FE0D2', -10, .2), (SUN, 16, .26))): k = empty((0, 0, z), yw, 1, s); box((1.15, .82, t), (0, 0, t / 2), mat(c, .5, .2), .03, k); box((1.1, .8, t - .08), (.05, -.03, t / 2), rough(mat('#FFFDF4', .85), 40, .2), .01, k); box((1.15, .82, .035), (0, 0, t - .018), mat(c, .5, .2), .015, k); z += t
    e = empty((.02, 0, z), parent=s); lathe([(1e-4, .05), (.1, .0), (.22, .06), (.29, .22), (.24, .4), (.12, .46), (1e-4, .4)], mat('#F2452F', .2, .8, .1), e, n=48); tube([(0, 0, .4), (.03, 0, .56)], .02, mat('#7A4A24', .7), e, res=3); ball(.09, (.1, 0, .54), mat(LEAF, .5), e, (1, .5, .25), (0, -25, 0))
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.5, .4)[act]), brow=brow, mouth=mouth); frame()


SCENES = dict(shoot=shoot, mop=mop, party=party, salon=salon, pipe=pipe, venue=venue, florist=florist, teach=teach)

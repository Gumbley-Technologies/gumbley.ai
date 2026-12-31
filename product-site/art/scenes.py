"""Every scene is a function of p, which runs 0 to 1, and of act, which says what happens. plays.py puts the acts in order.

    python3 scenes.py <scale> <samples> <first> <last> <scene>[:act] ...

    Frames land in $OUT/<scene>/ as <act>-<frame>.png, each with its cut-out <act>-<frame>m.png. Finished frames are skipped.

He stands behind what he works on and faces the camera. So anything he reads or writes on is turned to face him: the top of a
page is its far edge, the one nearest the camera, and its lines run from his left to his right and down toward him.
"""
import os, sys, time
import lib
from lib import *
from plays import STEPS

OUT = os.environ.get('OUT', 'frames')


def osc(p, k=1): return .5 - .5 * math.cos(math.pi * k * p)       # 0..1..0, still at both ends
def pop(p, c, w): return math.exp(-((p - c) / w) ** 2)
def shut(p, c=.72): return min(1, 1.25 * pop(p, c, .055))
def breath(p, k=2, a=.028): return a * math.cos(math.pi * k * p)
def hop(p, n=1): return abs(math.sin(math.pi * n * p)) if 0 < p < 1 else 0
def go(a, b, o): return tuple(x + (y - x) * o for x, y in zip(a, b))
def ramp(p, a, b): t = min(1, max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t)      # 0 before a, 1 after b, soft at both


def path(points, t):
    """A point on the way through `points`, slowing down at each one."""
    t = min(max(t, 0), 1) * (len(points) - 1); i = min(int(t), len(points) - 2); return go(points[i], points[i + 1], ramp(t - i, 0, 1))


# Where paddles rest when they have nothing to do. The hood hangs over the -1 side, so that arm goes out rather than up.
L_REST, L_OUT, L_BELLY = (-1.25, -.4, .5), (-1.52, -.55, .92), (-.62, -1.14, .86)
R_REST, R_UP = (1.25, -.45, .55), (1.24, -.42, 1.58)


class Him:
    """Where he stands, and the way from there to the world and back."""
    def __init__(self, x, y, yaw, s): self.loc = (x, y, 0); self.yaw = yaw; self.s = s; self.c, self.k = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))

    def reach(self, w):
        """The arm target that puts the middle of a paddle's tip at the world point w."""
        x, y, z = [(b - a) / self.s for a, b in zip(self.loc, w)]; return tuple(np.array((x * self.c + y * self.k, -x * self.k + y * self.c, z)) / lib.REACH)

    def world(self, h, front=0):
        """The other way round. front: a touch toward the camera, for things that rest against the paddle."""
        x, y, z = np.array(h) * lib.REACH + (0, -front, 0); return Vector((self.loc[0] + self.s * (x * self.c - y * self.k), self.loc[1] + self.s * (x * self.k + y * self.c), self.loc[2] + self.s * z))

    def gaze(self, w): return (max(-1, min(1, (w[0] - self.loc[0]) * .42 / self.s * 1.3)), -.8)
    def __call__(self, up=0, **k): return gum((self.loc[0], self.loc[1], up), self.yaw, self.s, **k)


class Flat:
    """A thing lying on the floor, turned by yaw: from its own coordinates to the world."""
    def __init__(self, x, y, yaw, s): self.x, self.y, self.yaw, self.s = x, y, yaw, s
    def at(self, x, y, z=0): a = math.radians(self.yaw); return (self.x + self.s * (x * math.cos(a) - y * math.sin(a)), self.y + self.s * (x * math.sin(a) + y * math.cos(a)), z * self.s)


def laptop(loc, yaw=0, s=1, code=1, scroll=0):
    """code: how much of the program is on the screen. scroll: 1 moves it all off the top."""
    e = empty(loc, yaw, s); A = mat('#DCE2EE', .28, .1, metal=.55); box((1.9, 1.3, .09), (0, 0, .045), A, .045, e); box((.56, .36, .006), (0, -.4, .092), mat('#C4CCDC', .35), .02, e, seg=2)
    K = mat('#343E5C', .6)
    for r in range(4):
        for c in range(11): box((.118, .1, .03), (-.68 + c * .136, .42 - r * .13, .1), K, .012, e, seg=2)
    sc = empty((0, .62, .09), 0, 1, e, (math.radians(-14), 0, 0)); box((1.9, .07, 1.3), (0, 0, .66), A, .035, sc); box((1.78, .02, 1.16), (0, -.032, .67), mat('#0B1640', .12, .8), .02, sc, seg=2)
    rows = [(.1, .5, '#FFC93C'), (.25, .8, '#5FE3D0'), (.25, .6, '#FFFFFF'), (.4, .5, '#5FE3D0'), (.25, .35, '#FF9C86'), (.1, .3, '#FFFFFF')]
    for i, (a, b, c) in enumerate(rows):
        f = min(1, max(0, code * len(rows) - i)); z = 1.08 - i * .155 + scroll * 1.0
        if f > .06 and z < 1.16: box((b * f, .012, .06), (-.8 + a + b * f / 2, -.045, z), mat(c, .5, emit=1), .004, sc, seg=1)
    return e


def glasses(e, tall, look=0):
    k = mat('#FFC531', .22, .8); cr, sr = math.cos(lib.ROLL), math.sin(lib.ROLL)
    def on(x, y):
        X = x * cr - y * sr; z = lib.EYE - .09 + x * sr + y * cr - .036; q = float(np.interp(z, lib._Z, lib._R)); a = X / q + .13 + .2 * look; q += .075
        return (q * math.sin(a) + .05 * z / 2.1, -q * math.cos(a), z * tall)
    for sd in (-1, 1): tube([on(sd * .285 + .185 * math.cos(math.pi * i / 4), .09 + .185 * math.sin(math.pi * i / 4)) for i in range(8)], .03, k, e, True)
    tube([on(-.105, .12), on(0, .15), on(.105, .12)], .026, k, e)


def book(loc, s=1, tilt=20, open_=26):
    """An open book held up to read: we see its cover, he sees the pages."""
    e = empty(loc, 0, s, rot=(math.radians(tilt), 0, 0)); C = mat('#FF6B4A', .5, .15); P = rough(mat('#FFFDF4', .85), 40, .2)
    box((.1, .07, 1.02), (0, -.02, 0), C, .03, e)
    for sd in (-1, 1):
        w = empty((sd * .03, 0, 0), sd * open_, 1, e); box((.74, .05, 1.02), (sd * .38, 0, 0), C, .022, w); box((.68, .09, .92), (sd * .35, .06, 0), P, .02, w)
    w = empty((-.03, 0, 0), -open_, 1, e); box((.4, .012, .24), (-.38, -.028, .16), mat('#FFF1DC', .7), .02, w); box((.24, .012, .035), (-.38, -.036, .16), mat('#1A2447', .7), .004, w, seg=1)
    return e


def house(loc, s=1, yaw=0):
    e = empty(loc, yaw, s); w = rough(mat('#FFF1DC', .8), 14, .3)
    box((.2, 1.9, 2.2), (-1.35, 0, 1.1), w, .05, e); box((.2, 1.9, 2.2), (1.35, 0, 1.1), w, .05, e); box((2.9, .2, 2.4), (0, .9, 1.2), w, .05, e)
    obj([(-1.45, .8, 2.35), (1.45, .8, 2.35), (0, .8, 3.3), (-1.45, 1.0, 2.35), (1.45, 1.0, 2.35), (0, 1.0, 3.3)], [(0, 1, 2), (3, 5, 4)], w, False, e)
    for sd in (-1, 1):
        g = empty((sd * .8, 0, 2.72), parent=e, rot=(0, math.radians(sd * 34), 0)); box((2.05, 2.3, .1), (0, 0, -.03), mat('#D94F31', .7), .03, g)
        for i in range(5):                                            # overlapping shingles
            for j in range(7): box((.5, .325, .07), (sd * (-.8 + i * .4), -.99 + j * .33, .07), mat(('#FF6B4A', '#FF7A59', '#F9613F')[(i * 3 + j) % 3], .85), .03, g, (0, sd * -6, 0), 3)
    box((.34, .34, .8), (.75, .35, 3.1), rough(mat('#E9C9A2', .8), 14, .4), .04, e); return e


# ── Writing ──
# Fills a page line by line, stops to think, finishes, reads it back, then puts the page on the pile. A clean one lies under it.
W, H, LINES = 1.1, 1.3, 6
def ink(i): y = H / 2 - .2 - i * (H - .3) / LINES; return (-W * .39, y), (-W * .39 + W * (.45 if i == 0 else .76 if i % 3 else .6), y)     # as lib.paper draws them

def pen(k):
    """k: lines written so far, 0 to LINES. Returns how much of the page is filled, and where the point is on it."""
    i = min(int(k), LINES - 1); f = k - i; a, b = ink(i)
    if f < .3: t = ramp(f, 0, .3); q = go(ink(i - 1)[1], a, t) if i else a; return i / LINES, (*q, .02 + .12 * (math.sin(math.pi * t) if i else 1 - t))
    g = (f - .3) / .7; return (i + g) / LINES, (*go(a, b, g), .02)

def write(p, act):
    o = osc(p); him = Him(-.4, .85, 4, 1.3); pad = Flat(.3, -1.5, 187, 1.36); pile = Flat(-2.3, -1.2, 168, 1.36); floor(); light(1.1)
    k = (3 * p, 3, 3 + 3 * p, LINES, 0)[act]; upto, q = pen(k)
    if act == 4 and p < .5: q = pen(LINES)[1]
    tip = pad.at(*q)
    near = min(1, max(0, (tip[1] + 2.3) / 1.4)); hand = np.array(tip) + go((.42, .95, .86), (.78, .22, 1.02), near)
    look = him.gaze(tip); L = him.reach((-.72, -1.0, .36)); lean = [.05, .12]; mouth = brow = 0; page = pad
    if act == 1:                                                       # lifts the pencil and looks for the word
        tip = go(tip, (1.0, -1.35, .95), o); hand = go(hand, (1.35, -.55, 1.75), o); look = go(look, (-.35, .75), o); L = go(L, L_BELLY, o); brow = .8 * o; lean = [.05 - .09 * o, .12 - .08 * o]
    if act == 3:                                                       # reads it back, and likes it
        tip = go(tip, (1.25, -1.3, .5), o); hand = go(hand, (1.5, -.5, 1.35), o); look = go(look, (.35 * math.cos(math.pi * 3 * p), -.9), o); lean[1] += .08 * o; mouth = .5 * ramp(p, .5, 1); brow = .3 * o
    if act == 4:                                                       # moves the page over, with the pencil held out of the way until it's gone
        t = ramp(p, 0, .3) * (1 - ramp(p, .7, 1)); tip = go(tip, (1.05, -1.35, .75), t); hand = go(hand, (1.4, -.5, 1.55), t); t = ramp(p, .12, .72); c = go((pad.x, pad.y), (pile.x, pile.y), t); page = Flat(*c, pad.yaw + (pile.yaw - pad.yaw) * t, 1.36); up = .012 + .3 * math.sin(math.pi * t); paper((*c, up), page.yaw, w=W, h=H, s=1.36, upto=1)
        L = go(L, him.reach((c[0] + .34 - .5 * (1 - t), c[1] + .52, up + .33)), ramp(p, 0, .12) * (1 - ramp(p, .74, 1))); look = go(look, him.gaze(c), hop(p) ** .5); lean[0] -= .12 * math.sin(math.pi * t); mouth = .3 * hop(p); upto = 0
    him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p), lean=lean, blink=shut(p, (.32, .55, .45, .3, .8)[act]), brow=brow, mouth=mouth)
    d = Vector(hand) - Vector(tip); grip = Vector(hand) + Vector((0, -.2, .05)); pencil(tip, Vector(tip) + (grip - Vector(tip)).normalized() * 1.95, r=.09)
    paper((pad.x, pad.y, 0), pad.yaw, w=W, h=H, s=1.36, upto=upto); paper((pile.x, pile.y, 0), pile.yaw, w=W, h=H, s=1.36); envelope((2.2, -.1, 0), 162, s=1.05, color='#FFF3D6', seal=BLUE)
    cam((-.35, -.35, 1.0), 14.6, 28, 0, 70)


# ── Reading ──
def held_glass(c, d, s=1):
    """A magnifying glass with its lens at c and its handle along d. Returns where the paddle holds it."""
    y = -Vector(d).normalized(); z = Vector((0, -.35, 1)); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
    e = empty(tuple(c), 0, s); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); magnifier((0, 0, 0), e); return Vector(c) - y * .98 * s

def read(p, act):
    o = osc(p); him = Him(-.75, .85, 10, 1.3); page = Flat(.35, -1.5, 190, 1.6); floor(); light(1.1); a = 0
    q = (-.2, .42, .17); h = (.55, .62, .5); look = None; L = L_REST; lean = (.05, .1); mouth = brow = 0
    if act == 0:                                                       # follows the lines and finds the one that matters
        a = ramp(p, .8, 1); q = (*path([(-.2, .42), (.17, .42), (-.2, .22), (.12, .22), (0, .09)], p / .78), .17); L = go(L_REST, L_OUT, a); mouth = .9 * a; brow = a
    if act == 1: q = go(q, (.05, -.3, .17), o); h = go(h, (.85, .22, .5), o); lean = (.05, .1 + .1 * o); brow = .3 * o; L = go(L_REST, (-1.1, -.85, .45), o)      # down to the small print
    if act == 2: q = go(q, (-.1, .34, .24), o); h = go(h, (.62, .62, .6), o); L = go(L_REST, L_BELLY, o); lean = (.05 - .1 * o, .1 - .06 * o); brow = .9 * o      # looks up at you: something doesn't add up
    c = page.at(*q); look = go(him.gaze(c), (.1, .35), a if act == 0 else o if act == 2 else 0); paper((page.x, page.y, 0), page.yaw, s=page.s, mark=3)
    hand = held_glass(c, h, 1.0); him(look=look, arms=[(1, him.reach(hand)), (-1, L)], sq=breath(p) - .04 * a, lean=lean, blink=shut(p, (.4, .6, .3)[act]), brow=brow, mouth=mouth)
    paper((2.35, .35, 0), 160, s=1.15, color='#FFF7DE'); cam((.25, -.35, .95), 14.4, 32, 0, 70)


# ── Planning ──
def plan(p, act):
    o = osc(p); him = Him(-.8, .75, 12, 1.3); cal = Flat(-.75, -1.55, 190, 1.2); sack = Flat(1.85, .1, -10, 1.35); floor(); light(1.1)
    day = lambda i: cal.at(-.51 + (i % 4) * .34, .2 - (i // 4) * .3, .14); old, new = 5, 10; pick = old
    hold = him.reach(sack.at(-.74, -.3, .5)); R, L, look = hold, L_REST, (.45, .1); lean = (0, .05); mouth = brow = 0; tom = (-.22, -.08, 1.06); point = None
    if act == 0:                                                       # puts a paddle on a day, and the visit moves there
        t = ramp(p, .1, .42) * (1 - ramp(p, .6, .9)); x, y, z = day(new); L = go(L_REST, him.reach((x - .05, y + .06, z + .36 + .25 * (1 - pop(p, .51, .12)))), t); pick = new if p > .5 else old
        look = go(go(look, him.gaze((x, y)), ramp(p, 0, .3)), (.15, .35), ramp(p, .68, 1)); lean = (-.06 * t, .05 + .12 * t); mouth = .7 * ramp(p, .7, 1); brow = .6 * ramp(p, .7, 1)
        look = go(look, (.45, .1), 0)
    else:
        pick = new; look, mouth, brow = (.15, .35), .7, .6                # where act 0 leaves him
        if act == 1:                                                   # lifts a tomato out of the bag, has a look, puts it back
            u = ramp(p, .3, .85); t = ramp(p, 0, .3); tom = go(tom, (-.6, -.55, 1.5), u); tom = (tom[0], tom[1], tom[2] + .3 * math.sin(math.pi * u)); f = sack.at(*tom)
            a = math.radians(137 + 73 * ramp(u, .35, 1)); w = math.sin(math.pi * t); R = go(him.world(hold), (f[0] + .52 * math.cos(a), f[1] - .12, f[2] + .52 * math.sin(a)), t); R = him.reach((R[0] - .28 * w, R[1] - .2 * w, R[2]))       # over the top of the bag, then under it
            look = go(look, (.6, .25), o); mouth *= 1 - .5 * o
        else: R = go(hold, (1.0, -.78, 1.42), o); R = (R[0] - .12 * math.sin(math.pi * o), R[1] - .2 * math.sin(math.pi * o), R[2]); L = go(L_REST, L_BELLY, o); point = (1, ramp(p, .55, .9)); look = go(look, (.35, .85), o); mouth *= 1 - o; brow += .3 * o   # what else is there?
    calendar((cal.x, cal.y, 0), cal.yaw, cal.s, pick=pick); bag((sack.x, sack.y, 0), sack.yaw, sack.s, tomato=tom); fruit((1.25, -1.45, .2), .22, '#FF9F1C')
    him(look=look, arms=[(1, R), (-1, L)], sq=breath(p, 2), lean=lean, blink=shut(p, (.3, .5, .4)[act]), brow=brow, mouth=mouth, point=point); cam((.3, -.3, 1.05), 14.4, 26, 0, 70)


# ── Your yes ──
# The button is yours, so he shows it to you and never presses it.
def approve(p, act):
    o = osc(p); him = Him(-1.05, .55, 12, 1.55); floor(); light(1.15, 1.2); button((1.82, -1.1, 0), 1.45); R, L = (1.2, -.62, .92), L_REST; look, lean, mouth, brow = (.15, .2), (0, .04), .25, 0; y = 0
    if act == 0: u = ramp(p, .05, .55); R = go(R, (1.16, -.98, 1.16), u); look = go(look, (.62, -.5), hop(ramp(p, 0, .75)) ** .7) if p < .75 else go(look, (.05, .4), ramp(p, .75, 1)); L = go(L, (-1.35, -.55, .75), ramp(p, .5, 1)); mouth = .25 + .4 * ramp(p, .7, 1); brow = .8 * ramp(p, .6, 1)   # it's your call
    if act == 1: y = ramp(p, .3, .85); L = go(L, him.reach((-2.45, -1.0 - .42 * y, .42)), ramp(p, 0, .3)); look = go(look, (-.35, -.8), hop(ramp(p, 0, .95))); lean = (-.04 * o, .04 + .1 * o); brow = .5 * ramp(p, .8, 1)   # slides the letter over to you
    if act == 2: w = math.sin(math.pi * 6 * p) * o; R = go(R, (1.24 + .13 * w, -.5, 1.55 + .05 * w), o); look = go(look, (.05, .35), o); lean = (.06 * w, .04); mouth = .25 + .55 * o; brow = .8 * o   # waves you over
    him(look=look, arms=[(1, R), (-1, L)], sq=breath(p, 2, .03), lean=lean, blink=shut(p, (.45, .3, .5)[act]), brow=brow, mouth=mouth); envelope((-2.2, -1.75 - .42 * y, 0), 8, s=1.3, seal=BLUE); cam((.0, -.35, 1.35), 16.8, 20, 0, 72)


# ── Plugging it in ──
def api(p, act):
    o = osc(p); him = Him(-1.95, .5, 14, 1.25); L_ = Flat(1.85, -.3, -12, 1.35); floor(); light(1.1); out = 0; code = 1
    look, L, lean, mouth, brow, up, free = (.6, -.1), L_REST, (.03, .04), .5, .4, 0, 0
    if act == 0: out = .34 * (1 - ramp(p, .08, .3)); code = max(0, (p - .36) / .56); look = go((.5, -.6), (.6, -.1), ramp(p, .3, .5)); mouth = .5 * ramp(p, .5, 1); brow = .4 * ramp(p, .3, .6)   # pushes the plug in, and the program runs
    if act == 1: look = go(look, (.75, .05), o); L = go(L, L_BELLY, o); lean = (.03 + .1 * o, .04 + .05 * o); brow += .3 * o; mouth *= 1 - o      # follows what it does
    if act == 2: h = hop(p, 2) * o ** .5; up = .32 * h; free = ramp(p, 0, .45); L = go(L, L_OUT, o); look = go(look, (.1, .25), o); mouth = .5 + .4 * o; brow = .4 + .4 * o
    if act == 3: t = ramp(p, .25, .6); out = .34 * t; code = 0 if p > .3 else 1; look = go(look, (.5, -.6), ramp(p, 0, .25)); mouth = .5 * (1 - ramp(p, 0, .4)); brow = .4 * (1 - ramp(p, .4, .9))   # pulls it out, and the screen goes dark
    a = L_.at(-.95 - out, -.12, .075); b = L_.at(-1.2 - out, -.12, .075); R = go(him.reach((b[0] - .16, b[1] - .02, .42)), R_UP, free); R = (R[0], R[1] - .2 * math.sin(math.pi * free), R[2])
    him(up, look=look, arms=[(1, R), (-1, L)], sq=breath(p, 2) - .2 * up, kick=up * 1.8, lean=lean, blink=shut(p, (.44, .5, .3, .75)[act]), brow=brow, mouth=mouth); laptop((L_.x, L_.y, 0), L_.yaw, L_.s, code)
    k = mat('#FFC93C', .35, .5); capsule(L_.at(-1.0 - out, -.12, .075), b, .1, mat('#1A2447', .3, .6)); capsule(L_.at(-.9 - out, -.12, .075), a, .045, mat('#C9D1CD', .25, metal=.9))
    t = L_.at(-1.36 - out, -.14, .07); tube([b, t, (t[0] - .2 + .25 * out, t[1] - .5, .07), (.35 - .2 * out, -1.7, .07), (1.4, -2.25, .07), (2.55, -2.15, .07), (3.15, -1.85, .2)], .065, k)      # its other end is wired to the blocks: your app
    on = 0 if code == 0 else .3 * min(1, code * 3)
    for x, y, z, c, r in ((3.42, -1.85, 0, '#FF6B4A', 8), (4.05, -1.65, 0, '#22D3C5', 24), (3.72, -1.76, .52, '#FFC93C', 40)): box((.52, .52, .52), (x, y, z + .26), mat(c, .4, .5, emit=on), .08, rot=(0, 0, r))
    cam((.6, -.45, 1.05), 18.4, 23, 0, 70)


# ── Typing ──
def plus(p, act):
    o = osc(p); him = Him(-1.2, .3, 24, 1.2); L_ = Flat(1.32, -.15, -36, 1.12); notes = Flat(-2.0, -1.75, 200, 1.0); floor(); light(1.1); code, scroll, up, free = 1, 0, 0, 0; look, L, lean, mouth, brow = (.65, -.35), L_REST, (.05, .05), 0, 0; key = p if act in (0, 2) else 0
    if act == 0: code = .66 * p                                                     # types
    if act == 1: code = .66; look = go(look, (-.75, -.8), o); L = go(L, him.reach((-2.2, -1.05, .4)), o); lean = (.05 - .1 * o, .05 + .08 * o); brow = .4 * o      # checks the notes
    if act == 2: code = .66 + .34 * p; mouth = .4 * ramp(p, .7, 1)
    if act == 3: h = hop(p, 2) * o ** .5; up = .3 * h; free = ramp(p, 0, .45); look = go(look, (.1, .25), o); L = go(L, L_OUT, o); mouth = .4 + .5 * o; brow = .8 * o   # it worked
    if act == 4: scroll = ramp(p, .05, .85); mouth = .4 * (1 - ramp(p, 0, .6)); code = 1 if p < 1 else 0
    n = {0: 9, 2: 5}.get(act, 1); tap = abs(math.sin(math.pi * n * key)); spot = L_.at(-.42 + .16 * math.sin(math.pi * 2 * key) * (1 if key else 0), .2 - .12 * math.sin(math.pi * 4 * key), .13)
    R = go(him.reach((spot[0], spot[1], spot[2] + .29 + .16 * tap)), R_UP, free); R = (R[0], R[1] - .25 * math.sin(math.pi * free), R[2])
    him(up, look=look, arms=[(1, R), (-1, L)], sq=breath(p, 2) - .2 * up, kick=up * 1.8, lean=lean, blink=shut(p, (.5, .3, .4, .5, .5)[act]), brow=brow, mouth=mouth); laptop((L_.x, L_.y, 0), L_.yaw, L_.s, code, scroll); paper((notes.x, notes.y, 0), notes.yaw, s=notes.s); cam((-.12, -.25, 1.05), 15.2, 22, 0, 75)


# ── Three models: a quick one, a careful one with a book, and one that stays at home ──
def models(p, act):
    o = osc(p); h = hop(p, 3 if act == 0 else 2) * (1 if act == 0 else o); floor(); light(1.2, 1.4); w = math.sin(math.pi * 6 * p) * o
    gum((-3.75, -.35, .32 * h), 12, .92, look=(.3 + .35 * o * act, .1), arms=[(1, (1.24, -.45, .95 + .5 * h)), (-1, go(L_REST, L_OUT, .4 + .6 * h))], sq=.05 - .1 * h, mouth=.4 + .4 * h, kick=h, brow=.6, blink=shut(p, .5), eye=1.05)
    x = .5 * math.cos(math.pi * 4 * p); up = o * act; look = go((x, -.62), (0, .3), up)                                                          # reads line after line, then looks up
    g = gum((0, .1, 0), 0, 1.08, tall=1.42, look=look, arms=[(1, (.68, -1.13, .98)), (-1, (-.68, -1.13, .98))], sq=breath(p, 2, .02), lean=(-.05, .06), blink=shut(p, .72), brow=.7 * up, mouth=.5 * up); glasses(g, 1.42, look[0]); book((0, -1.62, 1.12), 1.0)
    house((4.1, .25, 0), 1.3, -5); q = o if act == 0 else 0
    gum((4.1 - .12 * q, -.35 * q, 0), -8, .92, look=(-.7 * q - .35 * o * act, .1), arms=[(-1, go(L_REST, (-1.3, -.8, .62), q)), (1, go((1.15, -.55, .5), (1.12 + .08 * w, -.95, 1.35), o * act))], lean=(-.1 * q + .05 * w * act, .03), sq=breath(p), blink=shut(p, .3), mouth=.5 * o, brow=.4 * o * act); cam((.2, -.2, 1.9), 27.5, 14, 0, 72)


# ── Hello ──
def one(p, act):
    o = osc(p); floor(); light(1.1); him = Him(0, 0, 10, 1.2); wave = (1.28, -.4, 1.42)
    if act == 0: w = math.sin(math.pi * 5 * p) * osc(p, 1) ** .3 if p < 1 else 0; w = w * (1 - ramp(p, .8, 1)); him(look=(.1, .2), arms=[(1, (1.28 + .16 * w, -.4, 1.42 + .05 * w)), (-1, L_REST)], sq=breath(p, 2, .03), lean=(.05 * w, 0), blink=shut(p, .7), mouth=.7 * o, brow=.5 * o)
    elif act == 1: him(look=(.1 + .45 * o, .2 - .25 * o), arms=[(1, go(wave, (1.25, -.6, .7), o)), (-1, go(L_REST, (-1.2, -.85, .7), o))], sq=breath(p, 2, .03), lean=(.2 * o, .16 * o), blink=shut(p, .55), brow=.9 * o, mouth=.35 * o)      # leans over for a closer look at you
    else: j = hop(p, 2) * o ** .5; him(.5 * j, look=(.1, .2 + .2 * o), arms=[(1, go(wave, R_UP, o)), (-1, go(L_REST, L_OUT, o))], sq=.03 - .1 * j + .02 * o, kick=j, mouth=.95 * o, brow=.8 * o)      # jumps for joy
    cam((0, -.1, 1.35), 12.4, 13, 0, 75)


# ── A team around shared pages ──
def team(p, act):
    o = osc(p); floor(); light(1.15, 1.2)
    for i, (x, y, yw, s, l) in enumerate([(-4.25, -.35, 22, 1.0, .35), (-1.65, 1.35, 8, 1.1, .15), (1.85, 1.45, -6, 1.0, -.1), (4.5, -.4, -18, 1.05, -.35)]):
        h = 0; R, L, look, mouth, brow = R_REST, L_REST, (l, -.5), 0, 0; w = math.sin(math.pi * 6 * p + i * .0) * o; turn = (.3, .2, -.2, -.3)[i]
        if act == 0: t = pop(p, (.15, .4, .65, .9)[i], .13) * hop(p) ** .3 if p < 1 else 0; look = (l + turn * o, -.5 + .75 * t); R = go(R, (1.24, -.5, 1.3), t * (i in (1, 3))); L = go(L, L_OUT, t * (i in (0, 2))); mouth = .85 * t; brow = t      # one after another has something to say
        elif act == 1: look = (l * (1 - o), -.5 + .8 * o); R = go(R, (1.24 + .1 * w, -.45, 1.5), o); mouth = .8 * o; brow = .5 * o                                                                        # everyone waves
        else: h = pop(p, .22 + .18 * i, .08) * hop(p) ** .3 if p < 1 else 0; look = (l + turn * o, -.5 + .8 * h); R = go(R, (1.24, -.5, 1.35), h); L = go(L, L_OUT, h); mouth = .9 * h; brow = h                      # and they agree
        gum((x, y, .3 * h), yw, s, look=look, arms=[(1, R), (-1, L)], sq=breath(p, 2, .03) - .05 * h, kick=h, lean=(.04 * w * (act == 1), .06), mouth=mouth, brow=brow, blink=shut(p, (.5, .4, .65, .55)[i]))
    paper((-.45, -.75, 0), 172, s=1.45, mark=2); paper((1.15, -.8, 0), 194, s=1.2, color='#FFF7DE'); cam((.12, .1, 1.05), 26.2, 22, 0, 72)


# ── Over the edge of the footer ──
# The bottom of the picture is the edge, so there is no floor and no shadow.
EDGE = {1: (1.06, -.78, 1.02), -1: (-1.3, -.82, .98)}
def peek(p, act):
    light(1.15); him = Him(0, 0, 4, 2.0); o = osc(p); s = math.sin(math.pi * 2 * p) * hop(p) ** .5; w = math.sin(math.pi * 6 * p) * o; z = -.1 + .12 * o; arms = [(k, EDGE[k]) for k in EDGE]
    if act == 0: him(z, look=(.75 * s, .1 + .15 * o), arms=arms, sq=breath(p, 2, .02), lean=(.07 * s, .05), blink=shut(p, .5), brow=.6 * o, mouth=.35 * o)
    elif act == 1: him(z, look=(.1 * o, .1 + .15 * o), arms=[(1, go(EDGE[1], (1.26 + .14 * w, -.45, 1.6 + .04 * w), o)), (-1, EDGE[-1])], sq=breath(p, 2, .02), lean=(.05 * w, .05), blink=shut(p, .3), brow=.8 * o, mouth=.8 * o)      # waves
    else:                                                              # ducks, then pops up
        d = math.sin(math.pi * min(1, p / .5)) ** 2 if p < .5 else 0; h = hop(max(0, p - .5) * 2)
        him(-.1 - 1.15 * d + .35 * h + .12 * o, look=(0, .1 + .3 * h), arms=[(1, go(EDGE[1], (1.24, -.42, 1.58), h)), (-1, go(EDGE[-1], (-1.52, -.6, 1.12), h))], sq=breath(p, 2, .02) + .06 * d - .06 * h, lean=(0, .05), blink=shut(p, .25), brow=.8 * o, mouth=.9 * o)
    cam((0, 0, 3.6), 17.6, 4, 0, 78)


SCENES = dict(write=write, read=read, plan=plan, approve=approve, api=api, plus=plus, models=models, one=one, team=team, peek=peek)
SIZE = dict(write=(960, 800), read=(880, 800), plan=(880, 800), approve=(920, 800), api=(1040, 800), models=(1440, 700), one=(780, 650), plus=(800, 645), team=(1300, 580), peek=(1100, 640))

if __name__ == '__main__':
    import trades
    SCENES |= trades.SCENES; SIZE |= dict.fromkeys(trades.SCENES, (960, 800))
    scale, spp, a, b = float(sys.argv[1]), *map(int, sys.argv[2:5])
    for k in sys.argv[5:]:
        k, act = (k.split(':') + [None])[:2]; os.makedirs(f'{OUT}/{k}', exist_ok=True)
        for act in range(len(STEPS[k])) if act is None else [int(act)]:
            for i in range(a, min(b, STEPS[k][act]) + 1):
                out = f'{OUT}/{k}/{act}-{i:02d}'
                if os.path.exists(out + 'm.png'): continue
                w, h = SIZE[k]; s = reset(int(w * scale), int(h * scale), spp); t = time.time(); c = s.cycles
                c.max_bounces = 3; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_light_tree = False; c.denoising_quality = 'BALANCED'; c.denoising_prefilter = 'FAST'
                SCENES[k](i / STEPS[k][act], act); glass(out + '.json'); render(out + '.png'); outline(out + 'm.png'); print('T', k, act, i, round(time.time() - t, 1), flush=True)

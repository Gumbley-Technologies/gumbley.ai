"""Gumbley, the sugared gumdrop: a soft jelly body, a coat of real sugar crystals and a face that can act."""
import numpy as np
import base
from base import *

RNG = np.random.default_rng
_P = np.array(PROF[::-1])                       # bottom to top: radius, height
_seg = np.r_[0, np.cumsum(np.hypot(*np.diff(_P, axis=0).T))]
_LEN = _seg[-1]


def mesh(v, f, m, smooth=True, parent=None):
    me = D.meshes.new('x')
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32); k = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    o = D.objects.new('x', me); bpy.context.collection.objects.link(o)
    me.materials.append(m)
    if smooth: me.shade_smooth()
    if parent: o.parent = parent
    return o


def grid(nu, nv, wrap=True):
    i, j = np.meshgrid(np.arange(nu if wrap else nu - 1), np.arange(nv - 1)); i = i.ravel(); j = j.ravel(); n = (i + 1) % nu
    return np.stack([j * nu + i, j * nu + n, (j + 1) * nu + n, (j + 1) * nu + i], 1)


def jelly(color):
    k = ('jelly', color)
    if k in base.M: return base.M[k]
    m = D.materials.new('jelly'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; I = p.inputs
    I['Base Color'].default_value = lin(color); I['Roughness'].default_value = .3; I['Coat Weight'].default_value = .5; I['Coat Roughness'].default_value = .12
    I['Subsurface Weight'].default_value = 1; I['Subsurface Radius'].default_value = (.22, 1, .3); I['Subsurface Scale'].default_value = .32
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 26; n.inputs['Detail'].default_value = 3
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .16; b.inputs['Distance'].default_value = .02
    c = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'], n.inputs['Vector'])
    nt.links.new(n.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], I['Normal'])
    base.M[k] = m; return m


def sugar():
    if 'sugar' in base.M: return base.M['sugar']
    m = D.materials.new('sugar'); m.use_nodes = True; I = m.node_tree.nodes['Principled BSDF'].inputs
    I['Base Color'].default_value = lin('#D9FFE4'); I['Roughness'].default_value = .12; I['IOR'].default_value = 1.5; I['Transmission Weight'].default_value = .3
    I['Emission Color'].default_value = lin('#6FE89A'); I['Emission Strength'].default_value = .1
    I['Specular IOR Level'].default_value = .8
    base.M['sugar'] = m; return m


_CUBE = np.array([(a, b, c) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], float) / 2
_CF = np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])


def crystals(pos, nor, size, rng, parent):
    """One mesh of little cubes, each half sunk into the surface."""
    n = len(pos)
    q = rng.normal(size=(n, 4)); q /= np.linalg.norm(q, axis=1)[:, None]; w, x, y, z = q.T
    R = np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], 1).reshape(n, 3, 3)
    dims = size[:, None] * rng.uniform(.75, 1.3, (n, 3))
    v = np.einsum('nij,nkj->nki', R, _CUBE[None] * dims[:, None]) + (pos + nor * (size * .22)[:, None])[:, None]
    f = (_CF[None] + np.arange(n)[:, None, None] * 8).reshape(-1, 4)
    return mesh(v.reshape(-1, 3), f, sugar(), False, parent)


def sweep(P, R, m, parent, nu=28, sug=None, rng=None):
    """Tube through smooth points with a radius each. Returns nothing; adds sugar when asked."""
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    up = np.array([.13, .2, 1.]); A = np.cross(T, up); A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(T, A)
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    ring = np.cos(a)[None, :, None] * A[:, None] + np.sin(a)[None, :, None] * B[:, None]
    v = P[:, None] + ring * R[:, None, None]
    mesh(v.reshape(-1, 3), grid(nu, len(P)), m, True, parent)
    if sug:
        n = sug; j = rng.uniform(2, len(P) - 1.01, n); i = j.astype(int); fr = (j - i)[:, None]; th = rng.uniform(0, 2 * np.pi, n)
        pc = P[i] * (1 - fr) + P[i + 1] * fr; r = (R[i] * (1 - fr[:, 0]) + R[i + 1] * fr[:, 0])[:, None]
        no = np.cos(th)[:, None] * A[i] + np.sin(th)[:, None] * B[i]; keep = r[:, 0] > .05
        crystals((pc + no * r)[keep], no[keep], rng.uniform(.009, .021, n)[keep], rng, parent)


def curve(a, b, c, n=26):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = map(np.asarray, (a, b, c)); return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c


def gum(loc=(0, 0, 0), yaw=0, s=1, tall=1, look=(0, 0), color='#22CF68', smile=1, arms=None, parent=None, eye=1, tilt=0,
        sq=0, lean=(0, 0), blink=0, mouth=0, brow=0, feet=True, seed=1, detail=1):
    """look: gaze (sideways, up), -1..1.  sq: squash (+) or stretch (-).  lean: (sideways, forward).
    blink: 0 open, 1 shut.  mouth: 0 smile, 1 wide open.  brow: -1 worried, 1 lifted.  arms: [(side, hand point)]."""
    rng = RNG(seed)
    e = empty(loc, yaw, s, parent); e.rotation_euler = (math.radians(-tilt), 0, math.radians(yaw))
    g = jelly(color); H = 2.08 * tall

    def warp(p):
        p = np.array(p, float); z = p[..., 2] / H; w = 1 + sq * .55 * (1.15 - .5 * z); p = p.copy()
        p[..., 0] = p[..., 0] * w + lean[0] * z ** 1.6; p[..., 1] = p[..., 1] * w - lean[1] * z ** 1.6; p[..., 2] *= 1 - sq
        return p

    def surf(th, d):                             # d = distance along the profile from the bottom
        r = np.interp(d, _seg, _P[:, 0]); z = np.interp(d, _seg, _P[:, 1])
        face = np.exp(-(((z - .95) / .42) ** 2)) * np.exp(-((np.abs((th + np.pi) % (2 * np.pi) - np.pi) / .75) ** 2))
        r = r * (1 + .012 * np.sin(3 * th + z * 2)) + .035 * face    # a hand-made wobble and a fuller face
        return warp(np.stack([r * np.sin(th), -r * np.cos(th), z * tall], -1))

    def at(th, z):
        d = np.interp(z, _P[:, 1], _seg); h = 1e-3
        p = surf(np.asarray(th), np.asarray(d)); a = surf(np.asarray(th + h), np.asarray(d)) - p; b = surf(np.asarray(th), np.asarray(d + h)) - p
        n = np.cross(a, b); return p, n / np.linalg.norm(n, axis=-1, keepdims=True)

    nu, nv = 144, 90
    d = np.linspace(0, _LEN, nv); th = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    TH, DD = np.meshgrid(th, d); v = surf(TH, DD).reshape(-1, 3)
    f = grid(nu, nv); mesh(np.vstack([v, [warp([0, 0, 0])]]), f, g, True, e)
    tri = np.array([(i, nv * 0 + (i + 1) % nu, nu * nv) for i in range(nu)])[:, ::-1]; mesh(np.vstack([v, [warp([0, 0, 0.0])]]), tri, g, False, e)

    # face
    dark = mat('#0A1710', .08, 1); white = mat('#FFFFFF', .2, .6, emit=.25); iris = mat('#17A052', .2, 1, emit=.25)
    ez = 1.13 + .05 * look[1]; turn = look[0] * .16
    eyes = []
    for side in (-1, 1):
        t0 = side * .345 + turn; p, n = at(t0, ez); eyes.append(t0)
        q = Vector(n).to_track_quat('Y', 'Z'); E = empty(tuple(p - n * .035), parent=e); E.rotation_mode = 'QUATERNION'; E.rotation_quaternion = q
        R = .205 * eye; op = max(.06, 1 - blink)
        # white of the eye, iris, pupil and two catch lights: thin domes that follow the gaze
        lx, lz = -look[0] * .055 * eye, look[1] * .06 * eye
        if op > .3:
            ball(R, (0, 0, 0), dark, E, (.8, .42, 1.08 * op))
            ball(R * .66, (lx * .5, .034 * eye, (lz * .5 - .052 * eye) * op), iris, E, (.92, .42, .92 * op))
            ball(R * .5, (lx * .7, .056 * eye, (lz * .6 - .012 * eye) * op), dark, E, (.95, .4, 1.0 * op))
            ball(R * .24, (lx * .7 + .05 * eye, .082 * eye, (lz * .6 + .075 * eye) * op), white, E, (1, .4, op)); ball(R * .11, (lx * .7 - .055 * eye, .084 * eye, (lz * .6 - .06 * eye) * op), white, E, (1, .4, op))
        # lids: a jelly rim above, or a closed happy arc
        lid = 1.03 * op
        arc = [(R * .98 * math.cos(a), .02 + .05 * math.sin(a), R * 1.12 * lid * math.sin(a) if op > .3 else R * .42 * math.sin(a) - .03) for a in np.linspace(math.pi * .04, math.pi * .96, 9)]
        if op <= .3: tube(arc, .026 * eye, dark, E)
        # brow
        bz = R * 1.12 + .13 + .06 * brow; sl = -.05 * min(brow, 0) * side
        tube([(-.095, .0, bz - .012 + sl), (0, .02, bz + .024), (.095, .0, bz - .012 - sl)], .019, mat('#0B6B35', .5), E)
    mz = ez - .33; wd = .17 * smile
    if mouth > .08:
        p, n = at(turn, mz - .015); q = Vector(n).to_track_quat('Y', 'Z'); E = empty(tuple(p), parent=e); E.rotation_mode = 'QUATERNION'; E.rotation_quaternion = q
        h = .045 + .085 * mouth; wd *= 1.12
        ball(1, (0, -.012, 0), mat('#5A1420', .5), E, (wd * .86, .035, h)); ball(1, (0, .004, -h * .5), mat('#FF7D7D', .4, .4), E, (wd * .52, .03, h * .42))
        ring = [(wd * .88 * math.cos(a), 0, h * 1.03 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)]; tube(ring, .017, g, E, True)
    else:
        pts = []
        for i in np.linspace(-1, 1, 9):
            p, n = at(turn + i * wd * 1.02, mz + i * i * .075); pts.append(tuple(p + n * .004))
        tube(pts, .024, dark, e); [ball(.03, pts[k], dark, e) for k in (0, -1)]

    # sugar, thinned around the face so the expression stays clean
    n = int(20000 * detail * tall); dd = rng.uniform(.03, _LEN, n * 2); keep = rng.uniform(0, 1.1, n * 2) < np.interp(dd, _seg, _P[:, 0]); dd = dd[keep][:n]; t = rng.uniform(-np.pi, np.pi, len(dd))
    z = np.interp(dd, _seg, _P[:, 1]); clear = np.ones(len(dd), bool)
    for t0 in eyes: clear &= ((t - t0) / .29) ** 2 + ((z - ez - .04) / .36) ** 2 > 1
    clear &= ((t - turn) / .34) ** 2 + ((z - mz) / .17) ** 2 > 1
    soft = ((t - turn) / .85) ** 2 + ((z - ez + .12) / .55) ** 2; clear &= rng.uniform(0, 1, len(dd)) < np.clip(soft ** 1.3, .1, 1)
    t, dd = t[clear], dd[clear]; p = surf(t, dd); h = 2e-3; nn = np.cross(surf(t + h, dd) - p, surf(t, dd + h) - p); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9
    crystals(p, nn, rng.uniform(.008, .0175, len(t)) * rng.choice([1, 1, 1, 1, 1.6], len(t)), rng, e)

    # arms with mitten hands
    for side, hand in (arms or []):
        p, nrm = at(side * 1.12, .74); a = p - nrm * .1; hand = np.array(hand, float); mid = (a + hand) / 2 + np.array([side * .16, 0, -.13])
        C = curve(a, mid, hand, 30); u = np.linspace(0, 1, 30); dirn = C[-1] - C[-2]; dirn /= np.linalg.norm(dirn)
        k = np.linspace(0, 1, 12)[1:]; C = np.vstack([C, C[-1] + dirn * k[:, None] * .2])
        R = np.r_[.135 - .035 * u + .045 * np.clip((u - .8) / .2, 0, 1) ** 1.5, .145 * np.sqrt(np.clip(1 - k ** 2, 0, 1)) + 1e-4]
        sweep(C, R, g, e, sug=int(1700 * detail), rng=rng)
        thumb = np.cross(dirn, [side, .3, 0]); thumb /= np.linalg.norm(thumb) + 1e-9; thumb *= np.sign(thumb[2]) or 1
        b0 = hand + dirn * .02; Q = curve(b0, b0 + thumb * .13, b0 + thumb * .19 + dirn * .06, 14); u2 = np.linspace(0, 1, 14)
        sweep(Q, .062 * np.sqrt(np.clip(1 - np.clip((u2 - .5) / .5, 0, 1) ** 2, 1e-5, 1)), g, e, nu=18, sug=int(260 * detail), rng=rng)
    if feet:
        for side in (-1, 1):
            c = np.array([side * .42, -.86, .11]); ball(.2, tuple(c), g, e, (1.12, 1.2, .62)); th = rng.uniform(0, 2 * np.pi, 600); ph = np.arccos(rng.uniform(-.2, 1, 600)); no = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], 1)
            crystals(c + no * .2 * np.array([1.12, 1.2, .62]), no, rng.uniform(.009, .021, 600), rng, e)
    e['H'] = H
    return e


def light(k=1, span=1):
    area((-6 * span, -5 * span, 10 * span), (0, 0, 0), 4 * span, 760 * k * span * span, (1, .97, .92))
    area((8 * span, -4 * span, 5 * span), (0, 0, 1), 6 * span, 170 * k * span * span, (.9, .96, 1))
    area((3 * span, 8 * span, 5 * span), (0, 0, 1), 4 * span, 620 * k * span * span, (1, 1, .94))   # from behind, so the jelly glows


def rough(m, scale=60, strength=.25):
    """Give a flat material a real surface: paper fibre, cardboard, felt."""
    nt = m.node_tree
    if 'fibre' in nt.nodes: return m
    n = nt.nodes.new('ShaderNodeTexNoise'); n.name = 'fibre'; n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
    c = nt.nodes.new('ShaderNodeTexCoord'); b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = .02
    nt.links.new(c.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
    return m


def bag(loc, yaw=0, s=1, parent=None):
    """A paper grocery bag with a zigzag top, creases and real groceries."""
    e = empty(loc, yaw, s, parent); k = rough(mat('#DFAA70', .85), 18, .5); d = rough(mat('#C48E55', .9), 18, .5)
    for x, y, w, l in ((0, -.3, .9, 0), (0, .3, .9, 0), (-.45, 0, .6, 90), (.45, 0, .6, 90)):
        n = 9; v = [(-w / 2, 0, 0), (w / 2, 0, 0)] + [(w / 2 - w * i / (2 * n), 0, 1.05 + (.045 if i % 2 else 0)) for i in range(2 * n + 1)]
        o = obj(v, [tuple(range(len(v)))], k, False, e); o.location = (x, y, 0); o.rotation_euler = (0, 0, math.radians(l)); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .02
    box((.82, .5, .02), (0, 0, .8), d, .005, e, seg=1); box((.3, .012, .3), (0, -.317, .5), mat('#17A854', .6), .06, e)
    for x, y, z, r, c in ((-.22, -.08, 1.06, .2, '#F2452F'), (.2, -.12, 1.05, .17, '#FF9F1C')):
        ball(r, (x, y, z), mat(c, .18, .8, .15), e, (1, 1, .9)); [tube([(x, y, z + r * .86), (x + .09 * math.cos(a), y + .09 * math.sin(a), z + r * .98)], .016, mat('#3F8F3A', .6), e, res=3) for a in (0, 1.3, 2.6, 3.9, 5.2)]
    L = mat('#6CBF4B', .45, .2, .2)
    for i in range(7):
        a = i * .9; tube([(-.12, .14, .9), (-.14 + .05 * math.cos(a), .15, 1.35), (-.16 + .2 * math.cos(a), .16 + .12 * math.sin(a), 1.68 + .05 * (i % 3))], .034, L, e, res=5)
    o = mat('#FF8A2B', .5, .2); [lathe([(1e-4, 0), (.07, .02), (.1, .16), (.085, .5), (.05, .85), (1e-4, .95)], o, e, (.18 + .13 * i, .15, .85), (0, 8 + 9 * i, 0), 24) for i in (0, 1)]
    return e


def parcel(loc, yaw=0, s=1, parent=None, c='#D9A066', tape='#F4D9B0'):
    e = empty(loc, yaw, s, parent); box((1, .8, .7), (0, 0, .35), rough(mat(c, .8), 22, .45), .03, e); box((.2, .812, .712), (0, 0, .35), mat(tape, .3, .4), .03, e)
    box((.34, .01, .22), (-.28, -.405, .4), rough(mat('#FFFDF6', .8), 40, .2), .004, e, seg=1); [box((w, .006, .022), (-.4 + w / 2, -.412, .45 - i * .05), mat('#4A5750', .8), .002, e, seg=1) for i, w in enumerate((.2, .24, .14))]
    return e


def paper(loc, yaw=0, parent=None, w=1, h=1.35, color='#FFFFFF', lines=6, mark=None, rot=None, s=1, title=True, upto=1.0):
    """upto: how much of the text has been written, 0 to 1."""
    e = empty(loc, yaw, s, parent, rot and [math.radians(a) for a in rot]); P = rough(mat(color, .8), 45, .18)
    nu, nv = 14, 18; X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, nu), np.linspace(-h / 2, h / 2, nv)); lift = lambda x, y: .10 * np.clip((x / w + y / h - .55) / .45, 0, 1) ** 2 + .05 * np.clip((-x / w - y / h - .6) / .4, 0, 1) ** 2
    o = mesh(np.stack([X, Y, .012 + lift(X, Y)], -1).reshape(-1, 3), grid(nu, nv, False)[np.tile(np.arange(nu - 1), nv - 1) < nu - 1], P, True, e); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = .014
    for i in range(lines):
        y = h / 2 - .2 - i * (h - .3) / lines; hl = mark == i; head = i == 0 and title; L = w * (.45 if head else (.76 if i % 3 else .6)); L *= min(1, max(0, upto * lines - i))
        if L < .03: continue
        z = float(lift(0, y)) + .02
        if hl: box((w * .84, .13, .004), (0, y, z), mat('#FFD75E', .6), .001, e, seg=1)
        box((L, .075 if head else .042, .006), (-w * .39 + L / 2, y, z + .004), mat('#25302A' if head or hl else '#AEBBB4', .7), .002, e, seg=1)
    return e


def button(loc, s=1, parent=None, yaw=0, press=0):
    e = empty(loc, yaw, s, parent); cyl(1, .34, (0, 0, .17), mat('#FFFFFF', .5, .15), e, b=.12); cyl(.8, .06, (0, 0, .335), mat('#D5E2DA', .5), e, b=.02)
    cyl(.76, .42, (0, 0, .42 - press), mat('#17B45A', .5, .15, .25), e, b=.15); check((0, 0, .64 - press), 1, mat('#FFFFFF', .5), e); return e

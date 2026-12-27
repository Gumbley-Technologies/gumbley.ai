"""Gumshoe, the Gumbley AI mascot: a smooth jelly body that fades from blue to lime, a floppy hood, paddle arms and a face that can act."""
import numpy as np
import base
from base import *

# Body outline, bottom to top. One table serves the skin, the face and the hood, so they always agree.
ZC, HH, RR = 1.1, 1.08, 1.04                       # middle height, half height, radius
_u = -np.cos(np.linspace(0, np.pi, 160))
_R = RR * np.sqrt(np.clip(1 - _u ** 2, 0, 1)) ** .84 * (1 - .15 * _u - .06 * _u ** 2); _Z = ZC + HH * _u
_ang = np.arctan2(_R, _Z - .95); _rho = np.hypot(_R, _Z - .95)     # the same outline seen from a point inside, for the hood
ROLL = math.radians(15)                             # how far his face tips to one side
EYE = 1.52                                          # eye height


REACH = np.array([1.1, 1.08, 1])                      # arm targets are written for a slimmer body


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def skin(kind, H=2.18):
    """kind: body, hood or limb. The colour follows height, and pales at grazing angles the way jelly does."""
    k = ('skin', kind, H)
    if k in base.M: return base.M[k]
    m = D.materials.new('skin'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; p = N['Principled BSDF']; I = p.inputs
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'fade'; ramp = N.new('ShaderNodeValToRGB'); L.new(at.outputs['Fac'], ramp.inputs[0])
    stops = {'body': ((0, '#C4F98C'), (.1, '#74EDAA'), (.23, '#12DCC8'), (.41, '#00A2E2'), (.6, '#006ADC'), (.78, '#0A35BE'), (1, '#2234BE')),
             'hood': ((0, '#10C0E0'), (.3, '#0784DC'), (.65, '#0849CC'), (1, '#0C40C8')),
             'limb': ((0, '#04A2BA'), (.5, '#0492C6'), (1, '#0474CE')),
             'foot': ((0, '#0CBE9C'), (1, '#0494B4'))}[kind]
    el = ramp.color_ramp.elements
    while len(el) < len(stops): el.new(.5)
    for e, (x, c) in zip(el, stops): e.position = x; e.color = lin(c)
    ramp.color_ramp.interpolation = 'B_SPLINE' if kind != 'body' else 'EASE'
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .22; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin('#5FC4F5')
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .55; L.new(lw.outputs['Facing'], mu.inputs[0]); L.new(mu.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[6])
    L.new(mx.outputs[2], I['Base Color']); L.new(mx.outputs[2], I['Emission Color']); I['Emission Strength'].default_value = .16
    I['Roughness'].default_value = .24; I['Coat Weight'].default_value = .25; I['Coat Roughness'].default_value = .12; I['Specular IOR Level'].default_value = .4
    I['Subsurface Weight'].default_value = .35; I['Subsurface Radius'].default_value = (.3, .8, 1); I['Subsurface Scale'].default_value = .22
    base.M[k] = m; return m


def mesh(v, f, m, smooth=True, parent=None, fade=None):
    me = D.meshes.new('x')
    v = np.asarray(v, np.float32); f = np.asarray(f, np.int32); k = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32))
    me.update(calc_edges=True)
    if fade is not None: me.attributes.new('fade', 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(fade, np.float32).ravel())
    o = D.objects.new('x', me); bpy.context.collection.objects.link(o)
    me.materials.append(m)
    if smooth: me.shade_smooth()
    if parent: o.parent = parent
    return o


def grid(nu, nv, wrap=True):
    i, j = np.meshgrid(np.arange(nu if wrap else nu - 1), np.arange(nv - 1)); i = i.ravel(); j = j.ravel(); n = (i + 1) % nu
    return np.stack([j * nu + i, j * nu + n, (j + 1) * nu + n, (j + 1) * nu + i], 1)


def sweep(P, R, m, parent, nu=36, flat=1, fade=None):
    """Tube through smooth points with a radius each. flat < 1 presses it into a paddle."""
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    A = np.cross(T, np.array([.1, 1., .12])); A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(T, A)
    a = np.linspace(0, 2 * np.pi, nu, endpoint=False)
    ring = np.cos(a)[None, :, None] * A[:, None] + np.sin(a)[None, :, None] * B[:, None] * flat
    v = P[:, None] + ring * np.asarray(R)[:, None, None]
    mesh(v.reshape(-1, 3), grid(nu, len(P)), m, True, parent, np.repeat(np.linspace(1, 0, len(P)) if fade is None else fade, nu))


def curve(a, b, c, n=26):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = map(np.asarray, (a, b, c)); return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c


def gum(loc=(0, 0, 0), yaw=0, s=1, tall=1, look=(0, 0), smile=1, arms=None, parent=None, eye=1, tilt=0,
        sq=0, lean=(0, 0), blink=0, mouth=0, brow=0, feet=True, point=None, kick=0, detail=1, seed=1):
    """look: gaze (sideways, up), -1..1.  sq: squash (+) or stretch (-).  lean: (sideways, forward).
    blink: 0 open, 1 shut.  mouth: 0 smile, 1 wide open.  brow: 0 calm, 1 surprised.  arms: [(side, tip of the paddle)].
    point: side of the arm that holds up a finger.  kick: 1 lifts the feet, for jumps."""
    e = empty(loc, yaw, s, parent); e.rotation_euler = (math.radians(-tilt), 0, math.radians(yaw)); H = 2.18 * tall
    lean = (lean[0] + .05, lean[1])

    def warp(p):
        p = np.array(p, float); z = p[..., 2] / H; w = 1 + sq * .55 * (1.15 - .5 * z)
        c = np.clip(z, 0, 1.3) ** 1.6
        p[..., 0] = p[..., 0] * w + lean[0] * c; p[..., 1] = p[..., 1] * w - lean[1] * c; p[..., 2] *= 1 - sq
        return p

    def at(th, z):
        """Skin point and outward normal at an angle and a height (height before `tall`)."""
        f = lambda t, h: warp(np.array([np.interp(h, _Z, _R) * math.sin(t), -np.interp(h, _Z, _R) * math.cos(t), h * tall])); q = 1e-3
        p = f(th, z); n = np.cross(f(th + q, z) - p, f(th, z + q) - p); return p, n / np.linalg.norm(n)

    # body
    nu = 128; th = np.linspace(0, 2 * np.pi, nu, endpoint=False); TH, K = np.meshgrid(th, np.arange(160)); r = _R[K]
    v = warp(np.stack([r * np.sin(TH), -r * np.cos(TH), _Z[K] * tall], -1)); fade = (_Z[K] - _Z[0]) / (_Z[-1] - _Z[0])
    mesh(v.reshape(-1, 3), grid(nu, 160), skin('body'), True, e, fade - .07 * np.sin(TH) * smooth(.5, 1, fade))

    # hood: a thick petal that grows from the back of his head and flops over his right side
    turn = math.radians(min(0, -6 - yaw) * .8)             # it drifts back toward the camera when he turns, so it never hides his face
    ax = np.array([-.52, .2, .83]); ax /= np.linalg.norm(ax); e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    nf, na = 160, 44; ph = np.linspace(0, 2 * np.pi, nf, endpoint=False); q = np.linspace(0, 1, na) ** .8
    lay = np.r_[q, q[::-1][1:]]; top = np.r_[np.ones(na), -np.ones(na - 1)]
    PH, U = np.meshgrid(ph, lay); S = np.meshgrid(ph, top)[1]
    d0 = np.cos(PH)[..., None] * e1 + np.sin(PH)[..., None] * e2                       # which way each spoke points
    front = -d0[..., 1]; down = -d0[..., 2]; right = d0[..., 0]
    run = (right - down) * .7                                                          # 1 at his crown, -1 down at his cheek
    reach = np.radians(56 + 14 * np.clip(front, 0, 1) * np.exp(-((run + .05) / .38) ** 2) - 15 * np.clip(front, 0, 1) * np.exp(-((run - .6) / .3) ** 2) - 16 * smooth(.55, 1, run) + 10 * np.clip(-right, 0, 1) ** 3)
    al = U * reach; dr = np.cos(al)[..., None] * ax + np.sin(al)[..., None] * d0
    ps = np.arctan2(np.hypot(dr[..., 0], dr[..., 1]), dr[..., 2]); rho = np.interp(ps, _ang[::-1], _rho[::-1])
    lip = smooth(.45, 1, U)
    mid = .15 + .15 * lip * np.clip(front, 0, 1) + .13 * np.exp(-(U / .7) ** 2)
    half = (.13 + .02 * lip) * np.sqrt(np.clip(1 - U ** 7, 0, 1))
    c, w = math.cos(turn), math.sin(turn); dr = dr @ np.array([[c, w, 0], [-w, c, 0], [0, 0, 1]])
    P = np.array([0, 0, .95]) + dr * (rho + mid + S * half)[..., None]; P[..., 2] *= tall
    fd = np.clip(1.05 - .95 * smooth(.55, 1, U) - .35 * np.clip(1.5 - P[..., 2] / tall, 0, 1) - .1 * (S < 0), 0, 1)
    mesh(warp(P).reshape(-1, 3), grid(nf, len(lay)), skin('hood'), True, e, fd)

    # face
    dark = mat('#0A0F24', .08, 1); white = mat('#B9CBEE', .3); cr, sr = math.cos(ROLL), math.sin(ROLL)
    def spot(x, y):                                  # a place on the face, in the tipped frame
        X = x * cr - y * sr; Y = x * sr + y * cr; z = EYE - .09 + Y + .06 * look[1]; return at(X / np.interp(z, _Z, _R) + .13 + .2 * look[0], z)
    def frame(p, n, sink=0):
        E = empty(tuple(p - n * sink), parent=e); E.rotation_mode = 'QUATERNION'; y = Vector(n); x = Vector((-cr, 0, -sr)); x = (x - y * x.dot(y)).normalized(); z = x.cross(y); E.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); return E
    op = max(0, 1 - blink); R = .083 * eye * (1 + .14 * max(brow, 0))
    for side in (-1, 1):
        p, n = spot(side * .285, .09 + .025 * brow); E = frame(p, n, .012)
        if op > .3:
            ball(R, (0, 0, 0), dark, E, (.86, .5, 1.28 * op)); ball(R * .2, (R * .22, R * .44, R * .66 * op), white, E, (1, .35, 1 * op))
        else: tube([(R * 1.05 * math.cos(a), .018, R * .75 * math.sin(a) - .03) for a in np.linspace(math.pi * .06, math.pi * .94, 7)], .021 * eye, dark, E)
    if mouth > .08:
        p, n = spot(.0, -.055); E = frame(p, n); w = .115 + .035 * mouth; h = .05 + .13 * mouth     # a D on its side: flat above, round below
        t = np.linspace(0, np.pi, 24); lipx = np.r_[w * np.cos(t), np.linspace(-w, w, 12)[1:-1]]; lipz = np.r_[-h * np.sin(t) ** .8, .02 * (1 - np.linspace(-1, 1, 12)[1:-1] ** 2) * -1]
        k = len(lipx); bow = lambda x, z: .014 - .16 * (x * x + (z + .03) ** 2)
        obj([(x, bow(x, z), z) for x, z in zip(lipx, lipz)] + [(0, bow(0, -h * .4), -h * .4)], [(i, (i + 1) % k, k) for i in range(k)], mat('#5B1230', .5), True, E)
        ball(1, (0, .006, -h * .74), mat('#FF7F98', .4, .4, emit=.15), E, (w * .52, .014, h * .24))
        tube([(x, bow(x, z), z) for x, z in list(zip(lipx, lipz))[::3]], .012, dark, E, True, 5)
    else:
        w = .098 * smile; pts = []
        for i in np.linspace(-1, 1, 9): p, n = spot(i * w, -.105 + i * i * .058); pts.append(tuple(p + n * .003))
        tube(pts, .019, dark, e); [ball(.0215, pts[k], dark, e) for k in (0, -1)]

    # arms: paddles, fuller toward the tip, with no hands
    for side, tip in (arms or []):
        p, nrm = at(side * 1.18, .86); a = p - nrm * .2; tip = np.array(tip, float) * REACH; mid_ = (a + tip) / 2 + np.array([side * .1, 0, -.08])
        n = 40; C = curve(a, mid_, tip, n); u = np.linspace(0, 1, n); dr_ = C[-1] - C[-2]; dr_ /= np.linalg.norm(dr_); k = np.sin(np.linspace(0, np.pi / 2, 14))[1:]
        rt = .23; C = np.vstack([C - dr_ * rt * .35, C[-1] - dr_ * rt * .35 + dr_ * k[:, None] * rt * 1.05]); W = np.r_[.09 + (rt - .09) * smooth(0, .85, u), rt * np.sqrt(np.clip(1 - k ** 2, 0, 1)) + 1e-4]
        sweep(C, W, skin('limb'), e, flat=.88)
        if point == side:
            b0 = tip - dr_ * .05; sweep(b0 + dr_ * np.linspace(0, .38, 20)[:, None], .098 * np.sqrt(np.clip(1 - np.clip((np.linspace(0, .38, 20) - .28) / .1, 0, 1) ** 2, 1e-4, 1)), skin('limb'), e, nu=24, fade=np.linspace(.3, 0, 20))
            sweep(curve(b0 + np.array([side * .1, -.14, -.04]), b0 + np.array([0, -.22, .02]), b0 + np.array([-side * .1, -.16, .05]), 16), .075 * np.sqrt(np.clip(1 - np.linspace(-.98, .98, 16) ** 4, 1e-4, 1)), skin('limb'), e, nu=20, fade=np.full(16, .2))
    if feet:
        nu, nv = 48, 28; t = np.linspace(0, np.pi, nv); T, A = np.meshgrid(np.linspace(0, 2 * np.pi, nu, endpoint=False), t)
        for side in (-1, 1):
            z = -np.cos(A); X = np.sin(A) * np.cos(T) * .4; Y = np.sin(A) * np.sin(T) * .46; Z = np.where(z < 0, z * .15, z * .25)
            a = kick * .9; Y, Z = Y * math.cos(a) + Z * math.sin(a), -Y * math.sin(a) + Z * math.cos(a)
            v = np.stack([X + side * .6 * (1 + .3 * sq), Y - .5, Z + .15 + .12 * kick], -1); mesh(v.reshape(-1, 3), grid(nu, nv), skin('foot'), True, e, (z + 1).ravel() / 2)
    e['H'] = H
    return e



def light(k=1, span=1):
    area((-5 * span, -6 * span, 11 * span), (0, 0, 0), 4 * span, 540 * k * span * span, (1, .98, .96)).data.shape = 'DISK'
    area((9 * span, -5 * span, 3 * span), (0, 0, 1), 9 * span, 90 * k * span * span, (.9, .95, 1)).data.shape = 'DISK'
    area((3 * span, 8 * span, 5 * span), (0, 0, 1), 5 * span, 270 * k * span * span, (.9, 1, 1)).data.shape = 'DISK'   # from behind, for a bright rim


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
    box((.82, .5, .02), (0, 0, .8), d, .005, e, seg=1); box((.3, .012, .3), (0, -.317, .5), mat('#1B62DE', .6), .06, e)
    for x, y, z, r, c in ((-.22, -.08, 1.06, .2, '#F2452F'), (.2, -.12, 1.05, .17, '#FF9F1C')):
        ball(r, (x, y, z), mat(c, .18, .8, .15), e, (1, 1, .9)); [tube([(x, y, z + r * .86), (x + .09 * math.cos(a), y + .09 * math.sin(a), z + r * .98)], .016, mat('#3F8F3A', .6), e, res=3) for a in (0, 1.3, 2.6, 3.9, 5.2)]
    L = mat('#6CBF4B', .45, .2, .2)
    for i in range(7):
        a = i * .9; tube([(-.12, .14, .9), (-.14 + .05 * math.cos(a), .15, 1.35), (-.16 + .2 * math.cos(a), .16 + .12 * math.sin(a), 1.68 + .05 * (i % 3))], .034, L, e, res=5)
    o = mat('#FF8A2B', .5, .2); [lathe([(1e-4, 0), (.07, .02), (.1, .16), (.085, .5), (.05, .85), (1e-4, .95)], o, e, (.18 + .13 * i, .15, .85), (0, 8 + 9 * i, 0), 24) for i in (0, 1)]
    return e


def parcel(loc, yaw=0, s=1, parent=None, c='#D9A066', tape='#F4D9B0'):
    e = empty(loc, yaw, s, parent); box((1, .8, .7), (0, 0, .35), rough(mat(c, .8), 22, .45), .03, e); box((.2, .812, .712), (0, 0, .35), mat(tape, .3, .4), .03, e)
    box((.34, .01, .22), (-.28, -.405, .4), rough(mat('#FFFDF6', .8), 40, .2), .004, e, seg=1); [box((w, .006, .022), (-.4 + w / 2, -.412, .45 - i * .05), mat('#4A5575', .8), .002, e, seg=1) for i, w in enumerate((.2, .24, .14))]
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
        box((L, .075 if head else .042, .006), (-w * .39 + L / 2, y, z + .004), mat('#1A2447' if head or hl else '#A9B4CC', .7), .002, e, seg=1)
    return e


def button(loc, s=1, parent=None, yaw=0, press=0):
    e = empty(loc, yaw, s, parent); cyl(1, .34, (0, 0, .17), mat('#FFFFFF', .5, .15), e, b=.12); cyl(.8, .06, (0, 0, .335), mat('#D3DDF0', .5), e, b=.02)
    cyl(.76, .42, (0, 0, .42 - press), mat('#FFC531', .42, .3, .2), e, b=.15); check((0, 0, .64 - press), 1, mat('#10245E', .5), e); return e

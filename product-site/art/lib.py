import bpy, math, sys
from mathutils import Vector, Matrix
D=bpy.data
def reset(w,h,samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True
    c.max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.adaptive_threshold=.03
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.compression=15
    s.view_settings.view_transform='Standard'
    W=D.worlds.new('w'); s.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.93,.96,1,1); b.inputs[1].default_value=.75
    global M; M={}
    return s
def lin(h): 
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
M={}
def mat(hexc,rough=.5,coat=0,sss=0,metal=0,trans=0,emit=0):
    k=(hexc,rough,coat,sss,metal,trans,emit)
    if k in M: return M[k]
    m=D.materials.new('m'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; I=p.inputs
    I['Base Color'].default_value=lin(hexc); I['Roughness'].default_value=rough; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.18
    I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.3,.6,.3); I['Subsurface Scale'].default_value=.25
    I['Metallic'].default_value=metal; I['Transmission Weight'].default_value=trans
    if emit: I['Emission Color'].default_value=lin(hexc); I['Emission Strength'].default_value=emit
    M[k]=m; return m
def obj(verts,faces,m,smooth=True,parent=None):
    me=D.meshes.new('x'); me.from_pydata(verts,[],faces); me.update(); o=D.objects.new('x',me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    if parent: o.parent=parent
    return o
def empty(loc=(0,0,0),yaw=0,scale=1,parent=None,rot=None):
    e=D.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=rot or (0,0,math.radians(yaw)); e.scale=(scale,)*3 if not hasattr(scale,'__len__') else scale
    if parent: e.parent=parent
    return e
def box(size,loc,m,r=.05,parent=None,rot=(0,0,0),seg=5):
    x,y,z=[v/2 for v in size]
    v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=obj(v,f,m,True,parent); o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]
    if r: b=o.modifiers.new('b','BEVEL'); b.width=min(r,min(size)*.49); b.segments=seg; b.harden_normals=True; b.limit_method='NONE'
    return o
def lathe(pts,m,parent=None,loc=(0,0,0),rot=(0,0,0),n=96,scale=(1,1,1)):
    v=[];f=[]
    for r,z in pts:
        for i in range(n): a=2*math.pi*i/n; v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(pts)
    for j in range(k-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=obj(v,f,m,True,parent); o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=scale; return o
def cyl(r,h,loc,m,parent=None,rot=(0,0,0),b=.04,n=64):
    b=min(b,r*.9,h*.49); p=[(0.0001,-h/2)]
    for i in range(7): a=math.pi/2*i/6; p.append((r-b+b*math.sin(a),-h/2+b-b*math.cos(a)))
    for i in range(7): a=math.pi/2*i/6; p.append((r-b+b*math.cos(a),h/2-b+b*math.sin(a)))
    p.append((0.0001,h/2)); return lathe(p,m,parent,loc,rot,n)
def ball(r,loc,m,parent=None,scale=(1,1,1),rot=(0,0,0)):
    p=[(max(1e-4,r*math.sin(math.pi*i/28)),-r*math.cos(math.pi*i/28)) for i in range(29)]
    return lathe(p,m,parent,loc,rot,48,scale)
def tube(points,r,m,parent=None,cyclic=False,res=10):
    c=D.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True; c.resolution_u=16
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(points)-1); s.use_cyclic_u=cyclic
    for b,p in zip(s.bezier_points,points): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    c.materials.append(m); o=D.objects.new('t',c); bpy.context.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def capsule(a,b,r,m,parent=None):
    tube([a,b],r,m,parent); ball(r,a,m,parent); ball(r,b,m,parent)
GREEN='#17B45A'; INK='#0C1F14'
def bez(p0,p1,p2,p3,n): 
    return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)) for t in [i/n for i in range(n+1)]]
PROF=[((x-120)/100,(224-y)/100) for x,y in bez((120,16),(190,16),(214,92),(220,184),40)+bez((220,184),(221,206),(206,224),(184,224),14)[1:]]
def rad(z):
    for (r1,z1),(r2,z2) in zip(PROF,PROF[1:]):
        if z2<=z<=z1: return r1+(r2-r1)*((z1-z)/((z1-z2) or 1))
    return .5
def gum(loc=(0,0,0),yaw=0,s=1,tall=1,look=(0,0),color=GREEN,smile=1,arms=None,parent=None,eye=1,tilt=0):
    """look: (sideways, up) in about -1..1. arms: list of (side, (x,y,z) hand point in body space)."""
    e=empty(loc,yaw,s,parent); e.rotation_euler=(math.radians(-tilt),0,math.radians(yaw)); g=mat(color,.36,.35,.12); k=mat(INK,.12,.6); w=mat('#FFFFFF',.3,emit=.4)
    lathe([(max(r,1e-4),z*tall) for r,z in PROF]+[(1e-4,0)],g,e)
    ez=(1.16+.10*look[1])
    for side in(-1,1):
        th=side*.33+look[0]*.28; r=rad(ez)-.012; p=Vector((r*math.sin(th),-r*math.cos(th),ez*tall))
        o=ball(.17*eye,p,k,e,(.74,.3,1.1),(8,0,math.degrees(th)))
        q=Vector((math.sin(th)*(r+.04)+.035,-math.cos(th)*(r+.04),ez*tall+.075)); ball(.042*eye,q,w,e)
    if smile:
        mz=ez-.27; pts=[]
        for i in range(-3,4):
            th=look[0]*.28+i*.045*smile; z=mz+abs(i/3)**2*.05; r=rad(z)+.002; pts.append((r*math.sin(th),-r*math.cos(th),z*tall))
        tube(pts,.02,k,e)
    for side,h in (arms or []):
        r=rad(.72)-.03; th=side*1.0; a=(r*math.sin(th),-r*math.cos(th),.72*tall); mid=tuple((x+y)/2 for x,y in zip(a,h)); mid=(mid[0]+side*.06,mid[1],mid[2]-.06)
        tube([a,mid,h],.105,g,e); ball(.125,h,g,e)
    return e
# props
def paper(loc,yaw=0,parent=None,w=1,h=1.35,color='#FFFFFF',lines=6,mark=None,rot=None,s=1,title=True):
    e=empty(loc,yaw,s,parent,rot and [math.radians(a) for a in rot]); box((w,h,.035),(0,0,.018),mat(color,.7),.015,e,seg=2)
    for i in range(lines):
        y=h/2-.2-i*(h-.3)/lines; hl=mark==i; L=w*(.45 if (i==0 and title) else (.76 if i%3 else .6))
        if hl: box((w*.84,.13,.01),(0,y,.04),mat('#FFD75E',.6),.004,e,seg=1)
        box((L,.05 if not(i==0 and title) else .075,.012),(-w*.39+L/2,y,.044),mat('#25302A' if (i==0 and title) or hl else '#B9C4BE',.7),.004,e,seg=1)
    return e
def envelope(loc,yaw=0,parent=None,color='#FFFFFF',seal='#FF7A59',s=1,rot=None):
    e=empty(loc,yaw,s,parent,rot and [math.radians(a) for a in rot]); box((1.2,.8,.07),(0,0,.035),mat(color,.65),.03,e)
    L=mat('#CBD5D0',.7); tube([(-.56,.36,.075),(0,-.03,.082)],.009,L,e,res=3); tube([(.56,.36,.075),(0,-.03,.082)],.009,L,e,res=3); cyl(.1,.03,(0,-.03,.09),mat(seal,.4,.3),e,b=.012); return e
def parcel(loc,yaw=0,s=1,parent=None,c='#D9A066',tape='#F4D9B0'):
    e=empty(loc,yaw,s,parent); box((1,.8,.7),(0,0,.35),mat(c,.75),.045,e); box((.2,.815,.715),(0,0,.35),mat(tape,.5),.045,e); return e
def calendar(loc,yaw=0,s=1,parent=None,pick=9,rot=None):
    e=empty(loc,yaw,s,parent,rot and [math.radians(a) for a in rot]); box((1.5,1.45,.12),(0,0,.06),mat('#FFFFFF',.6),.06,e); box((1.5,.36,.13),(0,.55,.065),mat('#FF6B4A',.45,.2),.06,e)
    for x in(-.42,.42): tube([(x,.62,.1),(x,.72,.26),(x,.84,.1)],.035,mat('#3A4540',.3,metal=.6),e)
    for i in range(12):
        c=i%4;r=i//4; on=i==pick; box((.24,.22,.05 if on else .02),(-.51+c*.34,.2-r*.3,.13),mat(GREEN if on else '#DDE4E0',.5),.02,e,seg=3)
    return e
def pencil(a,b,parent=None,c='#FFC93C',r=.075):
    a=Vector(a);b=Vector(b); d=(b-a); L=d.length; q=d.to_track_quat('Z','Y'); e=empty(a,parent=parent); e.rotation_mode='QUATERNION'; e.rotation_quaternion=q
    lathe([(1e-4,0),(.022,.06)],mat('#25302A',.5),e,n=24); lathe([(.022,.06),(r,.26)],mat('#F1D3A8',.7),e,n=24); cyl(r,L-.36,(0,0,.26+(L-.36)/2),mat(c,.35,.3),e,b=.008,n=6*4); cyl(r*1.03,.05,(0,0,L-.085),mat('#C9D1CD',.25,metal=.9),e,b=.01); cyl(r,.1,(0,0,L-.03),mat('#FF8D86',.6),e,b=.03); return e
def button(loc,s=1,parent=None,yaw=0,press=0):
    e=empty(loc,yaw,s,parent); cyl(1,.34,(0,0,.17),mat('#FFFFFF',.4,.3),e,b=.12); cyl(.76,.42,(0,0,.42-press),mat(GREEN,.28,.6),e,b=.15)
    check((0,0,.64-press),1,mat("#FFFFFF",.4),e)
    return e
def check(loc,s,m,parent=None):
    e=empty(loc,0,s,parent)
    for a,b in(((-.26,0,0),(-.07,-.19,0)),((-.07,-.19,0),(.3,.21,0))): capsule(a,b,.055,m,e)
def bag(loc,yaw=0,s=1,parent=None):
    e=empty(loc,yaw,s,parent); box((.9,.6,1.05),(0,0,.525),mat('#E3B27A',.85),.03,e)
    ball(.2,(-.2,.02,1.12),mat('#FF5A45',.3,.5),e); ball(.17,(.22,-.08,1.1),mat('#FFB02E',.45),e); box((.17,.17,1),(.12,.14,1.25),mat('#E9A860',.7),.08,e,(0,14,0)); tube([(-.05,.15,1),(-.12,.16,1.4),(-.2,.17,1.62)],.055,mat('#7CCB5B',.5),e); tube([(0,.17,1),(0,.18,1.45),(.03,.2,1.72)],.05,mat('#5FB445',.5),e); return e
def magnifier(loc,parent=None,rot=(0,0,0),s=1):
    e=empty(loc,0,s,parent,[math.radians(a) for a in rot]); n=24; tube([(.42*math.cos(2*math.pi*i/8),.42*math.sin(2*math.pi*i/8),0) for i in range(8)],.06,mat('#25302A',.3,.4),e,True); cyl(.4,.04,(0,0,0),mat('#EAF7FF',.02,trans=.95),e,b=.015); capsule((0,-.5,0),(0,-1.15,0),.085,mat('#FF6B4A',.35,.4),e); return e
def floor():
    o=obj([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],mat('#FFFFFF',.9),False); o.is_shadow_catcher=True; return o
def area(loc,target,size,power,color=(1,1,1)):
    l=D.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=color; o=D.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def light(k=1,span=1): area((-6*span,-5*span,10*span),(0,0,0),5*span,900*k*span*span,(1,.97,.92)); area((8*span,-3*span,5*span),(0,0,1),6*span,220*k*span*span,(.9,.96,1)); area((0,9*span,6*span),(0,0,1),5*span,260*k*span*span)
def cam(target,dist,elev,azim=0,lens=85,shift=(0,0)):
    c=D.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); e=math.radians(elev); a=math.radians(azim); t=Vector(target)
    o.location=t+Vector((dist*math.cos(e)*math.sin(a),-dist*math.cos(e)*math.cos(a),dist*math.sin(e))); o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)

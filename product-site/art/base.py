"""Scene setup, simple shapes, plain props, lights and camera."""
import bpy, json, math, sys
from mathutils import Vector, Matrix
D=bpy.data
def reset(w,h,samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True
    c.max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.adaptive_threshold=.03
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.compression=15
    s.view_settings.view_transform='Standard'
    W=D.worlds.new('w'); s.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=(.93,.96,1,1); b.inputs[1].default_value=.62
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
BLUE='#0A63E0'
# props
def envelope(loc,yaw=0,parent=None,color='#FFFFFF',seal='#FF7A59',s=1,rot=None):
    e=empty(loc,yaw,s,parent,rot and [math.radians(a) for a in rot]); box((1.2,.8,.07),(0,0,.035),mat(color,.65),.03,e)
    L=mat('#C8D1E3',.7); tube([(-.56,.36,.075),(0,-.03,.082)],.009,L,e,res=3); tube([(.56,.36,.075),(0,-.03,.082)],.009,L,e,res=3); cyl(.1,.03,(0,-.03,.09),mat(seal,.4,.3),e,b=.012); return e
def calendar(loc,yaw=0,s=1,parent=None,pick=9,rot=None):
    e=empty(loc,yaw,s,parent,rot and [math.radians(a) for a in rot]); box((1.5,1.45,.12),(0,0,.06),mat('#FFFFFF',.6),.06,e); box((1.5,.36,.13),(0,.55,.065),mat('#FF6B4A',.45,.2),.06,e)
    for x in(-.42,.42): tube([(x,.62,.1),(x,.72,.26),(x,.84,.1)],.035,mat('#38415C',.3,metal=.6),e)
    for i in range(12):
        c=i%4;r=i//4; on=i==pick; box((.24,.22,.05 if on else .02),(-.51+c*.34,.2-r*.3,.13),mat(BLUE if on else '#DCE3F1',.5),.02,e,seg=3)
    return e
def pencil(a,b,parent=None,c='#FFC93C',r=.075):
    a=Vector(a);b=Vector(b); d=(b-a); L=d.length; q=d.to_track_quat('Z','Y'); e=empty(a,parent=parent); e.rotation_mode='QUATERNION'; e.rotation_quaternion=q
    lathe([(1e-4,0),(.022,.06)],mat('#1A2447',.5),e,n=24); lathe([(.022,.06),(r,.26)],mat('#F1D3A8',.7),e,n=24); cyl(r,L-.36,(0,0,.26+(L-.36)/2),mat(c,.35,.3),e,b=.008,n=6*4); cyl(r*1.03,.05,(0,0,L-.085),mat('#C9D1CD',.25,metal=.9),e,b=.01); cyl(r,.1,(0,0,L-.03),mat('#FF8D86',.6),e,b=.03); return e
def check(loc,s,m,parent=None):
    e=empty(loc,0,s,parent)
    for a,b in(((-.26,0,0),(-.07,-.19,0)),((-.07,-.19,0),(.3,.21,0))): capsule(a,b,.055,m,e)
def magnifier(loc,parent=None,rot=(0,0,0),s=1):
    e=empty(loc,0,s,parent,[math.radians(a) for a in rot]); n=24; tube([(.42*math.cos(2*math.pi*i/8),.42*math.sin(2*math.pi*i/8),0) for i in range(8)],.06,mat('#1A2447',.3,.4),e,True)
    d=obj([(.362*math.cos(math.pi*i/24),.362*math.sin(math.pi*i/24),0) for i in range(48)],[tuple(range(48))],None,False,e); d['glass']=1; d.hide_render=True      # the glass itself: see glass()
    capsule((0,-.5,0),(0,-1.15,0),.085,mat('#FF6B4A',.35,.4),e); return e
def floor():
    o=obj([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],mat('#FFFFFF',.9),False); o.is_shadow_catcher=True; return o
def area(loc,target,size,power,color=(1,1,1)):
    l=D.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=color; o=D.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(target,dist,elev,azim=0,lens=85,shift=(0,0)):
    c=D.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); e=math.radians(elev); a=math.radians(azim); t=Vector(target)
    o.location=t+Vector((dist*math.cos(e)*math.sin(a),-dist*math.cos(e)*math.cos(a),dist*math.sin(e))); o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
def glass(p):
    """Where the magnifying glass sits in the picture. export.py makes what is inside it bigger, which stays sharp where bent glass smears."""
    from bpy_extras.object_utils import world_to_camera_view as see
    s=bpy.context.scene; bpy.context.view_layer.update()
    for o in D.objects:
        if 'glass' in o: q=[see(s,s.camera,o.matrix_world@v.co) for v in o.data.vertices]; open(p,'w').write(json.dumps([[c.x*s.render.resolution_x,(1-c.y)*s.render.resolution_y] for c in q]))
def outline(p):
    """The same picture as a clean cut-out: many samples, no light. The denoiser leaves a render's own edges rough."""
    s=bpy.context.scene; m=D.materials.new('cut'); m.use_nodes=True; t=m.node_tree; e=t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0],t.nodes['Material Output'].inputs[0])
    for o in D.objects: o.hide_render=o.hide_render or o.is_shadow_catcher or o.type=='LIGHT'
    bpy.context.view_layer.material_override=m; c=s.cycles; c.samples=20; c.max_bounces=0; c.use_denoising=False; c.use_adaptive_sampling=False; render(p)

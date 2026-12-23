import bpy,math,sys,json,random,os
from mathutils import Vector,Euler,Color
from bpy_extras.object_utils import world_to_camera_view as wcv
B='./trabajo/'
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def obj(n,d): o=bpy.data.objects.new(n,d); col.objects.link(o); return o
def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def estuco(n,c1,c2,bump=.35,esc=1.):
    m,N,L,P=mat(n); tc=N.new('ShaderNodeTexCoord')
    a=N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=1.7*esc; a.inputs['Detail'].default_value=9; a.inputs['Roughness'].default_value=.62; a.inputs['Distortion'].default_value=.6
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.7; r.color_ramp.elements[0].color=srgb(c1); r.color_ramp.elements[1].color=srgb(c2)
    b=N.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value=7*esc; b.inputs['Detail'].default_value=12; b.inputs['Roughness'].default_value=.68; b.inputs['Distortion'].default_value=1.4
    f=N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=160*esc; f.inputs['Detail'].default_value=3
    mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.09
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.035
    for q in (a,b,f): L.new(tc.outputs['Object'],q.inputs['Vector'])
    L.new(a.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs['Color'],P.inputs['Base Color'])
    L.new(f.outputs['Fac'],mx.inputs[0]); L.new(b.outputs['Fac'],mx.inputs[2]); L.new(mx.outputs[0],bp.inputs['Height']); L.new(bp.outputs['Normal'],P.inputs['Normal'])
    P.inputs['Roughness'].default_value=.86; P.inputs['Specular IOR Level'].default_value=.25; return m
def simple(n,c,ro=.6,sp=.4):
    m,N,L,P=mat(n); P.inputs['Base Color'].default_value=srgb(c); P.inputs['Roughness'].default_value=ro; P.inputs['Specular IOR Level'].default_value=sp; return m
def caja(n,x0,x1,y0,y1,z0,z1,m,bis=0):
    me=bpy.data.meshes.new(n); v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.update(); me.materials.append(m); o=obj(n,me)
    if bis: q=o.modifiers.new('b','BEVEL'); q.width=bis; q.segments=3
    return o
PAR=dict(coral=('#D9634F','#E9826A'),ocre=('#D69A35','#E8B354'),turq=('#3E9C98','#5DB7AF'),lila=('#9483C9','#AD9DDB'))
def pared(c): return estuco('pared',*PAR[c])
def piso():
    m,N,L,P=mat('piso'); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(2.6,2.6,2.6); mp.inputs['Location'].default_value=(.5,.1,0)
    im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(B+'loseta.png'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=8
    r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.12; r.inputs['To Max'].default_value=.42
    mi=N.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.blend_type='MULTIPLY'; mi.inputs['Factor'].default_value=.5
    L.new(tc.outputs['Object'],mp.inputs['Vector']); L.new(mp.outputs['Vector'],im.inputs['Vector']); L.new(tc.outputs['Object'],n.inputs['Vector']); L.new(n.outputs['Fac'],r.inputs['Value']); L.new(r.outputs['Result'],P.inputs['Roughness'])
    L.new(im.outputs['Color'],mi.inputs[6]); L.new(n.outputs['Fac'],mi.inputs[7]); L.new(mi.outputs[2],P.inputs['Base Color']); P.inputs['Specular IOR Level'].default_value=.55
    me=bpy.data.meshes.new('piso'); me.from_pydata([(-9,-12,0),(9,-12,0),(9,.0,0),(-9,.0,0)],[],[(0,1,2,3)]); me.materials.append(m); return obj('piso',me)
def hoja_mesh(seed,L=1.5,caida=.9,n=46,ancho=.42):
    rnd=random.Random(seed); v=[];f=[]
    def pt(t): return Vector((L*t*(1-.18*t),0,L*(.42*t-caida*t*t)))
    def tira(p,d,up,l,w,cae):
        s=len(v); k=5; lado=d.cross(up).normalized()
        for i in range(k+1):
            u=i/k; ww=w*(1-u)**.7*(.35+1.3*min(u*3,.5)); c=p+d*l*u+Vector((0,0,-cae*l*u*u)); v.append(c+lado*ww); v.append(c-lado*ww)
        for i in range(k): a=s+2*i; f.append((a,a+1,a+3,a+2))
    for i in range(n):
        t=.13+.86*i/(n-1); p=pt(t); tg=(pt(min(t+.02,1.))-pt(t-.02)).normalized(); l=ancho*(math.sin(math.pi*(.12+.84*t))**.6)*(.92+.16*rnd.random())
        for s in (-1,1):
            d=(tg*(.55+.7*t)+Vector((0,s*1.,.22+.1*rnd.random()))).normalized(); tira(p,d,Vector((0,0,1)),l,.0125,.35+.25*rnd.random())
    for i in range(24):
        t=i/24; p=pt(t); q=pt(t+1/24); w=.011*(1-t*.8); s=len(v); [v.append(Vector(z)) for z in ((p.x,-w,p.z),(p.x,w,p.z),(q.x,w,q.z),(q.x,-w,q.z))]; f.append((s,s+1,s+2,s+3))
    me=bpy.data.meshes.new('fronda'); me.from_pydata(v,[],f); me.update(); return me
def m_hoja():
    m,N,L,P=mat('hoja'); P.inputs['Base Color'].default_value=srgb('#3F7A34'); P.inputs['Roughness'].default_value=.42
    t=N.new('ShaderNodeBsdfTranslucent'); t.inputs['Color'].default_value=srgb('#8CB83E'); x=N.new('ShaderNodeMixShader'); x.inputs[0].default_value=.35; o=[n for n in N if n.type=='OUTPUT_MATERIAL'][0]
    L.new(P.outputs[0],x.inputs[1]); L.new(t.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs['Surface']); return m
MH=m_hoja(); FR=[hoja_mesh(i,L=1.35+.12*i,caida=.62+.09*i) for i in range(4)]
for q in FR: q.materials.append(MH)
def palma(x,y,z,n=11,esc=1.,seed=1,cam=True,az=None):
    r=random.Random(seed)
    for i in range(n):
        o=obj('f',FR[r.randrange(4)]); a=(az[0]+(az[1]-az[0])*r.random()) if az else i*2*math.pi/n+r.random()*.4
        o.location=(x,y,z); o.rotation_euler=Euler((r.uniform(-.25,.25),-r.uniform(-.1,1.0),a)); s=esc*r.uniform(.8,1.12); o.scale=(s,s,s); o.visible_camera=cam
def maceta(x,y,r=.26,h=.42):
    pr=[(0,0),(r*.68,0),(r*.74,.02),(r*.95,h*.8),(r*.97,h*.82),(r*1.08,h*.83),(r*1.1,h*.86),(r*1.1,h*.98),(r*1.06,h),(r*.94,h),(r*.9,h*.9),(0,h*.9)]; n=64; v=[];f=[]
    for p in pr:
        for i in range(n): a=2*math.pi*i/n; v.append((x+p[0]*math.cos(a),y+p[0]*math.sin(a),p[1]))
    for j in range(len(pr)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new('mac'); me.from_pydata(v,[],f); me.update(); me.materials.append(estuco('barro','#A65233','#C27047',.12,2.)); [setattr(p,'use_smooth',True) for p in me.polygons]; obj('mac',me)
def puerta(x0,w,h,c='#1F7F80'):
    m=simple('madera',c,.45); N=m.node_tree.nodes; L=m.node_tree.links; P=N['Principled BSDF']; n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=26; b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; L.new(n.outputs['Fac'],b.inputs['Height']); L.new(b.outputs['Normal'],P.inputs['Normal'])
    ma=estuco('marco','#EADFCB','#F6EEDF',.15)
    caja('ma',x0-.13,x0,-.06,.1,0,h+.13,ma,.008); caja('mb',x0+w,x0+w+.13,-.06,.1,0,h+.13,ma,.008); caja('mc',x0,x0+w,-.06,.1,h,h+.13,ma,.008)
    for k in (0,1):
        a=x0+k*w/2; b2=a+w/2; g=.06
        caja('p1',a+.004,a+g,-.03,.03,0,h,m,.004); caja('p2',b2-g,b2-.004,-.03,.03,0,h,m,.004)
        for z in (0,.72,h-.09): caja('p3',a+g,b2-g,-.03,.03,z,z+.09,m,.004)
        z=.12
        while z<h-.13:
            if not(.66<z<.82):
                o=caja('l',a+g,b2-g,-.03,.03,-.004,.004,m); o.location=(0,0,z); o.rotation_euler=(.62,0,0)
            z+=.042
def letras(txt,ancho,x,z,m,prof=.045):
    c=bpy.data.curves.new('t','FONT'); c.font=bpy.data.fonts.load('./trabajo/abril.ttf'); c.body=txt; c.extrude=prof/2; c.bevel_depth=.004; c.bevel_resolution=2; c.align_x='CENTER'; o=obj('t',c); bpy.context.view_layer.update()
    s=ancho/o.dimensions.x; o.scale=(s,s,1); o.rotation_euler=(math.pi/2,0,0); o.location=(x,-prof/2-.012,z); c.materials.append(m); return o
def modelo(k,alto,x=0,y=-.9):
    im=bpy.data.images.load(B+k+'.png'); w=alto*im.size[0]/im.size[1]; me=bpy.data.meshes.new('mod'); me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,alto),(-w/2,0,alto)],[],[(0,1,2,3)]); u=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=c
    m,N,L,P=mat('mod'); t=N.new('ShaderNodeTexImage'); t.image=im; t.extension='CLIP'; L.new(t.outputs['Color'],P.inputs['Base Color']); L.new(t.outputs['Alpha'],P.inputs['Alpha']); P.inputs['Roughness'].default_value=.8; me.materials.append(m)
    o=obj('mod',me); o.location=(x,y,0); return o,w
def sol(az,el,e,c,ang=.9):
    l=bpy.data.lights.new('sol','SUN'); l.energy=e; l.color=srgb(c)[:3]; l.angle=math.radians(ang); o=obj('sol',l)
    d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def cielo(c,e):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=srgb(c); w.node_tree.nodes['Background'].inputs[1].default_value=e
def area(x,y,z,tx,ty,tz,s,e,c):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; l.color=srgb(c)[:3]; o=obj('a',l); o.location=(x,y,z); o.rotation_euler=(Vector((x,y,z))-Vector((tx,ty,tz))).to_track_quat('Z','Y').to_euler(); o.visible_glossy=False; return o
def camara(altoPared,cz,W,H,d=6.5,z=1.35):
    c=bpy.data.cameras.new('c'); o=obj('c',c); o.location=(0,-d,z); o.rotation_euler=(math.pi/2,0,0); c.sensor_fit='VERTICAL'; c.angle=2*math.atan(altoPared/2/d); c.shift_y=(cz-z)/altoPared
    if W>=H: pass
    sc.camera=o; sc.render.resolution_x=W; sc.render.resolution_y=H; return o
def rinde(out,spp,exp=0.):
    sc.render.engine='CYCLES'; y=sc.cycles; y.device='CPU'; y.samples=spp; y.use_adaptive_sampling=True; y.adaptive_threshold=.03; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.max_bounces=5; y.diffuse_bounces=3; y.glossy_bounces=2; y.transparent_max_bounces=6; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=4
    sc.render.use_persistent_data=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=exp
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=95; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
def pantalla(o,w,alto):
    bpy.context.view_layer.update(); f=lambda v:wcv(sc,sc.camera,Vector(v)); a=f((o.location.x,o.location.y,0)); b=f((o.location.x,o.location.y,alto)); return [round(a.x,5),round(1-a.y,5),round(1-b.y,5)]

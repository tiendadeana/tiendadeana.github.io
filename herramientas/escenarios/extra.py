
import sys; sys.path.insert(0,'herramientas/escenarios')
import set as S; from set import *
PAR.update(rojo=('#8A3A36','#A44C42'),rosa=('#E08A93','#EFA5AA'))
os.makedirs('ex',exist_ok=True)
def limpia():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def plano(n,seed):
    limpia(); m,N,L,P=mat('neg'); P.inputs['Base Color'].default_value=(0,0,0,1); P.inputs['Specular IOR Level'].default_value=0
    r=random.Random(seed)
    for i in range(n):
        o=obj('f',FR[r.randrange(4)]); lado=r.choice((-1,1)); o.location=(lado*r.uniform(.9,1.5),r.uniform(0,3),r.uniform(-.2,1.3)); o.rotation_euler=(r.uniform(-1.2,1.2),r.uniform(-.5,.7),(math.pi if lado>0 else 0)+r.uniform(-.6,.6)); s=r.uniform(.8,1.15); o.scale=(s,s,s)
    for q in FR: q.materials.clear(); q.materials.append(m)
    cielo('#FFFFFF',1); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=2.; o=obj('c',c); o.location=(0,-8,0); o.rotation_euler=(math.pi/2,0,0); sc.camera=o; sc.render.resolution_x=sc.render.resolution_y=768
for i,(n,s) in enumerate(((9,4),(10,8),(9,15))): plano(n,s); rinde(f'./trabajo/ex/palma{i}.jpg',12)
for q in FR: q.materials.clear(); q.materials.append(MH)
def muro(c,W,H,al,out,az,seed,piso_=False):
    limpia(); caja('muro',-9,9,0,.3,-3,6,pared(c))
    if piso_: piso(); caja('zoc',-9,9,-.018,0,0,.16,estuco('zoc','#EADFCB','#F6EEDF',.12),.006)
    palma(-1.9 if az<0 else 1.9,-2.4,2.5,10,1.15,seed,False); palma(-1.2 if az<0 else 1.2,-2.9,3.3,8,1.1,seed+3,False)
    camara(al,1.,W,H); cielo('#C4D8F3',.62); area(0,-5.5,3.6,0,0,1,4,26,'#C4D8F3'); sol(math.radians(az),math.radians(38),5.2,'#FFE0B6',.9); rinde(out,24)
for i,c in enumerate(['coral','ocre','turq','lila','rosa','rojo']): muro(c,480,600,1.9,f'./trabajo/ex/t_{c}.jpg',(-38,36,-44)[i%3],20+i*7)
muro('rosa',900,1100,2.6,'./trabajo/ex/c_p.jpg',-40,61); muro('rosa',1600,900,2.6,'./trabajo/ex/c_l.jpg',-40,61)
print('EXTRA OK')

import sys,time,json,os; sys.path.insert(0,'herramientas/escenarios')
import set as S; from set import *
PAR.update(rojo=('#8A3A36','#A44C42'))
E=dict(
 cuadros=dict(w='Ana',c='coral',sun=(-40,35,5.4,'#FFDDB0',.9),sky=('#BFD8F5',.62),alto=1.68),
 satinado=dict(w='Brillo',c='ocre',sun=(34,48,5.2,'#FFF0D8',.9),sky=('#C9DCF2',.7),alto=1.56),
 estampado=dict(w='Vuelo',c='turq',sun=(46,27,5.6,'#FFC98A',.9),sky=('#C6D3EE',.62),alto=1.68),
 tul=dict(w='Tul',c='lila',sun=(-48,20,4.6,'#FFA98E',1.4),sky=('#A9A2E8',.62),alto=1.68),
 terciopelo=dict(w='Noche',c='rojo',sun=(-30,44,3.6,'#FFB468',3.),sky=('#33457F',.42),alto=1.70))
def lamp(x,z):
    m=simple('hierro','#1E1A18',.4); caja('b',x-.05,x+.05,-.03,0,z-.1,z+.16,m,.006); caja('b2',x-.012,x+.012,-.2,-.02,z+.12,z+.14,m,.003); caja('t',x-.085,x+.085,-.285,-.115,z+.06,z+.08,m,.006); caja('t2',x-.06,x+.06,-.26,-.14,z+.08,z+.1,m,.006); caja('ba',x-.06,x+.06,-.26,-.14,z-.15,z-.135,m,.003)
    for a in (-1,1):
        for b in (-1,1): caja('v',x+a*.066-.005,x+a*.066+.005,-.2+b*.066-.005,-.2+b*.066+.005,z-.15,z+.06,m)
    e,N,L,P=mat('luz'); P.inputs['Emission Color'].default_value=srgb('#FFC070'); P.inputs['Emission Strength'].default_value=9; caja('foco',x-.022,x+.022,-.222,-.178,z-.12,z-.0,e,.01)
    l=bpy.data.lights.new('p','POINT'); l.energy=16; l.color=srgb('#FFA850')[:3]; l.shadow_soft_size=.05; o=obj('p',l); o.location=(x,-.36,z-.04)
def monta(k,v,q):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.materials):
        if m.name!='hoja': bpy.data.materials.remove(m)
    c=E[k]; P=v=='p'; caja('muro',-9,9,0,.3,0,6,pared(c['c'])); piso(); caja('zoc',-9,9,-.018,0,0,.16,estuco('zoc','#EADFCB','#F6EEDF',.12),.006)
    L=estuco('let','#F7EDDC','#FFFAF0',.08); s=1 if P else 1.35
    if P: letras(c['w'],dict(Ana=1.42,Tul=1.36).get(c['w'],1.5),0,dict(Ana=1.52,Tul=1.45).get(c['w'],1.62),L); camara(2.75,.965,int(780*q),int(1040*q))
    else: letras(c['w'],dict(Ana=2.35,Tul=2.1,Brillo=3.1,Vuelo=3.1,Noche=3.3)[c['w']],0,dict(Ana=.86,Tul=.86).get(c['w'],1.02),L,.06); camara(2.6,.90,int(1600*q),int(760*q))
    a=.82 if P else 2.08
    if k=='cuadros': maceta(-a,-.42,.2*s,.32*s); palma(-a,-.42,.31*s,11,.6*s,11)
    if k=='satinado':
        maceta(-a-.05,-.4,.19*s,.34*s); palma(-a-.05,-.4,.33*s,8,.5*s,21)
        if not P: puerta(1.92,1.05,2.05)
    if k=='estampado': maceta(a,-.38,.22*s,.3*s); palma(a,-.38,.3*s,12,.62*s,31); maceta(a-.36*s,-.5,.11*s,.17*s); 
    if k=='tul':
        maceta(a,-.4,.19*s,.4*s); palma(a,-.4,.39*s,9,.52*s,41)
        if not P: puerta(-2.85,1.05,2.05,'#C2553F')
    if k=='terciopelo': lamp(-.72 if P else -1.95,1.42 if P else 1.7); maceta(a,-.4,.2*s,.32*s); palma(a,-.4,.31*s,10,.56*s,51)
    o,w=modelo(k,c['alto']); cielo(*c['sky']); area(0,-5.5,3.6,0,0,1,4,26 if k!='terciopelo' else 9,c['sky'][0]); return o,w,c
if __name__=='__main__':
    q=float(sys.argv[1]); spp=int(sys.argv[2]); out=sys.argv[3]; ks=sys.argv[4].split(',') if len(sys.argv)>4 else list(E); vs=sys.argv[5] if len(sys.argv)>5 else 'pl'; os.makedirs(out,exist_ok=True)
    for v in vs:
        for k in ks:
            if os.path.exists(f'{out}/{k}_{v}_B.jpg') and '-f' not in sys.argv: continue
            t=time.time(); o,w,c=monta(k,v,q); js=dict(zip('xyt',pantalla(o,w,c['alto'])))
            # sombra (sin sol) y sol
            m=[]
            z=c['sun']; l=sol(math.radians(z[0]),math.radians(z[1]),*z[2:])
            for n in 'AB':
                l.hide_render=(n=='B'); o.visible_camera=False; rinde(f'{out}/{k}_{v}_{n}.jpg',spp)
                if v=='p':
                    r=sc.render; W,H=r.resolution_x,r.resolution_y; r.resolution_x,r.resolution_y=195,260; o.visible_camera=True; rinde(f'{out}/{k}_{v}_{n}m.png.jpg',40); r.resolution_x,r.resolution_y=W,H
            json.dump(js,open(f'{out}/{k}_{v}.json','w')); print('OK',k,v,round(time.time()-t),js,flush=True)

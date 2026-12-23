import json,os,sys,numpy as np
from PIL import Image
O='./img/e/'; os.makedirs(O,exist_ok=True); F=sys.argv[1]; K=['cuadros','satinado','estampado','tul','terciopelo']; SUN=dict(cuadros=-40,satinado=34,estampado=46,tul=-48,terciopelo=-30); ES={}
for k in K:
    ES[k]={}
    g={}
    for n in 'AB': # cuánto cambia la luz el color de la ropa
        b=np.asarray(Image.open(f'{F}/{k}_p_{n}m.png.jpg').convert('RGB'))/255.; j=json.load(open(f'{F}/{k}_p.json')); H,W=b.shape[:2]
        y0,y1=round(j['t']*H),round(j['y']*H); sp=Image.open(f'./trabajo/{k}.png').resize((round((y1-y0)*Image.open(f'./trabajo/{k}.png').width/Image.open(f'./trabajo/{k}.png').height),y1-y0),Image.LANCZOS); s=np.asarray(sp)/255.; x0=round(j['x']*W-s.shape[1]/2); yy=min(H,y1)
        s=s[:yy-y0]; t=b[y0:yy,x0:x0+s.shape[1]]; m=s[...,3]>.97; X=np.broadcast_to(np.arange(s.shape[1])/s.shape[1]-.5,m.shape)[m]
        g0,g1=[],[]
        for c in range(3):
            u=s[...,c][m]**2; v=t[...,c][m]**2; A=np.stack([u,u*X],1); r=np.linalg.lstsq(A,v,rcond=None)[0]; g0.append(round(float(r[0]),4)); g1.append(round(float(r[1]),4))
        g[n]=(g0,g1)
    # la ropa se tiene que ver bien: se conserva el tono de la luz, pero nunca queda oscura
    (a0,a1),(b0,b1)=g['A'],g['B']; me=lambda q:sum(q)/3
    na=max(1.22,me(a0)*1.08); a0=[round((.55*x/me(a0)+.45)*na,4) for x in a0]; a1=[round(x*.8,4) for x in a1]
    nb=max(.40,me(b0)*1.2); q=max(me(b0),.02); b0=[round((.4*min(2,x/q)+.6)*nb,4) for x in b0]; b1=[round(x*.6,4) for x in b1]; g=dict(A=(a0,a1),B=(b0,b1))
    for v in 'pl':
        if not os.path.exists(f'{F}/{k}_{v}_B.jpg') or not os.path.exists(f'{F}/{k}_{v}.json'): continue
        j=json.load(open(f'{F}/{k}_{v}.json')); im=Image.open(f'{F}/{k}_{v}_A.jpg'); H,cz=(2.75,.965) if v=='p' else (2.6,.90)
        ES[k][v]=dict(x=j['x'],y=j['y'],t=j['t'],**{'as':round(im.width/im.height,4)},yf=round((cz+H/2)/H,4),lado=1 if SUN[k]<0 else -1,a0=g['A'][0],a1=g['A'][1],b0=g['B'][0],b1=g['B'][1])
        for n in 'AB': Image.open(f'{F}/{k}_{v}_{n}.jpg').save(f'{O}{k}_{v}_{n}.webp',quality=80,method=6)
    print(k,g)
open('./escenas.js','w').write('// Medidas de los escenarios: las genera el render, no se editan a mano\nwindow.ESCENAS='+json.dumps(ES)+';\n')
m=[np.asarray(Image.open(f'./trabajo/ex/palma{i}.jpg').convert('L').resize((512,512),Image.LANCZOS)).astype(float) for i in range(3)]; m=[np.clip(a/np.percentile(a,95),0,1)*255 for a in m]; Image.fromarray(np.dstack(m).astype(np.uint8)).save(O+'palma.webp',quality=70,method=6)
for f in os.listdir('./trabajo/ex'):
    if f[:2] in('t_','c_'): Image.open('./trabajo/ex/'+f).save(O+f[:-4]+'.webp',quality=78,method=6)

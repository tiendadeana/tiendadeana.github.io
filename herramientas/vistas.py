# Rehace las vistas previas de WhatsApp (og/ y p/) a partir de datos.js
# pip install pillow fonttools brotli
import json,os,re,subprocess,tempfile
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TM=tempfile.mkdtemp(); W='https://tiendadeana.github.io/'
for n in ('abril','figtree'):
    f=TTFont(f'{R}/f/{n}.woff2'); f.flavor=None; f.save(f'{TM}/{n}.ttf')
D=json.loads(subprocess.check_output(['node','-e',f"global.window={{}};require('{R}/datos.js');console.log(JSON.stringify(window.TIENDA))"]))
C=dict(rosa='#F7A8BE',naranja='#FF8142',lila='#B9A7F0',mostaza='#F7B92B',rojo='#EC4A32',celeste='#78C8DA'); T='#1D0A14'
A=lambda s:ImageFont.truetype(TM+'/abril.ttf',s)
def F(s,w=600):
    f=ImageFont.truetype(TM+'/figtree.ttf',s); f.set_variation_by_axes([w]); return f
def wrap(d,t,f,w):
    o=['']
    for p in t.split():
        if d.textlength((o[-1]+' '+p).strip(),font=f)<=w: o[-1]=(o[-1]+' '+p).strip()
        else: o.append(p)
    return o
def put(c,k,h,x,y):
    i=Image.open(f'{R}/img/n/p/{k}.webp').convert('RGBA'); i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS); X=int(x-i.width/2); m=Image.new('L',c.size); m.paste(i.split()[3].point(lambda v:v*.45),(X+12,y+16)); c.paste('#280A16',(0,0),m.filter(ImageFilter.GaussianBlur(9))); c.paste(i,(X,y),i)
os.makedirs(R+'/og',exist_ok=True)
# og/tienda.jpg es una foto de la portada (no se rehace aquí)
MU=dict(rosa='t_rosa',naranja='t_coral',lila='t_lila',mostaza='t_ocre',rojo='t_rojo',celeste='t_turq')
i=Image.open(f'{R}/img/e/t_coral.webp').convert('RGB').crop((0,0,480,480)).resize((192,192),Image.LANCZOS); d=ImageDraw.Draw(i); d.text((99,97),'A',font=A(176),fill='#7A2F22',anchor='mm'); d.text((96,92),'A',font=A(176),fill='#FBF3E6',anchor='mm'); i.save(R+'/icono.png')
os.system(f'rm -rf {R}/p'); esc=lambda s:s.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')
for r in D['ropa']:
    c=Image.new('RGB',(1200,630),'#FBF6EF'); d=ImageDraw.Draw(c); w=Image.open(f"{R}/img/e/{MU[r['col'][0]]}.webp").convert('RGB').resize((560,700),Image.LANCZOS).crop((0,40,560,670)); c.paste(w,(640,0))
    im=Image.open(f"{R}/img/n/p/{r['k']}.webp"); h=min(570,round(470*im.height/im.width)); put(c,r['k'],h,920,(630-h)//2)
    y=0; L=wrap(d,r['n'],A(74),540); y=300-len(L)*42
    for l in L: d.text((60,y),l,font=A(74),fill=T); y+=80
    d.text((62,y+22),('Talla '+r['tt']) if r['tt'] else 'Tienda de Ana',font=F(36),fill=T); d.text((62,60),'Tienda de Ana',font=A(34),fill=T)
    c.save(f"{R}/og/{r['k']}.jpg",quality=85)
    pr='Consulta el precio' if r['p'] is None else f"${r['p']}"; ta=f"Talla {r['tt']}. " if r['tt'] else ''
    os.makedirs(f"{R}/p/{r['k']}"); u=f"{W}p/{r['k']}/"; ti=esc(f"{r['n']}, {pr}" if r['p'] is not None else r['n']); de=esc(f"{ta}{r['d']}")
    open(f"{R}/p/{r['k']}/index.html",'w').write(f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{ti}</title>
<meta name="description" content="{de}"><meta property="og:type" content="website"><meta property="og:site_name" content="Tienda de Ana"><meta property="og:title" content="{ti}"><meta property="og:description" content="{de}"><meta property="og:url" content="{u}">
<meta property="og:image" content="{W}og/{r['k']}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="1;url=../../#{r['k']}"><script>location.replace('../../#{r['k']}')</script></head><body><a href="../../#{r['k']}">Ver {esc(r['n'])}</a></body></html>''')
print('og',len(os.listdir(R+'/og')))

# estampas de modelo para sombra/reflejo + azulejo hidráulico
from PIL import Image,ImageDraw
import os
R='./img/n/p/'
for k in ['cuadros','estampado','satinado','tul','terciopelo']:
    Image.open(R+k+'.webp').convert('RGBA').save(f'{k}.png'); print(k,Image.open(f'{k}.png').size)
S=1024; q=S//2
C=dict(crema=(236,222,198),barro=(176,74,48),verde=(38,92,84),ocre=(214,146,58))
def loseta():
    s=4*q; im=Image.new('RGB',(s,s),C['crema']); d=ImageDraw.Draw(im); m=s/2
    # cuartos de círculo en las esquinas y flor central
    for x,y in ((0,0),(s,0),(0,s),(s,s)):
        for r,c in ((.47,'verde'),(.41,'crema'),(.36,'barro'),(.2,'crema'),(.13,'ocre')): d.ellipse((x-r*s,y-r*s,x+r*s,y+r*s),fill=C[c])
    import math
    for i in range(8):
        a=i*math.pi/4; p=Image.new('L',(s,s),0); g=ImageDraw.Draw(p); L=.235 if i%2==0 else .16
        g.ellipse((m-.035*s,m-L*s,m+.035*s,m-.03*s),fill=255); p=p.rotate(math.degrees(a),center=(m,m)); im.paste(C['verde' if i%2==0 else 'barro'],(0,0),p)
    d.ellipse((m-.045*s,m-.045*s,m+.045*s,m+.045*s),fill=C['ocre'])
    return im.resize((q,q),Image.LANCZOS)
t=loseta(); im=Image.new('RGB',(S,S)); [im.paste(t,(x*q,y*q)) for x in (0,1) for y in (0,1)]
d=ImageDraw.Draw(im)
for i in (0,q,S-1): d.line((i,0,i,S),fill=(150,130,110),width=4); d.line((0,i,S,i),fill=(150,130,110),width=4)
im.save('loseta.png')

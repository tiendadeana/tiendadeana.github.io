# Quita el fondo a una foto y la deja lista para la tienda.
# pip install rembg onnxruntime pymatting pillow
# uso: python3 herramientas/foto.py foto.jpg clave
import sys,os
import numpy as np
from PIL import Image,ImageFilter
from rembg import new_session,remove
from pymatting import estimate_foreground_ml
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src,k=sys.argv[1:3]
im=Image.open(src).convert('RGB'); im.thumbnail((1400,1800))
a=np.asarray(remove(im,session=new_session('isnet-general-use'),only_mask=True)).astype(np.float64)/255
fg=estimate_foreground_ml(np.asarray(im).astype(np.float64)/255,a)
o=Image.fromarray((np.dstack([fg,a]).clip(0,1)*255).astype(np.uint8)); y,x=np.where(a>.08); o=o.crop((x.min(),y.min(),x.max()+1,y.max()+1))
for suf,w,h,q in (('',700,1200,82),('-s',360,560,78)):
    e=min(w/o.width,h/o.height); i=o.resize((round(o.width*e),round(o.height*e)),Image.LANCZOS)
    if e>1.15: i=i.filter(ImageFilter.UnsharpMask(1.6,60,2))
    i.save(f'{R}/img/n/p/{k}{suf}.webp',quality=q,method=5); print(k+suf,i.size)

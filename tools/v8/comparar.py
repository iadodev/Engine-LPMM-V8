"""Métricas de enquadramento e pranchas de revisão. Sem nota automática de aprovação."""
import sys,shutil,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
root=Path('benchmarks')
version=int(sys.argv[1])
folder=root/f'rodada-{version}'
references=root/'referencias'
shots=json.loads((references/'shots.json').read_text(encoding='utf8'))
def array(im):return np.asarray(im.resize((90,160))).astype('float64')
def measure(img):
    lum=array(img)@[.2126,.7152,.0722]
    edges=np.hypot(*np.gradient(lum))
    footprint=edges/np.maximum(edges.sum(),1)
    y,x=np.indices(footprint.shape)
    return np.array([lum.mean(),lum.std(),(x*footprint).sum()/90,(y*footprint).sum()/160,edges.mean()])
def metrics(ref,frames):
    a=measure(ref);b=measure(frames[1])
    drift=np.linalg.norm(a[2:4]-b[2:4])
    delta=np.abs(array(ref)-array(frames[1])).mean()
    motion=np.abs(array(frames[0])-array(frames[-1])).mean()
    return dict(desvio_luz=round(b[0]-a[0],2),desvio_contraste=round(b[1]-a[1],2),desvio_centro_de_bordas=round(drift,4),erro_rgb=round(delta,3),mudanca_extremos=round(motion,3))
def sheet(images,width=180,height=320,cols=2):
    canvas=Image.new('RGB',(width*cols,height*((len(images)+cols-1)//cols)))
    for j,im in enumerate(images):canvas.paste(im.resize((width,height),Image.Resampling.LANCZOS),(j%cols*width,j//cols*height))
    return canvas
all_metrics=[]
for k,shot in enumerate(shots):
    i=k+1;d=references/f'{i:02}';sub=d/f'v{version}';sub.mkdir(exist_ok=True)
    src=d/f"k{shot['frame']:02}.jpg"
    shutil.copyfile(src,d/'referencia.jpg')
    ref=Image.open(src).convert('RGB')
    imgs=[Image.open(folder/f'{i}-{f}.bmp').convert('RGB') for f in [0,3,5]]
    imgs[1].save(sub/'render.png')
    sheet([ref,imgs[1]],360,640).save(sub/'comparacao.jpg',quality=94)
    sheet([ref,*imgs],270,480,4).save(sub/'movimento.jpg',quality=93)
    m=metrics(ref,imgs);all_metrics.append(dict(id=i,**m))
    (sub/'metricas.json').write_text(json.dumps(m,indent=2))
    if not k%5:
        page=Image.new('RGB',(928,5*317),(23,27,34))
        draw=ImageDraw.Draw(page)
    y=k%5*317
    page.paste(sheet([ref,imgs[1],imgs[0],imgs[-1]],166,295,4),(0,y+19))
    draw.text((3,y+2),f"{i:02}   ORIGINAL {shot['time']} s                   V{version} CENTRO                      INICIO                             FIM",fill='white')
    import textwrap
    draw.multiline_text((676,y+22),textwrap.fill(shot['objective'],36)+'\n\n'+'\n'.join(f'{key} {float(v):.3f}' for key,v in m.items()),fill='white',spacing=5)
    if k%5==4:page.save(folder/f'painel-{i//5}.jpg',quality=90)
(folder/'metricas.json').write_text(json.dumps(all_metrics,indent=2))
print('Comparações',len(all_metrics))

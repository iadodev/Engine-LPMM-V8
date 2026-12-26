"""Inspeção rápida com PTS reais. Usa somente os pacotes intra VP9."""
from referencias import files, write
import av, numpy as np
from PIL import Image,ImageDraw
import json, subprocess as sp, sys

for i,src,d in files():
    if (d/'tempos.json').exists(): continue
    meta=d/'fonte.json'
    if not meta.exists():
        o=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(src)]))
        o['format']['filename']=src.name
        write(meta,o)
    with av.open(str(src)) as c:
        v=c.streams.video[0]
        v.thread_count=2
        keys=[p for p in c.demux(v) if p.is_keyframe and p.pts is not None]
        tt=np.array([float(p.pts*p.time_base) for p in keys])
        sampled=sorted(set([0,1]+[int(np.argmin(abs(tt-t))) for t in np.linspace(0,tt[-1],15)[1:]]))
        sheet=Image.new('RGB',(128*8,248*2))
        dr=ImageDraw.Draw(sheet)
        times=[]
        for n,index in enumerate(sampled):
            f=keys[index].decode()[0]
            sec=round(tt[index],3)
            times.append(sec)
            img=f.to_image(width=360,height=640)
            img.save(d/f'k{n:02}.jpg',quality=92)
            x,y=n%8*128,n//8*248
            sheet.paste(img.resize((128,228)),(x,y))
            dr.text((x+2,y+228),f'{n}    {sec:g}s',fill='white')
        sheet.save(d/'amostras.jpg',quality=90)
        write(d/'tempos.json',times)
        print(i, len(keys),flush=True)

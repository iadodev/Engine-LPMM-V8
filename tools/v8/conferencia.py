"""Confere se os 75 instantes apresentados ao crítico continuam no MP4 de produção."""
from pathlib import Path
from PIL import Image
import json,subprocess,sys,numpy as np
base=Path(__file__).resolve().parents[2]/'benchmarks'
v=int(sys.argv[1]) if len(sys.argv)>1 else 8
src=base/f'movimento-{v}-1080'
# Três provas a 3 Hz, nos frames locais 0, 3 e 5. No MP4 correspondem a 0, 24 e 40.
select=r"select=eq(mod(n\,48)\,0)+eq(mod(n\,48)\,24)+eq(mod(n\,48)\,40),scale=90:160:flags=area"
raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','2','-i',str(src/'ensaios.mp4'),'-an','-vf',select,'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'])
frames=np.frombuffer(raw,dtype=np.uint8).reshape((75,160,90,3))
records=[]
for i,frame in enumerate(frames):
    k=i//3+1
    f=[0,3,5][i%3]
    with Image.open(base/f'rodada-{v}/{k}-{f}.bmp') as img:
        ref=np.asarray(img.convert('RGB').resize((90,160),Image.Resampling.BOX)).astype(float)
    error=float(np.abs(ref-frame).mean())
    records.append(dict(plano=k,frame=(k-1)*48+8*f,erro_rgb=round(error,3)))
out=dict(amostras=len(records),media_rgb=sum(a['erro_rgb'] for a in records)/len(records),pior=max(records,key=lambda a:a['erro_rgb']),quadros=records)
(src/'conferencia.json').write_text(json.dumps(out,indent=2),encoding='utf8')
print(out['amostras'],'amostras, média',round(out['media_rgb'],3),'pior',out['pior'])

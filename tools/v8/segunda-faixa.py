"""Inspeção de uma segunda faixa de legendas acima do centro, com decodificação local."""
import subprocess as sp, sys, json
from PIL import Image, ImageDraw
from referencias import files
from pathlib import Path
alt="--baixo" in sys.argv
for key,file,d in files():
    if str(key) not in sys.argv[1:]:continue
    out=Path('benchmarks/narrativa')/d.name
    raw=sp.check_output(['ffmpeg','-v','error','-threads','3','-i',str(file),'-an','-vf',f'fps=8,crop=840:146:120:{1282 if alt else 564},scale=144:25,format=gray','-f','rawvideo','-'])
    n=len(raw)//3600
    for k in range(0,n,640):
        page=Image.new('L',(1216,((min(n,k+640)-k+7)//8)*26),255)
        draw=ImageDraw.Draw(page)
        for i in range(k,min(n,k+640)):
            x=i%8*146;y=(i-k)//8*26
            if x==0:draw.text((1,y+5),str(i//8),fill=0)
            page.paste(Image.frombytes("L",(144,25),raw[i*3600:(i+1)*3600]),(x+35,y))
        page.save(out/(('baixo' if alt else 'alto')+f'-{k//8}.png'))
    print(d.name,n,flush=True)

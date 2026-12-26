"""Ficha cronológica das palavras em contraste, para revisão humana de legendas móveis."""
import subprocess as sp, sys
import numpy as np
from PIL import Image, ImageDraw
from referencias import files
from pathlib import Path
for key,file,d in files():
    if str(key) not in sys.argv[1:]:continue
    out=Path('benchmarks/narrativa')/d.name
    out.mkdir(exist_ok=True,parents=True)
    p=sp.Popen(['ffmpeg','-v','error','-threads','3','-i',str(file),'-an','-vf','fps=5,scale=270:480,format=gray','-f','rawvideo','-'],stdout=sp.PIPE)
    crops=[]
    while True:
        b=p.stdout.read(480*270)
        if not b:break
        f=np.frombuffer(b,np.uint8).reshape((480,270))
        l=f[:,31:239]
        black=(l<48)
        white=(l>208)
        edges=(white & (np.roll(black,-2,0)|np.roll(black,2,0)|np.roll(black,2,1)|np.roll(black,-2,1)))
        density=edges.astype(float).sum(1)+1.5*edges[:,76:132].sum(1)
        val=np.convolve(density,np.ones(16),'same')
        y=val[50:430].argmax()+50
        crops.append(Image.fromarray(l[y-15:y+15]).resize((166,24)))
    if p.wait():raise Exception(file)
    for start in range(0,len(crops),600):
        items=crops[start:start+600]
        sheet=Image.new('L',(1700,25*((len(items)+9)//10)),255)
        draw=ImageDraw.Draw(sheet)
        for i,a in enumerate(items):
            if i%10==0:draw.text((0,i//10*25+4),str((i+start)//5),fill=0)
            sheet.paste(a,(30+i%10*167,i//10*25))
        sheet.save(out/('movel-'+str(start//5)+'.png'))
    print(key,len(crops),flush=True)

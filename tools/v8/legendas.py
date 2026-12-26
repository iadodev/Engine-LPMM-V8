from referencias import files,write
from pathlib import Path
from PIL import Image
from scipy.ndimage import maximum_filter,label,find_objects
import subprocess as sp,numpy as np,sys
for i,src,d in files():
    if src.suffix!='.mp4' or (d/'blocos.json').exists():continue
    print(i,flush=True)
    proc=sp.Popen(['ffmpeg','-nostdin','-v','error','-threads','3','-i',str(src),'-vf','fps=10,crop=816:156:132:1250,scale=544:104,format=gray','-f','rawvideo','-'],stdout=sp.PIPE)
    blocks=[];best=None;prev=None;score=0;seq=0
    def keep(im,k):
        global seq
        if im is None:return
        if len(blocks)%18==0:
            globals()['sheet']=Image.new('L',(544,18*104),255)
        sheet.paste(Image.fromarray(np.where(im,0,255).astype(np.uint8)),(0,len(blocks)%18*104))
        blocks.append(round(k*.1,2))
        if len(blocks)%18==0:sheet.save(d/f'ocr{(len(blocks)-1)//18:02}.png')
    start=0
    while True:
        raw=proc.stdout.read(544*104)
        if not raw:break
        a=np.frombuffer(raw,np.uint8).reshape(104,544)
        # Letras brancas com orla de tinta escura. Remove fundos claros conectados à borda.
        mask=(a>185)&maximum_filter(a<55,17)
        mask[:6]=False;mask[-6:]=False
        lab,num=label(mask)
        objs=find_objects(lab)
        ok=np.zeros(num+1,bool)
        for k,(ys,xs) in enumerate(objs,1):
            ok[k]=3<=ys.stop-ys.start<=74 and 2<=xs.stop-xs.start<180 and ys.stop>18 and ys.start<92
        mask=ok[lab]
        if mask.sum()<86:mask[:]=False
        if prev is not None and (mask^prev).sum()>.34*max(1,mask.sum()+prev.sum()):
            keep(best,start)
            start=seq;score=0;best=None
        value=mask.sum()
        if value>score:best=mask;score=value
        prev=mask;seq+=1
    if proc.wait()!=0:raise RuntimeError(src.name)
    keep(best,start)
    if blocks:sheet.save(d/f'ocr{(len(blocks)-1)//18:02}.png')
    write(d/'blocos.json',blocks)
    print(i,len(blocks),flush=True)

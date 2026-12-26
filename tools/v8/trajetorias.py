"""Coleta temporal em torno do recorte sem misturar o original com a renderização."""
from referencias import files,OUT
import json,subprocess as sp
from PIL import Image
shots=json.loads((OUT/'shots.json').read_text(encoding='utf8'))
for i,src,d in files():
    if (d/'trajetoria.jpg').exists(): continue
    sec=shots[i-1]['time']
    raw=sp.check_output(['ffmpeg','-nostdin','-v','error','-threads','2','-ss',str(max(sec-1.125,0)),'-i',str(src),'-an','-vf','fps=4,scale=144:256,tpad=stop_mode=clone:stop=9,tile=9x1','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
    Image.frombytes('RGB',(1296,256),raw).save(d/'trajetoria.jpg',quality=94)
    print(i,flush=True)
for page in range(5):
    panel=Image.new('RGB',(900,800))
    for j in range(5):
        im=Image.open(OUT/f'{page*5+j+1:02d}'/'trajetoria.jpg')
        panel.paste(im.resize((900,160)),(0,j*160))
    panel.save(OUT/f'movimento-fonte-{page+1}.jpg',quality=94)

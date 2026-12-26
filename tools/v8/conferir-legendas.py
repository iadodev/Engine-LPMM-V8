"""Seleciona as linhas de legenda que precisam de leitura adicional."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,re
base=Path('benchmarks/narrativa')
for group in ['01 04 06 12','15 20 24']:
    rows=[]
    for num in group.split():
        d=base/num
        t=json.loads(Path('benchmarks/referencias',num,'blocos.json').read_text())
        lines=(d/'legenda-revista.txt').read_text(encoding='utf8').splitlines()
        seen=set()
        for i,line in enumerate(lines):
            if not re.search(r'incerto|fim da leitura',line,re.I): continue
            start=int(t[int(line.split()[0])]/2)
            end=int(t[int(lines[i+1].split()[0])]/2) if i+1<len(lines) else int(t[-1]/2)
            for k in range(start,end+1):
                file=d/f'movel-{k//60*120}.png'
                if not file.exists() or k in seen:continue
                seen.add(k)
                with Image.open(file) as a:
                    y=k%60*25
                    rows.append((num,a.crop((0,y,a.width,y+25))))
    if rows:
        im=Image.new('L',(1725,25*len(rows)),255)
        draw=ImageDraw.Draw(im)
        for j,(s,r) in enumerate(rows):
            draw.text((0,25*j+4),s,fill=0)
            im.paste(r,(25,25*j))
        im.save(base/('duvidas-'+group[:2]+'.png'))

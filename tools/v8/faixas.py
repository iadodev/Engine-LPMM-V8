"""Folhas de leitura das legendas gravadas na imagem, na ordem dos blocos de OCR."""
from pathlib import Path
import json
from PIL import Image, ImageDraw
root=Path('benchmarks/referencias')
for folder in sorted(root.glob('[0-9][0-9]')):
    if not (folder/'blocos.json').exists(): continue
    times=json.loads((folder/'blocos.json').read_text(encoding='utf-8-sig'))
    out=Path('benchmarks/narrativa')/folder.name
    out.mkdir(parents=True,exist_ok=True)
    page=Image.new('L',(1275,((len(times)+9)//10)*25),255)
    draw=ImageDraw.Draw(page)
    for i,t in enumerate(times):
        if i%18==0: source=Image.open(folder/f'ocr{i//18:02}.png')
        line=source.crop((2,(i%18)*104+10,542,(i%18)*104+94))
        patch=line.resize((122,23),Image.Resampling.LANCZOS)
        x,y=i%10*124,i//10*25
        if x==0: draw.text((1,y+5),str(i),fill=80)
        page.paste(patch,(x+30,y))
        draw.line((x+29,y,x+29,y+24),fill=206)
    page.save(out/'faixas.png')
    print(folder.name,len(times))

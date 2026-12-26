"""Confere todas as faixas e reavalia falas duvidosas localmente, preservando os originais."""
from pathlib import Path
import json,re,subprocess
import numpy as np
from faster_whisper import WhisperModel
from difflib import SequenceMatcher
base=Path('benchmarks/narrativa')
out=Path('benchmarks/integral')
out.mkdir(exist_ok=True,parents=True)
cache=Path.home()/'.cache/huggingface/hub/models--Systran--faster-whisper-base/snapshots'
model=WhisperModel(str(next(cache.iterdir())),device='cpu',compute_type='int8',cpu_threads=2,local_files_only=True)
def sec(t):
    h,m,s=re.split(':',t)
    return 3600*int(h)+60*int(m)+float(s.replace(',','.'))
def clean(t):
    return ' '.join(re.findall(r'\w+',t.lower()))
report=[]
for row in json.loads((base/'corpus.json').read_text(encoding='utf8')):
    id=row['id']
    f=Path('../Videos para treinamento')/row['arquivo']
    data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))
    audio=next((s['codec_name'] for s in data['streams'] if s['codec_type']=='audio'),None)
    obj={'id':id,'source':f.name,'audio':audio,'checked':0,'segments':[]}
    assert bool(audio)==(row['origem']=='Voz'),f.name
    if audio:
        pcm=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ac','1','-ar','16000','-f','f32le','-']),dtype=np.float32)
        srt=(base/id/'transcricao.srt').read_text(encoding='utf8').strip()
        last=0
        for block in re.split(r'\n\s*\n',srt):
            i,t,line=block.split('\n',2)
            a,b=map(sec,t.split(' --> '))
            assert a>=0 and a<b and b<len(pcm)/16000+.25,(id,i,a,b)
            obj['checked']+=1
            if a<last-.03:obj.setdefault('overlaps',[]).append(i)
            last=b
            if '[' not in line: continue
            chunk=pcm[int(max(0,a-.26)*16000):int((b+.26)*16000)]
            result,_=model.transcribe(chunk,language='pt',beam_size=6,initial_prompt=row['titulo'],condition_on_previous_text=False,temperature=0.0)
            alt=' '.join(seg.text.strip() for seg in result)
            obj['segments'].append(dict(i=i,start=a,end=b,text=line,alternative=alt,match=round(SequenceMatcher(None,clean(line),clean(alt)).ratio(),3)))
    report.append(obj)
    (out/'audio.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    print(id,audio,obj['checked'],len(obj['segments']),flush=True)

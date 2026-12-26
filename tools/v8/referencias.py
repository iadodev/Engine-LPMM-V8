"""Leitura local em etapas. Cada arquivo completo é um ponto de retomada."""
from pathlib import Path
import json, sys, subprocess as sp
import numpy as np

KIT = Path(__file__).resolve().parents[2]
OUT = KIT/'benchmarks'/'referencias'
ORIG = KIT.parent/'Videos para treinamento'
IDS = 'gPeewo1JOD0 r5VjIQgbxyw ghmISqCNpU0 Rgt71ZXN-dQ WRF6yZDeMDA RjxoXF4Z-BE iJNMOxuKvKA aKlvL0pZphg s4UX7ZNWXFY s2ZKh01UZng PtHNEI5rIXA cEz1-ySlz0Y yyUC52kaF_g J23lojvQNYA GzG4Y9wHbho 910WubkL-vw niHitC3tfPM oSrHxfppxpY B0G4yyXqXTs ZiFAZ4rUxVQ c5cB2JTgwrY sKarzQzml9E P337IKPsixQ pNxyg0uQgVY PeMdjaJvnR4'.split()

def write(path, data):
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    temp.replace(path)

def files():
    for i,k in enumerate(IDS,1):
        src, = [p for p in ORIG.iterdir() if '['+k+']' in p.name]
        folder=OUT/f'{i:02}'
        folder.mkdir(parents=True,exist_ok=True)
        yield i,src,folder

def ff(src,*args):
    return sp.check_output(['ffmpeg','-nostdin','-v','error','-y','-threads','3','-i',str(src),*map(str,args)])

def features(src):
    x=np.frombuffer(ff(src,'-vn','-ac',1,'-ar',16000,'-f','f32le','-'),np.float32)
    frames=x[:len(x)//800*800].reshape(-1,800)
    rms=np.sqrt(np.mean(frames**2,axis=1))
    db=20*np.log10(rms+1e-8)
    spec=np.abs(np.fft.rfft(frames*np.hanning(800),axis=1))
    flux=np.maximum(0,np.diff(spec,axis=0)).mean(axis=1)
    def peaks(seq):
        times=[]
        for t in np.argsort(-seq):
            if all(abs(t-u)>40 for u in times): times.append(int(t))
            if len(times)==10:break
        return [round((t+1)*.05,2) for t in sorted(times)]
    return dict(transientes=peaks(flux),graves=peaks(spec[:,1:6].sum(1)),nivel_dBFS=[round(float(v),2) for v in np.percentile(db,[10,50,90])],rms_50ms=db.round(1).astype(float).round(1).tolist())

def run(step):
    if step=='fala':
        from faster_whisper import WhisperModel
        cache=Path.home()/'.cache/huggingface/hub/models--Systran--faster-whisper-base/snapshots'
        model=WhisperModel(str(next(cache.iterdir())),device='cpu',compute_type='int8',cpu_threads=3,local_files_only=True)
    for i,src,d in files():
        print(step,i,flush=True)
        meta=d/'fonte.json'
        if not meta.exists():
            o=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(src)]))
            o['format']['filename']=src.name
            write(meta,o)
        o=json.loads(meta.read_text(encoding='utf8'))
        dur=float(o['format']['duration'])
        has=any(s['codec_type']=='audio' for s in o['streams'])
        if step=='fala' and has and not (d/'fala.json').exists():
            seg,_=model.transcribe(str(src),language='pt',beam_size=3,condition_on_previous_text=False,word_timestamps=True)
            write(d/'fala.json',[dict(inicio=round(s.start,2),fim=round(s.end,2),texto=s.text.strip(),palavras=[[round(w.start,2),round(w.end,2),w.word.strip(),round(w.probability,2)] for w in s.words]) for s in seg])
        if step=='som' and has and not (d/'som.json').exists():
            write(d/'som.json',features(src))
        if step=='planos' and not (d/'planos.jpg').exists():
            # Decodifica só quadros-chave para inspecionar o vídeo inteiro com pouca RAM.
            sp.run(['ffmpeg','-v','error','-y','-skip_frame','nokey','-threads','3','-i',str(src),'-an','-vf',f'scale=126:224,fps=16/{dur}:start_time=0:round=up,tpad=stop_mode=clone:stop=16,tile=8x2','-frames:v','1','-q:v','2',str(d/'planos.jpg')],check=True)
        if step=='cortes' and not (d/'ritmo.json').exists():
            raw=ff(src,'-an','-vf','fps=4,scale=72:128:flags=fast_bilinear,format=gray','-f','rawvideo','-')
            a=np.frombuffer(raw,dtype=np.uint8).reshape(-1,128,72).astype(float)
            delta=np.abs(np.diff(a,axis=0)).mean((1,2))
            write(d/'ritmo.json',dict(mudancas=[round((t+1)/4+.125,3) for t,x in enumerate(delta) if x>31 and x==max(delta[max(0,t-2):t+3])],movimento=delta.round(2).tolist()))

if __name__=='__main__':
    for arg in sys.argv[1:]: run(arg)

// Montagem por quadros de renders da LPMM. Cada inserção desloca imagem e som juntos.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cuesAutomaticos,prepararAudio} from '../som/audio.mjs'
function ff(...args){execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'})}
const dir='benchmarks/producao/', out='benchmarks/integral/passeio/'
fs.mkdirSync(out,{recursive:true})
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const base='projects/baia-cinema/render/', files={
  cidade:base+'video.mp4',escada:dir+'travessia.mp4',avenida:dir+'aberto/travessia.mp4',barco:'benchmarks/aceite/navegacao.mp4'
}
const fps=24, cuts=[], cues=[], old=read(base+'sons.json'), {shots}=read(dir+'eventos.json')
const rerender=read('benchmarks/integral/cidade.json')
assert.equal(Object.keys(rerender).length,13)
let clock=0
function cut(id,from,to,facadeStart){
  assert.ok(from<to&&[from,to].every(x=>Number.isInteger(x*fps)))
  // Mantém a linha do tempo de som da cidade e substitui os letreiros antigos.
  if(facadeStart!==undefined){
    const file=dir+'letreiros/fachadas.mp4'
    if(!fs.existsSync(file))throw Error('Gere as fachadas com node tools/v8/letreiros.mjs --render')
    cuts.push({file,from:facadeStart,to:facadeStart+to-from,at:clock})
   }else if(id==='cidade'){
    for(let p=from;p<to;p+=2.5){
      const clip=rerender[p/2.5]??{file:files[id],from:p,to:p+2.5}
      const prev=cuts.at(-1)
      if(prev?.file===clip.file&&prev.to===clip.from)prev.to=clip.to
      else cuts.push({...clip,at:clock+p-from})
    }
  }else cuts.push({file:files[id],from,to,at:clock})
  if(id==='cidade')for(const c of old){
    if(c.em>=from&&c.em<to)cues.push({...c,volume:c.vol,em:clock+(c.em-from),ate:clock+(Math.min(c.ate??to,to)-from)})
  }
  clock+=to-from
}
function ambient(som,length,volume,pan=0){
  cues.push({som,em:clock,ate:clock+length,volume,pan})
}
function sync(i){
  const s=shots[i],c={...s,inicio:clock,fim:clock+s.seconds}
  for(const e of cuesAutomaticos({versao:8,cenas:[c]})){
    if(['passo','sinal_pedestre'].includes(e.som))cues.push({...e,volume:e.vol,ate:Math.min(e.em+.45,c.fim)})
  }
}
cut('cidade',0,22.5)
ambient('sala',7,.075)
sync(0)
cut('escada',0,7)
cut('cidade',22.5,25)
cut('cidade',25,27.5,0)
cut('cidade',27.5,32.5)
ambient('motor',10,.083,-.28)
ambient('passaros',10,.085,.23)
sync(1)
cut('avenida',0,3.25)
cut('escada',10.25,12)
cut('avenida',5,10)
cut('cidade',32.5,35)
cut('cidade',35,37.5,2.5)
cut('cidade',37.5,40)
ambient('agua',7,.21)
ambient('vento',7,.104,.3)
cut('barco',0,7)
cut('cidade',40,50)
assert.equal(clock,74)
assert.equal(cues.filter(x=>x.som==='passo').length,33)
const mp4=out+'video.mp4'
if(!process.argv.includes('--verificar')){
 fs.writeFileSync(out+'cortes.json',JSON.stringify(cuts,null,2))
 const sb={versao:8,titulo:'Passeio na baía',duracao:clock,audio:false,musica:{estilo:'curiosidade',semente:314,volume:.218},sons:{auto:false},cenas:[{inicio:0,fim:clock,sons:cues}]}
 const audio=await prepararAudio({pasta:out,sb,saidaDir:out})
 console.log(audio.resumo)

 const inputs=cuts.flatMap(c=>['-threads','1','-ss',String(c.from),'-t',String(c.to-c.from),'-i',c.file])
 const vf=cuts.map((c,i)=>'['+i+':v]setpts=PTS-STARTPTS,setsar=1[v'+i+'];').join('')+
   cuts.map((c,i)=>'[v'+i+']').join('')+'concat=n='+cuts.length+':v=1:a=0[movie]'
 ff('-filter_complex_threads','1',...inputs,'-i',audio.arquivo,'-filter_complex',vf,'-map','[movie]','-map',cuts.length+':a','-c:v','libx264','-threads','3','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-r','24','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(clock),mp4)
}
const info=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',mp4]))
const [v,a]=info.streams
assert.equal(+v.nb_read_frames,clock*fps)
assert.equal(v.width,1080)
assert.equal(v.height,1920)
assert.equal(a.channels,2)
assert.ok(Math.abs(+v.duration- +a.duration)<1/fps)
fs.writeFileSync(out+'controle.json',JSON.stringify(info,null,2))
console.log(v.nb_read_frames,v.duration,a.duration)
ff('-i',mp4,'-vf','fps=1/2,scale=153:272,tile=8x5','-frames:v','1',out+'folha.jpg')
ff('-ss','3.5','-i',mp4,'-frames:v','1',out+'capa.png')

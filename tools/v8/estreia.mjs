// Montagem vertical preservando os dois filmes de origem e renderizando os três planos novos.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {shot,storyboard} from '../../engine/v8/director.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
import {diagnose,probe} from './diagnostico.mjs'
const dir='benchmarks/cidade/estreia',main='projects/cidade-v8',coast='benchmarks/cidade/orla'
const save=(name,body)=>fs.writeFileSync(dir+'/'+name,typeof body==='string'?body:JSON.stringify(body,null,2))
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const run=(cmd,...args)=>execFileSync(cmd,args,{stdio:'inherit'})
const ff=(...args)=>run('ffmpeg','-hide_banner','-loglevel','error','-xerror','-y',...args)
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
fs.mkdirSync(dir,{recursive:true})
if(fs.existsSync(dir+'/video.mp4'))throw Error('A demonstração existente está protegida')
function interior(x,caption,duration,frames){
 const take=shot(duration,caption)
   .lighting('dia').city({cinematic:false,seed:314,traffic:false,interiors:true,extended:true,doorDelay:.28,doorDuration:.73})
   .keys(frames.map(([t,pos,olha,fov])=>({t,pos,olha,fov})))
   .sound('sala',0,.11)
   .callout(caption,.08,duration-.08,.764,'rodape')
 if(x===16){
   take.actor('cliente','mulher',[16,.252,6.46],'walk',{
     desviar:false,estilo8:{hair:'coque',backpack:true},
     movimentos:[{de:'+0',ate:'+3.5',clip:'walk',para:[16,.252,1.26],desviar:false}]})
     .sound('porta',.28,.23)
   for(let i=0;i<7;i++)take.sound('passo_piso',.165+i*.498,.16)
 }
 const def=take.build()
 Object.assign(def,{vida:false,detalhe:0})
 Object.assign(def.v8,{auto:false,floor:.252})
 def.camera.antiParede=false
 def.ambiente.decoracao=false
 return def
}
const mall=interior(0,'Pela vitrine',1.5,[[0,[-.6,1.84,3.03],[-3.3,1.04,-.57],57],[1.5,[.43,1.56,2.44],[-3.41,1.21,-.512],53]])
const store=interior(16,'Portas abertas!',3.5,[[0,[17.57,2.19,9.48],[16,1.34,5.687],53],[1.75,[16.522,1.87,7.34],[16,1.267,3.51],57],[3.5,[16.531,1.756,3.922],[16.09,1.294,.427],61]])
const clinic=interior(32,'Dentro da farmácia',1.5,[[0,[32.142,1.688,3.401],[33.378,1.45,-1.35],62],[1.5,[31.873,1.546,2.729],[32.4,1.41,-2.16],61]])
const board=storyboard('Uma volta pelas lojas',mall,store,clinic)
Object.assign(board,{diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:false,desempenho:{perfil:'alto'}})
const issues=diagnose(board)
if(issues.length)throw Error(issues.join('\n'))
save('storyboard.json',board)
run(process.execPath,'tools/validar.mjs',dir)
const pack=dir+'/lojas.mmcena'
run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',pack)
const shops=dir+'/lojas.mp4'
run(rust,'video',pack,shops,'1080','1920','--encoder','libx264')
// Os cortes de imagem são em quadros inteiros. A trilha inteira é sintetizada numa só passagem.
const city=read(main+'/storyboard.json'),sea=read(coast+'/storyboard.json')
const reels=[city,sea,board],clips=[[0,0,2],[1,0,4],[0,2,6],[2,0,1],[0,6,7],[2,1,2],[0,7,8],[2,2,3],[0,8,12]]
const flat={...city,cenas:[],duracao:0}
const cuts=[],edl=[],cues=[]
let offset=0
function srt(t){
 return new Date(Math.round(t*1000)).toISOString().substring(11,23).replace('.',',')
}
for(const [id,a,b] of clips){
 const scenes=reels[id].cenas
 const start=scenes.slice(0,a).reduce((s,v)=>s+v.dur,0)
 let duration=0
 for(const c of scenes.slice(a,b)){
   const t=offset+duration
   cues.push((cues.length+1)+'\n'+srt(t+.08)+' --> '+srt(t+c.dur-.1)+'\n'+c.nota)
   duration+=c.dur
   flat.cenas.push(c)
 }
 edl.push({source:['cidade','orla','lojas'][id],start,duration,offset})
 cuts.push('['+id+':v]trim=start_frame='+Math.round(start*24)+':end_frame='+Math.round((start+duration)*24)+',setpts=PTS-STARTPTS[c'+cuts.length+']')
 offset+=duration
}
flat.duracao=offset
save('montagem.json',edl)
save('trilha.json',flat)
save('legendas.srt',cues.join('\n\n')+'\n')
const {sb}=prepararStoryboard(flat)
const audio=await prepararAudio({pasta:resolve(dir),sb,saidaDir:resolve(dir)})
if(!audio.arquivo||offset!==45)throw Error('Montagem sem som ou com tempo divergente '+offset)
const filter=cuts.join(';')+';'+cuts.map((_,i)=>'[c'+i+']').join('')+'concat=n='+cuts.length+':v=1:a=0[out]'
const final=dir+'/demonstracao.mp4'
ff('-threads','2','-i',main+'/render/video.mp4','-threads','2','-i',coast+'/orla.mp4','-threads','2','-i',shops,'-i',audio.arquivo,
 '-filter_complex',filter,'-map','[out]','-map','3:a','-c:v','libx264','-crf','15','-preset','veryfast','-threads','4','-c:a','aac','-b:a','192k','-t',String(offset),'-movflags','+faststart',final)
const info=probe(final,offset)
if(info.frames!==1080||info.channels!==2)throw Error('Vídeo fora do padrão')
ff('-i',final,'-f','null','-')
ff('-i',final,'-vf','fps=1,scale=126:224,tile=9x5','-frames:v','1','-q:v','2',dir+'/filme.jpg')
ff('-i',shops,'-vf','fps=2,scale=160:284,tile=7x2','-frames:v','1','-q:v','2',dir+'/interiores.jpg')
ff('-ss','1.4','-i',final,'-frames:v','1',dir+'/capa.png')
save('controle.json',{...info,shots:flat.cenas.length,events:read(dir+'/sons.json').length})
fs.renameSync(final,dir+'/video.mp4')
console.log(info)

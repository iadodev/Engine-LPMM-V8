import {parcelFlight,delivery,collect} from './cais.mjs'
import {deckHeight} from '../../engine/v8/art/pier.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {shot,storyboard} from '../../engine/v8/director.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
import {probe,diagnose} from './diagnostico.mjs'
const dir='benchmarks/cidade/cinema'+(process.argv.includes('--previa')?'/provas':'')
fs.mkdirSync(dir,{recursive:true})
const preview=process.argv.includes('--previa')
const reuse=process.argv.includes('--reutilizar-inicio')&&!preview
const run=(bin,...a)=>execFileSync(bin,a,{stdio:'inherit'})
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const seq=[
 ['Entre o mar e a serra','dia',[29,34,41],[21,31,33],[-5,9,-12],[-7,9,-14],62,'vento'],
 ['O mirante','dia',[4.33,22.3,-25.17],[-2.3,24.09,-25.943],[0,21.753,-41],[0,21.94,-41],56,'vento'],
 ['No alto da escadaria','dia',[-25.73,8.6,-12.2],[-23.4,7.457,-17.8],[-24,7.6,-27],[-24,7.16,-28],65,'vento'],
 ['Boca do túnel','dia',[-46.56,8.627,11.017],[-46.84,8.026,3.087],[-47,8.19,-9],[-47,7.61,-17],61,'motor'],
 ['O sobe e desce da avenida','dia',[3.129,4.38,8.348],[-3.519,4.226,8.042],[-19,3.13,8],[-22,4.128,8],61,'motor'],
 ['Casa na encosta','dia',[-9.7,13.11,15.16],[-13.52,12.76,13.836],[-16,6.628,0],[-16,6.455,0],66,'vento'],
 ['Chegada pelo portão','dia',[-20.064,5.692,8.067],[-19.387,5.116,6.151],[-18.908,4.935,4.354],[-18.472,4.874,1.38],78,'porta'],
 ['Degraus sob a água','dia',[-16.72,8.109,5.047],[-15.416,7.514,4.981],[-13.991,3.468,2.887],[-13.66,3.507,2.691],76,'agua'],
 ['Sala e cozinha','dia',[-18.796,5.035,-.381],[-17.961,4.861,-.038],[-15.341,4.712,-2.248],[-15.012,4.693,-2.286],76],
 ['No andar de cima','dia',[-16.451,8.051,-.545],[-15.168,7.927,-.619],[-13.673,7.639,-2.564],[-14.024,7.658,-2.187],72],
 ['Rua das lojas','dia',[-2.136,5.824,11.812],[.882,5.383,11.693],[0,3.724,4],[.118,3.522,4],81,'motor'],
 ['A coleção de verão','dia',[2.316,1.756,5.845],[3.62,1.682,5.769],[3.095,1.628,2.891],[3.118,1.594,2.795],73],
 ['Do cabide ao balcão','dia',[.14,1.907,3.317],[.832,1.777,2.408],[2.355,1.475,-.652],[2.645,1.534,-.797],77,'tecido'],
 ['Mercado da praça','dia',[16.048,2.076,3.883],[16.338,1.826,3.014],[17.982,1.425,.028],[18.359,1.448,-.186],76],
 ['Farmácia da avenida','dia',[31.159,3.285,11.596],[32.831,2.898,11.352],[32.015,2.824,4.424],[32.039,2.797,4.565],82,'motor'],
 ['Entre as palmeiras','tarde',[-3.125,2.455,51.76],[-.225,2.07,51.139],[-2.618,1.26,47.18],[.559,1.18,47.185],55,'agua'],
 ['Voo sobre a marina','tarde',[.55,23,83.4],[36.75,20.84,83.3],[-9.62,12.64,63.6],[27.88,10.94,63.6],52,'motor'],
 ['Encomenda expressa','tarde',[15.653,3.817,60.106],[20.307,2.844,59.757],[14.869,2.633,56.623],[17.944,1.432,56.368],57,'agua'],
 ['Recebido!','tarde',[19.384,2.362,59.375],[17.066,2.142,59.345],[17.891,1.487,56.417],[17.819,1.809,56.471],51,'agua'],
 ['Última luz na baía','tarde',[24.975,5.12,80.133],[22.257,6.882,83.753],[16.739,3.386,67],[17.696,3.167,66.61],57,'agua']
]
const dur=2.5,fps=24,report=parcelFlight(dur)
fs.writeFileSync(dir+'/contatos.json',JSON.stringify(report,null,2))
function take([name,light,from,to,look,end,fov,cue],i){
 const practicals={3:'tunel',6:'portao',8:'sala',9:'quarto',11:'vitrine',12:'loja',13:'mercado'}[i]
 const p=shot(dur,name).city({practicals,seed:314,traffic:true,trafficPhase:i===6?7.893:i===4?4.2:i===10?4.5:0,extended:true,interiors:true,cinematic:true}).lighting(light)
  .keys([{t:0,pos:from,olha:look,fov},{t:dur,pos:to,olha:end,fov}])
 if(!cue)p.sound('sala',0,.107)
 if(cue)p.sound(cue,cue==='porta'?.33:0,.158)
 if(i===2)p.actor('morador','homem',[-23.597,5.079,-23.355],'wave',{giro:-14,corpo8:false,estilo8:{beard:true}})
 if(i===8)p.actor('anfitria','mulher',[-15.023,3.64,-3.207],'wave',{giro:-37,corpo8:false,overrides:{top:{color:'#f0b641'},bottom:{color:'#173441',type:'pants'},face:{glasses:true},hair:{style:'bun',color:'#573d36'}}})
 if(i===12)p.actor('cliente','mulher',[1.532,.252,-.443],'idle',{giro:27,corpo8:false,overrides:{top:{color:'#18777e',sleeves:'long'},bottom:{color:'#e8bb77',type:'pants'},hair:{style:'bun',color:'#632b1e'},skin:'#a66341'}})
 if(i===10||i===13||i===15){
   const beach=i===15,x=beach?-2.618:i===13?17.077:-1.529,z=beach?47.163:i===13?-1.706:4.943
   const y=beach?.14:.252
   const to=i===13?[17.236,y,.96]:[x+3.177,y,z]
   p.actor('visitante',i===13?'velhinho':'mulher',[x,y,z],'walk',{desviar:false,giro:i===13?0:90,overrides:i===13?{top:{color:'#396981'},face:{glasses:false},skin:'#cf956e'}:{},estilo8:i===13?{body:1.034}:{hair:'coque',backpack:true},movimentos:[{de:'+0',ate:'+'+dur,clip:'walk',para:to,desviar:false}]})
   if(!beach)for(let j=0;j<5;j++)p.sound('passo_piso',.128+.48*j,.102)
 }
 if(i===12||i===13){
   p.actor('atendente','homem',[i===12?-.053:15.75,.252,-3.32],'idle',{estilo8:{glasses:true,beard:true}})
 }
 if(i===14)p.actor('farmaceutico','homem',[32.55,.252,5.047],'wave',{desviar:false,overrides:{top:{color:'#faf9ec',sleeves:'long'},face:{glasses:true},bottom:{color:'#136052'},skin:'#a56847'}})
 if(i===16)p.model('correio','seaplane',[-9.75,13.573,63.551],{speed:15,climb:-.68,bank:-.097}).sound('vento',0,.121)
 if(i===16)p.trackLinear({pos:from,olha:look,fov},{pos:to,olha:end,fov})
 if(i===17)delivery(p,report)
 if(i===18)collect(p,report)
 if(i===17)p.keys([
   {t:0,pos:from,olha:look,fov},
   {t:.61,pos:[17.768,3.834,60.526],olha:[16.298,2.308,56.623],fov:58},
   {t:1.36,pos:[19.812,3.311,60.042],olha:[17.722,1.511,56.441],fov:57},
   {t:dur,pos:to,olha:end,fov:54}
 ])
 if(i===18)p.keys([
   {t:0,pos:from,olha:look,fov},
   {t:.86,pos:[18.394,1.642,58.507],olha:[17.889,1.194,56.526],fov:47},
   {t:1.23,pos:[17.914,1.766,58.691],olha:[17.873,1.308,56.546],fov:48},
   {t:1.865,pos:[17.381,2.026,59.019],olha:[17.836,1.796,56.443],fov:49},
   {t:dur,pos:to,olha:end,fov:51}
 ])
 const def=p.build()
 if(i===17)def.v8.walls.push(report.crate,report.belt)
 Object.assign(def.v8,{auto:false,floor:[17,18].includes(i)?deckHeight:i===15?.14:.252})
 Object.assign(def,{detalhe:0,vida:false})
 Object.assign(def.ambiente,{nuvens:false,decoracao:false,sol:false,horizonte:false})
 def.camera.antiParede=false
 return def
}
const board=storyboard('Entre o mar e a serra',...seq.map(take))
Object.assign(board,{diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:{estilo:'curiosidade',volume:.226}})
board.desempenho={perfil:'alto'}
const errors=diagnose(board)
if(errors.length)throw Error(errors.join('\n'))
const write=(path,data)=>fs.writeFileSync(path,JSON.stringify(data,null,2))
if(reuse){
 for(let i=0;i<16;i+=4){
   const path=dir+'/parte'+i
   const part=JSON.parse(fs.readFileSync(path+'/storyboard.json','utf8'))
   const expected={...board,cenas:board.cenas.slice(i,i+4)}
   if(JSON.stringify(part)!==JSON.stringify(expected))throw Error('Storyboard anterior diferente em '+path)
   const video=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams',path+'/imagem.mp4'])).streams[0]
   if(video.width!==1080||video.height!==1920||video.codec_name!=='h264'||+video.nb_frames!==240||video.avg_frame_rate!=='24/1')
     throw Error('Bloco não reutilizável em '+path)
 }
}
write(dir+'/storyboard.json',board)
run(process.execPath,'tools/validar.mjs',dir)
const master=dir+'/video.mp4',total=dur*seq.length
const clips=[]
const first=preview&&process.argv.includes('--coleta')?16:preview&&process.argv.includes('--marina')?12:0
for(let i=first;i<seq.length;i+=4){
 const path=dir+'/parte'+i
 fs.mkdirSync(path,{recursive:true})
 const clip=path+'/imagem.mp4',pkg=path+'/cidade.mmcena'
 const sub=structuredClone(board)
 sub.cenas=sub.cenas.slice(i,i+4)
 if(preview)sub.formato.fps=4
 clips.push("file 'parte"+i+"/imagem.mp4'")
 if(reuse&&i<16){console.log('Reutilizado com storyboard idêntico',clip);continue}
 write(path+'/storyboard.json',sub)
 
 run(process.execPath,'tools/exportar-cena.mjs',path,'--binario','--saida',pkg)
 if(preview){
   run(rust,'desenhar-varios',pkg,'360','640',...sub.cenas.flatMap((_,j)=>[0,4,8].map((f,k)=>j+':'+f+':'+dir+'/p'+((i+j)*3+k)+'.bmp')))
   if(i===16)run(rust,'desenhar-varios',pkg,'360','640',...[1,2].flatMap(j=>Array.from({length:10},(_,f)=>j+':'+f+':'+dir+'/grip'+((j-1)*10+f)+'.bmp')))
 }else run(rust,'video',pkg,clip,'1080','1920','--encoder','libx264')
}
if(preview){
 run('ffmpeg','-v','error','-y','-i',dir+'/grip%d.bmp','-vf','scale=216:384,tile=5x4','-frames:v','1','-q:v','2',dir+'/coleta.jpg')
 for(let i=first/4;i<seq.length/4;i++)run('ffmpeg','-v','error','-y','-start_number',String(12*i),'-i',dir+'/p%d.bmp','-vf','scale=240:426,tile=6x2','-frames:v','1','-q:v','2',dir+'/esboco'+i+'.jpg')
}else{
 const {sb}=prepararStoryboard(board)
 const audio=await prepararAudio({pasta:resolve(dir),sb,saidaDir:resolve(dir)})
 fs.writeFileSync(dir+'/lista.txt',clips.join('\n'))
 run('ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',dir+'/lista.txt','-i',audio.arquivo,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-movflags','+faststart','-t',String(total),master)
 run('ffmpeg','-v','error','-y','-xerror','-i',master,'-vf','fps=2/5,scale=261:464,tile=4x5','-frames:v','1','-q:v','2',dir+'/filme.jpg')
 run('ffmpeg','-v','error','-y','-ss','3.75','-i',master,'-frames:v','1','-q:v','2',dir+'/capa.jpg')
 const stamp=t=>new Date(t*1000).toISOString().slice(11,23).replace('.',',')
 fs.writeFileSync(dir+'/capitulos.srt',seq.map(([title],i)=>[i+1,stamp(i*dur)+' --> '+stamp((i+1)*dur),title,''].join('\n')).join('\n'))
 const info=probe(master,total)
 if(info.frames!==fps*total)throw Error('Contagem incorreta')
 write(dir+'/controle.json',info)
 console.log(info)
}

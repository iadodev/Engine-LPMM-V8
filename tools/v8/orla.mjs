// Quatro planos da extensão do mapa em um projeto independente.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {shot,storyboard} from '../../engine/v8/director.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
import {probe,diagnose} from './diagnostico.mjs'
const dir='benchmarks/cidade/orla'
fs.mkdirSync(dir,{recursive:true})
function take(name,light,from,to,look,end,cue,fov=54){
 const p=shot(2.5,name).city({cinematic:false,seed:314,traffic:true,extended:true}).lighting(light)
  .keys([{t:0,pos:from,olha:look,fov},{t:2.5,pos:to,olha:end,fov}])
  .sound(cue,0,.17).build()
 Object.assign(p,{detalhe:0,vida:false})
 Object.assign(p.ambiente,{nuvens:true,decoracao:false})
 p.camera.antiParede=false
 return p
}
const board=storyboard('Do mirante ao mar',
 take('Do Cristo à avenida','amanhecer',[-5,25,-59],[-10,28,-56],[0,20.4,-41],[0,19.8,-40],'vento',61),
 take('Pela serra','dia',[-46.8,2.3,7],[-46.97,2.14,-3],[-47,2.43,-6],[-47,2.24,-21],'motor',65),
 take('Entre a ponte e o viaduto','dia',[75,13,27],[63,9,22],[56,1.3,8],[51,1.6,8],'vento',57),
 take('Até o mar','tarde',[23,5.5,88],[18,4.3,86],[16,3.4,70],[18.6,3.1,72],'agua',57))
Object.assign(board,{diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:{estilo:'curiosidade',volume:.25}})
board.desempenho={perfil:'alto'}
const errors=diagnose(board)
if(errors.length)throw Error(errors.join('\n'))
const preview=process.argv.includes('--previa'),master=dir+'/orla.mp4'
if(!preview&&fs.existsSync(master))throw Error('Filme já entregue em '+master)
const write=()=>fs.writeFileSync(dir+'/storyboard.json',JSON.stringify(board,null,2))
const pkg=dir+(preview?'/esboco':'/orla')+'.mmcena'
const run=(bin,...a)=>execFileSync(bin,a,{stdio:'inherit'})
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
write()
run(process.execPath,'tools/validar.mjs',dir)
try{
 if(preview){board.formato.fps=2;write()}
 run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',pkg)
}finally{board.formato.fps=24;write()}
if(preview){
 run(rust,'desenhar-varios',pkg,'360','640',...board.cenas.flatMap((_,i)=>[0,2,4].map((f,j)=>i+':'+f+':'+dir+'/p'+(i*3+j)+'.bmp')))
 run('ffmpeg','-v','error','-y','-i',dir+'/p%d.bmp','-vf','scale=180:320,tile=6x2','-frames:v','1','-q:v','2',dir+'/esboco.jpg')
}else{
 const {sb}=prepararStoryboard(board)
 const audio=await prepararAudio({pasta:resolve(dir),sb,saidaDir:resolve(dir)})
 const silent=dir+'/imagem.mp4'
 run(rust,'video',pkg,silent,'1080','1920','--encoder','libx264')
 run('ffmpeg','-v','error','-y','-i',silent,'-i',audio.arquivo,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-movflags','+faststart','-t','10',master)
 run('ffmpeg','-v','error','-y','-xerror','-i',master,'-vf','fps=2,scale=144:256,tile=5x4','-frames:v','1','-q:v','2',dir+'/filme.jpg')
 const info=probe(master,10)
 if(info.frames!==240)throw Error('Contagem incorreta')
 fs.writeFileSync(dir+'/controle.json',JSON.stringify(info,null,2))
 console.log(info)
}

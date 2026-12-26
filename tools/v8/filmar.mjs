// Master compacto de movimento e 25 MP4 com trilhas recortadas em tempos de amostra.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {prepararAudio} from '../som/audio.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'
const source=Number(process.argv[2]||8)
const full=process.argv.includes('--full')
const remix=process.argv.includes('--remix')
const root='benchmarks/movimento-'+source+(full?'-1080':'')
const board=JSON.parse(fs.readFileSync('benchmarks/rodada-'+source+'/storyboard.json'))
const fps=full?24:12,width=full?1080:360,height=full?1920:640,count=board.cenas.length
if(count!==25||board.cenas.some(c=>c.dur!==2))throw Error('O montador exige 25 planos de dois segundos')
board.formato.fps=fps
board.sons={auto:false}
const chute=board.cenas[14]
if(source===3&&chute.v8.set[0].model==='paraquedas'){
  chute.v8.set[0].gomas=true
  chute.camera.de.olha=[0,.13+10,-.12]
  chute.camera.para.olha=[0,.13+10,-.12]
}
const pkg=root+'/filme.mmcena', silent=root+'/imagem.mp4', master=root+'/ensaios.mp4'
fs.mkdirSync(root,{recursive:true})
const backup=root+'/mix-anterior'
if(fs.existsSync(master)&&!remix)throw Error('Montagem existente. Use --remix só para trocar o áudio ou gere outra rodada.')
if(remix){
  if(!fs.existsSync(silent)||!fs.existsSync(master))throw Error('Faltam faixas para a remixagem.')
  fs.mkdirSync(backup,{recursive:true})
  for(const name of fs.readdirSync(root).filter(n=>/^(?:\d\d\.mp4|ensaios\.mp4|sons\.json|controle\.json)$/.test(n))){
    if(!fs.existsSync(backup+'/'+name))fs.copyFileSync(root+'/'+name,backup+'/'+name)
  }
}
const input=JSON.stringify(board,null,2)
if(fs.existsSync(root+'/storyboard.json')&&fs.readFileSync(root+'/storyboard.json','utf8')!==input)throw Error('Já existe uma montagem com outro storyboard.')
fs.writeFileSync(root+'/storyboard.json',input)
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const {sb}=prepararStoryboard(board)
const music=await prepararAudio({pasta:resolve(root),sb,saidaDir:resolve(root)})
if(!music.arquivo)throw Error('Efeitos ausentes')
console.log(music.resumo)
const tool=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
if(!fs.existsSync(silent)){
  run(process.execPath,'tools/exportar-cena.mjs',root,'--binario','--saida',pkg)
  run(tool,'desenhar',pkg,'14',String(fps),root+'/tecido.bmp','360','640')
  run(tool,'video',pkg,silent,String(width),String(height),'--encoder','libx264')
}
function inspect(file,seconds){
 const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams',file]))
 const [v,a]=streams
 if(+v.nb_frames!==seconds*fps||v.width!==width||v.height!==height||Math.abs(+v.duration-seconds)>.01||!a||a.channels!==2||Math.abs(a.duration-seconds)>.03)throw Error('Quadros ou som inválidos em '+file)
 return {file,width,height,fps,frames:+v.nb_frames,duration:+v.duration,audio:+a.duration}
}
run('ffmpeg','-y','-v','error','-i',silent,'-i',music.arquivo,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-movflags','+faststart','-t',String(count*2),master)
const report=[inspect(master,count*2)]
for(let i=0;i<count;i++){
 const file=root+'/'+String(i+1).padStart(2,'0')+'.mp4'
 const clip=remix&&fs.existsSync(file)
 const input=clip?['-i',file]:['-ss',String(i*2),'-i',silent]
 const video=clip?['-c:v','copy']:['-c:v','libx264','-crf','16','-preset','veryfast']
 const temp=file.replace('.mp4','.novo.mp4')
 run('ffmpeg','-y','-v','error',...input,'-ss',String(i*2),'-i',music.arquivo,'-map','0:v','-map','1:a',...video,'-c:a','aac','-movflags','+faststart','-t','2',temp)
 inspect(temp,2)
 fs.renameSync(temp,file)
 report.push(inspect(file,2))
}
run('ffmpeg','-v','error','-xerror','-i',master,'-f','null','-')
fs.writeFileSync(root+'/controle.json',JSON.stringify(report,null,2))
console.log(master,report.length-1,'planos conferidos')

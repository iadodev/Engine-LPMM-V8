import fs from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
import {probe} from './diagnostico.mjs'
export async function renderShort({dir,board,times,name,base}){
if(!Array.isArray(times)||times.length!==board.cenas.length||times.some((t,i)=>!Number.isFinite(t)||t<board.cenas[i].inicio||t>=board.cenas[i].fim))throw Error('Informe uma amostra dentro de cada plano')
if(!Number.isInteger(board.formato.fps*board.duracao))throw Error('O curta precisa terminar no limite de um quadro')
const film=process.argv.includes('--filme'),out=base+(film?'/filme':'/previa')
fs.mkdirSync(out,{recursive:true})
const save=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n')
const palavras=JSON.parse(fs.readFileSync(dir+'/palavras.json'))
const {sb}=prepararStoryboard(board,{palavras})
save(dir+'/storyboard.json',board)
save(out+'/marcas.json',sb.marcasNarrativas)
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const pack=out+'/curta.mmcena'

if(!film){
  save(out+'/storyboard.json',{...board,formato:{...board.formato,fps:6}})
  fs.copyFileSync(dir+'/palavras.json',out+'/palavras.json')
}
run(process.execPath,'tools/exportar-cena.mjs',film?dir:out,'--binario','--saida',pack)
if(!film){
  run(rust,'desenhar-varios',pack,'432','768',...times.map((t,i)=>i+':'+Math.max(0,Math.round(t*6)-Math.ceil(board.cenas[i].inicio*6))+':'+out+'/f'+i+'.bmp'))
  run('ffmpeg','-v','error','-y','-i',out+'/f%d.bmp','-vf','scale=270:480,tile=4x'+Math.ceil(times.length/4)+'','-frames:v','1',out+'/painel.png')
}else{
  const audio=await prepararAudio({pasta:resolve(dir),sb,saidaDir:resolve(out)})
  run(rust,'video',pack,out+'/imagem.mp4','1080','1920','--encoder','libx264')
  const result=out+'/'+name+'.mp4'
  run('ffmpeg','-v','error','-y','-i',out+'/imagem.mp4','-i',audio.arquivo,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(board.duracao),result)
  const info=probe(result,board.duracao)
  if(info.frames!==board.duracao*board.formato.fps)throw Error('Contagem inválida '+info.frames)
  run('ffmpeg','-v','error','-xerror','-i',result,'-f','null','-')
  run('ffmpeg','-v','error','-y','-i',result,'-vf',"select='"+times.map(t=>'eq(n,'+Math.round(t*board.formato.fps)+')').join('+')+"',scale=270:480,tile=4x"+Math.ceil(times.length/4)+"",'-frames:v','1',out+'/painel.png')
  save(out+'/controle.json',info)
  console.log(info)
}

}

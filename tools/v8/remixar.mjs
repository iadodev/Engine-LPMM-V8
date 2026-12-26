import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {prepararAudio} from '../som/audio.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'
import {probe} from './diagnostico.mjs'
const root=path.resolve(process.argv[2]||'projects/cidade-v8')
const get=(name,def=[])=>fs.existsSync(path.join(root,name))?JSON.parse(fs.readFileSync(path.join(root,name))):def
const out=path.join(root,'render')
const words=get('palavras.json'),frases=get('frases.json'),bruto=get('storyboard.json')
if(bruto?.versao!==8)throw Error('Esta ferramenta exige um storyboard V8')
const {sb}=prepararStoryboard(bruto,{palavras:words,frases})
const temp=path.join(out,'mix-v8')
fs.mkdirSync(temp,{recursive:true})
const master=path.join(out,'video.mp4'),original=path.join(out,'mix-anterior')
if(!fs.existsSync(original)){
  fs.mkdirSync(original)
  for(const f of ['video.mp4','sons.json','relatorio.json'])if(fs.existsSync(path.join(out,f)))fs.copyFileSync(path.join(out,f),path.join(original,f))
}
const audio=await prepararAudio({pasta:root,sb,palavras:words,saidaDir:temp})
const dst=path.join(temp,'video.mp4')
execFileSync('ffmpeg',['-nostdin','-y','-v','error','-i',master,'-i',audio.arquivo,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(sb.duracao),dst])
const info=probe(dst,sb.duracao)
function hash(file){return execFileSync('ffmpeg',['-v','error','-i',file,'-map','0:v:0','-c:v','copy','-f','hash','-hash','sha256','-'],{encoding:'utf8'}).trim()}
if(hash(dst)!==hash(master))throw Error('A faixa de imagem mudou')
fs.writeFileSync(path.join(out,'mixagem.json'),JSON.stringify({info,track:hash(dst),audio:audio.resumo},null,2))
fs.renameSync(dst,master)
fs.copyFileSync(path.join(temp,'sons.json'),path.join(out,'sons.json'))
console.log(info,audio.resumo)

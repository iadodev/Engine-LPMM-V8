// Integra uma cópia do filme verificado ao seletor de projetos do estúdio.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {resolve} from 'node:path'
const src='benchmarks/cidade/cinema/',project='projects/baia-cinema/'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const audit=read(src+'auditoria.json')
if(digest(src+'video.mp4')!==audit.hash)throw Error('O filme mudou. Rode npm run testar-filme:v8.')
const files={
 'storyboard.json':'storyboard.json','render/video.mp4':'video.mp4',
 'render/folha.jpg':'filme.jpg','render/legendas.srt':'capitulos.srt',
 'render/sons.json':'sons.json','render/controle-v8.json':'auditoria.json'
}
const manifest=project+'integracao.json'
const prior=fs.existsSync(manifest)?read(manifest):{}
for(const file of [...Object.keys(files),'render/capa.png']){
 const path=project+file
 if(fs.existsSync(path)&&prior[file]!==digest(path))throw Error('Cópia editada localmente, preservada em '+resolve(path))
}
fs.mkdirSync(project+'render',{recursive:true})
const hashes={}
for(const [to,from] of Object.entries(files)){
 fs.copyFileSync(src+from,project+to)
 hashes[to]=digest(project+to)
 if(hashes[to]!==digest(src+from))throw Error('Cópia diferente do original em '+to)
}
execFileSync('ffmpeg',['-loglevel','error','-y','-ss','3.75','-i',src+'video.mp4','-frames:v','1',project+'render/capa.png'])
hashes['render/capa.png']=digest(project+'render/capa.png')
fs.writeFileSync(manifest,JSON.stringify(hashes,null,2))
console.log(resolve(project),hashes['render/video.mp4'])

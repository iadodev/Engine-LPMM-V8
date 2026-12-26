import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
import assert from 'node:assert/strict'
const root='benchmarks/integral/',file='projects/baia-cinema/storyboard.json'
const board=JSON.parse(fs.readFileSync(file))
const groups=[[0,1,2,3],[4,5,6,7],[15,16],[17,18,19]]
const probe=f=>JSON.parse(run('ffprobe',['-v','error','-of','json','-show_streams',f])).streams[0]
const focus=process.argv.find(a=>a.startsWith('--grupo='))?.slice(8)
const map=focus?JSON.parse(fs.readFileSync(root+'cidade.json')):{}
for(const ids of groups){
 if(focus&&+focus!==ids[0])continue
 const dir=root+'cidade-'+ids[0]+'/',pkg=dir+'cidade.mmcena',video=dir+'imagem.mp4'
 fs.mkdirSync(dir,{recursive:true})
 const sub={...board,cenas:ids.map(i=>board.cenas[i])}
 if(!process.argv.includes('--retomar')||!fs.existsSync(video)){
   fs.writeFileSync(dir+'storyboard.json',JSON.stringify(sub,null,2))
   run(process.execPath,['tools/exportar-cena.mjs',dir,'--binario','--saida',pkg],{stdio:'inherit'})
   run('rust/target/release/mundomodelado-render.exe',['video',pkg,video,'1080','1920','--encoder','libx264'],{stdio:'inherit'})
 }
 const v=probe(video)
 assert.equal(v.width,1080)
 assert.equal(v.height,1920)
 assert.equal(+v.nb_frames,ids.length*60)
 run('ffmpeg',['-v','error','-y','-i',video,'-vf','fps=4/5,scale=207:368,tile='+ids.length+'x2','-frames:v','1',dir+'folha.png'])
 ids.forEach((id,j)=>map[id]={file:video,from:2.5*j,to:2.5*(j+1)})
 fs.writeFileSync(root+'cidade.json',JSON.stringify(map,null,2))
 console.log('Planos conferidos',ids)
}

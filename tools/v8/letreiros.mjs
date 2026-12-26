// Substitui somente os dois planos de fachada. Os cortes coincidem com quadros-chave.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const root='benchmarks/producao/',dir=root+'letreiros/',original=resolve(root+'passeio/video.mp4')
const renderer=resolve('rust/target/release/mundomodelado-render.exe')
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const ff=(...args)=>run('ffmpeg','-v','error','-y',...args)
fs.mkdirSync(dir,{recursive:true})
if(!process.argv.includes('--montar')){
 const b=JSON.parse(fs.readFileSync('projects/baia-cinema/storyboard.json'))
 b.cenas=[b.cenas[10],b.cenas[14]]
 fs.writeFileSync(dir+'storyboard.json',JSON.stringify(b,null,2))
 run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',dir+'placas.mmcena')
 run(renderer,'video',dir+'placas.mmcena',dir+'fachadas.mp4','1080','1920','--encoder','libx264')
}
if(process.argv.includes('--render'))process.exit(0)
process.chdir(dir)
function probe(file){
 return JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
}
const [facade]=probe('fachadas.mp4')
assert.equal(+facade.nb_frames,120)
const keys=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','packet=pts_time,flags','-of','csv=p=0',original],{encoding:'utf8'}).split('\n').filter(l=>l.includes('K')).map(l=>parseFloat(l))
for(const t of [0,32,34.5,52,54.5])assert.ok(keys.includes(t),'Corte ausente '+t)
const parts=[]
for(const [i,[start,frames]] of [[0,768],[0,60],[34.5,420],[2.5,60],[54.5,468]].entries()){
 const name='plano'+i+'.mp4'
 ff('-ss',String(start),'-i',i%2?'fachadas.mp4':original,'-map','0:v:0','-frames:v',String(frames),...(i%2?['-c:v','libx264','-preset','veryfast','-threads','2','-crf','13','-pix_fmt','yuv420p']:['-c:v','copy']),'-video_track_timescale','12288',name)
 assert.equal(+probe(name)[0].nb_frames,frames)
 parts.push("file '"+name+"'")
}
fs.writeFileSync('cortes.txt',parts.join('\n'))
const out='passeio.mp4'
ff('-f','concat','-i','cortes.txt','-i',original,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out)
const [video,audio]=probe(out)
assert.equal(+video.nb_frames,1776)
assert.equal(+video.duration,74)
assert.equal(+audio.duration,74)
ff('-xerror','-threads','2','-i',out,'-an','-vf',"select='eq(n,768)+eq(n,787)+eq(n,827)+eq(n,1248)+eq(n,1274)+eq(n,1307)',scale=540:960,crop=540:430:0:10,tile=3x2",'-fps_mode','vfr','conferencia.png')
ff('-ss','32.8','-i',out,'-frames:v','1','-vf','crop=1080:420:0:190','shopping-final.png')
fs.writeFileSync('controle.json',JSON.stringify({video,audio},null,2))
console.log(video.nb_frames,video.duration,audio.duration)

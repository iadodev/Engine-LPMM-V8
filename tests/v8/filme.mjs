import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {probe} from '../../tools/v8/diagnostico.mjs'
const dir='benchmarks/cidade/cinema',movie=dir+'/video.mp4'
const read=p=>JSON.parse(fs.readFileSync(dir+'/'+p,'utf8'))
const board=read('storyboard.json'),fps=board.formato.fps
const duration=board.cenas.reduce((a,b)=>a+b.dur,0)
const info=probe(movie,duration)
assert.equal(info.width,1080);assert.equal(info.height,1920)
assert.equal(info.channels,2);assert.equal(info.frames,duration*fps)
const sounds=read('sons.json')
const gate=sounds.find(e=>e.som==='porta')
assert.ok(Math.abs(gate.em-15.33)<1/44100)
assert.ok(sounds.every(e=>e.em>=0&&e.em<duration&&e.ate<=duration))
const parcel=read('contatos.json')
const delivery=board.cenas.find(c=>c.objetos.some(o=>o.id==='remessa'&&o.corpo8?.dynamic))
const startDelivery=board.cenas.slice(0,board.cenas.indexOf(delivery)).reduce((t,c)=>t+c.dur,0)
assert.ok(parcel.gap>=-.001)
assert.equal(delivery.v8.set.find(o=>o.model==='burst').atTime,parcel.hit.at)
for(const [som,when] of [['impacto',parcel.ground.at],['colisao',parcel.hit.at]]){
 const cue=sounds.find(e=>e.som===som)
 assert.ok(Math.abs(cue.em-startDelivery-when)<1/44100,som+' fora do contato')
}
const cameras=[],practicals=[]
for(let i=0;i<board.cenas.length;i+=4){
 const path='parte'+i+'/'
 assert.deepEqual(read(path+'storyboard.json').cenas,board.cenas.slice(i,i+4))
 for(const c of read(path+'cidade.mmcena.manifesto.json').cenas){
   const local=c.luzesBase.filter(l=>l.tipo==='PointLight'&&l.intensidade>0)
   const cfg=board.cenas[cameras.length].v8.city
   if(cfg.practicals)assert.ok(local.length>0&&local.length<=4,cfg.practicals)
   practicals.push(local.length)
   cameras.push(c.cameraBase.near)
   assert.equal(c.cameraBase.near,.24)
 }
}
assert.equal(cameras.length,board.cenas.length)
const decode=(...params)=>execFileSync('ffmpeg',['-v','error','-xerror','-threads','2','-i',movie,...params,'-'],{maxBuffer:48*1024*1024})
const audio=decode('-vn','-f','s16le','-ac','1','-ar','24000')
const durationAudio=audio.length/48000
assert.ok(Math.abs(durationAudio-duration)<.041)
const samples=new Int16Array(audio.buffer,audio.byteOffset,audio.length/2)
const pixels=decode('-an','-vf','scale=90:160','-pix_fmt','gray','-f','rawvideo')
const area=90*160
assert.equal(pixels.length,info.frames*area)
let start=0
const scenes=[]
for(const scene of board.cenas){
 const end=start+Math.round(scene.dur*fps)
 let repeated=0,maxDiff=0,minMean=255,maxMean=0,sumDiff=0,power=0
 for(let f=start;f<end;f++){
   let y=0,diff=0
   for(let i=f*area;i<(f+1)*area;i++){
     y+=pixels[i]
     if(f>start)diff+=Math.abs(pixels[i]-pixels[i-area])
   }
   minMean=Math.min(minMean,y/area);maxMean=Math.max(maxMean,y/area)
   if(diff===0&&f>start)repeated++
   maxDiff=Math.max(maxDiff,diff/area);sumDiff+=diff/area
 }
 for(let j=start*24000/fps;j<end*24000/fps;j++)power+=(samples[j]/32768)**2
 const rms=Math.sqrt(power/(scene.dur*24000))
 scenes.push({name:scene.nota,start,end,repeated,minMean,maxMean,maxDiff,meanDiff:sumDiff/(end-start-1),rms})
 assert.ok(minMean>9&&maxMean<248&&rms>.0001&&sumDiff>0,scene.nota)
 start=end
}
const hash=createHash('sha256').update(fs.readFileSync(movie)).digest('hex')
const audit={info,startDelivery,parcel,hash,durationAudio,cameras,practicals,sounds:sounds.length,scenes}
fs.writeFileSync(dir+'/auditoria.json',JSON.stringify(audit,null,2))
console.log(info,hash,'repetidos',scenes.reduce((s,r)=>s+r.repeated,0),'maior diferença',Math.max(...scenes.map(s=>s.maxDiff)))
for(let n=0;n<board.cenas.length/4;n++){
 const f=n*240
 execFileSync('ffmpeg',['-v','error','-y','-i',movie,'-vf',"select='between(n,"+f+","+(f+239)+")*eq(mod(n,20),8)',scale=240:426,tile=6x2",'-frames:v','1','-q:v','2',dir+'/movimento'+n+'.jpg'])
}

const first=Math.floor((startDelivery+parcel.ground.at)*fps)-5
const left=startDelivery*fps,right=left+delivery.dur*fps*2-1
execFileSync('ffmpeg',['-v','error','-y','-i',movie,'-vf',"select='between(n,"+left+","+right+")*eq(mod(n-"+left+",6),0)',scale=216:384,tile=5x4",'-frames:v','1','-q:v','2',dir+'/coleta.jpg'])
const grip=Math.round((startDelivery+delivery.dur+board.cenas[18].v8.pickup.grip)*fps)
execFileSync('ffmpeg',['-v','error','-y','-i',movie,'-vf',"select='between(n,"+(grip-4)+","+(grip+23)+")*eq(mod(n-"+(grip-4)+",3),0)',scale=270:480,tile=5x2",'-frames:v','1','-q:v','2',dir+'/pegada.jpg'])
for(const name of ['abertura','contato']){
 const select=name==='abertura'?"select='eq(n,0)'":"select='between(n,"+first+","+(first+9)+")',scale=270:480,tile=5x2"
 execFileSync('ffmpeg',['-v','error','-y','-i',movie,'-vf',select,'-frames:v','1','-q:v','2',dir+'/'+name+'.jpg'])
}

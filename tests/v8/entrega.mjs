// Verificação dos arquivos efetivamente entregues, separada do teste de autoria.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {probe} from '../../tools/v8/diagnostico.mjs'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const version=Number(process.argv[2]||8)
const demo='projects/cidade-v8/render',film='benchmarks/movimento-'+version+'-1080'
assert.ok(Number.isSafeInteger(version)&&version>0)
assert.equal(read(film+'/controle.json').length,26)
const contact=read('benchmarks/cenas.json')
const cues=read(demo+'/sons.json')
const offset=Math.abs(cues.find(c=>c.som==='colisao').em-contact.sceneStart-contact.impact.at)
assert.ok(offset<1/44100)
const report={offset,sounds:cues.length,movies:[],studies:0,transcripts:0,ocr:0}
function check(file,len,effect=null){
 const info=probe(file,len)
 assert.equal(info.frames,len*24)
 assert.equal(info.channels,2)
 const digest=createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 // O vídeo é decodificado em todos os quadros, com amostras de luminância a cada 0,25 s.
 const decode=(...a)=>execFileSync('ffmpeg',['-v','error','-xerror','-threads','2','-i',file,...a,'-'],{maxBuffer:12_000_000})
 const pixels=decode('-an','-vf','fps=4,scale=36:64,format=gray','-f','rawvideo')
 assert.equal(pixels.length,36*64*len*4)
 let delta=0
 for(let i=2304;i<pixels.length;i++)delta+=Math.abs(pixels[i]-pixels[i-2304])
 delta/=pixels.length-2304
 assert.ok(delta>.05,file+' sem mudança detectável')
 const sound=decode('-vn','-ac','1','-ar','16000','-f','f32le')
 const pcm=new Float32Array(sound.buffer,sound.byteOffset,sound.byteLength/4)
 const first=pcm.findIndex(x=>Math.abs(x)>.002)/16000
 assert.ok(first>=0&&first<len,file+' sem sinal audível')
 if(effect){
   // O sintetizador de pássaros começa com uma pausa intencional de 420 ms.
   const target=effect==='passaros'?1.42:1
   assert.ok(first>target-.05&&first<target+.25,file+' início do efeito '+effect+' em '+first)
 }
 report.movies.push({file,sha256:digest,...info,firstSignal:first,frameDifference:delta})
}
check(demo+'/video.mp4',28.5)
check('benchmarks/cidade/orla/orla.mp4',10)
const city='benchmarks/cidade/estreia/'
check(city+'video.mp4',45)
const timeline=read(city+'montagem.json')
const markers=read(city+'sons.json')
let pos=0
for(const item of timeline){
  assert.equal(item.offset,pos)
  pos+=item.duration
}
assert.equal(pos,45)
assert.equal(markers.length,43)
const collision=markers.find(m=>m.som==='colisao')
const doors=markers.find(m=>m.som==='porta')
const insert=timeline.find(m=>m.source==='cidade'&&m.start<=contact.sceneStart&&m.start+m.duration>contact.sceneStart)
const doorScene=timeline.find(m=>m.source==='lojas'&&m.start===1.5)
assert.ok(Math.abs(collision.em-insert.offset+insert.start-contact.sceneStart-contact.impact.at)<1/44100)
assert.ok(Math.abs(doors.em-doorScene.offset-.28)<1/44100)
assert.equal(fs.readFileSync(city+'legendas.srt','utf8').split('-->').length-1,19)
for(const filename of ['capa.png','filme.jpg','interiores.jpg'])assert.ok(fs.statSync(city+filename).size>1000)
report.city={seconds:pos,cues:markers.length,door:doors.em,collision:collision.em}
check(film+'/ensaios.mp4',50)
const shots=read('benchmarks/referencias/shots.json')
assert.equal(shots.length,25)
for(const shot of shots){
 const id=String(shot.id).padStart(2,'0'),root='benchmarks/referencias/'+id+'/'
 const metadata=read(root+'fonte.json')
 const audio=metadata.streams.some(c=>c.codec_type==='audio')
 assert.ok(fs.existsSync('../Videos para treinamento/'+metadata.format.filename),id)
 for(const name of ['estudo.md','diferencas.md','amostras.jpg','ritmo.json','referencia.jpg',...(audio?['fala.srt','fala.json','som.json']:['leitura.json'])])
   assert.ok(fs.statSync(root+name).size,id+name)
 assert.ok(fs.statSync(root+'trajetoria.jpg').size)
 for(let v=1;v<=version;v++)for(const name of ['metricas.json','movimento.jpg','comparacao.jpg','render.png'])assert.ok(fs.statSync(root+'v'+v+'/'+name).size)
 report.studies++
 if(audio)report.transcripts++
 else report.ocr++
 assert.ok(shot.sound)
 check(film+'/'+id+'.mp4',2,shot.sound)
}
fs.writeFileSync('benchmarks/entrega.json',JSON.stringify(report,null,2))
console.log(report.movies.length,'vídeos decodificados,',report.studies,'estudos,',report.transcripts,'transcrições,',report.ocr,'leituras e desvio de evento de',offset,'s')

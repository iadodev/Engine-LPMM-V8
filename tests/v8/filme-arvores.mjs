import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {probe} from '../../tools/v8/diagnostico.mjs'

const base='benchmarks/biblioteca/bosque/filme/'
const path=base+'video.mp4'
const stream=probe(path,16)
assert.equal(stream.frames,384)
assert.equal(stream.width,1080)
assert.equal(stream.height,1920)
assert.equal(stream.audio,'aac')
assert.equal(stream.video,'h264')
const pixels=270*480
const gray=execFileSync('ffmpeg',['-v','error','-i',path,'-vf','scale=270:480,format=gray','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:pixels*385})
assert.equal(gray.length,pixels*stream.frames)
const segments=[]
for(let i=0;i<8;i++){
 const changes=[],brightness=[]
 for(let frame=1;frame<48;frame++){
   const start=(48*i+frame)*pixels
   let magnitude=0,mean=0
   for(let j=start;j<start+pixels;j++){
     const diff=gray[j]-gray[j-pixels]
     magnitude+=Math.abs(diff);mean+=diff
   }
   changes.push(magnitude/pixels)
   brightness.push(Math.abs(mean)/pixels)
 }
 const identical=changes.filter(v=>!v).length
 const median=[...changes].sort((a,b)=>a-b)[23]
 const spikes=changes.flatMap((v,k)=>v>median*3&&brightness[k]>3?[k+1]:[])
 segments.push({take:i+1,identical,maxChange:Math.max(...changes),median,maxBrightnessChange:Math.max(...brightness),spikes})
}
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const frames=['a','b'].map(letter=>base+'repeticao-'+letter+'.bmp')
execFileSync(rust,['desenhar-varios',base+'mostruario.mmcena','540','960',...frames.map(f=>'3:24:'+f)])
const repeat=fs.readFileSync(frames[0]).equals(fs.readFileSync(frames[1]))
const report={stream,repeat,testResolution:[270,480],segments}
fs.writeFileSync(base+'movimento.json',JSON.stringify(report,null,2))
console.log(segments.map(({take,identical,maxBrightnessChange,spikes})=>[take,identical,+maxBrightnessChange.toFixed(3),spikes]))
assert.ok(repeat,'O mesmo quadro divergiu ao ser redesenhado')
assert.ok(segments.every(s=>s.identical===0&&!s.spikes.length),'Inspecionar pares sinalizados no relatório')

import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='benchmarks/producao/',atlas='benchmarks/aceite/atlas/'
const {all,flags}=JSON.parse(fs.readFileSync(atlas+'resultados.json'))
assert.equal(flags.length,0)
const ids=['arraia','libelula','mosquito','vagalume','placa_petri','chave_inglesa_obj','frigideira','sapateira_branco','sapateira_madeira','sapateira_preto']
let files=[],filters=[]
for(const [i,id] of ids.entries()){
 const j=all.findIndex(x=>x.id===id),n=j%64
 assert.ok(j>=0,id)
 files.push('-i',atlas+all[j].folha+'.png')
 filters.push('['+i+':v]crop=160:182:'+n%8*160+':'+Math.floor(n/8)*182+'[p'+i+']')
}
filters.push(ids.map((_,i)=>'[p'+i+']').join('')+'xstack=inputs=10:layout='+ids.map((_,i)=>i%5*160+'_'+Math.floor(i/5)*182).join('|'))
execFileSync('ffmpeg',['-v','error','-y',...files,'-filter_complex',filters.join(';'),'-frames:v','1',dir+'modelos.png'])
const report=[]
for(const [name,frames] of [['travessia.mp4',408],['aberto/travessia.mp4',240],['../integral/passeio/video.mp4',1776]]){
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',dir+name]))
 const [v,a]=info.streams
 assert.equal(+v.nb_frames,frames)
 assert.equal(v.width,1080)
 assert.equal(v.height,1920)
 assert.equal(a.channels,2)
 assert.ok(Math.abs(+v.duration- +a.duration)<1/24)
 const level=JSON.parse(execFileSync('ffprobe',['-v','error','-f','lavfi','-i','amovie='+dir+name+',astats=metadata=1:reset=0','-show_entries','frame_tags=lavfi.astats.Overall.Peak_level,lavfi.astats.Overall.RMS_level','-of','json'],{maxBuffer:4096000})).frames.at(-1).tags
 const peak=+level['lavfi.astats.Overall.Peak_level'],rms=+level['lavfi.astats.Overall.RMS_level']
 assert.ok(peak<0&&rms>-60,JSON.stringify(level))
 const data=execFileSync('ffmpeg',['-v','error','-xerror','-threads','2','-i',dir+name,'-an','-vf','scale=135:240','-f','framemd5','-'],{encoding:'utf8'})
 const hashes=data.split('\n').filter(x=>x.startsWith('0,')).map(x=>x.split(',').at(-1).trim())
 assert.equal(hashes.length,frames)
 const row={name,frames,seconds:+v.duration,uniquePreviewFrames:new Set(hashes).size,peak,rms}
 console.log(row)
 report.push(row)
}
fs.writeFileSync('benchmarks/integral/verificacao.json',JSON.stringify(report,null,2))

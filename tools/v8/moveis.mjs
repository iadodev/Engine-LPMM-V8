import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {makeScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'
import {furniture} from '../../engine/v8/art/furniture.js'
import {inspect} from './diagnostico.mjs'
import {execFileSync} from 'node:child_process'
const root='benchmarks/integral/',src='benchmarks/aceite/atlas/'
const read=p=>JSON.parse(fs.readFileSync(p))
const book=read(src+'resultados.json').all
const input=[],filters=[],lists=[]
const base=read(root+'antes-objetos-v8.json'),current=read('benchmarks/biblioteca/objetos-v8.json')
const report={assets:0,before:{triangles:0,draws:0},after:{triangles:0,draws:0}}
definirVersaoCenario(8)
for(const id of Object.keys(furniture)){
 const obj=makeScenery(id),row=current.records[id],audit=inspect(obj)
 const box=new Box3().setFromObject(obj)
 assert.deepEqual(audit.errors,[])
 assert.equal(book.find(x=>x.id===id).triangles,audit.triangles,id)
 assert.ok(row.art.model)
 for(const k of ['triangles','draws']){
   assert.equal(row[k],audit[k])
   report.before[k]+=base.records[id][k]
   report.after[k]+=audit[k]
 }
 const bb=new Box3().setFromObject(makeScenery(id,{escala:1.4}))
 for(const v of ['min','max'])assert.ok(bb[v].distanceTo(box[v].clone().multiplyScalar(1.4))<1e-5)
 row.bounds=[...box.min,...box.max].map(x=>+x.toFixed(5))
 report.assets++
}
fs.writeFileSync('benchmarks/biblioteca/objetos-v8.json',JSON.stringify(current,null,2))
fs.writeFileSync(root+'moveis.json',JSON.stringify(report,null,2))
console.log(report)
for(const kind of ['antes','novo'])for(const n of [7,8,9]){
 const name='folha-0'+n,idx=input.length/2
 input.push('-i',(kind==='antes'?root+'antes-':src)+name+'.png')
 const items=book.filter(o=>o.folha===name).map((o,i)=>({...o,i})).filter(o=>Object.hasOwn(furniture,o.id)&&o.id.endsWith('madeira'))
 filters.push('['+idx+':v]split='+items.length+items.map(x=>'[x'+idx+'_'+x.i+']').join(''))
 for(const {i} of items){
   const lab=idx+'_'+i
   filters.push('[x'+lab+']crop=160:182:'+i%8*160+':'+Math.floor(i/8)*182+'[z'+lab+']')
   lists.push('[z'+lab+']')
 }
}
const pairs=Array.from({length:11},(_,i)=>lists[i]+lists[i+11]).join('')
filters.push(pairs+'xstack=inputs=22:layout='+lists.map((_,j)=>j%6*160+'_'+Math.floor(j/6)*182).join('|')+':fill=#132535[out]')
execFileSync('ffmpeg',['-v','error','-y',...input,'-filter_complex',filters.join(';'),'-map','[out]','-frames:v','1',root+'moveis.png'])

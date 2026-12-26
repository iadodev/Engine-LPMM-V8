import assert from 'node:assert/strict'
import fs from 'node:fs'
import {suspendedLoad,anchor} from '../../engine/v8/sling.js'
const hover=()=>({x:0,y:0,z:0,yaw:0,roll:0,pitch:0})
const report={runs:0,samples:0,near:Infinity,contact:0}
for(const axis of [0,2])for(const sign of [-1,1]){
  const p=[...anchor],size=[8,10,8],wind=[0,0]
  size[axis]=.024;p[axis]+=sign*1.2;p[1]-=2
  wind[axis/2]=sign*18
  const opt={start:0,end:1,drop:3.9,deck:-4.6,wind,obstacles:[{id:'parede',p,size}]}
  const path=suspendedLoad(hover,4,opt),frozen=path(1.07)
  for(const fps of [12,24,30,60,240]){
    let min=Infinity
    for(let i=0;i<=fps*4;i++){
      const q=path(i/fps),u=axis===0?q.x:q.z
      const clearance=sign*(p[axis]-u)-.012-(axis===0?.432:.434)
      min=Math.min(min,clearance)
      assert.ok(q.y>=opt.deck+.7635-1e-8)
      if(clearance<.001)report.contact++
      report.samples++
    }
    assert.ok(min>=-1e-8&&min<.001,String(min))
    report.near=Math.min(report.near,min);report.runs++
  }
  assert.deepEqual(frozen,path(1.07))
}
assert.throws(()=>suspendedLoad(hover,1,{start:0,end:.5,drop:2,obstacles:[{p:anchor,size:[1,.1,.1]}]}),/Cabo bloqueado/)
assert.throws(()=>suspendedLoad(hover,1,{start:0,end:.5,drop:2,obstacles:[{p:anchor,size:[1,-1,1]}]}),/inválido/)
fs.mkdirSync('benchmarks/aceite',{recursive:true})
fs.writeFileSync('benchmarks/aceite/guincho.json',JSON.stringify(report,null,2))
console.log(report)
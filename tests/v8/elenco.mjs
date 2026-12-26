import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Box3,Group,Vector3} from 'three'
import {PRESET_NAMES} from '../../assets/characters/presets.js'
import {climbHouse,crossStreet} from '../../engine/v8/gait.js'
import {crossingPlan} from '../../engine/v8/art/crosswalk.js'
import {descartar} from '../../engine/lotes.js'

const house={address:'mar1',position:[0,0,0],yaw:0,opts:{interior:true,floors:2}}
const plan=crossingPlan(10)
const report={presets:PRESET_NAMES.length,routes:0,soles:0,maxError:0,minStairGap:Infinity,errors:[]}
const cases=PRESET_NAMES.map(preset=>({preset,yaw:0,scale:1}))
for(const preset of ['pai','jardineiro_homem','garcom_homem','turista_mochileira','crianca']){
 for(const [yaw,scale] of [[.66,1.45],[-1.3,.85]])cases.push({preset,yaw,scale})
}
for(const {preset,yaw,scale} of cases)for(const path of ['up','down','street']){
 const g=new Group(),down=path==='down',street=path==='street'
 if(street&&yaw)continue
 g.rotation.y=yaw
 g.scale.setScalar(scale)
 try{
   let tick
   const s={move:(o,fn)=>{tick=t=>fn(o,t)}}
   const actor=street?crossStreet(s,g,plan,{preset},[]):climbHouse(s,g,house,{preset,down})
   const {footL,footR}=actor.ch.joints,foot=[footL,footR]
   const first=street?plan.start:0,last=street?plan.finish:7
   tick(first)
   g.updateMatrixWorld(true)
   const bounds=foot.map(f=>{
     const b=new Box3(),v=new Vector3(),local=f.matrixWorld.clone().invert()
     f.traverse(m=>{
       if(!m.isMesh)return
       const attr=m.geometry.attributes.position,tr=local.clone().multiply(m.matrixWorld)
       for(let i=0;i<attr.count;i++)b.expandByPoint(v.fromBufferAttribute(attr,i).applyMatrix4(tr))
     })
     return b
   })
   const inv=actor.holder.parent.matrixWorld.clone().invert(),box=new Box3()
   for(let i=0;i<=180;i++){
     const t=first+(last-first)*i/180,pose=actor.pose(t)
     tick(t)
     for(const [idx,f] of foot.entries()){
       f.updateWorldMatrix(true,false)
       box.copy(bounds[idx]).applyMatrix4(inv.clone().multiply(f.matrixWorld))
       const err=Math.max(Math.abs(box.min.y-pose.p[idx][1]),Math.abs(inv.clone().multiply(f.matrixWorld).elements[14]-pose.p[idx][2]))
       report.maxError=Math.max(err,report.maxError)
       assert.ok(err<.0001,'sola '+err+' em '+t)
       if(!street){
         const x=down?-box.min.z:box.max.z
         const stair=Math.min(16,Math.max(0,1+Math.floor((x+1.7)/.2125)))
         const gap=box.min.y-stair*3.143/16
         report.minStairGap=Math.min(report.minStairGap,gap)
         assert.ok(gap>=-.0001,'degrau '+gap+' em '+t)
       }
       report.soles++
     }
   }
   report.routes++
 }catch(e){report.errors.push({preset,path,yaw,scale,error:e.message})}
 finally{descartar(g)}
}
fs.writeFileSync('benchmarks/producao/elenco.json',JSON.stringify(report,null,2))
console.log({...report,errors:report.errors.slice(0,4),failed:report.errors.length})
assert.equal(report.errors.length,0)

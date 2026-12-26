import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Box3,Vector3,Group} from 'three'
import {crossingPlan} from '../../engine/v8/art/crosswalk.js'
import {prepareStage} from '../../engine/v8/scene.js'
import {descartar} from '../../engine/lotes.js'
import {bake} from '../../engine/v8/physics.js'
const report={lanes:0,steps:0,poses:0,lowest:Infinity,nearest:Infinity,bumper:Infinity,maxBrake:0,maxSlip:0}
const norm=x=>x-98*Math.floor((x+42)/98)
for(const x of [4.665,11.337,20.66,27.33])for(const phase of [0,2,4,6,8,10,12]){
 const plan=crossingPlan(14,phase,{x})
 for(const dir of [-1,1]){
   let stopped=false
   for(let frame=0;frame<=14*120;frame++){
     const t=frame/120
     for(let i=0;i<7;i++){
       const {distance,v}=plan.sample(dir,i,t)
       const next=plan.sample(dir,(i+1)%7,t)
       const gap=(next.distance-distance+98)%98-3.854
       report.bumper=Math.min(gap,report.bumper)
       if(frame>0)report.maxBrake=Math.max(report.maxBrake,(plan.sample(dir,i,t-1/120).v-v)*120)
       if(t>=plan.start&&t<=plan.finish){
         if(v<.03)stopped=true
         const margin=Math.abs(norm(dir*distance)-x)-1.927-.285
         report.nearest=Math.min(report.nearest,margin)
         assert.ok(margin>.04,JSON.stringify({x,phase,t,i,dir,margin}))
       }
       if(t===14)assert.ok(v>3.8)
     }
   }
   assert.ok(stopped)
   report.lanes++
 }
}
assert.ok(report.bumper>.45&&report.maxBrake<=4.0001)
const sc=def=>{
 const state={grp:new Group(),extras:[],ents:{},def:{inicio:0,fim:12,v8:def}}
 prepareStage(state)
 return state
}
const sobrado={de:-1.7,degraus:16,subida:3.143/16,cena:climb=>({model:'fishingVillage',id:'vila',interior:['mar1'],climb:{address:'mar1',...climb}})}
const torre=floor=>({de:0,degraus:14,subida:(floor?2.8:2.56)/14,cena:climb=>({model:'tower',id:'torre',height:14,style:1,climb:{floor,duration:7,...climb}})})
for(const lance of [sobrado,torre(0),torre(2)])for(const down of [false,true])for(const preset of ['homem','mulher','turista_mochileira']){
 const scene=sc({set:[lance.cena({down,preset})]})
 const actor=scene.walkers8[0],j=actor.ch.joints
 const pivot=actor.holder.parent
 const p=new Vector3(),a=new Box3()
 for(let i=0;i<=7*120;i++){
   const t=i/120,pose=actor.pose(t)
   scene.extras[0](t)
   pivot.updateWorldMatrix(true,true)
   const inv=pivot.matrixWorld.clone().invert()
   for(const [idx,foot] of [j.footL,j.footR].entries()){
     a.makeEmpty()
     foot.traverse(o=>{
       if(!o.isMesh)return
       const v=o.geometry.attributes.position,m=inv.clone().multiply(o.matrixWorld)
       for(let k=0;k<v.count;k++)a.expandByPoint(p.fromBufferAttribute(v,k).applyMatrix4(m))
     })
     const sole=pose.p[idx]
     assert.ok(Math.abs(sole[1]-a.min.y)<.0001,'sola '+[a.min.y,sole[1]])
     const x=down?-a.min.z:a.max.z
     const stair=Math.min(lance.degraus,Math.max(0,1+Math.floor((x-lance.de)/.2125)))
     const gap=a.min.y-stair*lance.subida
     report.lowest=Math.min(report.lowest,gap)
     assert.ok(gap>=-.0001,JSON.stringify({gap,t,idx,x,stair,preset,down}))
     if(idx===1-Math.min(lance.degraus+1,Math.floor(pose.q))%2){
       const actual=foot.getWorldPosition(p).applyMatrix4(inv)
       report.maxSlip=Math.max(report.maxSlip,Math.abs(actual.z-sole[2]))
     }
     report.poses++
   }
 }
 report.steps+=actor.events.length
 descartar(scene.grp)
}
assert.ok(report.maxSlip<1e-5)
const city=sc({city:{cinematic:true,traffic:true,crossing:{x:11.337},seed:314}})
const traffic=city.walls8.filter(w=>w.id.startsWith('Avenida/')||w.id==='pedestre/faixa')
assert.ok(traffic.length>14)
const sim=bake(traffic,12)
const person=city.walkers8[0]
for(const t of [0,.95,2.5,5,7.8,11,5,3,0]){
 city.extras[0](t)
 const loc=person.holder.getWorldPosition(new Vector3())
 const expected=sim.sample('pedestre/faixa',t)
 assert.ok(Math.abs(loc.z-expected.z)<.001)
}
descartar(city.grp)
fs.mkdirSync('benchmarks/producao',{recursive:true})
fs.writeFileSync('benchmarks/producao/passos.json',JSON.stringify(report,null,2))
console.log(report)

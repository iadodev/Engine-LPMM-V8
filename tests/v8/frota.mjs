import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {group,studio} from '../../engine/v8/mesh.js'
import {fleet,fleetTypes} from '../../engine/v8/fleet.js'
import {roadHeight} from '../../engine/v8/suspension.js'
const profile={samples:[[-20,0],[0,.05],[3,.27],[7,-.11],[30,0]],crossfall:.025}
const ground=roadHeight(profile)
let checks=0
{ // rear:false devolve a curva das cenas feitas antes do giro pelo eixo traseiro
 const controls=[{time:0,gas:.7,steer:.35}],onde=extra=>{const a=fleet(studio(group(),false),group(),{controls,duration:4,...extra}).desired(3.9);return [a.x,a.z].map(v=>+v.toFixed(2))}
 assert.deepEqual(onde({rear:false}),[16.27,2.92]);assert.deepEqual(onde({}),[16.81,-.05])
}
for(const [asset,[width]] of Object.entries(fleetTypes)){
 const g=group(),s=studio(g,false),a=fleet(s,g,{asset,profile,duration:6,controls:[{time:0,gas:1,steer:.1},{time:1.35,brake:1}],...(width?{doorAt:4,closeAt:5}:{})})
 const tick=s.finish()
 assert.ok(a.desired(.7).speed>0&&a.desired(4).speed===0,asset)
 for(let i=0;i<=180;i++){
   tick(i/30)
   for(const {o,radius} of a.parts){
     const v=o.getWorldPosition(new Vector3())
     // Duas rodas deitam na curva: o contato fica ao lado do cubo, e o cubo desce.
     const {roll,yaw}=a.desired(i/30),sn=a.lean?Math.sin(roll)*radius:0,h=a.lean?Math.cos(roll)*radius:radius
     assert.ok(Math.abs(v.y-h-ground(v.x+sn*Math.cos(yaw),v.z-sn*Math.sin(yaw)))<(a.lean?4e-3:1e-5),asset+' '+v.toArray())
     checks++
   }
 }
 tick(.7)
 assert.ok(a.parts.some(({o})=>o.parent.rotation.y>.01&&o.rotation.x>0),asset)
 if(width){
   tick(4.8);assert.ok(Math.abs(a.door.pivot.rotation.y)>1)
   tick(6);assert.equal(Math.abs(a.door.pivot.rotation.y),0)
 }
 console.log(asset,a.parts.length,a.size.map(x=>x.toFixed(2)),a.door?.pivot.children.length)
}
assert.throws(()=>fleet(studio(group()),group(),{doorAt:.36}),/movimento/)
console.log(checks,'contatos')

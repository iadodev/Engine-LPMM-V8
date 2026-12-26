import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {PRESET_NAMES} from '../../assets/characters/presets.js'
import {group,studio} from '../../engine/v8/mesh.js'
import {openDoor,sitDown} from '../../engine/v8/interaction.js'
import {descartar} from '../../engine/lotes.js'
let wrists=0,ankles=0,seats=0
for(const preset of PRESET_NAMES){
 for(const make of [openDoor,sitDown]){
   const g=group(),s=studio(g)
   g.rotation.y=.65;g.scale.setScalar(1.34)
   const {ch,stage,handle,seat}=make(s,g,{preset}),tick=s.finish(),j=ch.joints
   const local=o=>stage.worldToLocal(o.getWorldPosition(new Vector3()))
   for(let i=0;i<=60;i++){
     const t=i/24
     tick(t)
     if(handle&&t>=.53&&t<=1.89){
       const err=local(handle).add(new Vector3(0,.03,-.05)).distanceTo(local(j.handL))
       assert.ok(err<.00001,preset+' punho '+err)
       wrists++
     }
     if(seat){
       for(const dir of [-1,1]){
         const err=local(dir===1?j.footL:j.footR).distanceTo(new Vector3(dir*.1,.1,0))
         assert.ok(err<.00001,preset+' tornozelo '+err)
         ankles++
       }
       if(t>=1.07&&t<=1.64){
         assert.ok(Math.abs(local(j.hips).y-seat.position.y-.101)<.00001)
         seats++
       }
     }
   }
   descartar(g)
 }
}
console.log({presets:PRESET_NAMES.length,wrists,ankles,seats})

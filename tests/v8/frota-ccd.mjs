import assert from 'node:assert/strict'
import {Box3} from 'three'
import {group} from '../../engine/v8/mesh.js'
import {prepareStage,prepareMotion} from '../../engine/v8/scene.js'
import {fleetTypes} from '../../engine/v8/fleet.js'
import {descartar} from '../../engine/lotes.js'

let count=0,minGap=Infinity
for(const asset of Object.keys(fleetTypes)){
 const id='veiculo',set=[{model:'fleet',asset,solid:true,id,controls:[{time:0,gas:1}]}]
 const s={grp:group(),ents:{},extras:[],def:{inicio:0,fim:3,v8:{set,walls:[],auto:false}}}
 prepareStage(s)
 const {p,size}=s.drivers8[0].spec
 const stop=p[2]+size[2]/2+1.2
 s.def.v8.walls.push({id:'anteparo',size:[9,8,.02],p:[0,3,stop+.01]})
 prepareMotion(s)
 for(const fps of [12,24,30,60,0]){
   const times=fps?Array.from({length:3*fps+1},(_,i)=>i/fps):[0,1.54,.126,2.71,3]
   for(const t of times){
     for(const cb of s.extras)cb(t)
     const bound=new Box3().setFromObject(s.grp)
     // A caixa de uma roda girada é conservadora. Confere os vértices nos casos de contato.
     if(bound.max.z>stop-1e-5||t===3)bound.setFromObject(s.grp,true)
     const gap=stop-bound.max.z
     assert.ok(gap>=-1e-5,asset+' em '+t+'s, folga '+gap)
     if(t===3)assert.ok(gap<.12,asset+' parou longe '+gap)
     minGap=Math.min(minGap,gap);count++
   }
 }
 descartar(s.grp)
}
console.log({count,minGap})

for(const [asset,[width]] of Object.entries(fleetTypes)){
 if(!width)continue
 const doorSide=asset==='onibus'?-1:1
 const parked={model:'fleet',id:'parado',asset,solid:true,doorAt:0,doorSide,controls:[{time:0,brake:1}]}
 const sc={grp:group(),ents:{},extras:[],def:{inicio:0,fim:2,v8:{set:[parked],auto:false}}}
 prepareStage(sc)
 const body=sc.drivers8.find(d=>d.spec.id==='parado').spec,wing=body.parts[0]
 const pivot=sc.grp.getObjectByName('dobradica')
 const p=wing.offsetAt(1).map((v,i)=>v+body.p[i]),x=p[0]+doorSide*.22,z=p[2]-1.7
 sc.ents.a={id:'a',tipo:'personagem',def:{},escala:1,tamanho:[.56,1.7,.56]}
 prepareMotion(sc,(_,t)=>({x,y:0,z:z+Math.max(t-.8,0)*2.4}))
 for(const t of [0,.18,.48,.89,2,.31]){
   for(const cb of sc.extras)cb(t)
   assert.ok(Math.abs(pivot.rotation.y-wing.yawAt(t))<1e-6)
 }
 assert.ok(sc.ents.a.sample8(2).z<p[2],asset+' '+JSON.stringify(sc.ents.a.sample8(2)))
 assert.ok(sc.motion8.events.some(k=>k.a===wing.id||k.b===wing.id),asset)
 assert.equal(sc.motion8.sample('parado',2).x,body.p[0],asset+' arrastado por pedestre')
 descartar(sc.grp)
}
console.log('Portas estacionadas OK')

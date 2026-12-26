import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Group,Vector3} from 'three'
import {sailTrack} from '../../engine/v8/hydro.js'
import {prepareStage,prepareMotion} from '../../engine/v8/scene.js'
import {descartar} from '../../engine/lotes.js'
import {diagnose} from '../../tools/v8/diagnostico.mjs'
const report={waves:0,collisions:0,maxRoll:0,maxPitch:0,maxHeave:0,clearance:Infinity}
const calm=sailTrack({duration:5,waves:0,wind:0})
assert.deepEqual(calm(0),calm(5))
assert.throws(()=>sailTrack({mass:0}))
assert.throws(()=>sailTrack({controls:[{time:0,rudder:2}]}))
const moving=sailTrack({duration:14,wind:8,controls:[{time:0,sheet:.82},{time:4,sheet:.68,rudder:.75},{time:9,brake:1}]})
assert.ok(moving(4).speed>1&&moving(9).yaw>.2&&moving(14).speed<.1)
const before=moving(7.133)
for(let i=0;i<=14*240;i++){
  const p=moving(i/240)
  for(const [key,field] of [['maxRoll','roll'],['maxPitch','pitch'],['maxHeave','y']])report[key]=Math.max(report[key],Math.abs(p[field]))
  report.waves++
}
assert.deepEqual(moving(7.133),before)
assert.ok(report.maxRoll>.001&&report.maxRoll<.25&&report.maxPitch>.001&&report.maxPitch<.25&&report.maxHeave<.22)
for(const angle of [0,37,90]){
  const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  const set=[{model:'yacht',id:'proa',angle,solid:true,sailing:{speed:15,wind:0,waves:.03}}]
  const def={inicio:0,fim:2,camera:{seguir8:'proa'},v8:{set,auto:false,floor:false,walls:[{id:'cais',p:[9*c,1,-9*s],size:[.04,8,50],yaw:a}]}}
  assert.deepEqual(diagnose({versao:8,cenas:[def]}),[])
  const sc={grp:new Group(),def,ents:{},extras:[]}
  prepareStage(sc);prepareMotion(sc)
  assert.ok(sc.motion8.events.some(e=>e.a==='cais'||e.b==='cais'))
  const hull=sc.grp.getObjectByName('Casco navegável')
  assert.ok(hull)
  const point=new Vector3()
  for(const fps of [12,24,30,60]){
    for(let f=0;f<=fps*2;f++){
      for(const update of sc.extras)update(f/fps)
      sc.grp.updateMatrixWorld(true)
      const pos=sc.targets8.get('proa')(f/fps)
      assert.ok(hull.getWorldPosition(point).distanceTo(new Vector3(...pos))<1e-6)
      if(f===2*fps)assert.ok(point.x*c-point.z*s>4.6)
      hull.traverse(o=>{
        if(!o.isMesh)return
        const v=o.geometry.attributes.position
        for(let k=0;k<v.count;k++){
          point.fromBufferAttribute(v,k).applyMatrix4(o.matrixWorld)
          report.clearance=Math.min(report.clearance,8.98-(point.x*c-point.z*s))
        }
      })
    }
    report.collisions++
  }
  descartar(sc.grp)
}
assert.ok(report.clearance>=-1e-6)
fs.mkdirSync('benchmarks/aceite',{recursive:true})
fs.writeFileSync('benchmarks/aceite/veleiro.json',JSON.stringify(report,null,2))
console.log(report)

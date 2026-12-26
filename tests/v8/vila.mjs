import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {planeNear} from '../../engine/v8/depth.js'
import {prepareStage} from '../../engine/v8/scene.js'
import {bake} from '../../engine/v8/physics.js'
import {suspendedLoad} from '../../engine/v8/sling.js'
import {rotorcraft} from '../../engine/v8/aerodynamics.js'
import {descartar} from '../../engine/lotes.js'
import {inspect,diagnose} from '../../tools/v8/diagnostico.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'

assert.equal(planeNear({},6),.5)
assert.equal(planeNear({},7),.015)
assert.equal(planeNear({ambiente:{fundo:'litoral'}},7),.015)
assert.equal(planeNear({ambiente:{fundo:'litoral'}},8),.24)
assert.equal(planeNear({v8:{city:{cinematic:true}}},8),.24)
assert.equal(planeNear({v8:{set:[{model:'ocean'}]}},8),.36)
assert.throws(()=>planeNear({v8:{near:-1}},8))
assert.ok(diagnose({versao:8,cenas:[{dur:1,v8:{near:0}}]}).some(e=>e.includes('near')))
const report={doors:0,samples:0,swings:0,clearance:Infinity}
const rates=[12,24,30,60]
function stage(def){
  const scene={grp:new T.Group(),def,ents:{},extras:[]}
  prepareStage(scene)
  return scene
}
for(const angle of [0,37,90])for(const open of [false,true])for(const scale of [1,1.5]){
  const at=[3,0,-5],rad=angle*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad)
  const model={id:'casa',model:'coastHouse',open,angle,at,scale,variant:angle%5,solid:true,floors:open?2:1}
  const def={inicio:0,fim:2,v8:{set:[model]}}
  assert.deepEqual(diagnose({versao:8,cenas:[def]}),[])
  const house=stage(def)
  assert.deepEqual(inspect(house.grp).errors,[])
  const path=t=>[3+s*(5-t*6)*scale,.94,-5+c*(5-t*6)*scale]
  const simulation=bake([...house.walls8,{id:'ator',size:[.56,1.88,.56],mass:74,p:path(0),path,yaw:rad}],2,{gravity:[0,0,0]})
  for(const fps of rates){
    for(let frame=0;frame<=fps*2;frame++){
      const {x,z}=simulation.sample('ator',frame/fps)
      const depth=(x-3)*s+(z+5)*c
      assert.ok(depth>=(open?-2.22:2.444)*scale+.279,'atravessamento em '+angle+' graus')
      if(frame===fps*2&&open)assert.ok(depth<0,'Não entrou')
    }
    report.doors++
  }
  descartar(house.grp)
}
const read=name=>JSON.parse(fs.readFileSync('projects/entrega-no-farol/'+name+'.json'))
const {sb}=prepararStoryboard(read('storyboard'),{palavras:read('palavras')})
const def=sb.cenas.find(c=>c.gancho8?.marcas.some(m=>m.id==='baixar'))
const sc=stage(def)
const box=sc.grp.getObjectByName('Encomenda suspensa')
const cable=sc.grp.getObjectByName('Cabo do guincho')
assert.ok(box&&cable)
const deck=19.698,world=new T.Box3()
for(const fps of rates)for(const frame of [0,...Array.from({length:Math.floor((def.fim-def.inicio)*fps)},(_,k)=>k+1),0,3]){
  const t=frame/fps
  for(const update of sc.extras)update(def.inicio+t)
  sc.grp.updateMatrixWorld(true)
  world.setFromObject(box,true)
  const distance=world.min.y-deck
  assert.ok(distance>=-1e-5,'Atravessou a varanda '+distance)
  report.clearance=Math.min(report.clearance,distance)
  const end=cable.localToWorld(new T.Vector3(0,-1,0))
  assert.ok(end.distanceTo(box.getWorldPosition(new T.Vector3()))<1e-6)
  if(t>2.4){
    assert.ok(distance<.001,'Caixa suspensa '+distance)
    assert.ok(world.min.x>2.05&&world.max.x<4.44&&world.min.z>-1.53&&world.max.z<1.53)
  }
  if(t===0)assert.ok(distance>7)
  report.samples++
}
descartar(sc.grp)
const pilot=rotorcraft({duration:4,clearance:30,controls:[{time:0,cyclic:.18,collective:1.07},{time:1,cyclic:0}]})
const swing=suspendedLoad(pilot,4,{start:.22,end:2,drop:4.8})
const frozen=swing(1.31)
for(let i=0;i<960;i++){
  const t=i/240,p=swing(t)
  assert.ok(Number.isFinite(p.y)&&p.y<pilot(t).y)
  report.swings++
}
assert.ok(Math.abs(frozen.x-pilot(1.31).x-.113)>.05)
assert.deepEqual(swing(1.31),frozen)
assert.throws(()=>suspendedLoad(pilot,4,{start:1,end:1,drop:2}))
fs.mkdirSync('benchmarks/vila',{recursive:true})
fs.writeFileSync('benchmarks/vila/contatos.json',JSON.stringify(report,null,2))
console.log(report)

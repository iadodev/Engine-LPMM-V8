import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {prepareMotion,style8} from '../../engine/v8/scene.js'
import {group,studio} from '../../engine/v8/mesh.js'
import {catalog} from '../../engine/v8/catalog.js'
import {drive} from '../../engine/v8/drive.js'
import {district} from '../../engine/v8/city.js'
import {shot,storyboard} from '../../engine/v8/director.js'
import {trajeto,poseBase} from '../../engine/cena.js'
import {descartar} from '../../engine/lotes.js'
import {makePreset,animate} from '../../assets/index.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {diagnose,inspect} from '../../tools/v8/diagnostico.mjs'
import {EFEITOS,GRUPOS_SONS} from '../../tools/som/efeitos.mjs'
import {cuesAutomaticos,cuesManuais8} from '../../tools/som/audio.mjs'
import {inserir} from '../../tools/som/espaco74.mjs'
const results={assets:{},people:[],sounds:{},benchmark:[]}
for(const [id,fn] of Object.entries(catalog)){
  const root=group(),s=studio(root)
  fn(s,root,{})
  const update=s.finish()
  for(const u of [0,.5,1,.5]){
    update(2*u,u)
    const data=inspect(root)
    assert.deepEqual(data.errors,[],id)
    assert.ok(data.triangles>0,id)
    results.assets[id]=data
  }
  descartar(root)
}
{
  const root=group(),s=studio(root),walls=[]
  district(s,root,{seed:314,traffic:true,extended:true,interiors:true},walls)
  s.finish()(1,.5)
  const stats=inspect(root)
  assert.deepEqual(stats.errors,[])
  assert.equal(walls.filter(w=>w.id.startsWith('tunel-')).length,3)
  assert.equal(walls.filter(w=>w.kinematic).length,6)
  assert.equal(walls.filter(w=>w.id.startsWith('cidade-morro-')).length,36)
  assert.equal(new Set(walls.map(o=>o.id)).size,walls.length)
  results.coast={...stats,walls:walls.length}
  descartar(root)
}
const actor={tipo:'personagem',def:{},pos0:[0,0,0],tamanho:[.6,1.8,.6],escala:1,id:'a',
 segs:[{a:[0,0,0],b:[9,0,0],len:9,m:{de:5,ate:6},altura:0,ease:u=>u}],yaw0:0,eventosYaw:[]}
const scene={def:{inicio:5,fim:6,v8:{auto:false,walls:[{id:'w',p:[2,1,0],size:[.1,2,4]}]}},ents:{a:actor},ctx:{versao:8}}
prepareMotion(scene,trajeto)
const hold=group()
for(const t of [6,5.12,5.7,5,6]){
  poseBase(scene,actor,t,hold)
  assert.ok(Math.abs(hold.position.x-Math.min((t-5)*9,1.67))<.0001)
}
assert.ok(scene.motion8.events.length)
results.lastPoseX=hold.position.x
for(const hair of ['coque','moicano','cachos']){
  const c=makePreset('homem')
  style8(c,{hair,backpack:true,glasses:true,fingers:true,beard:true})
  const lock=c.joints.head.children.find(b=>b.position.y===.37)
  assert.ok(lock)
  for(const clip of ['walk','run','jump','fall','crouch','sit','stand_up','wave','point','carry','open_door','drive','talk','surprised']){
    for(const t of [0,.4,.8]){
      animate(c,[[{clip,start:0,end:1,speed:1,fade:.05}]],t)
      assert.deepEqual(inspect(c.root).errors,[])
      assert.equal(lock.parent,c.joints.head)
    }
    results.people.push(hair+'/'+clip)
  }
  descartar(c.root)
}
const driver=drive([{time:0,gas:1,steer:.1},{time:1.13,brake:1}],3,{ground:(x,z)=>z*.05})
assert.ok(driver(.8).speed>driver(.4).speed&&driver(2.9).speed===0&&driver(2).x>0&&driver(2).y>.1)
const replay=drive([{time:0,gas:1,steer:.1},{time:1.13,brake:1}],3,{ground:(x,z)=>z*.05})
for(const t of [1.13,0,2.98,.8,.01,2,.4])assert.deepEqual(driver(t),replay(t))
const track=drive([{time:0,gas:1},{time:1.13,brake:1}],3)
assert.ok(track(3).z-5+2.17 < 2.85-.21)
results.clearance=2.85-.21-(track(3).z-5+2.17)
const take=shot(2,'Ensaio').lighting('dia').model('a','mansion',[0,0,0]).clone('a','b',{at:[16,0,0]})
 .orbit([0,2,0],12,3,0,90).sound('colisao',.75)
assert.throws(()=>take.sound('porta',2.01))
assert.throws(()=>take.clone('a','b'))
const board=storyboard('Ensaio',take,take)
assert.deepEqual(diagnose(board),[])
const {sb}=prepararStoryboard(board)
assert.equal(sb.cenas[1].camera.chaves[0].t,2)
assert.ok(cuesAutomaticos(sb).some(x=>x.som==='colisao'&&x.em===2.75))
assert.deepEqual(cuesManuais8(sb).map(s=>[s.em,s.ate]),[[.75,2],[2.75,4]])
assert.throws(()=>cuesManuais8({cenas:[{inicio:0,fim:2,sons:[{em:1,ate:3,som:'colisao'}]}]}))
const l=new Float32Array(6000),r=new Float32Array(6000)
inserir(l,r,new Float32Array(3000).fill(1),0,2500,.6,{interno:true,ate:1},2500)
assert.ok(l.some(x=>x>0)&&l.slice(2500).every(x=>x===0)&&r.slice(2500).every(x=>x===0))
board.cenas[0].v8.set.push({model:'ausente',solid:true})
assert.equal(diagnose(board).length,2)
const broken=storyboard('Intervalos',take)
broken.cenas[0].v8.walls=[{id:'a',p:[0,0,0],size:[0,2,1]}]
broken.cenas[0].camera.chaves[0].t='+4'
broken.cenas[0].sons[0].ate='+3'
assert.ok(diagnose(broken).length>=4)
for(const id of GRUPOS_SONS.producao){
 const audio=EFEITOS[id](1)
 assert.ok(audio.every(Number.isFinite)&&audio.some(v=>Math.abs(v)>.05),id)
 assert.deepEqual(audio,EFEITOS[id](1))
 results.sounds[id]=audio.length
}
const bad=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
bad.geometry.attributes.position.array[0]=NaN;bad.material.map=new T.Texture()
assert.equal(inspect(bad).errors.length,2)
bad.material=null;assert.equal(inspect(bad).errors.length,2)
for(let round=0;round<4;round++){
  const optimize=!!(round%2),root=group(),s=studio(root,optimize),start=performance.now()
  const walls=[]
  district(s,root,{seed:314,traffic:true},walls)
  const tick=s.finish()
  const ms=performance.now()-start
  tick(0,0)
  const before=new T.Box3().setFromObject(root,true)
  const sample=inspect(root);assert.deepEqual(sample.errors,[])
  const t0=performance.now()
  for(let i=0;i<90;i++){tick(i/30,i/90);root.updateMatrixWorld(true)}
  const updateMs=(performance.now()-t0)/90
  if(optimize){
    const prev=results.benchmark.at(-1)
    assert.ok(sample.draws<prev.draws)
    assert.equal(sample.triangles,prev.triangles)
    assert.ok(before.min.distanceTo(new T.Vector3(...prev.min))<.002)
  }
  results.benchmark.push({optimize,...sample,min:before.min.toArray(),walls:walls.length,buildMs:ms,updateMs,rssMiB:process.memoryUsage().rss/1048576})
  descartar(root)
  global.gc?.()
}
fs.writeFileSync('benchmarks/sistemas.json',JSON.stringify(results,null,2))
console.log(Object.keys(results.assets).length,'modelos',results.people.length,'combinações de animação',results.sounds)
console.table(results.benchmark.map(({optimize,draws,triangles,buildMs,updateMs,rssMiB})=>({optimize,draws,triangles,buildMs,updateMs,rssMiB})))

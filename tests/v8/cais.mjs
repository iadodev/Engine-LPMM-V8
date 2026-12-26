import {criarCameraEm} from '../../engine/camera.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {takes} from '../../preview/tomadas-v8.js'
import {parcelFlight} from '../../tools/v8/cais.mjs'
import {diagnose} from '../../tools/v8/diagnostico.mjs'
import {deckHeight} from '../../engine/v8/art/pier.js'
import {construirCena,atualizarCena} from '../../engine/cena.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {descartar} from '../../engine/lotes.js'

const path='benchmarks/cidade/cinema/'+(process.argv.includes('--previa')?'provas/':'')
const board=JSON.parse(fs.readFileSync(path+'storyboard.json','utf8'))
assert.equal(board.cenas.length,20)
assert.deepEqual(diagnose(board),[])
const broken=structuredClone(board)
broken.cenas[17].v8.set.find(x=>x.attach).attach='inexistente'
assert.ok(diagnose(broken).some(m=>m.includes('vínculo ausente')))
const report=parcelFlight(2.5)
const scene=new T.Scene()
const cast=takes(scene,board)
const views=['Encosta','Sala','Cozinha','Shopping','Interior do shopping','Interior do mercado','Farmácia','Orla','Hidroavião','Encomenda','Entrega']
for(const view of views){
 cast.set(view)
 for(const t of [.12,1.25,2.5,.12]){
   assert.equal(cast.update(t),t)
   scene.updateMatrixWorld(true)
   if(view==='Hidroavião'){
     const plane=scene.getObjectByName('Hidroavião · atitude')
     const prop=scene.getObjectByName('Hélice')
     assert.ok(Math.abs(plane.position.x-15*t)<1e-6)
     assert.ok(Math.abs(prop.rotation.x-2*Math.PI*t*13.2)<1e-6)
   }
   if(['Encomenda','Entrega'].includes(view)){
     const label=scene.getObjectByName('fita')
     assert.ok(label)
     assert.ok(label.parent)
     assert.ok(label.getWorldPosition(new T.Vector3()).y>=deckHeight-.0001)
   }
 }
 cast.dispose()
 assert.equal(scene.children.length,0)
}
const def=prepararStoryboard(board).sb.cenas[17]
const ctx={fps:24,scene,versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false}
const shot=construirCena(def,ctx)
let minGap=Infinity,checked=0
const frames=[12,24,30,60,120]
for(const fps of frames){
 for(let i=0;i<=2.5*fps;i++){
   atualizarCena(shot,def.inicio+i/fps,[])
   const holder=shot.ents.remessa.holder
   holder.updateWorldMatrix(true,true)
   const box=new T.Box3().setFromObject(holder,true)
   minGap=Math.min(minGap,report.edge-box.max.x,box.min.y-deckHeight)
   assert.equal(shot.grp.getObjectByName('fita').parent,holder)
   checked++
 }
}
assert.ok(minGap>=-.001,'Caixa além da superfície '+minGap)
const contacts=shot.motion8.events.filter(e=>e.a==='remessa'||e.b==='remessa')
for(const [obj,som] of [['engradado','colisao'],['@chao','impacto']]){
 const hit=contacts.find(e=>e.a===obj||e.b===obj)
 assert.ok(hit,'Contato ausente '+obj)
 const cue=def.sons.find(e=>e.som===som)
 assert.ok(Math.abs(hit.at+def.inicio-cue.em)<1/44100)
}
const jointsAtCut=['head','footL','footR','handL','handR']
const marker=ent=>jointsAtCut.map(key=>ent.ch.joints[key].getWorldPosition(new T.Vector3()))
const previousPose=marker(shot.ents.entregador)
const last=shot.ents.remessa.holder.position.clone()
descartar(shot.grp)
const take=prepararStoryboard(board).sb.cenas[18]
const pickup=construirCena(take,{...ctx,cenas:[take]})
const joints=pickup.ents.entregador.ch.joints, parcel=pickup.ents.remessa
const [w,h]=parcel.tamanho
const verify={samples:0,cut:0,grip:0,surfaceGap:0,slide:0,sole:[Infinity,-Infinity],lift:0}
const starts={}
for(let i=0;i<=300;i++){
 const t=i/120
 atualizarCena(pickup,take.inicio+t,[])
 pickup.grp.updateMatrixWorld(true)
 if(i===0)verify.poseCut=Math.max(...marker(pickup.ents.entregador).map((p,i)=>p.distanceTo(previousPose[i])))
 const box=parcel.holder.getWorldPosition(new T.Vector3())
 if(t<=.82)verify.cut=Math.max(verify.cut,last.distanceTo(box))
 verify.lift=box.y-last.y
 for(const [key,k] of [['L',1],['R',-1]]){
   const foot=joints['foot'+key],hand=joints['hand'+key]
   const base=foot.getWorldPosition(new T.Vector3())
   const floor=new T.Box3().setFromObject(foot,true).min.y-deckHeight
   verify.sole[0]=Math.min(verify.sole[0],floor)
   verify.sole[1]=Math.max(verify.sole[1],floor)
   if(!i)starts[key]=base
   verify.slide=Math.max(verify.slide,starts[key].distanceTo(base))
   if(t>=.82){
     const palm=hand.localToWorld(new T.Vector3(0,-.035,0))
     const skin=new T.Box3().setFromObject(hand,true)
     const gap=k===1?skin.min.x-box.x-w/2:box.x-w/2-skin.max.x
     verify.surfaceGap=Math.max(verify.surfaceGap,Math.abs(gap))
     assert.ok(skin.min.y>box.y&&skin.max.y<box.y+h)
     const target=box.clone().add(new T.Vector3(k*(w*.5+.068),h*.5+.012,-.076))
     verify.grip=Math.max(verify.grip,target.distanceTo(palm))
   }
 }
 verify.samples++
}
descartar(pickup.grp)
assert.ok(verify.poseCut<.001,'Mudança de pose no corte '+verify.poseCut)
assert.ok(verify.cut<1e-5,'Descontinuidade entre queda e coleta')
assert.ok(verify.grip<.002,'Perda de contato com a caixa')
assert.ok(verify.surfaceGap<.001,'Folga ou penetração da palma na face da caixa '+verify.surfaceGap)
assert.ok(verify.slide<.001,'Deslizamento do pé')
assert.ok(verify.sole.every(v=>Math.abs(v)<.001),'Sola fora da superfície do píer')
assert.ok(verify.lift>.85,'Carga não levantada')
const flight=prepararStoryboard(board).sb.cenas[16]
flight.v8.city=false
const plane=construirCena(flight,{...ctx,cenas:[flight]})
const pose=criarCameraEm({aspecto:9/16})
const camera=new T.PerspectiveCamera(52,9/16,.24,420)
const vertex=new T.Vector3(),matrix=new T.Matrix4()
const coverage={frames:0,vertices:0,x:0,y:0}
for(let i=0;i<60;i++){
 const t=flight.inicio+i/24
 atualizarCena(plane,t,[])
 plane.grp.updateMatrixWorld(true)
 const {pos,look,fov}=pose(plane,t)
 camera.position.copy(pos);camera.lookAt(look)
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 plane.grp.getObjectByName('correio').traverse(o=>{
   if(!o.isMesh)return
   matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
   const a=o.geometry.attributes.position
   for(let j=0;j<a.count;j++){
     vertex.fromBufferAttribute(a,j).applyMatrix4(matrix)
     assert.ok(Math.abs(vertex.z)<1)
     coverage.x=Math.max(coverage.x,Math.abs(vertex.x))
     coverage.y=Math.max(coverage.y,Math.abs(vertex.y))
     coverage.vertices++
   }
 })
 coverage.frames++
}
descartar(plane.grp)
assert.ok(coverage.vertices>0&&coverage.x<.96&&coverage.y<.96,'Aeronave fora do quadro '+JSON.stringify(coverage))
const result={views,frames,checked,minGap,contacts,verify,coverage}
fs.writeFileSync(path+'cais.json',JSON.stringify(result,null,2))
console.log(result)

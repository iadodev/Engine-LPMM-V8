import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {construirCena,atualizarCena} from '../../engine/cena.js'
import {criarCameraEm} from '../../engine/camera.js'
import {descartar} from '../../engine/lotes.js'
import {fixedWing,rotorcraft} from '../../engine/v8/aerodynamics.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {diagnose,inspect} from '../../tools/v8/diagnostico.mjs'
const near=(x,y,m='')=>assert.ok(Math.abs(x-y)<1e-6,m+' '+x+' ≠ '+y)
const camera=criarCameraEm({aspecto:9/16})
const aircraft=(model,flight,angle=0,scale=1)=>({id:'voo',model,at:[0,50,0],flight,solid:true,angle,scale})
function build(def){
 const ctx={fps:24,scene:new T.Scene(),versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false}
 const sc=construirCena(def,ctx)
 sc.grp.visible=true
 return sc
}
function pose(sc,t){
 atualizarCena(sc,t,[])
 sc.grp.updateMatrixWorld(true)
 const frame=sc.grp.getObjectByProperty('name',sc.def.v8.set[0].model==='helicopter'?'Helicóptero · atitude':sc.def.v8.set[0].model==='turboprop'?'Bimotor · atitude':'Hidroavião · atitude')
 const {pos,look}=camera(sc,t),center=frame.getWorldPosition(new T.Vector3())
 near(look.distanceTo(center),0,'câmera')
 near(pos.distanceTo(center),30,'distância')
 return new T.Box3().setFromObject(frame,true)
}
const details=[]
function impact(name,obj,axis,limit,wallSize,sign=1){
 const p=[0,50,0];p[axis]+=limit*sign
 const sc=build({inicio:0,fim:2,diretor:false,vida:false,detalhe:0,camera:{tipo:'fixa',seguir8:'voo',pos:[0,0,30],olha:[0,0,0],antiParede:false},v8:{auto:false,set:[obj],walls:[{id:'barreira',p,size:wallSize}]}})
 try{
   atualizarCena(sc,0,[])
   const driver=sc.drivers8[0].spec
   assert.ok(sc.motion8.events.length>0,'Contato ausente '+name)
   const threshold=p[axis]*sign-wallSize[axis]/2
   let min=Infinity,frames=0
   for(const fps of [12,24,30,60,0]){
     const times=fps?Array.from({length:fps*2+1},(_,i)=>i/fps):[0,.8,1.77,.016,2,.31,1.999]
     for(const t of times){
       const bounds=pose(sc,t)
       const d=threshold-sign*(sign>0?bounds.max:bounds.min).getComponent(axis)
       min=Math.min(min,d)
       assert.ok(d>=-1e-5,name+' malha cruzou '+d+' m em '+t)
       frames++
     }
   }
   if(name.includes("contra piso"))assert.ok(min<.01,"Patins acima do solo")
   details.push({name,frames,primeiroContato:sc.motion8.events[0],folgaMinima:min,size:driver.size})
 }finally{descartar(sc.grp)}
}
const hover=rotorcraft()
for(const t of [2,3.783,.46,0,5])near(hover(t).y,0)
assert.ok(rotorcraft({controls:[{time:0,collective:1.3}]})(1).y>0)
assert.ok(fixedWing({controls:[{time:0,alpha:.35}]})(.5).stall===1)
assert.ok(fixedWing({controls:[{time:0,bank:.4}]})(1.5).z>1)
assert.throws(()=>rotorcraft({mass:0}))
assert.throws(()=>fixedWing({area:-1}))
assert.throws(()=>fixedWing({controls:[{time:0,bank:2}]}))
assert.throws(()=>rotorcraft({controls:[{time:0},{time:0}]}))
impact('hidroavião a 115 m/s',aircraft('seaplane',{airspeed:115,controls:[{time:0,alpha:-.043,throttle:.23}]}),0,21,[.012,200,200])
impact('curva e inclinação',aircraft('seaplane',{controls:[{time:0,bank:.34}]}),0,24,[.021,200,200])
impact('bimotor em escala',aircraft('turboprop',{},-90,.72),2,26,[180,180,.015])
impact('rotor contra teto',aircraft('helicopter',{controls:[{time:0,collective:1.64}]}),1,6,[150,.02,150])
impact('helicóptero contra piso',aircraft('helicopter',{clearance:32,controls:[{time:0,collective:.25}]}),1,6,[150,.02,150],-1)
impact('helicóptero inclinado',aircraft('helicopter',{clearance:20,controls:[{time:0,collective:1.23,cyclic:.45}]}),0,11,[.02,160,160])

const read=p=>JSON.parse(fs.readFileSync('projects/entrega-no-farol/'+p+'.json'))
const board=read('storyboard'),palavras=read('palavras')
assert.deepEqual(diagnose(board),[])
const invalid=structuredClone(board)
invalid.cenas[1].gancho8.camera.seguir8='ausente'
assert.ok(diagnose(invalid).some(s=>s.includes('alvo móvel')))
const {sb}=prepararStoryboard(board,{palavras})
let samples=0
for(const def of sb.cenas){
  const sc=build(def)
  try{
    let last
    for(const u of [0,.25,.5,.75,.999,.5]){
      const t=def.inicio+u*(def.fim-def.inicio)
      atualizarCena(sc,t,[])
      const result=camera(sc,t)
      assert.ok([...result.pos.toArray(),...result.look.toArray(),result.fov].every(Number.isFinite))
      if(u===.5){
        if(last)near(last.distanceTo(result.pos),0)
        last=result.pos
      }
      if(!u)assert.deepEqual(inspect(sc.grp).errors,[])
      samples++
    }
  }finally{descartar(sc.grp)}
}
fs.mkdirSync('benchmarks/voo',{recursive:true})
fs.writeFileSync('benchmarks/voo/colisoes.json',JSON.stringify({details,samples},null,2))
console.log('Voo OK',details.length,'cenários',details.reduce((a,b)=>a+b.frames,0),'amostras de contato',samples,'poses do filme')


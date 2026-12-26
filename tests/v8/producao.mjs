import assert from 'node:assert/strict'
import fs from 'node:fs'
import {makeScenery,updateScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'
import {descartar} from '../../engine/lotes.js'
import {bake} from '../../engine/v8/physics.js'
import {cuesAutomaticos} from '../../tools/som/audio.mjs'
const {shots,events}=JSON.parse(fs.readFileSync('benchmarks/producao/eventos.json'))
let end=0
const cenas=shots.map(s=>({...s,inicio:end,fim:end+=s.seconds}))
const steps=versao=>cuesAutomaticos({versao,cenas}).filter(c=>c.som==='passo')
const scheduled=steps(8),reference=events.filter(e=>e.foot)
assert.equal(reference.length,33)
assert.equal(scheduled.length,reference.length)
const signals=cuesAutomaticos({versao:8,cenas}).filter(c=>c.som==='sinal_pedestre')
assert.equal(signals.length,8)
assert.ok(Math.abs(signals[0].em-events.find(e=>e.signal).at)<1/44100)
assert.ok(signals.at(-1).em<scheduled.at(-1).em)
const error=Math.max(...scheduled.map((cue,i)=>Math.abs(cue.em-reference[i].at)))
assert.ok(error<1/44100)
assert.equal(steps(7).length,0)
cenas[0].v8.set[0].climb.audio=false
assert.equal(steps(8).length,15)
cenas[1].v8.city.crossing.audio=false
assert.equal(steps(8).length,0)
for(const seconds of [0.003,1.46,4.017,7]){
 const sim=bake([{id:'a',size:[.5,.5,.5],p:[0,1,0],path:t=>[2*t,1,0]}],seconds)
 for(const t of [0,seconds-.001,seconds,seconds+1])
   assert.ok(Math.abs(sim.sample('a',t).x-2*Math.min(seconds,t))<1e-6,'tempo '+t)
}
function pose(o,t){
 updateScenery(o,t)
 o.updateMatrixWorld(true)
 const a=[]
 o.traverse(m=>{a.push(...m.matrixWorld.elements,m.material?.emissiveIntensity??0)})
 assert.ok(a.every(Number.isFinite))
 return a
}
const ids=['arraia','libelula','mosquito','vagalume','placa_petri','chave_inglesa_obj','frigideira','sapateira_branco','sapateira_madeira','sapateira_preto']
for(const version of [7,8]){
 definirVersaoCenario(version)
 for(const id of ids){
   const o=makeScenery(id)
   assert.equal(!!o.userData.art8?.model,version===8,id)
   const zero=pose(o,0),a=pose(o,.37)
   pose(o,1.62)
   assert.deepEqual(pose(o,.37),a,id)
   if(version===8&&ids.indexOf(id)<4)assert.notDeepEqual(a,zero,id)
   descartar(o)
 }
}
const result={signals:signals.length,scheduled:scheduled.length,maxTimeError:error,models:ids.length,animated:4,versions:[7,8],durations:4}
fs.writeFileSync('benchmarks/producao/integracao.json',JSON.stringify(result,null,2))
console.log(result)

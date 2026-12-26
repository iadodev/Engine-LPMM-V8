// Exercita o mesmo caminho que player e exportador usam, incluindo rig, postura e desenho do veículo.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {construirCena,atualizarCena} from '../../engine/cena.js'
import {descartar} from '../../engine/lotes.js'
import {prepararStoryboard} from '../../engine/padroes.js'
const data=[]
function scene(def){
  def={inicio:0,fim:2,diretor:false,vida:false,detalhe:0,...def,v8:{auto:false,...def.v8}}
  const ctx={fps:24,scene:new T.Scene(),versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false}
  const sc=construirCena(def,ctx)
  sc.grp.visible=true
  return sc
}
const actor=(x,end,clip='walk',id='a')=>({id,preset:'homem',pos:[x,0,0],desviar:false,movimentos:[{de:0,ate:2,para:[end,0,0],clip,desviar:false}]})
const wall=(id,x,y,z,size)=>({id,p:[x,y,z],size})
const partition=wall('parede',2,1,0,[.02,2,12])
const test=(name,def,predicate)=>{
  const sc=scene(def)
  try{
    for(const fps of [12,24,30,60,0]){
      const times=fps?Array.from({length:2*fps+1},(_,i)=>i/fps):[0,.58,1.94,.022,2]
      for(const t of times){
        atualizarCena(sc,t,[])
        const pos=id=>sc.ents[id||'a'].holder.position
        assert.ok(predicate(pos,t,sc),name+' em '+t+'s '+JSON.stringify(sc.ents.a?.holder.position))
      }
      data.push({name,fps:fps||'busca',frames:times.length})
    }
  }finally{descartar(sc.grp)}
}
for(const [clip,dist] of [['walk',3],['run',14]])test(clip,{personagens:[actor(0,dist,clip)],v8:{walls:[partition]}},(p,t)=>p().x<=1.710001&&(t<2||p().x>1.709))
test('queda',{personagens:[{id:'a',preset:'mulher',pos:[0,5,0],corpo8:{dynamic:true},acoes:[{clip:'fall',de:0,ate:1}]}]},(p,t)=>p().y>=-1e-6&&(t<1.3||p().y<.01))
test('porta',{personagens:[actor(0,5)],v8:{walls:[wall('e',2,1,1.5,[.15,2,2]),wall('d',2,1,-1.5,[.15,2,2])]}},(p,t)=>Math.abs(p().x-2.5*t)<.001)
test('móveis',{personagens:[actor(0,5)],objetos:[-1,1].map(i=>({asset:'mesa',id:'mesa'+i,pos:[2,0,i*1.53]})),v8:{auto:true}},(p,t)=>Math.abs(p().x-2.5*t)<.001)
test('encontro',{personagens:[actor(0,4),actor(4,0,'walk','b')]},p=>p('b').x-p().x>=.55999)
const crate=(id,y)=>({id,asset:'caixa_madeira',pos:[0,y,0],corpo8:{dynamic:true}})
test('carga',{objetos:[crate('a',4)]},(p,t)=>p().y>=-1e-6&&(t<1.5||p().y<.001))
const auto={asset:'carro_sedan',id:'a',pos:[0,0,-9],movimentos:[{de:0,ate:.3,para:[0,0,5]}],corpo8:{mass:1100}}
test('choque',{objetos:[auto],v8:{walls:[wall('muro',0,1,0,[8,2,.025])]}},(p,t,c)=>p().z+c.ents.a.tamanho[2]/2<-.011&&(t<.4||p().z>-5))
test('pilha',{objetos:[crate('a',.1),crate('b',2),crate('c',4)]},(p,t,c)=>p().y>=-1e-6&&Math.min(p('b').y-p().y,p('c').y-p('b').y)>=c.ents.a.tamanho[1]-.00001)
test('carro parado',{objetos:[{...auto,id:'b',pos:[3,0,0],movimentos:[],corpo8:{fixed:true}}],personagens:[actor(0,6)]},(p,t,c)=>p().x+.28<=3-c.ents.b.tamanho[0]/2+.0001&&(t<2||p().x>.2))
const coupe={model:'coupe',solid:true,id:'esportivo',at:[-5,0,0],angle:90,controls:[{time:0,gas:1}]}
test('cupê com CCD na malha visível',{v8:{walls:[partition],set:[coupe]}},(p,t,c)=>{
  const car=c.grp.getObjectByName('chassi')
  const bb=new T.Box3().setFromObject(car,true)
  const pose=c.motion8.sample('esportivo',t)
  return Math.abs(pose.x-(car.position.z-5))<1e-6&&bb.max.x<=1.99001&&(t<1.6||bb.max.x>=1.91)
})
assert.throws(()=>atualizarCena(scene({v8:{set:[{...coupe,door:1}]}}),1,[]),/portas fechadas/)
for(const steer of [-.27,.27])test('curva '+steer,{v8:{walls:[partition],set:[{...coupe,controls:[{time:0,gas:1,steer}]}]}},(p,t,c)=>{
  const car=c.grp.getObjectByName('chassi')
  const box=new T.Box3().setFromObject(car,true)
  return box.max.x<=1.99001&&(t<1.6||Math.abs(car.rotation.y)>.45&&box.max.x>1.28)
})
test('pé no piso em cena',{personagens:[actor(0,3)]},(p,t,c)=>{
  const {footL,footR}=c.ents.a.ch.joints
  c.grp.updateWorldMatrix(true,true)
  return Math.min(...[footL,footR].map(o=>new T.Box3().setFromObject(o,true).min.y))>=-1e-6
})
function visit(x,doorDelay){
  return {personagens:[{id:'a',preset:'mulher',pos:[x,.252,6.62],desviar:false,
    movimentos:[{de:0,ate:2,para:[x,.252,2.51],clip:'walk',desviar:false}]}],
    v8:{city:{seed:314,traffic:false,interiors:true,doorDelay,doorDuration:.5}}}
}
for(const x of [0,16,32]){
  const leaf='cidade-'+x+'_0-porta1'
  test('porta fechada em '+x,visit(x,3),(p,t,c)=>{
    const right=c.grp.getObjectByName(leaf)
    const gap=p().z-.28*c.ents.a.escala-(4.256+.112)
    return gap>=-1e-6&&(t<1.3||gap<.0001)&&Math.abs(right.position.x-.606)<1e-5
  })
  test('porta em movimento em '+x,visit(x,.395),(p,t,c)=>{
    const draw=c.grp.getObjectByName(leaf).position.x
    const body=c.motion8.sample(leaf,t)
    return Math.abs(x+draw-body.x)<.0004&&Math.abs(p().z-(6.62-2.055*t))<.00002
  })
}
const board=JSON.parse(fs.readFileSync('projects/cidade-v8/storyboard.json'))
const demo=prepararStoryboard(board).sb.cenas[9]
const actual=scene(demo)
atualizarCena(actual,demo.inicio+1,[])
const impact=actual.motion8.events.find(e=>e.a==='barreira'||e.b==='barreira')
const cue=demo.sons.find(e=>e.som==='colisao')
assert.ok(Math.abs(impact.at+demo.inicio-cue.em)<1/44100)
fs.writeFileSync('benchmarks/cenas.json',JSON.stringify({data,impact,cue,sceneStart:demo.inicio},null,2))
// Gesto que vai até o corte não volta ao repouso antes dele.
{
  const sc=scene({fim:4,personagens:[{id:'a',preset:'homem',pos:[0,0,0],corpo8:false,acoes:[{clip:'idle',de:0,ate:2},{clip:'palma_pare',de:2,ate:4}]}]})
  const mao=t=>{atualizarCena(sc,t,{});sc.grp.updateMatrixWorld(true);return sc.ents.a.ch.joints.handR.getWorldPosition(new T.Vector3())}
  const firme=mao(3.5).clone(),parado=mao(1).clone()
  assert.ok(firme.distanceTo(parado)>.3,'o gesto deveria mover a mão')
  assert.ok(mao(3.97).distanceTo(firme)<.03,'a pose sumiu antes do corte')
  descartar(sc.grp)
}
console.log(data.length,'execuções de cena',impact.at,'s até o impacto')

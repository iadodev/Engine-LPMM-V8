import {bake} from '../../engine/v8/physics.js'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const wall=(x=2)=>({id:'parede',p:[x,1,0],size:[.02,3,6],fixed:true})
const floor={id:'solo',size:[100,1,100],fixed:true,p:[0,-.5,0]}
const actor=(speed,x=0,z=0,id='p')=>({id,p:[x,.9,z],size:[.6,1.8,.6],mass:70,path:t=>[x+speed*t,.9,z]})
const box=(id='p',y=4)=>({id,p:[0,y,0],size:[1,1,1]})
const car={id:'carro',p:[-8,.8,0],size:[4,1.6,1.9],mass:1200,v:[42,0,0],mu:0}
const trials=[
 ['andar',[wall(),actor(1.65)],(s,t)=>s().x<=1.69001&&(t<1.2||s().x>1.68)],
 ['correr',[wall(),actor(9)],(s,t)=>s().x<=1.69001&&(t<.3||s().x>1.68)],
 ['queda',[floor,{...actor(0),path:null,p:[0,12,0]}],(s,t)=>s().y>=.89999&&(t<1.8||s().y<.901)],
 ['porta',[actor(3),...[-1,1].map(z=>({...wall(),id:'batente'+z,p:[2,1,z*2],size:[.02,2,3]}))],(s,t)=>Math.abs(s().x-3*t)<.0001],
 ['moveis',[actor(2),...[-1,1].map(z=>({...wall(),id:'mesa'+z,p:[2,.5,z*.95],size:[3,1,1.2]}))],(s,t)=>Math.abs(s().x-2*t)<.0001],
 ['encontro',[actor(3),actor(-3,5,0,'q')],(s,t)=>s('q').x-s().x>=.59999&&(t<1||s().x>2.19)],
 ['objeto',[floor,box()],(s,t)=>s().y>=.49999&&(t<1||s().y<.501)],
 ['veiculo',[floor,wall(0),car],(s,t)=>s('carro').x<=-2.00999&&(t<.5||s('carro').x>-2.02)],
 ['pilha',[floor,box('p',.55),box('q',1.62),box('r',2.71)],(s,t)=>s().y>=.49999&&s('q').y-s().y>=.99999&&s('r').y-s('q').y>=.99999&&(t<1||s('r').y<2.501)],
 ['pedestre',[actor(4),{...car,p:[4,.8,0],fixed:true}],(s,t)=>s().x<=1.70001&&(t<1||s().x>1.69)],
 ['ccd 1600 m/s',[actor(1600),wall()],(s,t)=>s().x<=1.69001&&(t<.02||s().x>1.68)],
 ['passageiro contra carro em movimento',[actor(-1,5),{...car,v:[4,0,0],path:t=>[-4+4*t,.8,0],p:[-4,.8,0]}],s=>s().x-s('carro').x>=2.29999],
 ['parede oblíqua',[actor(12),{...wall(),yaw:.35,size:[.02,3,200]}],s=>(s().x-2)*Math.cos(.35)-s().z*Math.sin(.35)<-.38]
]
const results=[]
for(const [name,specs,ok] of trials){
 try{
 const a=bake(specs,2),b=bake(specs,2)
 assert.deepEqual(a.events,b.events)
 for(const fps of [12,24,30,60,120,0]){
   const times=fps?Array.from({length:fps*2+1},(_,i)=>i/fps):[0,.016,.059,.45,.51,1.8,2,.7]
   for(const t of times){
     const sample=(id='p')=>a.sample(id,t)
     assert.ok(ok(sample,t),name+' t='+t+' '+JSON.stringify(specs.map(o=>sample(o.id))))
     for(const o of specs)assert.deepEqual(sample(o.id),b.sample(o.id,t))
   }
   results.push({name,fps:fps||'quedas e busca',samples:times.length,ok:true})
 }
 }catch(e){console.error(name,e.message);results.push({name,ok:false,error:e.message});process.exitCode=1}
}
assert.equal(bake([actor(9),wall()],2).events.length,1,'pressão contínua repetiu impacto')
const rebounds=bake([floor,{...box(),bounce:.65}],2)
assert.ok(rebounds.events.length>=2,'não detectou um novo impacto após separar')
assert.throws(()=>bake([{...actor(2),path:t=>t?[1,2,3]:null}],1),/Trajetória inválida/)
const motion=bake([{...box(),impulses:[{at:0,value:[1,0,0]}],accelerate:()=>[2,0,0]}],1,{gravity:[0,0,0]})
assert.ok(Math.abs(motion.sample('p',1).x-2)<.01)
// Carro empurra seis pessoas contra a parede: antes a cena inteira falhava por falta de convergência.
{
 const gente=Array.from({length:6},(_,i)=>actor(0,3+.61*(i%3),(i>2?.7:-.1)+.02*i,'g'+i)),muro={id:'muro',p:[5.6,1,0],size:[.2,3,8],fixed:true}
 const s=bake([...gente,muro,{...car,p:[-4,.8,0],v:[0,0,0],yaw:.12,path:t=>[-4+6*t,.8,.3*t]}],3)
 const ids=['carro',...gente.map(g=>g.id)]
 for(let t=0;t<=3;t+=1/30){
  for(const id of gente.map(g=>g.id))assert.ok(s.sample(id,t).x<=5.5-.3+1e-4,id+' atravessou o muro')
  for(const [i,a] of gente.entries())for(const b of gente.slice(i+1)){const p=s.sample(a.id,t),q=s.sample(b.id,t);assert.ok(Math.max(Math.abs(p.x-q.x),Math.abs(p.z-q.z))>.6-2e-3,a.id+' dentro de '+b.id)}
 }
 assert.ok(ids.every(id=>Number.isFinite(s.sample(id,3).x)));assert.ok(s.stalls.length&&s.stalls[0]>0&&s.stalls[0]<3);console.log('prensados:',s.stalls.length,'subpassos contidos')
}
const linked=bake([floor,box()],1,{joints:[{a:'p',b:'solo',length:3,k:200,damping:26}]})
assert.ok(Math.abs(linked.sample('p',1).y-2.45)<.01)
mkdirSync('benchmarks',{recursive:true})
writeFileSync('benchmarks/physics.json',JSON.stringify(results,null,2))
console.log(results.filter(r=>r.ok).length,'combinações aprovadas de',trials.length*6)


// Frota em curva, rampa e frenagem; batidas laterais entre veículos; porta em declive e em movimento;
// passageiros no impacto; barcos e avião contra obstáculos. Sempre com a malha real, várias taxas e busca aleatória.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Euler,Vector3} from 'three'
import {group} from '../../engine/v8/mesh.js'
import {prepareStage,prepareMotion} from '../../engine/v8/scene.js'
import {fleetTypes} from '../../engine/v8/fleet.js'
import {descartar} from '../../engine/lotes.js'
const V=(...p)=>new Vector3(...p),UP=V(0,1,0),tipos=Object.keys(fleetTypes),carros=tipos.filter(a=>fleetTypes[a][0])
const m={curvas:0,rampas:0,frenagens:0,batidas:0,portas:0,taxas:0,barcos:0,voo:0,derrapagem:0,sobraMalha:-9,penetracao:-9}
function montar(set,{fim=3,walls=[],floor=false,ents={},track}={}){
  const s={grp:group(),ents,extras:[],def:{inicio:0,fim,v8:{set,walls,auto:false,floor}}}
  prepareStage(s);prepareMotion(s,track)
  s.em=t=>{for(const f of s.extras)f(t);s.grp.updateMatrixWorld(true);return s}
  return s
}
const TAXAS=[12,24,30,60,0],tempos=(fps,fim)=>fps?Array.from({length:fim*fps+1},(_,i)=>i/fps):[0,fim*.71,fim*.13,fim,fim*.49,.016]
// vértices reais do veículo no espaço do mundo
function vertices(raiz,f,pula){
  const p=V()
  raiz.traverse(o=>{
    if(!o.isMesh||pula?.(o))return
    const a=o.geometry.attributes.position
    for(let i=0;i<a.count;i++)f(p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld))
  })
}
const daPorta=o=>{for(let p=o;p;p=p.parent)if(p.name==='dobradica')return true;return false}

const tam={}
for(const asset of tipos){
  // Curva: o eixo traseiro rola sem escorregar de lado e o raio obedece ao esterço.
  const curva=montar([{model:'fleet',id:'v',asset,solid:true,controls:[{time:0,gas:.8,steer:.22},{time:1.6,gas:.2,steer:-.3},{time:2.4,brake:1}]}]),d=curva.drivers8[0].spec
  const carro=curva.vehicles8.get('v'),eixos=carro.parts,tras=Math.min(...eixos.map(e=>e.o.parent.position.z)),traseiras=eixos.filter(e=>e.o.parent.position.z===tras)
  tam[asset]=carro.size
  let antes
  for(let i=0;i<=90;i++){
    const t=i/30;curva.em(t);const a=carro.desired(t),tomba=carro.lean?Math.sin(a.roll)*traseiras[0].radius:0 // moto deitada: conta o ponto de contato, não o cubo
    const q=traseiras.map(e=>e.o.getWorldPosition(V()).add(V(tomba*Math.cos(a.yaw),0,-tomba*Math.sin(a.yaw)))),c=q.reduce((x,y)=>x.add(y),V()).divideScalar(q.length)
    if(antes){
      const mov=c.clone().sub(antes.c),lado=Math.abs(mov.x*Math.cos((a.yaw+antes.yaw)/2)-mov.z*Math.sin((a.yaw+antes.yaw)/2)),frente=Math.hypot(mov.x,mov.z)
      if(frente>.02)m.derrapagem=Math.max(m.derrapagem,lado/frente)
    }
    antes={c,yaw:a.yaw}
    if(i%6===0){ // a caixa de colisão contém a malha inclinada pela suspensão
      const s=curva.motion8.sample('v',t),yaw=a.yaw
      vertices(curva.grp,p=>{p.sub(V(s.x,s.y,s.z)).applyAxisAngle(UP,-yaw);m.sobraMalha=Math.max(m.sobraMalha,Math.abs(p.x)-d.size[0]/2,Math.abs(p.z)-d.size[2]/2)})
    }
    m.curvas++
  }
  descartar(curva.grp)
  // Rampa de 14% e frenagem na descida.
  // rampa de até 14%, limitada pelo que o motor de cada um vence
  const H=Math.min(1.4,fleetTypes[asset][2]*.45),profile={samples:[[-20,0],[4,0],[14,H],[24,H],[34,0],[120,0]]}
  const rampa=montar([{model:'fleet',id:'v',asset,solid:true,profile,controls:[{time:0,gas:1},{time:5,brake:1}]}],{fim:8}),r=rampa.vehicles8.get('v'),spec=rampa.drivers8[0].spec
  let topo=0,arfagem=0
  for(let i=0;i<=80;i++){
    const t=i/10;rampa.em(t);const a=r.desired(t),s=rampa.motion8.sample('v',t)
    topo=Math.max(topo,a.y);arfagem=Math.max(arfagem,Math.abs(a.pitch))
    vertices(rampa.grp,p=>{p.sub(V(s.x,s.y,s.z));m.sobraMalha=Math.max(m.sobraMalha,Math.abs(p.x)-spec.size[0]/2,Math.abs(p.z)-spec.size[2]/2)})
    m.rampas++
  }
  assert.ok(topo>H*.4&&arfagem>H*.05&&arfagem<.24,asset+' rampa '+topo+' '+arfagem)
  const v5=r.desired(5).speed,fre=fleetTypes[asset][3];let para=5;while(r.desired(para).speed>0&&para<8)para+=1/60
  assert.ok(v5>1&&para-5>v5/(fre+2.2)&&para-5<v5/(fre-1.6)+.1,asset+' frenagem '+v5+' '+(para-5));m.frenagens++
  assert.ok(Math.abs(r.desired(8).distance-r.desired(para+.05).distance)<1e-6,asset+' continuou andando freado')
  descartar(rampa.grp)
}
assert.ok(m.derrapagem<.02,'roda traseira escorrega '+m.derrapagem)
assert.ok(m.sobraMalha<.012,'malha fora da caixa '+m.sobraMalha)

// Penetração entre as malhas: vértices de A dentro da caixa justa de B, no referencial de B.
function invade(sc,a,b){
  const alvo=sc.vehicles8.get(b),raiz=sc.grp.getObjectByName(a),h=alvo.size.map(x=>x/2),c=V(...alvo.offset),inv=alvo.root.children.find(o=>o.name==='carroceria').matrixWorld.clone().invert()
  let pior=-9
  vertices(raiz,p=>{p.applyMatrix4(inv).sub(c);pior=Math.max(pior,Math.min(h[0]-Math.abs(p.x),h[1]-Math.abs(p.y),h[2]-Math.abs(p.z)))})
  return pior
}
const casos=[]
const segue=[{time:0,gas:1}],parado=[{time:0,brake:1}]
for(const [i,asset] of carros.entries()){
  const outro=carros[(i+5)%carros.length],L=fleetTypes
  casos.push(['T '+asset,asset,outro,{angle:90,at:[-tam[asset][2]/2-tam[outro][0]/2-3,0,.4],controls:segue},{at:[0,0,0],controls:parado}])
  casos.push(['lateral '+asset,asset,outro,{at:[0,0,0],controls:[{time:0,gas:1,steer:.2}]},{at:[L[asset][0]/2+L[outro][0]/2+.8,0,1],controls:segue}])
  casos.push(['frontal '+asset,asset,outro,{at:[0,0,-tam[asset][2]/2-2],controls:segue},{at:[.4,0,tam[outro][2]/2+2],angle:180,controls:segue}])
}
casos.push(['traseira',carros[1],'onibus',{at:[0,0,-tam.onibus[2]/2-6],controls:segue},{at:[0,0,0],controls:parado}],['T móvel','carro_sedan','suv',{angle:90,at:[-9,0,0],controls:segue},{at:[0,0,-8],controls:segue}],['moto T','moto','suv',{angle:90,at:[-8,0,.4],controls:segue},{at:[0,0,0],controls:parado}])
for(const [nome,A,B,a,b] of casos){
  const sc=montar([{model:'fleet',id:'a',asset:A,solid:true,...a},{model:'fleet',id:'b',asset:B,solid:true,...b}],{fim:3})
  // Raspar de lado não gera impacto forte; o contato aparece como desvio da trajetória pedida.
  const pos=sc.targets8.get('a'),quer=sc.vehicles8.get('a').desired,x0=a.at[0],yaw0=(a.angle||0)*Math.PI/180
  let instante=sc.motion8.events.find(e=>[e.a,e.b].sort().join()==='a,b')?.at
  for(let t=0;instante==null&&t<=3;t+=.05){const d=quer(t),p=pos(t);if(Math.abs(p[0]-x0-Math.cos(yaw0)*d.x-Math.sin(yaw0)*d.z)>.03)instante=t}
  assert.ok(instante!=null,nome+' sem contato')
  for(const t of [instante,instante+.1,instante+.6,3].filter(t=>t<=3)){
    sc.em(t);const p=invade(sc,'a','b');m.penetracao=Math.max(m.penetracao,p)
    assert.ok(p<.075,nome+' malhas cruzadas '+p.toFixed(3)+' em '+t.toFixed(2))
  }
  if(nome.startsWith('T ')||nome==='traseira'){ // mesma resposta em qualquer taxa e em saltos de tempo
    const ref=new Map()
    for(const fps of TAXAS)for(const t of tempos(fps,3)){
      sc.em(t);const k=t.toFixed(9),p=sc.vehicles8.get('a').root.getWorldPosition(V()).toArray().map(x=>+x.toFixed(9)).join()
      if(ref.has(k))assert.equal(p,ref.get(k),nome+' mudou em '+k);else ref.set(k,p);m.taxas++
    }
  }
  // Atingido por outro veículo, o carro parado sai do lugar.
  if(b.controls===parado){const antes=sc.motion8.sample('b',0),fim=sc.motion8.sample('b',3);assert.ok(Math.hypot(fim.x-antes.x,fim.z-antes.z)>.05,nome+' bateu numa parede')}
  m.batidas++;descartar(sc.grp)
}

{ // Grupo prensado entre carro e muro: a cena termina, e quem renderiza é avisado.
  const ents=Object.fromEntries(Array.from({length:6},(_,i)=>['g'+i,{id:'g'+i,tipo:'personagem',def:{},escala:1,tamanho:[.56,1.7,.56]}])),avisos=[],original=console.warn
  console.warn=x=>avisos.push(x)
  try{const sc=montar([{model:'fleet',id:'p',asset:'carro_sedan',at:[-4,0,0],angle:90,solid:true,controls:segue}],{ents,walls:[{id:'muro',p:[5.6,1,0],size:[.2,3,8]}],track:e=>{const i=+e.id[1];return {x:3+.61*(i%3),y:0,z:(i>2?.7:-.1)+.02*i}}});descartar(sc.grp)}
  finally{console.warn=original}
  assert.ok(avisos.length===1&&/prensados/.test(avisos[0]),'sem aviso de corpos prensados')
}
// Porta com colisor em declive de 10% e com inclinação lateral: abre, empurra quem está no caminho e fica presa à dobradiça.
for(const asset of carros){
  const doorSide=asset==='onibus'?-1:1,profile={samples:[[-20,-2],[20,2]],crossfall:.05*doorSide}
  const ents={a:{id:'a',tipo:'personagem',def:{},escala:1,tamanho:[.56,1.7,.56]}}
  const base=montar([{model:'fleet',id:'p',asset,solid:true,profile,doorAt:.2,doorSide,controls:parado}],{fim:2}),corpo=base.drivers8.find(d=>d.spec.id==='p').spec,porta=corpo.parts[0]
  const pivo=base.grp.getObjectByName('dobradica')
  for(const t of [0,.4,.6,.89,2,.31]){
    base.em(t)
    const s=base.motion8?.sample('p/porta',t)??Object.fromEntries(['x','y','z'].map((k,i)=>[k,corpo.p[i]+porta.offsetAt(t)[i]])),yaw=porta.yawAt(t),h=porta.size.map(x=>x/2)
    vertices(pivo,p=>{
      p.sub(V(s.x,s.y,s.z)).applyAxisAngle(UP,-yaw)
      // O retrovisor e a maçaneta passam da chapa; o vão é medido no comprimento e na altura.
      assert.ok(Math.abs(p.z)-h[2]<.03&&Math.abs(p.y)-h[1]<.06,asset+' porta fora do colisor '+[Math.abs(p.z)-h[2],Math.abs(p.y)-h[1]])
    })
    m.portas++
  }
  descartar(base.grp)
  const fora=corpo.p.map((x,i)=>x+porta.offsetAt(2)[i]),alvo=[fora[0]+doorSide*.1,fora[2]]
  const pessoa=montar([{model:'fleet',id:'p',asset,solid:true,profile,doorAt:.2,doorSide,controls:parado}],{fim:2,ents,track:()=>({x:alvo[0],y:.1,z:alvo[1]})})
  const s=pessoa.ents.a.sample8(2)
  assert.ok(Math.hypot(s.x-alvo[0],s.z-alvo[1])>.05,asset+' porta atravessou a pessoa')
  assert.ok(pessoa.motion8.events.some(e=>(e.a+e.b).includes('p/porta')),asset)
  descartar(pessoa.grp)
}
// Porta aberta com o carro andando bate num poste e segura o carro inteiro.
for(const asset of ['carro_sedan','picape','caminhao_bau']){
  const w=fleetTypes[asset][0],set=[{model:'fleet',id:'p',asset,solid:true,doorAt:0,doorMoving:true,controls:segue}]
  const poste={id:'poste',p:[w/2+.55,1.5,14],size:[.2,5,.2]}
  const sc=montar(set,{fim:4,walls:[poste]}),livre=montar(set,{fim:4})
  assert.ok(sc.motion8.events.some(e=>(e.a+e.b).includes('p/porta')&&(e.a+e.b).includes('poste')),asset+' porta passou pelo poste')
  assert.ok(livre.motion8.sample('p',4).z-sc.motion8.sample('p',4).z>1,asset)
  const pivo=sc.grp.getObjectByName('dobradica')
  for(const fps of TAXAS)for(const t of tempos(fps,4)){sc.em(t);let z=-9;vertices(pivo,p=>{if(Math.abs(p.x-poste.p[0])<.1)z=Math.max(z,p.z)});assert.ok(z<14-.1+.03,asset+' chapa cruzou o poste '+z);m.portas++}
  descartar(sc.grp);descartar(livre.grp)
}
assert.throws(()=>montar([{model:'fleet',id:'p',asset:'carro_sedan',solid:true,doorAt:0,controls:segue}]),/movimento/)

// Barcos entre si e avião contra torre.
for(const angle of [180,90]){
  const sc=montar([{model:'yacht',id:'a',solid:true,sailing:{speed:7,wind:0,waves:.03}},{model:'yacht',id:'b',at:angle===180?[26,0,.5]:[11,0,11],angle,solid:true,sailing:{speed:7,wind:0,waves:.03}}],{fim:3})
  assert.ok(sc.motion8.events.some(e=>[e.a,e.b].sort().join()==='a,b'),'barcos não se tocaram '+angle);m.barcos++
  const s=k=>sc.motion8.sample(k,3)
  if(angle===180)assert.ok(s('b').x-s('a').x>7.6,'cascos cruzados');descartar(sc.grp)
}
{
  const sc=montar([{model:'seaplane',id:'a',at:[0,40,0],flight:{controls:[{time:0,bank:.2}]},solid:true},{model:'fleet',id:'v',at:[10,0,0],asset:'suv',solid:true,controls:segue}],{fim:3,walls:[{id:'torre',p:[60,30,0],size:[14,60,40]}]})
  assert.ok(sc.motion8.events.some(e=>(e.a+e.b).includes('torre')));m.voo++
  for(const fps of TAXAS)for(const t of tempos(fps,3)){sc.em(t);assert.ok(sc.motion8.sample('a',t).x<53,'avião entrou na torre');m.taxas++}
  descartar(sc.grp)
}
fs.mkdirSync('benchmarks/aceite',{recursive:true})
fs.writeFileSync('benchmarks/aceite/frota-dinamica.json',JSON.stringify(m,null,1))
console.log(m)

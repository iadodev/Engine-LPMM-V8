// O gramado da V8 tem touceira de folhas e flor com caule; o da V7 continua com o cone e a bolinha.
import assert from 'node:assert/strict'
const ctx=new Proxy({},{get:(_,k)=>k==='canvas'?{}:()=>({addColorStop(){},data:new Uint8ClampedArray(4),width:0}),set:()=>true})
globalThis.document??={createElement:()=>({width:1,height:1,getContext:()=>ctx}),createElementNS:()=>({style:{}})}
const THREE=await import('three'),{criarFundos}=await import('../../engine/fundos.js')
const scene=new THREE.Scene(),f=criarFundos(scene,{texturaLeve:true}),env={sun:new THREE.DirectionalLight(),hemi:new THREE.HemisphereLight()}
const base={fundo:'campo',v3:true,v4:true,v5:true,v6:true,v7:true,horario:'dia',clima:'limpo'}
const ver=()=>f.decoracao.children.slice(0,2).map(m=>({cor:!!m.geometry.attributes.color,combina:m.material.vertexColors===!!m.geometry.attributes.color,lados:(m.geometry.index?.count??m.geometry.attributes.position.count)/3,caixa:(m.geometry.computeBoundingBox(),m.geometry.boundingBox)}))
f.aplicar(env,base);const antes=ver()
f.aplicar(env,{...base,v8:true});const v8=ver()
f.aplicar(env,base);assert.deepEqual(ver(),antes,'a V7 volta ao gramado dela depois de uma cena V8')
assert.ok(antes.every(m=>!m.cor)&&v8.every(m=>m.cor&&m.combina),'geometria com cor pede material com cor')
assert.equal(v8[0].lados,15);assert.ok(v8[0].caixa.max.y<.25,'capim baixo')
assert.ok(v8[1].caixa.min.y<=-.38,'o caule da flor chega ao chão (a flor nasce entre 0,30 e 0,38 m)')
console.log('GRAMADO OK: touceira de',v8[0].lados,'faces, flor de',v8[1].lados)
// Dentro de casa, o chão de fora da V8 é o piso do cômodo (mesma cor, textura alinhada); a V7 continua bege.
const chaoFora=()=>f.chaoMesh.material
for(const fundo of ['cozinha','laboratorio','banheiro','oficina']){
  f.aplicar(env,{...base,fundo});assert.equal(chaoFora().color.getHexString(),'d6cdbf',fundo+' V7')
  const info=f.aplicar(env,{...base,fundo,v8:true}),g=scene.children.find(o=>o.visible&&o.name.startsWith('fundo:'))
  const piso=g.children.find(o=>o.geometry?.type==='PlaneGeometry'&&o.position.y===.005),m=piso.material,fora=chaoFora()
  assert.ok(!info.fixo,fundo+': o player repintaria o chão de um fundo fixo')
  assert.equal(fora.color.getHexString(),m.color.getHexString(),fundo);assert.equal(fora.map.image,m.map.image,fundo)
  const {width:L,height:P}=piso.geometry.parameters
  for(const [x,z] of [[0,0],[L/2,P/2],[1.3,P/2+3]]){
    const uv=(map,W,H)=>[(x/W+.5)*map.repeat.x+map.offset.x,(-z/H+.5)*map.repeat.y+map.offset.y]
    uv(fora.map,1400,1400).forEach((v,i)=>{const d=v-uv(m.map,L,P)[i];assert.ok(Math.abs(d-Math.round(d))<1e-6,fundo+' rejunte desalinhado')})
  }
}
f.aplicar(env,base);assert.equal(chaoFora().color.getHexString(),'86c15f','volta à grama ao sair');assert.equal(chaoFora().roughness,1)
console.log('PISO DE FORA OK')

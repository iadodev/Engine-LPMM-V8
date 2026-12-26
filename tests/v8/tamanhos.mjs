// Na V8 o objeto de mão nasce no tamanho real; a V7 e quem já compensava com escala pequena não mudam.
import assert from 'node:assert/strict'
const ctx=new Proxy({},{get:(_,k)=>k==='canvas'?{}:k==='measureText'?()=>({width:1}):()=>({addColorStop(){},data:new Uint8ClampedArray(4),width:0}),set:()=>true})
globalThis.document??={createElement:()=>({width:1,height:1,getContext:()=>ctx}),createElementNS:()=>({style:{}})}
const THREE=await import('three'),{makeScenery,SCENERY}=await import('../../assets/index.js'),{definirVersaoCenario}=await import('../../assets/scenery/kit.js')
const {TAMANHO_REAL}=await import('../../assets/scenery/v8_tamanhos.js')
const caixa=(id,p)=>new THREE.Box3().setFromObject(makeScenery(id,p),true),maior=(id,p)=>Math.max(...caixa(id,p).getSize(new THREE.Vector3()))
definirVersaoCenario(7);const v7=maior('celular'),maca7=maior('maca')
definirVersaoCenario(8)
for(const [id,real] of Object.entries(TAMANHO_REAL)){
  assert.ok(SCENERY[id],'id da tabela não existe: '+id)
  assert.ok(Math.abs(maior(id)-real)<real*.02,id+' mede '+maior(id).toFixed(3)+' e devia medir '+real)
  assert.ok(Math.abs(caixa(id).min.y)<.01,id+' fora do chão')
}
assert.ok(maior('maca',{escala:3})>.2,'escala própria multiplica por cima')
assert.ok(maior('celular',{tamanhoAntigo:true})>1,'cena com escala pequena fica como era')
assert.ok(maior('celular',{tamanho:.4})>.3,'tamanho pedido vale')
definirVersaoCenario(7);assert.equal(maior('celular'),v7);assert.equal(maior('maca'),maca7)
console.log('TAMANHOS OK:',Object.keys(TAMANHO_REAL).length,'objetos no tamanho real')

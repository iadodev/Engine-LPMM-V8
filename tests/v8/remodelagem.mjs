// Contrato da remodelagem V8: cada modelo novo é comparado com o antigo (arte8:false) no mesmo id.
// Uso: node tests/v8/remodelagem.mjs [id,id2 | 1/2]   Relatório: benchmarks/biblioteca/remodelagem[-parte].json
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Box3,Vector3} from 'three'
import {makeScenery} from '../../assets/index.js'
import {MODELOS_V8,SCENERY,definirVersaoCenario} from '../../assets/scenery/kit.js'
import {descartar} from '../../engine/lotes.js'
import {inspect} from '../../tools/v8/diagnostico.mjs'

definirVersaoCenario(8)
const arg=process.argv[2]??'',parte=arg.match(/^(\d)\/(\d)$/),pedidos=arg&&!parte?arg.split(','):null
const ids=pedidos??Object.keys(MODELOS_V8).filter((_,i)=>!parte||i%parte[2]===parte[1]-1)
// Marcas internas do modelo antigo que não são contrato público.
const internas=/^(scenery|art8|desempate72|cor0|objetoNovo|semSombra|naoFundir)$/
// Medida que muda de propósito, com o motivo. [mínimo, máximo] da razão nova/antiga por eixo.
const MEDIDA=JSON.parse(fs.readFileSync(new URL('./dados/remodelagem-medidas.json',import.meta.url)))
const caixa=o=>{o.updateMatrixWorld(true);o.traverse(m=>{if(m.isSkinnedMesh){m.skeleton.update();m.computeBoundingBox()}});return new Box3().setFromObject(o,true)} // pelos vértices: peça girada não infla a medida
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
function marca(o){
  const h=createHash('sha1');o.updateMatrixWorld(true)
  o.traverse(m=>{h.update(Buffer.from(new Float64Array(m.matrixWorld.elements).buffer));h.update(m.visible?'1':'0');if(m.isMesh){const a=m.geometry.attributes;h.update(bytes(a.position.array));if(a.color)h.update(bytes(a.color.array));h.update([m.material.color?.getHexString(),m.material.opacity,m.material.emissiveIntensity].join())}})
  return h.digest('hex')
}
const triangulos=o=>{let n=0;o.traverse(m=>{if(m.isMesh){const g=m.geometry;n+=(g.index?g.index.count:g.attributes.position.count)/3*(m.count??1)}});return Math.round(n)}
const falhas=[],itens={}
for(const id of ids){
  const erros=[],checar=(ok,texto)=>{if(!ok)erros.push(texto)}
  try{
    // Mesma escala nos dois; o tamanho real da V8 é cobrado em tests/v8/tamanhos.mjs.
    const antigo=makeScenery(id,{arte8:false}),novo=makeScenery(id,{tamanhoAntigo:true}),def=SCENERY[id]
    for(const k of Object.keys(antigo.userData))if(!internas.test(k))checar(typeof novo.userData[k]===typeof antigo.userData[k],'perdeu userData.'+k)
    const a=caixa(antigo),b=caixa(novo),ta=a.getSize(new Vector3()),tb=b.getSize(new Vector3())
    const [min,max]=MEDIDA[id]?.razao??[.62,1.6],maior=Math.max(ta.x,ta.y,ta.z)
    for(const e of ['x','y','z'])if(Math.max(ta[e],tb[e])>.12*maior)checar(tb[e]/ta[e]>=min&&(max===null||tb[e]/ta[e]<=max),`medida ${e} ${ta[e].toFixed(2)}→${tb[e].toFixed(2)}`)
    checar(Math.abs((MEDIDA[id]?.base??a.min.y)-b.min.y)<=.12*maior,`base ${a.min.y.toFixed(2)}→${b.min.y.toFixed(2)}`)
    // O pivô novo não pode ficar mais longe do centro do que o antigo ficava.
    const pivo=MEDIDA[id]?.pivo??.12
    for(const e of ['x','z'])checar(Math.abs(b.min[e]+b.max[e])/2<=Math.abs(a.min[e]+a.max[e])/2+pivo*maior,'pivô deslocado em '+e)
    const diag=inspect(novo);checar(!diag.errors.length,'diagnóstico: '+diag.errors.slice(0,2).join('; '))
    // O acabamento V8 sai da posição, sem textura. Quem usar textura precisa de UV completa.
    novo.traverse(m=>{
      if(!m.isMesh||![m.material].flat().some(x=>x.map||x.normalMap||x.bumpMap||x.roughnessMap||x.alphaMap))return
      const uv=m.geometry.attributes.uv;checar(uv?.count===m.geometry.attributes.position.count&&uv.array.every(Number.isFinite),'textura sem UV válida')
    })
    // Colisor próprio: caixas com volume e dentro da silhueta.
    for(const q of novo.userData.pegadasV7??[]){
      const c=Math.abs(Math.cos(q.giro??0)),s=Math.abs(Math.sin(q.giro??0)),ex=c*q.hx+s*q.hz,ez=s*q.hx+c*q.hz,folga=.05*maior+.02
      checar(q.hx>0&&q.hz>0&&q.y1>q.y0,'colisor sem volume')
      checar(q.x-ex>=b.min.x-folga&&q.x+ex<=b.max.x+folga&&q.z-ez>=b.min.z-folga&&q.z+ez<=b.max.z+folga&&q.y0>=b.min.y-folga&&q.y1<=b.max.y+folga,'colisor fora da silhueta '+(q.nome??''))
    }
    const base=marca(novo),outro=makeScenery(id,{tamanhoAntigo:true});checar(marca(outro)===base,'não é determinístico');descartar(outro)
    // Todo parâmetro ou variante que mudava o modelo antigo precisa mudar o novo.
    const antes=marca(antigo),muda=(extra,nome)=>{
      const v=makeScenery(id,{...extra,arte8:false}),mudava=marca(v)!==antes;descartar(v)
      if(!mudava)return
      const n=makeScenery(id,{...extra,tamanhoAntigo:true})
      if(nome==='baseNoChao')checar(Math.abs(caixa(n).min.y)<1e-4,'base fora do chão') // já pode estar no chão
      else checar(marca(n)!==base,'sem efeito: '+nome)
      if(nome==='escala')checar(Math.abs(caixa(n).getSize(new Vector3()).y/tb.y-2)<.25,'escala não dobra a altura')
      descartar(n)
    }
    for(const [k,par] of Object.entries(def.params??{})){
      const v=Array.isArray(par)?par[0]:par
      const outro=k==='escala'?v*2:typeof v==='boolean'?!v:typeof v==='number'?(Number.isInteger(v)?v+1:v*.6):/^#/.test(v)?(v==='#13579b'?'#b97531':'#13579b'):null
      if(outro!==null)muda({[k]:outro},k)
    }
    for(const variant of Object.keys(def.variants??{}))muda({variant},'variante '+variant)
    if(novo.userData.update){const pose=t=>{novo.userData.update(t);return marca(novo)},p=pose(.7);pose(2.13);checar(pose(.7)===p,'pose não se repete no tempo')}
    if(novo.userData.setProgress){const pose=e=>{novo.userData.setProgress(e);return marca(novo)},z=pose(0),m=pose(.5);checar(z!==m,'etapa sem efeito');checar(pose(0)===z,'etapa não se repete');novo.userData.setProgress(1)}
    itens[id]={antes:triangulos(antigo),depois:triangulos(novo),medida:tb.toArray().map(v=>+v.toFixed(2)),solidos:novo.userData.pegadasV7?.length??0}
    descartar(antigo);descartar(novo)
  }catch(e){erros.push('erro: '+e.message)}
  if(erros.length)falhas.push(id+': '+erros.join(' | '))
}
const soma=k=>Object.values(itens).reduce((n,o)=>n+o[k],0)
if(!pedidos)fs.writeFileSync(`benchmarks/biblioteca/remodelagem${parte?'-'+parte[1]:''}.json`,JSON.stringify({modelos:ids.length,falhas,triangulos:{antes:soma('antes'),depois:soma('depois')},itens},null,1))
console.log(ids.length+' modelos comparados, '+falhas.length+' com falha');for(const f of falhas)console.log('✗ '+f)
assert.equal(falhas.length,0)

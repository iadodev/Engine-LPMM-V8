// Peças por dentro: medida, chão, movimento, partes com nome, documentação e busca.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {catalog,PECAS,MECANISMOS,parteDe} from '../../engine/v8/catalog.js'
import {studio,group} from '../../engine/v8/mesh.js'
import {shot} from '../../engine/v8/director.js'

const doc=fs.readFileSync('docs/API-V8.md','utf8')
const num=x=>Number(x.replace(',','.'))
const fotografia=g=>{const L=[];g.updateMatrixWorld(true);g.traverse(o=>L.push(o.visible,...o.matrixWorld.elements.map(x=>+x.toFixed(4))));return JSON.stringify(L)}
// Cenário inteiro (prédio, pavilhão) tem teto próprio, logo acima do medido; peça solta continua no teto de peça.
const CENARIO={poco:[95,95000],otis:[18,32000]}
// O poço sem rota fica parado; antes só as faíscas escondidas contavam como movimento.
const OPCOES={poco:{rota:[[0,0],[3,3]]}}
for(const id of Object.keys(PECAS)){
  const linha=doc.split('\n').find(l=>l.startsWith('| `'+id+'` |'))
  assert.ok(linha,id+' sem linha em docs/API-V8.md')
  const [,,,medida,partes]=linha.split('|').map(x=>x.trim())
  const g=group(),s=studio(g)
  catalog[id](s,g,{id:'x',model:id,at:[0,0,0],...OPCOES[id]})
  const anda=s.finish()
  let malhas=0,tri=0
  g.traverse(o=>{if(!o.isMesh)return;malhas++;const p=o.geometry.attributes.position;tri+=(o.geometry.index?.count??p.count)/3;for(const v of p.array)if(!Number.isFinite(v))assert.fail(id+' com vértice inválido')})
  const [maxM,maxT]=CENARIO[id]??[45,16000]
  assert.ok(malhas<=maxM&&tri>300&&tri<maxT,id+' pesada ou vazia: '+malhas+' malhas, '+tri)
  const quadros=[0,.25,.5,.75,1].map(u=>{anda(u*3,u);return fotografia(g)})
  assert.equal(new Set(quadros).size>1,MECANISMOS.includes(id),id+': movimento e MECANISMOS não combinam')
  anda(0,0);const a=fotografia(g);anda(3,1);anda(0,0);assert.equal(fotografia(g),a,id+' não volta ao começo')
  const caixa=new T.Box3().setFromObject(g),t=caixa.getSize(new T.Vector3()),[L,A]=medida.split('×').map(x=>num(x.match(/[\d,]+/)[0]))
  assert.ok(t.x>L*.6&&t.x<L*1.6+.4,id+' largura '+t.x.toFixed(2)+' na tabela '+L)
  if(!/abaixo/.test(medida))assert.ok(caixa.max.y>A*.6&&caixa.max.y<A*1.6+.9,id+' altura '+caixa.max.y.toFixed(2)+' na tabela '+A)
  assert.ok(caixa.max.y>0&&(caixa.min.y>-.6||/abaixo|depois|corte|ampliad/.test(linha)||id==='junta_dilatacao'||id==='para_raios'),id+' afundada no chão: '+caixa.min.y.toFixed(2))
  const nomes=partes.split(',').map(x=>x.trim())
  for(const u of [.5,1]){anda(u*3,u);caixa.expandByObject(g)}
  caixa.expandByScalar(.1)
  const fora=nomes.filter(n=>!caixa.containsPoint(new T.Vector3(...parteDe(id,{},n))))
  assert.deepEqual(fora,[],id+' com parte fora do corpo')
}
// A etiqueta acha a parte com giro, escala e lugar da peça.
const [x,y,z]=parteDe('cilindro',{},'lingueta')
const p=shot(4,'').model('f','cilindro',[2,1,3],{angle:90,scale:2}).tag('LINGUETA','f.lingueta',1,3)
const [el]=p.build().elementos
;[2+2*z,1+2*y,3-2*x].forEach((v,i)=>assert.ok(Math.abs(el.ancora[i]-v)<1e-9))
assert.throws(()=>p.tag('A','f.nada',1,2),/Parte inexistente/)
assert.throws(()=>p.tag('A','outro.pinos',1,2),/não está solta/)
assert.throws(()=>parteDe('maca',{},'x'),/só as peças/)
// de e até, e progresso parado.
for(const [o,quando] of [[{de:1,ate:2},[[0,.9,true],[1,1.5,false],[2.2,2.9,true]]],[{progresso:.5},[[0,2.9,true]]]]){
  const g=group(),s=studio(g);catalog.armadura(s,g,o);const anda=s.finish()
  for(const [t0,t1,igual] of quando){anda(t0,t0/3);const a=fotografia(g);anda(t1,t1/3);assert.equal(fotografia(g)===a,igual,JSON.stringify(o)+' '+t0+' '+t1)}
}
console.log(Object.keys(PECAS).length+' peças por dentro: medida, chão, movimento, partes e documentação OK')

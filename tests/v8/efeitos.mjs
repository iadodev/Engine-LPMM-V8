// Efeitos da V8: função só de t (quadros fora de ordem), dentro de limites, e V7 sem mudança.
// node tests/v8/efeitos.mjs
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as THREE from 'three'
import {criarFluxo,EFEITOS_V8} from '../../engine/fluxos.js'
import {prepararDeformacoesV7} from '../../engine/deformar.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'

const res=(p,t,o)=>o.set(...p)
const matrizes=m=>Buffer.concat([Buffer.from(m.instanceMatrix.array.slice().buffer),Buffer.from(m.instanceColor?.array.slice().buffer??[])])
const foto=m=>Buffer.concat([matrizes(m),Buffer.from(String(m.material.opacity))])
const spec=(material,extra)=>({material,origem:[0,2,0],destino:[1,0,0],de:0,ate:2,...extra})
const tempos=[2.4,.3,1.9,.05,1,.7,3]

// V7 segue igual à de antes da mudança (hash medido no código antigo)
definirVersaoCenario(7)
const v7=createHash('sha256')
for(const material of Object.keys(EFEITOS_V8)){
  const f=criarFluxo(spec(material),res)
  for(const t of [.3,1,1.9,2.4]){f.atualizar(t);v7.update(matrizes(f.mesh))}
}
assert.equal(v7.digest('hex'),'1c4846459171427e4dcc6c70db170f36f48223129116e485be6bfc65711702eb','efeitos da V7 mudaram')

definirVersaoCenario(8)
const M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3()
const vivas=mesh=>Array.from({length:mesh.count},(_,k)=>{mesh.getMatrixAt(k,M);if(!M.determinant())return null;M.decompose(p,q,s);return {p:p.clone(),s:s.clone(),k}}).filter(Boolean)
const casos=[...Object.keys(EFEITOS_V8).map(m=>spec(m)),spec('fagulha',{destino:undefined}),spec('poeira',{de:.2,ate:.45,destino:undefined})]
for(const c of casos){
  const f=criarFluxo(c,res),nome=c.material+' '+c.de
  assert(f.mesh.count<=1600,nome+': instâncias demais')
  const ordem=tempos.map(t=>{f.atualizar(t);return f.mesh.visible&&foto(f.mesh)})
  // mesma resposta em outra ordem e num fluxo recém-criado
  for(const [i,t] of [...tempos.entries()].reverse()){
    const g=criarFluxo(c,res);g.atualizar(t)
    f.atualizar(t)
    if(!ordem[i]){assert(!f.mesh.visible,nome);continue}
    assert(foto(f.mesh).equals(ordem[i]),nome+': depende da ordem em t='+t)
    assert(foto(g.mesh).equals(ordem[i]),nome+': depende do histórico em t='+t)
    for(const a of vivas(f.mesh)){
      assert(Number.isFinite(a.p.x+a.p.y+a.p.z+a.s.x+a.s.y+a.s.z),nome+': número inválido')
      assert(a.p.y>=-.01&&a.p.y<12&&Math.hypot(a.p.x,a.p.z)<8,nome+': partícula fora do lugar '+a.p.toArray())
      assert(a.s.x>0&&a.s.x<3&&a.s.y<3,nome+': escala '+a.s.toArray())
    }
  }
  f.atualizar(c.de-.01);assert(!f.mesh.visible,nome+': começou antes')
  f.atualizar(c.ate+6);assert(!f.mesh.visible,nome+': não acaba')
}

// poeira de impacto: nasce junta no instante do impacto e se espalha pelo chão
const po=criarFluxo(spec('poeira',{de:.2,ate:.45,origem:[0,0,0]}),res)
po.atualizar(.26);assert.equal(vivas(po.mesh).length,po.mesh.count,'poeira de impacto não nasceu junta')
const raio=()=>Math.max(...vivas(po.mesh).map(a=>Math.hypot(a.p.x,a.p.z))),r0=raio()
po.atualizar(.9);assert(raio()>r0*1.5,'poeira não se espalha')
// baforadas pequenas, baixas, translúcidas, que somem sozinhas
assert(po.mesh.count<=40,'poeira demais')
const medida=()=>{const v=vivas(po.mesh);return {d:Math.max(...v.map(a=>a.s.x*2)),topo:Math.max(...v.map(a=>a.p.y+a.s.y)),op:po.mesh.material.opacity}}
let antes=.56
for(const t of [.21,.4,.7,1,1.3]){po.atualizar(t);const m=medida();assert(m.d<=.45&&m.topo<.55,'poeira grande: '+JSON.stringify(m));assert(m.op<antes,'poeira não clareia');antes=m.op}
po.atualizar(1.5);assert(!po.mesh.visible||!vivas(po.mesh).length,'poeira não some em 1,2 s')
assert(!po.mesh.castShadow,'poeira com sombra')
// água: quem chegou ao destino respinga para longe dele, acima do chão
const ag=criarFluxo(spec('agua',{espalha:0}),res);ag.atualizar(1.5)
assert(vivas(ag.mesh).some(a=>a.p.y>.05&&a.p.y<.5&&Math.hypot(a.p.x-1,a.p.z)>.1),'sem respingo')
// cor muda com a idade
const fg=criarFluxo(spec('fogo'),res);fg.atualizar(1)
assert(new Set(vivas(fg.mesh).map(a=>fg.mesh.instanceColor.array.slice(a.k*3,a.k*3+3).join())).size>8,'fogo de uma cor só')

// estilhaço: quebrar levanta poeira na V8, a partir do instante do impacto
for(const versao of [7,8]){
  definirVersaoCenario(versao)
  const obj=new THREE.Group(),caixa=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial())
  caixa.position.y=.5;obj.add(caixa)
  const anima=prepararDeformacoesV7({obj,id:'cx',escala:2},{deformar:[{tipo:'quebrar',em:1,pedacos:6}]})
  const poeira=[];obj.traverse(o=>{if(o.isInstancedMesh)poeira.push(o)})
  assert.equal(poeira.length,versao>=8?1:0,'poeira da quebra na versão '+versao)
  if(versao<8)continue
  anima(.9);assert(!poeira[0].visible,'poeira antes da quebra')
  anima(1.3);assert(poeira[0].visible&&vivas(poeira[0]).length>10,'quebra sem poeira')
  // objeto de 2 m (caixa de 1 m em escala 2): a poeira fica abaixo da metade
  for(const t of [1.05,1.3,1.6,2]){anima(t);for(const a of vivas(poeira[0]))assert(a.p.y+a.s.y<=1&&a.s.x<=.23,'poeira da quebra grande '+a.s.x)}
  anima(1.3);const a=foto(poeira[0]);anima(2);anima(1.3);assert(foto(poeira[0]).equals(a),'poeira da quebra depende da ordem')
}
console.log('efeitos ok')

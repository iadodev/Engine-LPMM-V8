// Toda cena V8 nasce detalhada: entorno ligado, superfícies com textura, rua e loja com objetos, e nada atravessando o palco.
import assert from 'node:assert/strict'
import * as T from 'three'
import {Canvas2D} from '../../tools/canvas2d.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'
import {pixels,TIPOS,classificar,temSuperficie,ligarSuperficies,mapear} from '../../engine/superficies.js'
import {ocupacao,pecas} from '../../engine/v8/ocupacao.js'
import {fundirEstatico} from '../../engine/lotes.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'
import {studio,group} from '../../engine/v8/mesh.js'
import {diagnose} from '../../tools/v8/diagnostico.mjs'
import {largura,tampaBueiro} from '../../engine/v8/art/tampa.js'
import {ALTO,lamacal} from '../../engine/v8/art/lama.js'
import {makeScenery,rollWheels} from '../../assets/scenery/kit.js'
import {makeCharacter} from '../../assets/index.js'
import {criarCamada2D} from '../../tools/camada2d.mjs'
import * as util from '../../engine/util.js'
import {rua} from '../../engine/v8/art/rua.js'
import {lotY,roadY} from '../../engine/v8/art/roads.js'
globalThis.document??={createElement:()=>new Canvas2D()}

// 1. Padrões: a V8 detalha mesmo quando o storyboard pede zero; a cidade traz os próprios detalhes; a V6 obedece.
const cena=(versao,extra)=>prepararStoryboard({versao,cenas:[{dur:2,diretor:false,detalhe:0,ambiente:{fundo:'parque'},...extra}]},{})
const pronta=x=>(x.sb??x).cenas[0]
assert.equal(pronta(cena(8,{v8:{set:[],walls:[]}})).detalhe,.8)
assert.equal(pronta(cena(8,{v8:{set:[],city:{cinematic:true}}})).detalhe,undefined)
assert.equal(pronta(cena(6,{})).detalhe,undefined)

// Nome errado aparece no diagnóstico, antes de gastar foto ou filme.
const nomes=diagnose({versao:8,cenas:[{dur:1,personagens:[{id:'a',preset:'gari_homem',acoes:[{clip:'wave'}]},{id:'b',preset:'gari',acoes:[{clip:'voar_baixo'}]}]}]}).filter(e=>/inexistente/.test(e))
assert.equal(nomes.length,2,nomes.join('; '))

// 2. Texturas: claras o bastante para não escurecer a cena, com desenho visível e sem emenda na borda.
const N=1024,relatorio={}
for(const tipo of TIPOS){
  const p=pixels(tipo);let soma=0,quad=0,borda=0,dentro=0
  for(const x of p){soma+=x;quad+=x*x}
  const media=soma/p.length,desvio=Math.sqrt(quad/p.length-media*media)
  for(let i=0;i<N;i++){borda+=Math.abs(p[i*N]-p[i*N+N-1]);dentro+=Math.abs(p[i*N+511]-p[i*N+512])}
  assert.ok(media>195&&media<232,tipo+' média '+media)
  assert.ok(desvio>3&&desvio<32,tipo+' desvio '+desvio)
  assert.ok(borda<dentro*1.6+N*3,tipo+' com emenda')
  relatorio[tipo]=[Math.round(media),+desvio.toFixed(1)]
}

// 3. Classificação por cor, tamanho e posição.
const peca=(cor,w,h,d)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:cor,roughness:.8}))
const tipo=(...a)=>classificar(peca(...a),new T.Matrix4())
ligarSuperficies(true)
assert.equal(tipo(0x89b84d,10,.1,10),'grama')
assert.equal(tipo(0x424957,20,.1,5.2),'asfalto')
assert.equal(tipo(0xbeb8aa,10,.2,10),'concreto')
assert.equal(tipo(0x8a5f3a,10,.2,10),'terra')
assert.equal(tipo(0x4a3018,2.5,.2,3),null)
assert.equal(tipo(0x2499b7,40,.1,40),null)
assert.equal(tipo(0xf1e6d0,6,3,.12),'reboco')
assert.equal(tipo(0xb94030,.4,.4,.4),null)
const cores=peca(0xffffff,10,.1,10);cores.material.vertexColors=true
assert.equal(classificar(cores,new T.Matrix4()),null) // copa de árvore já juntada não vira reboco
const modelo=category=>({userData:{scenery:{category}}})
assert.ok(temSuperficie(modelo('casas'))&&temSuperficie({userData:{}})&&!temSuperficie(modelo('maquinas'))&&!temSuperficie(modelo('obra')))
const uv=mapear(new T.PlaneGeometry(3,2).rotateX(-Math.PI/2)).attributes.uv
assert.deepEqual([Math.abs(uv.getX(0)-uv.getX(1)),Math.abs(uv.getY(0)-uv.getY(2))],[3,2]) // UV em metros

// 4. Só a V8 ganha textura; a V7 continua com a malha lisa de sempre.
for(const versao of [7,8]){
  definirVersaoCenario(versao)
  const g=new T.Group();g.add(peca(0x89b84d,10,.1,10),peca(0x89b84d,10,.1,10))
  fundirEstatico(g)
  assert.equal(g.children.length,1)
  assert.equal(!!g.children[0].material.map,versao===8)
  assert.equal(!!g.children[0].geometry.attributes.uv,versao===8)
}

// 5. O palco ocupa lugar, inclusive no trajeto de quem anda.
const def={inicio:0,fim:2},grp=new T.Group(),palco=group(grp);palco.name='LPMM-8'
const caixa=peca(0x888888,4,2,4);caixa.position.set(6,1,0);palco.add(caixa)
const cheio=ocupacao({grp,def,targets8:new Map([['carro',t=>[-10+t*5,0,10]]])})
assert.ok(cheio(6,0)&&cheio(4.2,1.8)&&cheio(-5,10)&&cheio(9,0,1.5))
assert.ok(!cheio(0,0)&&!cheio(12,0)&&!cheio(-5,16))
assert.equal(ocupacao({grp:new T.Group(),def}),null)
assert.equal(pecas({caixas8:[new T.Box3().setFromObject(caixa),new T.Box3(new T.Vector3(-20,0,-20),new T.Vector3(20,1,20)),new T.Box3()]}).length,1)

// 6. Rua: móveis em cima da calçada, fora da pista, da faixa e do passo dos pedestres; igual a cada montagem.
const monta=()=>{const raiz=new T.Group(),s=studio(raiz,false);rua(s,raiz,{seed:314});raiz.updateMatrixWorld(true);return raiz}
const raiz=monta(),assinatura=r=>{let n=0,x=0;r.traverse(o=>{if(o.isMesh){n++;x+=o.matrixWorld.elements[12]*3+o.matrixWorld.elements[14]}});return n+'/'+x.toFixed(4)}
assert.equal(assinatura(raiz),assinatura(monta()))
// O que o vídeo põe na rua ganha espaço, e o resto da rua continua igual.
{const lugar=[16,.12,6.9],vagas=new T.Group(),s=studio(vagas,false);rua(s,vagas,{seed:314,palco:[lugar]});vagas.updateMatrixWorld(true)
 const perto=r=>{let n=0;r.children[0].children.forEach(o=>{if(o.children.length&&new T.Box3().setFromObject(o).distanceToPoint(new T.Vector3(16,.13,6.9))<.85)n++});return n}
 assert.ok(perto(raiz)>0&&perto(vagas)===0,'miudeza em cima do palco')
 const falta=raiz.children[0].children.length-vagas.children[0].children.length
 assert.ok(falta>0&&falta<=6,'peças retiradas: '+falta)}
let moveis=0
raiz.traverse(o=>{
  if(!o.name.startsWith('rua/'))return
  moveis++
  const b=new T.Box3().setFromObject(o),lx=Math.round(o.position.x/16)*16,lz=Math.round(o.position.z/16)*16
  assert.ok(b.max.z<=lz+5.36&&b.min.z>=lz-5.36,o.name+' na pista')
  assert.ok(Math.max(Math.abs(b.min.x-lx),Math.abs(b.max.x-lx))<3.95,o.name+' na faixa de pedestres')
  assert.ok(Math.abs(b.min.y-lotY(lx,lz))<.05,o.name+' fora da calçada')
  const passo=lz===16?-4.805:lz===-16?4.474:NaN // só esses lotes têm pedestre (engine/v8/art/life.js)
  assert.ok(Number.isNaN(passo)||b.min.z>lz+passo+.2||b.max.z<lz+passo-.2,o.name+' no caminho do pedestre em '+lx+','+lz)
})
assert.ok(moveis>=25,'poucos móveis: '+moveis)
// Tampa de bueiro: a quadrada passa pelo vão na diagonal; a redonda e a de Reuleaux, em nenhuma direção.
const extremos=f=>{const l=Array.from({length:180},(_,i)=>largura(f,i*Math.PI/180));return [Math.min(...l),Math.max(...l)]}
assert.ok(extremos('quadrada')[1]>1.41&&extremos('quadrada')[0]<1.0001)
for(const f of ['redonda','gorducha']){const [a,b]=extremos(f);assert.ok(b-a<.012&&Math.abs(b-1)<.01,f+' '+a+' '+b)}
assert.throws(()=>tampaBueiro(studio(new T.Group()),new T.Group(),{forma:'oval'}))
assert.throws(()=>tampaBueiro(studio(new T.Group()),new T.Group(),{passos:[{t:1},{t:1}]}))
// Lama: antes da passagem a faixa está lisa; depois, afundada e com o desenho da esteira. O resto não muda.
{const g=new T.Group(),st=studio(g);lamacal(st,g,{pocas:0,marcas:[{x:[0],z0:-2,z1:2,de:1,ate:3}]});const passo=st.finish()
 const altura=t=>{passo(t);g.updateMatrixWorld(true);const malhas=[];g.traverseVisible(o=>{if(o.isMesh)malhas.push(o)});return z=>new T.Raycaster(new T.Vector3(.1,1,z),new T.Vector3(0,-1,0)).intersectObjects(malhas,false)[0].point.y}
 const antes=altura(0),h0=[-1.5,1.5].map(antes);assert.ok(h0.every(h=>Math.abs(h-ALTO)<.05),'lama lisa '+h0)
 const meio=altura(2),h1=[-1.5,1.5].map(meio);assert.ok(h1[0]<h0[0]-.03&&Math.abs(h1[1]-h0[1])<1e-6,'só o trecho percorrido afunda '+h1)
 assert.ok(altura(4)(1.5)<h0[1]-.03,'a faixa inteira afunda no fim')
 assert.throws(()=>lamacal(st,g,{marcas:[{x:[0],z0:0,z1:0,de:0,ate:1}]}))}
// Legenda da V8: mesma altura com e sem rótulo no topo, e a marca d'água fora dela. Na V7 ela ainda desce, como sempre foi.
for(const versao of [7,8]){const sb=prepararStoryboard({versao,cenas:[{dur:2,diretor:false,ambiente:{fundo:'parque'},textos:[{texto:'OI',de:1,ate:2,y:.05,estilo:'erro'}]}]},{}).sb,c2=criarCamada2D({W:1080,H:1920,sb:{...sb,duracao:20,formato:{largura:1080,altura:1920,fps:24},creditos:{handle:'@x',marca:true}},palavras:[{palavra:'uma',inicio:0,fim:2}],icones:{},util,projetar:()=>[0,0],ponto3d:()=>null})
 const de=(t,papel)=>c2.elementosEm({def:sb.cenas[0],ents:{}},t).find(e=>e.papel===papel),a=de(.5,'legenda'),b=de(1.6,'legenda'),marca=c2.elementosEm({def:sb.cenas[0],ents:{}},.5).find(e=>e.papel==='marca')
 assert.equal(a.y===b.y,versao===8,'legenda da V'+versao+' '+a.y+' '+b.y);if(versao===8)assert.ok(marca&&marca.y>a.y+a.altura*.6,'marca sobre a legenda')}
// Salto fino: a agulha toca o chão e é estreita; os calçados antigos não mudaram.
{const pe=calcado=>{const j=makeCharacter({calcado}).joints.footL,b=new T.Box3().setFromObject(j,true);return b.max.z-b.min.z};assert.ok(pe('salto_fino')>.2&&pe('salto')>.2)}
// Esteira: um passo adiante a sapata seguinte ocupa o lugar da anterior, sem salto; a roda não some nem se solta do chão.
for(const id of ['escavadeira','bulldozer']){const o=makeScenery(id),caixa=d=>{rollWheels(o,d);o.updateMatrixWorld(true);return new T.Box3().setFromObject(o,true)},a=caixa(0),b=caixa(.1)
 assert.ok(typeof o.userData.andar==='function'&&Math.abs(a.min.y-b.min.y)<.03&&Math.abs(a.max.z-b.max.z)<.12,id+' anda sem se deformar')
 assert.ok(o.userData.assentos?.[0]?.motorista,id+' tem lugar para o operador')}

// Peças deitadas de cores diferentes na mesma altura piscam: nenhuma miudeza da rua pode dividir o plano com outra.
const deitadas=[]
raiz.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'&&o.scale.x*o.scale.z>.3)deitadas.push({b:new T.Box3().setFromObject(o),cor:o.material.color.getHex()})})
deitadas.forEach((a,i)=>{for(const c of deitadas.slice(i+1))assert.ok(a.cor===c.cor||Math.abs(a.b.max.y-c.b.max.y)>.0015||!a.b.intersectsBox(c.b),'planos disputando em '+a.b.min.toArray())})
console.log({deitadas:deitadas.length,texturas:relatorio,moveis,ok:true})

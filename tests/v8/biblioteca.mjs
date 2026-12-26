import {criarPovoado} from '../../engine/terreno.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Box3} from 'three'
import {makeScenery,updateScenery} from '../../assets/index.js'
import {definirVersaoCenario,setProgress} from '../../assets/scenery/kit.js'
import {group,studio} from '../../engine/v8/mesh.js'
import {printMark} from '../../engine/v8/art/signage.js'
import {suportaTexto,textoVetorial} from '../../engine/v8/art/alphabet.js'
import {plant,forestGeometry,nursery} from '../../engine/v8/art/botany.js'
import {plantar} from '../../engine/vegetacao.js'
import {hillTrees,distantGrove} from '../../engine/v8/art/horizon.js'
import {inspect} from '../../tools/v8/diagnostico.mjs'
import {descartar} from '../../engine/lotes.js'
const base='benchmarks/biblioteca/'
fs.mkdirSync(base,{recursive:true})
const report={plants:0,shapes:0,fonts:[],labels:0}
const equal=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b)
const boxes=o=>new Box3().setFromObject(o,true)
function arrays(g){
 const a=[]
 g.traverse(m=>{
   if(!m.isMesh)return
   const {position,normal,color}=m.geometry.attributes
   for(const attr of [position,normal,color].filter(Boolean)){assert.ok(attr.array.every(Number.isFinite));a.push(attr.array)}
   if(m.geometry.index){assert.ok(m.geometry.index.array.every(i=>i<position.count));a.push(m.geometry.index.array)}
 })
 return a
}
const types='arvore_redonda arvore_frutifera arvore_pinheiro palmeira arvore carvalho mangueira ipe_amarelo ipe_roxo ipe_rosa pinheiro araucaria planta_palmeira eucalipto salgueiro coqueiro laranjeira macieira limoeiro abacateiro cerejeira bordo betula abeto cipreste pinheiro_neve acacia palmeira_imperial palmeira_leque'.split(' ')
for(const id of types){
 definirVersaoCenario(8)
 const params={height:4.27,vento:false,variacao:0}
 const a=makeScenery(id,params),b=makeScenery(id,params)
 assert.ok(a.userData.art8.model,id)
 assert.deepEqual(arrays(a),arrays(b),id)
 equal(boxes(a).min.y,0);equal(boxes(a).max.y,4.27)
 assert.deepEqual(inspect(a).errors,[],id)
 const moving=makeScenery(id,{...params,vento:true,seed:4})
 assert.notDeepEqual(arrays(a)[0],arrays(moving)[0],id)
 const pivot=moving.children[0]
 updateScenery(moving,.57);const angle=pivot.rotation.z
 updateScenery(moving,2.03);assert.notEqual(angle,pivot.rotation.z)
 updateScenery(moving,.57);assert.equal(angle,pivot.rotation.z)
 updateScenery(a,.57);equal(a.children[0].rotation.z,0)
 if(a.userData.setProgress){
   const season=a.getObjectByName('floração e frutos')
   setProgress(a,.84);if(season)assert.equal(season.visible,false)
   setProgress(a,.85);if(season)assert.equal(season.visible,true)
   setProgress(a,0);equal(a.children[0].scale.y,.08)
   setProgress(a,1);equal(boxes(a).max.y,4.27)
 }
 const legacy=makeScenery(id,{arte8:false})
 definirVersaoCenario(7)
 const old=makeScenery(id)
 assert.deepEqual(arrays(legacy),arrays(old),id)
 for(const g of [a,b,moving,old,legacy])descartar(g)
 report.plants++
}
definirVersaoCenario(8)
assert.ok(!makeScenery('arvore',{variant:'bambu'}).userData.art8.model)
for(const [name,fn] of Object.entries(nursery)){
 for(let i=0;i<5;i++){
   const g=group(),s=studio(g),p=fn(s,g,{height:2.8,seed:i}),other=fn(s,g,{height:4,seed:i})
   equal(boxes(p).min.y,0);equal(boxes(p).max.y,2.8)
   assert.equal(p.children[0].geometry,other.children[0].geometry,name)
   descartar(g);report.shapes++
 }
}
for(let seed=0;seed<80;seed++){
 const g=group(),a=plant(studio(g),g,{species:'cipreste',height:6,seed})
 equal(boxes(a).min.y,0)
 descartar(g)
}
report.cypressSeeds=80
const one=group(),s=studio(one)
assert.throws(()=>plant(s,one,{height:-2}))
const triangle=[0,0,0,1,0,0,0,1,0]
const build=p=>s.surface(one,'forma',0x123456,p).geometry
assert.equal(build(triangle),build([...triangle]))
assert.notEqual(build(triangle),build([...triangle.slice(0,8),1]))
const ctx={v8:true,v6:true,animar:[]},forest=group()
const points=Array.from({length:63},(_,i)=>[i*5,0])
const {malhas}=plantar(forest,ctx,{especies:['ipe_rosa'],pontos:points})
assert.ok(malhas.every(m=>m.isInstancedMesh&&m.material.userData.vento?.formula==='v6'))
assert.equal(malhas.reduce((n,m)=>n+m.count,0),points.length*2)
assert.equal(forestGeometry(ctx,'ipe_rosa',2).copa,forestGeometry(ctx,'ipe_rosa',2).copa)
ctx.animar[0](1.24)
report.instanced={trees:points.length,draws:malhas.length,unbatched:points.length*2}
const far=group()
distantGrove(far,57,40,140,()=>.4,{colors:[0x276534],pine:true,snow:true})
hillTrees(far,points.map(([x,z])=>({x,y:1,z,e:12})))
assert.equal(far.children.reduce((n,m)=>n+m.count,0),120)
assert.deepEqual(inspect(far).errors,[])
const oldHorizon=criarPovoado('arvores'),newHorizon=criarPovoado('arvores',true)
for(const name of ['povoado:pinheiros','povoado:copas']){
 const a=oldHorizon.getObjectByName(name),b=newHorizon.getObjectByName(name)
 assert.deepEqual(a.instanceMatrix.array,b.instanceMatrix.array)
 assert.ok(b.geometry.attributes.position.count>a.geometry.attributes.position.count)
}
descartar(oldHorizon);descartar(newHorizon)
descartar(one);descartar(forest);descartar(far)
// Letreiros: malha do alfabeto vetorial, sem textura, dividida por palavra e dentro da caixa pedida.
const signsRoot=group(),shapes=new Set()
const boxOf=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox}
for(let i=0;i<100;i++){
 const text=['CAFÉ','FARMÁCIA','MERCEARIA','MAÇÃ','4,60'][i%5]
 const m=printMark(signsRoot,signsRoot,text,0xffe7cc,i,0,0,2,.44)
 assert.ok(!m.material.map&&m.geometry.attributes.position.count>30)
 shapes.add(m.geometry);report.labels++
}
assert.equal(shapes.size,5)
report.signs=['SHOPPING','MERCADO','FARMÁCIA','AÇOUGUE','INFORMÁTICA'].map(text=>{
 const w=Math.min(6.36,.68*text.length),h=1.19,m=printMark(signsRoot,signsRoot,text,0xfff8ea,0,4,4.82,w,h),b=boxOf(m)
 assert.ok(b.min.x>=-w/2&&b.max.x<=w/2&&b.min.y>=-h/2&&b.max.y<=h/2,text+' sai da placa')
 assert.ok(b.max.x-b.min.x>.45*w||b.max.y-b.min.y>.6*h,text+' pequeno demais')
 return {text,triangles:m.geometry.attributes.position.count/3}
})
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÁÀÂÃÉÊÍÓÔÕÚÜÇ0123456789.,:-+/!?%$()&°×→'
for(const c of alphabet)for(const passos of [2,3,4,6]){
 const a=textoVetorial(c,{w:1,h:1,passos}),b=textoVetorial(c.toLowerCase(),{w:1,h:1,passos})
 assert.ok(a.length>=18&&a.every(Number.isFinite),c);assert.deepEqual(a,b)
 // Toda face voltada para +Z: nenhuma letra some por causa do sentido dos triângulos.
 for(let i=0;i<a.length;i+=9)assert.ok((a[i+3]-a[i])*(a[i+7]-a[i+1])-(a[i+4]-a[i+1])*(a[i+6]-a[i])>-1e-9,'face invertida em '+c)
}
assert.equal(suportaTexto('漢'),false)
assert.throws(()=>textoVetorial('漢',{w:1,h:1}))
report.alphabet=alphabet.length
descartar(signsRoot)
fs.writeFileSync(base+'regressao.json',JSON.stringify(report,null,2))
console.log(report)

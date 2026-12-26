// Ninguém atravessa nada: liga o detector (tools/v8/travessias.mjs) em cenas pequenas, com e sem o desvio.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {contornarVida,polilinhaVida} from '../../engine/vida.js'
const reta=polilinhaVida([[0,0],[10,0]]),poste=r=>(x,z)=>Math.hypot(x-5,z)>=r
assert.equal(contornarVida(reta,()=>true),reta,'caminho livre não muda')
const volta=contornarVida(reta,poste(.6))
assert.ok(volta&&volta.p.every(p=>poste(.6)(...p))&&volta.p[0][1]===0,'contorna o poste e volta para a linha')
assert.equal(contornarVida(reta,poste(3)),null,'sem vão, ninguém passa')
const pasta='benchmarks/conclusao/travessias/teste',cam={tipo:'chaves',antiParede:false,easing:'linear',chaves:[0,3].map(t=>({t:'+'+t,pos:[0,3,9],olha:[0,1,0],fov:50}))}
const cena=(fundo,{objetos=[],personagens=[],v8={},...resto}={})=>({dur:3,diretor:false,v8:{auto:false,set:[],walls:[],...v8},sons:[],objetos,personagens,ambiente:{horario:'dia',clima:'limpo',fundo},camera:cam,...resto})
const anda=(solta,y=0)=>{const x=solta?{desviar:false}:{};return {id:'ana',preset:'mulher',pos:[-3,y,0],giro:90,corpo8:false,...x,movimentos:[{de:'+0',ate:'+2.8',para:[3,y,0],clip:'walk',...x}]}}
const mesa=[{id:'mesa',asset:'mesa',pos:[0,0,0]}],caixote={set:[{model:'courtyardHome',id:'casa',at:[0,0,0]}]}
const cenas=[
  cena('campo',{objetos:mesa,personagens:[anda(true)],vida:false}),cena('campo',{objetos:mesa,personagens:[anda(false)],vida:false}),
  cena('campo',{v8:caixote,personagens:[anda(true)],vida:false}),cena('campo',{v8:caixote,personagens:[anda(false)],vida:false}),
  cena('campo',{personagens:[{id:'dentro',preset:'homem',pos:[1.35,0,.3],corpo8:false}],v8:caixote,vida:false}),
  cena('campo'),cena('recepcao'),cena('parque'),
]
fs.mkdirSync(pasta,{recursive:true})
fs.writeFileSync(pasta+'/storyboard.json',JSON.stringify({versao:8,titulo:'t',audio:false,creditos:false,contexto:false,formato:{largura:1080,altura:1920,fps:24},cenas}))
const r=spawnSync(process.execPath,['tools/v8/travessias.mjs',pasta,'--fps','4','--saida',pasta+'/r'],{encoding:'utf8'})
assert.equal(r.status,0,r.stderr)
const {pessoas,achados}=JSON.parse(fs.readFileSync(pasta+'/r/achados.json','utf8')),de=n=>achados.filter(a=>a.cena===n)
assert.ok(pessoas>150,'a vida do fundo continua nas cenas: '+pessoas)
assert.ok(de(1).some(a=>/mesa/.test(a.com)),'o detector vê quem anda por dentro da mesa')
assert.ok(de(3).length>0,'o detector vê quem anda por dentro da casa')
for(const n of [2,4,5,6,7,8])assert.deepEqual(de(n),[],'travessia na cena '+n)
console.log(JSON.stringify({ok:true,pessoas,achadas:achados.length}))

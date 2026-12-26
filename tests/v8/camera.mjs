// Enquadramento automático: assunto inteiro, grande, acima da legenda, sem nada na frente e sem tranco.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import * as THREE from 'three'
import {shot,storyboard} from '../../engine/v8/director.js'
import {criarCameraEm} from '../../engine/camera.js'
import {PISO} from '../../engine/v8/art/elevador.js'

// 1. A conta, sem montar cena: quem anda é seguido sem tranco e o muro na frente muda o ângulo.
const ente=(onde,tamanho)=>({sample8:t=>{const [x,y,z]=onde(t);return {x,y,z}},tamanho,yaw0:0,pos0:onde(0)})
const anda=ente(t=>[-2+Math.min(Math.max(t-1,0),2)*2,0,0],[.9,1.72,.9]) // parado, anda 4 m em 2 s, para
const olho=criarCameraEm({aspecto:9/16}),plano=(ents,camera)=>({def:{inicio:0,fim:4,camera},ents,ctx:{versao:7}})
const segue=plano({ana:anda},{auto:true,alvos:['ana'],aproxima:1})
const x=[];for(let k=0;k<=96;k++)x.push(olho(segue,k/24).look.x)
assert.ok(Math.max(...x.slice(1).map((v,i)=>Math.abs(v-x[i])))<.1,'a câmera deu tranco')
assert.ok(x.every((v,k)=>Math.abs(v-anda.sample8(k/24).x)<.3),'a câmera ficou para trás')
const muro=plano({ana:ente(()=>[0,0,0],[.9,1.72,.9]),muro:ente(()=>[0,0,1.5],[1.2,2,.2])},{auto:true,alvos:['ana']})
assert.ok(Math.abs(olho(muro,2).pos.x)>1,'não desviou do muro')
assert.throws(()=>olho(plano({},{auto:true,alvos:['ninguem']}),0),/não existe/)
// Móvel do fundo (grupo "fundo:…") na frente: a V8 desvia, a V7 fica como estava; cercado por todos os lados, chega mais perto.
const noFundo=(versao,...pecas)=>{const g=new THREE.Group();g.name='fundo:teste';g.userData.ctx={dim:{L:30,P:30}}
  for(const [w,h,d,x,z] of pecas){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d));m.position.set(x,h/2,z);m.userData.mantemSombra=true;g.add(m)}
  const c=plano({ana:ente(()=>[0,0,0],[.9,1.72,.9])},{auto:true,alvos:['ana'],aproxima:1});c.ctx={versao,scene:new THREE.Scene().add(g)};return olho(c,2)}
assert.ok(Math.abs(noFundo(8,[1.2,2,.6,0,1.5]).pos.x)>1,'não desviou do móvel do fundo')
assert.ok(Math.abs(noFundo(7,[1.2,2,.6,0,1.5]).pos.x)<.01,'a V7 mudou')
const cercado=noFundo(8,[8,5,.5,0,4],[8,5,.5,0,-4],[.5,5,8,4,0],[.5,5,8,-4,0])
assert.ok(cercado.fov>38&&Math.abs(cercado.pos.x)<3.75&&Math.abs(cercado.pos.z)<3.75,'não passou do móvel')
// Câmera manual presa a "modelo.parte": anda o que a peça andou.
const elevador={...plano({},{tipo:'fixa',pos:[0,1,5],olha:[0,1,0],seguir8:'poco.cabine'}),partes8:new Map([['poco.cabine',{anda:()=>({x:0,y:3,z:0})}]])}
elevador.ctx.versao=8
assert.ok(Math.abs(olho(elevador,0).pos.y-4)<.01&&Math.abs(olho(elevador,0).look.y-4)<.01)

// 2. O medidor de quadro, na cena montada de verdade.
const livre={corpo8:false,overrides:{held:{L:'none',R:'none'}}}
const cena=(alvos,monta)=>{const p=shot(4,'Prova').lighting('dia','limpo','campo');monta(p);p.frame({assunto:alvos});return {...p.build(),vida:false,detalhe:0}} // pela API do roteiro, como num filme
const casos={
  parada:cena(['ana'],p=>p.actor('ana','mulher',[0,0,0],'wave',livre)),
  andando:cena(['ana'],p=>p.actor('ana','mulher',[-2,0,0],'walk',{...livre,giro:90,movimentos:[{de:'+0',ate:'+4',para:[2,0,0],clip:'walk',curva:'linear'}]})),
  dupla:cena(['ana','zeca'],p=>p.actor('ana','mulher',[-.8,0,0],'wave',{...livre,giro:25}).actor('zeca','construtor',[.8,0,0],'explain',{...livre,giro:-25})),
  'objeto grande':cena(['carro'],p=>p.model('carro','coupe',[0,0,0],{angle:60})),
  'muro na frente':cena(['ana'],p=>p.actor('ana','mulher',[0,0,0],'wave',livre).object('muro','muro',[0,0,1.6],livre)),
}
// Elevador: a cabine cai e o enquadramento vai junto, com gente dentro ou mirando a própria peça.
const elevadorCaindo=(alvos,monta)=>{const d=cena(alvos,p=>{p.model('poco','poco',[0,0,0],{andares:4,rota:[[0,5.2],[1.3,5.75,'reto'],[2.35,1.5,'cai'],[60,1.5]],cabos:1,rompe:[1.3]});monta?.(p)});Object.assign(d.v8,{floor:false,auto:false});return d}
casos['cabine caindo']=elevadorCaindo(['poco.cabine'])
casos['gente na cabine']=elevadorCaindo(['ana','beto'],p=>{for(const [id,preset,x] of [['ana','mulher',-.42],['beto','executivo',.42]])p.actor(id,preset,[x,PISO+.012,.1],'idle',{...livre,desviar:false,apoio8:false,sobre8:'poco.cabine'})})
const dir='benchmarks/conclusao/enquadre/teste-camera'
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/storyboard.json',JSON.stringify(storyboard('Prova',...Object.values(casos))))
const r=spawnSync(process.execPath,['tools/v8/enquadre.mjs',dir,'--saida',dir+'/medido'],{encoding:'utf8'})
assert.equal(r.status,0,r.stderr)
const medidas=JSON.parse(fs.readFileSync(dir+'/medido/medidas.json','utf8'))
for(const [i,nome] of Object.keys(casos).entries()){
  const m=medidas[i],ve=nome+' '+JSON.stringify({...m,acao:undefined})
  console.log(nome.padEnd(15),'tamanho',m.tamanho,'de',m.topo,'a',m.base,'corte',m.corte,'coberto',m.coberto)
  assert.deepEqual(m.faltas.filter(f=>f.tipo!=='parada'),[],ve)
  assert.ok(m.declarado&&m.corte<=.01&&m.coberto<=.1,ve)
  assert.ok(m.tamanho>=.34,'assunto pequeno: '+ve)
  assert.ok(m.base<=.66,'assunto na faixa da legenda: '+ve)
}
console.log({casos:medidas.length,ok:true})

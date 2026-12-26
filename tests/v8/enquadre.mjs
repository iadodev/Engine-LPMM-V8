// O medidor de quadro acusa cada defeito plantado e cala quando a cena está certa.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {shot,storyboard} from '../../engine/v8/director.js'
import {camera} from '../../tools/v8/projeto.mjs'
import {criarMedidor,sobrepostos,parecer} from '../../tools/v8/enquadre.mjs'
import * as THREE from 'three'
const livre={corpo8:false,overrides:{held:{L:'none',R:'none'}}}
const cena=(assunto,cam,monta,mais)=>{const p=shot(2,'Prova').lighting('dia','limpo','parque');p.keys([{t:0,...camera(cam)},{t:2,...camera(cam)}]);monta(p);return {...p.build(),vida:false,detalhe:0,assunto,...mais}}
const anda=p=>p.actor('ana','mulher',[-1,0,0],'walk',{...livre,giro:90,movimentos:[{de:'+0',ate:'+2',para:[1,0,0],clip:'walk',curva:'linear'}]})
const boa={alvo:[0,.8,0],largura:2.8},casos=[
  ['certa',cena(['ana'],boa,anda),[]],
  ['cortada',cena(['ana'],{alvo:[.55,.8,0],largura:2.2},anda),['corte']],
  ['de perto, de propósito',cena(['ana'],{alvo:[0,.2,0],largura:1},anda,{perto:true}),['corte aviso']],
  ['coberta',cena(['ana'],boa,p=>anda(p).object('muro','barreira',[0,0,1.2],{...livre,escala:2})),['coberto']],
  ['um dos dois escondido',cena(['ana','bola'],boa,p=>anda(p).object('muro','muro',[0,0,-1],livre).object('bola','cone',[0,0,-1.8],livre)),['escondido']],
  ['pequena',cena(['ana'],{alvo:[0,.8,0],largura:16},anda),['pequeno']],
  ['rótulo em cima',cena(['ana'],boa,p=>anda(p).callout('BEM NO MEIO',0,2,.46)),['rotulo']],
  ['parada',cena(['ana'],boa,p=>p.actor('ana','mulher',[0,0,0],'idle',livre)),['parada']],
  ['sem assunto declarado',cena(undefined,{alvo:[0,.8,0],largura:16},anda),['pequeno aviso']]]
const dir='benchmarks/conclusao/enquadre/teste-roteiro'
fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/storyboard.json',JSON.stringify(storyboard('Prova',...casos.map(c=>c[1]))))
const r=spawnSync(process.execPath,['tools/v8/enquadre.mjs',dir,'--saida',dir+'/medido','--tudo'],{encoding:'utf8'})
assert.equal(r.status,0,r.stderr)
const medidas=JSON.parse(fs.readFileSync(dir+'/medido/medidas.json','utf8'))
const erros=casos.flatMap(([nome,,quer],i)=>{const tem=medidas[i].faltas.map(f=>f.tipo+(f.aviso?' aviso':''));return JSON.stringify(tem)===JSON.stringify(quer)?[]:[nome+': esperava '+quer+' e veio '+tem+' '+JSON.stringify(medidas[i])]})
assert.deepEqual(erros,[])
// Uma peça do cenário com o mesmo nome do assunto não pode contar como assunto.
const caixa=(nome,x)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());o.name=nome;o.position.x=x;o.updateMatrixWorld(true);return o}
const heroi=caixa('',0),olho=new THREE.PerspectiveCamera(40,9/16,.1,100);olho.position.z=8
const mede=(...fundo)=>{const m=criarMedidor();m.quadro({cena:{ents:{cone:{holder:heroi}},def:{}},indice:0,f:.5,camera:olho,percorrer:g=>[heroi,...fundo].forEach(g),largura:1080,altura:1920});return m.cenas[0][0].partes[0].total}
assert.equal(mede(caixa('cone',1.2)),mede())
// Letreiro em cima de letreiro é defeito; a linha da etiqueta e o mesmo texto (ícone) não contam.
const letra=(texto,y,papel='etiqueta',forma='imagem')=>({forma,papel,texto,x:540,y,largura:400,altura:80})
assert.equal(sobrepostos([letra('A',500),letra('B',700)]).sobre,0)
assert.equal(sobrepostos([letra('A',500),letra('A',500,'texto'),letra('B',500,'guia','retangulo')]).sobre,0)
const junto=sobrepostos([letra('A',500),letra('B',540,'texto')]);assert.equal(junto.sobre,.5)
const plano={id:'a',total:10,dentro:10,visto:10,centro:10,rotulo:0,legenda:0,quem:{},caixa:[10,10,60,100]}
assert.ok(parecer({objetos:[{id:'a'}]},[{f:.5,partes:[plano],pecas:new Map(),...junto}]).faltas.some(x=>x.tipo==='letreiros'&&!x.aviso))
console.log({casos:casos.length,ok:true})

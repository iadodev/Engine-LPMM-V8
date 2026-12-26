import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {shot,movie} from '../../engine/v8/director.js'
import {medirGancho} from '../../engine/v8/narrative.js'
import {diagnose} from '../../tools/v8/diagnostico.mjs'
import {camera} from '../../tools/v8/projeto.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'
import {antes,depois} from '../../agentes/rascunho/diretor-antes-depois.mjs'
assert.deepEqual(depois(),antes())

{ // câmera por id segue quem anda, e o alvo pode ser declarado depois da câmera
  const d=shot(4,'x').frame({alvo:'ana',largura:2}).actor('ana','mulher',[0,0,0],[['walk']]).move('ana',0,4,[3,0,0]).build()
  const [a,b]=d.camera.chaves
  assert.deepEqual([a.t,b.t,a.olha[0],b.olha[0]],['+0','+4',0,3])
  assert.equal(a.olha[1],.9-2*16/90)
  assert.deepEqual(d.personagens[0].overrides.held,{L:'none',R:'none'})
  assert.equal(d.personagens[0].corpo8,false)
}
{ // um quadro só, o que falta repete, e na rua a lente abre
  const d=shot(3).street({seed:314}).frame({alvo:[0,1,0],largura:3,giro:20},{largura:2}).build()
  assert.deepEqual([d.v8.auto,d.v8.floor,d.v8.city.seed,d.v8.city.traffic],[false,.124,314,false])
  assert.deepEqual(d.camera.chaves[1],{t:'+3',...camera({alvo:[0,1-2*16/90,0],largura:2,giro:20,fov:60})})
  assert.equal(shot(3).frame({alvo:[0,1,0],largura:2}).build().camera.chaves.length,2)
  assert.equal(shot(3).frame({alvo:[0,1,0],largura:2}).orbit([0,1,0],3,1,0,30).build().camera.chaves[0].olha[1],1)
}
{ // o gesto da lista traz a ferramenta
  const d=shot(3).actor('p','construtor',[0,0,0],[['idle'],['hammer',1]]).build()
  assert.equal(d.personagens[0].overrides.held.R,'hammer')
}
// erro que ensina
const ana=()=>shot(3).actor('ana','mulher',[0,0,0],'idle')
for(const [erra,texto] of [
  [()=>shot(3).actor('a','mulher',[0,0,0],[['tropeca']]),/"tropecar"/],
  [()=>shot(3).actor('a','mulher',[0,0,0],[['walk'],['idle']]),/instante/],
  [()=>shot(3).actor('a','mulher',[0,0,0],[['walk'],['idle',3]]),/instante/],
  [()=>shot(3).actor('a','mulher',[0,0,0],[['walk',0,'scare']]),/"scared"/],
  [()=>shot(3).model('m','guinch',[0,0,0]),/guincho/],
  [()=>ana().move('bia',0,1,[0,0,0]),/declare antes/],
  [()=>ana().move('ana',1,4,[0,0,0]),/0 a 3/],
  [()=>ana().move('ana',0,2,[1,0,0]).move('ana',1,3,[0,0,0]),/mesmo instante/],
  [()=>ana().frame({alvo:'bia',largura:2}).build(),/há ana/],
  [()=>ana().frame({alvo:'ana'}).build(),/largura/],
  [()=>shot(3,'x',{assunto:['bia']}).build(),/assunto "bia"/],
])assert.throws(erra,texto)

{ // movie grava na pasta do próprio filme, passa pelo diagnóstico e aponta o roteiro
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'filme ação-')),url=pathToFileURL(path.join(dir,'filme.mjs')).href
  const plano=frase=>shot(3,frase).actor('ana','mulher',[0,0,0],[['idle']]).frame({alvo:'ana',largura:2})
  const {doc,faltas}=await movie(url,'Teste',[plano('Se você pula, você cai.'),plano('Mas ela pulou.')])
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,'storyboard.json'))),doc)
  assert.ok(fs.existsSync(path.join(dir,'palavras.json'))&&Array.isArray(faltas))
  prepararStoryboard(structuredClone(doc))
  await assert.rejects(movie(url,'Ruim',[shot(2).actor('x','ninguem',[0,0,0],'idle')]),/ninguem/)
  await assert.rejects(movie(dir,'Ruim',[]),/import\.meta\.url/)
  fs.rmSync(dir,{recursive:true})
}
// avisos de roteiro: contraste no começo, virada a cada 8 a 12 s, fecho que paga o gancho
const fala=(textos,passo=3)=>textos.map((texto,i)=>({inicio:i*passo,fim:(i+1)*passo,texto}))
const avisos=textos=>medirGancho(fala(textos)).faltas.map(f=>f.texto).join('\n')
const bom=['Se você fizer uma casa sem telhado, vai dormir na chuva.','Mas tem um jeito.','Então você põe telha.','Mas o vento leva a telha.','Então você amarra na ripa.','Mas a água escorre.','Então você põe a calha.','Por isso o telhado dura.','Então pinta.','Mas seca.','Agora entra.','Seu telhado aguenta chuva. Você subiria?','Comente.','Pronto.']
assert.doesNotMatch(avisos(bom),/contraste|paga o gancho|8 a 12/)
assert.match(avisos([...bom.slice(0,10),...Array(4).fill('O cachorro late alto no quintal.')]),/fecho não paga/)
assert.match(avisos(['A casa fica no morro.','Ela é amarela.','Tem janela.',...bom.slice(4)]),/contraste/)
assert.match(avisos([...bom.slice(0,4),...Array(5).fill('A parede é alta e larga.'),...bom.slice(9)]),/8 a 12/)
{ // anim: número é tempo do filme; chaves que acabam antes do plano são recusadas, "+t" passa
  const erros=chaves=>diagnose({versao:8,cenas:[ana().build(),{...ana().build(),objetos:[{id:'m',asset:'mala_viagem',pos:[0,0,0],anim:{pos:chaves}}]}]}).join('\n')
  assert.match(erros([[0,[0,0,0]],[.5,[1,0,0]]]),/anim\.pos de m/)
  assert.doesNotMatch(erros([['+0',[0,0,0]],['+.5',[1,0,0]]]),/anim\./)
}
console.log('Diretor: antes/depois iguais, câmera que segue, erros que ensinam, movie e avisos de roteiro OK')
{ // enquadramento automático: só dados para a engine da câmera
  const d=ana().frame({assunto:'ana',giro:20}).build()
  assert.deepEqual([d.assunto,d.camera],[['ana'],{tipo:'enquadrar',auto:true,alvos:['ana'],giro:20,subida:8,fov:38}])
  assert.throws(()=>ana().frame({assunto:'ana'},{t:2}),/um quadro só/)
  assert.throws(()=>ana().frame({assunto:'bia'}).build(),/assunto "bia"/)
  prepararStoryboard({versao:8,titulo:'x',cenas:[d]})
}
for(const tipo of ['subir','dar_mao','entregar'])assert.equal(ana().contact(tipo,'ana').build().v8.contacts[0].tipo,tipo)
assert.throws(()=>ana().contact('voar','ana'),/há sentar/)

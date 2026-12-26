// Legendas e textos da V8 lidos no celular: contorno que garante contraste, linhas parelhas, nada cortado, tempo de leitura.
import assert from 'node:assert/strict'
import {inflateRawSync} from 'node:zlib'
import {criarCamada2D} from '../../tools/camada2d.mjs'
import {contraste,contornoLegivel,fimLegivel} from '../../engine/legendas.js'
import * as util from '../../engine/util.js'

// contraste: as cores dos estilos mantêm o contorno escuro; cor escura do storyboard ganha contorno claro
for(const [cor,c] of [['#fff','#000'],['#ffd60a','#000'],['#ff3b30','#2a0a08'],['#4cd964','#0b2a12'],['#ffb800','#2a1a00']])assert.equal(contornoLegivel(cor,c),c)
for(const cor of ['#000','#111','#0b1f66','#5a0000','#2a2a2a','#2f80ed','#e53935','#777'])assert.ok(contraste(cor,contornoLegivel(cor,'#000'))>=4.5,cor)
assert.equal(contornoLegivel('red','#000'),'#000')

const W=1080,H=1920
const quadro=(versao,texto,extra={},t=1,palavras=[])=>{
  const sb={versao,duracao:4,cenas:[{}],legendas:{}}
  const c=criarCamada2D({W,H,sb,palavras,icones:{},util,projetar:()=>[W/2,H/2],ponto3d:()=>null})
  const cena={def:{inicio:0,fim:4,textos:texto?[{texto,de:0,ate:4,...extra}]:[]},ents:{}}
  const els=c.elementosEm(cena,t)
  return {els,px:e=>inflateRawSync(c.sprites.get(e.textura).comprimido)}
}
const texto=(v,s,x,t)=>quadro(v,s,x,t).els.find(e=>e.papel==='texto')
// pixels opacos de uma cor
const conta=(px,f)=>{let n=0;for(let i=0;i<px.length;i+=4)if(px[i+3]>240&&f(px[i],px[i+1],px[i+2]))n++;return n}

// linha parelha: a V8 não deixa uma palavra curta sozinha embaixo de uma linha cheia
const frase='CABO CABO CABO CABO CABO'
const [a7,a8]=[texto(7,frase,{estilo:'titulo'}),texto(8,frase,{estilo:'titulo'})]
assert.ok(a8.largura<a7.largura-60,`linhas não equilibradas: ${a7.largura} -> ${a8.largura}`)
assert.ok(a8.altura<a7.altura*1.3,'equilibrar não pode criar linha a mais')

// palavra maior que a tela encolhe em vez de ser cortada
const longa='INCONSTITUCIONALISSIMAMENTE'
assert.ok(texto(7,longa,{estilo:'acerto'}).largura>W,'o caso precisa estourar na V7')
assert.ok(texto(8,longa,{estilo:'acerto'}).largura<=W*.9)
const palavras=[{palavra:longa,inicio:.5,fim:1.5}]
assert.ok(quadro(8,null,{},1,palavras).els.find(e=>e.papel==='legenda').largura<=W*.9)

// contorno: letra preta continua legível (ganha borda branca) e a borda da V8 é mais grossa
const preta=quadro(8,'CABO',{estilo:'titulo',cor:'#111111'})
assert.ok(conta(preta.px(preta.els[0]),(r,g,b)=>r>240&&g>240&&b>240)>1000,'letra escura sem borda clara')
const escuro=v=>{const q=quadro(v,'CABO',{estilo:'acerto'}),e=q.els[0];return conta(q.px(e),(r,g,b)=>g<60&&r<30)}
assert.ok(escuro(8)>escuro(7)*1.3,'contorno da V8 não engrossou')

// tempo de leitura: texto de meio segundo fica mais na V8, sem passar do fim da cena; V7 não muda
assert.equal(texto(7,'PUXA O FREIO AGORA',{ate:.5},1),undefined)
assert.ok(texto(8,'PUXA O FREIO AGORA',{ate:.5},1))
assert.equal(fimLegivel('a b c d',3.8,4,4),4)
assert.equal(fimLegivel('CAIU!',2.4,3.2,4.4),3.2)
// linha não termina em "de" quando a quebra continua parelha
const hash=s=>texto(8,s,{estilo:'titulo'}).textura
assert.equal(hash('CABO CABO DE CABO CABO CABO'),hash('CABO CABO\nDE CABO CABO CABO'))

// título em cima do rosto sai de cima na V8 e não muda na V7
const rosto=v=>{
  const c=criarCamada2D({W,H,sb:{versao:v,duracao:4,cenas:[{}],legendas:{}},palavras:[],icones:{},util,projetar:()=>[W/2,H/2],ponto3d:()=>({x:0,y:0,z:0}),cameraPip:()=>({posicao:[0,0,4],alvo:[0,0,0],fov:40})})
  const cena={def:{inicio:0,fim:4,textos:[{texto:'OLHA ISSO AQUI AGORA MESMO',de:0,ate:4,estilo:'titulo',y:.47}]},ents:{p:{id:'p',tipo:'personagem',escala:1,def:{}}}}
  return c.elementosEm(cena,1).find(e=>e.papel==='texto')
}
const r=.2*(H/2/Math.tan(20*Math.PI/180))/4
const tapa=e=>Math.max(0,Math.min(e.y+e.altura-30,H/2+r)-Math.max(e.y+30,H/2-r))/(2*r)
assert.ok(tapa(rosto(7))>.1,'o caso precisa cobrir o rosto na V7')
assert.ok(tapa(rosto(8))<=.15,'título continua em cima do rosto')
console.log('legenda ok: contraste, linhas, palavra longa, contorno, tempo de leitura e rosto livre')

// Vida ao fundo na V8: gente perto do assunto e nenhum carro entre a câmera e quem explica.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {criarVida,recortarVida,faixaAtrapalha,polilinhaVida} from '../../engine/vida.js'
const calcada=polilinhaVida([[-300,-3],[300,-3]]),perto=(x,z)=>Math.hypot(x,z)<70
const corte=recortarVida(calcada,perto)
assert.ok(corte.L>130&&corte.L<142&&corte.p.every(p=>perto(...p)),'fica o trecho perto: '+corte.L)
const curta=polilinhaVida([[-10,0],[10,0]])
assert.equal(recortarVida(curta,perto),curta,'calçada curta não muda')
assert.equal(recortarVida(calcada,()=>false),null)
const cam={pos:{x:0,y:3.2,z:9},look:{x:0,y:1.1,z:0}},rua=z=>polilinhaVida([[-100,z],[100,z]])
assert.ok(faixaAtrapalha(rua(5),[cam]),'ônibus na frente do narrador')
assert.ok(!faixaAtrapalha(rua(-6),[cam]),'rua atrás continua com trânsito')
assert.ok(!faixaAtrapalha(rua(0),[cam]),'câmera olhando a própria rua: o trânsito é o assunto')
assert.ok(faixaAtrapalha(rua(0),[cam],[{x:0,z:0,r:1.7}]),'carro não passa por dentro de quem está na cena')
assert.ok(!faixaAtrapalha(rua(5),[{pos:{x:0,y:40,z:40},look:{x:0,y:0,z:0}}]),'vista do alto mantém o trânsito')
assert.ok(Math.abs(corte.de-(corte.p[0][0]+300))<1.5,'o recorte sabe onde começa na faixa original')
// acabamento só em quem chega perto (no máximo 8) e sem blusa repetida
const povo=versao=>{
  const cena={grp:new THREE.Group(),def:{inicio:0,fim:4},ents:{}}
  const ctx={versao,layoutAtual:()=>({calcadas:[{pts:[[-30,-3],[30,-3]]},{pts:[[-30,-20],[30,-20]]}],pedestres:40}),cameraEm:()=>({pos:{x:0,y:1.6,z:6},look:{x:0,y:1,z:0}})}
  criarVida(cena,ctx,{populacao:1})(1)
  return cena.grp.children[0].userData.vida.pessoas
}
const v8=povo(8),com=v8.filter(p=>p.acabado)
assert.ok(com.length>0&&com.length<=8,'acabamento em quem está perto, até 8: '+com.length)
assert.ok(com.every(p=>p.lod==='completo'&&p.dist<12),'longe continua leve')
const blusas=v8.map(p=>p.blusa).filter(Boolean)
assert.equal(new Set(blusas).size,blusas.length,'mesma blusa duas vezes')
assert.ok(povo(7).every(p=>!p.acabado),'V7 igual')
console.log(JSON.stringify({ok:true,acabados:com.length,pessoas:v8.length}))

// Sincronia dos mecanismos em corte. Uso: node tests/v8/dentro_maquina.mjs
import assert from 'node:assert/strict'
import {makeScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'

definirVersaoCenario(8)
const moveis=(o,nome)=>o.userData.partes[nome].obj.children.filter(c=>!c.isMesh)
const motor=makeScenery('motor_4_tempos'),pistao=moveis(motor,'pistao')[0],[valvA]=moveis(motor,'admissao'),[valvE]=moveis(motor,'escape'),biela=moveis(motor,'biela')[0]
const em=t=>{motor.userData.ciclo(t);return {p:pistao.position.y,a:valvA.position.y,e:valvE.position.y}}
const alto=em(0).p,baixo=em(1).p,fechada=em(2).a
assert(alto-baixo>.2,'curso do pistão')
assert(Math.abs(em(2).p-alto)<1e-6&&Math.abs(em(3).p-baixo)<1e-6,'pistão fora do tempo')
assert(em(.5).a<fechada-.03&&em(.5).e===fechada,'na admissão só a válvula de admissão abre')
assert(em(3.5).e<fechada-.03&&em(3.5).a===fechada,'no escape só a válvula de escape abre')
for(const t of [1.5,2,2.5])assert(em(t).a===fechada&&em(t).e===fechada,'compressão e explosão com tudo fechado em '+t)
for(const t of [.3,1.2,2.7]){const {p}=em(t),pino=2*biela.position.y-p;assert(Math.abs(Math.hypot(2*biela.position.x,p-pino)-.42)<1e-6,'biela mudou de comprimento')}

// Carro: cada cilindro só faísca com o próprio pistão no alto, um de cada vez.
const carro=makeScenery('carro_por_dentro'),g=moveis(carro,'motor').slice(-12),cils=[0,1,2,3].map(i=>({p:g[i*3],f:g[i*3+2]})),vistos=new Set()
for(let t=0;t<1.4;t+=.004){carro.userData.ciclo(t);cils.forEach((c,i)=>{if(!c.f.visible)return;vistos.add(i);assert(c.p.position.y>.3,'faísca com o pistão embaixo, cilindro '+i)});assert(cils.filter(c=>c.f.visible).length<=1,'duas faíscas juntas')}
assert.equal(vistos.size,4)
console.log('mecanismos em sincronia')

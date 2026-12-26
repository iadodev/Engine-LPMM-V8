// a rasterização de polígonos (letra da legenda) tem de sair pixel a pixel igual depois de otimizada
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Canvas2D} from '../../tools/canvas2d.mjs'
let s=7;const r=()=>(s=(s*48271)%2147483647)/2147483647
const h=createHash('sha256')
for(let n=0;n<40;n++){const c=new Canvas2D();c.width=160;c.height=120;const g=c.getContext('2d')
 g.fillStyle='rgba(200,80,40,0.7)';g.beginPath() // contornos que se cruzam, com pontas repetidas em x = 40 (empate)
 for(let p=0;p<6;p++){g.moveTo(Math.round(r()*200-20),Math.round(r()*160-20));for(let i=0;i<9;i++)g.lineTo(r()<.3?40:r()*200-20,r()*160-20);g.closePath()}
 g.fill();h.update(c.pixels)}
assert.equal(h.digest('hex'),'40855f060c504ce34c4f1dbf0a04746b1be0b4f4ae9793fce8ce12c7e3b70fdc')
console.log('velocidade: ok')

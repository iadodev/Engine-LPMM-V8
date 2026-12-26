// O detector de piscadas aponta quadro estragado e não aponta corte, clarão, rebobinar nem sacudida.
import assert from 'node:assert'
import {analisar,L,A} from '../../tools/v8/piscadas.mjs'

const quadro=f=>{const b=Buffer.alloc(L*A);for(let y=0;y<A;y++)for(let x=0;x<L;x++)b[y*L+x]=f(x,y);return b}
const fundo=(x,y)=>60+y+((x>>3)+(y>>3))%2*40
// Pessoa de 16×40 com detalhe próprio, na posição horizontal px.
const cena=(px=18)=>quadro((x,y)=>x>=px&&x<px+16&&y>=30&&y<70?((x-px>>2)+(y>>2))%2?230:20:fundo(x,y))
const veu=(b,k)=>Buffer.from(b.map(v=>Math.round(v+k*(255-v))))
const ver=(...q)=>analisar(Buffer.concat(q))
const piscou=(...q)=>ver(...q).filter(a=>a.tipo==='piscada').map(a=>a.i)

const c=cena(),outra=quadro((x,y)=>200-y+(x>>2)%2*30),vazio=quadro(fundo)
// Pisca de verdade.
assert.deepStrictEqual(piscou(c,c,quadro(()=>0),c,c),[2],'quadro preto')
assert.deepStrictEqual(piscou(c,c,quadro(()=>255),c,c),[2],'quadro branco')
assert.deepStrictEqual(piscou(c,c,vazio,c,c),[2],'pessoa some por um quadro')
assert.deepStrictEqual(piscou(vazio,vazio,c,vazio,vazio),[2],'pessoa surge por um quadro')
assert.deepStrictEqual(piscou(c,c,outra,c,c),[2],'quadro de outra cena')
// Não pisca.
assert.deepStrictEqual(ver(c,c,c,outra,outra,outra),[],'corte de cena')
const clarao=ver(c,c,veu(c,.5),c,c)
assert.deepStrictEqual(clarao.map(a=>[a.i,a.tipo]),[[2,'clarao']],'relâmpago')
assert.deepStrictEqual(piscou(veu(c,.5),veu(c,.5),c,veu(c,.5),c,c),[],'relâmpago que tremula')
const sacode=ver(cena(18),cena(18),cena(21),cena(18),cena(18))
assert.deepStrictEqual(sacode.map(a=>[a.i,a.tipo]),[[2,'movimento']],'sacudida')
// Rebobinar: a cena volta três vezes mais rápido, com a faixa branca da fita correndo.
const fita=(b,t)=>Buffer.from(b.map((v,k)=>{const y=k/L|0;return y>=t&&y<t+12?v+.3*(255-v)|0:v}))
assert.deepStrictEqual(piscou(...[0,1,2,3,4,5,6].map(t=>fita(cena(36-6*t),10+3*t))),[],'rebobinar')
console.log('alarme: ok')

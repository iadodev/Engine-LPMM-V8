// node tools/v8/vez.mjs leve node tests/v8/som.mjs
import assert from 'node:assert/strict'
import {EFEITOS,LOOPS,GRUPOS_SONS} from '../../tools/som/efeitos.mjs'
import {SR,novo,pico,somar} from '../../tools/som/sintetizador.mjs'
import {gerarMusica} from '../../tools/som/musica.mjs'
import {trechosDeClima,vestirClima,abaixarPorEfeitos,importante} from '../../tools/som/mixagem.mjs'

const NOVOS=['rangido','corrente','ar_comprimido','vapor','engrenagem','enchendo','gota','mola','trava','serra','plateia_susto','plateia_alivio']
const agrupados=new Set(Object.values(GRUPOS_SONS).flat())
for(const n of NOVOS)assert(EFEITOS[n]&&agrupados.has(n),'falta '+n)

// pico, duração e começo de todo efeito, nas três variações
for(const [n,f] of Object.entries(EFEITOS))for(const v of [0,1,2]){
  const b=f(v),p=pico(b),dur=b.length/SR,onde=b.findIndex(x=>Math.abs(x)>p*.1)/SR
  assert(b.every(Number.isFinite),n+': amostra inválida')
  assert(p>=.15&&p<=.85,n+': pico '+p.toFixed(2))
  assert(dur>=.05&&dur<=8,n+': duração '+dur.toFixed(2))
  // ambiente em laço pode entrar devagar; efeito pontual tem de soar no instante marcado
  assert(onde>=0&&onde<=(LOOPS.has(n)?.45:.1),n+': começa em '+onde.toFixed(3)+' s')
}

// clima: cabo arrebentando vira desastre, acerto vira vitória, baque baixo não conta
const cenas=[{inicio:0,fim:6},{inicio:6,fim:12}]
const cues=[{som:'cabo',em:1,vol:.5},{som:'impacto',em:7,vol:.3},{som:'acerto',em:8,vol:.3}]
const trechos=trechosDeClima(cenas,cues)
assert.deepEqual(trechos,[{de:1,ate:6,clima:'desastre'},{de:8,ate:12,clima:'vitoria'}])
assert.equal(trechosDeClima([{inicio:0,fim:4,batida:'tensao'}],[])[0].clima,'desastre')
const gerar=estilo=>gerarMusica(12,{estilo,semente:7,bpm:112})
const base=gerar('alegre'),m=gerar('alegre')
vestirClima(m,trechos,'alegre',gerar)
const dif=(de,ate)=>{let q=0,t=0;for(let i=de*SR|0;i<(ate*SR|0);i++){q+=(m.L[i]-base.L[i])**2;t+=base.L[i]**2}return q/t}
assert(dif(2,5)>.3&&dif(9,11)>.3,'música não mudou no clima')
assert.equal(dif(0,.8),0);assert.equal(dif(6.5,7.5),0)
assert(pico(m.L)<=1&&pico(m.R)<=1)

// mixagem: efeito fraco sob a música sobe na medida, o resto do tempo a música fica igual
const ML=Float32Array.from(base.L),MR=Float32Array.from(base.R),EL=novo(12),ER=novo(12)
somar(EL,EFEITOS.clique(0),4,.3);somar(ER,EFEITOS.clique(0),4,.3);somar(EL,EFEITOS.boom(0),8,1);somar(ER,EFEITOS.boom(0),8,1)
const [clique,boom]=abaixarPorEfeitos(ML,MR,EL,ER,[{som:'clique',em:4,vol:.3},{som:'boom',em:8,vol:1},{som:'motor',em:0,vol:.5}])
assert(clique.antes<3&&clique.depois>clique.antes+3,JSON.stringify(clique))
assert(boom.depois>=boom.antes&&boom.depois>=3,JSON.stringify(boom))
for(const t of [1,3,6,11]){const i=t*SR;assert.equal(ML[i],base.L[i])}
assert(Math.abs(ML[4.05*SR|0])<=Math.abs(base.L[4.05*SR|0]))
assert(!importante({som:'passo_piso',vol:.5})&&!importante({som:'motor',vol:.5}))
console.log('som:',Object.keys(EFEITOS).length,'efeitos na faixa; clima e mixagem ok')

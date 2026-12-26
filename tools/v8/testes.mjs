// Executa a suíte V8 inteira, sem parar na primeira falha, e separa erro de código de mídia ausente.
// node tools/v8/testes.mjs [filtro...] [--midia] [--web] [--paralelo N]
import fs from 'node:fs'
import os from 'node:os'
import {spawn} from 'node:child_process'

const motor=['producao','assentos:1/2','assentos:2/2','elenco','moradias','passos','escada','veleiro','guincho','vila','detalhes','travessias','enquadre','aircraft','narrative','pecas','physics','scenes','quality','biblioteca','remodelagem:1/2','remodelagem:2/2','frota','frota-ccd','frota-dinamica','interiores','interaction','torres','contatos:1/2','contatos:2/2','vez','alarme','atuacao','camera','luz','som','legenda','diretor','efeitos','encosto','fundo','gente','bichos','rodas','dentro_maquina','avesso-teste','velocidade','cais','solver-v5']
// Registram tempo de montagem e de quadro. Rodam sem concorrência para a medida valer.
const cronometrados=['systems','cinema']
// Abrem o navegador: só com --web ou pelo nome.
const web=['interface','sala','biblioteca-web','aircraft-web','interiores-web','profundidade','optics']
// Conferem filmes prontos. Sem os arquivos listados não há o que testar na engine.
const midia={
 entrega:['projects/cidade-v8/render/video.mp4','benchmarks/cidade/orla/orla.mp4','benchmarks/cidade/estreia/video.mp4','benchmarks/movimento-8-1080/ensaios.mp4','../Videos para treinamento'],
 filme:['benchmarks/cidade/cinema/video.mp4'],
 'filme-arvores':['benchmarks/biblioteca/bosque/filme/video.mp4','benchmarks/biblioteca/bosque/filme/mostruario.mmcena']
}
// Fixtures que não vêm no repositório público: num clone, o teste é pulado com aviso.
const privados={
 producao:['benchmarks/producao/eventos.json'],elenco:['benchmarks/producao/elenco.json'],
 vila:['projects/entrega-no-farol/storyboard.json'],aircraft:['projects/entrega-no-farol/storyboard.json'],
 narrative:['projects/cafe-no-teto/storyboard.json'],scenes:['projects/cidade-v8/storyboard.json'],
 diretor:['agentes/rascunho/diretor-antes-depois.mjs'],cais:['benchmarks/cidade/cinema/storyboard.json'],
 'solver-v5':['benchmarks/vila/solver-antes.json']
}
// Teste novo entra sozinho: arquivo de tests/v8 fora das listas roda junto com os de engine.
const listados=new Set([...motor,...cronometrados,...web,...Object.keys(midia)].map(n=>n.split(':')[0]))
motor.push(...fs.readdirSync('tests/v8').filter(f=>f.endsWith('.mjs')&&!listados.has(f.slice(0,-4))).map(f=>f.slice(0,-4)))
const args=process.argv.slice(2),valor=args.indexOf('--paralelo')
const pedido=valor<0?0:Number(args.splice(valor,2)[1])
if(valor>=0&&!(Number.isInteger(pedido)&&pedido>0))throw Error('--paralelo exige um inteiro positivo')
const comMidia=args.includes('--midia'),filtros=args.filter(a=>!a.startsWith('--'))
const conhecidos=[...motor,...cronometrados,...web,...Object.keys(midia)]
for(const f of filtros)if(!conhecidos.some(c=>c===f||c.split(':')[0]===f))throw Error('Teste desconhecido: '+f+'. Use '+conhecidos.join(', '))
const quer=nome=>!filtros.length||filtros.includes(nome)||filtros.includes(nome.split(':')[0])
// Cada processo usa até cerca de 700 MB. O limite evita levar a máquina à paginação.
const paralelo=pedido||Math.max(1,Math.min(4,os.availableParallelism()-2,Math.floor(os.freemem()/7e8)))
const pasta='benchmarks/logs/testes/'
fs.mkdirSync(pasta,{recursive:true})
const resultados=[]

function rodar(nome){
 return new Promise(ok=>{
  const faltam=[...(midia[nome]||[]),...(privados[nome]||[])].filter(p=>!fs.existsSync(p))
  if(faltam.length){resultados.push({nome,estado:'mídia ausente',faltam});console.log('–',nome,'mídia ausente:',faltam.join(', '));return ok()}
  const [arquivo,parte]=nome.split(':'),log=pasta+nome.replace(/\W+/g,'-')+'.log',saida=fs.openSync(log,'w'),inicio=Date.now()
  const p=spawn(process.execPath,['--expose-gc','tests/v8/'+arquivo+'.mjs',...(parte?[parte]:[])],{stdio:['ignore',saida,saida]})
  const fim=(codigo,erro)=>{
   fs.closeSync(saida)
   const segundos=+((Date.now()-inicio)/1000).toFixed(1),estado=codigo===0?'ok':'falha'
   resultados.push({nome,estado,segundos,log,...(erro?{erro}:{})})
   console.log(estado==='ok'?'✓':'✗',nome,segundos+'s')
   if(estado==='falha')console.log((erro||'')+fs.readFileSync(log,'utf8').slice(-1500))
   ok()
  }
  let fechado=false
  p.on('error',e=>{if(!fechado){fechado=true;fim(1,String(e))}})
  p.on('close',c=>{if(!fechado){fechado=true;fim(c)}})
 })
}
const inicio=Date.now(),fila=motor.filter(quer)
console.log(fila.length+cronometrados.filter(quer).length,'testes de engine,',paralelo,'por vez')
await Promise.all(Array.from({length:paralelo},async()=>{while(fila.length)await rodar(fila.shift())}))
for(const nome of cronometrados.filter(quer))await rodar(nome)
for(const nome of web)if(filtros.length?filtros.includes(nome):args.includes('--web'))await rodar(nome)
for(const nome of Object.keys(midia))if(filtros.length?filtros.includes(nome):comMidia)await rodar(nome)

const conta=e=>resultados.filter(r=>r.estado===e).length
const resumo={ok:conta('ok'),falhas:conta('falha'),midiaAusente:conta('mídia ausente'),segundos:Math.round((Date.now()-inicio)/1000),paralelo}
fs.writeFileSync('benchmarks/testes.json',JSON.stringify({resumo,resultados},null,2))
console.log(resumo)
if(resumo.falhas)process.exitCode=1

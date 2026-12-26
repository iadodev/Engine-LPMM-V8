// Fotos de revisão pelo renderizador Rust. O módulo exporta por padrão uma lista de planos:
// {nome,v8,pos,olha,fov,t=[0],seg=2,ambiente,personagens,objetos}
// node tools/v8/fotos.mjs planos.mjs [--saida pasta] [--largura 405] [--colunas 4]
// node tools/v8/fotos.mjs --projeto projects/nome [--cenas 1,4,7] [--em .15,.5,.9]   quadros de um storyboard pronto
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync as run} from 'node:child_process'
const op=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]}
const projeto=op('projeto'),planos=projeto?[]:(await import(pathToFileURL(path.resolve(process.argv[2])))).default
const pasta=op('saida','benchmarks/conclusao/fotos/')+'/',L=+op('largura',405),A=Math.round(L*16/9/2)*2,col=+op('colunas',4)
fs.mkdirSync(pasta,{recursive:true})
// Planos parados com o mesmo cenário dividem uma cena: um quadro por ponto de vista, sem remontar a cidade.
const grupos=new Map()
for(const [i,p] of planos.entries()){
  const parado=!p.pos2&&!p.olha2&&!p.t&&!p.seg
  const chave=parado?JSON.stringify([p.v8,p.ambiente,p.personagens,p.objetos]):'plano'+i
  ;(grupos.get(chave)??grupos.set(chave,[]).get(chave)).push({...p,i})
}
const quadros=[]
let cenas=[...grupos.values()].map((lista,c)=>{
  const p=lista[0],seg=p.seg??(lista.length>1?Math.max(1,(lista.length+1)/24):2)
  const vista=(q,t,b)=>({t:'+'+t,pos:(b&&q.pos2)||q.pos,olha:(b&&q.olha2)||q.olha,fov:q.fov??50})
  if(lista.length>1)for(const [k,q] of lista.entries())quadros.push([q.i,c+':'+k])
  else for(const t of p.t??[0])quadros.push([p.i,c+':'+Math.round(t*24)])
  return {dur:seg,nota:p.nome,diretor:false,v8:{auto:false,set:[],walls:[],...p.v8},sons:[],objetos:p.objetos??[],personagens:p.personagens??[],
    ambiente:{horario:'dia',clima:'limpo',fundo:'campo',...p.ambiente},
    camera:{tipo:'chaves',antiParede:false,easing:'linear',chaves:lista.length>1?lista.map((q,k)=>vista(q,k/24)):[vista(p,0),vista(p,seg,true)]}}
})
let filtro=[],board={versao:8,titulo:'Revisão',audio:false,creditos:false,contexto:false,visual:{cinema:true},formato:{largura:1080,altura:1920,fps:24}}
if(projeto){
  board=JSON.parse(fs.readFileSync(projeto+'/storyboard.json','utf8'))
  if(fs.existsSync(projeto+'/palavras.json'))fs.copyFileSync(projeto+'/palavras.json',pasta+'palavras.json') // sem ele a foto sai sem legenda
  const quais=op('cenas')?.split(',').map(n=>+n-1)??board.cenas.map((_,i)=>i),em=op('em','.15,.5,.9').split(',').map(Number)
  // O filme vai inteiro e só as cenas pedidas são exportadas: a semente do cenário e o passo dos figurantes vêm do tempo da cena.
  cenas=board.cenas;if(quais.some(i=>!cenas[i]))throw Error('Cena inexistente em --cenas')
  filtro=['--cena',quais.join()]
  // O exportador avalia todos os quadros: 6 fps bastam para foto e a revisão sai quatro vezes mais rápida.
  board.formato={...board.formato,fps:6}
  ;[...new Set(quais)].sort((a,b)=>a-b).forEach((q,i)=>em.forEach(f=>quadros.push([i,i+':'+Math.min(Math.floor(cenas[q].dur*6)-1,Math.round(f*cenas[q].dur*6))])))
}
quadros.sort((a,b)=>a[0]-b[0])
fs.writeFileSync(pasta+'storyboard.json',JSON.stringify({...board,cenas},null,1))
run(process.execPath,['tools/exportar-cena.mjs',pasta,'--binario',...filtro,'--saida',pasta+'cena.mmcena'],{stdio:'inherit'})
run('rust/target/release/mundomodelado-render.exe',['desenhar-varios',pasta+'cena.mmcena',L,A,...quadros.map(([,q],i)=>q+':'+pasta+'f'+i+'.bmp')].map(String),{stdio:'inherit'})
run('ffmpeg',['-v','error','-y','-i',pasta+'f%d.bmp','-vf',`tile=${col}x${Math.ceil(quadros.length/col)}`,'-frames:v','1',pasta+'folha.png'])
for(const [i] of quadros.entries())fs.rmSync(pasta+'f'+i+'.bmp')
fs.rmSync(pasta+'cena.mmcena')
console.log(pasta+'folha.png',quadros.length,'quadros')

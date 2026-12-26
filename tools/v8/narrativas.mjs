import fs from 'node:fs'
import path from 'node:path'
import {analyzeTranscript} from '../../engine/v8/narrative.js'
const root='benchmarks/narrativa'
const get=p=>fs.readFileSync(p,'utf8').replaceAll('\r','').trim()
const read=p=>JSON.parse(get(p))
const save=(p,x)=>fs.writeFileSync(p,(typeof x==='string'?x:JSON.stringify(x,null,2))+'\n')
const notes=get(root+'/leitura.txt').split('\n')
const fixes=Object.fromEntries([2,3,5,7,8,9,10,11,13,14,16,19,21,22,23,25].map((k,i)=>[k,get(root+'/revisao.txt').split('\n')[i].split('|').map(v=>v.split('='))]))
const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
const srt=lines=>lines.map(({inicio,fim,texto},i)=>[i+1,stamp(inicio)+' --> '+stamp(fim),texto].join('\n')).join('\n\n')
const sum=(items,k)=>items.reduce((a,b)=>a+b[k],0)
const corpus=[],docs=[]
for(let i=1;i<=25;i++){
  const id=String(i).padStart(2,'0'),dir=root+'/'+id,src='benchmarks/referencias/'+id
  fs.mkdirSync(dir,{recursive:true})
  const f=read(src+'/fonte.json'),duration=+f.format.duration
  const audio=f.streams.some(s=>s.codec_type==='audio')
  const arquivo=f.format.filename.split(/[\\/]/).at(-1),titulo=arquivo.split(/[#\[]/)[0].trim().replaceAll('？','?')
  let lines,changes=[]
  if(audio){
    lines=read(src+'/fala.json').map(({inicio,fim,texto})=>{
      for(const [a,b] of [...fixes[i],['Para bem, você construir','Parabéns, você construiu'],['Para bem,','Parabéns,'],[' gas ',' gás '],[' gas,',' gás,'],[' gas.',' gás.']]){
        if(!texto.includes(a))continue
        changes.push({inicio,antes:a,depois:b})
        texto=texto.replaceAll(a,b)
      }
      return {inicio,fim,texto:texto.trim()}
    })
  }else{
    const times=read(src+'/blocos.json')
    const blocks=get(dir+'/legenda-revista.txt').split('\n').map(v=>{
      const at=v.indexOf(' '),k=Number(v.slice(0,at))
      return {inicio:i===18?k:times[k],texto:v.slice(at+1)}
    })
    lines=blocks.map((x,k)=>({...x,fim:blocks[k+1]?.inicio??duration}))
  }
  const analysis=analyzeTranscript(lines)
  if(analysis.duracao>duration+.1)throw Error('Fala ultrapassa o vídeo '+id)
  const full=lines.map(x=>x.texto).join(' ')
  const norm=full.toLowerCase().replace(/\[|\]/g,'')
  const count=re=>(norm.match(re)||[]).length
  const stats={se:/^se\s/.test(norm),mas:count(/\bmas\b/g),entao:count(/\bentão\b/g),voce:count(/\bvocê(?!\p{L})/gu),explica:count(/é por isso/g),construiu:count(/você construiu/g),incertezas:countIntervals(full)}
  const [gancho,progressao,aplicacao]=notes[i-1].split('|')
  const source=audio?'Voz':'Legenda'
  const report={id,arquivo,titulo,origem:source,duracaoFonte:duration,gancho,progressao,aplicacao,...stats,...analysis,correcoes:changes}
  corpus.push(report)
  const link='../../referencias/'+id+'/'
  const doc=[
    '# '+id+' · '+titulo,
    '**'+source+'** · '+stamp(duration)+' · '+analysis.palavras+' palavras na leitura · [Análise de imagem e áudio]('+link+'estudo.md)',
    audio?'Voz reconhecida localmente com Whisper, com correções editoriais parciais. Há possíveis erros de audição e pontuação. [Reconhecimento original por palavra]('+link+'fala.json) · [Alterações e intervalos](analise.json)':
    'Arquivo recebido sem faixa de áudio. Leitura manual das legendas incorporadas à imagem, com pontuação editorial e tempos aproximados. Palavras rápidas ou encobertas podem ter sido perdidas. [Leitura por blocos](legenda-revista.txt)',
    '## Como o texto prende a atenção',
    '**Abertura**  \n'+gancho,'**Progressão**  \n'+progressao,'**Fecho e recurso transferível**  \n'+aplicacao,
    'A leitura contém '+stats.mas+' ocorrências de “mas”, '+stats.entao+' de “então” e '+stats.voce+' de “você”. A contagem inclui as palavras no meio das frases. O papel automático no JSON considera o início de cada bloco e pode divergir da análise do roteiro.',
    '## Transcrição da fonte disponível',
    '[Baixar SRT](transcricao.srt) · Colchetes indicam palavras inferidas ou passagens incertas. Os tempos apontam para o início de cada trecho.',
    ...lines.map(v=>'**'+stamp(v.inicio).slice(3,11)+'**  '+v.texto)]
  save(dir+'/transcricao.md',doc.join('\n\n'))
  save(dir+'/transcricao.srt',srt(lines))
  save(dir+'/analise.json',report)
  docs.push('# '+id+' · '+titulo+'\n\n'+source+' · [Análise individual]('+id+'/transcricao.md)\n\n'+lines.map(v=>v.texto).join(' '))
}
function countIntervals(s){return (s.match(/\[/g)||[]).length}
const num=k=>corpus.filter(r=>r[k]).length
const total=k=>sum(corpus,k)
const d=total('duracaoFonte')
save(root+'/corpus.json',corpus)
save(root+'/transcricoes.md','# Leituras dos 25 arquivos\n\nReconhecimento da voz com os 16 vídeos lidos por inteiro e os trechos duvidosos ouvidos de novo. Nos outros nove, só há legenda na imagem. Colchetes indicam incerteza. A transcrição preserva as afirmações dos vídeos, sem verificação técnica.\n\n'+docs.join('\n\n'))
save(root+'/README.md',[
  '# O que faz o público querer ver o próximo teste?',
  '[Todos os textos](transcricoes.md) · [Dados e marcações](corpus.json) · [Roteiro original](../../projects/cafe-no-teto/narracao.txt) · [Ganchos aplicados](filme/marcas.json)',
  'Os 25 vídeos somam '+Math.floor(d/60)+' min '+Math.round(d%60)+' s. O texto disponível contém '+total('palavras')+' palavras. A fonte é a voz em '+corpus.filter(r=>r.origem==='Voz').length+' arquivos e a legenda visível nos demais. A leitura da voz foi revista por inteiro em 22/12/2026, com os trechos duvidosos ouvidos de novo. O texto de tela não recupera palavras que não foram exibidas. Colchetes indicam incerteza. Os tempos dos blocos de legenda são aproximados.',
  '## Padrões observados',
  'Em '+num('se')+' aberturas, “se” convida o espectador a imaginar uma ação. “Você” aparece '+total('voce')+' vezes. A pessoa vira responsável pelo teste. Na sacada, a troca de vista por visita revela a consequência antes de qualquer definição.',
  '“Mas” aparece '+total('mas')+' vezes em '+num('mas')+' vídeos. “Então” aparece '+total('entao')+' vezes em '+num('entao')+'. Na estufa, até a proteção contra insetos tem um custo quando as plantas precisam de polinização. Na grua, a dificuldade muda de levantar um saco para alcançar a ponta da lança. Cada resposta permite uma pergunta mais difícil.',
  '“É por isso” ocorre '+total('explica')+' vezes. O mecanismo ganha valor quando explica uma pista cotidiana. Na ponte é o som da junta sob o carro. Na encosta são as escadinhas na beira da estrada. A expressão “você construiu” foi lida em '+num('construiu')+' finais ou trechos. Os números descrevem esta versão dos textos e incluem correções. Os arquivos não trazem métricas de retenção do público.',
  '## Como aplicar em um tema novo',
  '1. Comece com algo que alguém quer fazer. Mostre o problema no primeiro teste.\n2. Escolha um objeto que denuncie o erro. Volte a ele depois de cada solução.\n3. Deixe a primeira tentativa funcionar por um instante. Abra uma dúvida curta antes de revelar o efeito colateral.\n4. Mostre a peça por dentro quando o público já precisa entender a causa.\n5. Repita o teste com a mesma referência visual. Recupere um objeto esquecido para fechar com humor.',
  '## Café no teto',
  'A roda presa à carroceria derrama café. A mola parece resolver a pancada. A pergunta “Problema resolvido?” devolve o olhar à xícara, que ainda quica. O corte mostra o pistão e a passagem estreita do óleo. A mesma lombada testa o conjunto amortecido. A tampa só aparece depois que o problema caro foi resolvido. A hipótese, a dúvida e a resposta comandam curvas diferentes da câmera. A animação e o som usam o tempo da palavra dentro do plano.',
  '## Índice por fonte',
  '| Texto e tempo | Fonte | Abertura e tensão |\n|---|---|---|\n'+corpus.map(r=>'| ['+r.id+' · '+r.titulo+']('+r.id+'/transcricao.md) | '+r.origem+' | '+r.gancho+' |').join('\n'),
  'Para regenerar, execute `node tools/v8/narrativas.mjs` na pasta do kit. Os arquivos leitura.txt e revisao.txt guardam as observações editoriais e as correções por ordem de vídeo. Cada pasta mantém o SRT e o JSON por trecho.'
].join('\n\n'))
const voice=read('projects/cafe-no-teto/sintese.json')
save('projects/cafe-no-teto/narracao.srt',srt(voice.frases))
console.log({videos:corpus.length,tempo:d,palavras:total('palavras'),se:num('se'),mas:total('mas'),entao:total('entao'),voce:total('voce'),correcoes:corpus.reduce((a,b)=>a+b.correcoes.length,0)})

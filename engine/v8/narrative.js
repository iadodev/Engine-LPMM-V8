// Camada editorial pura. Os tempos recebidos vêm da fala alinhada, em segundos.
const clean=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const roles=[
  ['convite',/^(comente|comenta|segue|se voce gostou|e se voce quiser aprender)\b/],
  ['hipotese',/^(se|imagine|e se)\b/],
  ['pergunta',/^(por que|como|sera|problema resolvido|e agora)\b/],
  ['obstaculo',/^(mas|so que|o problema|ate que|porem)\b/],
  ['tentativa',/^(entao|ai voce|pra isso|para isso|e ai|voce coloca)\b/],
  ['explicacao',/^(porque|isso porque|e por isso|esse e|essa e|esses sao|isso transforma)\b/],
  ['resultado',/^(agora|parabens|no fim|finalmente)\b/],
]
export function narrativeRole(text){
  const line=clean(text)
  return roles.find(([,pattern])=>pattern.test(line))?.[0]??(String(text).endsWith('?')?'pergunta':'acao')
}
export function analyzeTranscript(lines){
  if(!Array.isArray(lines)||!lines.length)throw Error('Transcrição vazia')
  const events=[],counts={}
  let last=-1,words=0
  for(const line of lines){
    const {inicio,fim,texto}=line
    if(![inicio,fim].every(Number.isFinite)||inicio<0||inicio<last||fim<=inicio||typeof texto!=='string'||!texto.trim())throw Error('Trecho de fala inválido em '+inicio)
    last=inicio
    const amount=clean(texto).split(' ').length,role=narrativeRole(texto)
    counts[role]=(counts[role]||0)+1
    words+=amount
    events.push({inicio,fim,texto,papel:role,palavras:amount,porSegundo:+(amount/(fim-inicio)).toFixed(2)})
  }
  return {palavras:words,duracao:events.at(-1).fim,contagem:counts,abertura:events[0].texto,eventos:events}
}
export function wordTime(words,phrase,{from=0,to=Infinity,occurrence=1}={}){
  if(!Number.isInteger(occurrence)||occurrence<1||!clean(phrase))throw Error('Âncora de fala inválida')
  const query=clean(phrase).split(' ')
  const tokens=words.filter(w=>w.inicio>=from&&w.inicio<to).flatMap(w=>clean(w.palavra).split(' ').map(text=>({text,time:w.inicio})))
  for(let i=0;i<=tokens.length-query.length;i++){
    if(query.every((q,j)=>q===tokens[i+j].text)&&--occurrence===0)return tokens[i].time
  }
  throw Error('Fala ausente no intervalo '+from+'–'+to+' s: '+phrase)
}
const shotStyles={
  hipotese:[1.095,1,.972],obstaculo:[1.068,.924,.988],pergunta:[1.056,.977,.969],
  tentativa:[1.056,1,.974],explicacao:[1.041,.997,.968],resultado:[.966,1,1.067],
  convite:[1.02,1,1],acao:[1.037,1,.981]
}
function cameraKeys(camera,local,duration,style){
  const {de,para=de,fov=48}=camera
  if(![de,para].every(p=>[p?.pos,p?.olha].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))||!(fov>=8&&fov<160))throw Error('Câmera do gancho inválida')
  const blend=(key,u)=>de[key].map((n,i)=>n+(para[key][i]-n)*u)
  const times=[0,Math.min(.92*duration,Math.max(.08*duration,local)),duration]
  return {tipo:'chaves',antiParede:false,...(camera.seguir8?{seguir8:camera.seguir8}:{}),chaves:times.map((t,i)=>({t:'+'+t,pos:blend('pos',t/duration),olha:blend('olha',t/duration),fov:fov*shotStyles[style][i]}))}
}
// Chamado sobre a cópia da entrada, depois do cálculo dos limites de cena.
export function applyHooks(board,words){
  const log=[]
  for(const [i,scene] of board.cenas.entries()){
    const data=scene.gancho8
    if(!data)continue
    const duration=scene.fim-scene.inicio
    const style=data.papel??narrativeRole(scene.nota)
    if(!Object.hasOwn(shotStyles,style)||!(duration>0)||!data.marcas?.length)throw Error('Gancho inválido na cena '+(i+1))
    const names=new Set()
    for(const [j,mark] of data.marcas.entries()){
      const {id,palavra,ocorrencia=1,ajuste=0,modelo,som,volume=.32,texto}=mark
      if(typeof id!=='string'||!/^[a-z][a-z0-9_]*$/i.test(id)||names.has(id)||Object.hasOwn(Object.prototype,id))throw Error('Identificador inválido ou repetido '+id)
      names.add(id)
      if(!Number.isFinite(ajuste)||(!palavra&&!Number.isFinite(mark.segundos))||(palavra&&mark.segundos!=null))throw Error('Informe uma única âncora válida em '+id)
      const at=(palavra?wordTime(words,palavra,{from:scene.inicio,to:scene.fim,occurrence:ocorrencia})-scene.inicio:mark.segundos)+ajuste
      if(!Number.isFinite(at)||at<0||at>=duration)throw Error('Gancho fora da cena '+(i+1)+' '+id)
      if(modelo){
        const target=scene.v8?.set?.find(x=>x.id===modelo)
        if(!target)throw Error('Modelo do gancho ausente '+modelo)
        target.marcas={...target.marcas,[id]:at}
      }
      if(som){
        if(!(Number.isFinite(volume)&&volume>=0&&volume<=1))throw Error('Volume inválido '+id)
        ;(scene.sons??=[]).push({som,em:'+'+at,volume})
      }
      if(texto)(scene.textos??=[]).push({texto,estilo:'dado',y:.19,de:'+'+at,ate:'+'+Math.min(at+1.48,duration)})
      if(data.camera&&j===0)scene.camera=cameraKeys(data.camera,at,duration,style)
      const event={cena:i+1,papel:style,id,em:scene.inicio+at,local:at}
      if(palavra)event.palavra=palavra
      if(modelo)event.modelo=modelo
      if(som)event.som=som
      log.push(event)
    }
  }
  if(log.length)board.marcasNarrativas=log.sort((a,b)=>a.em-b.em)
  return log
}
// Medidor de roteiro. Os limites são os extremos medidos em 25 vídeos explicativos (benchmarks/narrativa); a mediana vai no texto da falta.
const LIMITE={fala:3.9,virada:9,conserto:24,vazio:24,nome:45,fecho:10}
const QUANDO={
  problema:/\b(mas|so que|porem|o problema)\b/g,conserto:/\b(entao|ai voce|pra isso|para isso|e ai)\b/g,
  nome:/\b(ess[ea]s?|isso|est[ea]s?) (e|sao|se chama|chama)\b/g,ligacao:/\be por isso\b/g,porque:/\b(isso )?porque\b/g,agora:/\bagora\b/g,
  // a inversão do gancho: "você não vai ter X, vai ter Y"
  inversao:/\bnao (vai|tem|e|ta|esta|so)\b/g,
}
const SAUDACAO=/^(oi|ola|fala|e ai|bom dia|boa tarde|boa noite|hoje (eu|vamos|voce)|neste video|nesse video|bem vindo)\b/
export function medirGancho(linhas){
  const {duracao,palavras,abertura}=analyzeTranscript(linhas),fala=[]
  for(const {inicio,fim,texto} of linhas){const w=clean(texto).split(' ').filter(Boolean);w.forEach((p,i)=>fala.push({p,t:inicio+(fim-inicio)*i/w.length}))}
  let texto='';const inicio=new Map();for(const {p,t} of fala){inicio.set(texto.length,t);texto+=p+' '}
  const quando=Object.fromEntries(Object.entries(QUANDO).map(([k,re])=>[k,[...texto.matchAll(re)].map(m=>inicio.get(m.index)).filter(t=>t!=null)]))
  const perguntas=linhas.filter(l=>l.texto.includes('?')).map(l=>l.inicio)
  const viradas=[0,...Object.values(quando).flat(),...perguntas,duracao].sort((a,b)=>a-b),vao=viradas.slice(1).map((t,i)=>[t-viradas[i],viradas[i]]).sort((a,b)=>b[0]-a[0])[0]
  const primeiro=l=>l.length?Math.min(...l):Infinity,curto=duracao<40,r=n=>Math.round(n*10)/10
  const m={duracao:r(duracao),falaPorSegundo:r(palavras/duracao),virada:primeiro([...quando.problema,...quando.inversao,...quando.porque,...quando.conserto,...perguntas]),conserto:primeiro(quando.conserto),
    vazio:r(vao[0]),problemas:quando.problema.length,consertos:quando.conserto.length,nomes:quando.nome.length,ligacoes:quando.ligacao.length,bordao:bordao(fala.map(x=>x.p))}
  const faltas=[],falta=(ruim,t,aviso=false)=>{if(ruim)faltas.push({texto:t,aviso})}
  const abre=clean(abertura),fim=clean(linhas.filter(l=>l.fim>duracao-LIMITE.fecho).map(l=>l.texto).join(' '))
  falta(SAUDACAO.test(abre),'abre com saudação: comece pela ação ("Se você…")')
  falta(m.virada>Math.min(LIMITE.virada,duracao*.4),`a primeira virada demora ${m.virada<Infinity?r(m.virada)+' s':'o filme todo'}: nos bons vídeos o desastre aparece antes de ${LIMITE.virada} s`)
  falta(vao[0]>Math.min(LIMITE.vazio,duracao*.5),`${r(vao[0])} s sem virada a partir de ${r(vao[1])} s: ponha um "mas", um "então" ou uma pergunta (o comum é 13 s)`)
  falta(vao[0]>12&&vao[0]<=Math.min(LIMITE.vazio,duracao*.5),`${r(vao[0])} s sem virada a partir de ${r(vao[1])} s: o ritmo que segura é uma virada a cada 8 a 12 s`,true)
  const comeco=fala.filter(x=>x.t<=Math.min(LIMITE.virada,duracao*.4)).map(x=>x.p).join(' ')
  falta(!/\b(mas|so que|porem|porque|ate que|o problema|nao|nem)\b/.test(comeco),'o começo não tem contraste: oponha o que a pessoa espera ao que acontece ("…mas…", "você não tem X, tem Y")',true)
  const assunto=t=>clean(t).split(' ').filter(p=>p.length>3&&!COLA.has(p)).map(p=>p.slice(0,5)),volta=new Set(assunto(fim))
  falta(!curto&&!/\bparabens\b/.test(fim)&&!assunto(linhas.slice(0,2).map(l=>l.texto).join(' ')).some(p=>volta.has(p)),'o fecho não paga o gancho: volte no fim à coisa das primeiras frases',true)
  falta(m.falaPorSegundo>LIMITE.fala,`${m.falaPorSegundo} palavras por segundo: ninguém acompanha`)
  falta(!curto&&m.conserto>LIMITE.conserto,`a primeira solução demora ${m.conserto<Infinity?r(m.conserto)+' s':'o filme todo'}: o comum é 9 s`)
  falta(!curto&&duracao/Math.max(1,m.nomes)>LIMITE.nome,'poucas peças com nome: mostre a peça funcionando e só depois diga "Esse é o…"',true)
  falta(!curto&&!m.ligacoes,'nenhum "é por isso que…": ligue uma peça a algo que a pessoa já viu na rua ou em casa',true)
  falta(!curto&&!m.bordao,'nenhum bordão: repita as mesmas palavras em cada desastre',true)
  falta(!/\b(coment\w*|segue|escreve|conta)\b/.test(fim)&&!linhas.at(-1).texto.includes('?')&&!perguntas.some(t=>t>duracao-LIMITE.fecho),'o fim não pede nada: feche com uma pergunta fácil ou uma palavra para comentar',true)
  return {medidas:m,faltas}
}
// Sequência de 3 a 6 palavras repetida três vezes ou mais. Conectores ("esse é o", "é por isso que") não contam.
const COLA=new Set('a o as os um uma de do da dos das em no na nos nas e ou que se pra para por com voce seu sua esse essa isso ele ela mas entao ai agora so porque nao ter tem ser esta ta poe coloca faz cada'.split(' '))
function bordao(p){
  let melhor=null
  for(let n=6;n>=3;n--){
    const vezes=new Map()
    for(let i=0;i+n<=p.length;i++){const q=p.slice(i,i+n);if(new Set(q.filter(x=>!COLA.has(x))).size<2)continue;const k=q.join(' ');vezes.set(k,(vezes.get(k)??0)+1)}
    for(const [frase,v] of vezes)if(v>=3&&(!melhor||v*n>melhor.vezes*melhor.frase.split(' ').length))melhor={frase,vezes:v}
  }
  return melhor
}

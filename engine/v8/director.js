// Criação de planos. Os tempos locais são convertidos uma única vez por padroes.js.
import {catalog,parteDe} from './catalog.js'
import {fileURLToPath} from 'node:url'
import {EFEITOS_NOMES} from '../efeitos.js'
import {CLIPS,EXPRESSIONS} from '../../assets/animations/clips.js'
import {camera,gravarProjeto} from '../../tools/v8/projeto.mjs'
import {medirGancho} from './narrative.js'
// Gesto de ferramenta traz a ferramenta: mexer no celular de mão vazia não se entende. overrides.held manda mais.
const CEL='celular',NA_MAO={phone:CEL,text:CEL,selfie:CEL,sit_phone:CEL,andar_celular:CEL,sentado_celular_rindo:CEL,hammer:'hammer',dig:'shovel',write_board:'giz',stir:'colher',paint:'rolo',water:'regador',flip_pan:'frigideira'}
const ELEMENTOS=new Set(['seta','icone','etiqueta','balao','contador','grafico','lista','cota','seta_curva','vinheta','divisoria'])
// Erro que ensina: aponta o nome mais parecido.
const distancia=(a,b)=>{let l=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(n[j-1]+1,l[j]+1,l[j-1]+(a[i-1]!==b[j-1]));l=n}return l[b.length]}
const parecido=(nome,lista)=>lista.toSorted((a,b)=>distancia(String(nome),a)-distancia(String(nome),b))[0]
const ponto=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
// Lista de atos [clipe, instante, expressão] no formato de acoes; o último segura até o corte.
function atos(quem,lista,duracao){
  let antes=-1
  const lidos=lista.map((ato,i)=>{
    const [clip,t=i?undefined:0,expressao]=[].concat(ato)
    if(!Object.hasOwn(CLIPS,clip))throw Error(quem+': animação "'+clip+'" não existe; a mais parecida é "'+parecido(clip,Object.keys(CLIPS))+'"')
    if(!(t>antes&&t>=0&&t<duracao))throw Error(quem+': o ato "'+clip+'" pede o instante em segundos, depois do ato anterior e antes de '+duracao+': ["'+clip+'", 1.5]')
    if(expressao&&!Object.hasOwn(EXPRESSIONS,expressao))throw Error(quem+': expressão "'+expressao+'" não existe; a mais parecida é "'+parecido(expressao,Object.keys(EXPRESSIONS))+'"')
    antes=t;return {clip,t,expressao}
  })
  return lidos.map(({clip,t,expressao},i)=>({clip,de:'+'+t,ate:'+'+(lidos[i+1]?.t??60),...(expressao&&{expressao})}))
}
export function shot(duration,caption='',{assunto,perto}={}){
  if(!(duration>0&&duration<=180))throw Error('Duração inválida')
  const def={dur:duration,nota:caption,diretor:false,v8:{set:[],walls:[]},objetos:[],sons:[],personagens:[]}
  const seen=new Set()
  let quadros
  const gente=()=>[...def.personagens,...def.objetos]
  // Onde o alvo com nome está no instante t, seguindo os movimentos escritos.
  function onde(id,t,alto){
    const item=gente().find(o=>o.id===id),modelo=def.v8.set.find(o=>o.id===id)
    if(!item&&!modelo)throw Error('p.frame: alvo "'+id+'" não existe no plano; há '+[...seen].join(', '))
    let p=item?item.pos:modelo.at
    for(const m of item?.movimentos??[]){
      const de=Number(m.de),ate=Number(m.ate),k=Math.min(1,Math.max(0,(t-de)/(ate-de)))
      if(k>0)p=p.map((v,i)=>v+(m.para[i]-v)*k)
    }
    return [p[0],p[1]+(alto??(def.personagens.includes(item)?.9:.5)),p[2]]
  }
  // O alvo fica a 40% da altura do quadro, porque a legenda ocupa de 62% a 75%.
  function chaves(){
    let atual={giro:0,subida:8,...(def.v8.city&&{fov:60})} // na rua a câmera precisa ficar perto
    const lista=quadros.length>1?quadros:[quadros[0],{}]
    return lista.map((q,i)=>{
      const {t=duration*i/(lista.length-1),...mais}=q
      atual={...atual,...mais}
      const alvo=typeof atual.alvo==='string'?onde(atual.alvo,t,atual.alto):atual.alvo
      if(!ponto(alvo)||!(atual.largura>0))throw Error('p.frame pede alvo ([x,y,z] ou o id de alguém) e largura em metros: p.frame({alvo:"ana",largura:2.4})')
      return {t,...camera({...atual,alvo:[alvo[0],alvo[1]-atual.largura*16/90,alvo[2]]})}
    })
  }
  function define(list,data){
    if(!data.id||seen.has(data.id))throw Error('ID ausente ou repetido '+data.id)
    seen.add(data.id);list.push(structuredClone(data));return api
  }
  function local(t){
    if(!Number.isFinite(t)||t<0||t>=duration)throw Error('Evento fora do plano em '+t)
    return '+'+t
  }
  const api={
    hook(options){
      if(!Array.isArray(options?.marcas)||!options.marcas.length)throw Error('Informe ao menos uma marca narrativa')
      def.gancho8=structuredClone(options)
      return api
    },
    city(settings={}){def.v8.city={seed:8,cinematic:true,extended:true,traffic:true,...settings};return api},
    model(id,model,at,settings={}){
      if(!Object.hasOwn(catalog,model))throw Error('Modelo V8 inexistente '+model+'; o mais parecido é '+parecido(model,Object.keys(catalog))+'. Se é objeto da biblioteca, use .object(id,tipo,lugar)')
      return define(def.v8.set,{...settings,id,model,at})
    },
    clone(source,id,overrides={}){
      const item=def.v8.set.find(o=>o.id===source)
      if(!item)throw Error('Origem da cópia ausente '+source)
      const {model,at,...opts}={...item,...overrides}
      return api.model(id,model,at,opts)
    },
    pickup(actor,object,grip=.82,rise=1.86,options={}){
      if(!(grip>.2&&rise>grip+.05&&rise<=duration))throw Error('Intervalo da coleta inválido')
      def.v8.pickup={...structuredClone(options),actor,object,grip,rise}
      return api
    },
    contact(tipo,ator,options={}){
      const tipos=['sentar','tocar','segurar','pisar','embarcar','subir','dar_mao','entregar'] // os de contact.js
      if(!tipos.includes(tipo))throw Error('Contato V8 inválido '+tipo+'; há '+tipos.join(', '))
      ;(def.v8.contacts??=[]).push(structuredClone({...options,tipo,ator}))
      return api
    },
    object(id,asset,pos,settings={}){return define(def.objetos,{...settings,id,asset,pos})},
    // clip: o nome de uma animação, ou a lista de atos [['walk'],['tropecar',1.5,'scared']]. Com a lista, a pessoa já vem sem corpo físico e de mãos livres (settings mandam).
    actor(id,preset,pos,clip,settings={}){
      const lista=Array.isArray(clip)
      const p={acoes:[{clip}],...(lista&&{corpo8:false}),...settings,id,preset,pos}
      if(lista)p.acoes=atos(id,clip,duration)
      const item=p.acoes.map(a=>NA_MAO[a.clip]).find(Boolean)
      if((item||lista)&&!p.overrides?.held)p.overrides={...p.overrides,held:{L:'none',R:item??'none'}}
      return define(def.personagens,p)
    },
    // Leva quem já está no plano até o ponto "para", entre os instantes de e ate. Gente anda (clip walk).
    move(id,de,ate,para,settings={}){
      const item=gente().find(o=>o.id===id)
      if(!item)throw Error('p.move("'+id+'"): declare antes p.actor ou p.object com esse id')
      if(!(de>=0&&ate>de&&ate<=duration)||!ponto(para))throw Error('p.move("'+id+'", de, ate, [x,y,z]): os instantes vão de 0 a '+duration+' s, com de antes de ate')
      if(item.movimentos?.some(m=>de<Number(m.ate)&&ate>Number(m.de)))throw Error('p.move("'+id+'"): dois movimentos no mesmo instante; comece este quando o outro acaba')
      ;(item.movimentos??=[]).push({de:'+'+de,ate:'+'+ate,para,curva:'linear',...(def.personagens.includes(item)&&{clip:'walk'}),...settings})
      return api
    },
    // Rua da cidade pronta para gente andar: sem trânsito, chão na altura da calçada.
    street({floor=.124,...settings}={}){
      api.city({traffic:false,...settings});Object.assign(def.v8,{auto:false,floor})
      return api
    },
    // Câmera pela largura da ação, já com o espaço da legenda. Um quadro, ou vários [{t,...}]; o que faltar repete o anterior.
    // alvo = [x,y,z] ou o id de alguém: com id, a câmera acompanha os movimentos.
    // Automático, para o plano inteiro: {assunto:'ana' ou ['ana','cone'], giro, subida, fov, aproxima}, sem largura nem alvo.
    frame(...lista){
      if(!lista.length)throw Error('p.frame pede ao menos um enquadramento {alvo,largura}')
      if(lista.some(q=>q.assunto&&q.largura===undefined)){
        const {assunto:quem,giro=0,subida=8,fov=38,aproxima,...sobra}=lista[0],alvos=[].concat(quem)
        if(lista.length>1||!quem||Object.keys(sobra).length)throw Error('p.frame automático é um quadro só, para o plano inteiro: {assunto,giro,subida,fov,aproxima}; para escolher t ou alvo, passe largura')
        quadros=null;def.assunto=alvos;def.camera={tipo:'enquadrar',auto:true,alvos,giro,subida,fov,...(aproxima!==undefined&&{aproxima})}
        return api
      }
      quadros=structuredClone(lista)
      return api
    },
    wall(id,p,size,yaw=0){return define(def.v8.walls,{id,p,size,yaw})},
    sound(som,t,volume=.5,pan=0){def.sons.push({som,em:local(t),volume,pan});return api},
    callout(text,start,end,y=.68,style='titulo'){
      if(typeof text!=='string'||!text.trim()||!Number.isFinite(end)||end<=start||end>duration||
        !Number.isFinite(y)||y<0||y>.9||!['titulo','dado','rodape','destaque','pergunta','erro','acerto','tempo'].includes(style))
        throw Error('Rótulo ou intervalo inválido')
      const label={texto:text,de:local(start),ate:'+'+end,y,estilo:style}
      ;(def.textos??=[]).push(label)
      return api
    },
    // Linguagem dos ganchos: o que os 25 vídeos de treino repetem, em uma chamada cada.
    effect(tipo,start,end=duration,options={}){
      if(!EFEITOS_NOMES.includes(tipo)||!(end>start&&end<=duration))throw Error('Efeito ou intervalo inválido '+tipo)
      ;(def.efeitos??=[]).push({...structuredClone(options),tipo,de:local(start),ate:'+'+end})
      return api
    },
    element(tipo,start,end=duration,options={}){
      if(!ELEMENTOS.has(tipo)||!(end>start&&end<=duration))throw Error('Elemento ou intervalo inválido '+tipo)
      ;(def.elementos??=[]).push({...structuredClone(options),tipo,de:local(start),ate:'+'+end})
      return api
    },
    // Desastre em t: treme, soa, mostra o X e, depois de `pausa` segundos, a fita volta até o fim do plano. O plano seguinte tenta de novo.
    fail(t,{som='impacto',texto,pausa=.7,velocidade=3,volta=true}={}){
      if(!(t+pausa<duration-.4))throw Error('O desastre precisa de '+(pausa+.4).toFixed(1)+' s antes do fim do plano')
      api.sound(som,t,.4).effect('tremor',t,t+.35,{intensidade:.7}).element('icone',t+.05,t+pausa,{icone:'x',pos:[.5,.16],tamanho:.15})
      if(texto)api.callout(texto,t+.05,t+pausa,.24,'erro')
      return volta?api.effect('rebobinar',t+pausa,duration,{velocidade}):api
    },
    // A obra anda depressa, com ▶▶ no alto. O tempo do filme não muda: só a cena e a câmera correm.
    fast(start,end,velocidade=3){
      return api.effect('acelerado',start,end,{velocidade}).element('icone',start,end,{icone:'avancar',pos:[.5,.14],tamanho:.17})
    },
    // Etiqueta com o nome da peça, presa a um ponto do mundo [x,y,z], ao id de um objeto ou pessoa, ou a 'id.parte' de uma peça por dentro ('fechadura.pinos'). dx e dy afastam, em fração do quadro.
    tag(text,at,start,end=duration,{cor='#2f80ed',dx=0,dy=-.09,...mais}={}){
      const [id,nome]=typeof at==='string'?at.split('.'):[]
      if(nome){
        // Objeto da biblioteca (motor_4_tempos, descarga, coracao...): a engine já acha e segue a parte dele.
        if(def.objetos?.some(o=>o.id===id))return api.element('etiqueta',start,end,{texto:text,ancora:id,parte:nome,ponto:cor,linha:true,dx,dy,...mais})
        const m=def.v8.set.find(x=>x.id===id)
        // shortcut: modelo preso a quem anda (attach) pede o ponto vivo na engine; peça que se move dentro do modelo já é seguida (segue8).
        if(!m||m.attach!=null)throw Error('Etiqueta em peça que não está solta neste plano: '+at)
        const [x,y,z]=parteDe(m.model,m,nome),a=(m.angle??0)*Math.PI/180,k=m.scale??1,[X,Y,Z]=m.at
        mais={segue8:at,...mais};at=[X+k*(Math.cos(a)*x+Math.sin(a)*z),Y+k*y,Z+k*(Math.cos(a)*z-Math.sin(a)*x)]
      }
      if(typeof text!=='string'||!text.trim()||!(typeof at==='string'||Array.isArray(at)&&at.length===3&&at.every(Number.isFinite)))throw Error('Etiqueta sem texto ou sem lugar')
      return api.element('etiqueta',start,end,{texto:text,ancora:at,ponto:cor,linha:true,dx,dy,...mais})
    },
    lighting(horario,clima='limpo',fundo='campo'){def.ambiente={horario,clima,fundo};return api},
    orbit(look,radius,dy,start,end,fov=48){
      if(!(radius>0)||![...look,dy,start,end,fov].every(Number.isFinite))throw Error('Órbita inválida')
      const n=Math.max(2,Math.ceil(Math.abs(end-start)/36))
      return api.keys(Array.from({length:n+1},(_,i)=>{
        const a=(start+(end-start)*i/n)*Math.PI/180
        return {t:i*duration/n,pos:[look[0]+Math.sin(a)*radius,look[1]+dy,look[2]+Math.cos(a)*radius],olha:look,fov}
      }))
    },
    trackLinear(from,to){
      for(const f of [from,to]){
        if(![f?.pos,f?.olha].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))
            ||!(f.fov>0&&f.fov<180))throw Error('Enquadramento de acompanhamento inválido')
      }
      quadros=null
      def.camera={tipo:'travelling',easing:'linear',de:structuredClone(from),para:structuredClone(to)}
      return api
    },
    keys(frames){
      if(frames.length<2||frames.some((f,i)=>!(f.t>=0&&f.t<=duration)||i&&frames[i-1].t>=f.t))throw Error('Keyframes fora de ordem')
      quadros=null
      def.camera={tipo:'chaves',chaves:frames.map(f=>({...f,t:'+'+f.t}))}
      return api
    },
    build(){
      if(quadros){const q=quadros;api.keys(chaves());quadros=q} // só agora todo mundo está no plano
      if(assunto)def.assunto=structuredClone(assunto)
      if(def.assunto){
        const falta=[].concat(def.assunto).find(id=>!seen.has(id.split('.')[0])) // 'modelo.parte'
        if(falta)throw Error('assunto "'+falta+'" não está no plano; há '+[...seen].join(', '))
      }
      if(perto)def.perto=true
      return structuredClone(def)
    }
  }
  return api
}
// Legenda temporizada para filme sem voz: a nota de cada plano dividida igualmente pelo tempo dele.
export function captions(board){
  const words=[];let time=0
  for(const {dur,nota} of board.cenas){
    const list=(nota||'').split(/\s+/).filter(Boolean),step=(dur-.32)/list.length
    list.forEach((palavra,i)=>words.push({palavra,inicio:+(time+.12+i*step).toFixed(3),fim:+(time+.12+(i+1)*step).toFixed(3)}))
    time+=dur
  }
  return words
}
// Fecho do filme.mjs: monta, confere, grava storyboard e legendas na pasta do próprio filme e aponta o que o roteiro ainda pode melhorar.
export async function movie(origem,titulo,planos,extra={}){
  if(!String(origem).startsWith('file:')||!Array.isArray(planos))throw Error('Uso: await movie(import.meta.url, título, [planos], extra)')
  const {diagnose}=await import('../../tools/v8/diagnostico.mjs')
  const doc={...storyboard(titulo,...planos),legendas:{palavrasPorBloco:3},...extra} // três palavras cabem em uma linha
  const erros=diagnose(doc);if(erros.length)throw Error(erros.join('\n'))
  const dir=fileURLToPath(new URL('.',origem)).replace(/[\\/]$/,'')
  gravarProjeto(dir,doc)
  let fim=0
  const linhas=doc.cenas.map(c=>({inicio:fim,fim:fim+=c.dur,texto:c.nota})).filter(l=>l.texto)
  const faltas=linhas.length?medirGancho(linhas).faltas:[]
  for(const f of faltas)console.log((f.aviso?'aviso: ':'ROTEIRO: ')+f.texto)
  console.log(dir,doc.cenas.length+' planos',fim.toFixed(1)+' s')
  return {doc,faltas}
}
export function storyboard(title,...scenes){
  return {versao:8,titulo:title,audio:false,contexto:false,visual:{cinema:true},formato:{largura:1080,altura:1920,fps:24},cenas:scenes.map(s=>s.build?s.build():structuredClone(s))}
}

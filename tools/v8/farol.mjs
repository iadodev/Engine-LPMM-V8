import {renderShort} from './curta.mjs'
const dir='projects/entrega-no-farol'
const board={versao:8,titulo:'Entrega no farol',audio:'narracao.wav',contexto:false,formato:{largura:1080,altura:1920,fps:24},
 duracao:35,legendas:{posicaoY:.153,chaves:{pizza:'#ffdd56',farol:'#ffdd56',água:'#ffdd56',asas:'#ffdd56',helicóptero:'#ffdd56',parado:'#ffdd56',vaga:'#ffdd56'}},
 diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:{estilo:'curiosidade',volume:.106},cenas:[]}
const times=[]
const base={id:'farol',model:'lighthouse',at:[0,10,0]}
const sea={id:'mar',model:'ocean',at:[0,10,0]}
function cut(fim,time,papel,nota,items,follow,de,para,marks,loop='vento',fov=48){
  const frame=([x,y,z,u,v,w])=>({pos:[x,y+(follow?0:10),z],olha:[u,v+(follow?0:10),w]})
  const camera={de:frame(de),para:frame(para),fov,...(follow?{seguir8:'voo'}:{})}
  const marcas=marks.map(([id,palavra,som,modelo,volume=.177])=>({id,palavra,som,volume,modelo}))
  const inicio=board.cenas.at(-1)?.fim??0
  const sons=[{som:loop,em:'+0',volume:loop==='rotor'?.29:.135}]
  if(loop==='rotor'&&fim-inicio>2.1)sons.push({som:'rotor',em:'+1.87',volume:.23})
  board.cenas.push({inicio,fim,nota,diretor:false,vida:false,detalhe:0,sons,
    ambiente:{fundo:'campo',horario:fim>30?'tarde':'dia',clima:'limpo',nuvens:false,decoracao:false,sol:false,horizonte:false},
    v8:{auto:false,floor:10,set:[sea,...items]},gancho8:{papel,camera,marcas}})
  times.push(time)
}
const wing=(model,at,airspeed,alpha,throttle,extra={})=>({id:'voo',model,at,flight:{airspeed,clearance:at[1]-11.732,controls:[{time:0,alpha,throttle}]},...extra})
const heli=(at,extra={})=>({id:'voo',model:'helicopter',at,flight:{clearance:at[1]-11.5},...extra})
cut(2.56,1.8,'hipotese','Se a pizza fosse para um farol',[base],false,[16,19,27,0,8,0],[8,13,19,0,9.2,0],[['farol','farol','descoberta']],'agua')
cut(4.49,3.44,'pergunta','Onde estacionar?',[wing('turboprop',[-52,33,0],56,.092,.46,{cargo:true,solid:true})],true,[18,11,36,0,0,0],[-2,6,40,0,0,0],[['estacionar','estacionar','tique']],'motor',52)
cut(8.39,5.6,'tentativa','Na água?',[base,wing('seaplane',[-3.4,11.732,14],2.3,0,.14)],false,[4,4.2,36,-1,2.2,14],[-4.1,7.6,43,0,6,5],[['agua','água','agua'],['subir','subir','whoosh_curto']],'agua')
cut(12.35,10.87,'explicacao','O ar encontra as asas',[wing('seaplane',[-72,34,0],40,.08,.44,{airflow:true,solid:true})],true,[12.2,17.8,21,-.5,0,0],[-1,17,16,-.46,.168,0],[['ar','ar','vento','voo'],['asas','asas','brilho']])
cut(15,14.38,'obstaculo','Sem velocidade',[wing('seaplane',[0,54,0],0,0,0,{solid:true})],true,[14,4.7,25,0,-.51,0],[2,5,23,0,-1.03,0],[['parar','parar','tique'],['pizza','pizza','boing']])
cut(19.14,18.49,'pergunta','Girar as asas',[heli([0,28,0],{solid:true})],true,[1.1,12.5,2.4,0,1.59,0],[4,26.8,7.44,0,1.26,0],[['girar','girar','whoosh_curto']],'rotor')
cut(21.58,20.68,'resultado','O helicóptero',[heli([0,27,0],{solid:true,flight:{clearance:15,controls:[{time:0,collective:1.053,cyclic:.139,yawRate:.184}]}})],true,[2.91,3.24,24.82,-.65,0,0],[11.4,4.82,18.98,-.27,.04,0],[['pas','pás','movimento']],'rotor',52)
cut(23.72,23.13,'acao','Ar para baixo',[heli([0,28,0],{flow:true})],true,[12,8.8,16,-.05,-.5,0],[13.2,6.48,14.67,-.21,-.72,0],[['empurram','empurram','vento','voo']],'rotor')
const delivery=()=>heli([3.29,28.2,-1.426],{hoist:{drop:8.239,start:10,end:11,deck:-8.502,wind:[.035,-.028]}})
cut(27.44,26.16,'explicacao','Equilíbrio',[base,delivery()],false,[15.37,20,23,2.3,16,0],[18.09,23.8,19.5,2.6,15,0],[['peso','peso','tique'],['parado','parado','acerto']],'rotor',51)
cut(30.19,29.62,'acao','A descida',[base,delivery()],false,[11,16.78,8,3.42,16,0],[5.18,13.55,2.04,3.446,10.12,0],[['baixar','baixar','guincho','voo',.31],['cabo','cabo','clique','voo']],'rotor')
cut(32,31.67,'resultado','Ainda quente',[base,{id:'jantar',model:'pizzaDelivery',at:[3.403,19.7,0]}],false,[3.82,11.54,2.017,3.403,9.912,0],[3.287,11.74,1.305,3.403,9.922,0],[['pizza','pizza','plastico','jantar'],['quente','quente','brilho','jantar']],'agua')
cut(35,34.12,'resultado','Cadê a vaga?',[base,heli([3.29,28.2,-1.426],{flight:{clearance:16,controls:[{time:0,yawRate:.767,collective:1.036,cyclic:.089}]}})],false,[9.71,19,24,2.7,16,0],[-6.3,15.6,32,3.6,13,0],[['vaga','vaga','buzina']],'rotor')
await renderShort({dir,board,times,name:'entrega-no-farol',base:'benchmarks/voo'})

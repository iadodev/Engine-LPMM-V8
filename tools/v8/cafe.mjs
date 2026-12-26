import {renderShort} from './curta.mjs'
const dir='projects/cafe-no-teto'
const board={versao:8,titulo:'Café no teto',audio:'narracao.wav',contexto:false,formato:{largura:1080,altura:1920,fps:24},
  duracao:35,legendas:{posicaoY:.145,chaves:{"lombada":"#ffdd55","mola":"#ffdd55","amortecedor":"#ffdd55","óleo":"#ffdd55","café":"#ffdd55","tampa":"#ffdd55"}},diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:{estilo:'curiosidade',volume:.108},cenas:[]}
function key([x,y,z,cx,cy,cz]){return {pos:[x,y+10,z],olha:[cx,cy+10,cz]}}
function cut(fim,modo,nota,papel,de,para,events,fov=46){
  const marcas=events.map(([id,palavra,som,volume=.23])=>({id,palavra,modelo:'cafe',som,volume}))
  board.cenas.push({inicio:board.cenas.at(-1)?.fim??0,fim,nota,vida:false,detalhe:0,diretor:false,
    ambiente:{fundo:'campo',horario:'dia',clima:'limpo',nuvens:false,decoracao:false,sol:false,horizonte:false},
    v8:{auto:false,set:[{id:'cafe',model:'coffeeRig',at:[0,10,0],modo}]},
    gancho8:{papel,camera:{de:key(de),para:key(para),fov},marcas}})
}
cut(3.32,'rigid','Se a roda fosse presa direto','hipotese',[1.67,1.26,4.87,0,1.88,0],[-.51,1.12,4.31,0,1.48,0],[['roda','roda','metal'],['lombada','lombada','impacto',.43]])
cut(5.2,'spill','O café no teto','obstaculo',[.51,3.6,1.68,0,3.016,0],[-.24,3.11,2.19,0,3.327,0],[['cafe','café','whoosh_curto'],['teto','teto','agua',.39]])
cut(8.2,'install','Então entra uma mola','tentativa',[-1.03,1.74,4.23,-.3,1.7,0],[.5,1.76,2.33,0,1.64,0],[['mola','mola','clique',.35]])
cut(11.9,'spring','A mola se comprime','acao',[.75,1.69,3.35,0,1.38,0],[-1.03,2.69,5.03,-.2,2.08,0],[['sobe','sobe','impacto'],['encolhe','encolhe','boing',.13]])
cut(14.6,'bounce','Problema resolvido?','pergunta',[-.76,3.61,1.69,0,3.06,0],[.31,3.29,1.46,.025,2.971,0],[['resolvido','resolvido','tique'],['cafe','café','bolha']])
cut(17.79,'spring','Energia de volta','obstaculo',[-.64,1.43,3.5,0,1.62,0],[.95,2.34,5.61,0,1.92,0],[['sobe','devolve','impacto'],['quicando','quicando','boing',.25]])
cut(19.76,'damper','O amortecedor','tentativa',[.9,1.99,2.94,.33,1.66,0],[-.26,1.73,2.07,0,1.65,0],[['amortecedor','amortecedor','metal',.35]])
cut(23.7,'oil','O caminho do óleo','explicacao',[-.68,2.19,3.58,0,1.82,0],[.38,1.75,2.86,0,1.81,0],[['pistao','pistão','movimento'],['oleo','óleo','bolha'],['passagem','aberturas','tique',.12]])
cut(26.99,'heat','A energia vira calor','explicacao',[.28,1.58,2.41,0,1.79,0],[-.32,1.98,3.62,0,1.8,0],[['energia','energia'],['calor','calor','brilho']])
cut(29.2,'damped','Agora a roda sobe','resultado',[-.68,1.63,4.01,0,1.59,0],[.48,2.23,5.57,0,1.94,0],[['sobe','sobe','impacto'],['acomoda','acomoda','acerto',.135]])
cut(30.9,'calm','O café fica na xícara','resultado',[.23,3.82,1.23,.018,2.9,.05],[-.14,3.36,1.21,.021,2.94,.05],[['cafe','café','brilho',.16]])
cut(35,'lid','Faltou a tampa','resultado',[-.36,3.49,1.66,0,3.03,0],[.51,3.29,1.44,.04,2.958,.03],[['tampa','tampa','whoosh_curto'],['teste','teste','clique',.45]])
const times=[2.88,4.36,7.25,9.04,13.89,16.1,19.48,22.25,26.65,27.75,30.5,34.67]
await renderShort({dir,board,times,name:'cafe-no-teto',base:'benchmarks/narrativa'})

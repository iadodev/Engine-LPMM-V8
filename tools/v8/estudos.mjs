// 25 estudos autorais: a estrutura do gancho de cada referência aplicada a uma situação nova, com uma virada em quatro segundos.
// node tools/v8/estudos.mjs                       grava projects/estudos-v8/{storyboard,palavras,estudos}.json
// node tools/video.mjs projects/estudos-v8 --trabalhadores 1
import fs from 'node:fs'
import {shot,storyboard} from '../../engine/v8/director.js'
import {diagnose} from './diagnostico.mjs'
import {gravarProjeto,camera} from './projeto.mjs'
const dir='projects/estudos-v8',dur=4,cenas=[],fichas=[]
const livre={corpo8:false,desviar:false},maos={overrides:{held:{L:'none',R:'none'}}},alto={...livre,...maos,apoio8:false}
const faz=(clip,expressao='happy')=>[{clip,expressao}]
// Uma ação até a virada e outra depois dela.
const vira=(antes,t,depois,cara='surprised')=>[{clip:antes,de:'+0',ate:'+'+t},{clip:depois,de:'+'+t,ate:'+'+dur,expressao:cara}]
const bloco=(p,id,cor,pos,tamanho,extra={},tipo='caixa')=>p.object(id,'forma',pos,{...livre,...extra,params:{tipo,cor,tamanho,...extra.params}})
function estudo(tema,gancho,nota,{fundo='campo',luz='dia',clima='limpo',floor=0,fluxos,...cam},monta){
  const fim={...cam,largura:cam.largura*.9,...cam.fim}
  const p=shot(dur,nota).lighting(luz,clima,fundo).keys([{t:0,...camera(cam)},...(cam.meio?[{t:cam.meio.t,...camera({...cam,...cam.meio})}]:[]),{t:dur,...camera(fim)}])
  monta(p)
  const d=p.build();Object.assign(d,{detalhe:0,vida:false,...(fluxos&&{fluxos})});Object.assign(d.v8,{auto:false,floor})
  d.ambiente.decoracao=false;d.camera.antiParede=false
  cenas.push(d);fichas.push({id:String(cenas.length).padStart(2,'0'),tema,gancho,nota,inicio:(cenas.length-1)*dur})
}
const arte=(p,model)=>p.model('maquete',model,[0,10,0],{edition:3})

estudo('fechadura','vantagem que serve aos dois lados','Porta só encostada? O ladrão agradece, o cachorro também.',
 {fundo:'sala_de_estar',alvo:[0,1,-.1],largura:2.9,giro:14,fov:50},p=>{
  bloco(p,'pa','#e8d6b3',[-1.55,0,-.6],[2.1,2.5,.16]);bloco(p,'pb','#e8d6b3',[1.55,0,-.6],[2.1,2.5,.16]);bloco(p,'pc','#e8d6b3',[0,2.2,-.6],[1,.3,.16])
  const passa=[{de:'+.6',ate:'+1.45',para:[-.05,0,.6],clip:'walk',desviar:false},{de:'+1.45',ate:'+1.75',para:[-.42,0,.85],clip:'walk',desviar:false}] // sai do vão antes de ir para o lado: a folha aberta termina em z=.3
  p.object('porta','porta',[0,0,-.6],{...livre,etapa:[['+0',.22],['+.4',.22],['+1',1]]})
   .actor('ladrao','homem_barba',[-.05,0,-1.5],'sneak',{...livre,giro:15,overrides:{held:{L:'none',R:'sacola'},top:{color:'#23262d',sleeves:'long'},bottom:{color:'#2f343d',type:'pants'},hat:{type:'gorro',color:'#15171c'},face:{beard:false},acessorios:[]},
     acoes:vira('sneak',1.8,'pular_susto'),movimentos:passa})
   .object('rex','cachorro',[.85,0,.75],{...livre,giro:-135,movimentos:[{de:'+1.6',ate:'+2.3',para:[.6,0,.1]},{de:'+2.3',ate:'+3.3',para:[.15,0,-1.6]}]})
   .sound('porta',.4,.25).sound('surpresa',2,.3).sound('risada',2.8,.14)})

estudo('muro de arrimo','o terreno também quer a vaga','Cortou o barranco e estacionou? O barranco também quer vaga.',
 {clima:'chuva',luz:'nublado',alvo:[.35,1.5,1],largura:4.7,giro:16,subida:13},p=>{
  p.object('barranco','corte_terreno',[0,0,-3.1],livre).object('carro','carro_compacto_vermelho',[0,0,2.4],{...livre,giro:14,fisica:'fixo'})
   .actor('dono','rapaz',[1.75,0,3.1],'facepalm',{...livre,...maos,giro:-30,acoes:vira('hands_hips',1.5,'facepalm')})
  for(const [i,x,z,s] of [[0,-.35,-.7,.5],[1,.35,-.5,.42],[2,-.75,-1,.36],[3,.7,-1.1,.46],[4,.05,-1.5,.55]])
    p.object('pedra'+i,'rocha_redonda_laterita',[x,2.42,z],{...livre,escala:s,fisica:{de:'+'+(.4+.2*i).toFixed(2),vel:[.1-.2*x,2.4,4.4+.4*i],giro:[140,0,20],quique:.05,atrito:1.6,forma:'caixa'}})
  for(const [i,x,v] of [[5,-1,3],[6,1.1,3.3],[7,-.6,5.2],[8,.5,5.4],[9,-1.3,4.4],[10,.9,4.6]])
    p.object('pedra'+i,'rocha_redonda_laterita',[x,2.42,-.9],{...livre,escala:.34,fisica:{de:'+'+(.6+.17*(i-5)).toFixed(2),vel:[0,2,v],giro:[140,0,20],quique:.05,atrito:1.6,forma:'caixa'}})
  for(const [i,x,z,l] of [[0,-1.25,2.2,1.2],[1,1.05,1.05,1.05],[2,-.95,3.6,.75]])
    p.object('monte'+i,'monte',[x,0,z],{...livre,params:{material:'terra'},anim:{escala:[['+0',.01],['+'+(1.2+.3*i),.01],['+'+(2.2+.3*i),l]]}})
  p.sound('trovao',.1,.2).sound('impacto',1.1,.4).sound('metal',1.35,.35).sound('impacto',1.8,.3)})

estudo('metrô','dois ritmos no mesmo quadro','Em cima, meia hora parado. Embaixo, você já chegou.',
 {fundo:'cidade',alvo:[0,2.9,0],largura:6.2,giro:8,subida:5,fim:{largura:5.9}},p=>{
  bloco(p,'asfalto','#3b4048',[0,4.05,0],[26,.3,5.2]);bloco(p,'terra','#8b6243',[0,3.35,0],[26,.7,5.2]);bloco(p,'parede','#31475e',[0,0,-2.5],[26,3.35,.3])
  bloco(p,'faixa','#ffd23f',[0,2.9,-2.32],[26,.22,.06]);bloco(p,'piso','#c9cdd0',[0,-.02,0],[26,.12,5.2]);bloco(p,'meio-fio','#c9cdd0',[0,4.35,2.1],[26,.14,1])
  bloco(p,'plataforma','#aeb4ba',[0,0,1.9],[26,.8,1.4])
  p.object('trem','metro',[-12,.1,-.4],{...livre,giro:90,movimentos:[{de:'+0',ate:'+1.5',para:[.4,.1,-.4],curva:'freia',vira:false}]})
  for(const [i,a] of ['taxi','carro_compacto_vermelho'].entries())
    p.object('c'+i,a,[[-2.1,2.1][i],4.35,-.1],{...livre,giro:90,anim:{oscila:{eixo:'y',amp:.012,freq:3+i*.3}}})
  p.actor('atrasado','executivo',[0,4.49,2.05],'check_watch',{...alto,escala:1.15,acoes:vira('check_watch',1.8,'facepalm','angry')})
   .actor('chegou','executivo',[.1,.8,1.4],'walk',{...alto,escala:1.15,aparece:'+1.6',movimentos:[{de:'+1.6',ate:'+2.3',para:[0,.8,2],clip:'walk',desviar:false}],acoes:[{clip:'cheer',de:'+2.3',ate:'+4',expressao:'happy'}]})
   .callout('DE CARRO',0,4,.09,'destaque').callout('DE METRÔ',1.6,4,.42,'destaque')
   .sound('buzina',.4,.2).sound('whoosh',.6,.25).sound('ding',1.6,.3).sound('buzina',2,.16)})

estudo('estufa','a mesma chuva, dois destinos','O granizo cai para todos. A alface de dentro nem viu.',
 {fundo:'fazenda',luz:'nublado',alvo:[0,.9,.1],largura:3.7,giro:8,subida:15},p=>{
  p.object('fora','horta',[-1.08,0,.2],{...livre,escala:.62,params:{tipo:'alface'},some:'+1.75'}).object('batida','horta',[-1.08,0,.2],{...livre,escala:.62,params:{tipo:'alface',murcha:1,progress:.55},aparece:'+1.7'})
   .object('dentro','horta',[1.08,0,.2],{...livre,escala:.62,params:{tipo:'alface'}})
  for(const [i,x,z] of [[0,.08,-.95],[1,2.08,-.95],[2,.08,.95],[3,2.08,.95]])bloco(p,'pe'+i,'#eef4f5',[x,0,z],[.07,2.1,.07])
  bloco(p,'vidro','#bfe6f2',[1.08,2.1,0],[2.2,.07,2.1],{opacidade:.45,fisica:'fixo'});bloco(p,'fundo','#bfe6f2',[1.08,0,-.95],[2,2.1,.04],{opacidade:.16})
  for(let i=0;i<34;i++){const dentro=i%2,x=(dentro?1.08:-1.08)+((i*37%23)/23-.5)*1.8,z=.1+((i*53%19)/19-.5)*1.4
    p.object('g'+i,'forma',[x,5.2+(i%5)*.7,z],{desviar:false,params:{tipo:'esfera',cor:'#eaf6ff',tamanho:[.13,.13,.13],apoiada:false},fisica:{de:'+'+(.05*i).toFixed(2),vel:[.2,-3,0],quique:.42,forma:'esfera'}})}
  p.actor('dona','agricultora',[1.05,0,-.5],'idle',{...livre,...maos,fisica:false,acoes:vira('look_up',1.6,'wave','happy')}).sound('chuva',0,.3).sound('vidro',.9,.16).sound('vidro',1.5,.13)})

estudo('ar-condicionado','a solução com prazo de validade','Gelo no ventilador refresca, até virar um balde de água morna.',
 {fundo:'sala_de_estar',luz:'tarde',alvo:[-.1,.9,.1],largura:2.55,giro:6,subida:10,fov:50,fluxos:[{material:'ar',origem:[-.95,1.2,-.05],destino:[.55,1.25,.1],taxa:14,tamanho:.05},{material:'calor',origem:[-.38,.9,.1],destino:[-.38,1.5,.1],taxa:4,alcance:.45,de:'+2.3'}]},p=>{
  p.object('vent','ventilador',[-1.05,0,-.1],{...livre,giro:82}).object('banco','banqueta',[-.38,0,.1],{...livre,escala:.7}).object('balde','balde',[-.38,.5,.1],livre)
   .object('poca','poca',[-.2,.012,.75],{...livre,anim:{escala:[['+0',.04],['+1.4',.08],['+3.6',.6]]}})
   .actor('calor','homem_barba',[.82,0,.05],'abanar_calor',{...livre,...maos,giro:-62,acoes:vira('respirar_fundo',1.9,'abanar_calor','sad')})
  for(let i=0;i<8;i++)bloco(p,'gelo'+i,'#d8f3ff',[-.38+.1*Math.cos(i*2.4),.8+.045*(i%3),.1+.1*Math.sin(i*2.4)],[.11,.11,.11],{giro:i*31,opacidade:.85,anim:{escala:[['+0',1],['+1',1],['+3.2',.1]]}})
  bloco(p,'agua','#2f9fe0',[-.38,.79,.1],[.27,.03,.27],{aparece:'+1.8',anim:{escala:[['+1.8',.3],['+3',1]]}},'cilindro')
  p.sound('vento',0,.2).sound('agua',1.8,.18).sound('bolha',2.6,.12)})

estudo('bungee','o corpo volta, a coragem não','A corda segura você. O grito desce sozinho.',
 {fundo:'montanhas',alvo:[-.6,14.6,0],largura:5.6,giro:24,subida:8,fov:48,meio:{t:1.7,alvo:[.3,4,0],largura:5.4},fim:{alvo:[-.1,5.8,0],largura:4.4}},p=>{
  p.model('penhasco','penhasco',[-4.4,0,-.4],{largura:4.4,altura:14,profundidade:5,semente:7})
  bloco(p,'prancha','#c4804e',[-1.2,14,-.4],[3.6,.16,1.5]);bloco(p,'grade','#31424f',[-2.8,14.16,-1.08],[1.6,.9,.06])
  p.actor('amiga','moca',[-1.7,14.16,-.4],'wave',{...alto,giro:60,acoes:vira('cheer',1.4,'espiar_lado','happy')})
   .actor('salto','rapaz',[.15,14.16,-.1],'fall',{...alto,giro:85,acoes:vira('scared',.75,'fall'),
     movimentos:[{de:'+.75',ate:'+1.95',para:[1.3,3.2,.2],curva:'acelera',vira:false,clip:'fall'},{de:'+1.95',ate:'+2.75',para:[1.2,7.6,.2],curva:'freia',vira:false,clip:'fall'},{de:'+2.75',ate:'+3.45',para:[1.2,5.2,.2],vira:false,clip:'fall'},{de:'+3.45',ate:'+4',para:[1.2,6.4,.2],curva:'freia',vira:false,clip:'fall'}]})
   .model('corda','elastico',[0,0,0],{attach:'salto',topo:[.3,14.1,0],preso:[0,.66,-.26]}).callout('AAAH!',1.9,2.4,.2,'destaque').callout('AAAH!',2.4,2.9,.34,'destaque').callout('AAAH!',2.9,3.4,.47,'destaque').callout('AAAH!',3.4,4,.58,'destaque')
   .sound('vento',.7,.3).sound('boing',1.95,.35).sound('surpresa',.75,.2)})

estudo('elevador','o esforço vira um gesto','Vinte andares de escada depois, alguém aponta o botão.',
 {fundo:'recepcao',alvo:[.05,1.25,0],largura:3.3,giro:8,fov:50},p=>{
  bloco(p,'pa','#e6dccb',[-1.95,0,-.62],[2.3,2.8,.16]);bloco(p,'pb','#e6dccb',[1.95,0,-.62],[2.3,2.8,.16]);bloco(p,'pc','#e6dccb',[0,2.5,-.62],[1.6,.3,.16])
  bloco(p,'painel','#2e3a46',[1.1,.75,-.52],[.17,.34,.04]);bloco(p,'botao','#ffb43a',[1.1,.92,-.49],[.075,.03,.075],{params:{emissivo:true,apoiada:false},anim:{giro:[['+0',90]],eixo:'x'}},'cilindro')
  p.object('porta','elevador_porta',[0,0,-.6],{...livre,params:{ciclo:0},etapa:[['+2.4',0],['+3.2',1]]})
   .actor('cansado','executivo',[-.78,0,.75],'maos_joelhos',{...livre,...maos,giro:25,acoes:vira('maos_joelhos',2.7,'facepalm','sad')})
   .actor('esperta','menina',[1.36,0,-.22],'idle',{...livre,...maos,giro:180})
   .contact('tocar','esperta',{ponto:[1.1,.92,-.47],normal:[0,0,-1],mao:'L',de:1.1,ate:2.4}).sound('passo_piso',.1,.2).sound('ding',2.2,.34).sound('porta',2.4,.2)})

estudo('micro-ondas','dois climas no mesmo prato','A lasanha tem dois climas: vulcão na borda, inverno no meio.',
 {floor:false,alvo:[.2,10.45,0],largura:3.7,giro:12,subida:16},p=>{
  for(let i=0;i<6;i++)bloco(p,'gelo'+i,'#d8f3ff',[[-.75,-.55,.1,.2,-.45,-.05][i],10.47,[.45,.75,.7,.3,.15,.85][i]],[.14,.14,.14],{giro:i*37,opacidade:.85})
  for(let i=0;i<9;i++){const x=-.3+((i*37%11)/11-.5)*.9,z=.35+((i*7%9)/9-.5)*.6,de=(i*.37%1.6).toFixed(2)
    bloco(p,'neve'+i,'#ffffff',[x,11.5,z],[.05,.05,.05],{movimentos:[{de:'+'+de,ate:'+'+(+de+2).toFixed(2),para:[x,10.5,z],vira:false}]},'esfera')}
  for(let i=0;i<6;i++)bloco(p,'fogo'+i,i%2?'#ffb02e':'#ff5a1f',[[1.65,1.68,1.6,1.15,1.35,1.55][i],10.45,[.6,.3,0,.75,.8,.75][i]],[.14,.34+.07*(i%3),.14],{params:{emissivo:true},anim:{oscila:{eixo:'y',amp:.05,freq:3+i*.4}}},'capsula')
  arte(p,'microondas').actor('frio','crianca',[-.38,10.47,.35],'tremer_frio',{...alto,escala:.8,giro:10,acoes:faz('tremer_frio','sad')}).actor('quente','cozinheiro',[1.38,10.47,.35],'abanar_calor',{...alto,escala:.66,giro:15,acoes:faz('abanar_calor','surprised')})
   .sound('zumbido',0,.2).sound('ding',3.2,.3)})

estudo('motor','de um tranco a um ciclo','Uma explosão empurra uma vez. O truque é não parar.',
 {floor:false,alvo:[-.4,9.4,0],largura:5.2,giro:20,subida:10,fluxos:[{material:'fagulha',origem:[0,12.4,.3],destino:[.4,13.6,.5],taxa:10,de:'+.3'}]},p=>{
  arte(p,'motor').actor('mec','mecanica',[-1.7,7.34,1.6],'idle',{...alto,escala:1.6,giro:40,acoes:vira('pular_susto',1.3,'cheer','happy')}).sound('explosao',.35,.2).sound('motor',.9,.3)})

estudo('arranha-céu','a conta chega no terceiro andar','Empilhar casa funciona até o terceiro vizinho se mudar.',
 {fundo:'bairro',alvo:[.1,3.2,0],largura:4.6,giro:16,subida:4,fim:{alvo:[.35,1.7,0],largura:4.8}},p=>{
  for(const [i,a] of ['casa_laje_azul','casa_laje_amarela','casa_laje_rosa','casa_laje_verde','casa_laje_laranja'].entries())
    p.object('casa'+i,a,[[0,.16,-.12,.2,.05][i],1.285*i,0],{desviar:false,escala:.26,giro:[0,6,-5,8,-3][i],fisica:i?{de:'+1.1',forma:'caixa',vel:[[0,.15,.9,1.7,2.6][i],0,.12*i],giro:[0,0,-14*i],quique:.05,atrito:.7}:'fixo'})
  p.actor('vizinho','engenheiro',[-.65,0,2],'point',{...livre,fisica:false,giro:200,overrides:{held:{L:'none',R:'mala'}},acoes:[{clip:'point',de:'+0',ate:'+1.3'},{clip:'scared',de:'+1.3',ate:'+2.2',expressao:'surprised'}],movimentos:[{de:'+2.2',ate:'+4',para:[0,0,3.2],clip:'walk',desviar:false}]})
   .sound('vento',.6,.25).sound('impacto',1.9,.5).sound('impacto',2.3,.35)})

estudo('estádio','o herói contra o gramado','Sem drenagem, o craque dribla três e perde para a poça.',
 {fundo:'parque',clima:'chuva',luz:'nublado',alvo:[-.4,.95,0],largura:3.9,giro:8,fim:{alvo:[.65,.8,0],largura:2.9},fluxos:[{material:'agua',origem:[.75,.1,.2],destino:[.9,.8,.6],taxa:26,tamanho:.05,arco:.6,dispersao:.9,de:'+1.7',ate:'+2.1'}]},p=>{
  p.object('poca','poca',[.75,.015,.15],{...livre,escala:1.1}).object('cone','cone',[-1.3,0,-.7],{...livre,escala:.7}).object('cone2','cone',[-.6,0,.65],{...livre,escala:.7}).object('cone3','cone',[0,0,-.5],{...livre,escala:.7})
   .actor('craque','jogador_futebol',[-2,0,0],'run',{...livre,...maos,giro:90,acoes:vira('run',1.7,'escorregar'),movimentos:[{de:'+0',ate:'+1.7',para:[.5,0,.1],clip:'run',desviar:false}]})
   .model('gomos','bolaFutebol',[0,0,0],{attach:'bola'}).object('bola','forma',[-1.6,0,.15],{...livre,params:{tipo:'esfera',cor:'#f7f5ee',tamanho:[.2,.2,.2]},movimentos:[{de:'+0',ate:'+1.7',para:[.9,0,.3]},{de:'+1.7',ate:'+3.4',para:[1.55,0,.95],curva:'freia'}],anim:{gira:-420,eixo:'z'}})
   .actor('juiz','guarda_transito',[1.55,0,-1.1],'point',{...livre,...maos,giro:-25,acoes:vira('stand_up',1.9,'laugh','happy')}).sound('aplausos',.1,.2).sound('agua',1.75,.4).sound('risada',2.4,.2)})

estudo('mirante de vidro','o material tem mais coragem que o visitante','O vidro aguenta dez de você. Quem treme é a perna.',
 {fundo:'montanhas',alvo:[.35,8.5,0],largura:3.6,giro:22,subida:14,fim:{largura:2.75,giro:26,alvo:[.72,8.45,.1]}},p=>{
  p.model('penhasco','penhasco',[-3.6,0,0],{largura:4.4,altura:7.95,profundidade:5,semente:11})
  for(const z of [-1.05]){bloco(p,'viga'+z,'#33414c',[.2,7.7,z],[4.6,.2,.16]);bloco(p,'g'+z,'#c9eef7',[.5,8.01,z*1.1],[3.8,.85,.04],{opacidade:.3});bloco(p,'corr'+z,'#33414c',[.5,8.86,z*1.1],[3.8,.06,.08])}
  bloco(p,'vidro','#a5dff0',[.5,7.92,0],[3.8,.09,2.4],{opacidade:.38})
  bloco(p,'borda','#33414c',[.5,7.9,1.18],[3.8,.13,.07])
  p.actor('medo','turista',[-1.2,8.01,.25],'tiptoe',{...alto,giro:90,acoes:vira('tiptoe',2.1,'tremer_frio'),movimentos:[{de:'+.2',ate:'+2.1',para:[.35,8.01,.25],clip:'tiptoe',desviar:false}],anim:{oscila:{eixo:'x',amp:.014,freq:13,de:'+2.1'}}})
   .actor('foto','avo_boina',[1.35,8.01,-.35],'jumping_jack',{...livre,...maos,giro:-30,apoio8:false,acoes:faz('jumping_jack')}).sound('vento',0,.3).sound('vidro',2.1,.14)})

estudo('avião','a ideia ridícula encontra a certa','Bater os braços não é voar. É acenar para o avião.',
 {fundo:'litoral',alvo:[-.4,7.7,0],largura:3.8,giro:-14,subida:3,fov:44,fim:{alvo:[-.3,7.9,0],largura:3.6}},p=>{
  p.model('penhasco','penhasco',[-1.6,0,0],{largura:3.6,altura:6.5,profundidade:3.6,semente:4})
   .actor('icaro','rapaz',[-.4,6.52,.3],'jumping_jack',{...alto,giro:15,acoes:vira('jumping_jack',2.2,'wave_both','happy')})
   .object('voo','aviao',[-3.6,9.9,-4],{...livre,escala:.22,giro:90,params:{altura:1},movimentos:[{de:'+0',ate:'+4',para:[2.8,10.1,-4],vira:false}]}).sound('vento',0,.2).sound('motor',.7,.32)})

estudo('para-raios','a competição que ninguém quer ganhar','O raio procura o mais alto. Perca essa disputa.',
 {clima:'tempestade',luz:'nublado',alvo:[0,1.55,0],largura:3.5,giro:8,subida:4},p=>{
  p.object('casa','casa_simples',[-1,0,-1.4],{...livre,escala:.5});bloco(p,'haste','#e4e9ee',[-.75,2.2,-1.1],[.09,1.15,.09],{params:{brilho:true}},'cilindro')
  bloco(p,'clarao','#fff27a',[-.75,3.33,-1.1],[.3,.3,.3],{aparece:'+1.3',params:{emissivo:true}},'esfera')
  p.actor('esperto','homem',[.55,0,.9],'wave_both',{...livre,...maos,giro:-8,acoes:vira('wave_both',1.35,'kneel','scared')})
   .model('raio','raioCeu',[-.75,3.38,-1.1],{instantes:[1.3,1.55,1.8,2.9]}).sound('trovao',1.3,.55).sound('trovao',2.95,.35)})

estudo('paraquedas','o ar como parceiro','Cair é fácil. Difícil é convencer o ar a segurar.',
 {fundo:'montanhas',alvo:[0,14.4,0],largura:3,giro:18,subida:2,fov:44,meio:{t:1.7,alvo:[0,11.1,0],largura:4.1},fim:{alvo:[.2,10,0],largura:3.9}},p=>{
  p.actor('salto','piloto',[0,13.6,0],'fall',{...alto,giro:20,acoes:[{clip:'fall',de:'+0',ate:'+1.9',expressao:'scared'},{clip:'thumbs_up',de:'+1.9',ate:'+4',expressao:'relieved'}],movimentos:[{de:'+0',ate:'+1.6',para:[0,9.6,0],curva:'acelera',vira:false,clip:'fall'},{de:'+1.6',ate:'+4',para:[.3,8.4,0],vira:false,clip:'fall'}]})
   .model('velame','velame',[0,0,0],{attach:'salto',abre:1.35}).sound('vento',0,.4).sound('tecido',1.4,.5).sound('whoosh',1.45,.3)})

estudo('telhado','a gota escolhe o alvo','Uma telha torta, e a goteira escolhe logo o sofá.',
 {fundo:'sala_de_estar',clima:'chuva',alvo:[0,1.2,0],largura:2.7,giro:10,subida:2,fov:50,fluxos:[{material:'agua',caminho:[[-.05,2.6,.12],[-.05,1.85,.12]],taxa:11,tamanho:.1,de:'+.3'}]},p=>{
  for(let i=0;i<6;i++)for(let k=0;k<2;k++){const torta=i===2&&k===1;bloco(p,'telha'+i+k,(i+k)%2?'#c8552f':'#d9683d',[-1.32+.5*i,2.66+(torta?.09:0),-.55+.62*k],[.47,.07,.66],{giro:torta?35:0})}
  bloco(p,'ripa','#7a4f33',[-.07,2.58,-.2],[3.1,.07,.09]);bloco(p,'ripa2','#7a4f33',[-.07,2.58,.32],[3.1,.07,.09])
  p.object('sofa','sofa',[0,0,-.35],livre).actor('leitor','avo_boina',[-.05,0,.1],'sit',{...livre,...maos,acoes:vira('sit',1.2,'sit','angry')})
   .contact('sentar','leitor',{assento:'sofa',ponto:[-.05,.44,-.06],sentado:true})
   .object('balde','balde',[-.05,1.57,.1],{...livre,escala:.95,aparece:'+2.3',entrada:'cai_do_ceu'}).sound('agua',.3,.2).sound('bolha',1.2,.24).sound('metal',2.7,.3).sound('risada',3,.14)})

estudo('barragem','força constante, resposta constante','A água empurra dia e noite. O peso nunca tira folga.',
 {floor:false,alvo:[-.9,10.3,1],largura:5.4,giro:-8,subida:8,fluxos:[{material:'agua',caminho:[[2.6,12.1,1.6],[.6,11.7,1.6]],taxa:9,tamanho:.09}]},p=>{
  arte(p,'barragem').actor('ajuda','engenheiro',[-2.75,9.02,1.9],'push',{...alto,escala:1.4,giro:80,acoes:[{clip:'push',de:'+0',ate:'+1.8',expressao:'determined'},{clip:'sit_relaxed',de:'+1.8',ate:'+4',expressao:'sleepy'}]})
   .sound('agua',0,.35).sound('impacto',.9,.12)})

estudo('casa na encosta','a vista não pode virar viagem','Quer vista para o vale? Combine com a gravidade antes.',
 {floor:false,alvo:[.5,11.2,1],largura:4.6,giro:24,subida:9,meio:{t:1.7,alvo:[.4,11,1],largura:4.8},fim:{alvo:[-.8,9.8,1],largura:6.6},fluxos:[{material:'pedra',caminho:[[4.2,11.6,1.9],[0,8.95,1.9],[-3.6,6.7,1.9]],taxa:5,tamanho:.13}]},p=>{
  arte(p,'encosta').actor('vista','turista',[.6,11.31,1.75],'selfie',{...alto,escala:1,giro:15,acoes:vira('selfie',1.8,'scared')})
  bloco(p,'bola','#e8322b',[1.3,11.31,2.05],[.62,.62,.62],{movimentos:[{de:'+1.5',ate:'+2.3',para:[0,9.1,2.3],curva:'acelera',altura:.5},{de:'+2.3',ate:'+3.6',para:[-2.6,7.6,2.3],altura:.5}]},'esfera')
  p.sound('passaros',0,.2).sound('whoosh',1.6,.25).sound('impacto',2.3,.3)})

estudo('fundação','a casa escolhe um lado','Sem fundação, a casa escolhe um lado para dormir.',
 {fundo:'bairro',alvo:[.15,1.35,0],largura:4.5,giro:10,subida:6},p=>{
  bloco(p,'lote','#8a5f3e',[0,0,-1],[7,.04,5.4])
  p.object('casa','casa_terrea_amarela',[0,.04,-1],{...livre,escala:.5,anim:{giro:[['+0',0],['+.8',0],['+2',-12],['+2.4',-10],['+3.4',-17]],eixo:'z',pos:[['+0',[0,.04,-1]],['+.8',[0,.04,-1]],['+3.4',[.15,-.3,-1]]]}})
   .actor('dono','pai',[1.55,0,1.2],'present',{...livre,...maos,giro:-30,acoes:vira('present',1.1,'scared')}).actor('filha','menina',[-1.15,0,1.4],'cocar_cabeca',{...livre,...maos,giro:25})
   .callout('Zzz...',2.4,4,.16,'destaque').sound('impacto',1,.3).sound('guincho',1.1,.2)})

estudo('grua','a mesma carga sem o drama','Duzentos sacos nas costas? A grua nem suou.',
 {fundo:'obra',alvo:[0,1.05,0],largura:3.25,giro:8,subida:5},p=>{
  p.actor('forte','pedreiro',[-.8,0,.8],'maos_joelhos',{...livre,...maos,escala:1.15,giro:20,acoes:vira('maos_joelhos',2,'limpar_testa','sad')}).object('saco','saco_cimento',[-.9,0,1.55],{...livre,giro:20})
  const sobe=(x,y,z)=>({movimentos:[{de:'+.4',ate:'+3.4',para:[x,y+1.35,z],vira:false}]})
  bloco(p,'carga','#a5703f',[.58,.02,-.1],[1.35,.12,1],sobe(.58,.02,-.1))
  for(let i=0;i<12;i++){const x=.58+(i%2?.31:-.35),y=.14+.27*Math.floor(i/4),z=-.1+(i%4>1?.24:-.24);p.object('s'+i,'saco_cimento',[x,y,z],{...livre,escala:.52,...sobe(x,y,z)})}
  p.model('cabo','eslinga',[0,0,0],{attach:'carga',topo:16,altura:.95,largura:.62,profundidade:.46}).sound('motor',.4,.25).sound('guincho',.6,.2)})

estudo('lâmpada','a luz como sintoma','O filamento brilha de tão quente. O dedo confirma.',
 {fundo:'quarto',luz:'tarde',alvo:[.05,1.15,.05],largura:1.8,giro:10,subida:6,fov:46},p=>{
  p.object('mesa','mesa_centro',[.45,0,0],{...livre,escala:1.35})
  bloco(p,'soquete','#2b2f36',[.42,.6,0],[.3,.08,.3],{},'cilindro');p.object('bulbo','lampada',[.42,.68,0],{...livre,params:{tamanho:.62,cor:'#ffc04a'},etapa:[['+0',.03],['+1.2',.3]]})
  p.actor('curiosa','cientista_jovem',[-.32,0,-.2],'idle',{...livre,...maos,giro:82,acoes:vira('examine',2,'levar_choque','scared')})
   .contact('tocar','curiosa',{ponto:[.17,1.1,.03],normal:[1,0,0],mao:'R',de:.8,ate:2}).sound('zumbido',0,.12).sound('fogo',1.9,.2).sound('surpresa',2.05,.3)})

estudo('ponte','o apoio que faltou contar','O tronco aguenta você. Só não combinou com a mudança.',
 {fundo:'floresta',alvo:[0,1.75,0],largura:4.7,giro:6,subida:10,fluxos:[{material:'agua',origem:[-.1,.3,.8],destino:[.5,1.2,1],taxa:30,tamanho:.07,arco:.6,dispersao:.9,de:'+2.2',ate:'+2.7'}]},p=>{
  for(const [i,x] of [-3.5,3.5].entries())p.model('margem'+i,'penhasco',[x,0,0],{largura:3.1,altura:1.52,profundidade:4,semente:5+i})
  bloco(p,'rio','#2e93bd',[0,.02,0],[4.4,.24,6]);const casca={params:{apoiada:false}}
  for(const [i,l] of [-1,1].entries())bloco(p,'tronco'+i,'#8a5a36',[1.05*l,1.42,0],[.42,2.14,.42],{...casca,anim:{eixo:'z',giro:[['+0',90],['+1.9',90],['+2.2',90+24*l],['+4',90+23*l]],pos:[['+0',[1.05*l,1.42,0]],['+1.9',[1.05*l,1.42,0]],['+2.2',[1.04*l,.98,0]],['+4',[1.04*l,.98,0]]]}},'cilindro')
  // a mudança: pilha de caixas nas costas, segue o mesmo caminho do carteiro
  for(const [k,cor,dy,w,h] of [[0,'#b8864f',.55,.55,.45],[1,'#d5a56b',1,.5,.4],[2,'#4f6fb0',1.4,.7,.28]])
    bloco(p,'caixa'+k,cor,[-2.1,1.63+dy,0],[w,h,.5],{movimentos:[{de:'+0',ate:'+1.95',para:[-.45,1.63+dy,0],vira:false},{de:'+1.95',ate:'+2.3',para:[-.75-.3*k,.28+.08*k,.7],altura:.4+.2*k,vira:false}]})
  p.actor('mudanca','carteiro_homem',[-1.75,1.63,0],'carry',{...livre,...maos,apoio8:false,escala:1.1,giro:90,acoes:vira('carry',1.95,'scared'),movimentos:[{de:'+0',ate:'+1.95',para:[-.1,1.63,0],clip:'carry',desviar:false},{de:'+1.95',ate:'+2.25',para:[-.1,-.55,.8],clip:'scared',curva:'acelera',vira:false}]})
   .actor('amigo','moca',[1.65,1.55,.25],'beckon',{...alto,escala:1.1,giro:-60,acoes:vira('beckon',1.9,'palma_pare')}).sound('passo_madeira',.3,.2).sound('passo_madeira',.9,.2).sound('guincho',1.9,.35).sound('agua',2.25,.4)})

estudo('rua','a camada que faltou','Rua de terra, encontro marcado e previsão de chuva.',
 {fundo:'bairro',clima:'chuva',luz:'nublado',alvo:[-.1,.85,.3],largura:4.15,fim:{largura:4.15},giro:-6,subida:14,fluxos:[{material:'terra',origem:[-1,.15,.25],destino:[-1.9,1.5,.9],taxa:42,tamanho:.06,arco:.6,de:'+.3'}]},p=>{
  bloco(p,'rua','#87603f',[0,.04,3.3],[18,.03,11])
  for(const a of [0,60,120])bloco(p,'raio'+a,'#f2f2f2',[-.97,.27,.2],[.4,.055,.03],{params:{apoiada:false},anim:{giro:[['+0',a],['+4',a+2160]],eixo:'z'}})
  p.object('lama','poca',[-1.1,.075,.6],{...livre,escala:1.1}).object('lama2','poca',[.3,.075,1.7],{...livre,escala:.8})
   .object('carro','carro_compacto_azul',[.15,-.07,-.6],{...livre,escala:.85,giro:90,anim:{oscila:{eixo:'y',amp:.035,freq:2.4}}})
   .actor('par','executivo',[-1.7,.03,.55],'push',{...livre,...maos,giro:110,acoes:vira('push',2,'facepalm','sad')})
   .actor('espera','moca',[.6,.03,1.5],'check_watch',{...livre,...maos,giro:-15,acoes:vira('check_watch',2,'check_watch','angry')})
  for(const [i,x,y] of [[0,-1.78,1.5],[1,-1.68,1.25],[2,-1.92,1.15],[3,-1.72,.95]])bloco(p,'barro'+i,'#5d3d24',[x,y,.78],[.15,.13,.1],{aparece:'+'+(1.1+.2*i).toFixed(1)},'esfera')
  p.sound('chuva',0,.3).sound('aceleracao',.3,.3).sound('agua',.9,.25)})

estudo('sacada','o segredo fora do quadro','A sacada parece flutuar. O segredo está dentro da sala.',
 {floor:false,alvo:[0,10.6,.6],largura:4.2,giro:34,subida:20,fim:{alvo:[0,10.2,-.2],largura:3.8,subida:34,giro:42}},p=>{
  arte(p,'sacada').actor('confia','moca',[1.35,10.04,1.7],'jumping_jack',{...alto,escala:.85,giro:30,acoes:vira('jumping_jack',1.8,'point','happy')})
  // o segredo: as barras acendem da ponta da sacada até dentro da sala
  for(const x of [-.3,.55])for(let i=0;i<8;i++)bloco(p,'aco'+x+i,'#ff3b30',[x,10.1,2.1-.5*i],[.11,.09,.47],{aparece:'+'+(1+.22*i).toFixed(2),params:{emissivo:true}})
  p.sound('vento',0,.15).sound('metal',1,.2).sound('ding',2.8,.2)})

estudo('geladeira','o avesso do frio','O calor da comida sai por trás. O gato descobriu primeiro.',
 {fundo:'cozinha',luz:'tarde',alvo:[0,.95,.2],largura:2.5,giro:14,subida:10,fov:50,fluxos:[{material:'calor',origem:[.1,.55,.05],destino:[.5,.7,.65],taxa:5,alcance:.45}]},p=>{
  const gato=(id,pos,extra)=>p.object(id,'gato',pos,{...livre,...extra,escala:1.4,params:{pelagem:'laranja',...extra.params}})
  p.object('gel','geladeira_por_dentro',[0,0,-.35],{...livre,escala:1.15,giro:180})
  gato('gato',[1.05,0,1.2],{giro:-110,some:'+1.6',saida:'corte',movimentos:[{de:'+.2',ate:'+1.6',para:[.5,0,.4]}]});gato('deitado',[.5,0,.4],{giro:-60,aparece:'+1.6',entrada:'corte',params:{comportamento:'descansar'}})
  p.actor('dona','avo_trico',[-.8,0,.45],'pensar_queixo',{...livre,...maos,giro:35,acoes:vira('pensar_queixo',2,'laugh','happy')}).sound('zumbido',0,.2).sound('ding',2,.12)})

const board=Object.assign(storyboard('25 ganchos em 25 cenas',...cenas),{diretor:false,creditos:false,sons:{auto:false},
  musica:{estilo:'curiosidade',volume:.24},desempenho:{perfil:'alto'},legendas:{palavrasPorBloco:3}})
const erros=diagnose(board);if(erros.length)throw Error(erros.join('\n'))
gravarProjeto(dir,board)
fs.writeFileSync(dir+'/estudos.json',JSON.stringify(fichas,null,1))
console.log(cenas.length,'estudos',cenas.length*dur+' s')

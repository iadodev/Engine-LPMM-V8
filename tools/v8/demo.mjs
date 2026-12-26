import fs from 'node:fs'
import {makeScenery,sceneryBox} from '../../assets/index.js'
import {bake} from '../../engine/v8/physics.js'
const dir='projects/cidade-v8'
fs.mkdirSync(dir,{recursive:true})
const cenas=[],palavras=[]
const actor=(id,pos,preset,action,extra={})=>({id,pos,preset,desviar:false,acoes:[{clip:action}],...extra})
const sound=(som,at,volume=.4)=>({som,em:'+'+at,volume})
const city={seed:314,traffic:true}
let time=0
function shot(nota,dur,from,to,aim,end,horario='dia',extra={}){
 const camera={tipo:'travelling',antiParede:false,de:{pos:from,olha:aim},para:{pos:to,olha:end||aim},fov:53}
 const {v8,sons=[],...others}=extra
 cenas.push({nota,dur,diretor:false,vida:false,detalhe:0,ambiente:{fundo:'campo',horario,nuvens:true,decoracao:false,chao:extra.v8?.city===false?'concreto':'grama'},camera,
   v8:{city,auto:false,...v8},sons,...others})
 const words=nota.split(' '),dt=(dur-.32)/words.length
 words.forEach((palavra,i)=>palavras.push({palavra,inicio:+(time+.12+i*dt).toFixed(3),fim:+(time+.12+(i+1)*dt).toFixed(3)}))
 time+=dur
}
shot('Quanto cabe em uma cidade?',3,[35,46,54],[18,34,39],[0,4,0],[0,6,-13],'amanhecer',{sons:[sound('vento',0,.24)]})
shot('Lá no alto, o Cristo.',2.5,[6,25,-22],[-3,24,-26],[0,21,-41],null,'dia',{sons:[sound('whoosh',0,.15)]})
shot('Um voo sobre os bairros.',2.5,[5,28,3],[-11,26,1],[18,23,-22],[-4.5,25,-22],'dia',{sons:[sound('vento',0,.19)]})
shot('Da escada até a laje.',2.5,[-20,10,-9],[-24,9,-15],[-24,4,-29],[-24,6,-32],'tarde',{sons:[sound('passaros',.1,.12)]})
shot('Uma piscina só pra mim?',2,[ -7,10,15],[-12,8,13],[-16,1.8,0],null,'dia',{sons:[sound('agua',.2,.09)]})
for(const [i,title] of ['Shopping na avenida.','Mercado logo ao lado.','E uma farmácia de plantão.'].entries()){
 const x=i*16
 shot(title,2,[x-.58,3.04,10.9],[x+.45,2.7,10.37],[x,i?2.51:3.76,4.52],[x,i?2.51:3.76,4.52],i===2?'tarde':'dia',{
   camera:{tipo:'travelling',antiParede:false,de:{pos:[x-.65,3.03,10.95],olha:[x,i?2.56:3.74,4.52]},para:{pos:[x+.45,2.72,10.81],olha:[x,i?2.56:3.74,4.52]},fov:82},sons:[{...sound('motor',0,.12),pan:i%2?.35:-.35},...[.12,.62,1.12,1.62].map((t,k)=>({...sound('passo_piso',t,.135),pan:-.32+k*.19}))],personagens:[actor('moradora',[x-2,.245,5.21],'mulher','wave',{movimentos:[{para:[x+1,.245,5.21]}],estilo8:{hair:'coque',backpack:true}})]})
}
shot('Hora de testar os freios.',2.5,[3.6,2,15],[2.6,1.72,15.6],[-4,1,8],[.3,.92,8],'dia',{
 v8:{city:false,set:[{model:'coupe',at:[-5,0,8],angle:90,controls:[{time:0,gas:1},{time:1.13,brake:1}]},{model:'shop',at:[0,0,0]}]},
 sons:[sound('aceleracao',0,.32),sound('frenagem',1.13,.31)],
 objetos:[{id:'sinal',asset:'cone',pos:[2.85,0,8.56]}],
 personagens:[actor('guia',[2.75,0,7.26],'construtor','wave')]
})
const size=sceneryBox(makeScenery('caixa_madeira',{})).getSize({subVectors:(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z]})
const scale=.84/size[0],dim=size.map(v=>v*scale)
const trajectory={dynamic:true,size:dim,mass:6,v:[0,0,-6],mu:.21,bounce:.25}
const test=bake([{...trajectory,p:[0,2+dim[1]/2,3.9],id:'carga'},
 {id:'barreira',p:[0,.545,-1.4],size:[2,1.09,.7],fixed:true},
 {id:'solo',p:[0,-.5,0],size:[200,1,200],fixed:true}],2.5)
const hit=test.events.find(e=>[e.a,e.b].includes('barreira'))
if(!hit)throw Error('Impacto ausente no ensaio')
fs.writeFileSync(dir+'/contatos.json',JSON.stringify(test.events,null,2))
shot('A caixa também parou!',2.5,[4.4,2.3,6.5],[3.75,1.52,3.56],[0,1.1,1],[0,.78,-.5],'dia',{
 v8:{city:false,set:[{model:'burst',at:[0,.5,-1.03],atTime:hit.at},{model:'shop',at:[0,0,-7]}]},
 objetos:[{id:'carga',asset:'caixa_madeira',pos:[0,2,3.9],escala:scale,corpo8:trajectory},
 {id:'barreira',asset:'barreira',pos:[0,0,-1.4],corpo8:{fixed:true,size:[2,1.09,.7]}}],
 personagens:[actor('guia',[-1.47,0,-1.27],'construtor','surprised')],
 sons:[sound('impacto',test.events[0].at,.44),sound('colisao',hit.at,.74)]})
shot('Alguém pediu uma entrega?',2.5,[1.9,1.72,4.35],[-.2,1.27,3.26],[0,.94,0],[0,.96,.3],'tarde',{
 v8:{city:false,set:[{model:'shop',at:[0,0,-5.8]}]},
 personagens:[actor('entrega',[-.83,0,.21],'homem','carry',{movimentos:[{para:[.44,0,.21],ate:'+1.25',clip:'carry'}],viraPara:[{em:'+1.26',alvo:[0,3]}],estilo8:{hair:'coque',backpack:true,body:1.09,glasses:true},segura:{objeto:'pacote',mao:'R',desloca:[0,-.05,.16]}})],
 objetos:[{id:'pacote',asset:'caixa_papelao',escala:.48,pos:[0,0,0]}],
 sons:[sound('passo_piso',.21,.24),sound('passo_piso',.79,.24),sound('ding',1.75,.24)]})
shot('Mundo Modelado. Até a próxima!',2.5,[-8,22,27],[12,34,50],[0,5,-9],[0,5,0],'tarde',{sons:[sound('conclusao',1.25,.45)]})
const board={duracao:time,versao:8,titulo:'LPMM V8 • O teste da entrega',audio:false,contexto:false,creditos:false,diretor:false,
 desempenho:{perfil:'alto'},formato:{largura:1080,altura:1920,fps:24},legendas:{palavrasPorBloco:3},
 sons:{auto:false},musica:{estilo:'curiosidade',volume:.32},cenas}
for(const [name,obj] of Object.entries({storyboard:board,palavras}))fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(obj,null,2))
console.log(dir,time,'s',hit)

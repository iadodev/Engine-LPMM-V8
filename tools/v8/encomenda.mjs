// Entrega no alto do morro: demonstração original da cidade V8, um único storyboard com começo, erro, solução e fecho.
// node tools/v8/encomenda.mjs            grava projects/encomenda-v8/{storyboard,palavras}.json
// node tools/video.mjs projects/encomenda-v8 --trabalhadores 1      gera o MP4, a capa, as legendas e a folha
import {shot,storyboard} from '../../engine/v8/director.js'
import {diagnose} from './diagnostico.mjs'
import {gravarProjeto} from './projeto.mjs'
const dir='projects/encomenda-v8',rua=.124,cenas=[]
const nina={overrides:{held:{L:'none',R:'none'}},corpo8:false,desviar:false}
function plano(dur,nota,luz,cidade,chaves,monta=()=>{},clima){
  const p=shot(dur,nota).city({seed:314,interiors:true,...cidade}).lighting(luz,clima)
    .keys(chaves.map(([t,pos,olha,fov=55])=>({t:t*dur,pos,olha,fov})))
  monta(p)
  const d=p.build()
  Object.assign(d,{detalhe:0,vida:false});Object.assign(d.v8,{auto:false,floor:d.v8.floor??rua})
  Object.assign(d.ambiente,{nuvens:luz!=='noite',decoracao:false,horizonte:false})
  d.camera.antiParede=false
  cenas.push(d);return d
}

// 1. A promessa: a casa está lá em cima, e a entrega sobe a pé.
plano(3.6,'Se você mora no alto do morro, toda entrega vira aventura.','amanhecer',{hillClimb:{from:4,steps:10,start:0,duration:3.5,cargo:true}},
  [[0,[-24.9,7,-25.4],[-24,5.4,-22.3],54],[.22,[-24.2,9,-23.6],[-24,5.6,-23],54],[.5,[-24.8,9.6,-19.6],[-24,6.2,-25],52],[1,[-24,11,-12],[-24,9,-34],50]],p=>{
  p.sound('passaros',.2,.13).sound('vento',0,.12);[.25,.6,.95,1.3,1.65,2,2.35,2.7,3.05,3.4].forEach(t=>p.sound('passo_piso',t,.11))
})

// 2 e 3. A caixa sai da fábrica nas mãos de quem entrega.
const patio=[30.6,.244,-27.3],solto={corpo8:false,desviar:false},apoio=.36 // dois caixotes de 0,288 m: a caixa fica na cintura, sem agachar
plano(3.2,'A sua sai da fábrica novinha em folha.','dia',{traffic:false},
  [[0,[33.2,1.6,-23.6],[30.6,.85,-27.2],50],[1,[32.4,1.75,-24.2],[30.6,1.05,-27.3],46]],p=>{
  const z=patio[2]+.42,topo=patio[1]+1.6*apoio
  p.actor('nina','carteiro_mulher',patio,'idle',{...nina,apoio8:false,acoes:[{clip:'idle',expressao:'happy'}]})
   .object('pe1','caixa_madeira',[patio[0],patio[1],z],{escala:apoio,...solto})
   .object('pe2','caixa_madeira',[patio[0],patio[1]+.8*apoio,z],{escala:apoio,...solto})
   .object('caixa','caixa_papelao',[patio[0],topo,z],{escala:.8,...solto})
   .pickup('nina','caixa',.9,1.9).sound('tecido',.2,.1).sound('toque',.9,.16).sound('ding',2,.2).sound('acerto',2.4,.1)
  // brilhos de coisa nova: estrelas de quatro pontas dos lados da caixa (r = direita da tela)
  ;[[-.4,1.16,.19,'+1.9'],[.46,1.02,.15,'+2.15'],[-.36,.82,.11,'+2.4']].forEach(([r,y,t,ap],i)=>[[t*.24,t],[t,t*.24]].forEach(([w,h],j)=>
    p.object('brilho'+i+j,'forma',[patio[0]+.82*r,patio[1]+y-h/2,z-.57*r+.1],{...solto,giro:35,aparece:ap,params:{tipo:'esfera',cor:'#fff3a0',tamanho:[w,h,.03],emissivo:'#ffe45c',brilho:1.6}})))
})
plano(3.8,'Sobe na cabine, bate a porta e pronto.','dia',{traffic:false},
  [[0,[29.2,2.1,-28.2],[31.4,1.5,-25.1],58],[.3,[29.22,2.1,-28.15],[31.1,1.6,-24.6],56],[1,[29.35,2.1,-27.9],[31.1,1.6,-24.6],54]],p=>p
  .model('caminhao','fleet',[27.6,rua,-23.6],{angle:90,asset:'caminhao_bau',solid:true,controls:[{time:0,brake:1}],doorAt:0,closeAt:3.08,doorSide:1})
  .actor('nina','carteiro_mulher',[30.5,rua,-25.4],'idle',{...nina,giro:70,movimentos:[{de:'+.6',ate:'+1',para:[31.54,rua,-25.28],clip:'walk',desviar:false}]}) // espera fora do arco da porta
  .contact('embarcar','nina',{veiculo:'caminhao',de:1,ate:3.41})
  .sound('passo_piso',.7,.16).sound('passo_piso',.95,.16).sound('metal',2.2,.1).sound('porta',3.7,.34).sound('impacto',3.73,.14))

// 4 e 5. O primeiro obstáculo é todo mundo.
// Fila parada de verdade (o trânsito procedural mantém 14 m entre carros e nunca congestiona).
const compr={carro_hatch:4.53,carro_sedan:5.03,suv:5.13,picape:5.71,van_entrega:5.89,caminhao_bau:10.13,onibus:11.1,viatura:5.13,esportivo:4.89}
const anda=[{time:0,brake:1},{time:.5,gas:.22},{time:.95,brake:1},{time:1.9,gas:.22},{time:2.35,brake:1}]
const fila=(p,z,angle,x,assets)=>assets.forEach((asset,i)=>{p.model('fila'+angle+'_'+i,'fleet',[x-compr[asset]/2,rua,z],{angle,asset,controls:anda});x-=compr[asset]+.7})
plano(3.2,'Aí descobre que a cidade inteira saiu na mesma hora.','dia',{traffic:false},
  [[0,[29.5,9.2,8],[8,0,8],42],[1,[21.5,5.2,8],[2,.8,8],50]],p=>{
  fila(p,6.72,-90,13.6,['carro_hatch','caminhao_bau','van_entrega','picape','carro_sedan','suv'])
  fila(p,9.28,90,14.4,['carro_sedan','picape','carro_hatch','onibus','viatura','carro_hatch','suv'])
  p.callout('BIIIIIII!',1.2,3.2,.16,'titulo').sound('motor',0,.2).sound('buzina',.4,.1).sound('buzina',1.2,.16).sound('buzina',1.7,.11).sound('buzina',2.4,.13)
})
// Fase 2.8: quem já vinha libera a faixa nos primeiros instantes e os demais param antes dela.
plano(5.4,'O sinal fecha, e alguém atravessa sem nenhuma pressa.','dia',{trafficPhase:2.8,crossing:{request:0,x:11.337,walk:6,preset:'avo_trico',scale:1.05}},
  [[0,[9.55,4.3,13],[10.8,1.4,6.9],58],[1,[9.9,3.7,13],[11,1.2,7.4],52]],p=>{
  // O foco do poste olha para os carros; este par repete amarelo e vermelho no lado da câmera.
  const foco=(id,y,cor,quando)=>p.object(id,'forma',[10.3,y,5.42],{...quando,corpo8:false,desviar:false,params:{tipo:'esfera',cor,emissivo:cor,brilho:1.6,apoiada:false,tamanho:[.12,.34,.34]}})
  foco('amarelo',2.79,'#ffb82e',{some:'+1.2'});foco('vermelho',3.13,'#ff3624',{aparece:'+1.2'})
  p
  .sound('sinal_pedestre',.2,.2).sound('frenagem',.6,.16).sound('buzina',4.3,.12)
})

// 6 e 7. O erro e a correção no mesmo enquadramento (três quartos pela frente), com a mesma física.
const via=[[0,[16.4,9.2,44],[24.8,.6,29.4],46],[1,[16.4,9.2,44],[24.8,.6,29.6],46]]
const freio=(p,controls,cara)=>p
  .model('frente','fleet',[24,rua,33.6],{asset:'picape',solid:true,controls:[{time:0,brake:1}]})
  .model('atras','fleet',[24,rua,24],{asset:'carro_hatch',solid:true,controls})
  .actor('piloto','homem_barba',[21,rua,24],'idle',{...nina,acoes:cara})
  .contact('embarcar','piloto',{veiculo:'atras',desde:'dentro',de:0,ate:3.39})
const faixa=(p,id,cor,z,comp,opts)=>p.object(id,'forma',[24,rua,z],{...opts,corpo8:false,desviar:false,params:{tipo:'caixa',cor,tamanho:[2.3,.05,comp],emissivo:true}})
// contato calculado: frente do hatch (z+2,26) alcança a traseira da picape (30,75) em 1,41 s
const bate=1.42
const c6=plano(3.4,'Quem vem colado conhece o para-choque da frente.','dia',{traffic:false},[via[0],
  [bate/3.4,[16.4,9.2,44],[24.8,.6,29.5],46],[(bate+.06)/3.4,[16.62,9.0,44],[25.0,.45,29.5],46],[(bate+.13)/3.4,[16.22,9.35,44],[24.66,.72,29.5],46],
  [(bate+.2)/3.4,[16.5,9.12,44],[24.88,.54,29.5],46],[(bate+.3)/3.4,[16.4,9.2,44],[24.8,.6,29.5],46],via[1]],p=>{
  freio(p,[{time:0,gas:1},{time:1.6,brake:1}],[{clip:'idle',de:'+0',ate:'+'+bate,expressao:'happy'},{clip:'idle',de:'+'+bate,ate:'+3.4',expressao:'surprised'}])
  faixa(p,'colado','#ff2a1f',29.9,1.6,{some:'+'+bate})
  p.model('estilhaco','burst',[22.9,1.1,30.7],{atTime:bate,count:36,radius:1.3,color:0xffb020}).callout('COLADO!',bate,3.4,.07,'destaque')
    .sound('aceleracao',.1,.2).sound('colisao',bate,.55)
},'chuva')
c6.camera.easing='linear'
plano(3.4,'Com distância, o freio trabalha e a lataria descansa.','dia',{traffic:false},via,p=>{
  freio(p,[{time:0,gas:1},{time:.8,brake:1}],[{clip:'idle',de:'+0',ate:'+1.3',expressao:'neutral'},{clip:'idle',de:'+1.3',ate:'+3.4',expressao:'happy'}])
  // para-choques: hatch para em z 28,44 e a picape está em 30,75
  faixa(p,'folga','#22e06a',29.6,2.1,{aparece:'+1.2',crescer:[['+1.2',.05],['+1.9',1]]})
  p.callout('DISTÂNCIA',1.3,3.4,.07,'destaque').sound('aceleracao',.1,.2).sound('frenagem',.85,.26).sound('acerto',1.9,.16)
},'chuva')

// 8 a 12. O caminho mostra a cidade.
// O trânsito do túnel não aceita fase, então sai; fica só o caminhão da entrega entrando.
const cam8=[[0,[-48,11.5,12],[-46.8,8.7,-5.8],61],[1,[-48,11.5,8],[-46.8,8.7,-9.8],61]]
const c8=plano(2.8,'No túnel o sinal some, e a desculpa também.','dia',{practicals:'tunel',traffic:false},cam8,p=>{
  p.model('caminhao','fleet',[-45.66,5.415,-3],{angle:180,asset:'caminhao_bau',controls:[{time:0,gas:1}]})
  // barras de sinal presas à frente da câmera (mesmo trajeto linear): apagam uma a uma
  const de=[-47.6,11.75,5.9],para=[-47.6,11.75,1.9]
  ;[.2,.36,.52,.68].forEach((h,i)=>{
    const dx=(i-1.5)*.36,t='+'+(1.7-i*.35).toFixed(2)
    for(const [id,cor,extra,larg] of [['sinal','#35f07a',{some:t},.26],['apagada','#3b4048',{aparece:t},.25]])
      p.object(id+i,'forma',[de[0]+dx,de[1],de[2]],{...extra,corpo8:false,desviar:false,movimentos:[{de:'+0',ate:'+2.8',para:[para[0]+dx,para[1],para[2]]}],params:{tipo:'caixa',cor,tamanho:[larg,h,.08],emissivo:id==='sinal'}})
  })
  p.callout('4G',0,.95,.16,'dado').callout('SEM SINAL',1.75,2.8,.16,'destaque')
    .sound('motor',0,.24).sound('toque',.65,.12).sound('toque',1,.11).sound('toque',1.35,.1).sound('erro',1.75,.2)
})
c8.camera.easing='linear'
plano(3,'Na mansão, até o portão trabalha sozinho.','dia',{practicals:'portao',traffic:false},
  [[0,[-23,5.6,10.6],[-19.3,3.9,5.2],60],[.4,[-23,5.6,10.6],[-19.2,3.9,5.2],60],[1,[-22.5,5.5,10.2],[-18.2,3.9,4.4],60]],p=>p
  .actor('nina','carteiro_mulher',[-19.4,3.5,7.4],'idle',{...nina,apoio8:false,giro:-60,acoes:[{clip:'idle',de:'+0',ate:'+.6'},{clip:'surprised',de:'+.6',ate:'+1.6',expressao:'surprised'},{clip:'apontar_lado',de:'+1.6',ate:'+3',expressao:'excited'}]})
  .sound('porta',.33,.2).sound('motor',.35,.09).sound('surpresa',.7,.12))
plano(2.8,'No mercado, alguém esqueceu o que veio comprar.','dia',{practicals:'mercado',traffic:false},
  [[0,[15.9,1.9,3.3],[16.75,1.2,-.9],66],[1,[16.05,1.8,2.9],[16.8,1.2,-1],63]],p=>p
  .actor('cliente','homem_barba',[17.35,.252,-2.1],'idle',{...nina,giro:-18,movimentos:[{de:'+0',ate:'+.8',para:[16.9,.252,-.3],clip:'walk',desviar:false}],
    acoes:[{clip:'scratch_head',de:'+.8',ate:'+1.8',expressao:'confused'},{clip:'shrug',de:'+1.8',ate:'+2.8',expressao:'embarrassed'}]})
  .actor('caixa','caixa_mulher',[15.75,.252,-3.32],'idle',nina)
  .callout('Era... o quê?',1.1,2.8,.16,'pergunta').sound('sala',0,.12).sound('surpresa',.9,.12).sound('ding',1.1,.14))

// 11: de lado, do mar para a praia; a encomenda vai pendurada e balança como pêndulo sobre água lisa.
const X0=-11.5,X1=1.3,aviaoY=8,vaviao=4,topoCorda=aviaoY-.55,topoCaixa=1.55,N=18
const pendurar=(p,id,asset,y,f,dx,settings)=>{const pos=i=>{const t=3.2*i/8;return [X0+dx+vaviao*t+f*.5*Math.sin(t*3.9),y,80]}
  p.object(id,asset,pos(0),{corpo8:false,desviar:false,apoio8:false,...settings,
    movimentos:Array.from({length:8},(_,i)=>({de:'+'+(.4*i).toFixed(1),ate:'+'+(.4*(i+1)).toFixed(1),para:pos(i+1),vira:false}))})}
plano(3.2,'Pelo mar chegava antes, se a rua fosse de água.','tarde',{traffic:false},
  [0,1].map(t=>{const x=X0+(X1-X0)*t;return [t,[x+1.9-3.6*t,10-2*t,101-1.5*t],[x+1.9-3.6*t,3.86,80],46]}),p=>{
  p.model('correio','seaplane',[X0,aviaoY,80],{speed:vaviao,climb:0,bank:-.04}).sound('motor',0,.2).sound('agua',.4,.12)
  const trecho=(topoCorda-topoCaixa)/N
  for(let i=0;i<N;i++)pendurar(p,'corda'+i,'forma',topoCorda-trecho*(i+1),(i+.5)/N,0,{params:{tipo:'cilindro',cor:'#f2e6c4',tamanho:[.09,trecho*1.08,.09]}})
  pendurar(p,'encomenda','caixa_papelao',topoCaixa-1.23,1,0,{escala:3})
  // a caixa raspa na água duas vezes: respingo, não rastro pontilhado
  for(const [i,t] of [.9,2.1].entries())p.model('respingo'+i,'burst',[X0+vaviao*t+.5*Math.sin(t*3.9),.5,80],{atTime:t,count:110,radius:2.2,color:0xe9fbff}).sound('agua',t,.22)
})

// 12: órbita contínua, começa baixa e perto e sobe; visitantes dão a escala.
const visita={...nina,apoio8:false,giro:180}
const cristo=plano(3.2,'Lá em cima, o Cristo espera de braços abertos.','tarde',{traffic:false},
  Array.from({length:9},(_,i)=>{const t=i/8,a=(-35+83*t)*Math.PI/180,r=19+3*t;return [t,[r*Math.sin(a),23.5+5.5*t,-41+r*Math.cos(a)],[0,20.7,-41],52]}),p=>p
  .actor('turista','turista',[-1.6,15.7,-38.4],'photo',visita)
  .actor('guia','guia_turistico',[1.7,15.7,-38.4],'wave',{...visita,giro:0})
  .model('aviao','turboprop',[-33,27,-62],{angle:90,flight:[{time:0,throttle:.7,alpha:.05}]})
  .callout('De pé desde 1931',1.1,3.2,.12,'destaque').sound('vento',0,.2).sound('sino',1.2,.08))
cristo.ambiente.nuvens=false

// 13 e 14. Sem elevador, em dois endereços.
// Porta do elevador: centro x=13.76, z=-19.22, piso 2.81.
const hall=2.81,porta=[13.76,hall,-19.22],parado={corpo8:false,desviar:false}
plano(3.6,'No prédio, o elevador está em manutenção desde sempre.','dia',{traffic:false,towerClimb:{tower:'16_-16',floor:1,preset:'idosa_caminhada',start:0,duration:9}},
  [[0,[13.95,4.55,-15.7],[13.76,3.45,-19.2],66],[.4,[13.9,4.5,-15.9],[13.75,3.4,-19.2],62],[.66,[14.3,4.8,-12.95],[12.65,3.7,-17],78],[1,[14.3,4.85,-12.95],[12.6,3.8,-17],78]],p=>p
  .object('cavalete','cavalete',[13.76,hall,-18.45],{...parado,escala:.95})
  .object('placa','placa_seguranca',[13.76,hall,-18.8],{...parado,escala:.95})
  .object('cone1','cone',[13.1,hall,-18.35],{...parado})
  .object('cone2','cone',[14.4,hall,-18.35],{...parado})
  .object('mato','arbusto',[14.42,hall,-18.3],{...parado,escala:.3})
  .object('ferramentas','maleta_ferramentas',[13.55,hall,-18.05],{...parado,escala:.9,giro:25})
  .object('fio','forma',[14.15,4.3,-18.9],{...parado,params:{tipo:'caixa',cor:'#d8d8d8',tamanho:[.008,.9,.008]}})
  .object('aranha','aranha',[14.15,4.2,-18.9],{...parado,escala:1})
  .sound('ding',.25,.14)
  .sound('passo_piso',1.6,.13).sound('passo_piso',2.2,.13).sound('passo_piso',2.8,.13).sound('passo_piso',3.4,.13))
// Degrau n: y=3.952+.161n, z=-20.24-.445n. Ela vai do 24 ao 34; a câmera recua 8 degraus à frente, à esquerda dos moradores.
const piso=n=>3.952+.161*n,fundo=n=>-20.24-.445*n
const sobe=[0,.25,.5,.75,1].map(t=>{const n=24+10*Math.min(1,t*4.4/3.5)
  return [t,[-24.45,piso(n+8)+1.7,fundo(n+9)],[-24.3,piso(n)+.85,fundo(n)],52]})
plano(4.4,'No morro, ele nunca chegou a existir.','tarde',{traffic:false,hillClimb:{from:24,steps:10,start:0,duration:3.5,cargo:true,side:-.35}},
  sobe,p=>{p.callout('Ufa...',3.45,4.4,.16,'destaque')
  // Gotas de suor na chegada: o cansaço que a passada não mostra.
  ;[[-.36,1.66],[.36,1.72],[-.44,1.46]].forEach(([dx,dy],i)=>{const x=-24.35+dx,y=piso(34)+dy,z=fundo(34)+.25
    p.object('suor'+i,'forma',[x,y,z],{corpo8:false,desviar:false,aparece:'+'+(3.45+i*.12),movimentos:[{de:'+'+(3.6+i*.12),ate:'+4.4',para:[x+dx*.25,y-.3,z]}],params:{tipo:'capsula',cor:'#5cc8ff',tamanho:[.09,.17,.09],emissivo:true}})})
  ;[.4,.75,1.1,1.45,1.8,2.15,2.5,2.85,3.2,3.5].forEach(t=>p.sound('passo_piso',t,.12));p.sound('surpresa',3.55,.12)})

// 15 a 17. Pagamento da promessa, com a virada.
// Câmera já passada do telhado de cima (z>-41.3), dentro da laje: a cidade é o fundo e a caixa-d'água fica fora do quadro.
const laje=13.14,tampo=laje+.76*.62,mesa=[-28.1,laje,-38.35],naMesa=[-28.1,tampo,-38.37],fica=[-28.75,laje,-38.5],donaPos=[-27.95,laje,-37.75]
const vista=[[0,[-28.85,15.55,-41.3],[-28.35,13.85,-38.4],62],[1,[-28.8,15.45,-41.15],[-28.33,13.85,-38.4],60]]
const naLaje=p=>p.object('mesinha','mesa',mesa,{escala:.62,corpo8:false,desviar:false})
const aberto=(...a)=>{plano(...a).v8.floor=false}
aberto(4.6,'Entregue, com vista para a cidade inteira!','tarde',{},vista,p=>naLaje(p)
  .actor('nina','carteiro_mulher',[-28.85,laje,-37.5],'idle',{...nina,apoio8:false,giro:180,acoes:[{clip:'idle',de:'+0',ate:'+3.6'},{clip:'idle',de:'+3.6',ate:'+4.6',expressao:'proud'}],movimentos:[{de:'+1.5',ate:'+2.3',para:[-28.85,laje,-38.35],clip:'walk',desviar:false},{de:'+2.3',ate:'+2.6',para:fica,clip:'walk',desviar:false}]})
  .actor('dona','avo_trico',donaPos,'wave',{...nina,apoio8:false,giro:185,acoes:[{clip:'wave',de:'+0',ate:'+2.9',expressao:'happy'},{clip:'cheer',de:'+2.9',ate:'+4.6',expressao:'excited'}]})
  .object('caixa','caixa_papelao',[-28.84,laje,-37.92],{escala:.42,corpo8:false,desviar:false})
  .pickup('nina','caixa',.6,1.4,{drop:3.2,to:naMesa}).sound('toque',3.2,.2).sound('vitoria',3.5,.2))
aberto(3.6,'Dentro da caixa? Mais uma escada.','tarde',{},vista,p=>naLaje(p)
  .actor('nina','carteiro_mulher',fica,'idle',{...nina,apoio8:false,giro:115,acoes:[{clip:'idle',de:'+0',ate:'+1',expressao:'curious'},{clip:'pular_susto',de:'+1',ate:'+2.1',expressao:'shocked'},{clip:'facepalm',de:'+2.1',ate:'+3.6',expressao:'bored'}]})
  .actor('dona','avo_trico',donaPos,'apontar_baixo',{...nina,apoio8:false,giro:185,acoes:[{clip:'apontar_baixo',de:'+0',ate:'+1.6',expressao:'mischievous'},{clip:'ta_da',de:'+1.6',ate:'+3.6',expressao:'happy'}]})
  .object('caixa','caixa_papelao',naMesa,{escala:.42,corpo8:false,desviar:false,etapa:[['+0',0],['+.5',0],['+.8',1]],movimentos:[{de:'+.15',ate:'+.35',para:naMesa,altura:.09},{de:'+.45',ate:'+.65',para:naMesa,altura:.14}]})
  .object('escada','escada_dobravel',[naMesa[0],tampo+.12,naMesa[2]],{escala:.8,aparece:'+.7',crescer:[['+.7',.05],['+1.5',1]],corpo8:false,desviar:false,movimentos:[{de:'+.75',ate:'+1.55',para:[-27.74,laje,-38.85],altura:.5,vira:false}]})
  .sound('toque',.15,.14).sound('toque',.45,.18).sound('surpresa',.8,.25).sound('impacto',1.55,.24).sound('risada',2.3,.14))
// Olha a descida, dá meia-volta para a câmera, aponta a escada nova e faz que não com o dedo: não vai descer.
plano(4,'E você, desceria para buscar?','noite',{practicals:'morro'},
  [[0,[-23.2,14.7,-47],[-23.9,11.6,-40],52],[1,[-23.6,15.4,-48],[-24,11.3,-40],58]],p=>p
  .actor('nina','carteiro_mulher',[-24,12.49,-43.8],'idle',{...nina,apoio8:false,giro:0,movimentos:[{de:'+1.1',ate:'+1.7',para:[-24,12.49,-44.35],clip:'walk',desviar:false}],
    acoes:[{clip:'idle',de:'+0',ate:'+1.7'},{clip:'apontar_lado',de:'+1.7',ate:'+2.6',expressao:'doubtful'},{clip:'negar_dedo',de:'+2.6',ate:'+4',expressao:'determined'}]})
  .object('escada','escada_dobravel',[-24.75,12.49,-44.1],{escala:.8,corpo8:false,desviar:false})
  .callout('Você desceria?',1.1,4,.16,'pergunta').sound('vento',0,.12).sound('ding',1.1,.18))

const board=Object.assign(storyboard('Entrega no alto do morro',...cenas),{diretor:false,creditos:false,sons:{auto:false},
  musica:{estilo:'curiosidade',volume:.26},desempenho:{perfil:'alto'},legendas:{palavrasPorBloco:3}})
const erros=diagnose(board);if(erros.length)throw Error(erros.join('\n'))
gravarProjeto(dir,board)
console.log(cenas.length,'planos',cenas.reduce((a,c)=>a+c.dur,0).toFixed(1)+' s')

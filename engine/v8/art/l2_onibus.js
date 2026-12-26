// Ônibus, caminhões, van e fusca que na V8 ainda usavam o modelo V7.2. Chassi, interior, assentos, portas e rodas que giram
// continuam os de lá; aqui entram as peças que fazem reconhecer cada um. Ajudantes como os de rodas.js (lá não são exportados).
import {Group} from 'three'
import {MODELOS_V7,MODELOS_V8,SCENERY} from '../../../assets/scenery/kit.js'
import {finishScenery} from '../../../assets/scenery/finish8.js'
import {fundirEstatico} from '../../lotes.js'
import {studio,pi} from '../mesh.js'
import {tecelao,tinta,brilho,tom} from './garden.js'
import {printMark} from './signage.js'

export const L2_ONIBUS={} // sem peças soltas: os veículos entram direto em MODELOS_V8, como em rodas.js

const preto=tinta(0x121316,.8),borracha=tinta(0x24262a,.85),escuro=tinta(0x2b2e33,.6,.1),cinza=tinta(0x8d949c,.4,.35),
 cromo=tinta(0xd5dbe2,.25,.6),branco=tinta(0xf2f4f6,.4),vermelho=tinta(0xd32f2f,.35),amarelo=tinta(0xfdd835,.4),azul=tinta(0x1565c0,.4),
 laranja=tinta(0xef6c00,.4),papelao=tinta(0xc8a36b,.8),ambar=brilho(0xffa726,.45),luzVerm=brilho(0xff3b2b,.55),luzBranca=brilho(0xfff4d2,.6)

function peca(alvo,nome,fn){
 const tmp=new Group(),s=studio(tmp,false),t=tecelao(s,tmp,nome);fn(t,s,tmp);t.fim()
 fundirEstatico(tmp,{liso:true})
 const malhas=[...tmp.children]
 for(const m of malhas){m.name='onibus_'+nome;alvo.add(m)}
 return malhas
}
const vara=(t,c,a,b,r,n=6)=>t.talo(c,[a,b],r,r,n)
const arcoRoda=(t,c,x,y,z,r0,r1,w,a0=12,a1=168,n=10)=>{
 const P=(r,i)=>{const a=(a0+(a1-a0)*i/n)*pi/180;return [-Math.cos(a)*r,Math.sin(a)*r]}
 t.em(x,y,z,()=>t.placa(c,[...Array.from({length:n+1},(_,i)=>P(r1,i)),...Array.from({length:n+1},(_,i)=>P(r0,n-i))],w),0,pi/2)
}
const limpadores=(t,zp,cint,zt,teto,meia)=>{
 const z=y=>zp-(y-cint)/(teto-cint)*(zp-zt)+.035,y0=cint+.05,y1=cint+(teto-cint)*.45
 for(const x of [-meia,.06]){vara(t,preto,[x,y0,z(y0)],[x+meia*.55,y1,z(y1)],.014,4);vara(t,borracha,[x+meia*.3,y1+.07,z(y1+.07)],[x+meia*.78,y1-.13,z(y1-.13)],.018,4)}
}
// letreiro pintado numa face: q=±1 é o lado (x), 0 é a traseira.
const letras=(s,raiz,txt,cor,q,x,y,z,w,h)=>{const m=new Group();m.position.set(q*x,y,z);m.rotation.y=q?q*pi/2:pi;raiz.add(m);printMark(s,m,txt,cor,0,0,0,w,h)}

// Rodas: pneu com sulco, aro, porcas e cubo; "calota" é o fusca (calota abaulada e faixa branca).
function rodas(g,{porcas=8,calota=false}={}){
 const lista=[],modelos=new Map();g.traverse(o=>{if(o.userData.wheelRadius)lista.push(o)})
 for(const roda of lista){
  const r=roda.userData.wheelRadius,geo=roda.children[0].geometry;geo.boundingBox??geo.computeBoundingBox()
  const meia=geo.boundingBox.max.x,dupla=meia>.22,k=r+'/'+meia.toFixed(3)
  if(!modelos.has(k))modelos.set(k,peca(new Group(),'roda',t=>t.em(0,0,0,()=>{
   const w=dupla?meia*.85:meia*1.8
   for(const c of dupla?[-meia/2,meia/2]:[0])for(let i=0;i<22;i++){const a=i*2*pi/22;for(const q of [-1,1])t.caixa(preto,Math.cos(a+q*.07)*(r-.003),c+q*w*.23,Math.sin(a+q*.07)*(r-.003),.014,w*.42,r*.11,0,0,-a-q*.07,0)}
   const face=meia-.012
   t.anel(tinta(0x3b3e44,.7),r*.8,.012,{n:24,m:4})
   if(calota){t.em(0,face,0,()=>t.anel(branco,r*.7,.028,{n:24,m:4}));t.torno(cromo,[[r*.52,face],[r*.46,face+.05],[r*.3,face+.085],[r*.1,face+.105],[0,face+.108]],{n:18})}
   else{t.em(0,face,0,()=>t.anel(cromo,r*.62,.016,{n:20,m:4}))
    for(let i=0;i<porcas;i++){const a=i*2*pi/porcas;t.disco(cromo,Math.cos(a)*r*.3,face+.005,Math.sin(a)*r*.3,r*.05,.035,6)}
    t.torno(cinza,[[r*.17,face],[r*.15,face+.05],[r*.07,face+.075],[0,face+.08]],{n:10})}
  },0,0,-pi/2)))
  for(const m of modelos.get(k)){const c=m.clone();if(roda.position.x<0)c.rotation.y=pi;roda.add(c)}
 }
}

// ---------- ônibus (largura 2,55; eixos em L/2-2,3 e -L/2+2,75; porta no lado -x) ----------
function onibusBase(g,L,H,cintura){
 rodas(g,{porcas:10})
 peca(g,'onibus',t=>{
  const eixos=[L/2-2.3,-L/2+2.75]
  for(const q of [-1,1]){
   for(const z of eixos)arcoRoda(t,preto,q*1.285,.52,z,.6,.7,.07,4,176)
   for(const z of [-L/2+.5,-.95,L/2-2.95+1.35])t.caixa(ambar,q*1.288,.62,z,.03,.07,.16,.008)
  }
  limpadores(t,L/2,cintura,L/2,2.6,.95)
  // tampa do motor com venezianas e cano de escapamento
  for(let i=0;i<6;i++)t.caixa(cinza,0,.95+i*.078,-L/2-.035,1.4,.022,.018,.004)
  t.em(-.8,.42,-L/2-.06,()=>t.disco(cromo,0,-.1,0,.07,.2,10),pi/2)
 })
}
// o ar-condicionado e as escotilhas já vêm no corpo V7.2 (z=-0,6): aqui só os ventiladores e as grelhas laterais dele
const arTeto=(t,H)=>{
 for(const z of [-1.15,-.05]){t.disco(escuro,0,H+.25,z,.36,.03,18);t.em(0,H+.285,z,()=>t.anel(cinza,.36,.025,{n:18,m:4}));for(const a of [0,pi/3,-pi/3])t.caixa(cinza,0,H+.287,z,.7,.012,.03,.003,0,a,0)}
 for(const q of [-1,1])for(let i=0;i<8;i++)t.caixa(escuro,q*.804,H+.14,-1.45+i*.24,.012,.13,.08,.002)
}
const escotilha=(t,H,z)=>{t.caixa(escuro,0,H+.03,z,.75,.05,.75,.02);t.caixa(branco,0,H+.075,z,.64,.06,.64,.03)}
function urbano(g){
 onibusBase(g,10.6,3.15,1.3)
 peca(g,'urbano',(t,s,raiz)=>{
  arTeto(t,3.15)
  // caixa do número da linha na frente e atrás
  t.caixa(preto,0,3.26,5.16,.9,.24,.2,.03);t.caixa(preto,0,2.83,-5.33,.8,.3,.05,.02)
  letras(s,raiz,'875','#ffcc33',0,0,2.83,-5.365,.66,.24)
  const n=new Group();n.position.set(0,3.26,5.265);raiz.add(n);printMark(s,n,'875','#ffcc33',0,0,0,.6,.2)
 })
}
function escolar(g){
 const L=9.4,H=3.15
 onibusBase(g,L,H,1.3)
 peca(g,'escolar',(t,s,raiz)=>{
  // luzes de embarque (âmbar e vermelha) na testa e na traseira
  for(const [z,d] of [[L/2+.01,1],[-L/2-.01,-1]])for(const q of [-1,1])for(const [x,c] of [[1,ambar],[.68,luzVerm]]){t.em(q*x,3.0,z,()=>{t.disco(preto,0,-.02,0,.14,.07,14);t.disco(c,0,.05,0,.1,.04,14)},d*pi/2)}
  // frisos pretos de proteção e escrita no lado
  for(const q of [-1,1]){for(const y of [.72,1.02])t.caixa(preto,q*1.29,y,(-L/2+.15+L/2-1.45)/2,.035,.07,L-1.6,.008);letras(s,raiz,'ESCOLAR','#1b1b1b',q,1.305,1.3,-.55,2,.3)}
  // braço da placa PARE, do lado do motorista
  for(const y of [1.45,1.7])vara(t,escuro,[1.27,y,1.3],[1.55,y,1.3],.025)
  const oct=r=>Array.from({length:8},(_,i)=>[Math.cos((i+.5)*pi/4)*r,Math.sin((i+.5)*pi/4)*r])
  t.em(1.74,1.57,1.3,()=>{t.placa(branco,oct(.32),.03);t.placa(vermelho,oct(.28),.05)})
  letras(s,raiz,'PARE','#ffffff',0,1.74,1.57,1.27,.44,.17)
  const f=new Group();f.position.set(1.74,1.57,1.33);raiz.add(f);printMark(s,f,'PARE','#ffffff',0,0,0,.44,.17)
  // espelhos redondos no focinho, para ver criança junto ao para-choque
  for(const q of [-1,1]){t.talo(preto,[[q*1.1,1.25,L/2],[q*1.2,1.35,L/2+.35],[q*1.15,1.12,L/2+.48]],.022,.022,6);t.bola(preto,q*1.15,1.06,L/2+.47,.11,.11,.07,{q:2});t.bola(cromo,q*1.15,1.06,L/2+.515,.085,.085,.035,{q:2})}
  // saída de emergência traseira
  for(const x of [-.48,.48])t.caixa(preto,x,2.0,-L/2-.03,.04,1.3,.025,.005);for(const y of [1.36,2.64])t.caixa(preto,0,y,-L/2-.03,1,.04,.025,.005)
  t.caixa(vermelho,.3,1.55,-L/2-.06,.24,.07,.05,.015);letras(s,raiz,'EMERGÊNCIA','#c62828',0,0,1.78,-L/2-.05,.82,.14)
 })
}
function doisAndares(g){
 const L=10.6,H=4.35
 onibusBase(g,L,H,1.0)
 const creme=tinta(0xf4e2b0,.4)
 peca(g,'dois',(t,s,raiz)=>{
  // cintas creme entre os andares e sob o teto, em volta do carro todo
  for(const [y,a] of [[2.58,.14],[4.1,.1]]){for(const q of [-1,1])t.caixa(creme,q*1.29,y,0,.035,a,L-.05,.008);for(const q of [-1,1])t.caixa(creme,0,y,q*(L/2+.015),2.56,a,.035,.008)}
  for(const q of [-1,1]){
   t.caixa(creme,q*1.295,2.77,-.6,.03,.3,4.6,.01);letras(s,raiz,'CITY TOUR','#8e1b1b',q,1.32,2.77,-.6,3,.26)
   // faróis do andar de cima
   t.bola(luzBranca,q*.95,4.12,L/2+.03,.07,.07,.04,{q:1});t.bola(luzVerm,q*.95,4.12,-L/2-.03,.07,.07,.04,{q:1})
  }
  // teto abaulado com escotilhas
  t.caixa(creme,0,H+.05,0,2.3,.14,L-.4,.07);escotilha(t,H+.1,2.2);escotilha(t,H+.1,-2.4)
  // grade de friso vertical e emblema redondo
  for(let i=-5;i<=5;i++)t.caixa(cromo,i*.11,.78,L/2+.045,.03,.28,.02,.005)
  t.em(0,1.1,L/2+.03,()=>{t.disco(cromo,0,-.015,0,.13,.035,18);t.disco(azul,0,.02,0,.095,.012,18)},pi/2)
  letras(s,raiz,'15','#ffcc33',0,0,2.77,-L/2-.045,.6,.24)
 })
}

// ---------- caminhões (largura 2,45; cabine de 2,35 m na ponta da frente) ----------
function caminhao(g,L,eT,[g0,g1]){
 rodas(g,{porcas:10})
 const zf=L/2,eixo=zf-1.42
 peca(g,'cabine',t=>{
  t.caixa(preto,0,1.33,zf+.008,1.5,.46,.04,.02);for(const y of [1.17,1.28,1.39,1.5])t.caixa(cromo,0,y,zf+.034,1.38,.035,.022,.006)
  t.caixa(cromo,0,1.335,zf+.052,.2,.2,.022,.03)
  for(const s of [-1,1]){t.caixa(escuro,s*.86,.66,zf+.075,.34,.13,.05,.02);t.caixa(luzBranca,s*.86,.66,zf+.104,.24,.08,.014,.004);t.caixa(ambar,s*1.11,.98,zf+.014,.09,.15,.04,.008)}
  limpadores(t,zf-.12,1.88,zf-.32,3.05,.82)
  for(const s of [-1,1]){
   arcoRoda(t,preto,s*1.17,.52,eixo,.57,.66,.16)
   for(const z of eT)arcoRoda(t,preto,s*1.06,.52,z,.57,.63,.34,25,155)
   const fim=Math.min(...eT)
   t.caixa(borracha,s*1.02,.62,fim-.68,.42,.62,.03,.006);t.caixa(cromo,s*1.02,.42,fim-.7,.4,.05,.014,.003)
   for(const y of [.52,.76])t.caixa(cinza,s*1.19,y,(g0+g1)/2,.04,.08,g1-g0,.01)
   for(const z of [g0+.12,g1-.12]){t.caixa(escuro,s*1.14,.72,z,.05,.34,.06,.008);t.caixa(escuro,s*.84,.86,z,.62,.05,.06,.008)}
  }
 })
}
function tanque(g){
 caminhao(g,10,[-2.7,-1.45],[-.55,1.2])
 const zc=-1.225,comp=6.65
 peca(g,'tanque',(t,s,raiz)=>{
  // cintas de solda, passarela com guarda-corpo e tampas das bocas
  for(const d of [-.5,-.17,.17,.5])t.em(0,2.15,zc+d*comp,()=>t.anel(cromo,1.125,.03,{n:32,m:4}),pi/2)
  for(const q of [-1,1]){vara(t,cromo,[q*.38,3.62,zc-2.8],[q*.38,3.62,zc+2.8],.025);for(let i=0;i<5;i++)vara(t,cromo,[q*.38,3.2,zc-2.8+i*1.4],[q*.38,3.62,zc-2.8+i*1.4],.02)}
  for(const z of [-1.5,0,1.5]){t.disco(cromo,0,3.39,zc+z,.22,.05,16);t.em(0,3.49,zc+z,()=>t.anel(vermelho,.11,.018,{n:14,m:4}))}
  // escada traseira
  for(const q of [-1,1]){t.talo(cromo,[[q*.24,.75,-4.93],[q*.24,3.45,-4.93],[q*.24,3.55,-4.6]],.028,.028,6);vara(t,cromo,[q*.24,3.3,-4.93],[q*.24,3.3,-4.7],.02)}
  for(let y=1;y<3.4;y+=.3)vara(t,cromo,[-.24,y,-4.93],[.24,y,-4.93],.02)
  for(const q of [-1,1]){
   // calha do mangote, válvulas de descarga e placas de carga perigosa
   vara(t,preto,[q*1.02,1.12,-.9],[q*1.02,1.12,1.9],.11,10);for(const z of [-.9,1.9])t.em(q*1.02,1.12,z,()=>t.disco(cromo,0,-.06,0,.13,.12,12),pi/2)
   for(const z of [-3.7,-3.25]){vara(t,cinza,[q*.55,1.15,z],[q*1.14,1.02,z],.075,8);t.em(q*1.16,1.02,z,()=>t.anel(vermelho,.11,.016,{n:12,m:4}),0,0,pi/2)}
   t.caixa(branco,q*1.13,1.72,-.2,.03,.36,2.2,.01);letras(s,raiz,'INFLAMÁVEL','#c62828',q,1.152,1.72,-.2,2,.28)
   t.caixa(laranja,q*1.17,2.2,-3.6,.03,.42,.56,.008);letras(s,raiz,'1203','#111111',q,1.192,2.2,-3.6,.46,.2)
   t.em(q*1.17,2.2,-2.75,()=>{t.caixa(branco,0,0,0,.025,.44,.44,.004,pi/4);t.caixa(vermelho,q*.012,0,0,.015,.37,.37,.004,pi/4);t.bola(amarelo,q*.028,-.02,0,.012,.11,.065,{q:1})})
  }
  t.caixa(laranja,-.65,.72,-5,.55,.3,.03,.008);letras(s,raiz,'1203','#111111',0,-.65,.72,-5.022,.46,.2)
 })
}
function cegonha(g){
 caminhao(g,13.5,[-4,-5.2],[-2.6,3.6])
 const z0=4.3,z1=-6.6
 peca(g,'cegonha',t=>{
  for(const q of [-1,1]){
   // bordas, mãos-francesas em X e pistões das pistas
   for(const y of [3.2])vara(t,amarelo,[q*1.2,y,z1],[q*1.2,y,6.6],.035)
   vara(t,amarelo,[q*1.2,1.2,z1],[q*1.2,1.2,z0],.035)
   for(let z=z1+.2,i=0;z+2.4<z0+2.3;z+=2.4,i++){vara(t,escuro,[q*1.18,i%2?1.2:2.98,z],[q*1.18,i%2?2.1:2.1,z+1.2],.045);vara(t,cromo,[q*1.18,2.1,z+1.2],[q*1.18,i%2?2.98:1.2,z+2.4],.028)}
   // rampas de subida abaixadas atrás
   const rampa=(x)=>{t.talo(cinza,[[x,1.12,z1],[x,.45,z1-.85]],.05,.05,4)}
   rampa(q*1.05);rampa(q*.55);for(let i=1;i<8;i++){const u=i/8;vara(t,cinza,[q*.55,1.12-.67*u,z1-.85*u],[q*1.05,1.12-.67*u,z1-.85*u],.022,4)}
   for(const z of [-6.2,-3,.2,3.4])t.caixa(ambar,q*1.235,1.1,z,.035,.06,.12,.008)
   // calotas e cintas amarelas nas rodas dos carros levados
   for(const [y,z] of [[1.17,z0-2.4],[1.17,z0-6.5],[3.11,z0-1.2],[3.11,z0-5.6]])for(const e of [1.26,-1.28]){
    const zr=z+e*.8,x=q*.78
    t.em(x+q*.008,y+.32,zr,()=>{t.disco(cromo,0,0,0,.17,.02,14);t.disco(escuro,0,.02,0,.05,.02,8)},0,0,-q*pi/2)
    t.talo(amarelo,[[q*.8,y,zr-.46],[q*.8,y+.66,zr-.1],[q*.8,y+.66,zr+.1],[q*.8,y,zr+.46]],.022,.022,4)
    for(const d of [-.4,.4])t.caixa(preto,q*.68,y+.05,zr+d,.3,.1,.12,.02)
   }
  }
  for(let i=0;i<10;i++)t.caixa(i%2?branco:vermelho,-1.035+i*.23,.55,z1-.16,.23,.1,.012,.002)
 })
}
function betoneira(g){
 caminhao(g,8.6,[-3.2,-2],[-.6,1])
 const giro=g.userData.mexem[0],cor='#f57c00'
 giro.clear()
 // tambor com as faixas em espiral: é o que se vê girar
 peca(giro,'tambor',t=>{
  const perfil=[[.001,-2.8],[.36,-2.78]],R=y=>y<-1.5?.36+(y+2.78)/1.28*.79:y<1.3?1.15+.06*Math.cos(y*1.1):1.21-(y-1.3)/1.8*.81
  for(let i=1;i<=22;i++){const y=-2.78+i*5.88/22;perfil.push([R(y),y])}
  t.torno(tinta(cor,.4),perfil,{n:24,cores:(i,j)=>(i+j)%8<2?branco:tinta((i+j)%8<5?cor:tom(cor,.9),.4)})
  for(const y of [-1.55,1.35])t.em(0,y,0,()=>t.anel(escuro,R(y)+.02,.055,{n:28,m:5}))
  t.anel(cinza,.4,.06,{n:18,m:5});t.em(0,3.1,0,()=>t.anel(cinza,.42,.07,{n:18,m:5}));t.disco(preto,0,3.07,0,.38,.04,16)
  t.em(0,.2,1.19,()=>t.caixa(escuro,0,0,0,.45,.55,.07,.05))
 })
 g.userData.update=t=>{giro.rotation.y=t*1.2}
 peca(g,'calha',t=>{
  // funil de carga, calha de descarga, roletes, reservatório de água e escada
  t.em(0,3.45,-4.4,()=>t.torno(cinza,[[.17,0],[.42,.42],[.46,.42],[.21,0]],{n:12}),-.25)
  const perfil=(c,x,pts,w)=>t.em(x,0,0,()=>t.placa(c,pts.map(([z,y])=>[-z,y]),w),0,pi/2)
  perfil(cinza,0,[[-4.4,2.62],[-4.4,2.72],[-5.2,1.95],[-5.2,1.82]],.5)
  for(const s of [-1,1]){
   perfil(escuro,s*.27,[[-4.4,2.66],[-4.4,2.82],[-5.2,2.05],[-5.2,1.88]],.045)
   vara(t,escuro,[s*.62,1,-4.25],[s*.3,2.45,-4.5],.06);vara(t,escuro,[s*.78,1,-3.7],[s*.3,2.45,-4.5],.05)
   t.em(s*.62,1.93,-2.9,()=>t.disco(preto,0,-.1,0,.19,.2,12),0,0,pi/2)
   vara(t,cinza,[s*.95,.55,-4.36],[s*.6,3.1,-4.55],.025);vara(t,cinza,[s*.72,.55,-4.36],[s*.37,3.1,-4.55],.025)
  }
  for(let i=1;i<9;i++){const u=i/9;vara(t,cinza,[.95-u*.35,.55+u*2.55,-4.36-u*.19],[.72-u*.35,.55+u*2.55,-4.36-u*.19],.018)}
  vara(t,branco,[-.85,1.75,1.65],[.85,1.75,1.65],.27,14);for(const x of [-.55,.55])t.caixa(escuro,x,1.3,1.65,.08,.7,.1,.01)
 })
}
// ---------- van de entregas (mesma carroceria da ambulância: 5,6 x 2,15; eixos em 2,08 e -1,92; teto 2,75) ----------
function van(g){
 rodas(g,{porcas:6})
 peca(g,'van',(t,s,raiz)=>{
  for(const q of [-1,1]){
   for(const z of [2.08,-1.92])arcoRoda(t,escuro,q*1.09,.4,z,.46,.53,.07,8,172)
   // porta corrediça: vãos, trilho e maçaneta; pacote desenhado no baú
   for(const z of [.5,-.62])t.caixa(escuro,q*1.079,1.55,z,.012,1.95,.022,.003)
   t.caixa(escuro,q*1.09,1.66,-1.45,.04,.05,1.7,.008);t.caixa(preto,q*1.095,1.22,.32,.04,.06,.18,.012)
   t.caixa(papelao,q*1.09,2.12,.02,.02,.42,.42,.004);t.caixa(tinta(0x8a5a2b,.8),q*1.102,2.12,.02,.012,.42,.07,.002)
   letras(s,raiz,'ENTREGA EXPRESSA','#1b4f9c',q,1.1,2.12,-1.35,1.9,.26)
   // bagageiro
   vara(t,escuro,[q*.82,2.95,-2.5],[q*.82,2.95,.9],.03);for(const z of [-2.4,-.8,.8])vara(t,escuro,[q*.82,2.72,z],[q*.82,2.95,z],.025)
   // dobradiças e luzes altas atrás
   for(const y of [.8,1.6,2.4])t.caixa(escuro,q*.99,y,-2.815,.1,.12,.04,.008);t.caixa(luzVerm,q*.8,2.62,-2.8,.2,.08,.04,.01)
  }
  for(const z of [-2.4,-1.6,-.8,0,.8])vara(t,escuro,[-.82,2.95,z],[.82,2.95,z],.018)
  for(const [x,z,w,h,d] of [[-.35,-1.9,.75,.36,.9],[.4,-.9,.6,.28,.7],[-.2,.25,.8,.3,.6]]){t.caixa(papelao,x,2.97+h/2,z,w,h,d,.015);t.caixa(vermelho,x,2.97+h+.004,z,.08,.008,d,.002)}
  // portas traseiras, degrau e limpadores
  t.caixa(escuro,0,1.55,-2.812,.022,2,.012,.003);for(const x of [-.1,.1])t.caixa(cromo,x,1.45,-2.835,.04,.24,.04,.012)
  t.caixa(cinza,0,.44,-2.9,1.5,.08,.24,.015)
  limpadores(t,2,1.38,1.42,2.75,.7)
 })
}
// ---------- fusca (4,15 x 1,96; eixos em 1,32 e -1,3; para-lamas soltos) ----------
function antigo(g){
 rodas(g,{calota:true})
 peca(g,'antigo',t=>{
  for(const q of [-1,1]){
   // estribo de borracha com friso, do para-lama da frente ao de trás
   t.caixa(preto,q*1.07,.36,.01,.24,.07,1.6,.02);t.caixa(cromo,q*1.19,.375,.01,.02,.03,1.55,.004)
   // lanternas em gota sobre o para-lama traseiro, seta sobre o dianteiro
   t.bola(cromo,q*1.08,.9,-1.72,.085,.1,.07,{q:2});t.bola(luzVerm,q*1.08,.9,-1.765,.065,.078,.055,{q:2})
   t.bola(cromo,q*1.08,.95,1.45,.04,.04,.09,{q:1});t.bola(ambar,q*1.08,.955,1.51,.028,.028,.045,{q:1})
   // garras dos para-choques e escapamentos duplos
   for(const d of [1,-1]){vara(t,cromo,[q*.45,.34,d*2.25],[q*.45,.66,d*2.25],.035,8);vara(t,escuro,[q*.55,.45,d*2.0],[q*.55,.45,d*2.22],.03)}
   vara(t,cromo,[q*.3,.36,-1.95],[q*.32,.34,-2.24],.038,10)
  }
  for(const d of [1,-1])t.talo(cromo,[[-1.05,.45,d*2.06],[-.8,.47,d*2.22],[0,.47,d*2.26],[.8,.47,d*2.22],[1.05,.45,d*2.06]],.055,.055,8)
  // friso do capô dianteiro, venezianas do motor traseiro e maçaneta da tampa
  t.talo(cromo,[[0,1.01,.92],[0,.955,1.6],[0,.815,1.955],[0,.62,2.085]],.016,.016,6)
  for(let i=0;i<5;i++){const z=-1.38-i*.075,y=1.012-(-z-1.25)*.16;for(const q of [-1,1])t.caixa(preto,q*.28,y,z,.34,.016,.032,.004,-.16)}
  t.caixa(cromo,0,.75,-2.01,.04,.14,.04,.012)
 })
}

const MONTAR={onibus:urbano,onibus_escolar:escolar,onibus_dois_andares:doisAndares,caminhao_tanque:tanque,caminhao_cegonha:cegonha,caminhao_betoneira:betoneira,van_entrega:van,carro_antigo:antigo}
for(const [id,montar] of Object.entries(MONTAR))MODELOS_V8[id]=(g,p)=>{
 MODELOS_V7[id](g,p)
 finishScenery(g,id,SCENERY[id].category) // o acabamento V8 do corpo antigo, que o kit pula em modelo remodelado
 montar(g,p)
}

// Veículos que na V8 ainda pareciam caixa sobre rodas. O chassi, o interior, os assentos, as portas e as rodas que giram
// continuam os do modelo V7.2; aqui entram as peças que fazem reconhecer cada um. V1 a V7 não mudam.
import {Group,Mesh,CylinderGeometry,Vector3} from 'three'
import {MODELOS_V7,MODELOS_V8,SCENERY} from '../../../assets/scenery/kit.js'
import {finishScenery} from '../../../assets/scenery/finish8.js'
import {fundirEstatico} from '../../lotes.js'
import {studio,pi} from '../mesh.js'
import {tecelao,tinta,brilho,tom} from './garden.js'
import {printMark} from './signage.js'

export const RODAS={} // sem peças soltas: os veículos entram direto em MODELOS_V8, para a porta cortar a lataria

const preto=tinta(0x121316,.8),borracha=tinta(0x24262a,.85),escuro=tinta(0x2b2e33,.6,.1),cinza=tinta(0x8d949c,.4,.35),
 cromo=tinta(0xd5dbe2,.25,.6),branco=tinta(0xf2f4f6,.4),vermelho=tinta(0xd32f2f,.35),amarelo=tinta(0xfdd835,.4),azul=tinta(0x1565c0,.4),
 ambar=brilho(0xffa726,.45),luzVerm=brilho(0xff3b2b,.55),luzBranca=brilho(0xfff4d2,.6)

// Junta as peças por cor num grupo à parte e entrega as malhas ao alvo (sem prefixo v72_: a porta não as recorta).
function peca(alvo,nome,fn){
 const tmp=new Group(),s=studio(tmp,false),t=tecelao(s,tmp,nome);fn(t,s,tmp);t.fim()
 fundirEstatico(tmp,{liso:true})
 const malhas=[...tmp.children]
 for(const m of malhas){m.name='rodas_'+nome;alvo.add(m)}
 return malhas
}
// talo reto entre dois pontos.
const vara=(t,c,a,b,r,n=6)=>t.talo(c,[a,b],r,r,n)
// Fita curva no plano (z,y), de a0 a a1 graus (0 = para a frente, 90 = para cima), largura w em x: para-lama.
const arcoRoda=(t,c,x,y,z,r0,r1,w,a0=12,a1=168,n=10)=>{
 const P=(r,i)=>{const a=(a0+(a1-a0)*i/n)*pi/180;return [-Math.cos(a)*r,Math.sin(a)*r]}
 t.em(x,y,z,()=>t.placa(c,[...Array.from({length:n+1},(_,i)=>P(r1,i)),...Array.from({length:n+1},(_,i)=>P(r0,n-i))],w),0,pi/2)
}
// Contorno [z,y] extrudado na largura w: defletor, carenagem.
const perfilLado=(t,c,x,pontos,w)=>t.em(x,0,0,()=>t.placa(c,pontos.map(([z,y])=>[-z,y]),w),0,pi/2)
const limpadores=(t,zp,cint,zt,teto,meia)=>{
 const z=y=>zp-(y-cint)/(teto-cint)*(zp-zt)+.035,y0=cint+.05,y1=cint+(teto-cint)*.45
 for(const x of [-meia,.06]){vara(t,preto,[x,y0,z(y0)],[x+meia*.55,y1,z(y1)],.014,4);vara(t,borracha,[x+meia*.3,y1+.07,z(y1+.07)],[x+meia*.78,y1-.13,z(y1-.13)],.018,4);t.bola(cinza,x,y0,z(y0),.035,.035,.035,{q:0})}
}

// ---------- rodas: sulcos, flanco, porcas. Uma malha-modelo por medida, clonada em cada eixo. ----------
const rodasDe=g=>{const l=[];g.traverse(o=>{if(o.userData.wheelRadius)l.push(o)});return l}
function pneuPesado(g,w,porcas){
 const modelos=new Map()
 for(const roda of rodasDe(g)){
  const r=roda.userData.wheelRadius,dupla=roda.children[0].geometry.boundingBox??(roda.children[0].geometry.computeBoundingBox(),roda.children[0].geometry.boundingBox)
  const meia=dupla.max.x,fora=Math.abs(roda.position.x)>0?Math.sign(roda.position.x):1,k=r+'/'+meia.toFixed(3)
  if(!modelos.has(k))modelos.set(k,peca(new Group(),'roda',t=>t.em(0,0,0,()=>{
    // eixo local y = eixo da roda, apontando para fora
    const centros=meia>w*.8?[-(w/2+.012),w/2+.012]:[0]
    for(const c of centros){
     const meio=meia>w*.8?w*.86:w
     for(let i=0;i<22;i++){const a=i*2*pi/22;for(const q of [-1,1])t.caixa(preto,Math.cos(a+q*.07)*(r-.003),c+q*meio*.23,Math.sin(a+q*.07)*(r-.003),.014,meio*.42,r*.11,0,0,-a-q*.07,0)}
    }
    const face=meia-.012
    t.anel(tinta(0x3b3e44,.7),r*.8,.012,{n:24,m:4});t.em(0,face,0,()=>t.anel(cromo,r*.62,.016,{n:20,m:4}))
    for(let i=0;i<porcas;i++){const a=i*2*pi/porcas;t.disco(cromo,Math.cos(a)*r*.3,face+.005,Math.sin(a)*r*.3,r*.05,.035,6)}
    t.torno(cinza,[[r*.17,face],[r*.15,face+.05],[r*.07,face+.075],[0,face+.08]],{n:10})
  },0,0,-pi/2)))
  for(const m of modelos.get(k)){const c=m.clone();if(fora<0)c.rotation.y=pi;roda.add(c)}
 }
}
// Moto e bicicleta: pneu gordo com sulco, aro, disco de freio e refletor nos raios.
function pneuFino(g,tubo,{disco=0,refletor=false}={}){
 let modelo
 for(const roda of rodasDe(g)){
  const r=roda.userData.wheelRadius
  modelo??=peca(new Group(),'roda',t=>t.em(0,0,0,()=>{
   t.anel(borracha,r-tubo,tubo,{n:28,m:8})
   for(let i=0;i<30;i++){const a=i*2*pi/30;for(const q of [-1,1])t.caixa(preto,Math.cos(a+q*.04)*(r-tubo*.14),q*tubo*.42,Math.sin(a+q*.04)*(r-tubo*.14),tubo*.34,tubo*.62,r*.05,0,q*.7,-a-q*.04,0)}
   t.anel(cromo,r-tubo*2.05,tubo*.22,{n:24,m:5})
   if(disco){for(const y of [.035,-.035])t.disco(cinza,0,y-.004,0,r*.07,.008,10);t.anel(cromo,r*disco,.012,{n:18,m:4});t.em(0,.04,0,()=>{t.anel(cinza,r*disco,.009,{n:18,m:3});for(let i=0;i<6;i++){const a=i*pi/3;vara(t,cinza,[0,0,0],[Math.cos(a)*r*disco,0,Math.sin(a)*r*disco],.008,4)}})}
   if(refletor)for(const a of [.6,.6+pi])t.caixa(ambar,Math.cos(a)*r*.55,0,Math.sin(a)*r*.55,.075,.012,.028,.004,0,-a,0)
  },0,0,-pi/2))
  for(const m of modelo)roda.add(m.clone())
 }
}

// ---------- caminhões (frente em z=5, cabine de 2,45 m, eixos em 3,58, -1,45 e -2,7) ----------
function caminhao(g,cor,{eixo=3.58,guardaAte=1.2}={}){
 pneuPesado(g,.28,10)
 peca(g,'cabine',t=>{
  // grade com frisos cromados e emblema, faróis de neblina e frisos do para-choque
  t.caixa(preto,0,1.33,5.008,1.5,.46,.04,.02);for(const y of [1.17,1.28,1.39,1.5])t.caixa(cromo,0,y,5.034,1.38,.035,.022,.006)
  t.caixa(cromo,0,1.335,5.052,.2,.2,.022,.03);t.caixa(cor,0,1.62,5.012,1.6,.07,.035,.012)
  for(const s of [-1,1]){t.caixa(escuro,s*.86,.66,5.075,.34,.13,.05,.02);t.caixa(luzBranca,s*.86,.66,5.104,.24,.08,.014,.004);t.caixa(ambar,s*1.11,.98,5.014,.09,.15,.04,.008)}
  limpadores(t,4.88,1.88,4.68,3.05,.82)
  for(const s of [-1,1]){
   // para-lama da frente e de cada eixo traseiro, lameiro com faixa refletiva
   arcoRoda(t,preto,s*1.17,.52,eixo,.57,.66,.16)
   for(const z of [-1.45,-2.7])arcoRoda(t,preto,s*1.06,.52,z,.57,.63,.34,25,155)
   t.caixa(borracha,s*1.02,.62,-3.38,.42,.62,.03,.006);t.caixa(cromo,s*1.02,.42,-3.4,.4,.05,.014,.003)
   // protetor lateral entre os eixos
   const z0=-.75,z1=guardaAte
   for(const y of [.52,.76])t.caixa(cinza,s*1.19,y,(z0+z1)/2,.04,.08,z1-z0,.01)
   for(const z of [z0+.12,(z0+z1)/2,z1-.12]){t.caixa(escuro,s*1.14,.72,z,.05,.34,.06,.008);t.caixa(escuro,s*.84,.86,z,.62,.05,.06,.008)}
   for(const z of [-3.9,-.3,1])t.caixa(ambar,s*1.215,.98,z,.035,.06,.12,.008)
  }
  // cintas e tampa do tanque de diesel, reservatório de ar do outro lado
  for(const d of [-.3,.3])t.em(1,.68,1.9+d,()=>t.anel(escuro,.292,.018,{n:14,m:4}),pi/2);t.disco(preto,1,.95,2.1,.07,.05,10)
  vara(t,escuro,[-.7,.68,.45],[-.7,.68,1.35],.17,10)
 })
}
function bau(g){
 caminhao(g,tinta(0xeceff1,.4))
 peca(g,'bau',t=>{
  // defletor no teto da cabine
  perfilLado(t,tinta(0xeceff1,.4),0,[[4.35,3.085],[2.72,3.085],[2.72,3.43],[3.2,3.39]],1.9)
  // quadro de alumínio do baú, dobradiças, trincos e faixa refletiva nas portas
  for(const s of [-1,1]){
   for(const z of [2.53,-4.9])t.caixa(cinza,s*1.215,2.26,z,.08,2.32,.09,.012)
   for(const y of [1.14,3.38])t.caixa(cinza,s*1.215,y,-1.185,.08,.08,7.45,.012)
   for(const y of [1.45,2.2,2.95])t.caixa(escuro,s*1.14,y,-4.925,.14,.07,.04,.01)
   vara(t,preto,[s*.4,1.75,-4.945],[s*.16,1.75,-4.945],.018)
  }
  for(const y of [1.14,3.38])t.caixa(cinza,0,y,-4.9,2.45,.08,.09,.012)
  for(let i=0;i<10;i++)t.caixa(i%2?branco:vermelho,-1.035+i*.23,1.27,-4.935,.23,.09,.012,.002)
  for(const x of [-1,-.33,.33,1])t.caixa(luzVerm,x,3.33,-4.95,.14,.05,.02,.004)
 })
}
function cacamba(g,p){
 caminhao(g,tinta(p.cab||'#f28c28',.4))
 const bed=g.userData.mexem[0],cor=p.bed||'#7b8794',aro=tinta(tom(cor,.72),.45,.2)
 peca(bed,'cacamba',t=>{
  for(const s of [-1,1]){
   t.caixa(aro,s*1.2,1.44,3.7,.18,.09,7.45,.02);t.caixa(aro,s*1.2,.14,3.7,.16,.12,7.45,.02)
   for(const z of [.12,7.28])t.caixa(aro,s*1.235,.79,z,.09,1.3,.14,.015)
   // dobradiça, trava e corrente da tampa traseira
   t.disco(preto,s*1.14,1.15,0,.06,.14,8);vara(t,preto,[s*1.27,1.3,.06],[s*1.27,.6,-.03],.016,4);t.caixa(cromo,s*1.02,.3,-.02,.18,.1,.04,.01)
  }
  t.caixa(aro,0,1.19,.02,2.36,.08,.13,.015);for(const x of [-.6,0,.6])t.caixa(aro,x,.66,-.012,.09,.92,.035,.008)
  for(let i=0;i<10;i++)t.caixa(i%2?branco:vermelho,-1.035+i*.23,.28,-.014,.23,.1,.012,.002)
 })
 // pistão hidráulico: liga o chassi ao fundo da caçamba e estica quando ela sobe
 const haste=(r,c)=>{const m=new Mesh(new CylinderGeometry(r,r,1,10),peca(new Group(),'pistao',t=>t.disco(c,0,0,0,.1,.1,4))[0].material);m.name='rodas_pistao';g.add(m);return m}
 const camisa=haste(.13,escuro),embolo=haste(.075,cromo),base=new Vector3(0,.72,-.2),cima=new Vector3(0,1,0),antes=g.userData.setProgress
 const set=k=>{antes(k);const a=k*.85,topo=new Vector3(0,1.02+Math.sin(a)*5.6,-4.9+Math.cos(a)*5.6),d=topo.sub(base),l=d.length();d.normalize()
  for(const [m,de,ate] of [[camisa,0,.62],[embolo,.4,1]]){m.position.copy(base).addScaledVector(d,l*(de+ate)/2);m.scale.y=l*(ate-de);m.quaternion.setFromUnitVectors(cima,d)}}
 set(p.tilt||0);g.userData.setProgress=set;g.userData.mexem=[bed,camisa,embolo]
}
function betoneira(g,p){
 caminhao(g,tinta(p.cab||'#f2f2f2',.4))
 const giro=g.userData.mexem[0],cor=p.drum||'#f28c28'
 giro.clear()
 // tambor com as lâminas em espiral: é o que se vê girar
 peca(giro,'tambor',t=>{
  const perfil=[[.001,-2.8],[.36,-2.78]],R=y=>y<-1.5?.36+(y+2.78)/1.28*.79:y<1.3?1.15+.06*Math.cos(y*1.1):1.21-(y-1.3)/1.8*.81
  for(let i=1;i<=22;i++){const y=-2.78+i*5.88/22;perfil.push([R(y),y])}
  t.torno(tinta(cor,.4),perfil,{n:24,cores:(i,j)=>(i+j)%8<2?branco:tinta((i+j)%8<5?cor:tom(cor,.9),.4)})
  for(const y of [-1.55,1.35])t.em(0,y,0,()=>t.anel(escuro,R(y)+.02,.055,{n:28,m:5}))
  t.anel(cinza,.4,.06,{n:18,m:5});t.em(0,3.1,0,()=>t.anel(cinza,.42,.07,{n:18,m:5}));t.disco(preto,0,3.07,0,.38,.04,16)
  t.em(0,.2,1.19,()=>t.caixa(escuro,0,0,0,.45,.55,.07,.05))
 })
 peca(g,'calha',t=>{
  // funil de carga, calha de descarga, roletes, reservatório de água e escada
  t.em(0,3.45,-4.45,()=>t.torno(cinza,[[.17,0],[.42,.42],[.46,.42],[.21,0]],{n:12}),-.25)
  perfilLado(t,cinza,0,[[-4.45,2.62],[-4.45,2.72],[-5.3,1.95],[-5.3,1.82]],.5)
  for(const s of [-1,1]){
   perfilLado(t,escuro,s*.27,[[-4.45,2.66],[-4.45,2.82],[-5.3,2.05],[-5.3,1.88]],.045)
   vara(t,escuro,[s*.62,1,-4.5],[s*.3,2.45,-4.6],.06);vara(t,escuro,[s*.78,1,-3.9],[s*.3,2.45,-4.6],.05)
   t.em(s*.62,1.93,-2.9,()=>t.disco(preto,0,-.1,0,.19,.2,12),0,0,pi/2)
   vara(t,cinza,[s*.95,1,-4.85],[s*.6,3.1,-4.8],.025);vara(t,cinza,[s*.72,1,-4.9],[s*.37,3.1,-4.85],.025)
  }
  for(let i=1;i<8;i++)vara(t,cinza,[.95-i*.044,1+i*.26,-4.85+i*.006],[.72-i*.044,1+i*.26,-4.9+i*.006],.018)
  vara(t,branco,[-.85,2.3,2.3],[.85,2.3,2.3],.3,14);for(const x of [-.55,.55])t.caixa(escuro,x,1.6,2.3,.08,1.2,.1,.01)
 })
}
function lixo(g,p){
 caminhao(g,tinta(0xfafafa,.4))
 const verde=tinta(tom(p.cor||'#43a047',.62),.45)
 peca(g,'lixo',t=>{
  for(const s of [-1,1]){
   // pistões da tampa compactadora, estribo dos garis com alça amarela
   vara(t,escuro,[s*1.24,1.35,-3.65],[s*1.24,2.2,-4.1],.085,8);vara(t,cromo,[s*1.24,2.2,-4.1],[s*1.24,2.85,-4.44],.048,8)
   t.caixa(cinza,s*.86,.55,-5.07,.55,.07,.34,.015);vara(t,escuro,[s*.86,.55,-4.92],[s*.86,1.05,-4.85],.035)
   t.talo(amarelo,[[s*1.18,1.15,-4.9],[s*1.18,1.3,-5.05],[s*1.18,2.3,-4.98],[s*1.18,2.42,-4.8]],.028,.028,6)
   t.caixa(luzVerm,s*.98,2.3,-4.815,.16,.24,.03,.008)
   // símbolo da reciclagem: três setas em triângulo
   for(let i=0;i<3;i++)t.em(s*1.262,2.15,-.4,()=>{t.caixa(branco,0,.34,-.06,.025,.11,.48,.006);t.em(0,.34,.23,()=>t.placa(branco,[[.03,-.15],[.03,.15],[-.17,0]],.025),0,pi/2)},i*2*pi/3)
   t.caixa(verde,s*1.235,3.3,-.42,.06,.09,5.9,.015)
  }
  vara(t,cromo,[-1.1,.98,-5.02],[1.1,.98,-5.02],.055,8)
  for(let i=0;i<10;i++)t.caixa(i%2?branco:vermelho,-1.035+i*.23,.86,-4.93,.23,.14,.02,.002)
  // giroflex âmbar na traseira e no teto da cabine
  for(const [x,y,z] of [[0,3.12,3.9],[-.9,3.36,-3.3],[.9,3.36,-3.3]]){t.disco(escuro,x,y-.06,z,.11,.07,10);t.disco(brilho(0xff9800,1),x,y,z,.085,.11,10,.06)}
 })
}
function bombeiro(g){
 caminhao(g,tinta(0xc62828,.4),{guardaAte:.3})
 peca(g,'bombeiro',(t,s,raiz)=>{
  for(const q of [-1,1]){
   // persianas dos compartimentos
   for(let y=1.26;y<2.4;y+=.14)t.caixa(cinza,q*1.242,y,-1.65,.012,.025,5.95,.002)
   for(const z of [-.55,-2.65,-4.7])t.caixa(escuro,q*1.247,1.22,z,.03,.05,.5,.006)
   // painel da bomba: manômetros e bocas de mangueira
   t.caixa(cinza,q*1.262,1.75,.95,.05,1.15,1.05,.015)
   for(const [z,y] of [[.66,2.1],[.95,2.16],[1.24,2.1]]){t.em(q*1.29,y,z,()=>{t.disco(cromo,0,0,0,.12,.03,14);t.disco(branco,0,.031,0,.095,.006,14);vara(t,vermelho,[0,.042,0],[.05,.042,.045],.01,4)},0,0,-q*pi/2)}
   for(const [z,y,c] of [[.66,1.62,amarelo],[1.02,1.62,vermelho],[.66,1.32,azul],[1.24,1.32,amarelo]])t.em(q*1.28,y,z,()=>{t.disco(cromo,0,0,0,.11,.09,10);t.disco(c,0,.09,0,.075,.06,10);vara(t,cromo,[-.13,.11,0],[.13,.11,0],.016,4)},0,0,-q*pi/2)
   // corrimão da escada do teto e degraus traseiros
   vara(t,cromo,[q*.35,3,-4.6],[q*.35,3,1.4],.025);for(const z of [-4.3,-2.3,-.3,1.3])vara(t,cromo,[q*.35,2.84,z],[q*.35,3,z],.022)
   vara(t,cromo,[q*1.05,1,-4.98],[q*1.05,2.7,-4.93],.03)
  }
  t.caixa(cinza,0,.62,-4.98,2.3,.08,.26,.015)
  // carretel de mangueira na traseira
  t.caixa(escuro,0,1.75,-4.92,1.15,1.15,.04,.02)
  for(const r of [.18,.29,.4])t.em(0,1.75,-4.99,()=>t.anel(tinta(0xe8d9a8,.8),r,.058,{n:22,m:6}),pi/2)
  t.em(0,1.75,-4.95,()=>t.disco(cromo,0,-.14,0,.1,.1,12),pi/2);vara(t,cromo,[.5,1.75,-5.05],[.58,1.2,-5.07],.045,8)
  // canhão d'água no teto
  t.disco(cromo,0,2.78,1.2,.13,.2,10);t.talo(cromo,[[0,2.95,1.2],[0,3.14,1.35],[0,3.18,1.75]],.085,.05,8);t.em(0,3.18,1.75,()=>t.disco(amarelo,0,0,0,.075,.13,10),pi/2)
  for(const q of [-1,1])for(const [txt,z] of [['193',-1.6],['BOMBEIROS',-3.7]]){const m=new Group();m.position.set(q*1.27,1.78,z);m.rotation.y=q*pi/2;raiz.add(m);printMark(s,m,txt,'#fff176',0,0,0,txt==='193'?.9:1.75,.34)}
 })
}
// ---------- ambulância (van de 5,6 x 2,15; eixos em 2,08 e -1,92; teto 2,75) ----------
function ambulancia(g){
 pneuPesado(g,.28,6)
 peca(g,'ambulancia',(t,s,raiz)=>{
  for(const q of [-1,1]){
   for(const z of [2.08,-1.92])arcoRoda(t,escuro,q*1.09,.4,z,.46,.53,.07,8,172)
   // estrela da vida (três barras e o bastão), no painel de trás e no teto
   const estrela=r=>{for(const a of [0,pi/3,-pi/3])t.caixa(azul,0,0,0,r*.66,r*2,.016+(a?a>0?.002:.004:0),.004,0,0,a);t.caixa(branco,0,0,.014,r*.13,r*1.5,.012,.003);t.talo(branco,Array.from({length:12},(_,i)=>[Math.sin(i*1.15)*r*.15,r*(-.6+i*.11),.022]),r*.04,r*.04,4)}
   t.em(q*1.095,1.02,-2.34,()=>estrela(.26),0,q*pi/2)
   t.caixa(luzVerm,q*.82,2.66,-2.79,.22,.09,.05,.012);t.caixa(ambar,q*.52,2.66,-2.79,.18,.09,.05,.012)
   t.em(0,2.772,-1.1,()=>q>0&&estrela(.52),-pi/2)
  }
  limpadores(t,2,1.38,1.42,2.75,.7)
  // chevrons refletivos atrás
  for(let i=-4;i<4;i++)t.placa(i&1?amarelo:vermelho,[[0,.56+i*.14],[0,.7+i*.14],[.98,1.14+i*.14],[.98,1+i*.14]].map(([x,y])=>[x,Math.max(.46,y)]),.01)
  t.em(0,0,0,()=>{for(let i=-4;i<4;i++)t.placa(i&1?amarelo:vermelho,[[0,.56+i*.14],[-.98,1+i*.14],[-.98,1.14+i*.14],[0,.7+i*.14]].map(([x,y])=>[x,Math.max(.46,y)]),.01)},0,0,0)
  vara(t,preto,[-.75,2.75,.4],[-.75,3.2,.2],.012,4);t.caixa(branco,0,2.8,-.1,.75,.1,.6,.03);for(const x of [-.2,0,.2])t.caixa(cinza,x,2.855,-.1,.1,.012,.45,.003)
  for(const q of [-1,1]){const m=new Group();m.position.set(q*1.09,1.2,-.75);m.rotation.y=q*pi/2;raiz.add(m);printMark(s,m,'AMBULÂNCIA','#c62828',0,0,0,1.75,.27)}
 })
}
// ---------- duas rodas ----------
function moto(g,p){
 pneuFino(g,.062,{disco:.42})
 const cor=tinta(p.cor||'#e53935',.3,.1)
 peca(g,'moto',t=>{
  for(const q of [-1,1]){
   // garfo duplo, balança, amortecedor com mola, setas
   vara(t,cromo,[q*.088,.32,.7],[q*.088,.98,.515],.023,8);vara(t,escuro,[q*.088,.32,.7],[q*.088,.56,.632],.036,8)
   vara(t,escuro,[q*.09,.32,-.7],[q*.11,.45,-.05],.028)
   vara(t,cromo,[q*.14,.34,-.68],[q*.14,.74,-.5],.018);for(let i=0;i<7;i++){const u=.25+i*.09;t.em(q*.14,.34+.4*u,-.68+.18*u,()=>t.anel(vermelho,.033,.009,{n:9,m:3}),.42)}
   for(const [x,y,z] of [[.19,.92,.6],[.15,.72,-.88]]){vara(t,preto,[q*.07,y,z],[q*x,y,z],.009,4);t.bola(ambar,q*(x+.02),y,z,.035,.028,.045,{q:1})}
   // carenagem lateral com faixa, joelheira no tanque
   perfilLado(t,cor,q*.135,[[.04,.66],[-.5,.76],[-.62,.66],[-.2,.56]],.03);perfilLado(t,branco,q*.153,[[-.02,.66],[-.45,.73],[-.5,.7],[-.08,.63]],.008)
   t.caixa(borracha,q*.128,.85,.14,.022,.1,.17,.008)
   vara(t,cromo,[q*.3,1.12,.51],[q*.39,1.13,.53],.008,4);vara(t,cinza,[q*.1,.86,-.82],[q*.11,.86,-.42],.012,5)
  }
  t.bola(cor,0,.885,.27,.145,.1,.24,{q:2});t.disco(cromo,0,.975,.27,.045,.025,12)
  arcoRoda(t,cor,0,.32,.7,.345,.375,.15,30,135);arcoRoda(t,cor,0,.32,-.7,.35,.38,.17,40,150)
  // farol em concha
  t.em(0,1,.65,()=>t.torno(cor,[[.001,-.13],[.075,-.1],[.115,-.02],[.125,.03],[.108,.036]],{n:16}),pi/2);t.em(0,1,.688,()=>t.anel(cromo,.11,.012,{n:16,m:4}),pi/2)
  // motor com aletas, tampas, curva do escapamento e silencioso
  for(let i=0;i<5;i++)t.caixa(cinza,0,.45+i*.048,.2,.37,.014,.45,.004)
  for(const q of [-1,1])t.em(q*.165,.42,.1,()=>{t.disco(cromo,0,-.02,0,.115,.05,14);t.disco(escuro,0,.031,0,.06,.012,10)},0,0,-q*pi/2)
  t.talo(cromo,[[.09,.52,.4],[.13,.45,.47],[.15,.34,.36],[.14,.38,.1]],.032,.032,7)
  t.talo(cromo,[[.158,.45,-.55],[.17,.47,-.68],[.19,.53,-.98]],.04,.062,10);vara(t,preto,[.19,.53,-.98],[.192,.535,-1.0],.042,10);vara(t,escuro,[.21,.5,-.7],[.228,.545,-.93],.022,6)
  // coroa, pinhão e corrente; descanso recolhido (há quem ande com a moto em cena); alça da garupa
  t.em(-.09,.32,-.7,()=>{t.disco(cinza,0,-.008,0,.105,.016,18);for(let i=0;i<18;i++){const a=i*pi/9;t.caixa(cinza,Math.cos(a)*.11,0,Math.sin(a)*.11,.018,.012,.018,0,0,-a,0)}},0,0,pi/2)
  t.talo(preto,[[-.1,.43,-.7],[-.14,.47,.05],[-.14,.34,.05],[-.1,.21,-.7],[-.1,.25,-.8],[-.1,.39,-.8],[-.1,.43,-.7]],.013,.013,4)
  vara(t,escuro,[-.13,.3,-.08],[-.17,.25,-.45],.022);t.caixa(escuro,-.175,.245,-.47,.09,.025,.08,.006)
  vara(t,cromo,[-.1,.86,-.82],[.1,.86,-.82],.012,5)
 })
}
function scooter(g,p){
 pneuFino(g,.075,{disco:.34})
 const cor=tinta(p.cor||'#e53935',.3,.1)
 peca(g,'scooter',t=>{
  for(const q of [-1,1]){
   vara(t,cromo,[q*.092,.32,.7],[q*.092,.8,.565],.026,8)
   // bojo lateral, friso, setas, frisos do assoalho
   t.bola(cor,q*.17,.52,-.45,.1,.2,.38,{q:2});vara(t,cromo,[q*.272,.55,-.72],[q*.272,.55,-.18],.011,5)
   for(const [x,y,z] of [[.185,.78,.63],[.17,.72,-.84]])t.bola(ambar,q*x,y,z,.045,.03,.035,{q:1})
   vara(t,cinza,[q*.1,.85,-.62],[q*.13,.99,-.93],.012,5)
  }
  for(const x of [-.11,-.037,.037,.11])t.caixa(cromo,x,.335,.24,.022,.012,.42,.003)
  arcoRoda(t,cor,0,.32,.7,.35,.39,.2,25,140);arcoRoda(t,cor,0,.32,-.7,.37,.4,.18,55,145)
  // frente arredondada com friso, moldura do farol e cubo do guidão
  t.bola(cor,0,.72,.6,.13,.3,.075,{q:2});t.caixa(cromo,0,.7,.683,.025,.32,.012,.004)
  t.em(0,1,.65,()=>t.torno(cor,[[.001,-.13],[.08,-.1],[.125,-.01],[.13,.035],[.11,.04]],{n:16}),pi/2);t.em(0,1,.692,()=>t.anel(cromo,.112,.013,{n:16,m:4}),pi/2)
  // motor junto à roda, escapamento, amortecedor, descanso central recolhido
  t.caixa(escuro,-.12,.34,-.55,.1,.16,.42,.04);t.talo(cromo,[[.1,.28,-.4],[.17,.3,-.62],[.19,.37,-.96]],.03,.058,9)
  vara(t,cromo,[-.16,.34,-.72],[-.16,.6,-.6],.02);for(const q of [-1,1])vara(t,escuro,[q*.09,.25,-.1],[q*.12,.22,-.36],.02)
 })
}
function bicicleta(g,p){
 pneuFino(g,.028,{refletor:true})
 const cor=tinta(p.cor||'#e53935',.3,.15)
 peca(g,'bicicleta',t=>{
  for(const q of [-1,1]){
   // garfo, triângulo traseiro duplo, hastes dos para-lamas e do bagageiro
   vara(t,cor,[q*.045,.36,.56],[q*.032,.82,.468],.016,6);vara(t,cor,[q*.048,.36,-.56],[q*.022,.36,-.01],.013,5);vara(t,cor,[q*.048,.36,-.56],[q*.022,.69,-.172],.013,5)
   vara(t,cinza,[q*.055,.36,-.56],[q*.08,.78,-.68],.008,4);vara(t,cinza,[q*.08,.78,-.34],[q*.08,.78,-.86],.011,5)
   vara(t,cromo,[q*.2,1.15,.385],[q*.25,1.13,.48],.008,4)
   t.talo(preto,[[q*.2,1.15,.385],[q*.14,1.04,.55],[q*.04,q>0?.8:.95,q>0?.53:.42],[q*.035,.7,q>0?.54:.1],...(q<0?[[-.04,.71,-.24]]:[])],.005,.005,4)
  }
  t.caixa(preto,0,.73,.53,.12,.035,.04,.006);t.caixa(preto,0,.7,-.235,.1,.035,.04,.006)
  for(const z of [-.4,-.55,-.7,-.84])vara(t,cinza,[-.08,.78,z],[.08,.78,z],.009,4)
  arcoRoda(t,cor,0,.36,.56,.385,.4,.075,40,150);arcoRoda(t,cor,0,.36,-.56,.385,.4,.075,25,160)
  // selim com bico e molas, garrafa, campainha, faróis e refletores, descanso
  t.bola(borracha,0,.77,-.23,.085,.032,.1,{q:2});t.bola(borracha,0,.77,-.12,.028,.022,.09,{q:1});for(const x of [-.045,.045])t.disco(cromo,x,.72,-.27,.018,.05,7)
  t.em(0,.6,.2,()=>{t.disco(tinta(0x29b6f6,.35),0,-.085,0,.038,.15,10);t.disco(branco,0,.066,0,.022,.04,8);t.anel(cromo,.042,.005,{n:10,m:3})},.66)
  t.bola(cromo,-.16,1.19,.38,.035,.028,.035,{q:2})
  vara(t,escuro,[0,1.05,.43],[0,1.05,.48],.012,4);t.em(0,1.05,.5,()=>t.disco(cromo,0,-.03,0,.045,.065,10),pi/2);t.em(0,1.05,.538,()=>t.disco(luzBranca,0,-.004,0,.036,.008,10),pi/2)
  t.caixa(luzVerm,0,.76,-.885,.07,.05,.025,.006)
  vara(t,cinza,[-.04,.33,-.12],[-.07,.31,-.46],.012,5)
 })
 const pedivela=g.getObjectByName('pedivela')
 if(pedivela)peca(pedivela,'coroa',t=>t.em(.066,0,0,()=>{t.anel(cromo,.105,.008,{n:24,m:4});for(let i=0;i<24;i++){const a=i*pi/12;t.caixa(cromo,Math.cos(a)*.12,0,Math.sin(a)*.12,.018,.008,.012,0,0,-a,0)}for(let i=0;i<4;i++){const a=i*pi/2;vara(t,cinza,[0,0,0],[Math.cos(a)*.1,0,Math.sin(a)*.1],.01,4)}},0,0,pi/2))
}

const MONTAR={moto,scooter,bicicleta,caminhao_bau:bau,caminhao_cacamba:cacamba,betoneira,caminhao_lixo:lixo,caminhao_bombeiro:bombeiro,ambulancia}
export const IDS_RODAS_V8=Object.keys(MONTAR)
for(const [id,montar] of Object.entries(MONTAR))MODELOS_V8[id]=(g,p)=>{
 MODELOS_V7[id](g,p)
 finishScenery(g,id,SCENERY[id].category) // o acabamento V8 do corpo antigo, que o kit pula em modelo remodelado
 montar(g,p)
}

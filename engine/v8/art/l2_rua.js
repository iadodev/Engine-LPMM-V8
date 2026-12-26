import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {aco,acoE,grafite} from './objects.js'
import {sorteio,preto} from './cenario.js'

// Ruas, trilho e passagens. As alturas onde carro e pessoa pisam são as dos modelos antigos.
const asfalto=0x3b3d42,calc=0xcfcfc8,fio=0xb4b4ae,branco=0xf4f4f1,amarelo=0xfdd835,concreto=0xb9b9b4
// Caixa de 12 triângulos com y na base, como o bx antigo.
const Q=[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]]
const caixas=t=>(c,x,y,z,w,h,d,ry=0,rx=0)=>t.em(x,y+h/2,z,()=>{const a=w/2,b=h/2,e=d/2,P=[[-a,-b,-e],[a,-b,-e],[a,b,-e],[-a,b,-e],[-a,-b,e],[a,-b,e],[a,b,e],[-a,b,e]];for(const [i,j,k,l] of Q){t.tri(c,P[i],P[j],P[k]);t.tri(c,P[i],P[k],P[l])}},rx,ry,0)
const aro=(t,c,x,y,z,r0,r1,h=.008,n=20)=>t.torno(c,[[r0,y],[r1,y],[r1,y+h],[r0,y+h],[r0,y]],{n,x,z})
// Traço pintado no chão de (x0,z0) a (x1,z1), com o topo em y.
const traco=(b,c,x0,z0,x1,z1,y,w=.05)=>b(c,(x0+x1)/2,y-.006,(z0+z1)/2,w,.006,Math.hypot(x1-x0,z1-z0),Math.atan2(x1-x0,z1-z0))
// Brita solta do asfalto: losangos rentes ao piso.
const graos=(t,c,n,x0,x1,z0,z1,y,s=1)=>{for(let i=0;i<n;i++){const x=x0+sorteio(i,s)*(x1-x0),z=z0+sorteio(i,s+1)*(z1-z0),r=.015+.03*sorteio(i,s+2),k=tom(c,i%2?1.35:.78);t.tri(k,[x-r,y,z],[x,y,z+r*.7],[x+r,y,z]);t.tri(k,[x-r,y,z],[x+r,y,z],[x,y,z-r*.7])}}
// Poço de visita de ferro fundido, rente ao asfalto.
const tampa=(t,b,x,y,z)=>{t.disco(0x55585e,x,y-.006,z,.34,.008,20);aro(t,0x2c2e33,x,y,z,.24,.28,.003);for(let i=-2;i<=2;i++)b(0x3f4247,x+i*.08,y,z,.025,.004,.34-Math.abs(i)*.05)}
const grelha=(b,x,y,z)=>{b(preto,x,y-.004,z,.28,.006,.7);for(let i=-3;i<=3;i++)b(0x7b8288,x,y,z+i*.095,.28,.004,.028)}
// Piso em placas: junta escura embaixo e cada placa com o topo exatamente em y.
const placas=(b,c,xc,y,w,L,pw,pd)=>{const nx=Math.max(1,Math.round(w/pw)),nz=Math.max(1,Math.min(90,Math.round(L/pd))),a=w/nx,d=L/nz
  b(tom(c,.74),xc,0,0,w,y-.01,L);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b(tom(c,.94+.1*sorteio(i*7+j,3)),xc-w/2+(i+.5)*a,y-.01,-L/2+(j+.5)*d,a-.014,.01,d-.014)}
// Meio-fio em pedras de 1 m correndo em z.
const meioFio=(b,x,y,z0,z1,w)=>{const L=z1-z0,n=Math.max(1,Math.min(80,Math.round(L))),d=L/n;for(let i=0;i<n;i++)b(tom(fio,i%2?1:.93),x,0,z0+(i+.5)*d,w,y,d-.012)}
// Bicicleta pintada de lado, deitada no piso (comprimento ao longo de z).
const bici=(t,b,x,y,z)=>{const P=(u,v)=>[x+v,z+u],L=(a,c)=>traco(b,branco,...P(...a),...P(...c),y,.055);for(const u of [-.45,.45])aro(t,branco,x,y-.006,z+u,.23,.29,.006)
  const T=[-.45,0],M=[-.05,0],S=[-.17,.42],G=[.27,.4],D=[.45,0];L(T,M);L(T,S);L(M,S);L(S,G);L(M,G);L(G,D);L([-.26,.47],[-.06,.47]);L(G,[.22,.55]);L([.22,.55],[.36,.55])}

export const L2_RUA={
 passarela(m,p){const {t}=m,b=caixas(t),L=p.vao,est=tinta(0x90a4ae,.4,.3),esc=tinta(0x455a64,.45,.3),piso=0xa9b4ba
  // Tabuleiro sobre duas vigas com travessas; topo em 6,4.
  b(piso,0,6.2,0,3,.2,L);for(const s of [-1,1]){b(esc,s*1.25,5.62,0,.14,.58,L);b(est,s*1.25,5.56,0,.3,.07,L);b(tom(piso,.8),s*1.5,6.12,0,.06,.28,L)}
  for(let z=-L/2+.6;z<L/2;z+=1.6){b(esc,0,5.95,z,2.4,.25,.12);b(tom(piso,.72),0,6.392,z,2.86,.009,.02)}
  // Guarda-corpo com montantes, balaústres e corrimão.
  for(const s of [-1,1]){const x=s*1.45;for(let z=-L/2;z<=L/2+.01;z+=L/Math.round(L/2)){b(esc,x,6.4,z,.08,1.1,.08);b(grafite,x,6.4,z,.16,.02,.16)}for(const [y,r] of [[7.5,.045],[7.0,.022],[6.52,.022]])t.talo(y>7.4?aco:esc,[[x,y,-L/2],[x,y,L/2]],r,r,6);for(let z=-L/2+.22;z<L/2;z+=.22)b(est,x,6.52,z,.022,.96,.022)}
  // Pilares com sapata e capitel.
  for(const s of [-1,1]){const z=s*(L/2-1);b(concreto,0,0,z,1.4,.25,1.4);t.torno(0x78909c,[[.36,.25],[.3,.45],[.3,5.1],[.34,5.2]],{n:8,z});t.em(0,5.18,z,()=>t.placa(0x8a9aa3,[[-.35,0],[.35,0],[1.4,.3],[1.4,.4],[-1.4,.4],[-1.4,.3]],.7))
   // Escadas: os mesmos 20 degraus, com focinho amarelo, banzos, corrimão e apoio no meio.
   const zd=k=>s*(L/2+.5+(19-k)*.5)
   b(piso,0,6.08,s*(L/2+.125),3,.12,.25)
   for(let k=0;k<20;k++){b(k%2?0xb0bec5:0xa7b5bd,0,k*.3+.18,zd(k),2.9,.12,.5);b(amarelo,0,k*.3+.288,zd(k)+s*.21,2.9,.014,.06);b(tom(piso,.75),0,k*.3,zd(k)-s*.23,2.9,.19,.03)}
   for(const x of [-1.5,1.5]){t.talo(esc,[[x,.08,zd(0)+s*.2],[x,5.85,zd(19)]],.11,.11,4);t.talo(aco,[[x,1.3,zd(0)+s*.25],[x,7,zd(19)],[x,7.5,s*L/2]],.04,.04,6);for(let k=0;k<20;k+=3)b(esc,x,k*.3+.2,zd(k),.06,1.14,.06)
    b(0x78909c,x*.8,0,zd(9),.18,2.9,.18);b(concreto,x*.8,0,zd(9),.5,.12,.5)}b(esc,0,2.7,zd(9),2.6,.2,.16)}
  return {}},
 calcada(m,p){const {t}=m,b=caixas(t),L=p.comprimento,W=p.largura,tx=-W*.2
  placas(b,calc,0,.18,W,L,.5,.6);meioFio(b,W/2,.2,-L/2,L/2,.2);b(0x7d7f84,W/2+.19,0,0,.18,.03,L)
  // Piso tátil direcional: placas amarelas com quatro frisos.
  const n=Math.max(1,Math.round(L/.4)),d=L/n;for(let i=0;i<n;i++){const z=-L/2+(i+.5)*d;b(amarelo,tx,.178,z,.4,.008,d-.008);for(let k=0;k<4;k++)b(tom(amarelo,.88),tx-.135+k*.09,.186,z,.035,.004,d*.82)}
  // Tampa de inspeção, grelha na sarjeta e mato nas juntas.
  b(0x6d7177,W*.18,.1795,L*.2,.55,.002,.55);for(let i=-2;i<=2;i++)b(0x4a4d52,W*.18,.1812,L*.2+i*.1,.45,.001,.03);grelha(b,W/2+.19,.032,-L*.25)
  for(let i=0;i<14;i++){const x=W/2-.11,z=(sorteio(i,5)-.5)*L;for(let k=0;k<3;k++)t.tri(k%2?0x6fae4a:0x4f8f3a,[x-.012,.17,z+k*.02],[x+.012,.17,z+k*.02],[x+(k-1)*.025,.215,z+k*.025])}
  return {}},
 ciclovia(m,p){const {t}=m,b=caixas(t),L=p.comprimento,verm=0xc62828
  b(verm,0,0,0,2.6,.06,L);graos(t,verm,Math.min(700,Math.round(L*30)),-1.1,1.1,-L/2,L/2,.0605)
  for(const s of [-1,1]){b(branco,s*1.2,.06,0,.1,.01,L);b(fio,s*1.38,0,0,.16,.09,L)
   // Tachões refletivos.
   for(let z=-L/2+.5;z<L/2;z+=1.5){b(amarelo,s*1.38,.09,z,.11,.025,.18);b(brilho(0xffffff,.25),s*1.38,.095,z,.114,.012,.04)}}
  for(let z=-L/2+1;z<L/2;z+=2)b(branco,0,.06,z,.06,.01,1)
  for(const [x,z,s] of [[-.6,-2,1],[.6,2,-1]]){bici(t,b,x-.22,.07,z);const a=z+s*1.15;traco(b,branco,x,a-s*.4,x,a+s*.25,.07,.09);for(const u of [-.22,.22])traco(b,branco,x+u,a+s*.02,x,a+s*.36,.07,.08)}
  return {}},
 estacionamento(m,p){const {t}=m,b=caixas(t),n=p.vagas,W=n*2.6+.4,x0=-n*1.3,azul=0x1e88e5
  b(asfalto,0,0,0,W,.04,5.6);graos(t,asfalto,Math.min(800,n*90),-W/2+.1,W/2-.1,-2.7,2.7,.0405)
  b(azul,x0+1.3,.04,0,2.4,.012,5);for(let i=0;i<=n;i++)b(branco,x0+i*2.6,.04,0,.12,i<2?.014:.01,5)
  // Cadeirante pintado na vaga reservada.
  const c=x0+1.3,y=.059;aro(t,branco,c-.08,.052,.25,.34,.43,.007);t.disco(branco,c+.02,.052,-.65,.14,.007,14)
  for(const [a,z,e,f] of [[0,-.45,0,.25],[0,.2,.45,.2],[.45,.2,.62,.75],[.62,.75,.82,.68],[0,-.18,.36,-.18]])traco(b,branco,c+a,z,c+e,f,y,.11)
  for(let i=0;i<n;i++){const x=x0+1.3+i*2.6
   // Batente de roda com listras e parafusos.
   b(0x2b2d31,x,.04,-2.28,1.7,.09,.16);for(const u of [-.66,-.22,.22,.66]){b(amarelo,x+u,.043,-2.28,.2,.09,.165);t.disco(grafite,x+u*.8,.133,-2.28,.022,.008,6)}
   const k=sorteio(i,9);t.disco(tom(asfalto,.6),x+(k-.5)*.6,.0395,.5+k*.6,.18+.12*k,.0015,10)}
  return {}},
 entrada_metro(m,p){const {t}=m,b=caixas(t),esc=tinta(0x455a64,.45,.3),vd=tinta(0xb3e5fc,.08,.1,.32),verm=tinta(0xe53935,.4,.1)
  // Poço escuro e degraus que escurecem descendo; os dois primeiros na altura antiga.
  b(0x1b1b1f,0,0,-.2,3,.02,4.4)
  for(let k=0;k<8;k++){const z=2-k*.5,c=tom(0xa5a5a5,1-k*.11),h=k<2?.06-k*.03:.024-k*.0004;b(c,0,h-.012,z,2.9,.012,.46);b(tom(amarelo,1-k*.11),0,h,z+.2,2.9,.003,.06)}
  for(const s of [-1,1]){const x=s*1.6
   // Mureta com capa de granito, montantes, vidro e corrimão com suportes.
   b(concreto,x,0,0,.22,.9,5);b(0x5d6066,x,.9,0,.3,.07,5.08);for(let z=-2.2;z<2.4;z+=1.1)b(tom(concreto,.82),x-s*.113,.02,z,.006,.86,.02)
   for(let z=-2.44;z<2.5;z+=1.22)b(esc,x,.97,z,.09,1.63,.09);for(let z=-1.83;z<2;z+=1.22){b(vd,x,1.04,z,.02,1.42,1.1);b(aco,x,1.72,z,.03,.03,1.12)}
   t.talo(aco,[[s*1.38,.95,2.5],[s*1.38,.95,1.9],[s*1.38,.62,-2.2]],.035,.035,8);for(const [y,z] of [[.93,2.2],[.82,.6],[.67,-1.5]])t.talo(grafite,[[s*1.5,y-.1,z],[s*1.38,y,z]],.014,.014,5)}
  t.talo(aco,[[0,0,2.2],[0,.92,2.2],[0,.62,-1.8],[0,0,-1.8]],.035,.035,8)
  // Cobertura com vigas, forro, calhas e lâmpadas.
  b(esc,0,2.66,0,3.5,.05,5.1);for(let z=-2.1;z<2.4;z+=.7)b(tom(0x455a64,1.3),0,2.71,z,3.4,.025,.08);for(const x of [-1.7,1.7])b(grafite,x,2.58,0,.12,.14,5.15);for(const z of [-2.5,2.5])b(grafite,0,2.56,z,3.4,.14,.1)
  for(const x of [-.8,.8])b(brilho(0xfff4d0,.8),x,2.63,0,.14,.03,3.6);b(esc,0,2.2,2.5,2.2,.36,.07)
  // Totem com o M dos dois lados.
  t.torno(esc,[[.16,0],[.16,.05],[.06,.08],[.06,3.2]],{n:10,x:2,z:2.6});b(verm,2,3.2,2.6,.8,.8,.1);b(branco,2,3.26,2.6,.68,.68,.11);b(verm,2,3.3,2.6,.6,.6,.12)
  for(const z of [2.53,2.67])for(const s of [-1,1]){b(branco,2+s*.19,3.38,z,.09,.44,.012);t.talo(branco,[[2+s*.19,3.8,z],[2,3.52,z]],.05,.05,4)}
  return {rotulos:[['METRÔ',0xffffff,0,2.38,2.545,1.6,.3]]}},
 plataforma_trem(m,p){const {t}=m,b=caixas(t),L=p.comprimento,est=tinta(0x546e7a,.45,.3),telha=0x78909c
  // Plataforma em placas com borda saliente, faixa amarela e piso de alerta; topo em 1,0.
  b(0x9a9a95,-.08,0,0,3.7,.86,L);for(let z=-L/2+1;z<L/2;z+=2.4){b(0x7f807c,1.772,.04,z,.006,.8,.03);b(preto,1.774,.3,z+1.2,.006,.16,.3)}
  b(concreto,0,.86,0,4,.13,L);placas((c,x,y,z,w,h,d)=>y>.9&&b(c,x,y,z,w,h,d),calc,-.25,1,3.5,L,.7,.8);b(tom(calc,.74),-.25,.985,0,3.5,.006,L)
  b(branco,1.93,.99,0,.14,.011,L);b(amarelo,1.7,.99,0,.3,.011,L);for(let z=-L/2+.15;z<L/2;z+=.2)for(const x of [1.62,1.78])t.disco(tom(amarelo,.85),x,1,z,.04,.012,6)
  for(let z=-L/2+3;z<L/2;z+=6){
   // Coluna com chapa de base e mãos-francesas.
   b(grafite,-1,1,z,.34,.03,.34);for(const u of [-.12,.12])for(const v of [-.12,.12])t.disco(aco,-1+u,1.03,z+v,.02,.015,6);t.torno(est,[[.11,1.02],[.09,1.2],[.09,3.86]],{n:10,x:-1,z})
   for(const e of [-1.6,1.4])t.talo(est,[[-1,3.3,z],[-1+e*.7,3.84,z]],.04,.04,6);b(est,0,3.84,z,4.4,.16,.14)
   // Banco de ripas sem encosto, assento em 1,45.
   for(let i=0;i<4;i++)b(tom(0xb98a55,.92+.05*i),-1.66+i*.107,1.41,z+1.5,.095,.04,1.6);for(const u of [-.68,.68]){b(grafite,-1.5,1.37,z+1.5+u,.44,.04,.06);for(const x of [-1.66,-1.34])b(grafite,x,1,z+1.5+u,.05,.37,.05)}
   t.torno(0x2e7d32,[[0,1.05],[.15,1.05],[.18,1.62],[.15,1.64],[0,1.6]],{n:10,x:-1.65,z:z+3.7});aro(t,grafite,-1.65,1.62,z+3.7,.15,.19,.04,12)}
  // Cobertura: telha metálica ondulada, terças, testeira e calha; luminárias.
  b(telha,0,4.07,0,4.6,.05,L);for(let x=-2.15;x<=2.2;x+=.43)b(tom(telha,1.15),x,4.12,0,.14,.035,L);for(const x of [-1.9,0,1.9])b(est,x,4,0,.1,.07,L)
  for(const s of [-1,1]){b(tom(telha,.7),s*2.3,3.94,0,.06,.22,L);for(let z=-L/2+1.5;z<L/2;z+=3)b(brilho(0xfff4d0,.8),s*.8,3.95,z,.16,.05,1.2)}
  // Placa da estação e relógio pendurados.
  const zs=-L/2+6;for(const u of [-.7,.7])t.talo(aco,[[.3,4,zs+u],[.3,3.35,zs+u]],.015,.015,5);b(0x1565c0,.3,2.9,zs,.08,.45,1.8);b(branco,.3,2.94,zs,.085,.03,1.7)
  t.em(.3,3.45,zs+3.6,()=>{t.disco(grafite,0,-.07,0,.3,.14,20);for(const s of [-1,1]){t.disco(branco,0,s*.071-.002,0,.26,.004,20);b(preto,.07,s*.076-.002,0,.16,.004,.025);b(preto,0,s*.078-.002,-.09,.02,.004,.2)}},0,0,pi/2);t.talo(aco,[[.3,4,zs+3.6],[.3,3.72,zs+3.6]],.02,.02,6)
  return {}},
 faixa_pedestre(m,p){const {t}=m,b=caixas(t),W=p.largura,L=p.comprimento,n=Math.round(L/.8),tinta_=0xf5f5f5
  for(let i=0;i<n;i++){const z=-L/2+.4+i*.8
   // Tinta aplicada em três passadas, com as pontas irregulares e gasta onde os pneus passam.
   for(let k=0;k<3;k++){const d=W/3,e=k===1?0:.035*sorteio(i,k+2);b(tom(tinta_,k===1?.97:1),-d+k*d+(k-1)*-e/2,.005,z,d-e,.012,.45)}
   for(let j=0;j<12;j++){const x=(sorteio(i*13+j,1)-.5)*(W-.1),u=z+(sorteio(i*13+j,2)-.5)*.4,r=.012+.025*sorteio(j,i+3),y=.0176;t.tri(0x9b9da0,[x-r,y,u],[x,y,u+r*.6],[x+r,y,u]);t.tri(0x9b9da0,[x-r,y,u],[x+r,y,u],[x,y,u-r*.8])}}
  // Tachas refletivas nas duas laterais.
  for(const s of [-1,1])for(let i=0;i<=n;i++){const x=s*(W/2+.14),z=-L/2+i*L/n;b(amarelo,x,0,z,.11,.016,.11);b(brilho(0xffffff,.3),x,.004,z,.114,.008,.05)}
  return {}},
 trilho(m,p){const {t}=m,b=caixas(t),L=p.comprimento,mad=0x6d4c41,trl=tinta(0x90a4ae,.3,.7),fer=tinta(0x7a5a48,.6,.4),brita=[0x8b8880,0x9d9a93,0x77756f]
  // Lastro de brita em talude.
  t.placa(0x807d76,[[-1.75,0],[1.75,0],[1.45,.05],[-1.45,.05]],L+.3)
  for(let i=0;i<Math.min(900,Math.round(L*26));i++){const x=(sorteio(i,1)-.5)*3.1,z=(sorteio(i,2)-.5)*L,r=.03+.035*sorteio(i,3);t.bola(brita[i%3],x,.05,z,r,r*.6,r,{q:0,rugas:.3,semente:i})}
  // Dormentes de madeira com placa de apoio e pregos.
  for(let z=-L/2;z<=L/2;z+=.7){const c=tom(mad,.85+.3*sorteio(Math.round(z*10),4));b(c,0,0,z,2.6,.12,.25);for(const s of [-1,1]){b(tom(c,.7),s*1.301,.02,z,.004,.08,.012);b(fer,s*.72,.12,z,.3,.014,.17);for(const e of [-.11,.11])t.disco(grafite,s*.72+e,.134,z,.022,.018,6)}}
  // Trilho com patim, alma e boleto; topo em 0,24.
  for(const s of [-1,1]){const x=s*.72;t.em(x,0,0,()=>{t.placa(fer,[[-.07,.132],[.07,.132],[.07,.145],[.016,.16],[.016,.198],[-.016,.198],[-.016,.16],[-.07,.145]],L);t.placa(trl,[[-.037,.198],[.037,.198],[.037,.232],[.026,.24],[-.026,.24],[-.037,.232]],L)})
   // Talas de junção parafusadas.
   for(let z=-L/2+6;z<L/2-1;z+=12){for(const e of [-1,1]){b(grafite,x+e*.025,.155,z,.016,.045,.6);for(const u of [-.22,-.08,.08,.22])b(aco,x+e*.038,.165,z+u,.012,.024,.024)}b(preto,x,.2,z,.078,.041,.012)}}
  return {}},
 rua_reta(m,p){const {t}=m,b=caixas(t),L=p.length,rw=p.lanes*p.laneWidth,sw=p.sidewalk
  b(asfalto,0,0,0,rw,.06,L);graos(t,asfalto,Math.min(1200,Math.round(L*rw*5)),-rw/2+.4,rw/2-.4,-L/2,L/2,.0603)
  // Trilhas de pneu gastas.
  for(let i=0;i<p.lanes;i++){const x=-rw/2+(i+.5)*p.laneWidth;for(const s of [-.8,.8])b(tom(asfalto,.9),x+s,.0595,0,.38,.0012,L)}
  for(const sx of [-1,1]){meioFio(b,sx*(rw/2+.125),.2,-L/2,L/2,.25)
   if(sw>0){const x=sx*(rw/2+.25+sw/2);placas(b,calc,x,.2,sw,L,.55,.6)}
   // Sarjeta, linha de borda, tachas e bocas de lobo.
   b(0x8d8f93,sx*(rw/2-.11),.059,0,.22,.0025,L);b(branco,sx*(rw/2-.3),.06,0,.12,.012,L)
   for(let z=-L/2+2;z<L/2;z+=4)b(brilho(sx>0?0xffffff:0xffc53d,.3),sx*(rw/2-.43),.06,z,.09,.018,.09)
   for(let z=-L/2+4;z<L/2-1;z+=10){grelha(b,sx*(rw/2-.14),.062,z);b(preto,sx*(rw/2+.001),.08,z,.006,.08,.6)}}
  if(p.lanes>=4){for(const x of [-.12,.12])b(amarelo,x,.06,0,.1,.012,L);for(const sx of [-1,1])for(let z=-L/2+1;z<L/2-1;z+=4)b(branco,sx*p.laneWidth,.06,z,.12,.012,2)}
  else for(let z=-L/2+1;z<L/2-1;z+=4)b(amarelo,0,.06,z,.14,.012,2)
  tampa(t,b,rw*.22,.063,L*.27)
  if(p.crosswalk)for(let x=-rw/2+.6;x<rw/2-.3;x+=.9)b(branco,x,.06,0,.5,.014,3)
  return {}},
 cruzamento(m,p){const {t}=m,b=caixas(t),rw=p.lanes*3.5,A=p.arm,off=rw/2+.25,h=rw/2
  b(asfalto,0,0,0,rw,.06,A*2+rw);for(const s of [-1,1])b(asfalto,s*(h+A/2),0,0,A,.06,rw)
  graos(t,asfalto,700,-h,h,-h-A,h+A,.0603);for(const s of [-1,1])graos(t,asfalto,250,s*h,s*(h+A),-h,h,.0603,7+s)
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const nq=Math.max(2,Math.round(A/.8)),q=A/nq;b(tom(calc,.74),sx*(off+A/2),0,sz*(off+A/2),A,.19,A)
   for(let i=0;i<nq;i++)for(let j=0;j<nq;j++)b(tom(calc,.94+.1*sorteio(i*7+j,sx+2*sz+5)),sx*(off+(i+.5)*q),.19,sz*(off+(j+.5)*q),q-.014,.01,q-.014)
   meioFio(b,sx*(h+.125),.2,sz>0?off+.0:-off-A,sz>0?off+A:-off,.25)
   for(let i=0,n=Math.round(A),d=A/n;i<n;i++)b(tom(fio,i%2?1:.93),sx*(off+(i+.5)*d),0,sz*(h+.125),d-.012,.2,.25)
   b(fio,sx*(h+.125),0,sz*(h+.125),.25,.2,.25)
   // Piso tátil de alerta na boca das faixas e bueiro na esquina.
   for(const [x,z,w,d] of [[off+.35,h+1.8,.5,1.6],[h+1.8,off+.35,1.6,.5]]){b(amarelo,sx*x,.1992,sz*z,w,.0022,d);for(let i=0;i<w/.16-.5;i++)for(let j=0;j<d/.16-.5;j++)t.disco(tom(amarelo,.85),sx*x-w/2+.09+i*.16,.2,sz*z-d/2+.09+j*.16,.035,.006,6)}
   grelha(b,sx*(h-.14),.062,sz*(h+.4))}
  for(const s of [-1,1]){
   for(let x=-h+.6;x<h-.3;x+=.9){b(branco,x,.06,s*(h+1.8),.5,.014,2.6);b(branco,s*(h+1.8),.06,x,2.6,.014,.5)}
   // Linha de retenção antes de cada faixa, na mão de quem chega.
   b(branco,s*h/2,.06,s*(h+3.45),h-.3,.012,.35);b(branco,s*(h+3.45),.06,-s*h/2,.35,.012,h-.3)
   for(let k=0;k<2;k++){const o=h+4+k*4;b(amarelo,0,.06,s*(o+1),.14,.012,2);b(amarelo,s*(o+1),.06,0,2,.012,.14)}}
  tampa(t,b,-h*.3,.063,h*.35)
  return {}},
}

import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {roda,aco,acoE,grafite,borracha,branco} from './objects.js'
import {vidro,giraZ,arco} from './household.js'
import {sn,cs,preto,cromo,cano,creme} from './cenario.js'
import {casca,elipse} from './viagem.js'
import {perfil} from './canteiro.js'
import {faixas} from './aparelhos.js'
import {pneu} from './patio.js'

// Aviação: mesmas medidas, pivôs, parâmetros e animações dos modelos antigos. Nariz e frente para +Z.
const corte=0x4a5761,vidroE=tinta(0x1c3346,.08,.2),cinza=tinta(0xb9c3ca,.34,.25),escuro=0x2a3137
// Asa, estabilizador e sharklet: aerofólio extrudado entre estações [envergadura, altura, bordo de ataque, bordo de fuga, espessura].
const AERO=[[0,0],[.07,.75],[.3,1],[.65,.62],[1,.05],[.65,-.2],[.3,-.42],[.07,-.45]]
const asa=(t,c,borda,E,s=1)=>{const S=E.map(([x,y,f,r,h])=>AERO.map(([u,v])=>[s*x,y+h*v,f+(r-f)*u]))
  for(let k=1;k<S.length;k++)for(let i=0;i<8;i++){const j=(i+1)%8,q=i===0||i===7?borda:c;t.tri(q,S[k-1][i],S[k-1][j],S[k][j],1);t.tri(q,S[k-1][i],S[k][j],S[k][i],1)}
  for(const A of [S[0],S.at(-1)])for(let i=1;i<7;i++)t.tri(c,A[0],A[i],A[i+1],1)}
// Painel solto sobre a asa (flap, aileron, spoiler): acompanha a flecha e o diedro, com a junta aparente.
const painel=(t,c,s,a,b)=>{const P=([x,y,z,w],d)=>[s*x,y,z-w*d];t.tri(c,P(a,0),P(b,0),P(b,1),1);t.tri(c,P(a,0),P(b,1),P(a,1),1);cano(t,escuro,.022,P(a,0),P(b,0));cano(t,escuro,.018,P(a,0),P(a,1));cano(t,escuro,.018,P(b,0),P(b,1))}
// Contorno de porta acompanhando a curva da fuselagem.
const porta=(t,c,R,yc,s,z0,z1,a0,a1,r=.025)=>{const P=(a,z)=>[s*R*1.004*cs(a),yc+R*1.004*sn(a),z],arc=z=>Array.from({length:6},(_,i)=>P(a0+(a1-a0)*i/5,z));t.talo(c,[...arc(z0),...arc(z1).reverse(),P(a0,z0)],r,r,4)
  const a=a0+(a1-a0)*.45;t.em(...P(a,(z0+z1)/2),()=>t.caixa(c,0,0,0,.05,.07,.28,.01),0,0,s*a)}
const luzNav=(t,cor,x,y,z,r=.09)=>t.bola(brilho(cor,2),x,y,z,r,r,r*1.6,{q:1})
// Bocal do turbofan: carenagem, lábio polido, duto escuro, pás, cone e escape.
const turbina=(t,x,y,z,len,r,cor,fx)=>giraZ(t,x,y,z,()=>{const L=len
  t.torno(cor,[[r*.73,0],[r*.87,L*.2],[r,L*.45],[r,L*.84],[r*.95,L*.95]],{n:28});t.torno(aco,[[r*.95,L*.95],[r*.9,L],[r*.82,L*.99],[r*.8,L*.95]],{n:28});t.torno(fx,[[r*1.004,L*.48],[r*1.004,L*.56]],{n:28})
  t.torno(tinta(0x39444d,.5),[[r*.8,L*.95],[r*.77,L*.8],[0,L*.8]],{n:28});roda(20,a=>t.em(cs(a)*r*.44,L*.84,sn(a)*r*.44,()=>t.caixa(cinza,0,0,0,r*.58,.02,r*.13,0,.55),0,-a));t.torno(aco,[[r*.24,L*.83],[r*.14,L*.93],[0,L*.99]],{n:16});t.talo(0xf4f3ee,arco(9,r*.13,0,pi*1.6,(a,b)=>[a,L*.93,b]),r*.015,r*.015,4)
  t.torno(escuro,[[0,.01],[r*.73,0]],{n:28});t.torno(tinta(0x7d878f,.35,.4),[[r*.4,-L*.14],[r*.55,0]],{n:22});t.torno(0x4a535b,[[0,-L*.32],[r*.28,-L*.1],[r*.3,0]],{n:16})})
// Perna do trem de pouso com pneu duplo, amortecedor, braço e porta aberta.
const perna=(t,x,z,R,w,meia,topo,s=1)=>{for(const d of [-1,1])t.em(x+d*meia,R,z,()=>pneu(t,0,R,w,aco,true,d));cano(t,aco,R*.11,[x-meia,R,z],[x+meia,R,z]);cano(t,cromo,R*.16,[x,R,z],[x,R+(topo-R)*.45,z]);cano(t,cinza,R*.26,[x,R+(topo-R)*.4,z],[x,topo,z]);cano(t,acoE,R*.08,[x,R+(topo-R)*.35,z],[x,topo*.95,z-R*1.5]);t.caixa(cinza,x+s*(meia+w*.8),topo*.72,z,.05,topo*.5,R*2.2,.015);luzNav(t,0xfff4d0,x,topo*.7,z+R*.35,R*.12)}
// Avião de passageiros. G descreve a silhueta; C as tintas.
const jato=(t,C,G)=>{const {R,yc,zn,zt}=G,N=24,c=tinta(C.fus,.3),barriga=tinta(tom(C.fus,.86),.34),fx=tinta(C.faixa,.32),fx2=tinta(C.faixa2,.32),rad=tinta(tom(C.fus,.8),.4)
  const nariz=[[0,.08,-.125],[.125,.3,-.11],[.4,.52,-.08],[.65,.68,-.05],[1.2,.86,-.022],[2.05,.98,0],[2.55,1,0]].map(([d,k,y])=>[zn-d*R,k,y]),cauda=[[5.2,1,0],[3.7,.9,.075],[2.2,.65,.275],[.95,.4,.475],[.2,.18,.575],[0,.06,.59]].map(([d,k,y])=>[zt+d*R,k,y])
  const S=[...nariz,...cauda].reverse().map(([z,k,y])=>({z,p:elipse(N,R*k,R*k,yc+y*R)})),vidraca=S.findIndex(q=>q.z===nariz[4][0])
  casca(t,S,(k,j)=>{const a=(j+1)*2*pi/N-pi/2,al=sn(a),jan=k===vidraca&&al>.3&&al<.9;return jan?vidroE:al<-.55?barriga:k<2?rad:c})
  // Para-brisa: moldura e montantes sobre as facetas de vidro.
  const Q=(k,a)=>{const s=S[k],r=(s.p[0][0]**2+(s.p[0][1]-s.p.reduce((n,p)=>n+p[1],0)/N)**2)**.5*1.006,y=s.p.reduce((n,p)=>n+p[1],0)/N;return [cs(a)*r,y+sn(a)*r,s.z]}
  for(const g of [20,48,90,132,160]){const a=g*pi/180;cano(t,branco,R*.018,Q(vidraca,a),Q(vidraca+1,a))}
  // Faixas, janelas em fila, portas, saídas de emergência e porões.
  for(const s of [-1,1]){for(const [a,h,cor] of [[-.175,.2,fx],[-.31,.12,fx2]])t.em(s*R*1.002*cs(a),yc+R*1.002*sn(a),(zn+zt)/2+G.fz,()=>t.caixa(cor,0,0,0,.03,h*R/2,G.fl,0),0,0,s*a)
    for(let i=0;i<G.jn;i++){const z=G.j0+i*G.jp,a=.19;t.em(s*R*cs(a),yc+R*sn(a),z,()=>{t.bola(cinza,0,0,0,.035,.21,.15,{q:1});t.bola(vidroE,s*.014,0,0,.035,.16,.105,{q:1})},0,0,s*a)}
    for(const z of G.portas)porta(t,escuro,R,yc,s,z-.45,z+.45,-.39,.42)
    for(const z of G.saidas)porta(t,acoE,R,yc,s,z-.28,z+.28,-.05,.38,.016)
    for(const z of G.poroes)porta(t,acoE,R,yc,s,z-1,z+1,-.95,-.55,.018)}
  for(let i=0;i<3;i++)t.caixa(escuro,0,yc+R*.995,zn-R*3.2-i*R*2.7,.04,R*(.19+.02*i),R*.16,.01);for(const z of [G.asa[0][2]*.3,-R*2.4])t.caixa(acoE,0,yc-R*1.04,z,.035,R*.14,R*.14,.008)
  luzNav(t,0xff3020,0,yc+R*1.03,-R*1.5);luzNav(t,0xff3020,0,yc-R*1.02,R*1.5);luzNav(t,0xffffff,0,yc+R*.59,zt-.02,.07)
  t.bola(cinza,0,yc-R*.78,G.asa[0][2]-R*2.2,R*.95,R*.36,R*3,{q:2})
  // Asas com flap, aileron, spoiler, carenagens dos trilhos, sharklet e luz de navegação.
  const [A,B,D]=G.asa,at=(u,d)=>{const [p,q]=u<=B[0]?[A,B]:[B,D],k=(u-p[0])/(q[0]-p[0]),m=i=>p[i]+(q[i]-p[i])*k,f=m(2),r=m(3),co=f-r;return [u,m(1)+m(4)*.72,r+co*d,co*d]}
  for(const s of [-1,1]){asa(t,cinza,aco,G.asa,s)
    for(const [u0,u1,d] of [[A[0]+.6,B[0]-.15,.26],[B[0]+.15,D[0]*.66,.27],[D[0]*.69,D[0]*.93,.25]]){const P=u=>{const q=at(u,d);return [q[0],q[1],q[2],q[3]+.04]};painel(t,tinta(0x9fabb4,.4,.2),s,P(u0),P(u1))}
    for(const [u0,u1] of [[B[0]+.3,B[0]+D[0]*.13],[B[0]+D[0]*.15,B[0]+D[0]*.28]]){const P=u=>{const q=at(u,.5);return [q[0],q[1]+.015,q[2],q[3]*.14]};painel(t,tinta(0xaab5bd,.4,.2),s,P(u0),P(u1))}
    for(const u of [D[0]*.28,D[0]*.45,D[0]*.62]){const q=at(u,0),h=at(u,.5);t.bola(cinza,s*u,q[1]-h[3]*.14-.12,q[2]+.15,R*.08,R*.09,R*.55,{q:1})}
    const [x,y,f,r]=D,ht=G.shark
    asa(t,fx,fx2,[[x-.02,y,f,r,D[4]],[x+.32,y+ht*.4,f-(f-r)*.45,r-.25,.05],[x+.55,y+ht,r+.05,r-.5,.02]],s)
    luzNav(t,s>0?0xff2030:0x20ff80,s*(x+.04),y,f+.02);luzNav(t,0xffffff,s*(x+.03),y,r)
    asa(t,cinza,aco,G.estab,s)
    painel(t,tinta(0x9fabb4,.4,.2),s,[G.estab[0][0]+.5,G.estab[0][1]+G.estab[0][4]*.8,G.estab[0][3]+1,1],[G.estab[1][0]-.3,G.estab[1][1]+G.estab[1][4]+.03,G.estab[1][3]+.45,.45])
    const E=G.motor,q=at(E.x,.85);turbina(t,s*E.x,E.y,E.z,E.len,E.r,tinta(C.motor,.3),fx2)
    perfil(t,cinza,s*E.x,E.r*.22,[[E.z+E.len*.8,E.y+E.r*.9],[q[2]+.4,q[1]-.05],[q[2]-R*.9,q[1]-.15],[E.z,E.y+E.r*.6]])}
  // Deriva com leme e marca.
  const F=G.deriva;perfil(t,fx,0,R*.15,F);for(const s of [-1,1]){const x=s*R*.083,[p0,p1,p2,p3]=F,P=(a,b,k,d=0)=>[x,a[1]+(b[1]-a[1])*k,a[0]+(b[0]-a[0])*k+d]
    cano(t,escuro,.025,P(p0,p1,.04,(p3[0]-p0[0])*.32),P(p3,p2,.04,(p0[0]-p3[0])*.62));const m=[x,(p0[1]*.55+p1[1]*.45),(p0[0]+p2[0])/2+R*.25];t.em(...m,()=>{t.anel(branco,R*.55,R*.07,{n:26,m:5});t.disco(fx2,0,-.015,0,R*.36,.03,22)},0,0,pi/2);for(let i=0;i<3;i++)cano(t,fx2,R*.035,[x,m[1]-R*(.75+.16*i),m[2]+R*(.7-.1*i)],[x,m[1]-R*(.55+.16*i),m[2]-R*(.9+.1*i)])}
  if(G.trem){const g=G.trem;perna(t,0,g.nz,g.nr,g.nr*.55,g.nr*.6,yc-R*.75);for(const s of [-1,1])perna(t,s*g.mx,g.mz,g.mr,g.mr*.5,g.mr*.6,at(g.mx,.5)[1]-.3,s)}}
const A320={R:2,yc:3.5,zn:17.6,zt:-21.4,fz:2.4,fl:20.2,j0:-9.2,jp:.8,jn:24,portas:[11.45,-10.35],saidas:[-1,.2],poroes:[7.5,-6.5],shark:2.3,
  asa:[[1.5,2.15,3.9,-2.9,.55],[6.3,2.45,1.5,-2.75,.36],[16.4,3.55,-4.1,-5.6,.12]],estab:[[.6,4.3,-16.6,-20.2,.22],[6.3,4.75,-20.8,-22.2,.07]],deriva:[[-13.6,4.9],[-19.6,11],[-21.6,11],[-20.4,4.9]],
  motor:{x:5.7,y:1.2,z:.3,len:3.9,r:1.1},trem:{nz:13.6,nr:.38,mx:3.8,mz:-1.2,mr:.58}}
const JATO={R:1.9,yc:3.6,zn:14.9,zt:-15.2,fz:1.2,fl:14.5,j0:-7,jp:.85,jn:19,portas:[9.6,-6.9],saidas:[-.6,.5],poroes:[6,-4.4],shark:1.8,
  asa:[[1.4,2.55,3,-3.2,.5],[5.8,2.85,.9,-3,.32],[14.2,3.7,-3.8,-5.2,.11]],estab:[[.6,4.3,-10.8,-13.9,.2],[5,4.65,-14,-15.2,.07]],deriva:[[-8.4,4.9],[-13.5,10.38],[-15.2,10.38],[-14.3,4.9]],
  motor:{x:5.4,y:1.6,z:-.4,len:3.4,r:.92},trem:{nz:9,nr:.5,mx:2.5,mz:-1,mr:.5}}
const comercial=voo=>(m,p)=>{jato(m.t,{fus:p.principal,faixa:p.faixa,faixa2:p.faixa2,motor:p.motor},voo?{...A320,trem:null}:A320);return {}}

export const AEROPORTO={
 aviao_comercial:comercial(false),
 aviao_comercial_voo:comercial(true),
 aviao_jato(m,p){jato(m.t,{fus:p.cor,faixa:p.faixa,faixa2:tom(p.faixa,1.35),motor:p.cor},JATO);return {}},
 aviao_pequeno(m,p){const {t}=m,c=tinta(p.cor,.3),cb=tinta(tom(p.cor,.82),.34),fx=tinta(0xe53935,.32),N=16
  // Monomotor de asa alta com montantes, trem fixo carenado e hélice.
  const S=[[-3.3,.06,.09,1.5],[-2.4,.19,.26,1.45],[-1.2,.38,.45,1.46],[-.35,.54,.66,1.53],[.75,.58,.74,1.56],[1.55,.55,.6,1.43],[2.3,.48,.52,1.36],[2.85,.36,.4,1.35]].map(([z,rx,ry,y])=>({z,p:elipse(N,rx,ry,y,.8)}))
  casca(t,S,(k,j)=>{const al=sn((j+1)*2*pi/N-pi/2);return (k===3&&al>.15&&al<.85)||(k===4&&al>.3)?vidroE:al<-.6?cb:al>-.35&&al<-.02?fx:c})
  for(const s of [-1,1]){cano(t,branco,.022,[s*.39,2.02,-.35],[s*.44,2.12,.75]);cano(t,branco,.02,[s*.56,1.62,.15],[s*.45,2.15,.15])
    t.talo(escuro,[[s*.57,.98,-.2],[s*.57,1.72,-.2],[s*.57,1.74,.68],[s*.59,.98,.68],[s*.57,.98,-.2]],.009,.009,4);t.caixa(cromo,s*.6,1.42,-.08,.02,.035,.12,.005)
    asa(t,c,fx,[[.1,2.15,1.3,-.15,.13],[2.8,2.2,1.3,-.15,.11],[4.45,2.27,1.2,.05,.07]],s);luzNav(t,s>0?0xff2030:0x20ff80,s*4.47,2.27,1.1,.04)
    painel(t,cb,s,[.75,2.26,.25,.4],[2.3,2.29,.25,.4]);painel(t,cb,s,[2.4,2.29,.25,.4],[4.1,2.33,.3,.3])
    t.caixa(fx,s*4.44,2.27,.62,.08,.09,1.2,.03);cano(t,branco,.035,[s*.45,1.0,.5],[s*2.3,2.14,.55]);cano(t,aco,.04,[s*.35,.9,.35],[s*1,.34,.3])
    t.em(s*1,.3,.3,()=>pneu(t,0,.3,.15,aco,true,s));t.bola(c,s*1,.43,.3,.13,.17,.4,{q:2})
    asa(t,c,fx,[[.06,1.52,-2.45,-3.3,.07],[1.5,1.56,-2.75,-3.3,.04]],s);painel(t,cb,s,[.2,1.57,-2.95,.3],[1.4,1.6,-3.05,.22])
    for(let i=0;i<3;i++)t.caixa(escuro,s*.5,1.25+i*.08,2.15,.02,.025,.34,0);cano(t,acoE,.035,[s*.18,.95,2.2],[s*.22,.72,1.95])}
  perfil(t,fx,0,.08,[[-2.2,1.6],[-2.95,2.8],[-3.35,2.8],[-3.3,1.55]]);for(const s of [-1,1])cano(t,escuro,.008,[s*.045,1.6,-2.92],[s*.045,2.72,-3.05]);luzNav(t,0xff3020,0,2.8,-3.15,.04)
  cano(t,aco,.035,[0,1,2.25],[0,.24,2.4]);t.em(0,.22,2.4,()=>pneu(t,0,.22,.11,aco,true,1));t.bola(c,0,.33,2.4,.09,.12,.3,{q:2})
  cano(t,acoE,.012,[0,2.27,.1],[0,2.55,-.1]);for(const x of [-.18,.18])t.bola(escuro,x,1.3,2.84,.11,.08,.03,{q:1});t.bola(brilho(0xfff4d0,1.4),0,1.08,2.8,.07,.05,.03,{q:1})
  const h=m.parte(0,1.35,3.0),q=h.t;giraZ(q,0,0,-.08,()=>q.torno(cromo,[[.17,0],[.15,.08],[.09,.17],[0,.22]],{n:18}));for(const d of [0,pi])q.em(0,0,0,()=>{q.talo(escuro,[[0,.1,0],[0,.3,0]],.045,.035,8);q.em(0,.53,0,()=>q.caixa(escuro,0,0,0,.14,.62,.025,.01),0,.35);q.em(0,.86,0,()=>q.caixa(0xf2c230,0,0,0,.13,.08,.027,.008),0,.35)},0,0,d)
  return {mexem:[h.g],update:k=>{h.g.rotation.z=k*40}}},
 balao(m,p){const b=m.parte(0,0,0),{t}=b,c=tinta(p.cor,.55),c2=tinta(p.cor2,.55),N=36
  // Envelope em 12 gomos abaulados, fitas de carga, boca, queimador e cesto de vime.
  const P=[[.78,2.75],[1.35,3.35],[2.15,4.25],[2.85,5.3],[3.18,6.35],[3.15,7.45],[2.7,8.55],[1.85,9.35],[.85,9.75],[0,9.86]],Q=(i,j)=>{const a=i*2*pi/N,k=1+.055*Math.abs(sn(a*6))**.6;return [cs(a)*P[j][0]*k,P[j][1],sn(a)*P[j][0]*k]}
  for(let i=0;i<N;i++)for(let j=0;j<P.length-1;j++){const g=Math.floor(i/3)%2,k=j===4?1-g:g,q=k?c:c2,d=j<3?1:0;t.tri(q,Q(i,j),Q(i,j+1),Q(i+1,j),d);if(j<P.length-2)t.tri(q,Q(i+1,j),Q(i,j+1),Q(i+1,j+1),d)}
  for(let g=0;g<12;g++)t.talo(tom(p.cor,.6),P.map((_,j)=>Q(g*3,j)),.022,.012,4);t.anel(escuro,.8,.04,{n:30}); t.em(0,2.75,0,()=>t.anel(escuro,.8,.04,{n:30}));t.disco(c2,0,9.83,0,.3,.07,18)
  const vime=[tinta(0xb98a55,.8),tinta(0x8d6540,.8)],couro=tinta(0x5a3826,.6)
  t.caixa(vime[1],0,.05,0,1.36,.1,1.36,.02);roda(4,a=>t.em(0,0,0,()=>{for(let y=0;y<8;y++)for(let i=0;i<8;i++)t.caixa(vime[(i+y)%2],-.585+i*.167,.14+y*.108,.66+((i+y)%2)*.012,.172,.104,.07,.022);for(let i=0;i<9;i++)t.caixa(vime[1],-.67+i*.1675,.52,.652,.025,.9,.025,.006);t.caixa(couro,0,.07,.685,1.38,.12,.035,.012);for(const x of [-.3,.3]){t.caixa(escuro,x,.55,.712,.2,.05,.02,.008)}},0,a))
  t.talo(couro,[[-.66,.99,-.66],[.66,.99,-.66],[.66,.99,.66],[-.66,.99,.66],[-.66,.99,-.66]],.065,.065,8)
  for(const x of [-.58,.58])for(const z of [-.58,.58]){cano(t,couro,.04,[x,.98,z],[x*.36,2.32,z*.36]);cano(t,escuro,.011,[x*.36,2.32,z*.36],[x*1.3*.74,2.76,z*1.3*.74]);t.talo(tinta(0xc62828,.4),[[x*.6,.1,z*.6],[x*.6,.78,z*.6]],.14,.14,12);t.disco(acoE,x*.6,.78,z*.6,.09,.07,10);cano(t,preto,.012,[x*.6,.85,z*.6],[x*.2,2.3,z*.2])}
  for(const s of [-1,1])for(const z of [-.35,.35]){cano(t,creme,.008,[s*.72,.98,z],[s*.8,.62,z]);t.bola(tinta(0xc2a878,.9),s*.82,.48,z,.11,.17,.11,{q:1,rugas:.1,semente:z>0?3:7})}
  t.em(0,2.34,0,()=>t.anel(aco,.24,.028,{n:20}));for(const x of [-.1,.1]){t.torno(acoE,[[.06,0],[.085,.05],[.085,.2],[.07,.22]],{n:14,x,y:2.24});t.em(x,2.3,0,()=>t.anel(cromo,.09,.012,{n:14}))}
  const f=m.parte(0,2.5,0,b.g);f.t.torno(brilho(0xff7a1a,1.6,.85),[[.07,0],[.21,.18],[.13,.42],[0,.68]],{n:12,gomos:5,amp:.3});f.t.torno(brilho(0xffe08a,2.2),[[.05,0],[.11,.14],[0,.42]],{n:10})
  const up=k=>{b.g.position.y=sn(k*.8)*.15;f.g.scale.y=.8+.3*Math.abs(sn(k*9))};return {mexem:[b.g,f.g],update:up,inicio:()=>up(0)}},
 mala_viagem(m,p){const {t}=m,cor=tinta(p.principal,.28,.1),fr=tinta(p.friso,.32,.1),m2=tinta(0xc8d0d6,.25,.6),e=tinta(0x1c2227,.55)
  // Casco em duas metades com nervuras, zíper, cantoneiras, cadeado, etiqueta, alça telescópica e rodas duplas.
  t.caixa(e,0,.355,0,.397,.566,.212,.047);for(const s of [-1,1]){t.caixa(cor,0,.356,.069*s,.416,.579,.121,.052);for(let i=-2;i<=2;i++){t.caixa(fr,i*.062,.35,.129*s,.026,.45,.02,.009);t.caixa(tinta(p.principal,.18,.2),i*.062-.007,.35,.1405*s,.004,.42,.002,0)}for(const x of [-1,1])for(const y of [.096,.615])t.caixa(e,x*.175,y,s*.108,.07,.06,.052,.022)}
  for(const z of [-.008,.008]){for(let y=.11;y<.61;y+=.013)for(const x of [-.209,.209])t.caixa(m2,x,y,z,.004,.006,.006,0);for(let x=-.17;x<.175;x+=.013)t.caixa(m2,x,.647,z,.006,.004,.006,0)}
  for(const x of [-.214,.214]){t.caixa(e,x,.45,0,.012,.15,.042,.005);for(const y of [.39,.51])t.caixa(e,x*.97,y,0,.02,.03,.05,.008)}for(const y of [.2,.3])for(const z of [-.05,.05])t.disco(e,.21,y,z,.012,.012,10)
  t.caixa(e,.208,.56,.0,.016,.075,.052,.008);for(let i=0;i<3;i++)t.caixa(m2,.218,.538+i*.021,0,.005,.014,.03,.002);cano(t,m2,.004,[.214,.61,.008],[.214,.65,.008]);t.caixa(cor,.214,.665,.008,.008,.028,.016,.003)
  t.caixa(e,0,.652,.035,.16,.022,.04,.01);for(const x of [-.075,.075])t.caixa(e,x,.645,.035,.024,.02,.048,.008);for(const x of [-1,1]){t.caixa(e,.095*x,.65,-.074,.045,.026,.05,.009);t.caixa(e,.16*x,.118,.115,.05,.054,.022,.008)}
  t.caixa(m2,0,.5,.1405,.09,.026,.004,.002);for(let i=0;i<5;i++)t.caixa(e,-.028+i*.014,.5,.143,.007,.012,.002,0)
  cano(t,e,.004,[.08,.645,.04],[.11,.6,.14]);t.em(.11,.55,.155,()=>{t.caixa(tinta(0xf2b632,.5),0,0,0,.075,.103,.009,.004);t.caixa(0xfff5ce,0,-.009,.006,.064,.052,.003,0);for(let i=0;i<8;i++)t.caixa(preto,-.026+.0072*i,-.012,.009,.002+i%3*.0012,.028,.001,0);t.disco(e,0,.043,0,.008,.012,10)},0,0,-.29)
  const rodas=[];for(const x of [-1,1])for(const z of [-1,1]){t.caixa(e,x*.164,.064,z*.089,.043,.024,.053,.006);t.caixa(e,x*.164,.047,z*.089,.012,.03,.022,.004);const w=m.parte(.164*x,.032,.089*z);w.g.userData.wheelRadius=.032;const q=w.t;for(const d of [-.013,.013]){q.em(d,0,0,()=>{q.torno(borracha,[[.018,-.008],[.03,-.008],[.032,-.004],[.032,.004],[.03,.008],[.018,.008]],{n:16});q.torno(m2,[[0,-.009],[.019,-.009],[.019,.009],[0,.009]],{n:16});roda(3,a=>q.disco(e,cs(a)*.011,-.0095,sn(a)*.011,.004,.019,6))},0,0,-pi/2)}cano(q,m2,.006,[-.022,0,0],[.022,0,0]);rodas.push(w.g)}
  const alca=m.parte(0,.66,-.074),q=alca.t,hastes=[-1,1].map(s=>{const h=m.parte(.095*s,-.15,0,alca.g);h.t.caixa(m2,0,0,0,.017,.3,.019,.006);return h.g});q.caixa(e,0,0,0,.241,.037,.04,.014);q.caixa(borracha,0,-.012,0,.13,.03,.046,.012);q.caixa(m2,0,.018,0,.059,.008,.018,.003)
  const ajustar=h=>{const y=Math.max(.67,Math.min(1.5,h)),k=Math.max(.1,(y-.65)/.3);alca.g.position.y=y;for(const o of hastes){o.scale.y=k;o.position.y=-.15*k}},set=v=>{alca.g.position.y=.69+.27*v;for(const o of hastes){o.scale.y=1;o.position.y=-.15}}
  return {setProgress:set,ajustarAlca:ajustar,som:'ziper',mexem:[alca.g,...rodas],inicio:()=>set(p.alca??1)}},
 cabine_aviao(m,p){const {t}=m,banco=tinta(p.principal,.75),b2=tinta(tom(p.principal,.78),.75),par=tinta(0xeceff1,.5),teto=tinta(0xf7f8f8,.55),met=tinta(0x8d989f,.35,.4),e=tinta(0x3b464e,.5)
  // Corredor, janelas ovais com persiana, bagageiros com trinco, painel de leitura e 10 fileiras de 3+3.
  t.caixa(0x6b7f8c,0,.03,-.1,4,.06,9,.008);t.caixa(tinta(0x32408f,.9),0,.066,-.1,.62,.012,9,0);for(const x of [-.33,.33])t.caixa(brilho(0x9ad8ff,.9),x,.073,-.1,.018,.006,8.9,0);for(let z=3.9;z>-4.5;z-=.425)for(const x of [-.13,.13])t.caixa(0x46549f,x,.073,z,.07,.002,.07,0,0,pi/4)
  // Corte de maquete: sem teto e com a parede de +X na altura do braço, para a câmera ver dentro.
  t.caixa(par,2.06,.375,-.1,.12,.75,9,.02);t.caixa(corte,2.06,.765,-.1,.13,.03,9,.005);t.caixa(corte,-2.06,2.315,-.1,.13,.03,9,.005);t.caixa(corte,0,2.435,-4.65,4.24,.03,.11,.005);t.caixa(corte,-2.06,1.15,4.41,.13,2.3,.02,.004);t.caixa(corte,2.06,.375,4.41,.13,.75,.02,.004)
  t.caixa(tinta(0xcdd5da,.5),1.99,.35,-.1,.02,.5,9,0)
  for(const s of [-1]){t.caixa(par,s*2.06,1.15,-.1,.12,2.3,9,.02);t.caixa(tinta(0xcdd5da,.5),s*1.99,.35,-.1,.02,.5,9,0)
    for(let i=0;i<10;i++){const z=3.45-i*.85;t.em(s*1.993,1.2,z,()=>{t.bola(tinta(0xb9c4cb,.4),0,0,0,.028,.3,.22,{q:2});t.bola(brilho(0xbfe6ff,.8),-s*.014,0,0,.028,.235,.16,{q:2});t.caixa(teto,-s*.032,.2-(i*7%3)*.05,0,.012,.11,.27,.004);t.caixa(met,-s*.04,.145-(i*7%3)*.05,0,.012,.014,.07,.002)})}
    t.caixa(teto,s*1.62,2.04,-.1,.75,.42,9,.09);for(let i=0;i<8;i++){const z=3.8-i*1.11;t.caixa(tinta(0xbcc5cb,.45),s*1.238,2.04,z-.55,.008,.38,.014,0);t.caixa(met,s*1.232,1.9,z,.02,.035,.2,.008)}
    t.caixa(par,s*1.6,1.81,-.1,.7,.05,9,.01);for(let i=0;i<10;i++){const z=3.5-i*.85;for(let k=0;k<3;k++){t.disco(brilho(0xfff2cc,1.1),s*(1.38+k*.14),1.772,z+.12,.03,.012,10);t.disco(met,s*(1.38+k*.14),1.768,z-.08,.038,.016,10)}t.caixa(brilho(0xffeb3b,1.6),s*1.27,1.77,z,.05,.016,.11,.004)}
    t.caixa(brilho(0x8fc8ff,.9),s*1.22,2.27,-.1,.03,.02,8.8,0)}
  const assentos=[]
  for(let i=0;i<10;i++){const z=3.52-i*.85;for(const s of [-1,1]){const cx=s*1.1
      for(let k=0;k<3;k++)assentos.push({nome:'p'+(i+1)+'ABCDEF'[(s+1)*1.5+k],pos:[cx+(k-1)*.5,.44,z+.02],giro:0,pes:.07,tipo:'poltrona',joelho:.3})
      t.caixa(met,cx,.1,z,1.46,.05,.05,.01);for(const d of [-.58,.58]){t.caixa(met,cx+d,.19,z+.1,.04,.26,.05,.008);t.caixa(met,cx+d,.19,z-.14,.04,.26,.05,.008);t.caixa(met,cx+d,.07,z,.05,.025,.5,.005)}t.caixa(e,cx,.28,z-.02,1.5,.06,.44,.015)
      for(let k=0;k<3;k++){const x=cx+(k-1)*.5;t.caixa(banco,x,.37,z+.02,.45,.13,.47,.045);t.caixa(b2,x,.375,z+.256,.4,.08,.012,.004);t.em(x,.42,z-.25,()=>{t.caixa(banco,0,.37,0,.45,.74,.12,.045);t.caixa(b2,0,.31,.064,.26,.42,.012,.004);t.caixa(banco,0,.82,.012,.32,.2,.11,.045);for(const d of [-.17,.17])t.caixa(b2,d,.82,.035,.045,.19,.11,.018);t.caixa(branco,0,.84,.07,.28,.13,.012,.004)
          t.caixa(e,0,.42,-.066,.42,.66,.012,.006);t.caixa(tinta(0xd7dde1,.45),0,.34,-.08,.36,.24,.016,.006);t.caixa(met,0,.475,-.09,.05,.035,.012,.003);t.caixa(vidroE,0,.62,-.078,.22,.14,.008,.003);t.caixa(b2,0,.14,-.08,.34,.13,.02,.008)},-.09)
        t.caixa(preto,x,.44,z+.03,.3,.008,.05,0);t.caixa(cromo,x,.446,z+.03,.07,.012,.055,.004)}
      for(const d of [-.75,-.25,.25,.75]){t.caixa(e,cx+d,.56,z-.02,.055,.055,.4,.018);t.caixa(met,cx+d,.46,z-.16,.035,.18,.05,.006)}}}
  t.caixa(tinta(0xcfd8dc,.5),0,1.21,-4.65,4.24,2.42,.1,.01);t.caixa(tinta(0x90a4ae,.45),0,1.01,-4.59,.7,1.9,.03,.01);for(const x of [-.37,.37])t.caixa(met,x,1.01,-4.575,.035,1.92,.02,.004);t.caixa(cromo,.22,1,-4.565,.05,.16,.03,.01);t.caixa(brilho(0xff5340,1.2),-.2,1.5,-4.568,.12,.05,.008,.002);for(let i=0;i<4;i++)t.caixa(e,0,.24+i*.05,-4.57,.4,.018,.008,0)
  t.caixa(brilho(0x2e7d32,1),0,2.095,-4.575,.5,.15,.03,.008);for(const s of [-1,1]){t.caixa(e,s*1.3,1.3,-4.59,.5,.7,.02,.01);t.caixa(tinta(0xc62828,.4),s*.55,.55,-4.56,.13,.42,.13,.04)}
  return {assentos,rotulos:[['SAÍDA',0xffffff,0,2.095,-4.555,.4,.1]]}},
 cockpit_aviao(m,p){const {t}=m,couro=tinta(p.principal,.7),c2=tinta(tom(p.principal,.75),.7),par=tinta(0xdfe4e7,.55),pn=tinta(0x2b353c,.55),pn2=tinta(0x1d252b,.6),met=tinta(0x9aa5ac,.35,.45)
  // Painel com telas e instrumentos, teto de chaves, manches, manetes, pedais, para-brisa e duas poltronas com cinto.
  t.caixa(0x37474f,0,.03,.2,2.6,.06,2.6,.01);for(let i=0;i<9;i++)t.caixa(0x2b373e,0,.062,-.9+i*.27,2.5,.004,.025,0)
  t.caixa(corte,0,2.015,-1.1,2.7,.03,.11,.005);t.caixa(tinta(0xcfd8dc,.55),0,1,-1.1,2.7,2,.1,.02);t.caixa(tinta(0x8e9ba3,.5),.62,.95,-1.04,.7,1.8,.02,.01);t.caixa(cromo,.36,.95,-1.02,.05,.14,.03,.01);for(let i=0;i<20;i++)t.disco(preto,-.95+(i%5)*.12,1.2+Math.floor(i/5)*.13,-1.045,.028,.012,10)
  t.caixa(corte,1.3,1.115,.2,.11,.03,2.6,.005);t.caixa(corte,-1.3,2.035,.2,.11,.03,2.6,.005)
  for(const s of [-1,1]){t.caixa(par,s*1.3,.55,.2,.1,1.1,2.6,.015);t.caixa(pn,s*1.18,.62,.55,.2,.12,1.2,.02);for(let i=0;i<4;i++)t.disco(met,s*1.16,.68,.2+i*.14,.022,.04,8)
    if(s<0){t.caixa(par,s*1.3,1.87,.2,.1,.3,2.6,.015);for(const z of [-.55,.35,1.45])t.caixa(par,s*1.3,1.4,z,.1,.68,z>1?.1:.45,.015);t.caixa(vidro,s*1.3,1.4,.9,.02,.64,.95,.004);t.talo(grafite,[[s*1.24,1.1,.43],[s*1.24,1.72,.43],[s*1.24,1.72,1.38],[s*1.24,1.1,1.38],[s*1.24,1.1,.43]],.022,.022,6)
    t.talo(met,[[s*1.24,1,1.42],[s*1.18,2,1.3]],.03,.03,6)}
    }
  // Fundo do painel: caixas de aviônica, para o lado da câmera não ser uma placa lisa.
  for(let i=0;i<6;i++){const x=-1+i*.4;t.caixa(acoE,x,.63,1.42,.32,.26,.03,.01);for(const d of [-.08,.08])t.caixa(cromo,x+d,.63,1.442,.02,.14,.015,.004);t.caixa(brilho(i%3?0x39d353:0xffa000,1.4),x,.73,1.44,.03,.02,.006,0)}
  t.caixa(pn,0,.63,1.24,2.4,.36,.34,.04);t.caixa(pn2,0,1.085,1.24,2.42,.05,.24,.02);t.caixa(pn2,0,1.12,1.12,1,.08,.1,.015);for(let i=0;i<9;i++){const x=-.4+i*.1;t.disco(met,x,1.155,1.09,.02,.028,10);t.caixa(brilho(i%3?0x39d353:0xffa726,1.3),x,1.12,1.066,.05,.025,.006,0)}
  for(const s of [-1,1])cano(t,met,.025,[s*1.1,.06,1.3],[s*1.1,.47,1.3])
  const tela=(x,tipo)=>t.em(x,.9,1.04,()=>{t.caixa(met,0,0,.012,.44,.34,.02,.01);t.caixa(preto,0,0,0,.4,.3,.012,.004)
      const z=-.01
      if(tipo===0){t.caixa(brilho(0x2f9fe0,1),0,.065,z,.3,.12,.004,0);t.caixa(brilho(0x8a5a2c,1),0,-.06,z,.3,.12,.004,0);t.caixa(brilho(0xffffff,1.4),0,.003,z-.003,.3,.008,.002,0);for(const d of [-1,1])t.caixa(brilho(0xffdd33,1.6),d*.065,0,z-.005,.06,.014,.002,0);for(let i=1;i<4;i++)for(const k of [-1,1])t.caixa(brilho(0xffffff,1),0,k*i*.032,z-.003,.02+i%2*.04,.005,.002,0);for(const d of [-.175,.175])for(let i=0;i<9;i++)t.caixa(brilho(0xdfe7ea,1),d,-.12+i*.03,z,.02,.006,.002,0)}
      else if(tipo===1){t.talo(brilho(0xffffff,1),arco(14,.13,0,pi,(a,b)=>[a,-.06+b,z]),.004,.004,4);for(let i=0;i<7;i++){const a=i*pi/6;cano(t,brilho(0xffffff,1),.003,[cs(a)*.13,-.06+sn(a)*.13,z],[cs(a)*.108,-.06+sn(a)*.108,z])}t.talo(brilho(0xff4df0,1.4),[[0,-.06,z],[-.02,.01,z],[.05,.05,z],[.06,.11,z]],.004,.004,4);t.placa(brilho(0xffdd33,1.6),[[-.022,-.09],[0,-.05],[.022,-.09]],.002);for(const [a,b] of [[-.08,.01],[.09,-.01],[.02,.085]])t.disco(brilho(0x39d353,1.4),a,b,z,.008,.004,8)}
      else{for(const d of [-.085,.085])for(const y of [.055,-.065]){t.em(d,y,z,()=>{t.talo(brilho(0x39d353,1.2),arco(14,.052,-pi*.2,pi*1.2,(a,b)=>[-a,b,0]),.005,.005,4);cano(t,brilho(0xffffff,1.4),.004,[0,0,0],[.03*(d>0?1:.6),.032,0]);t.caixa(brilho(0xffa726,1),0,-.028,0,.05,.014,.002,0)})}}
      for(const d of [-.17,-.06,.05,.16])t.disco(met,d,-.168,0,.014,.016,8)},.436)
  ;[-.78,-.26,.26,.78].forEach((x,i)=>tela(x,[0,1,2,0][i]))
  for(const x of [-.55,.55])cano(t,met,.025,[x,1.99,-1.06],[x,1.99,-.6])
  t.em(0,1.82,-.66,()=>t.em(0,-1.91,-.6,()=>{t.caixa(pn2,0,1.91,.6,1.2,.08,.8,.02);for(let i=0;i<7;i++)for(let j=0;j<5;j++){const x=-.48+i*.16,z=.3+j*.15;t.caixa(pn,x,1.868,z,.13,.008,.11,.003);t.disco(met,x-.025,1.85,z,.014,.02,8);t.caixa((i+j*3)%7?cromo:brilho((i*j)%2?0xffa000:0x39d353,1.6),x+.03,1.858,z,.028,.014,.028,.004)}}),-1.1)
  t.bola(brilho(0xe53935,2),-1.21,1.87,1.25,.045,.045,.045,{q:1});t.caixa(grafite,-1.245,1.87,1.25,.02,.12,.12,.008)
  t.caixa(0x424b52,0,.36,.6,.28,.6,.5,.03);for(const x of [-.06,.06]){cano(t,met,.018,[x,.62,.66],[x,.86,.5]);t.caixa(grafite,x,.885,.49,.075,.06,.07,.018);t.caixa(brilho(0xffffff,.8),x,.918,.49,.03,.006,.04,0)}for(const x of [-.152,.152])t.em(x,.56,.68,()=>{t.disco(preto,0,-.012,0,.09,.024,18);for(let i=0;i<6;i++)t.caixa(branco,cs(i)*.07,0,sn(i)*.07,.012,.028,.012,0)},0,0,pi/2);for(let i=0;i<8;i++)t.disco(cromo,-.08+(i%4)*.053,.66,.4+Math.floor(i/4)*.06,.012,.018,8)
  for(const s of [-1,1]){const x=s*.62;cano(t,grafite,.03,[x,.06,.85],[x,.8,.66]);t.talo(preto,[[x-.2,1,.6],[x-.21,.86,.61],[x-.09,.8,.63],[x+.09,.8,.63],[x+.21,.86,.61],[x+.2,1,.6]],.028,.028,8);t.disco(met,x,.79,.6,.04,.05,10);for(const d of [-.13,.13]){t.em(s*.62+d,.22,1.04,()=>{t.caixa(met,0,0,0,.11,.16,.025,.01);for(let i=0;i<3;i++)t.caixa(preto,0,-.045+i*.045,-.015,.09,.012,.006,0)},.3)}
    const q=s*.62;t.caixa(met,q,.13,.14,.24,.14,.3,.02);for(const d of [-.14,.14])t.caixa(grafite,q+d,.07,.18,.05,.03,.7,.005)
    t.caixa(couro,q,.34,.15,.55,.18,.52,.07);t.caixa(c2,q,.438,.17,.32,.02,.42,.006);for(const d of [-.23,.23])t.caixa(couro,q+d,.43,.15,.1,.1,.5,.045)
    t.em(q,.42,-.12,()=>{t.caixa(couro,0,.45,0,.55,.86,.13,.06);t.caixa(c2,0,.4,.07,.32,.62,.02,.006);for(const d of [-.23,.23])t.caixa(couro,d,.42,.05,.1,.72,.13,.045);t.caixa(couro,0,1.02,.01,.3,.2,.12,.05);for(const d of [-.05,.05])cano(t,met,.012,[d,.86,0],[d,.94,0]);for(const d of [-.1,.1]){t.caixa(preto,d,.45,.09,.05,.72,.008,0);t.caixa(cromo,d*.55,.12,.097,.05,.06,.012,.004)}},-.08)
    for(const d of [-.3,.3]){t.caixa(grafite,q+d,.66,.08,.06,.05,.42,.018);t.caixa(met,q+d,.54,-.06,.035,.2,.05,.006)}}
  return {assentos:[-1,1].map(s=>({nome:s<0?'comandante':'copiloto',pos:[s*.62,.45,.12],giro:0,pes:.06,tipo:'poltrona',joelho:.34,motorista:true}))}},
 escada_embarque(m,p){const {t}=m,c=tinta(p.principal,.35),ce=tinta(tom(p.principal,.78),.4),met=tinta(0x97a2a9,.35,.45),br=tinta(0xeceff1,.45)
  // Caminhão baixo com cabine sob a plataforma, escada de 12 degraus com corrimãos, hidráulico e sapatas.
  t.caixa(br,0,.45,-.6,1.5,.4,5.6,.06);for(const s of [-1,1]){t.caixa(tinta(0x455a64,.5),s*.9,.34,-.5,.22,.14,2.5,.03);faixas(t,s*.99,.45,-.5,.03,.06,1);for(const z of [1.4,-2.4]){t.em(s*.875,.38,z,()=>pneu(t,0,.38,.25,aco,true,s));perfil(t,br,s*.9,.26,[[z-.56,.5],[z-.42,.82],[z+.42,.82],[z+.56,.5],[z+.44,.5],[z+.32,.72],[z-.32,.72],[z-.44,.5]])}
    for(const z of [-3.05,.35]){cano(t,cromo,.045,[s*.82,.06,z],[s*.82,.42,z]);t.disco(grafite,s*.82,0,z,.14,.06,14);t.caixa(c,s*.72,.42,z,.3,.12,.14,.02)}}
  t.caixa(c,0,1,1.4,1.9,.9,1.3,.12);t.caixa(vidroE,0,1.13,2.055,1.68,.46,.02,.006);t.caixa(c,0,1.13,2.07,.05,.48,.012,.004);for(const s of [-1,1]){t.caixa(vidroE,s*.955,1.13,1.45,.02,.44,.8,.006);t.talo(escuro,[[s*.965,.62,1.0],[s*.965,1.4,1.0],[s*.965,1.4,1.9],[s*.965,.62,1.9],[s*.965,.62,1.0]],.011,.011,4);t.caixa(cromo,s*.975,.82,1.12,.02,.04,.14,.008);cano(t,grafite,.015,[s*.95,1.2,1.95],[s*1.0,1.25,2.12]);t.caixa(grafite,s*1.0,1.2,2.14,.05,.24,.14,.02)
    t.bola(brilho(0xfff4d0,1.5),s*.7,.68,2.07,.11,.08,.03,{q:2});t.bola(brilho(0xff9800,1.4),s*.87,.68,2.06,.05,.06,.025,{q:1});cano(t,cromo,.007,[s*.3,.9,2.078],[s*.6,1.1,2.078])}
  t.caixa(grafite,0,.55,2.12,1.92,.2,.22,.04);for(let i=0;i<5;i++)t.caixa(preto,0,.76+i*.035,2.06,.6,.014,.012,0);t.caixa(creme,0,.55,2.235,.44,.12,.01,.004)
  for(let i=0;i<12;i++){const y=.7+i*.188,z=-3.25+i*.36;t.caixa(met,0,y,z,1.14,.05,.33,.008);t.caixa(0xf2c230,0,y+.02,z-.15,1.14,.025,.035,.004);for(let k=0;k<3;k++)t.caixa(acoE,0,y+.028,z-.04+k*.07,1.02,.008,.022,0);t.caixa(tinta(0x6c777e,.5),0,y-.095,z+.165,1.14,.14,.015,.003)}
  for(const s of [-1,1]){perfil(t,c,s*.61,.08,[[-3.52,.5],[-3.28,.82],[.9,3.0],[.9,2.52],[-2.9,.5]])
    const R=(u,h)=>[s*.62,.69+u*2.07+h,-3.3+u*3.96];cano(t,cromo,.028,R(0,.98),R(1,.92));cano(t,met,.016,R(0,.55),R(1,.52));for(let i=0;i<=5;i++)cano(t,met,.022,R(i/5,0),R(i/5,.98-.012*i))
    cano(t,grafite,.075,[s*.42,.6,-1.3],[s*.42,1.3,-.5]);cano(t,cromo,.045,[s*.42,1.28,-.53],[s*.42,1.85,.1])
    for(const z of [.85,1.3,1.75])cano(t,met,.022,[s*.68,2.72,z],[s*.68,3.65,z]);cano(t,cromo,.028,[s*.62,3.61,.66],[s*.68,3.65,.85]);cano(t,cromo,.028,[s*.68,3.65,.85],[s*.68,3.65,1.75]);cano(t,met,.016,[s*.68,3.2,.85],[s*.68,3.2,1.75]);t.caixa(c,s*.68,2.79,1.3,.05,.14,.92,.012)
    cano(t,ce,.06,[s*.55,1.45,1.15],[s*.55,2.66,1.15]);cano(t,cromo,.04,[s*.3,1.45,1.7],[s*.55,2.66,1.2])}
  t.caixa(met,0,2.71,1.3,1.4,.08,.9,.012);for(let i=0;i<7;i++)t.caixa(acoE,0,2.753,.92+i*.12,1.28,.006,.025,0);t.caixa(borracha,0,2.7,1.82,1.44,.16,.14,.06);faixas(t,0,2.6,1.762,1.4,.08,10)
  t.disco(grafite,.55,1.45,1.9,.09,.04,12);t.bola(brilho(0xffa000,2),.55,1.54,1.9,.07,.09,.07,{q:1})
  return {}},
 raio_x_aeroporto(m,p){const {t}=m,c=tinta(p.principal,.35,.15),inox=tinta(0xc4ccd1,.28,.55),e=tinta(0x46545d,.45,.2),lona=tinta(0x37474f,.8),vd=tinta(0x90caf9,.08,.05,.28),cort=tinta(0x6b7780,.8)
  // Esteira com roletes, túnel com frente envidraçada e cortinas de chumbo, mala lá dentro, monitor com a imagem e pórtico.
  for(const x of [-1.65,-.6,.6,1.65])for(const z of [-.3,.3]){t.caixa(e,x,.2,z,.08,.4,.08,.012);t.disco(borracha,x,0,z,.055,.035,10)}t.caixa(c,0,.52,0,3.6,.3,.75,.035);for(const x of [-1.15,1.15])for(let i=0;i<6;i++)t.caixa(e,x-.25+i*.1,.5,.378,.04,.14,.006,0);faixas(t,0,.39,.377,.9,.05,8)
  t.caixa(lona,0,.705,0,3.4,.07,.62,.012);for(let x=-1.6;x<1.65;x+=.2)t.caixa(0x262f35,x,.743,0,.012,.004,.62,0);for(const x of [-1.74,1.74])giraZ(t,x,.69,-.33,()=>t.disco(inox,0,0,0,.055,.66,14));for(const z of [-.345,.345])for(const x of [-1.25,1.25])t.caixa(inox,x,.755,z,1.1,.06,.035,.008)
  t.caixa(c,0,1.12,-.44,1.4,.8,.12,.02);t.caixa(c,0,1.6,0,1.4,.2,1,.06);t.caixa(tinta(0xfbc02d,.45),0,1.5,0,1.43,.06,1.03,.012);for(const s of [-1,1]){t.caixa(c,s*.66,1.12,.45,.1,.8,.08,.02);for(let i=0;i<8;i++)t.caixa(cort,s*.72,1.1,-.34+i*.097,.018,.7,.085,.006)}
  t.caixa(vd,0,1.11,.46,1.22,.76,.02,.004);t.caixa(inox,0,.76,.47,1.4,.05,.05,.01);t.caixa(c,0,1.76,-.05,1,.14,.7,.04);for(let i=0;i<9;i++)t.caixa(e,-.32+i*.08,1.835,-.05,.035,.008,.5,0)
  t.caixa(brilho(0x7c4dff,1.2),0,1.47,.05,.9,.012,.06,0);t.caixa(tinta(0x7e3f98,.4),.05,.9,0,.62,.28,.34,.06);for(const x of [-.12,.22])t.caixa(grafite,x,.9,.175,.05,.29,.012,.004);t.talo(grafite,[[-.07,1.03,0],[-.06,1.1,0],[.17,1.1,0],[.18,1.03,0]],.018,.018,6)
  t.bola(brilho(0x43a047,2.2),.55,1.75,.34,.045,.045,.045,{q:1});t.disco(e,.55,1.7,.34,.05,.03,12);t.disco(0xfbc02d,-.66,1.7,.3,.08,.035,14);t.disco(brilho(0xe53935,.8),-.66,1.735,.3,.05,.04,14)
  t.em(-1.45,.745,0,()=>{t.caixa(tinta(0x9e9e9e,.6),0,.012,0,.5,.024,.38,.004);for(const z of [-.18,.18])t.caixa(0xb0b6ba,0,.05,z,.5,.075,.022,.008);for(const x of [-.24,.24])t.caixa(0xb0b6ba,x,.05,0,.022,.075,.36,.008);for(const z of [-.08,.02]){t.caixa(0x6d4c41,-.1,.045,z,.2,.045,.08,.022);t.caixa(0x4e342e,-.15,.078,z,.09,.04,.075,.018)}t.caixa(preto,.11,.033,-.07,.08,.012,.15,.004);t.anel(cromo,.035,.007,{n:14});t.caixa(preto,.1,.04,.09,.16,.025,.05,.01)})
  cano(t,e,.025,[1.25,0,.75],[1.25,1.22,.75]);t.disco(e,1.25,0,.75,.13,.025,16);t.em(1.25,1.4,.75,()=>{t.caixa(grafite,0,0,0,.58,.4,.05,.015);t.caixa(brilho(0x0d2740,.8),0,0,.027,.52,.34,.004,0);t.caixa(brilho(0xff9a2e,1),-.05,-.01,.031,.3,.18,.003,.03);t.caixa(brilho(0x2f8fff,1.2),-.09,.01,.034,.1,.07,.002,.015);t.caixa(brilho(0x39d353,1.2),.02,-.035,.034,.15,.04,.002,.008);t.talo(brilho(0xffc070,1),[[-.14,.08,.033],[-.11,.12,.033],[0,.12,.033],[.02,.08,.033]],.007,.007,4);t.disco(brilho(0x2f8fff,1.4),.15,.05,.031,.04,.004,10);for(let i=0;i<4;i++)t.caixa(brilho(0xdfe7ea,1),.19,-.04-i*.028,.031,.08,.008,.002,0)},0,-.35)
  t.em(1.25,1.12,.9,()=>{t.caixa(grafite,0,0,0,.42,.022,.15,.006);for(let i=0;i<8;i++)for(let j=0;j<3;j++)t.caixa(0xb0bec5,-.16+i*.045,.014,-.045+j*.042,.032,.008,.028,0)},.15,-.35)
  for(const x of [2.2,3.2]){t.caixa(tinta(0xcfd8dc,.4),x,1.05,0,.18,2.1,.5,.05);t.caixa(e,x,.04,0,.24,.08,.58,.015);for(const z of [-.253,.253])t.caixa(brilho(x<2.7?0xe53935:0x43a047,1.4),x,1.3,z,.035,1.1,.008,.003);for(let i=0;i<6;i++)t.disco(e,x+(x<2.7?.09:-.09),.35+i*.3,0,.025,.012,8);t.bola(brilho(x<2.7?0xe53935:0x43a047,2),x,1.9,.27,.035,.035,.035,{q:1})}
  t.caixa(tinta(0xb0bec5,.4),2.7,2.21,0,1.18,.22,.5,.05);t.caixa(preto,2.7,2.21,.253,.42,.12,.008,.002);for(let i=0;i<5;i++)t.caixa(brilho(i<4?0x39d353:0xffa000,1.6),2.56+i*.07,2.21,.259,.045,.06,.004,0);t.caixa(lona,2.7,.012,0,.82,.024,.7,.006)
  return {}}
}

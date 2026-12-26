import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {aco,acoE,grafite} from './objects.js'
import {sn,cs,preto,sorteio,cromo} from './cenario.js'

// Canteiro de obras. Mesmas medidas e parâmetros dos modelos antigos.
// Caixa viva de 12 triângulos, como em obra.js.
const Q=[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]]
const cx=(t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>t.em(x,y,z,()=>{const a=w/2,b=h/2,e=d/2,P=[[-a,-b,-e],[a,-b,-e],[a,b,-e],[-a,b,-e],[-a,-b,e],[a,-b,e],[a,b,e],[-a,b,e]];for(const [i,j,k,l] of Q){t.tri(c,P[i],P[j],P[k]);t.tri(c,P[i],P[k],P[l])}},rx,ry,rz)
const barra=(t,c,a,b,r,n=5)=>t.talo(c,[a,b],r,r,n)
const porca=(t,x,y,z,r=.02,ry=0,c=grafite)=>t.em(x,y,z,()=>t.torno(c,[[r,0],[r*.8,r*.6],[0,r*.7]],{n:6}),pi/2,ry)
const madeira=0xb98a55,concreto=0xb9b9b4,amarelo=0xf2c230,vermelho=0xd9473a

export const L2_CANTEIRO={
 tapume(m,p){const {t}=m,L=p.comprimento,n=Math.max(1,Math.round(L/1.1)),v=L/n,verde=tinta(0x2e7d32,.55,.15)
  // Chapas trapezoidais parafusadas em duas travessas.
  for(let i=0;i<n;i++){const x=-L/2+(i+.5)*v,c=tinta(tom(0x2e7d32,.92+.16*sorteio(i)),.55,.15);cx(t,c,x,1.13,0,v-.016,2.14,.03)
   for(let k=0;k<5;k++)cx(t,c,x-v/2+(k+.5)*v/5,1.13,.024,v/11,2.14,.02);for(const y of [.35,1.95])for(const s of [-.4,.4])porca(t,x+s*v,y,.036,.018,0,aco)}
  cx(t,tom(0x2e7d32,.7),0,2.215,0,L,.035,.07);for(const y of [.35,1.95])cx(t,madeira,0,y,-.055,L,.09,.07)
  // Mourões com mão francesa e sapata de concreto.
  const k=Math.max(2,Math.round(L/2.2)+1);for(let i=0;i<k;i++){const x=-L/2+.06+i*(L-.12)/(k-1);cx(t,0x6a4526,x,1.17,-.14,.1,2.34,.1);barra(t,0x8a6238,[x,1.5,-.18],[x,.06,-.75],.04,4);for(const z of [-.14,-.75])cx(t,concreto,x,.05,z,.26,.1,.24)}
  // Placa da obra e faixa zebrada.
  cx(t,0xf6f4ee,0,1.55,.05,2.3,.62,.025);cx(t,amarelo,0,1.89,.05,2.3,.07,.03);for(const x of [-1.08,1.08])for(const y of [1.31,1.79])porca(t,x,y,.064,.02)
  for(let x=-L/2,i=0;x<L/2-.01;x+=.25,i++)cx(t,i%2?grafite:amarelo,x+Math.min(.25,L/2-x)/2,.17,.042,Math.min(.25,L/2-x),.16,.016)
  for(const x of [-L/2+.06,L/2-.06]){t.disco(grafite,x,2.34,-.14,.06,.04,8);t.bola(brilho(0xffa000,.75),x,2.43,-.14,.055,.065,.055,{q:1})}
  return {rotulos:[['OBRA',0x1d1e22,0,1.55,.066,1.5,.34]]}},
 pilha_madeira(m){const {t}=m,cor=[0xc49a5a,0xb38750,0xcda76a,0xa87c48]
  for(let k=0;k<5;k++){const y=k*.1;for(const z of [-1.05,0,1.05])cx(t,0x8a6238,0,y+.009,z,1.14,.018,.07)
   const n=5-(k%2);for(let i=0;i<n;i++){const s=i+k*7,x=-.44+i*.22+(k%2)*.11,c=cor[Math.floor(sorteio(s)*4)],dz=(sorteio(s,2)-.5)*.14,y1=y+.059,fim=dz+1.5
    cx(t,c,x,y1,dz,.2,.082,3)
    // Anéis do corte na ponta e veios no topo.
    for(const q of [1,-1]){const z=dz+q*1.501;for(const [w,h,f] of [[.15,.062,.8],[.1,.042,1.04],[.05,.022,.72]])cx(t,tom(c,f),x,y1,z+q*(1-w/.15)*.003,w,h,.002)}
    if(k===4){for(let j=0;j<3;j++)cx(t,tom(c,.82),x+(j-1)*.055+(sorteio(s,j+3)-.5)*.02,y1+.0415,dz+(sorteio(s,j+6)-.5)*1.2,.007,.002,.7+sorteio(s,j+9));t.disco(0x6a4526,x+.03,y1+.04,fim-.5-sorteio(s,4)*1.6,.022,.003,8)}}}
  // Cintas de amarração.
  for(const z of [-.55,.55]){for(const x of [-.556,.556])cx(t,grafite,x,.25,z,.008,.5,.05);cx(t,grafite,0,.503,z,1.12,.006,.05);cx(t,aco,.25,.51,z,.08,.014,.064)}
  return {}},
 pilha_tijolos(m,p){const {t}=m,N=Math.max(1,Math.round(p.rows))
  // Palete: tábuas em cima e embaixo sobre nove tocos.
  for(const x of [-.55,0,.55])for(const z of [-.4,0,.4])cx(t,0x8a6238,x,.055,z,.1,.07,.1);for(const z of [-.4,0,.4])cx(t,tom(madeira,.85),0,.01,z,1.2,.02,.1);for(let i=0;i<7;i++)cx(t,tom(madeira,.9+.2*sorteio(i)),-.525+i*.175,.105,0,.14,.03,.9)
  // Tijolo de oito furos: corpo, frisos e furos nas pontas.
  const tijolo=(x,y,z,s,ry=0)=>t.em(x,y,z,()=>{const c=tom(p.brick,.86+.26*sorteio(s));cx(t,c,0,.052,0,.29,.104,.28)
   for(const q of [1,-1]){for(let i=0;i<4;i++)for(const h of [.028,.076])cx(t,0x5a241a,-.102+i*.068,h,q*.1405,.046,.032,.002);for(const h of [.035,.068])cx(t,tom(c,.76),q*.1455,h,0,.002,.008,.27)}
   for(const h of [-.06,0,.06])cx(t,tom(c,.8),0,.1045,h,.28,.002,.008)},0,ry,0)
  for(let r=0;r<N;r++)for(let i=0;i<4;i++)for(let j=0;j<3;j++){const s=r*12+i*3+j;if(r===N-1&&(s%12===5||s%12>9))continue;tijolo(-.45+i*.3+(r%2)*.014,.12+r*.11,-.29+j*.29,s,(sorteio(s,3)-.5)*.05)}
  tijolo(.14,.12+(N-1)*.11,.0,91,.35)
  return {}},
 coluna_classica(m,p){const {t}=m,H=p.altura,c=0xeceae2,s=0xdad7cc,y0=.3,y1=H+.3
  // Plinto, toros da base, fuste canelado com êntase e capitel jônico de volutas.
  cx(t,s,0,.08,0,1.14,.16,1.14);t.torno(c,[[.52,.16],[.55,.2],[.52,.24],[.46,.25],[.46,.27],[.5,.29],[.48,.32],[0,.32]],{n:40})
  const h=H-.02;t.torno(c,[[.44,y0+.02],[.445,y0+h*.3],[.425,y0+h*.6],[.385,y0+h*.85],[.36,y1-.12]],{n:96,gomos:24,amp:.09})
  t.torno(c,[[.37,y1-.14],[.4,y1-.11],[.37,y1-.08],[.38,y1-.05],[.47,y1+.05],[0,y1+.05]],{n:40})
  cx(t,c,0,y1+.12,0,1,.14,.82)
  for(const q of [1,-1])for(const l of [-1,1]){const x=l*.47,y=y1+.04,z=q*.42
   t.em(x,y,z-q*.05,()=>t.disco(s,0,0,0,.17,.04,20),q*pi/2)
   const P=Array.from({length:34},(_,i)=>{const a=pi/2-l*i*.42,r=.155*(1-i/40);return [x+cs(a)*r,y+sn(a)*r,z+q*.012]});t.talo(c,P,.02,.008,5);t.bola(c,x,y,z+q*.012,.028,.028,.02,{q:1})}
  for(const l of [-1,1])barra(t,s,[l*.47,y1+.04,-.4],[l*.47,y1+.04,.4],.13,12)
  for(let i=-3;i<=3;i++)for(const q of [1,-1])t.bola(c,i*.085,y1+.05,q*.415,.028,.042,.024,{q:0})
  cx(t,s,0,y1+.225,0,1.08,.07,1.02);cx(t,c,0,y1+.305,0,1.14,.09,1.1)
  return {}},
 estrutura_metalica(m,p){const {t,parte}=m,n=Math.max(1,Math.round(p.vaos)),a=Math.max(1,Math.round(p.andares)),W=n*5,D=5,H=a*4,c=tinta(p.cor,.4,.45),e=tinta(tom(p.cor,.75),.45,.45),X=i=>-W/2+i*5,Z=[-D/2,D/2]
  // Pilares de perfil I sobre chapa de base chumbada.
  for(let i=0;i<=n;i++)for(const z of Z){const x=X(i);cx(t,concreto,x,.05,z,.62,.1,.62);cx(t,e,x,.115,z,.44,.03,.44);for(const u of [-.17,.17])for(const v of [-.17,.17]){t.disco(grafite,x+u,.13,z+v,.03,.04,6);barra(t,aco,[x+u,.17,z+v],[x+u,.21,z+v],.012)}
   cx(t,c,x,H/2+.13,z,.03,H-.26,.21);for(const v of [-.115,.115])cx(t,c,x,H/2+.13,z+v,.24,H-.26,.028);cx(t,e,x,H+.015,z,.3,.03,.3)
   // Chapas de ligação parafusadas em cada andar.
   for(let k=1;k<=a;k++){const y=k*4-.15,s=Math.sign(z);cx(t,e,x,y,z+s*.138,.2,.46,.018);for(const u of [-.06,.06])for(const v of [-.16,0,.16])porca(t,x+u,y+v,z+s*.147,.022,s<0?pi:0)}}
  const vigaX=(y,z)=>{cx(t,c,0,y,z,W,.26,.025);for(const v of [-.14,.14])cx(t,c,0,y+v,z,W,.025,.18)},vigaZ=(x,y)=>{cx(t,c,x,y,0,.025,.26,D);for(const v of [-.14,.14])cx(t,c,x,y+v,0,.16,.025,D)}
  for(let k=1;k<=a;k++){const y=k*4-.155;for(const z of Z)vigaX(y,z);for(let i=0;i<=n;i++)vigaZ(X(i),y);for(let i=0;i<n;i++)vigaZ(X(i)+2.5,y)}
  // Contraventamentos em X no fundo, com chapa no cruzamento e esticadores.
  for(let k=0;k<a;k++)for(let i=0;i<n;i++){const y0=k*4+.2,y1=k*4+3.7,x0=X(i)+.15,x1=X(i+1)-.15,z=-D/2;barra(t,0x90a4ae,[x0,y0,z],[x1,y1,z],.03);barra(t,0x90a4ae,[x1,y0,z],[x0,y1,z],.03);cx(t,e,(x0+x1)/2,(y0+y1)/2,z,.24,.24,.05,0,0,pi/4)}
  // Escada de acesso no primeiro vão.
  for(const z of [1.2,1.9])barra(t,amarelo,[X(0)+.4,.1,z],[X(0)+3.2,3.9,z],.06,4);for(let j=1;j<16;j++)cx(t,acoE,X(0)+.4+j*.175,.1+j*.2375,1.55,.26,.03,.7)
  return {}},
 telhado(m,p){const {t}=m,w=p.largura,d=p.profundidade,H=1.6,over=.4,y0=.05,a=Math.atan2(H,d/2),len=(d/2+over)/cs(a),yb=y0-over*Math.tan(a)*0,mad=0xb98a55,ripa=0x8a5f38
  const agua=(s,dist,off)=>[yb+sn(a)*dist-over*sn(a)*(1-0)+off*cs(a)+over*sn(a),s*(d/2+over-cs(a)*dist+off*sn(a))]
  // Frechal, oitões de alvenaria, caibros e ripas.
  for(const s of [-1,1]){cx(t,mad,0,y0+.06,s*(d/2-.08),w,.12,.14);cx(t,mad,s*(w/2-.08),y0+.06,0,.14,.12,d)
   t.em(s*(w/2-.1),y0,0,()=>t.placa(0xf4e3c1,[[-d/2,0],[d/2,0],[d/2,over*Math.tan(a)],[0,H+over*Math.tan(a)],[-d/2,over*Math.tan(a)]],.16),0,pi/2);t.em(s*(w/2-.01),y0+.62,0,()=>{t.disco(mad,0,-.02,0,.26,.04,16);t.disco(0x35556b,0,0,0,.2,.03,16);cx(t,mad,0,.035,0,.4,.012,.035);cx(t,mad,0,.035,0,.035,.012,.4)},0,0,-s*pi/2)}
  const nc=Math.max(3,Math.round(w/1.1));for(let i=0;i<=nc;i++)for(const s of [-1,1]){const [y,z]=agua(s,len/2,.06);cx(t,mad,-w/2-over+.08+i*(w+2*over-.16)/nc,y,z,.08,.12,len,s*a)}
  const nr=Math.max(4,Math.round(len/.45));for(const s of [-1,1]){for(let j=0;j<nr;j++){const [y,z]=agua(s,(j+.15)*len/nr,.14);cx(t,ripa,0,y,z,w+over*2+.04,.04,.06,s*a)}
   const [y,z]=agua(s,len/2,.165);cx(t,tom(p.cor,.6),0,y,z,w+over*2,.012,len,s*a)}
  // Telhas capa e canal, fiada por fiada, e cumeeira.
  const nt=Math.max(6,Math.round((w+over*2)/.33)),lt=(w+over*2)/nt,h=lt/2,perfil=[[-h,0],[-h*.55,.07],[h*.55,.07],[h,0],[h*.68,0],[h*.4,.04],[-h*.4,.04],[-h*.68,0]]
  for(let j=0;j<nr;j++)for(const s of [-1,1]){const [y,z]=agua(s,(j+.5)*len/nr,.185);for(let i=0;i<nt;i++)t.em(-w/2-over+(i+.5)*lt,y,z,()=>t.placa(tom(p.cor,.86+.26*sorteio(i+j*nt,s+2)),perfil,len/nr+.05),s*(a-.045))}
  const nm=Math.round((w+over*2)/.4),lm=(w+over*2)/nm;for(let i=0;i<nm;i++)t.em(-w/2-over+(i+.5)*lm,y0+H+over*Math.tan(a)+.16,0,()=>t.placa(tom(p.cor,.78+.14*(i%2)),[[-.2,-.06],[-.12,.08],[0,.13],[.12,.08],[.2,-.06],[.12,-.04],[0,.05],[-.12,-.04]],lm+.02),0,pi/2)
  return {}},
 bancada_trabalho(m,p){const {t}=m,c=p.principal??0xa1887f,pe=0x6d4c41,z0=-.335
  // Tampo de ripas coladas, pés travados, prateleira e gaveta.
  for(let i=0;i<6;i++)cx(t,tom(c,.9+.2*sorteio(i)),0,.89,-.292+i*.117,1.6,.06,.114);for(const x of [-.74,.74]){for(const z of [-.3,.3]){cx(t,pe,x,.43,z,.07,.86,.07);cx(t,preto,x,.008,z,.085,.016,.085)}cx(t,pe,x,.8,0,.04,.1,.56);cx(t,pe,x,.22,0,.04,.06,.56)}
  for(let i=0;i<5;i++)cx(t,tom(0x8d6e63,.9+.05*i),0,.215,-.24+i*.12,1.5,.03,.112);cx(t,pe,0,.81,-.3,1.42,.09,.03)
  cx(t,tom(c,.85),-.35,.78,.02,.56,.16,.6);cx(t,c,-.35,.778,.328,.54,.14,.02);barra(t,aco,[-.43,.78,.362],[-.27,.78,.362],.012);for(const x of [-.43,-.27])barra(t,aco,[x,.78,.34],[x,.78,.362],.008)
  // Caixa de ferramentas na prateleira.
  cx(t,vermelho,.3,.32,0,.46,.18,.22);cx(t,tom(vermelho,.75),.3,.42,0,.47,.025,.23);t.talo(grafite,[[.2,.43,0],[.22,.49,0],[.38,.49,0],[.4,.43,0]],.012,.012,5)
  // Painel perfurado com martelo, chaves, serrote, alicate, esquadro e trena.
  cx(t,0xd7ccc8,0,1.27,z0,1.6,.7,.03);cx(t,pe,0,1.63,z0,1.64,.035,.045);for(const x of [-.805,.805])cx(t,pe,x,1.26,z0,.035,.73,.045);for(let i=0;i<19;i++)for(let j=0;j<7;j++)cx(t,0x8d7f7a,-.72+i*.08,1.01+j*.09,z0+.0155,.012,.012,.002)
  const z=z0+.035
  cx(t,0x8a6238,-.6,1.26,z,.035,.28,.025);cx(t,grafite,-.6,1.41,z,.13,.05,.045);cx(t,grafite,-.54,1.41,z,.02,.035,.04)
  for(let i=0;i<4;i++){const x=-.42+i*.075,l=.2+i*.035;cx(t,cromo,x,1.45-l/2,z,.018,l,.012);for(const y of [1.45,1.45-l])t.em(x,y,z,()=>t.anel(cromo,.022,.008,{n:10,m:4}),pi/2)}
  t.em(-.02,1.3,z-.008,()=>t.placa(aco,[[-.06,-.24],[.02,-.24],[.07,.14],[-.06,.14]],.008));for(let i=0;i<9;i++)t.em(-.078,1.08+i*.038,z-.006,()=>t.placa(aco,[[0,-.019],[-.018,0],[0,.019]],.005));cx(t,0xe08a2e,.005,1.49,z,.13,.11,.025);cx(t,preto,.005,1.49,z+.013,.07,.04,.002)
  for(const s of [-1,1]){barra(t,vermelho,[.2+s*.05,1.14,z],[.2+s*.012,1.3,z],.014);barra(t,grafite,[.2+s*.012,1.3,z],[.2-s*.025,1.4,z],.012)}porca(t,.2,1.3,z+.012,.016,0,cromo)
  cx(t,aco,.34,1.28,z,.028,.34,.008);cx(t,0x8a6238,.43,1.115,z,.2,.04,.016)
  cx(t,amarelo,.6,1.34,z+.005,.11,.11,.045);t.em(.6,1.34,z+.028,()=>t.disco(grafite,0,0,0,.032,.006,12),pi/2)
  // Morsa: base, mordentes, fuso e manípulo.
  cx(t,tinta(0x1565c0,.4,.4),.6,.945,.24,.14,.05,.14);for(const k of [.19,.3]){cx(t,tinta(0x1565c0,.4,.4),.6,1.01,k,.13,.09,.045);cx(t,acoE,.6,1.065,k,.14,.025,.04)}barra(t,cromo,[.6,.99,.16],[.6,.99,.41],.017,8);barra(t,cromo,[.52,.99,.4],[.68,.99,.4],.009);for(const x of [.52,.68])t.bola(grafite,x,.99,.4,.016,.016,.016,{q:0})
  // Peça serrada, lápis e serragem no tampo.
  cx(t,0xcda76a,-.3,.945,.08,.5,.05,.1,0,.2,0);barra(t,amarelo,[-.05,.926,.2],[.12,.926,.25],.007,6);for(let i=0;i<30;i++)t.bola(0xd8b47a,-.02+(sorteio(i)-.5)*.3,.922,.04+(sorteio(i,2)-.5)*.24,.009,.004,.007,{q:0})
  return {}},
 escada_dobravel(m,p){const {t}=m,c=tinta(p.principal??0x78909c,.35,.55),deg=tinta(0x9fb0ba,.32,.6),borr=0x263238
  // Frente com degraus antiderrapantes, traseira articulada, topo, travas e sapatas.
  for(const s of [-1,1]){const x=s*.22;cx(t,c,x,.615,0,.035,1.26,.065,-.209);cx(t,c,s*.2,.615,-.285,.03,1.245,.04,.19)
   cx(t,borr,x,.02,.13,.06,.04,.09);cx(t,borr,s*.2,.02,-.4,.055,.04,.075)
   barra(t,aco,[x,.55,.012],[s*.205,.55,-.15],.01);barra(t,aco,[s*.205,.55,-.15],[s*.2,.55,-.3],.01);for(const [u,z] of [[x,.012],[s*.205,-.15],[s*.2,-.3]])porca(t,u+s*.02,.55,z,.016,s*pi/2,grafite)
   porca(t,s*.242,1.2,-.13,.024,s*pi/2,cromo)}
  for(let i=0;i<4;i++){const y=.29+i*.25,z=.13-y*.212;cx(t,deg,0,y,z,.46,.032,.12);for(const k of [-.035,0,.035])cx(t,grafite,0,y+.017,z+k,.4,.003,.012);for(const s of [-1,1])porca(t,s*.236,y,z,.012,s*pi/2,cromo)}
  for(const y of [.35,.85])barra(t,c,[-.2,y,-.4+y*.19],[.2,y,-.4+y*.19],.016,4)
  cx(t,tinta(vermelho,.45,.1),0,1.235,-.15,.5,.05,.3);cx(t,borr,-.1,1.262,-.15,.18,.004,.2);for(const x of [.09,.17])t.disco(borr,x,1.26,-.15,.028,.004,10);cx(t,grafite,0,1.245,.002,.46,.025,.006)
  return {}},
}

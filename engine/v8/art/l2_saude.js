import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {sn,cs,preto,cromo,cano,deitado,rodizio,sorteio} from './cenario.js'
import {vidro,giraZ} from './household.js'

// Hospital, bebê e dois móveis de loja e de sala. Mesmas medidas, assentos (altura das superfícies) e parâmetros dos antigos.
const aco=tinta(0xaab8c2,.3,.65),grafite=tinta(0x37474f,.4,.3),borracha=tinta(0x222a30,.7),branco=0xf7f7f2
const lados=[-1,1]
// Almofada com costura na frente e em cima.
const almofada=(t,c,x,y,z,w,h,d)=>{t.caixa(tinta(c,.7),x,y,z,w,h,d,Math.min(h,d,w)*.3);for(const s of lados){t.caixa(tom(c,.72),x+s*w*.32,y+h/2,z,.006,.003,d*.82,0);t.caixa(tom(c,.72),x,y+h/2,z+s*d*.41,w*.64,.003,.006,0)}}
// Roda que gira: parte própria com wheelRadius, no plano YZ.
const rodaViva=(m,x,R,z,fora,aro)=>{const p=m.parte(x,R,z),t=p.t,b=R*.1;p.g.userData.wheelRadius=R
  deitado(t,0,0,0,()=>{t.anel(borracha,R-b,b,{n:28,m:6});t.anel(cromo,R-b*2.3,b*.45,{n:28,m:5});t.disco(grafite,0,-.025,0,R*.17,.05,12)
    for(let i=0;i<(aro?12:6);i++){const a=i*2*pi/(aro?12:6);t.talo(cromo,[[0,0,0],[cs(a)*(R-b*2),0,sn(a)*(R-b*2)]],R*.022,R*.016,4)}})
  if(aro)deitado(t,fora*.045,0,0,()=>{t.anel(cromo,R*.84,.01,{n:28,m:6});for(let i=0;i<6;i++){const a=i*pi/3;t.talo(aco,[[cs(a)*R*.84,0,sn(a)*R*.84],[cs(a)*R*.82,fora*.045,sn(a)*R*.82]],.005,.005,4)}})
  return p.g}

export const SAUDE={
 maca_transporte(m,p){const {t}=m,c=p.principal
  for(const x of [-.8,.8])for(const z of [-.23,.23]){rodizio(t,x,z,.075);cano(t,aco,.018,[x,.17,z],[x,.22,z])}
  for(const z of [-.23,.23])cano(t,aco,.024,[-.82,.22,z],[.82,.22,z])
  for(const x of [-.8,0,.8])cano(t,aco,.02,[x,.22,-.23],[x,.22,.23])
  t.caixa(grafite,0,.245,0,1.05,.04,.4,.015)
  for(const x of [-.45,.45]){t.caixa(grafite,x,.37,0,.17,.24,.2,.02);t.caixa(cromo,x,.54,0,.1,.18,.12,.01);for(let i=0;i<4;i++)t.caixa(preto,x,.29+i*.045,.101,.15,.012,.004,0)}
  for(const x of [-.62,.62]){t.caixa(preto,x,.2,.3,.12,.025,.09,.006);cano(t,aco,.01,[x,.22,.23],[x,.2,.28])}
  t.caixa(aco,0,.655,0,1.9,.055,.62,.012);for(const z of [-.312,.312])t.caixa(grafite,0,.66,z,1.8,.03,.012,.003)
  almofada(t,c,-.6,.76,0,.65,.1,.58);almofada(t,c,.325,.76,0,1.2,.1,.58)
  t.caixa(tinta(branco,.9),-.66,.84,0,.38,.08,.44,.035)
  t.caixa(tinta(0xe3e8ea,.9),.55,.815,0,.52,.035,.595,.012);t.caixa(tinta(branco,.9),.31,.828,0,.09,.02,.6,.008)
  for(const x of [.05,.72])t.caixa(preto,x,.813,0,.05,.012,.592,.002)
  for(const z of [-.34,.34]){cano(t,cromo,.016,[-.42,.68,z],[-.42,.98,z],[.42,.98,z],[.42,.68,z]);cano(t,cromo,.01,[-.42,.84,z],[.42,.84,z]);for(const x of [-.21,0,.21])cano(t,cromo,.01,[x,.68,z],[x,.98,z]);for(const x of [-.42,.42])t.caixa(grafite,x,.665,z*.96,.06,.04,.05,.008)}
  for(const s of lados){cano(t,cromo,.016,[s*.93,.66,-.24],[s*1.02,.74,-.22],[s*1.02,.74,.22],[s*.93,.66,.24]);cano(t,borracha,.022,[s*1.02,.74,-.12],[s*1.02,.74,.12])}
  // Suporte de soro na cabeceira, com bolsa e mangueira até o colchão.
  cano(t,cromo,.014,[-.9,.66,-.27],[-.9,1.72,-.27]);cano(t,cromo,.01,[-.98,1.72,-.27],[-.82,1.72,-.27])
  t.caixa(tinta(0xdff3fa,.15,0,.6),-.82,1.57,-.27,.11,.19,.045,.02);t.caixa(tinta(0x9fd8ee,.2,0,.8),-.82,1.54,-.27,.095,.11,.035,.012);cano(t,cromo,.004,[-.82,1.665,-.27],[-.82,1.72,-.27])
  t.talo(tinta(0xe8f4f8,.3),[[-.82,1.475,-.27],[-.82,1.3,-.27],[-.74,1.0,-.29],[-.45,.83,-.2]],.005,.005,5)},

 cadeira_coleta(m,p){const {t}=m,c=p.principal
  t.disco(grafite,0,0,0,.25,.035,18,.22);t.disco(aco,0,.035,0,.1,.03,14,.07);cano(t,cromo,.04,[0,.06,0],[0,.39,0]);t.anel(grafite,.045,.012)
  t.caixa(grafite,0,.405,0,.4,.03,.38,.01);almofada(t,c,0,.47,0,.5,.1,.48)
  for(const x of [-.1,.1])t.caixa(aco,x,.57,-.245,.035,.3,.022,.004)
  t.em(0,.78,-.245,()=>{almofada(t,c,0,0,0,.46,.54,.08);for(const y of [-.08,.08])t.caixa(tom(c,.72),0,y,.042,.38,.006,.003,0)},-.145)
  // Apoio comum à esquerda e braço largo de coleta à direita.
  cano(t,aco,.02,[-.2,.42,-.05],[-.27,.45,-.05],[-.27,.69,-.05]);t.caixa(grafite,-.28,.71,0,.075,.045,.36,.018)
  cano(t,aco,.022,[.2,.42,-.05],[.33,.45,-.05],[.33,.67,-.05]);t.caixa(aco,.33,.665,.1,.09,.025,.3,.006)
  almofada(t,c,.33,.71,.12,.17,.06,.55)
  t.caixa(tinta(branco,.5),.33,.748,.04,.15,.006,.2,.002);t.caixa(tinta(0x2e7d32,.8),.33,.752,.02,.18,.014,.045,.005)
  // Estante de tubos na ponta do braço.
  t.caixa(tinta(branco,.4),.33,.755,.335,.11,.028,.06,.006)
  for(let i=0;i<4;i++){const x=.295+i*.0235;t.disco(vidro,x,.765,.335,.009,.085,8);t.disco(0xb71c2a,x,.768,.335,.0072,.045+.008*(i%2),8);t.disco([0x7e57c2,0xc62828,0x2e7d32,0x7e57c2][i],x,.848,.335,.011,.018,8)}
  t.caixa(grafite,-.3,.69,-.13,.09,.02,.11,.004);t.caixa(0xf6c52e,-.3,.76,-.13,.1,.12,.1,.014);t.caixa(0xc62828,-.3,.828,-.13,.108,.022,.108,.006);t.caixa(preto,-.3,.841,-.13,.05,.004,.018,0);t.caixa(0xc62828,-.3,.76,-.078,.045,.045,.003,0)},

 cadeira_dentista(m,p){const {t}=m,c=p.principal,branca=tinta(0xeceff1,.25)
  t.caixa(branca,0,.04,0,.52,.08,.8,.035);t.caixa(borracha,0,.083,.22,.3,.01,.28,.004)
  t.caixa(branca,0,.2,0,.24,.24,.32,.05);cano(t,cromo,.07,[0,.3,0],[0,.4,0]);
  t.caixa(branca,0,.4,0,.44,.06,.62,.02);almofada(t,c,0,.49,0,.6,.12,.7)
  t.em(0,.74,-.7,()=>{t.caixa(branca,0,-.045,0,.5,.04,.74,.015);almofada(t,c,0,.015,0,.56,.085,.8);for(const s of lados)t.caixa(tinta(c,.7),s*.24,.05,.05,.09,.06,.6,.028)},.5)
  t.em(0,.995,-1.16,()=>{t.caixa(cromo,0,-.04,.07,.07,.02,.14,.004);almofada(t,c,0,0,-.01,.3,.09,.22)},.35)
  t.em(0,.37,.6,()=>{t.caixa(branca,0,-.045,0,.44,.035,.52,.012);almofada(t,c,0,.01,0,.5,.085,.55);t.caixa(tinta(0x263238,.2,.1,.6),0,.056,.14,.5,.004,.2,0)},.42)
  cano(t,aco,.03,[0,.4,-.3],[0,.62,-.62])
  for(const s of lados){cano(t,cromo,.018,[s*.27,.47,-.22],[s*.34,.68,-.22],[s*.34,.68,.08]);t.caixa(grafite,s*.34,.705,-.07,.07,.035,.28,.014)}
  // Refletor no braço alto.
  t.disco(branca,.45,0,-.3,.09,.08,14,.06);cano(t,aco,.022,[.45,.07,-.3],[.45,1.47,-.3]);cano(t,aco,.018,[.45,1.47,-.3],[.45,1.49,.02],[.45,1.45,.32])
  t.em(.45,1.42,.32,()=>{t.caixa(branca,0,0,0,.24,.07,.17,.03);t.caixa(brilho(0xfff6cc,1.2),0,-.038,0,.17,.008,.11,.003);for(const s of lados)cano(t,cromo,.01,[s*.12,0,0],[s*.17,-.02,0],[s*.17,-.07,.02])},.2)
  // Bandeja de instrumentos.
  t.disco(branca,-.52,0,.3,.11,.05,14,.07);cano(t,aco,.018,[-.52,.04,.3],[-.52,.96,.3]);t.caixa(aco,-.52,.985,.3,.35,.02,.25,.006);for(const s of lados){t.caixa(cromo,-.52,1.0,.3+s*.12,.35,.014,.012,.002);t.caixa(cromo,-.52+s*.17,1.0,.3,.012,.014,.25,.002)}
  for(let i=0;i<4;i++){const x=-.64+i*.055;cano(t,cromo,.005,[x,1.002,.22],[x,1.002,.35]);if(i%2)t.disco(cromo,x,.998,.37,.017,.008,10);else cano(t,cromo,.0028,[x,1.002,.35],[x+.012,1.014,.375])}
  t.disco(tinta(0x80cbc4,.3),-.39,.995,.36,.024,.06,12,.03)
  for(let i=0;i<3;i++){const z=.2+i*.05;t.talo(tinta(0x546e7a,.6),[[-.36,.97,z],[-.32,.85,z],[-.4,.72,z],[-.505,.7,.3]],.008,.008,5);cano(t,cromo,.012,[-.36,.975,z],[-.38,1.04,z])}
  cano(t,aco,.014,[-.52,.62,.3],[-.5,.63,.02]);t.torno(tinta(0xf4f8f9,.15),[[0,.63],[.05,.64],[.11,.69],[.115,.7],[.095,.7],[.04,.665],[0,.66]],{n:20,x:-.5,z:.02});t.disco(tinta(0x81d4fa,.1,0,.8),-.5,.661,.02,.04,.004,14)},

 cortina_hospital(m,p){const {t}=m,L=p.largura,c=p.cor,n=Math.max(8,Math.round(L/.11))
  t.caixa(cromo,0,2.32,0,L+.04,.04,.045,.008)
  for(const s of lados)t.caixa(grafite,s*(L/2+.03),2.32,0,.03,.07,.07,.008)
  const x=i=>-L/2+.02+(L-.04)*i/n,z=i=>(i%2?.055:-.015)
  const faixa=(k,i,y0,y1)=>{const a=[x(i),y0,z(i)],b=[x(i+1),y0,z(i+1)],d=[x(i+1),y1,z(i+1)*.8],e=[x(i),y1,z(i)*.8];t.tri(k,a,b,d).tri(k,a,d,e).tri(k,a,d,b).tri(k,a,e,d)}
  for(let i=0;i<n;i++){const k=tom(c,i%2?1:.84)
   faixa(k,i,.3,1.9);faixa(tom(k,.78),i,.34,.38);faixa(tom(k,1.18),i,1.9,1.94)
   // Rede no alto, para passar ar e luz.
   faixa(tinta(0xf4fbfa,.8,0,.35),i,1.94,2.18);for(const y of [2.02,2.1])cano(t,branco,.004,[x(i),y,z(i)*.82],[x(i+1),y,z(i+1)*.82]);faixa(k,i,2.18,2.23)}
  for(let i=0;i<=n;i++){cano(t,branco,.004,[x(i),1.94,z(i)*.8],[x(i),2.18,z(i)*.8]);cano(t,cromo,.004,[x(i),2.22,z(i)*.8],[x(i),2.31,0]);t.caixa(grafite,x(i),2.295,0,.022,.018,.05,.004)}},

 cadeira_rodas(m,p){const {t}=m,c=p.cor,rodas=[]
  for(const s of lados){rodas.push(rodaViva(m,s*.32,.3,-.05,s,true),rodaViva(m,s*.22,.08,.35,s))
   cano(t,aco,.016,[s*.24,.3,-.22],[s*.24,.49,-.22],[s*.23,1.0,-.22],[s*.23,1.03,-.3]);cano(t,borracha,.022,[s*.23,1.03,-.3],[s*.23,1.03,-.4])
   cano(t,aco,.015,[s*.24,.29,-.22],[s*.24,.29,.3],[s*.22,.2,.35]);cano(t,aco,.014,[s*.23,.49,-.22],[s*.23,.49,.27],[s*.2,.2,.42],[s*.14,.11,.46]);cano(t,aco,.014,[s*.24,.29,.24],[s*.24,.71,.21])
   cano(t,aco,.012,[s*.22,.2,.35],[s*.22,.08,.35]);for(const q of lados)t.caixa(aco,s*.22+q*.025,.13,.35,.008,.11,.024,.002);cano(t,grafite,.008,[s*.19,.08,.35],[s*.25,.08,.35])
   t.caixa(aco,s*.25,.69,.04,.02,.02,.4,.004);t.caixa(borracha,s*.255,.715,.03,.055,.03,.32,.012);t.caixa(tom(c,.7),s*.246,.61,.02,.008,.14,.34,.003)
   t.caixa(grafite,s*.13,.11,.47,.14,.018,.12,.005);cano(t,aco,.01,[s*.26,.36,.18],[s*.3,.46,.24]);t.bola(preto,s*.3,.47,.245,.018)
   cano(t,aco,.012,[-s*.23,.24,.02],[s*.22,.47,.02])}
  cano(t,grafite,.02,[-.3,.3,-.05],[.3,.3,-.05])
  almofada(t,c,0,.51,.05,.45,.06,.45);t.caixa(tinta(c,.7),0,.75,-.195,.45,.44,.035,.014);for(const y of [.66,.85])t.caixa(tom(c,.72),0,y,-.175,.4,.008,.004,0)
  return {mexem:rodas}},

 carrinho_bebe(m,p){const {t}=m,c=tinta(p.cor,.6),rodas=[]
  for(const z of [-.3,.3]){for(const s of lados){rodas.push(rodaViva(m,s*.25,.12,z,s));cano(t,aco,.014,[s*.215,.12,z],[s*.19,.38,z*.45])}cano(t,aco,.012,[-.25,.12,z],[.25,.12,z])}
  for(const s of lados){cano(t,aco,.012,[s*.215,.12,-.3],[s*.215,.2,0],[s*.215,.12,.3]);cano(t,aco,.016,[s*.2,.38,-.14],[s*.25,.72,-.3],[s*.24,1.1,-.55]);t.disco(grafite,s*.256,.6,-.245,.028,.04,10)}
  cano(t,borracha,.024,[-.24,1.1,-.55],[.24,1.1,-.55])
  for(const x of [-.14,-.05,.04,.13])cano(t,grafite,.006,[x+.005,.205,-.2],[x+.005,.205,.2]);for(const z of [-.2,0,.2])cano(t,grafite,.007,[-.215,.205,z],[.215,.205,z])
  // Cesto aberto: fundo, quatro paredes acolchoadas e o enxoval.
  t.caixa(c,0,.39,0,.46,.08,.66,.035)
  for(const s of lados){t.caixa(c,s*.23,.53,0,.05,.3,.68,.022);t.caixa(c,0,.53,s*.325,.46,.3,.05,.022);t.caixa(tom(p.cor,1.3),s*.233,.69,0,.062,.035,.7,.014);t.caixa(tom(p.cor,1.3),0,.69,s*.328,.5,.035,.062,.014);for(let i=0;i<5;i++)t.caixa(tom(p.cor,.78),s*.256,.52,-.24+i*.12,.004,.24,.008,0)}
  t.caixa(tinta(branco,.9),0,.47,0,.41,.09,.6,.03);t.caixa(tinta(0xfff3d6,.9),0,.54,-.2,.28,.07,.15,.03);t.caixa(tinta(0xf8bbd0,.9),0,.545,.09,.42,.07,.42,.03);t.caixa(tinta(branco,.9),0,.585,-.11,.42,.02,.07,.008)
  // Capota de gomos sobre a cabeceira.
  const ponto=(a,i)=>{const b=pi*i/8;return [-cs(b)*.25,.68+sn(b)*.31*cs(a),-.14-sn(b)*.31*sn(a)]}
  const A=[-.25,.22,.68,1.12,pi/2]
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const k=tom(p.cor,j%2?.82:1),a=ponto(A[j],i),b=ponto(A[j],i+1),d=ponto(A[j+1],i+1),e=ponto(A[j+1],i);t.tri(k,a,b,d).tri(k,a,d,e).tri(k,a,d,b).tri(k,a,e,d)}
  for(const a of A)t.talo(grafite,Array.from({length:9},(_,i)=>ponto(a,i)),.008,.008,5)
  for(const s of lados)t.disco(grafite,s*.25,.665,-.16,.025,.035,10)
  return {mexem:rodas}},

 cadeira_acompanhante(m,p){const {t}=m,c=p.principal,mad=tinta(0x8d6e63,.45)
  for(const x of [-.3,.3])for(const z of [-.3,.3]){t.disco(borracha,x,0,z,.032,.02,10);cano(t,cromo,.022,[x,.02,z],[x,.13,z])}
  t.caixa(0x424242,0,.18,0,.66,.12,.7,.02);t.caixa(tom(c,.82),0,.28,.02,.54,.08,.62,.02);almofada(t,c,0,.36,.04,.52,.12,.6)
  for(const x of [-.31,.31]){t.caixa(tinta(c,.7),x,.38,0,.1,.28,.68,.038);t.caixa(mad,x,.545,.02,.12,.05,.6,.018);t.caixa(tom(c,.72),x*1.168,.42,0,.004,.006,.56,0)}
  t.em(0,.73,-.27,()=>{t.caixa(tinta(c,.7),0,0,0,.52,.69,.15,.055);for(const y of [-.14,.06])t.caixa(tom(c,.7),0,y,.076,.46,.008,.004,0);t.caixa(tom(c,.7),0,-.04,.076,.008,.4,.004,0);for(const s of lados)t.caixa(tinta(c,.7),s*.21,.02,.05,.1,.56,.1,.04)},-.189)
  t.caixa(tinta(branco,.9),0,.93,-.215,.3,.15,.09,.042)
  t.caixa(tinta(c,.7),0,.25,.375,.5,.29,.06,.024);for(let i=1;i<3;i++)t.caixa(tom(c,.72),0,.11+i*.095,.406,.44,.008,.004,0)
  for(const x of [-.2,.2])cano(t,aco,.012,[x,.18,.3],[x,.2,.37])
  cano(t,cromo,.012,[.33,.22,.12],[.39,.22,.12],[.39,.36,.2]);t.bola(preto,.39,.375,.21,.028)},

 dispensador_granel(m,p){const {t}=m,c=tinta(p.principal,.6),e=tom(p.principal,.72),mad=tinta(0x5d4037,.55),papel=0xc79a63
  t.caixa(c,0,.36,-.01,1,.68,.34,.008);t.caixa(mad,0,.025,0,1.01,.05,.36,.006)
  for(const s of lados){t.caixa(tom(p.principal,1.15),s*.245,.36,.168,.46,.55,.012,.003);t.caixa(c,s*.245,.36,.176,.36,.45,.006,.002);cano(t,cromo,.008,[s*.05,.36,.195],[s*.05,.5,.195]);for(const y of [.36,.5])cano(t,cromo,.006,[s*.05,y,.178],[s*.05,y,.195])}
  t.caixa(mad,0,.715,0,1.04,.035,.39,.008)
  t.caixa(c,0,1.22,-.165,1,.98,.035,.004);for(let i=1;i<8;i++)t.caixa(e,-.5+i*.125,1.22,-.1465,.006,.96,.002,0)
  for(const s of lados)t.caixa(mad,s*.5,1.22,-.09,.03,.98,.16,.006)
  t.caixa(mad,0,1.725,-.01,1.04,.05,.38,.01);t.caixa(mad,0,1.3,-.11,.98,.05,.06,.006)
  const graos=[0x6b2e22,0xf1ead6,0xeeb52c,0x8a7a3e],nivel=[1.47,1.38,1.52,1.3]
  for(let i=0;i<4;i++){const x=-.36+i*.24,z=.02,k=graos[i],H=nivel[i]
   t.disco(vidro,x,1,z,.1,.6,14);t.disco(k,x,1.004,z,.093,H-1.004,14)
   for(let j=0;j<34;j++){const a=j*2.4,r=.082*Math.sqrt((j+.5)/34);t.bola(tom(k,.8+.4*sorteio(j,i+2)),x+cs(a)*r,H+.004+.012*(1-r/.09),z+sn(a)*r,.011,.007,.009,{q:0})}
   for(let j=0;j<22;j++){const a=-.3+sorteio(j,i+5)*3.7,y=1.03+sorteio(j,i+9)*(H-1.06);t.bola(tom(k,j%2?.78:1.18),x+cs(a)*.093,y,z+sn(a)*.093,.009,.007,.009,{q:0})}
   t.disco(preto,x,1.6,z,.106,.035,16);t.disco(preto,x,1.635,z,.03,.025,10)
   t.em(x,1.3,z,()=>t.anel(mad,.104,.008,{n:18}));cano(t,cromo,.008,[x,1.3,-.11],[x,1.3,-.085])
   t.torno(aco,[[.028,.87],[.104,1.0]],{n:14,x,z});cano(t,aco,.026,[x,.82,z],[x,.875,z]);cano(t,aco,.02,[x,.845,z],[x,.82,.1])
   cano(t,cromo,.007,[x,.85,z+.02],[x+.045,.86,.09]);t.caixa(0xe53935,x+.052,.87,.098,.022,.075,.022,.008)
   t.caixa(branco,x,1.095,z+.105,.1,.06,.006,.002);t.caixa(k===0xf1ead6?0xb0a58a:k,x-.026,1.095,z+.109,.025,.035,.002,0);for(let j=0;j<3;j++)t.caixa(preto,x+.016,1.112-j*.016,z+.1085,.042,.005,.001,0)
   t.caixa(tom(k,.9),x,.742,.1,.11,.018,.08,.008)}
  t.caixa(papel,-.45,.81,.05,.075,.15,.07,.006);t.caixa(tom(papel,.8),-.45,.895,.05,.08,.025,.02,.004)
  t.torno(cromo,[[0,.735],[.022,.737],[.036,.76],[.03,.76],[.018,.745],[0,.744]],{n:14,x:.46,z:.1});cano(t,preto,.01,[.46,.752,.07],[.47,.77,-.02])},

 cristaleira(m,p){const {t}=m,c=tinta(p.principal,.45),e=tom(p.principal,.72),latao=tinta(0xc9a24a,.3,.7),louca=tinta(0xfafafa,.2)
  for(const x of [-.55,.55])for(const z of [-.18,.18])t.disco(e,x,0,z,.028,.08,10,.045)
  t.caixa(c,0,.415,-.008,1.2,.67,.43,.012);t.caixa(c,0,.76,0,1.24,.035,.47,.008)
  for(const s of lados){t.caixa(c,s*.295,.34,.212,.56,.46,.02,.006);t.caixa(e,s*.295,.34,.224,.42,.34,.006,.002);t.caixa(c,s*.295,.34,.229,.34,.27,.008,.003);t.bola(latao,s*.055,.4,.24,.018)
   t.caixa(c,s*.295,.66,.212,.56,.13,.02,.006);cano(t,latao,.008,[s*.295-.07,.66,.24],[s*.295+.07,.66,.24])}
  t.caixa(c,0,1.34,-.205,1.2,1.13,.035,.006);for(let i=1;i<10;i++)t.caixa(e,-.6+i*.12,1.34,-.1865,.005,1.1,.002,0)
  for(const s of lados)t.caixa(c,s*.58,1.34,0,.04,1.13,.45,.01)
  t.caixa(c,0,1.875,0,1.22,.06,.45,.01);t.caixa(e,0,1.91,.005,1.24,.02,.47,.004);t.caixa(c,0,1.934,.008,1.28,.03,.49,.01)
  for(const y of [1.25,1.58])t.caixa(c,0,y,-.01,1.12,.025,.38,.004)
  // Pratos em pé, taças, xícaras, jarra e sopeira.
  for(let i=0;i<4;i++)t.em(-.4+i*.27,.885,-.14,()=>giraZ(t,0,0,0,()=>{t.torno(louca,[[0,0],[.07,.002],[.108,.014],[.108,.02],[.07,.01],[0,.008]],{n:22});t.disco(0x3f6fb0,0,.009,0,.055,.003,18);t.disco(louca,0,.011,0,.04,.003,18);t.anel(latao,.103,.003,{n:22,m:4})}),-.1)
  for(let i=0;i<6;i++){const x=-.45+i*.18;t.torno(vidro,[[0,0],[.028,0],[.006,.008],[.005,.055],[.028,.07],[.037,.1],[.033,.13]],{n:12,x,y:1.2625,z:.02})}
  for(let i=0;i<6;i++){const x=-.4+i*.16;t.torno(louca,[[0,0],[.022,0],[.038,.04],[.04,.055],[.034,.055],[0,.015]],{n:14,x,y:.778,z:.07});t.em(x+.042,.808,.07,()=>giraZ(t,0,0,0,()=>t.anel(louca,.017,.004,{n:10,m:4})))}
  t.torno(tinta(0xffb74d,.25),[[0,0],[.045,0],[.072,.06],[.062,.12],[.038,.15],[.048,.19],[.04,.19],[0,.17]],{n:18,y:1.5925});t.talo(tinta(0xffb74d,.25),[[.06,1.74,0],[.11,1.72,0],[.11,1.65,0],[.065,1.64,0]],.008,.008,6)
  for(const s of lados){t.torno(louca,[[0,0],[.05,0],[.1,.05],[.105,.075],[.06,.11],[.015,.12],[.02,.14],[0,.145]],{n:20,x:s*.33,y:1.5925});t.em(s*.33,1.668,0,()=>t.anel(0x3f6fb0,.105,.005,{n:20,m:4}))}
  // Portas com moldura de madeira e vidro.
  for(const s of lados){const x=s*.29;for(const d of lados){t.caixa(c,x+d*.265,1.315,.218,.035,1.07,.022,.005);t.caixa(c,x,1.315+d*.535,.218,.565,.04,.022,.005)}t.caixa(tinta(0xb3e5fc,.06,.1,.16),x,1.315,.215,.5,1.03,.006,0);for(const q of [-.04,.06])t.em(0,0,.2195,()=>t.placa(tinta(0xffffff,.1,0,.28),[[x-.17+q,1.55],[x-.14+q,1.55],[x-.02+q,1.74],[x-.05+q,1.74]],.001));cano(t,latao,.009,[s*.055,1.2,.245],[s*.055,1.34,.245]);for(const y of [1.21,1.33])cano(t,latao,.006,[s*.055,y,.228],[s*.055,y,.245])}
 }
}

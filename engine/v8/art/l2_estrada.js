import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {sn,cs,preto,cromo,cano,creme} from './cenario.js'
import {giraZ} from './household.js'
import {faixas} from './aparelhos.js'
import {roda,borracha} from './objects.js'

// Aeroporto, pedágio e centro de triagem: mesmas medidas e pontos de uso dos modelos da biblioteca.
const inox=tinta(0xc4ccd1,.28,.55),aco=tinta(0x90a4ae,.35,.6),escuro=tinta(0x263238,.55),negro=tinta(0x1b2126,.5),branco=tinta(0xf5f6f4,.45),concreto=tinta(0xc2c6ca,.85),amarelo=tinta(0xfbc02d,.45),laranja=tinta(0xff6d00,.4),vidro=tinta(0xbfe2f5,.08,.1,.24),lona=tinta(0x2b343a,.85)
const G=pi/180,tela=(c=0x4fc3f7,k=1)=>brilho(c,k)
// Monitor de frente para +Z, com moldura, pé e linhas de texto.
const monitor=(t,x,y,z,w,h,ry=0,pe=.12)=>t.em(x,y,z,()=>{t.caixa(negro,0,0,0,w,h,.035,.008);t.caixa(tinta(0x0d2740,.3),0,0,.019,w*.9,h*.84,.004,0);for(let i=0;i<5;i++)t.caixa(tela(i?0x4fc3f7:0xffd54f,1.1),-w*.06-(i%2)*w*.05,h*.28-i*h*.13,.023,w*(.68-(i%3)*.12),h*.06,.002,0)
  if(pe){t.caixa(negro,0,-h/2-pe/2,-.02,.05,pe,.025,.006);t.caixa(negro,0,-h/2-pe,-.01,w*.4,.015,w*.28,.004)}},0,ry)
// Rodízio de eixo X: garfo, pneu e cubo, apoiado em y=0.
const rodizio=(t,x,z,r)=>{t.caixa(aco,x,r*2.1,z,r*1.5,r*.3,r*1.5,.004);for(const s of [-1,1])t.caixa(aco,x+s*r*.55,r*1.45,z,r*.16,r*1.2,r*.7,.003);t.em(x+r*.4,r,z,()=>{t.disco(borracha,0,0,0,r,r*.8,14);t.disco(inox,0,-r*.02,0,r*.45,r*.84,10)},0,0,pi/2)}
// Cortina de tiras pretas no vão, de frente para ±X.
const cortina=(t,x,y,h,z0,z1,n)=>{const w=(z1-z0)/n;for(let i=0;i<n;i++)t.caixa(tinta(i%2?0x3a444b:0x4a555d,.8),x+(i%2)*.008,y+h/2,z0+(i+.5)*w,.012,h,w*.9,.003)}
// Antena de pista: radome inclinado, com antena impressa na face de baixo.
const radome=(t,c,w,d)=>{t.caixa(c,0,0,0,w,.16,d,.05);t.caixa(tinta(0x78909c,.5),0,.085,0,w*.82,.025,d*.8,.008);t.caixa(tela(0x29b6f6,1.2),0,-.085,0,w*.85,.014,d*.8,.004)
  for(const x of [-.22,.22])for(const z of [-.22,.22])t.caixa(branco,x*w,-.095,z*d,w*.26,.008,d*.28,.002);for(const x of [-1,1])for(const z of [-1,1])t.disco(aco,x*w*.45,-.098,z*d*.43,.02,.014,8)}

export const L2_ESTRADA={
 balcao_checkin(m,p){const {t}=m,c=tinta(p.principal,.35,.1),ce=tinta(tom(p.principal,.7),.45)
  // Balcão com painéis e rodapé recuado, tampo, monitor, teclado, impressora, balança com visor, esteira e parede com cortina.
  t.caixa(negro,0,.05,-.02,2.12,.1,.5,.01);t.caixa(c,0,.6,0,2.2,1,.6,.03);for(const x of [-.55,0,.55])t.caixa(ce,x,.43,.301,.006,.6,.004,0);t.caixa(laranja,0,.85,.305,2.2,.12,.02,.004);t.caixa(inox,0,.13,.302,2.2,.04,.012,.003)
  for(const s of [-1,1])t.caixa(inox,s*1.1,.6,.29,.04,1,.04,.012)
  t.caixa(branco,0,1.12,-.05,2.3,.05,.75,.015);t.caixa(ce,0,1.09,.29,2.24,.02,.03,.004)
  t.caixa(tinta(0x455a64,.55),0,.5,-.9,2.4,.75,.5,.025);t.caixa(inox,0,.9,-.9,2.44,.04,.54,.008);for(const x of [-.8,0,.8]){t.caixa(escuro,x,.55,-.648,.74,.55,.004,0);t.caixa(cromo,x,.74,-.643,.18,.018,.012,.004)}
  monitor(t,-.4,1.37,-.25,.5,.34,20*G,.07)
  t.caixa(negro,-.38,1.158,.06,.36,.018,.13,.004);for(let i=0;i<9;i++)for(let j=0;j<3;j++)t.caixa(creme,-.52+i*.035,1.17,.025+j*.035,.025,.006,.025,0)
  t.caixa(branco,.25,1.205,-.1,.15,.12,.17,.02);t.caixa(negro,.25,1.268,-.08,.11,.006,.02,0);t.em(.25,1.29,-.04,()=>{t.caixa(0xfdf6e3,0,0,0,.09,.07,.003,0);for(let i=0;i<7;i++)t.caixa(preto,-.03+i*.01,0,.003,.003+(i%2)*.003,.045,.001,0)},-.5)
  t.caixa(escuro,.62,1.16,.12,.17,.03,.12,.008);t.caixa(tela(0x39d353,1.3),.62,1.177,.12,.12,.004,.07,0)
  t.caixa(tinta(0x9e9e9e,.35,.5),1.6,.13,.15,.8,.26,.9,.025);t.caixa(lona,1.6,.272,.15,.7,.018,.8,.004);for(let i=0;i<7;i++)t.caixa(escuro,1.6,.283,-.18+i*.11,.68,.004,.012,0);faixas(t,1.6,.2,.603,.78,.05,10)
  cano(t,inox,.022,[2.02,.1,.6],[2.02,.55,.62],[1.72,.55,.62]);t.caixa(negro,1.6,.55,.62,.3,.16,.05,.012);for(let i=0;i<3;i++){const x=1.53+i*.065;for(const y of [.525,.555,.585])t.caixa(brilho(0x76ff03,1.5),x,y,.647,.038,.008,.002,0);for(const d of [-.019,.019])t.caixa(brilho(0x76ff03,1.5),x+d,.555,.647,.007,.058,.002,0)}
  t.caixa(tinta(0x9e9e9e,.35,.5),1.6,.2,-1.15,.7,.36,1.8,.02);t.caixa(lona,1.6,.39,-1.15,.62,.03,1.8,.006);for(let z=-1.95;z<-.3;z+=.18)t.caixa(escuro,1.6,.408,z,.6,.004,.014,0)
  for(const x of [1.25,1.95]){t.caixa(inox,x,.5,-1.15,.04,.2,1.8,.012);cano(t,cromo,.018,[x,.6,-2.05],[x,.6,-.25])}giraZ(t,1.6,.36,-.3,()=>0);cano(t,inox,.05,[1.29,.36,-.26],[1.91,.36,-.26])
  t.caixa(tinta(0xcfd8dc,.6),0,1.6,-2.2,6,3.2,.15,.01);t.caixa(escuro,0,.07,-2.12,6,.14,.02,.004);for(let x=-2;x<=2;x+=1)t.caixa(tinta(0xb8c2c8,.6),x,1.6,-2.123,.012,3.2,.006,0)
  t.caixa(negro,1.6,.85,-2.118,.8,.9,.02,.004);for(let i=0;i<7;i++)t.caixa(tinta(i%2?0x3a4247:0x50585e,.8),1.28+i*.107,.85,-2.095,.098,.88,.012,.004);t.caixa(inox,1.6,1.33,-2.09,.9,.07,.05,.012);for(const s of [-1,1])t.caixa(inox,1.6+s*.43,.85,-2.09,.06,.96,.05,.012)
  t.caixa(c,0,2.45,-2.1,2.4,.55,.06,.015);t.caixa(laranja,0,2.18,-2.07,2.4,.06,.04,.008);for(const s of [-1,1]){monitor(t,s*1.75,2.45,-2.08,.7,.45,0,0)}
  return {}},
 raio_x_bagagem(m,p){const {t}=m,c=tinta(p.principal,.35,.15),base=tinta(0x607d8b,.45,.2),cg=tinta(0x90a4ae,.4,.3),mesa=tinta(0xcfd8dc,.25,.8)
  // Esteira de entrada com bandeja e mochila, túnel com vidro e cortinas de chumbo, roletes de saída, mesa de revista e monitor.
  t.caixa(base,-1.45,.36,0,1.5,.56,.75,.03);for(const x of [-2.1,-.85])for(const z of [-.3,.3]){t.caixa(escuro,x,.06,z,.07,.12,.07,.012);t.disco(borracha,x,0,z,.055,.025,10)}
  t.caixa(lona,-1.45,.715,0,1.5,.05,.62,.015);for(let x=-2.1;x<-.75;x+=.16)t.caixa(negro,x,.741,0,.012,.003,.62,0);for(const z of [-.345,.345]){t.caixa(inox,-1.45,.72,z,1.5,.08,.04,.01);faixas(t,-1.45,.6,z*1.09,1.2,.035,10)}
  t.caixa(cg,0,.36,0,1.4,.72,1,.04);for(let i=0;i<8;i++)t.caixa(escuro,-.42+i*.12,.3,.503,.05,.28,.006,0);t.caixa(lona,0,.722,0,1.5,.036,.62,.008)
  t.caixa(cg,0,.96,-.46,1.4,.48,.1,.015);for(const s of [-1,1]){t.caixa(cg,s*.66,.96,.5,.1,.48,.1,.02);for(const z of [-.42,.42])t.caixa(c,s*.73,.96,z,.04,.48,.14,.012);cortina(t,s*.73,.745,.455,-.35,.35,7)}
  t.caixa(vidro,0,.96,.545,1.22,.46,.015,.003);t.caixa(inox,0,.735,.55,1.34,.035,.035,.008)
  t.caixa(c,0,1.6,0,1.5,.8,1.1,.09);t.caixa(amarelo,0,1.25,0,1.53,.08,1.13,.012);for(const s of [-1,1])t.em(s*.42,1.62,.555,()=>{t.disco(amarelo,0,0,0,.11,.008,20);t.disco(preto,0,.004,0,.025,.008,10);roda(3,a=>{for(const d of [-.28,0,.28])t.caixa(preto,cs(a+d)*.065,.009,sn(a+d)*.065,.03,.006,.03,0,0,-a)})},pi/2)
  t.caixa(tela(0x7c4dff,1.2),0,1.19,0,.9,.012,.06,0);for(let i=0;i<10;i++)t.caixa(escuro,-.45+i*.1,2.005,0,.045,.012,.7,0)
  t.caixa(tinta(0x7e3f98,.45),.05,.86,0,.62,.24,.36,.06);for(const x of [-.12,.22])t.caixa(negro,x,.86,.185,.045,.25,.012,.004);t.talo(negro,[[-.05,.98,0],[-.03,1.04,0],[.13,1.04,0],[.15,.98,0]],.016,.016,6)
  t.caixa(base,1.55,.34,0,1.7,.52,.6,.025);for(const x of [.85,2.25])for(const z of [-.3,.3])t.caixa(escuro,x,.04,z,.07,.08,.07,.012);for(let i=0;i<16;i++)cano(t,mesa,.03,[.75+i*.1,.71,-.33],[.75+i*.1,.71,.33]);for(const z of [-.36,.36])t.caixa(inox,1.55,.72,z,1.7,.09,.035,.01)
  t.caixa(mesa,3.1,.84,0,1.4,.04,.85,.01);for(const z of [-.42,.42])t.caixa(mesa,3.1,.87,z,1.4,.025,.02,.005);t.caixa(cg,3.1,.4,0,1.3,.04,.75,.008);for(const x of [2.48,3.72])for(const z of [-.36,.36]){cano(t,aco,.025,[x,0,z],[x,.83,z]);t.disco(borracha,x,0,z,.035,.03,10)}
  for(let i=0;i<3;i++){t.caixa(tinta(0x9e9e9e,.6),3.35,.45+i*.055,0,.5,.045,.38,.012)}
  t.em(-2.1,.742,0,()=>{t.caixa(tinta(0x9e9e9e,.6),0,.01,0,.5,.02,.4,.004);for(const z of [-.19,.19])t.caixa(0xb0b6ba,0,.05,z,.5,.08,.022,.008);for(const x of [-.24,.24])t.caixa(0xb0b6ba,x,.05,0,.022,.08,.38,.008);t.caixa(negro,-.05,.03,-.04,.08,.016,.15,.004);t.anel(cromo,.04,.008,{n:14});t.caixa(0x6d4c41,.09,.05,.07,.18,.06,.09,.02)})
  cano(t,escuro,.03,[.4,0,-.95],[.4,1.15,-.95]);t.disco(escuro,.4,0,-.95,.16,.03,16);t.em(.4,1.35,-.95,()=>{t.caixa(negro,0,0,0,.6,.42,.05,.015);t.caixa(tinta(0x0d2740,.3),0,0,.028,.53,.35,.004,0);t.caixa(tela(0xff9a2e),-.06,-.02,.033,.3,.17,.003,.03);t.caixa(tela(0x2f8fff,1.2),-.11,.0,.036,.1,.07,.002,.015);t.caixa(tela(0x39d353,1.2),.02,-.05,.036,.15,.04,.002,.008);t.talo(tela(0xffc070),[[-.15,.07,.034],[-.12,.11,.034],[0,.11,.034],[.02,.07,.034]],.007,.007,4);for(let i=0;i<4;i++)t.caixa(tela(0xdfe7ea),.19,.1-i*.05,.033,.09,.012,.002,0)})
  t.disco(escuro,.6,2,.4,.055,.03,12);t.bola(brilho(0x43a047,2),.6,2.06,.4,.05,.05,.05,{q:1})
  return {}},
 carrinho_bordo(m,p){const {t}=m,c=tinta(p.principal,.3,.55),f=tinta(tom(p.principal,.82),.35,.5)
  // Armário de alumínio com cantoneiras, gavetas, porta com trinco, rodízios, pedal de freio, alças e bandeja com bebidas.
  for(const x of [-.1,.1])for(const z of [-.33,.33])rodizio(t,x,z,.042)
  t.caixa(negro,0,.115,0,.29,.04,.79,.008);t.caixa(c,0,.555,0,.29,.85,.78,.02);for(const x of [-.142,.142])for(const z of [-.388,.388])t.caixa(inox,x,.555,z,.022,.86,.03,.008)
  for(const s of [-1,1]){for(let i=0;i<5;i++){const y=.22+i*.16;t.caixa(f,s*.147,y,0,.006,.14,.7,.002);t.caixa(negro,s*.152,y+.045,0,.008,.022,.18,.003);t.caixa(branco,s*.152,y,.26,.004,.035,.09,0)}}
  for(const s of [-1,1]){t.caixa(f,0,.54,s*.392,.24,.78,.008,.003);for(let i=0;i<4;i++)t.caixa(escuro,0,.22+i*.035,s*.398,.15,.012,.004,0);t.caixa(laranja,0,.6,s*.402,.2,.05,.016,.005);t.caixa(cromo,.07,.6,s*.414,.03,.075,.016,.006)
   cano(t,aco,.012,[-.12,.93,s*.39],[-.12,.99,s*.445],[.12,.99,s*.445],[.12,.93,s*.39])}
  t.caixa(tinta(0xc62828,.4),.07,.09,.405,.07,.025,.05,.008)
  t.caixa(inox,0,.99,0,.3,.02,.8,.006);for(const x of [-.145,.145])t.caixa(inox,x,1.015,0,.012,.035,.8,.004);for(const z of [-.395,.395])t.caixa(inox,0,1.015,z,.3,.035,.012,.004)
  for(let i=0;i<4;i++){const z=.25-i*.12;t.torno(branco,[[0,0],[.027,0],[.037,.09],[.033,.09],[.025,.01],[0,.01]],{n:14,x:-.08,y:1,z});t.disco(0x6d4c41,-.08,1.07,z,.031,.004,12)}
  for(const z of [.2,0]){t.torno(tinta(0x2e7d32,.2,.1),[[0,0],[.036,0],[.036,.12],[.015,.16],[.014,.19],[0,.19]],{n:14,x:.08,y:1,z});t.disco(branco,.08,1.035,z,.0375,.05,14);t.disco(amarelo,.08,1.188,z,.017,.016,10)}
  for(const [x,z,k] of [[.08,-.22,0xe53935],[.06,-.31,0x1e88e5],[-.07,-.27,0xfb8c00]]){t.disco(tinta(k,.3,.4),x,1,z,.033,.105,14);t.disco(inox,x,1.105,z,.028,.01,14);t.disco(branco,x,1.035,z,.034,.028,14)}
  return {}},
 sala_embarque(m,p){const {t}=m,c=tinta(p.principal,.45),mad=tinta(0xd7ccc8,.7),perf=tinta(0x455a64,.4,.3),couro=tinta(0x2c3e66,.6)
  // Carpete, parede de vidro para o pátio, teto com luminárias, colunas com painel de voos, balcão do portão e longarinas de poltronas.
  t.caixa(0x5c6f82,0,.025,0,16,.05,12,.006);for(let i=0;i<8;i++)t.caixa(0x6d8196,0,.052,-4.9+i*1.4,16,.004,.4,0)
  t.caixa(tinta(0x90a4ae,.6),0,.25,-6,16,.5,.2,.02);t.caixa(inox,0,.51,-5.94,16,.04,.14,.008);t.caixa(tinta(0xcfe8ff,.08,.1,.18),0,2,-6.05,16,3,.02,0)
  for(let i=0;i<11;i++)t.caixa(perf,-7.5+i*1.5,2,-6,.1,3,.14,.02);for(const y of [1.66,3.5])t.caixa(perf,0,y,-6,16,y>2?.2:.07,.16,.015)
  t.caixa(tinta(0xeceff1,.8),0,3.65,0,16,.1,12,.006);for(let x=-6;x<=6;x+=4)t.caixa(tinta(0xd5dbde,.8),x,3.598,0,.03,.006,12,0)
  for(let i=0;i<4;i++){t.caixa(inox,0,3.59,-3+i*2.6,14.1,.025,.6,.005);t.caixa(brilho(0xfffde7,1.5),0,3.57,-3+i*2.6,14,.02,.46,0)}
  for(const s of [-1,1]){t.caixa(mad,s*8,1.85,0,.15,3.7,12,.015);t.caixa(perf,s*7.9,.12,0,.05,.14,12,.008);for(let z=-4;z<=4;z+=2)t.caixa(tinta(0xbcaaa4,.7),s*7.918,1.85,z,.008,3.5,.025,0)}
  for(const x of [-3,3]){t.disco(tinta(0xeceff1,.5),x,0,-1,.3,3.6,16);t.disco(inox,x,.05,-1,.33,.16,16);t.disco(inox,x,3.45,-1,.34,.1,16)
   t.caixa(negro,x,2.4,-.67,1,.66,.07,.015);t.caixa(tinta(0x0d2a66,.3),x,2.4,-.63,.91,.57,.01,0);t.caixa(brilho(0xffd54f,1.2),x,2.63,-.622,.7,.05,.004,0)
   for(let i=0;i<5;i++){const y=2.53-i*.085;t.caixa(tela(0xffffff),x-.32,y,-.622,.18,.035,.003,0);t.caixa(tela(0xffffff),x-.03,y,-.622,.3,.035,.003,0);t.caixa(tela(i%3?0x39d353:0xffa000,1.2),x+.31,y,-.622,.18,.035,.003,0)}}
  t.caixa(c,5.5,.55,-4.2,2,1.1,.6,.04);t.caixa(branco,5.5,1.12,-4.25,2.1,.05,.75,.015);t.caixa(laranja,5.5,.85,-3.89,2,.1,.02,.004);t.caixa(negro,5.5,.11,-3.895,1.96,.12,.012,0);monitor(t,5,1.37,-4.3,.42,.3,pi,.08);monitor(t,6.1,1.37,-4.3,.42,.3,pi,.08)
  t.caixa(escuro,5.5,1.21,-3.98,.18,.12,.1,.015);t.caixa(tela(0x39d353,1.4),5.5,1.25,-3.92,.12,.03,.006,0)
  t.caixa(c,5.5,3,-4.2,2.2,.6,.1,.02);for(const s of [-1,1])cano(t,perf,.02,[5.5+s*.9,3.3,-4.2],[5.5+s*.9,3.6,-4.2])
  for(const x of [3.9,7.1]){cano(t,cromo,.025,[x,.05,-3.4],[x,1,-3.4]);t.disco(negro,x,.05,-3.4,.16,.04,14)}t.caixa(tinta(0x1565c0,.6),3.9,.96,-3.4,.07,.07,.07,.02)
  for(const z of [-4.3,-2.9]){t.caixa(perf,-5.6,.33,z,3.1,.08,.1,.01);for(const x of [-6.9,-4.3]){t.caixa(inox,x,.19,z,.07,.28,.07,.012);t.caixa(inox,x,.07,z,.09,.04,.55,.008)}
   for(let k=0;k<5;k++){const x=-6.8+k*.6;t.caixa(couro,x,.44,z+.04,.52,.09,.48,.035);t.em(x,.5,z-.2,()=>t.caixa(couro,0,.27,0,.52,.5,.08,.035),-.15)}for(let k=0;k<6;k++){const x=-7.1+k*.6;t.caixa(inox,x,.62,z,.06,.05,.45,.015);t.caixa(inox,x,.49,z-.1,.04,.24,.05,.006)}}
  t.caixa(tinta(0x78909c,.35,.5),-7,.4,4.5,.45,.7,.45,.05);for(const s of [-1,1])t.caixa(negro,-7+s*.11,.66,4.728,.14,.07,.01,.003)
  t.torno(tinta(0x8d6e63,.7),[[0,0],[.22,0],[.31,.5],[.27,.5],[.25,.44],[0,.44]],{n:14,x:7.2,z:4.5,y:.05});for(let i=0;i<22;i++){const a=i*2.4,r=.2+(i%4)*.09;t.talo(i%2?0x43a047:0x2e7d32,[[7.2,.5,4.5],[7.2+cs(a)*r*.6,.95+(i%5)*.12,4.5+sn(a)*r*.6],[7.2+cs(a)*(r+.18),.85+(i%5)*.11,4.5+sn(a)*(r+.18)]],.05,.008,4)}
  return {}},
 cabine_pedagio(m,p){const {t}=m,c=tinta(p.principal,.35,.15),ce=tinta(tom(p.principal,.75),.45),al=tinta(0xeceff1,.35,.4)
  // Ilha com pontas zebradas e balizadores, cabine de chapa com janela corrediça em -X, balcão, monitor, cadeira e semáforo no teto.
  t.caixa(concreto,0,.12,0,1.7,.24,9,.05);for(const z of [-4.1,4.1]){t.caixa(amarelo,0,.465,z,1.5,.45,.5,.08);for(const s of [-1,1])for(let i=0;i<4;i++){t.em(-.5+i*.34,.465,z+s*.253,()=>t.caixa(preto,0,0,0,.13,.5,.004,0),0,0,-.55)}}
  for(const x of [-.62,.62])for(const z of [-3,2]){t.disco(negro,x,.24,z,.13,.05,14);t.disco(amarelo,x,.29,z,.07,.82,14);t.disco(negro,x,.82,z,.074,.11,14);t.bola(amarelo,x,1.11,z,.07,.04,.07,{q:1})}
  t.caixa(aco,0,.29,0,1.5,.1,2.3,.015)
  for(const s of [-1,1]){t.caixa(c,0,.815,s*1.11,1.5,.95,.08,.015);for(let y=.5;y<1.2;y+=.2)t.caixa(ce,0,y,s*1.154,1.36,.016,.006,0)}
  t.caixa(c,.71,.815,0,.08,.95,2.3,.015);for(let y=.5;y<1.2;y+=.2)t.caixa(ce,.754,y,0,.006,.016,2.1,0);t.caixa(c,-.71,.74,0,.08,.8,2.3,.015)
  t.caixa(al,-.82,1.17,0,.42,.06,1.2,.015);for(const z of [-.45,.45])cano(t,aco,.018,[-.73,.85,z],[-.98,1.13,z]);t.caixa(escuro,-.86,1.205,.28,.2,.015,.24,.004)
  for(const x of [-.71,.71])for(const z of [-1.11,1.11])t.caixa(al,x,1.875,z,.1,1.35,.1,.02)
  for(const z of [-1.11,1.11]){t.caixa(vidro,0,1.89,z,1.32,1.2,.02,0);t.caixa(al,0,1.29,z,1.34,.05,.06,.008)}
  t.caixa(vidro,.71,1.89,0,.02,1.2,2.1,0);for(const y of [1.29,1.85])t.caixa(al,.71,y,0,.05,.045,2.14,.008)
  for(const y of [1.22,2.4])t.caixa(al,-.71,y,0,.06,.05,2.14,.008);for(const z of [-.55,.55])t.caixa(al,-.71,1.81,z,.05,1.14,.05,.008);t.caixa(vidro,-.73,1.81,.83,.015,1.14,.5,0);t.caixa(vidro,-.69,1.81,-.83,.015,1.14,.5,0)
  t.caixa(branco,0,2.62,0,2,.2,2.8,.05);t.caixa(c,0,2.52,0,2.06,.1,2.86,.015);t.caixa(brilho(0xfff6d8,1.2),0,2.465,0,.9,.012,.14,0)
  t.caixa(negro,0,2.93,.9,.3,.42,.18,.04);cano(t,aco,.03,[0,2.7,.9],[0,2.76,.9]);for(const [y,k,on] of [[3.03,0xff3020,0],[2.84,0x00e676,1.8]]){t.em(0,y,.995,()=>t.disco(on?brilho(k,on):tinta(0x5a1d18,.5),0,0,0,.065,.02,16),pi/2);t.caixa(negro,0,y+.085,1.03,.17,.018,.09,.004)}
  monitor(t,.3,1.51,.6,.5,.36,pi,.14);t.caixa(mad(),.3,1.16,.55,.6,.05,.7,.01);t.caixa(escuro,.3,.72,.55,.55,.85,.6,.02)
  t.caixa(escuro,.22,.86,-.2,.45,.08,.45,.03);t.caixa(escuro,.47,1.2,-.2,.08,.55,.42,.03);cano(t,aco,.035,[.22,.34,-.2],[.22,.82,-.2]);roda(5,a=>cano(t,negro,.022,[.22,.42,-.2],[.22+cs(a)*.22,.36,-.2+sn(a)*.22]))
  return {}},
 antena_pedagio(m,p){const {t}=m,c=tinta(p.principal,.4)
  // Flange no teto, tubo, garfo basculante, radome inclinado com cabo e luz de leitura.
  t.caixa(aco,0,-.015,0,.28,.03,.28,.006);for(const x of [-.1,.1])for(const z of [-.1,.1])t.disco(escuro,x,-.045,z,.022,.018,6)
  cano(t,tinta(0x78909c,.35,.5),.06,[0,-.6,0],[0,-.02,0]);t.disco(escuro,0,-.54,0,.085,.06,14);t.caixa(0x546e7a,0,-.6,0,.62,.08,.3,.015)
  for(const s of [-1,1]){t.caixa(0x546e7a,s*.29,-.72,0,.04,.24,.2,.01);t.em(s*.315,-.78,0,()=>t.disco(cromo,0,0,0,.035,.02,8),0,0,-s*pi/2)}
  t.em(0,-.84,0,()=>radome(t,c,1.3,1),25*G)
  t.talo(negro,[[.05,-.3,-.07],[.18,-.55,-.2],[.2,-.68,-.34],[.15,-.72,-.3]],.022,.022,6)
  cano(t,escuro,.03,[.5,-.66,.3],[.5,-.79,.28]);t.bola(brilho(0x00e676,1.8),.5,-.65,.3,.07,.06,.07,{q:1})
  return {}},
 portico_freeflow(m,p){const {t}=m,c=tinta(p.principal,.38,.3),al=tinta(0xeceff1,.35,.4)
  // Pés com chumbadores, colunas duplas contraventadas, viga treliçada, antenas, câmeras com refletor por faixa e escada.
  for(const s of [-1,1]){const x=s*7;t.caixa(concreto,x,.25,0,1.3,.5,2.2,.08);faixas(t,x,.32,1.104,1.2,.2,8)
   for(const z of [-.6,.6]){t.caixa(c,x,3.8,z,.5,6.6,.5,.05);t.caixa(aco,x,.54,z,.72,.08,.72,.012);for(const dx of [-.29,.29])for(const dz of [-.29,.29])t.disco(escuro,x+dx,.56,z+dz,.035,.07,6)}
   for(const y of [1.6,3.2,4.8])t.caixa(al,x,y+.1,0,.3,.2,1.2,.03);for(const [a,b] of [[.6,1.6],[1.8,3.2],[3.4,4.8],[5,6.1]]){cano(t,al,.045,[x,a,-.55],[x,b,.55]);cano(t,al,.045,[x,a,.55],[x,b,-.55])}}
  for(const z of [-.6,.6]){for(const y of [6.24,7.34])t.caixa(c,0,y,z,14.5,.28,.28,.04);for(let i=0;i<9;i++){const x=-6.75+i*1.5;cano(t,al,.04,[x,6.24,z],[x,7.34,z]);if(i<9&&x<6)cano(t,al,.06,[x,6.24,z],[x+1.5,7.34,z])}}
  for(let i=0;i<=9;i++){const x=-6.75+i*1.5;for(const y of [6.24,7.34])cano(t,al,.05,[x,y,-.6],[x,y,.6])}
  for(const x of [-3.8,0,3.8]){for(const s of [-.45,.45])cano(t,aco,.04,[x+s,5.6,-.82],[x+s,6.2,-.65]);t.em(x,5.55,-.9,()=>radome(t,branco,1.5,.95),25*G)
   const xc=x+1.3;cano(t,aco,.05,[xc,5.6,.85],[xc,6.2,.65]);t.em(xc,5.55,.95,()=>{t.caixa(escuro,0,0,0,.4,.36,.8,.06);t.caixa(branco,0,.215,.08,.46,.04,.95,.012);giraZ(t,0,0,.4,()=>{t.disco(negro,0,0,0,.13,.08,18);t.disco(brilho(0x4fc3f7,.8),0,.075,0,.08,.012,16)})},20*G)
   const xr=x-1.3;cano(t,aco,.04,[xr,5.75,.82],[xr,6.2,.62]);t.em(xr,5.72,.9,()=>{t.caixa(escuro,0,0,0,.5,.3,.22,.04);for(let i=0;i<4;i++)for(let j=0;j<2;j++)t.caixa(brilho(0xfff3c4,.9),-.165+i*.11,-.055+j*.11,.115,.08,.08,.012,.006)},20*G)}
  for(const dz of [-.18,.18])cano(t,al,.025,[7.34,.5,dz],[7.34,7.3,dz]);for(let y=.8;y<7.2;y+=.35)cano(t,al,.016,[7.34,y,-.18],[7.34,y,.18])
  return {}},
 marquise_pedagio(m,p){const {t}=m,c=tinta(p.principal,.38,.2),ce=tinta(tom(p.principal,.72),.45),col=tinta(0xeceff1,.35,.3)
  // Laje com testeira em chapas, frisos, colunas nas ilhas com base zebrada, forro com luminárias, semáforos por faixa e letreiro.
  t.caixa(c,0,5.85,0,29,1.3,9,.06);for(const y of [5.21,6.51])t.caixa(branco,0,y,0,29.3,.22,9.3,.04)
  for(let x=-13.05;x<14;x+=2.9)for(const z of [-4.505,4.505])t.caixa(ce,x,5.85,z,.04,1.08,.012,0)
  for(let x=-13;x<=13.1;x+=2.6)t.caixa(tinta(0xb0bec5,.5,.3),x,5.07,0,.14,.1,8.8,.02)
  for(const x of [-10.4,-5.2,0,5.2,10.4])for(const z of [-2.4,.4,3]){t.caixa(aco,x,5.06,z,1.1,.1,.4,.02);t.caixa(brilho(0xfff6d8,1.4),x,5.005,z,.95,.012,.28,0)}
  for(let x=-12;x<13;x+=4){t.caixa(tinta(0x9aa5ac,.5,.3),x,6.72,-1.5,1.4,.2,1.8,.04)}
  for(const [x,y0] of [[-13.6,0],[-7.8,.2],[-2.6,.2],[2.6,.2],[7.8,.2],[13,.2]])for(const z of [-3.3,-1.75]){t.disco(col,x,y0,z,.2,5.1-y0,16);t.disco(aco,x,y0,z,.3,.1,16);for(let i=0;i<5;i++)t.disco(i%2?negro:amarelo,x,y0+.1+i*.17,z,.215,.17,16);t.disco(aco,x,4.95,z,.28,.12,16)}
  for(const x of [-10.4,-5.2,5.2,10.4]){t.caixa(negro,x,5.85,4.66,.9,.9,.12,.06);t.em(x,5.85,4.72,()=>{t.anel(aco,.33,.025,{n:24});t.disco(negro,0,0,0,.33,.008,24)},pi/2)
   const v=brilho(0x00e676,1.6);t.caixa(v,x,5.94,4.745,.12,.3,.012,.004);for(const s of [-1,1])t.em(x+s*.085,5.76,4.75,()=>t.caixa(v,0,0,0,.26,.1,.012,.004),0,0,s*pi/4);t.caixa(negro,x,6.34,4.82,.98,.04,.24,.01)}
  t.caixa(branco,0,5.85,4.54,4.4,.92,.06,.02);for(const s of [-1,1]){faixas(t,s*3,5.85,4.53,1.1,.5,6);t.caixa(branco,0,5.85,-4.54,4.4,.92,.06,.02)}
  for(let i=0;i<6;i++)t.caixa(c,-1.5+i*.6,5.85,-4.58,.38,.14,.012,.004)
  return {rotulos:[['PEDÁGIO',0x15324f,0,5.85,4.585,3.8,.62]]}},
 cabine_imigracao(m,p){const {t}=m,c=tinta(p.principal,.45),cz=tinta(0x455a64,.5),md=mad(),az=tinta(0x0d47a1,.4)
  // Balcão com brasão, prateleira do passaporte, vidro com fenda, laterais, placa em postes, mesa, computador, câmera e cadeira.
  t.caixa(negro,0,.05,.03,1.56,.1,.46,.006);t.caixa(cz,0,.6,.05,1.6,1,.5,.025);t.caixa(c,0,.6,.303,1.44,.82,.012,.004);t.em(0,.66,.312,()=>{t.disco(amarelo,0,0,0,.17,.008,24);t.disco(az,0,.004,0,.135,.008,24);for(let i=0;i<5;i++){const a=-pi/2+i*2*pi/5;t.tri(amarelo,[cs(a)*.1,.016,sn(a)*.1],[cs(a-.6)*.04,.016,sn(a-.6)*.04],[cs(a+.6)*.04,.016,sn(a+.6)*.04],1)}t.disco(amarelo,0,.006,0,.045,.01,10)},pi/2)
  t.caixa(md,0,1,.45,1.6,.05,.32,.012);for(const x of [-.62,.62])t.caixa(aco,x,.9,.37,.04,.16,.14,.008)
  t.caixa(vidro,0,1.39,.1,1.6,.52,.016,0);for(const s of [-1,1])t.caixa(vidro,s*.49,1.08,.1,.62,.1,.016,0);t.caixa(aco,0,1.655,.1,1.62,.035,.045,.008);t.caixa(aco,0,1.13,.1,.4,.025,.03,.006);for(const s of [-1,1])t.caixa(aco,s*.19,1.075,.1,.025,.11,.03,.006)
  for(let i=0;i<9;i++)t.caixa(cz,cs(i*2*pi/9)*(i?.05:0),1.42+sn(i*2*pi/9)*(i?.05:0),.111,.012,.012,.003,0)
  t.em(-.38,1.035,.46,()=>{t.caixa(tinta(0x14365c,.6),0,0,0,.13,.018,.17,.004);t.caixa(amarelo,0,.01,-.02,.05,.003,.05,0);t.caixa(amarelo,0,.01,.045,.08,.003,.012,0)},0,.25)
  t.caixa(negro,.42,1.05,.46,.13,.05,.14,.012);t.caixa(tela(0x39d353,1.5),.42,1.078,.47,.08,.004,.09,0)
  cano(t,aco,.012,[.12,1.02,.3],[.12,1.2,.22]);t.caixa(negro,.12,1.23,.22,.11,.08,.07,.02);t.em(.12,1.23,.256,()=>t.disco(tela(0x2f8fff),0,0,0,.022,.012,12),pi/2)
  for(const s of [-1,1]){t.caixa(c,s*.85,.575,-.55,.08,1.15,1.6,.02);t.caixa(inox,s*.85,1.165,-.55,.11,.03,1.62,.008);cano(t,aco,.03,[s*.7,1.1,.2],[s*.7,2.42,.2])}
  t.caixa(az,0,2.62,.2,1.6,.45,.08,.02);t.caixa(amarelo,0,2.41,.2,1.6,.035,.095,.006);t.caixa(inox,0,2.855,.2,1.62,.025,.095,.006)
  t.caixa(md,0,.74,-.15,1.5,.05,.55,.01);for(const x of [-.72,.72])t.caixa(cz,x,.36,-.2,.04,.72,.4,.008)
  monitor(t,.42,.99,-.14,.42,.3,pi-15*G,.07);t.caixa(negro,.02,.775,-.27,.32,.018,.12,.004);for(let i=0;i<8;i++)for(let j=0;j<3;j++)t.caixa(creme,-.12+i*.04,.788,-.305+j*.033,.028,.006,.022,0)
  t.disco(md,-.42,.765,-.2,.035,.07,10);t.bola(md,-.42,.855,-.2,.035,.03,.035,{q:1});t.disco(negro,-.42,.765,-.2,.04,.018,10);t.caixa(tinta(0xc62828,.5),-.58,.775,-.2,.11,.02,.08,.005)
  t.caixa(escuro,0,.43,-.55,.45,.09,.45,.035);t.caixa(escuro,0,.75,-.8,.45,.6,.08,.035);cano(t,aco,.03,[0,.4,-.76],[0,.55,-.79]);cano(t,cromo,.04,[0,.08,-.55],[0,.4,-.55]);roda(5,a=>{cano(t,negro,.024,[0,.09,-.55],[cs(a)*.26,.055,-.55+sn(a)*.26]);t.disco(borracha,cs(a)*.26,0,-.55+sn(a)*.26,.032,.045,8)})
  return {}},
 esteira_triagem(m,p){const {t}=m,cor=tinta(p.principal,.85),pn=tinta(0x546e7a,.45,.35),lat=amarelo
  // Lona com emendas, laterais amarelas, tambores nas pontas, roletes de retorno, pés com travessas, motor, parada de emergência e pórtico leitor.
  t.caixa(cor,0,.87,0,7.82,.06,.9,.008);for(let i=0;i<20;i++)t.caixa(tinta(0x46555e,.8),-3.8+i*.4,.902,0,.03,.004,.9,0)
  for(const x of [-3.91,3.91]){cano(t,aco,.075,[x,.825,-.45],[x,.825,.45]);cano(t,escuro,.03,[x,.825,-.52],[x,.825,.52])}
  for(const s of [-1,1]){t.caixa(lat,0,.85,s*.48,8,.18,.06,.015);t.caixa(inox,0,.955,s*.48,8,.025,.035,.006);for(let x=-3.8;x<3.9;x+=.475)t.disco(escuro,x,.82,s*.507,.014,.008,6)}
  for(let x=-3;x<=3.1;x+=.75)cano(t,aco,.045,[x,.66,-.45],[x,.66,.45])
  for(let i=0;i<5;i++){const x=-3.6+i*1.8;for(const s of [-1,1]){t.caixa(pn,x,.39,s*.4,.08,.74,.08,.012);t.disco(escuro,x,0,s*.4,.07,.03,10);t.caixa(pn,x,.69,s*.46,.07,.16,.03,.006)}cano(t,pn,.025,[x,.22,-.4],[x,.22,.4]);if(i<4)for(const s of [-1,1])cano(t,pn,.02,[x,.22,s*.4],[x+1.8,.22,s*.4])}
  t.caixa(tinta(0x1565c0,.4,.3),3.6,.6,.64,.34,.24,.22,.05);for(let i=0;i<5;i++)t.caixa(escuro,3.48+i*.05,.6,.757,.02,.22,.012,.003);cano(t,escuro,.07,[3.91,.825,.55],[3.91,.62,.64],[3.76,.6,.64])
  t.caixa(amarelo,-3.2,.82,.55,.14,.14,.09,.02);t.em(-3.2,.82,.595,()=>t.disco(tinta(0xd32f2f,.4),0,0,0,.045,.04,14),pi/2)
  for(const s of [-1,1]){t.caixa(escuro,2.4,.89,s*.535,.09,.08,.05,.012);t.disco(brilho(s>0?0xff2a2a:0x39d353,1.8),2.4,.93,s*.535,.012,.008,8)}
  return {}}
}
function mad(){return tinta(0x8d6e63,.6)}

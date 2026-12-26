import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {roda,aco,acoE,grafite,borracha,branco,parafuso} from './objects.js'
import {giraZ} from './household.js'
// Máquinas com posto de operador: assento, volante, estribo e pega-mão existem na malha e no contrato de embarque.
// Frente em +z. As rodas são partes com wheelRadius, giradas pela distância andada.
const preto=0x22262a,sn=Math.sin,cs=Math.cos
const deitado=(t,x,y,z,fn)=>t.em(x,y,z,fn,0,0,pi/2) // o que sobe em y passa a andar em x

export function pneuTrator(m,x,R,z,w,aro,n){
 const p=m.parte(x,R,z),t=p.t;p.g.userData.wheelRadius=R
 deitado(t,0,0,0,()=>{
   t.torno(borracha,[[R*.58,-w/2],[R*.88,-w/2],[R*.94,-w*.38],[R*.94,w*.38],[R*.88,w/2],[R*.58,w/2]],{n:30})
   t.torno(aro,[[R*.6,-w*.46],[R*.6,-w*.3],[R*.5,-w*.12],[R*.24,-w*.08],[R*.24,w*.08],[R*.5,w*.12],[R*.6,w*.3],[R*.6,w*.46]].reverse(),{n:26})
   t.torno(aro,[[0,-w*.14],[R*.52,-w*.12],[R*.52,w*.12],[0,w*.14]],{n:26});t.torno(grafite,[[0,-w*.3],[R*.16,-w*.28],[R*.16,w*.28],[0,w*.3]],{n:16})
   for(const s of [-1,1])roda(8,a=>t.em(sn(a)*R*.36,s*w*.13,cs(a)*R*.36,()=>t.torno(acoE,[[0,-.012],[R*.035,-.012],[R*.035,.012],[0,.014]],{n:6})))
 })
 // Garras em V: a ponta toca o chão exatamente no raio de rolagem.
 for(let i=0;i<n;i++)for(const s of [-1,1]){const a=(i+(s>0?.5:0))*2*pi/n;t.em(0,cs(a)*R*.955,sn(a)*R*.955,()=>t.caixa(borracha,s*w*.23,0,0,w*.52,R*.09,R*.085,.008,0,s*.5),a)}
}
export function banco(t,y,z,c=preto){
 t.torno(grafite,[[.12,y-.44],[.12,y-.4],[.06,y-.36],[.06,y-.2],[.14,y-.14]],{n:14,z})
 t.caixa(c,0,y-.06,z,.46,.12,.44,.045);t.caixa(c,0,y+.26,z-.23,.44,.46,.1,.045,-.12);t.caixa(tom(c,1.5),0,y+.26,z-.176,.3,.3,.012,.004,-.12)
 for(const s of [-1,1]){t.caixa(c,s*.27,y+.14,z-.06,.06,.05,.3,.018);t.talo(grafite,[[s*.27,y+.13,z-.18],[s*.25,y-.02,z-.2]],.014,.014,6)}
}
export function volante(t,y,z,rx=.55,R=.185){t.em(0,y,z,()=>{t.anel(preto,R,.016,{n:26,m:7});t.torno(preto,[[0,-.02],[.045,-.015],[.045,.012],[0,.02]],{n:14});roda(3,a=>t.talo(grafite,[[0,0,0],[sn(a)*R,0,cs(a)*R]],.011,.01,6))},-rx)}
const degrau=(t,x,y,z,s)=>{t.caixa(grafite,x,y-.015,z,.2,.03,.36,.008);for(let i=0;i<4;i++)t.caixa(0xf2b632,x-.07+i*.045,y+.001,z,.012,.004,.32,0);for(const d of [-.16,.16])t.talo(grafite,[[x-s*.02,y,z+d],[x-s*.1,y+.3,z+d]],.014,.014,6)}

export const MAQUINAS={
 trator(m,p){
  const {t}=m,c=tinta(p.cor,.38),esc=tinta(tom(p.cor,.72),.45),aro=tinta(0xf2c230,.4)
  t.caixa(grafite,0,.72,.3,.44,.3,2.1,.03);t.caixa(esc,0,.86,-1,1.24,.4,.56,.06);t.caixa(grafite,0,.47,1.1,1.2,.13,.16,.03);t.caixa(grafite,0,.6,1.1,.3,.26,.3,.03)
  t.caixa(c,0,1.2,.74,.64,.52,1.26,.09);t.caixa(tom(p.cor,1.2),0,1.468,.74,.3,.012,1.1,.004);t.caixa(preto,0,1.15,1.37,.5,.4,.03,.02);for(let i=0;i<6;i++)t.caixa(acoE,0,.99+i*.065,1.388,.42,.016,.012,.003)
  for(const s of [-1,1]){
   t.caixa(preto,s*.322,1.12,.78,.014,.28,.86,.004);for(let i=0;i<9;i++)t.caixa(grafite,s*.331,1.12,.41+i*.092,.01,.24,.024,.002);t.caixa(0xfaf6ea,s*.324,1.35,.74,.01,.05,1.1,.002)
   t.em(s*.17,1.4,1.372,()=>giraZ(t,0,0,0,()=>{t.torno(aco,[[.075,-.01],[.078,.02],[.066,.024]],{n:20});t.disco(brilho(0xfff1cf,1.1),0,.012,0,.066,.008,20)}))
   // Para-lama em arco sobre a roda traseira, com lanterna.
   for(let i=0;i<9;i++){const a=-.62+i*.27;t.caixa(c,s*.87,.85+cs(a)*.97,-1-sn(a)*.97,.56,.035,.275,.01,-a)}t.caixa(c,s*.6,1.42,-1.02,.03,.62,1.1,.01)
   t.caixa(brilho(0xe5392f,.7),s*.98,1.36,-1.9,.12,.09,.03,.008);t.caixa(0xf6c52e,s*.8,1.36,-1.9,.1,.09,.03,.008)
   degrau(t,s*.66,.36,.2,s);degrau(t,s*.6,.66,.2,s);t.talo(0xf2b632,[[s*.5,1.02,.0],[s*.56,1.15,-.02],[s*.56,1.72,-.02],[s*.5,1.82,-.02]],.016,.016,8)
   t.talo(grafite,[[s*.5,1.0,-1.12],[s*.52,2.5,-1.12]],.04,.036,8);t.talo(grafite,[[s*.52,2.45,-1.12],[s*.5,2.52,-.7],[s*.48,2.55,-.1]],.026,.022,7)
   t.talo(grafite,[[s*.3,.72,-1.25],[s*.36,.5,-1.8]],.03,.026,7);t.talo(aco,[[s*.24,1.02,-1.2],[s*.34,.6,-1.6]],.018,.018,6)
  }
  t.caixa(0xd9dee0,.02,.93,-.45,1.16,.03,1.0,.006);for(let i=0;i<8;i++)t.caixa(0x9aa3a5,-.42+i*.12,.947,-.4,.02,.005,.8,0)
  t.caixa(grafite,0,1.3,.07,.5,.44,.13,.03);t.em(0,1.46,-.002,()=>{t.caixa(preto,0,0,0,.42,.15,.02,.01);for(const [x,k] of [[-.12,0xffffff],[0,0xf6c52e],[.12,0xffffff]])giraZ(t,x,0,-.012,()=>t.disco(k,0,-.006,0,.045,.006,18))},.35)
  t.talo(grafite,[[0,1.2,.08],[0,1.6,-.2]],.024,.02,8);volante(t,1.62,-.23);banco(t,1.4,-.74,0x2a2f34);for(const [x,k] of [[.33,0xe5392f],[.39,preto]]){t.talo(aco,[[x,.94,-.42],[x+.01,1.24,-.5]],.009,.009,6);t.bola(k,x+.01,1.26,-.505,.024,.028,.024,{q:1})}
  t.caixa(c,0,2.58,-.62,1.24,.09,1.34,.04);t.caixa(tom(p.cor,.7),0,2.53,-.62,1.16,.02,1.26,.004);t.torno(brilho(0xf59a1c,.9),[[.05,2.62],[.055,2.64],[.045,2.72],[0,2.735]],{n:14,x:.42,z:-1})
  t.torno(aco,[[.04,1.42],[.04,1.6],[.055,1.62],[.055,1.95],[.036,1.98],[.034,2.28]],{n:14,x:.2,z:1.06});t.em(.2,2.29,1.03,()=>t.disco(acoE,0,0,.03,.042,.01,14),-.5);t.torno(preto,[[.05,1.44],[.05,1.66],[.075,1.68],[.075,1.76],[.03,1.79],[0,1.79]],{n:16,x:-.18,z:1.06})
  for(let i=0;i<5;i++)t.caixa(esc,-.2+i*.1,.74,1.47,.085,.34,.14,.02);t.caixa(grafite,0,.6,-1.62,.12,.06,.5,.012);parafuso(t,0,.63,-1.8,.03)
  for(const s of [-1,1]){pneuTrator(m,s*.9,.85,-1,.46,aro,11);pneuTrator(m,s*.75,.45,1.1,.28,aro,10)}
  return {assentos:[{pos:[0,.945,-.74],giro:0,altura:.455,nome:'piloto',motorista:true,pernas:'abertas',inclina:.06,maos:[[.17,1.64,-.24],[-.17,1.64,-.24]],pesEm:[.22,.945,-.2],subida:{x:.62,z:.2,degraus:[.36,.66],pega:[.56,[1.25,1.62],-.02]}}]}
 },
 rolo_compressor(m,p){
  const {t}=m,c=tinta(p.color,.38),esc=tinta(tom(p.color,.7),.45)
  t.caixa(grafite,0,.78,0,1.1,.42,1.5,.05);t.caixa(c,0,1.0,-.1,1.5,.2,1.3,.03);t.caixa(0xd9dee0,0,1.11,-.12,1.44,.03,1.16,.006);for(let i=0;i<9;i++)t.caixa(0x9aa3a5,-.56+i*.14,1.127,-.12,.02,.005,1.0,0)
  // Casa do motor sobre o tambor da frente e tanque de água sobre o de trás.
  t.caixa(c,0,1.68,1.32,1.36,.56,1.5,.1);t.caixa(preto,0,1.68,2.075,1,.34,.02,.02);for(let i=0;i<5;i++)t.caixa(acoE,0,1.55+i*.065,2.09,.9,.016,.012,.003);t.caixa(c,0,1.62,-1.42,1.36,.42,1.3,.1);t.torno(preto,[[.08,1.82],[.09,1.84],[.09,1.88],[0,1.9]],{n:16,gomos:8,amp:.12,x:.3,z:-1.5})
  for(const s of [-1,1]){
   for(const f of [-1,1]){t.caixa(esc,s*.86,1.02,f*1.5,.09,.72,.3,.03);t.caixa(esc,s*.86,1.32,f*1.25,.09,.2,1.0,.03);deitado(t,s*.9,.7,f*1.5,()=>t.torno(acoE,[[0,-.03],[.1,-.03],[.1,.03],[0,.035]],{n:16}))}
   t.caixa(preto,s*.683,1.7,1.35,.014,.3,.9,.004);for(let i=0;i<8;i++)t.caixa(grafite,s*.692,1.7,.98+i*.105,.01,.26,.026,.002);for(let i=0;i<5;i++)t.caixa(i%2?preto:0xf2b632,s*.683,1.52,-1.86+i*.2,.012,.1,.19,.002)
   t.em(s*.45,1.86,2.08,()=>giraZ(t,0,0,0,()=>{t.torno(aco,[[.07,-.01],[.072,.02],[.06,.024]],{n:18});t.disco(brilho(0xfff1cf,1.1),0,.012,0,.06,.008,18)}));t.caixa(brilho(0xe5392f,.7),s*.5,1.68,-2.075,.16,.09,.02,.006)
   degrau(t,s*.86,.4,-.12,s);degrau(t,s*.82,.78,-.12,s);t.talo(0xf2b632,[[s*.72,1.12,.36],[s*.8,1.25,.36],[s*.8,1.95,.36],[s*.7,2.05,.36]],.018,.018,8)
   for(const z of [-.86,.52])t.talo(grafite,[[s*.68,1.1,z],[s*.68,3.02,z]],.035,.032,8)
   t.talo(0xf2b632,[[s*.72,1.12,-.76],[s*.72,1.7,-.76],[s*.72,1.7,-.5]],.016,.016,7)
  }
  t.caixa(0xf2f0e6,0,3.06,-.17,1.62,.09,1.72,.04);t.caixa(c,0,3.02,-.17,1.66,.03,1.76,.008);t.torno(brilho(0xf59a1c,.9),[[.055,3.1],[.06,3.12],[.05,3.2],[0,3.22]],{n:14,x:.55,z:-.8})
  t.caixa(grafite,0,1.4,.42,.66,.56,.18,.04);t.em(0,1.7,.33,()=>{t.caixa(preto,0,0,0,.5,.16,.02,.01);for(const [x,k] of [[-.15,0xffffff],[0,0xffffff],[.15,0xf6c52e]])giraZ(t,x,0,-.012,()=>t.disco(k,0,-.006,0,.05,.006,18))},.4)
  t.talo(grafite,[[0,1.4,.36],[0,1.78,.1]],.026,.022,8);volante(t,1.8,.07);banco(t,1.59,-.45,0x2a2f34);for(const s of [-1,1]){t.talo(aco,[[s*.36,1.13,-.2],[s*.36,1.5,-.24]],.01,.01,6);t.bola(s>0?0xe5392f:preto,s*.36,1.52,-.243,.026,.03,.026,{q:1})}
  // Barra de aspersão e raspador diante de cada tambor.
  for(const f of [-1,1]){t.talo(aco,[[-.7,1.34,f*1.9],[.7,1.34,f*1.9]],.022,.022,8);for(let i=0;i<6;i++)t.torno(latao,[[.008,1.27],[.016,1.29],[.016,1.32]],{n:8,x:-.55+i*.22,z:f*1.9});t.caixa(grafite,0,.98,f*(1.5-.71),1.5,.05,.06,.01)
   const d=m.parte(0,.7,f*1.5),a=tinta(0x9aa5ae,.32,.35);d.g.userData.wheelRadius=.7
   deitado(d.t,0,0,0,()=>{d.t.torno(a,[[.6,-.79],[.66,-.795],[.7,-.77],[.7,.77],[.66,.795],[.6,.79]],{n:44});for(const s of [-1,1]){d.t.torno(esc,s>0?[[.62,.74],[.12,.7],[0,.7]]:[[0,-.7],[.12,-.7],[.62,-.74]],{n:32});roda(6,q=>d.t.em(sn(q)*.36,s*.735,cs(q)*.36,()=>d.t.caixa(tom(p.color,.9),0,0,0,.09,.03,.42,.01,0,q)));roda(8,q=>d.t.em(sn(q)*.17,s*.74,cs(q)*.17,()=>d.t.torno(acoE,[[0,-.02],[.02,-.02],[.02,.02],[0,.022]],{n:6})))}})
  }
  return {assentos:[{pos:[0,1.127,-.45],giro:0,altura:.463,nome:'piloto',motorista:true,pernas:'abertas',inclina:.06,maos:[[.17,1.82,.06],[-.17,1.82,.06]],pesEm:[.22,1.127,.08],subida:{x:.86,z:-.12,degraus:[.4,.78],pega:[.8,[1.35,1.8],.36]}}],
   rotulos:[['7 T',preto,0,1.92,2.092,.34,.12]]}
 }
}
const latao=tinta(0xc79a4a,.28,.4)

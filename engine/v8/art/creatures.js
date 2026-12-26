import {pi} from '../mesh.js'
import {tom,tinta} from './garden.js'

// Mar, insetos, répteis e o tiranossauro. Tamanho final da biblioteca (metros), frente em +Z.
// Cada criatura devolve as mesmas animações do modelo antigo: update(t) e andar(d).
const sn=Math.sin,cs=Math.cos,preto=0x1b1f22
// Corpo por seções [z,y,meia largura,meia altura]. cor(u,j): u vai de -1 (barriga) a 1 (dorso).
function corpo(t,sec,cor,n=16){
  const P=(j,i)=>{const [z,y,w,h]=sec[j],a=i*2*pi/n;return [sn(a)*w,y+cs(a)*h,z]}
  for(let j=0;j<sec.length-1;j++)for(let i=0;i<n;i++){
    const c=typeof cor==='function'?cor(cs((i+.5)*2*pi/n),j,(i+.5)*2*pi/n):cor
    if(sec[j][2]>1e-5)t.tri(c,P(j,i),P(j+1,i),P(j,i+1));if(sec[j+1][2]>1e-5)t.tri(c,P(j,i+1),P(j+1,i),P(j+1,i+1))
  }
}
const lateral=(t,c,pts,e,x=0,y=0,z=0,rx=0,rz=0)=>t.em(x,y,z,()=>t.em(0,0,0,()=>t.placa(c,pts,e),0,-pi/2),rx,0,rz)
const deitada=(t,c,pts,e,x=0,y=0,z=0,ry=0,rz=0)=>t.em(x,y,z,()=>t.em(0,0,0,()=>t.placa(c,pts,e),pi/2),0,ry,rz)
function olho(t,x,y,z,r,iris=preto){for(const s of [-1,1]){t.bola(0xfaf7ef,s*x,y,z,r,r,r,{q:2});t.bola(iris,s*(x+r*.38),y,z+r*.42,r*.72,r*.76,r*.72,{q:2});t.bola(0xffffff,s*(x+r*.72),y+r*.42,z+r*.95,r*.2,r*.2,r*.2,{q:1})}}
const olhoEscuro=(t,x,y,z,r)=>{for(const s of [-1,1]){t.bola(preto,s*x,y,z,r*.7,r,r,{q:2});t.bola(0xffffff,s*(x+r*.5),y+r*.4,z+r*.5,r*.26,r*.26,r*.26,{q:1})}}
const lado=f=>{for(const s of [-1,1])f(s)}

function cetaceo(m,p,{sec,cor,rabo,leque,nadadeira,dorsal,vel,extra}){
  const {t}=m;corpo(t,sec,cor,20);if(dorsal)lateral(t,...dorsal);extra?.(t)
  const r=m.parte(0,rabo.y??0,rabo.z);corpo(r.t,rabo.sec,rabo.cor??cor,14)
  lado(s=>deitada(r.t,rabo.tom,leque.map(([x,z])=>[s*x,z]),rabo.e,0,rabo.fim[0],rabo.fim[1]))
  const nad=[-1,1].map(s=>{const n=m.parte(s*nadadeira.x,nadadeira.y,nadadeira.z);deitada(n.t,nadadeira.cor,nadadeira.pts.map(([x,z])=>[s*x,z]),nadadeira.e,0,0,0,0,-s*.42);return {g:n.g,s}})
  return {update(k){const a=sn(k*vel+p.fase);r.g.rotation.x=a*.3;m.r.rotation.x=-a*.035;m.r.position.y=p.altura+sn(k*1.1+p.fase)*.05*p.escala;for(const {g,s} of nad)g.rotation.z=s*sn(k*vel*.6+p.fase)*.22}}
}
export const CRIATURAS={
 tubarao(m,p){
  const c=p.cor,cl=0xeef2f5,{t}=m,cor=u=>u<-.22?cl:u<.05?tom(c,1.12):c
  corpo(t,[[1.5,.02,.012,.012],[1.42,.02,.1,.075],[1.2,.03,.21,.17],[.85,.02,.3,.28],[.4,0,.345,.38],[0,0,.33,.39],[-.5,.01,.24,.3],[-1,.03,.14,.18],[-1.4,.05,.07,.1],[-1.55,.05,.055,.08]].reverse(),cor,18)
  lateral(t,c,[[.34,0],[.1,.3],[-.06,.5],[-.16,.52],[-.17,.32],[-.12,.0]],.055,0,.33,0);lateral(t,c,[[.1,0],[-.06,.13],[-.09,.13],[-.07,0]],.03,0,.18,-1.02)
  lateral(t,cl,[[.1,0],[-.05,-.12],[-.09,-.12],[-.07,0]],.03,0,-.12,-1.05)
  lado(s=>{for(let i=0;i<5;i++)t.caixa(tom(c,.55),s*(.318+.006*i),.02,.68-.07*i,.022,.19,.012,.003);deitada(t,c,[[0,.12],[.12,.1],[.44,-.24],[.42,-.31],[.1,-.18],[0,-.18]].map(([x,z])=>[s*x,z]),.04,s*.26,-.16,.42,0,-s*.38);deitada(t,c,[[0,.08],[.16,-.12],[.15,-.16],[0,-.1]].map(([x,z])=>[s*x,z]),.026,s*.13,-.17,-.66,0,-s*.4);t.bola(tom(c,.45),s*.075,.0,1.42,.014,.012,.02,{q:1})})
  olhoEscuro(t,.235,.09,1.12,.044)
  t.em(0,-.095,1.13,()=>{for(let i=0;i<9;i++){const a=-1.15+i*.2875;t.em(sn(a)*.165,.004*Math.abs(i-4),cs(a)*.13-.07,()=>t.placa(0xffffff,[[-.017,.022],[.017,.022],[0,-.024]],.008),.25,a)}t.talo(0x7c3b3b,Array.from({length:9},(_,i)=>{const a=-1.25+i*.3125;return [sn(a)*.175,.026,cs(a)*.13-.075]}),.012,.012,5)})
  const r=m.parte(0,.05,-1.5);corpo(r.t,[[.03,0,.057,.082],[-.12,.01,.05,.06],[-.24,.02,.028,.05]].reverse(),cor,12);lateral(r.t,c,[[.02,.0],[-.2,.2],[-.44,.62],[-.6,.66],[-.52,.4],[-.36,.1],[-.42,-.14],[-.5,-.3],[-.38,-.28],[-.16,-.08]],.04,0,.01,-.04)
  return {update(k){const a=sn(k*5+p.fase);r.g.rotation.y=a*.42;m.r.rotation.y=a*.05;m.r.position.y=p.altura+sn(k*1.3+p.fase)*.05*p.escala}}
 },
 baleia(m,p){
  const c=p.cor,cl=0xdfe8f0
  return cetaceo(m,p,{vel:1.2,cor:(u,j,a)=>j>=6&&u<-.18?(Math.round(a*20/(2*pi)-.5)%2?cl:tom(cl,.82)):u<-.3?cl:u>.8?tom(c,.92):c,
   sec:[[4.5,-.1,.2,.12],[4.3,-.08,.72,.42],[3.7,-.04,1.02,.72],[2.7,0,1.2,1],[1.4,0,1.26,1.14],[0,0,1.18,1.12],[-1.4,.04,.94,.92],[-2.8,.1,.6,.62],[-4,.16,.3,.36],[-4.5,.18,.21,.27]].reverse(),
   rabo:{y:.18,z:-4.4,sec:[[.1,0,.215,.275],[-.35,.02,.18,.18],[-.8,.03,.12,.1]].reverse(),tom:c,e:.09,fim:[.03,-.62]},leque:[[0,.24],[.5,.14],[1.3,-.28],[1.72,-.72],[1.2,-.66],[.5,-.52],[.1,-.4],[0,-.42]],
   nadadeira:{x:1.02,y:-.5,z:2.1,cor:tom(c,.86),e:.11,pts:[[0,.3],[.5,.2],[1.25,-.5],[1.28,-.72],[.6,-.42],[0,-.28]]},dorsal:[tom(c,.86),[[.35,0],[-.1,.28],[-.26,.27],[-.22,0]],.09,0,.86,-2.3],
   extra(t){lado(s=>{t.bola(tom(c,.7),s*1.08,-.12,3.05,.09,.15,.2,{q:2});t.bola(preto,s*1.15,-.12,3.08,.06,.1,.1,{q:2});t.bola(0xffffff,s*1.2,-.07,3.13,.025,.028,.028,{q:1});t.bola(tom(c,.5),s*.11,1.0,2.1,.05,.04,.16,{q:1});t.talo(tom(c,.6),[[s*.25,-.13,4.47],[s*.75,-.16,4.25],[s*1.07,-.22,3.6],[s*1.17,-.3,3.1]],.022,.022,4)});for(let i=0;i<22;i++){const a=i*2.4,z=3.4-.27*i;t.bola(tom(c,1.25),sn(a)*.3,1.02-.012*Math.abs(i-8)-(z<-1?-(z+1)*.12:0)-Math.abs(sn(a))*.05-(z>2.7?(z-2.7)*.33:0),z,.05,.025,.05,{q:1})}}})
 },
 golfinho(m,p){
  const c=p.cor,cl=0xeef4fa
  return cetaceo(m,p,{vel:5,cor:(u,j)=>u<-.38?cl:u<.08&&j>2&&j<10?tom(c,1.2):c,
   sec:[[1.4,-.075,.035,.022],[1.33,-.072,.052,.036],[1.12,-.062,.062,.048],[1.05,-.03,.105,.1],[.96,.0,.155,.165],[.75,.012,.205,.225],[.4,.01,.24,.268],[0,.01,.235,.26],[-.4,.02,.175,.2],[-.75,.03,.1,.125],[-1.02,.035,.055,.08]].reverse(),
   rabo:{y:.035,z:-.98,sec:[[.04,0,.058,.083],[-.12,.0,.044,.05],[-.24,0,.03,.026]].reverse(),tom:c,e:.022,fim:[0,-.2]},leque:[[0,.08],[.12,.05],[.32,-.12],[.4,-.27],[.27,-.21],[.08,-.13],[0,-.12]],
   nadadeira:{x:.19,y:-.13,z:.55,cor:tom(c,.86),e:.026,pts:[[0,.09],[.1,.05],[.31,-.2],[.29,-.25],[.12,-.13],[0,-.09]]},dorsal:[tom(c,.86),[[.2,0],[.03,.2],[-.12,.31],[-.17,.3],[-.12,.14],[-.12,0]],.032,0,.245,-.05],
   extra(t){olhoEscuro(t,.168,.02,.86,.03);t.bola(tom(c,.45),0,.225,.72,.022,.012,.022,{q:1});lado(s=>t.talo(tom(c,.55),[[s*.045,-.078,1.35],[s*.066,-.07,1.13],[s*.14,-.05,.98],[s*.165,-.02,.93]],.006,.006,4))}})
 },
 orca(m,p){
  const c=0x1f2428,cl=0xf7f8f8
  return cetaceo(m,p,{vel:2,cor:(u,j)=>u<-.5||(j>6&&u<-.3)?cl:j===3&&u<.1&&u>-.5?cl:c,
   sec:[[2.55,-.05,.05,.04],[2.45,-.05,.28,.24],[2.1,-.01,.5,.48],[1.5,.02,.66,.7],[.7,.03,.72,.8],[-.1,.03,.68,.78],[-1,.05,.48,.56],[-1.7,.08,.28,.34],[-2.25,.1,.16,.22]].reverse(),
   rabo:{y:.1,z:-2.2,sec:[[.06,0,.165,.225],[-.25,.01,.12,.12],[-.45,.02,.08,.07]].reverse(),tom:c,e:.05,fim:[.02,-.34]},leque:[[0,.16],[.26,.1],[.66,-.18],[.82,-.42],[.56,-.36],[.16,-.24],[0,-.24]],
   nadadeira:{x:.55,y:-.32,z:1.15,cor:c,e:.07,pts:[[0,.24],[.26,.2],[.62,-.12],[.62,-.34],[.4,-.42],[.12,-.26],[0,-.2]]},dorsal:[c,[[.38,0],[.12,.62],[-.1,1.18],[-.2,1.2],[-.2,.6],[-.3,0]],.09,0,.72,.05],
   extra(t){lado(s=>{t.em(s*.565,.24,1.78,()=>t.bola(cl,0,0,0,.05,.11,.24,{q:2}),0,s*.32,-s*.35);t.bola(preto,s*.545,.03,1.98,.035,.045,.05,{q:2});t.bola(0xffffff,s*.575,.05,2.01,.014,.014,.014,{q:1})});t.em(0,.72,-.62,()=>t.bola(0x9aa4aa,0,0,0,.3,.05,.32,{q:2}),-.26)}})
 },
 polvo(m,p){
  const c=p.cor,{t}=m;t.bola(c,0,.3,-.03,.235,.3,.25,{q:3,rugas:.03});t.bola(c,0,.06,.02,.2,.13,.2,{q:2});olho(t,.105,.18,.17,.058,0x3a2a1a);t.talo(tom(c,.6),[[-.06,.075,.2],[0,.055,.215],[.06,.075,.2]],.009,.009,5)
  for(let i=0;i<11;i++){const a=i*2.4;t.bola(tom(c,.82),sn(a)*.2,.36+.12*cs(i*1.7),-.06+cs(a)*.17,.028,.028,.028,{q:1})}
  const segs=[];for(let i=0;i<8;i++){const a=(i+.5)*pi/4;let pai=m.parte(sn(a)*.13,.03,cs(a)*.13,undefined,a);for(let k=0;k<5;k++){const s=k?m.parte(0,0,.115,pai.g):pai,r0=.052-.0095*k,r1=.052-.0095*(k+1);s.t.talo(c,[[0,0,-.012],[0,0,.06],[0,0,.12]],r0,r1,8);for(const q of [.03,.085])lado(e=>s.t.bola(0xfbe3dc,e*r0*.42,-r0*.72,q,r0*.3,r0*.28,r0*.3,{q:1}));segs.push({g:s.g,k,i});pai=s}}
  const pose=k=>{for(const s of segs)s.g.rotation.x=(s.k?.16:.2)+sn(k*2+p.fase+s.i+s.k*.8)*.2-(s.k>2?.42:0)};pose(0);return {update:pose}
 },
 agua_viva(m,p){
  const c=tinta(p.cor,.25,0,.55),b=tinta(p.cor,.3,0,.75),{r}=m,sino=m.parte(0,0,0),pr=[[.205,-.035],[.215,0],[.205,.07],[.165,.135],[.1,.18],[0,.2]]
  sino.t.torno(c,pr,{n:24,gomos:8,amp:.07});sino.t.torno(b,[[0,.02],[.1,.03],[.125,.07],[.07,.13],[0,.145]],{n:12,gomos:4,amp:.4});for(let i=0;i<8;i++){const a=i*pi/4;sino.t.bola(b,sn(a)*.205,-.04,cs(a)*.205,.018,.02,.018,{q:1})}
  const fios=[];for(let i=0;i<12;i++){const a=i*pi/6,q=i%2?.17:.075,f=m.parte(sn(a)*q,-.03,cs(a)*q),l=i%2?.38:.5,o=Array.from({length:9},(_,k)=>[.018*sn(k*1.1+i),-l*k/8,.018*cs(k*1.3+i)]);f.t.talo(i%2?c:b,o,i%2?.006:.017,.002,i%2?4:6);fios.push(f.g)}
  return {update(k){const e=1+sn(k*3+p.fase)*.13;sino.g.scale.set(e,2-e,e);r.position.y=p.altura+sn(k*1.5+p.fase)*.15;fios.forEach((f,i)=>{f.rotation.z=sn(k*2+i)*.2;f.rotation.x=cs(k*1.7+i*.8)*.2})}}
 },
 caranguejo(m){
  const c=0xe0512a,e=tom(c,.78),{t}=m;t.em(0,.125,0,()=>{corpo(t,[[-.13,0,.06,.02],[-.11,.005,.13,.045],[-.02,.01,.2,.065],[.07,.008,.19,.058],[.12,0,.12,.03],[.135,0,.06,.012]],u=>u<-.1?0xf2c49a:c,16);for(let i=0;i<9;i++)t.bola(e,.11*sn(i*2.4)*Math.sqrt(i/9)*1.3,.068-.02*(i/9),-.03+.07*cs(i*2.4)*Math.sqrt(i/9),.012,.007,.012,{q:1});lado(s=>{for(let i=0;i<3;i++)t.em(s*(.165+.012*i),.005,.07-.035*i,()=>t.placa(e,[[0,-.012],[s*.035,0],[0,.012]],.014),0)})})
  lado(s=>{t.talo(e,[[s*.045,.15,.105],[s*.055,.2,.13]],.009,.008,6);t.bola(0xfaf7ef,s*.056,.213,.132,.023,.023,.023,{q:2});t.bola(preto,s*.058,.215,.147,.014,.015,.012,{q:2})});t.talo(e,[[-.035,.12,.13],[0,.112,.137],[.035,.12,.13]],.005,.005,4)
  const garras=[-1,1].map(s=>{const a=m.parte(s*.155,.12,.09),k=s>0?1.12:.95;a.t.talo(c,[[0,0,0],[s*.055,.005,.03],[s*.075,.005,.07]],.022,.026,7);a.t.em(s*.075,.008,.09,()=>{a.t.bola(c,0,0,.02,.038*k,.028*k,.05*k,{q:2});for(const [q,l] of [[-1,.075],[1,.085]])a.t.talo(q>0?c:0xf6d9b8,[[q*.018*k,0,.045*k],[q*.036*k,0,.075*k],[q*.012*k,0,l*1.15*k+.02]],.0145*k,.004,6)},0,-s*.35);return a.g})
  const pernas=[];lado(s=>{for(let i=0;i<4;i++){const q=m.parte(s*.155,.105,.045-.05*i,undefined,s*(-.35+.24*i)*-1);q.t.talo(e,[[0,0,0],[s*.075,.045,0],[s*.105,.02,0]],.0125,.0105,6);q.t.talo(c,[[s*.1,.026,0],[s*.13,-.045,0],[s*.142,-.1,0]],.0095,.003,5);pernas.push(q.g)}})
  return {update(k){garras.forEach((g,i)=>{g.rotation.y=sn(k*3+i*2)*.26});pernas.forEach((g,i)=>{g.rotation.z=sn(k*8+i*1.6)*.09})}}
 },
 cavalo_marinho(m,p){
  const c=p.cor,e=tom(c,.76),{t,r}=m,dorso=Array.from({length:15},(_,i)=>{const u=i/14;return [0,.215-.29*u,-.012+.035*sn(u*pi)*(u<.62?1:.4)+(u>.7?-(u-.7)*.06:0)]})
  const raio=u=>.017+.034*Math.pow(sn(pi*Math.min(1,u*1.18+.06)),1.4)*(u<.8?1:.5);for(let i=0;i<14;i++){const u=i/14;t.talo(i%2?c:tom(c,1.12),[dorso[i],dorso[i+1]],raio(u)*(i%2?1.07:1),raio(u+1/14)*(i%2?1.07:1),10)}
  t.talo(c,Array.from({length:16},(_,i)=>{const a=i*.42,q=.036*(1-i/19);return [0,-.112+cs(a)*q,-.005+.0+sn(a)*q]}),.017,.004,8)
  t.bola(c,0,.243,.012,.034,.036,.04,{q:2});t.talo(c,[[0,.236,.035],[0,.222,.075],[0,.214,.115]],.0165,.0105,8);t.torno(e,[[.012,-.003],[.014,.004]],{n:8,x:0,y:.214,z:.117});olhoEscuro(t,.028,.252,.028,.0115)
  for(let i=0;i<5;i++){const a=-.5+i*.4;t.talo(e,[[0,.272,.012-.006*i],[0,.272+.026*cs(a),.012-.006*i-.02*sn(a)]],.006,.001,5)};for(let i=1;i<9;i++)t.bola(e,0,dorso[i][1],dorso[i][2]-raio(i/14)*1.05,.005,.007,.009,{q:1})
  const nad=m.parte(0,.09,-.032);for(let i=0;i<6;i++)nad.t.folha(tinta(tom(c,1.2),.5,0,.85),{l:.05,w:.022,sobe:.9-.3*i,cai:.2,n:2,giro:pi,dobra:.1})
  lado(s=>t.em(s*.026,.225,-.012,()=>t.folha(tinta(tom(c,1.2),.5,0,.85),{l:.028,w:.02,sobe:.2,cai:.2,n:2,giro:s*2.2}),0))
  return {update(k){r.position.y=p.altura+sn(k*1.2+p.fase)*.05;r.rotation.y=sn(k*.5)*.3;nad.g.rotation.y=sn(k*22+p.fase)*.3}}
 },
 foca(m,p){
  const c=0x7d939d,{t,r}=m,cl=0xc4d0d5
  t.em(0,0,0,()=>corpo(t,[[-.62,.12,.1,.07],[-.45,.17,.19,.15],[-.15,.24,.27,.235],[.12,.29,.265,.27],[.32,.37,.22,.27]],(u,j)=>u<-.35?cl:c,16))
  t.talo(c,[[0,.3,.2],[0,.42,.32],[0,.54,.42]],.235,.175,14);t.bola(c,0,.585,.45,.175,.17,.19,{q:3});lado(s=>{t.bola(cl,s*.05,.535,.61,.062,.05,.05,{q:2});for(let i=0;i<3;i++)t.talo(0xf6f3ec,[[s*.08,.54-.014*i,.645],[s*.19,.55-.03*i,.66]],.003,.001,3)});t.bola(preto,0,.575,.652,.03,.022,.02,{q:2});olhoEscuro(t,.098,.625,.565,.042)
  for(let i=0;i<13;i++){const a=-1+2*((i*.618)%1),z=-.4+.6*((i*.37)%1),k=1-Math.pow((z+.05)/.75,2);t.bola(tom(c,.72),sn(a)*.262*k,.27+cs(a)*.235*k-.05*(1-k),z,.035,.02,.035,{q:1})}
  lado(s=>t.em(s*.23,.15,.24,()=>{t.em(0,0,0,()=>t.placa(tom(c,.85),[[0,.05],[s*.2,-.09],[s*.21,-.13],[s*.12,-.135],[0,-.07]],.07),.0,-s*.35)}))
  const cauda=m.parte(0,.12,-.58);lado(s=>deitada(cauda.t,tom(c,.85),[[0,.08],[.07,.02],[.17,-.13],[.13,-.17],[.05,-.12],[0,-.05]].map(([x,z])=>[s*x,z]),.04,s*.015,0,0))
  return {update(k){cauda.g.rotation.x=-.12+sn(k*2)*.12;r.rotation.x=Math.max(0,sn(k*.8+p.fase))*-.03}}
 },
 tartaruga_marinha(m,p){
  const {t,r}=m;casco(t,.36,.15,.47,0x5b7f4c,0xe9dcae,0);corpo(t,[[-.44,-.0,.08,.03],[-.3,-.02,.28,.06],[.1,-.02,.34,.07],[.38,0,.2,.06]],0xf0e3b8,14)
  t.talo(0x8fa56e,[[0,.0,.36],[0,.03,.48]],.08,.085,10);t.bola(0x8fa56e,0,.05,.55,.09,.082,.115,{q:2});t.bola(0xe3d6a2,0,.028,.63,.045,.035,.04,{q:1});olhoEscuro(t,.072,.075,.6,.022);for(let i=0;i<6;i++)t.bola(0x5f7a48,.05*sn(i*2.4),.118,.52+.04*cs(i*2.4),.018,.01,.018,{q:1})
  const nad=[[-1,.24,1],[1,.24,1],[-1,-.32,.5],[1,-.32,.5]].map(([s,z,k])=>{const n=m.parte(s*.3,0,z);deitada(n.t,0x8fa56e,(k===1?[[0,.09],[.16,.12],[.4,-.06],[.55,-.3],[.5,-.33],[.28,-.18],[.08,-.09],[0,-.08]]:[[0,.06],[.12,.02],[.24,-.14],[.18,-.2],[.05,-.1],[0,-.07]]).map(([x,q])=>[s*x,q]),.035);if(k===1)for(let i=0;i<5;i++)n.t.bola(0x5f7a48,s*(.08+.08*i),.018,.04-.045*i,.03,.008,.024,{q:1});return {g:n.g,s,k}})
  return {update(k){for(const {g,s,k:q} of nad){g.rotation.z=s*sn(k*1.6+p.fase)*(q===1?.4:.15);g.rotation.y=s*cs(k*1.6+p.fase)*(q===1?.22:.3)};r.position.y=p.altura+sn(k+p.fase)*.05}}
 },
 abelha(m,p){
  const {t,r}=m,am=0xf6c52e;corpo(t,[[-.112,-.004,.004,.004],[-.085,-.002,.036,.034],[-.045,0,.058,.056],[-.008,.002,.058,.057],[.022,.002,.036,.036]],(u,j)=>j%2?preto:am,16);t.talo(preto,[[0,-.004,-.11],[0,-.006,-.128]],.005,.001,5)
  t.bola(0xe8a92a,0,.008,.045,.05,.05,.046,{q:3,rugas:.1});t.bola(preto,0,.004,.105,.043,.042,.036,{q:2});lado(s=>{t.bola(0x4a2f22,s*.031,.012,.117,.018,.026,.02,{q:2});t.bola(0xffffff,s*.04,.022,.131,.006,.006,.006,{q:1});t.talo(preto,[[s*.012,.036,.12],[s*.03,.062,.142],[s*.045,.058,.168]],.0045,.004,5);for(let i=0;i<3;i++)t.talo(preto,[[s*.03,-.03,.06-.02*i],[s*.055,-.05,.062-.026*i],[s*.05,-.074,.06-.034*i]],.005,.003,5);t.bola(am,s*.052,-.066,.008,.011,.013,.013,{q:1})})
  const v=tinta(0xdff1fb,.15,0,.55),asas=[-1,1].map(s=>{const a=m.parte(s*.028,.05,.045);for(const [l,w,g] of [[.145,.062,-.25],[.09,.045,-.75]]){a.t.folha(v,{l,w,sobe:.1,cai:.1,n:3,forma:'petala',giro:s*(pi/2-g),dobra:.05});a.t.talo(tinta(0x6c7f88,.4),[[0,.001,0],[s*l*.8*cs(g),.012,l*.8*sn(g)]],.0018,.0006,3)}return {g:a.g,s}})
  return {update(k){for(const {g,s} of asas)g.rotation.z=s*(.12+sn(k*40)*.6);r.position.y=p.altura+sn(k*3)*.06}}
 },
 borboleta(m,p){
  const {t,r}=m,c=p.cor,cl=tom(c,1.35),e=0x33211c;t.talo(e,[[0,0,-.07],[0,0,-.03],[0,0,.03]],.004,.009,7);t.bola(e,0,0,.03,.0105,.0105,.016,{q:2});t.bola(e,0,.002,.053,.009,.009,.009,{q:2});lado(s=>{t.talo(e,[[s*.003,.007,.058],[s*.014,.02,.078],[s*.022,.022,.09]],.0016,.0012,4);t.bola(e,s*.022,.022,.091,.0033,.0033,.0033,{q:1})})
  const asas=[-1,1].map(s=>{const a=m.parte(s*.004,0,0),w=(pts,k)=>pts.map(([x,z])=>[s*x*k,z*k]),cima=[[0,.01],[.05,.055],[.11,.085],[.15,.078],[.152,.045],[.13,.005],[.06,-.012],[0,-.008]],baixo=[[0,0],[.06,-.008],[.11,-.02],[.115,-.055],[.085,-.085],[.055,-.082],[.02,-.045],[0,-.02]]
   for(const [o,cx,cz] of [[cima,.09,.035],[baixo,.065,-.04]]){deitada(a.t,e,o.map(([x,z])=>[s*x,z]),.0022);for(const y of [-.0012,.0012])deitada(a.t,c,o.map(([x,z])=>[s*(cx+(x-cx)*.84),cz+(z-cz)*.84]),.0014,0,y);for(const y of [-.0021,.0021])deitada(a.t,cl,o.map(([x,z])=>[s*(cx+(x-cx)*.42),cz+(z-cz)*.42]),.0008,0,y)}
   for(const [x,z] of [[.135,.068],[.14,.048],[.1,-.062],[.083,-.074]])for(const y of [-.0016,.0016])a.t.em(s*x,y,z,()=>a.t.disco(0xfdf6e6,0,-.0004,0,.0055,.0008,8));return {g:a.g,s}})
  return {update(k){for(const {g,s} of asas)g.rotation.z=s*(.2+sn(k*9)*.9);r.position.y=p.altura+sn(k*2.2)*.12}}
 },
 formiga(m,p){
  const c=p.cor,e=tom(c,.8),{t}=m;corpo(t,[[-.21,.12,.012,.012],[-.18,.128,.05,.048],[-.12,.135,.075,.07],[-.065,.125,.05,.048],[-.045,.118,.012,.014]],(u,j)=>j%2?c:e,14);t.bola(e,0,.122,-.033,.014,.02,.012,{q:1});corpo(t,[[-.025,.12,.016,.018],[0,.125,.036,.04],[.035,.128,.032,.036],[.05,.128,.014,.016]],c,12)
  t.bola(c,0,.142,.092,.054,.05,.055,{q:2});olho(t,.036,.155,.112,.015);lado(s=>{t.talo(e,[[s*.02,.175,.115],[s*.045,.235,.12],[s*.06,.24,.165]],.0055,.004,5);t.talo(e,[[s*.024,.118,.135],[s*.028,.108,.165],[s*.004,.106,.176]],.008,.003,5)})
  const pernas=[];[-.012,.012,.036].forEach((z,i)=>lado(s=>{const q=m.parte(s*.028,.118,z),dz=(i-1)*.07;q.t.talo(e,[[0,0,0],[s*.055,.055,dz*.5]],.0085,.007,5);q.t.talo(e,[[s*.055,.055,dz*.5],[s*.1,-.07,dz],[s*.12,-.113,dz*1.15]],.007,.004,5);pernas.push({g:q.g,f:z*33+(s>0?pi:0)})}))
  return {andar(d){for(const {g,f} of pernas)g.rotation.y=sn(d*18+f)*.35}}
 },
 sapo(m){
  const c=0x4fae4c,e=0x3a8a3c,cl=0xd6ecae,{t}=m;t.em(0,.135,-.02,()=>corpo(t,[[-.19,-.03,.05,.04],[-.13,0,.14,.1],[0,.02,.185,.135],[.1,.035,.18,.12],[.18,.03,.12,.07],[.215,.015,.05,.02]],u=>u<-.25?cl:c,16),-.22)
  lado(s=>{t.bola(c,s*.095,.275,.1,.058,.058,.058,{q:2});t.bola(0xf7e27a,s*.105,.285,.128,.043,.043,.038,{q:2});t.bola(preto,s*.109,.285,.158,.028,.018,.013,{q:2});t.bola(0xffffff,s*.119,.297,.168,.007,.007,.005,{q:1});t.bola(preto,s*.022,.222,.2,.006,.005,.005,{q:1})
   t.talo(e,[[s*.12,.1,-.09],[s*.215,.12,.0],[s*.2,.055,-.09]],.052,.034,8);t.talo(e,[[s*.2,.05,-.1],[s*.205,.022,.02]],.026,.02,7);for(const g of [-.45,0,.45])t.talo(c,[[s*.205,.016,.01],[s*(.205+.055*sn(g)),.012,.075+.03*cs(g)]],.011,.009,5);for(const g of [-.45,0,.45])t.bola(cl,s*(.205+.055*sn(g)),.012,.08+.03*cs(g),.014,.01,.014,{q:1})
   t.talo(c,[[s*.105,.11,.1],[s*.15,.07,.15],[s*.12,.018,.17]],.03,.02,7);for(const g of [-.5,0,.5])t.talo(c,[[s*.12,.014,.17],[s*.12+.045*sn(g+s*.2),.01,.2+.02*cs(g)]],.009,.008,5)})
  t.talo(0x2c6b30,Array.from({length:9},(_,i)=>{const a=-1.1+.275*i;return [sn(a)*.163,.175+.018*Math.abs(cs(a*1.3)-1),.055+cs(a)*.142]}),.0055,.0055,4);for(let i=0;i<9;i++){const a=i*2.4,q=Math.sqrt(i/9);t.bola(e,sn(a)*q*.13,.262-.05*q*q-.02*cs(a)*q,-.05+cs(a)*q*.08,.021,.013,.021,{q:1})}
  const papo=m.parte(0,.115,.13);papo.t.bola(cl,0,0,0,.115,.068,.075,{q:2});return {update(k){papo.g.scale.setScalar(1+Math.max(0,sn(k*3))*.32)}}
 },
 tartaruga(m){
  const c=0x9ccc65,{t}=m;t.em(0,.075,-.02,()=>casco(t,.27,.2,.33,0x6d8a3a,0xe3cf8c,.0));corpo(t,[[-.31,.075,.09,.02],[-.15,.055,.23,.03],[.15,.055,.23,.03],[.27,.075,.12,.02]],0xe3cf8c,12);t.talo(tom(c,.9),[[0,.07,-.3],[0,.055,-.36]],.024,.004,6)
  const cab=m.parte(0,.11,.36);cab.t.talo(c,[[0,-.015,-.12],[0,.0,-.03],[0,.02,.02]],.045,.05,9);cab.t.bola(c,0,.03,.05,.068,.062,.08,{q:2});olho(cab.t,.042,.05,.088,.02);cab.t.talo(tom(c,.6),[[-.035,.008,.112],[0,.0,.126],[.035,.008,.112]],.004,.004,4)
  const patas=[[-1,1,0],[1,1,pi],[-1,-1,pi],[1,-1,0]].map(([x,z,f])=>{const q=m.parte(x*.2,.085,z*.21-.01);q.t.talo(c,[[0,0,0],[x*.045,-.03,z*.02],[x*.055,-.058,z*.035]],.05,.05,8);q.t.bola(tom(c,.88),x*.055,-.058,z*.035+.012,.055,.026,.065,{q:2});for(let i=-1;i<2;i++)q.t.bola(0xf3ead0,x*.055+i*.028,-.066,z*.035+.07,.01,.01,.014,{q:1});return {g:q.g,f}})
  return {andar(d){for(const {g,f} of patas)g.rotation.x=sn(d*8+f)*.4},update(k){cab.g.position.z=.36+sn(k*.8)*.024;cab.g.rotation.y=sn(k*.55)*.18}}
 },
 cobra(m,p){
  const c=p.cor,am=0xf4d03f,N=22,l=1.55/N,raio=i=>i<2?.05+.02*i:.085*Math.pow(1-(i-2)/(N-1),.55),segs=[]
  for(let i=1;i<N;i++){const s=m.parte(0,0,0);corpo(s.t,[[-l*1.08,raio(i+1)*.82,raio(i+1),raio(i+1)*.82],[-l*.5,raio(i+.5)*.84,raio(i+.5)*1.02,raio(i+.5)*.84],[l*.12,raio(i)*.82,raio(i),raio(i)*.82]],(u)=>u<-.45?0xf6ecc2:i%3===0?am:u>.8?tom(c,.7):c,10);segs.push(s.g)}
  const cab=m.parte(0,.052,0);corpo(cab.t,[[-.09,0,.045,.04],[-.03,.008,.074,.052],[.03,.004,.078,.046],[.085,-.004,.052,.032],[.11,-.008,.02,.014]],(u,j)=>u<-.3?0xf6ecc2:c,12);olho(cab.t,.05,.032,.042,.017,0x5a1f14);lado(s=>cab.t.bola(preto,s*.016,.012,.098,.004,.004,.004,{q:1}));const lingua=m.parte(0,-.012,.105,cab.g);lingua.t.caixa(0xe53935,0,0,.025,.009,.003,.06,0);lado(s=>lingua.t.caixa(0xe53935,s*.008,0,.066,.005,.003,.03,0,0,s*.4))
  const x=(k,z)=>sn(k*4+z*4.6)*.13*Math.min(1,-z*2.6),pose=k=>{segs.forEach((g,i)=>{const z=-(i+1)*l;g.position.set(x(k,z),.004,z);g.rotation.y=Math.atan2(x(k,z+.02)-x(k,z-.02),.04)});cab.g.rotation.y=sn(k*4)*.12;lingua.g.visible=sn(k*6)>.3};pose(0);lingua.g.visible=true
  return {update:pose}
 },
 dinossauro_rex(m,p){
  const c=p.cor,cl=0xe2eebc,e=tom(c,.72),{t,r}=m,cor=(u,j)=>u<-.42?cl:u>.86?e:j%2&&u>.35?tom(c,.86):c
  corpo(t,[[-1.35,2.2,.3,.34],[-1,2.18,.5,.56],[-.5,2.12,.68,.76],[.05,2.12,.72,.84],[.5,2.28,.64,.78],[.85,2.55,.46,.6],[1.05,2.85,.34,.45]],cor,18)
  t.talo(c,[[0,2.55,.65],[0,2.95,.95],[0,3.22,1.1]],.47,.33,14);for(let i=0;i<8;i++)t.em(0,3.32-.05*i-(i>4?.02*(i-4)*(i-4):0),.62-.26*i+(i<2?.12:0),()=>lateral(t,e,[[.1,0],[-.06,.15],[-.12,0]],.05))
  const cab=m.parte(0,3.3,1);corpo(cab.t,[[-.32,-.02,.2,.24],[-.12,.06,.37,.36],[.16,.08,.4,.36],[.5,-.0,.33,.26],[.82,-.05,.27,.2],[.98,-.07,.17,.12],[1.02,-.08,.05,.04]],(u,j)=>u>.86?e:c,16)
  const queixo=m.parte(0,-.16,.0,cab.g);corpo(queixo.t,[[-.12,-.06,.27,.15],[.2,-.12,.3,.12],[.6,-.12,.23,.085],[.88,-.1,.12,.05],[.93,-.09,.04,.02]],u=>u<-.1?cl:u>.7?0xb0525a:c,14);queixo.t.bola(0xd9737c,0,-.02,.45,.13,.03,.32,{q:2})
  const boca=[[-1,.12],[-1,.3],[-1,.48],[-1,.66],[-1,.82],[-.4,.96],[.4,.96],[1,.82],[1,.66],[1,.48],[1,.3],[1,.12]];for(const [s,z] of boca){const x=s*(Math.abs(s)<1?.13:.335-.16*Math.max(0,z-.3));cab.t.em(x,-.19,z,()=>cab.t.torno(0xfffaf0,[[0,-.12],[.034,0]],{n:5}));queixo.t.em(x*.86,-.03,z-.06,()=>queixo.t.torno(0xfffaf0,[[.028,0],[0,.09]],{n:5}))}
  olho(cab.t,.31,.26,.3,.092,0x4a2a10);lado(s=>{cab.t.em(s*.3,.37,.28,()=>cab.t.bola(e,0,0,0,.12,.045,.18,{q:1}),.15,0,-s*.25);cab.t.bola(preto,s*.09,.08,.94,.03,.022,.03,{q:1})})
  lado(s=>{t.talo(c,[[s*.5,2.45,.8],[s*.62,2.2,.98],[s*.52,2.16,1.24]],.12,.075,8);for(const q of [-.05,.05])t.talo(0xfffaf0,[[s*.52+q,2.15,1.23],[s*.52+q,2.09,1.36]],.032,.004,5)})
  const cauda=m.parte(0,2.2,-1.2);corpo(cauda.t,[[.02,0,.4,.45],[-.6,.0,.3,.33],[-1.2,.06,.2,.22],[-1.8,.16,.11,.12],[-2.37,.28,.015,.02]].reverse(),cor,14);for(let i=0;i<5;i++)lateral(cauda.t,e,[[.09,0],[-.05,.14-.015*i],[-.11,0]],.045,0,.36-.065*i+.02*i*i*.4,-.25-.36*i)
  const pernas=[-1,1].map((s,i)=>{const q=m.parte(s*.5,1.75,-.1);q.t.bola(c,s*.03,.05,.05,.3,.56,.44,{q:3});q.t.talo(c,[[s*.03,-.3,.12],[s*.03,-.72,.16],[s*.03,-.95,-.12]],.27,.16,10);q.t.talo(c,[[s*.03,-.9,-.12],[s*.03,-1.3,-.17],[s*.03,-1.62,-.02]],.15,.135,10);q.t.bola(e,s*.03,-1.66,.08,.22,.1,.3,{q:2});for(const g of [-.4,0,.4]){q.t.talo(c,[[s*.03+sn(g)*.12,-1.66,.18],[s*.03+sn(g)*.34,-1.69,.46]],.085,.06,7);q.t.talo(0xfffaf0,[[s*.03+sn(g)*.35,-1.69,.45],[s*.03+sn(g)*.42,-1.72,.6]],.05,.006,6)}return {g:q.g,f:i*pi}})
  return {andar(d){for(const {g,f} of pernas)g.rotation.x=sn(d*1.6+f)*.45;r.position.y=Math.abs(sn(d*1.6))*.1},update(k){cauda.g.rotation.y=sn(k*1.5)*.25;cab.g.rotation.x=sn(k*1.1)*.08;queixo.g.rotation.x=.1+Math.max(0,sn(k*.9))*.22}}
 },
 joaninha(m){
  const {t}=m;t.bola(preto,0,.072,-.01,.118,.06,.14,{q:3});t.em(0,.075,-.015,()=>{t.bola(tinta(0xd9291f,.5),0,.005,0,.128,.108,.15,{q:3});t.caixa(preto,0,.108,-.03,.006,.014,.21,0);for(const [x,z,q] of [[0,.105,.022],[.065,.05,.024],[.085,-.045,.022],[.045,-.105,.018]])lado(s=>{const y=.108*Math.sqrt(Math.max(0,1-(x/.128)**2-(z/.15)**2));t.bola(preto,s*x,y+.004,z,q,.011,q,{q:1})})})
  t.bola(preto,0,.075,.13,.07,.056,.05,{q:2});lado(s=>{t.bola(0xfaf7ef,s*.044,.1,.148,.02,.018,.014,{q:2});t.bola(preto,s*.047,.102,.159,.01,.011,.006,{q:1});t.talo(preto,[[s*.022,.115,.155],[s*.04,.158,.175],[s*.05,.165,.19]],.005,.0045,5);for(let i=0;i<3;i++)t.talo(preto,[[s*.085,.05,.07-.07*i],[s*.128,.042,.08-.08*i],[s*.136,.004,.088-.09*i]],.0095,.005,5)});return {}
 },
 besouro(m){
  const {t}=m,c=tinta(0x1f7a3a,.2,.25),e=0x20262a;t.bola(e,0,.06,-.03,.092,.045,.13,{q:2});lado(s=>t.em(s*.004,.066,-.035,()=>{const M=[];t.em(0,0,0,()=>{corpo(t,[[-.128,0,.012,.01],[-.1,0,.055,.035],[-.04,0,.088,.056],[.03,0,.092,.058],[.075,0,.075,.045]],(u,j)=>j%2?tinta(0x2a9348,.2,.25):c,14)});for(let i=0;i<3;i++)t.talo(0x115226,[[s*(.022+.022*i),.054-.007*i*i*.8,.05],[s*(.024+.024*i),.053-.007*i*i*.8,-.03],[s*(.014+.014*i),.034-.003*i,-.098]],.0022,.0022,3)}));t.caixa(0x0f4a22,0,.122,-.03,.004,.006,.15,0)
  corpo(t,[[.035,.066,.084,.05],[.08,.066,.076,.044],[.105,.062,.045,.028]],c,14);t.bola(e,0,.058,.125,.044,.032,.034,{q:2});lado(s=>{t.bola(0xf2f2ea,s*.032,.07,.14,.011,.011,.01,{q:1});t.bola(preto,s*.034,.071,.148,.006,.007,.005,{q:1});t.talo(e,[[s*.016,.05,.148],[s*.034,.05,.185],[s*.01,.05,.2]],.009,.004,5);t.talo(e,[[s*.028,.08,.145],[s*.06,.098,.165],[s*.08,.092,.18]],.004,.006,5);for(let i=0;i<3;i++)t.talo(e,[[s*.075,.045,.065-.065*i],[s*.13,.062,.075-.085*i],[s*.165,.008,.085-.1*i]],.0095,.0045,5)});return {}
 },
 gafanhoto(m,p){
  const {t,r}=m,c=0x7cb342,e=0x5b8f2e;corpo(t,[[-.16,.135,.012,.012],[-.1,.14,.03,.032],[-.02,.145,.038,.042],[.05,.15,.042,.05],[.08,.155,.034,.042]],(u,j)=>u<-.4?0xd3e39a:j%2?c:tom(c,.9),12);t.bola(c,0,.17,.108,.034,.046,.034,{q:2});olho(t,.026,.192,.118,.0155);lado(s=>{t.talo(e,[[s*.012,.208,.125],[s*.03,.262,.145],[s*.05,.275,.1]],.0035,.0016,4);lateral(t,tom(c,.82),[[.065,.012],[.03,.03],[-.12,.012],[-.175,-.004],[-.1,-.014],[.04,-.014]],.006,s*.034,.165,0,0,s*.14);for(let i=0;i<2;i++)t.talo(e,[[s*.034,.12,.06-.05*i],[s*.07,.105,.075-.055*i],[s*.08,.048,.085-.06*i]],.0075,.004,5)})
  t.talo(e,[[-.012,.143,.138],[.012,.143,.138]],.004,.004,4)
  const pt=[-1,1].map(s=>{const q=m.parte(s*.038,.13,-.015);q.t.talo(c,[[0,0,0],[s*.028,.075,-.06],[s*.034,.12,-.1]],.021,.009,8);q.t.talo(e,[[s*.034,.12,-.1],[s*.044,.02,-.115],[s*.048,-.078,-.1]],.0075,.0045,5);for(let i=0;i<4;i++)q.t.talo(e,[[s*.042,.05-.03*i,-.112],[s*.044,.046-.03*i,-.13]],.003,.001,4);q.t.talo(e,[[s*.048,-.078,-.105],[s*.05,-.08,-.06]],.005,.004,5);return q.g})
  return {update(k){const a=sn(k*3+p.fase);r.position.y=Math.max(0,a)*.05;for(const g of pt)g.rotation.x=-Math.max(0,a)*.5}}
 },
 caracol(m,p){
  const {t}=m,c=0xcdb59f,e=0x8d6242;corpo(t,[[-.13,.012,.012,.01],[-.08,.017,.036,.017],[.02,.022,.045,.022],[.1,.028,.04,.028],[.15,.05,.033,.04]],u=>u<-.2?0xe6d6c4:c,12);t.talo(c,[[0,.03,.11],[0,.075,.155],[0,.1,.175]],.037,.031,10);t.bola(c,0,.105,.18,.033,.032,.034,{q:2});t.talo(tom(c,.6),[[-.016,.093,.207],[0,.088,.212],[.016,.093,.207]],.003,.003,4)
  t.em(0,.115,-.015,()=>{const n=46,P=(i)=>{const a=i*.29,k=Math.pow(.945,n-i),q=.062*k;return [[s0(i)*.022*(1-k),-cs(a)*q,sn(a)*q],.047*k]},s0=()=>1;for(const s of [-1,1])for(let i=n-1;i>6;i--){const [a,ra]=P(i),[b,rb]=P(i-1);a[0]=s*(.006+.03*(1-ra/.047));b[0]=s*(.006+.03*(1-rb/.047));t.talo(i%5<2?tom(e,1.35):e,[a,b],ra*.92,rb*.92,9)}},.15)
  const ant=[-1,1].map(s=>{const a=m.parte(s*.016,.125,.185);a.t.talo(c,[[0,0,0],[s*.012,.045,.012],[s*.018,.07,.018]],.0075,.005,6);a.t.bola(0xfaf7ef,s*.018,.075,.019,.0125,.0125,.0125,{q:2});a.t.bola(preto,s*.019,.076,.028,.0068,.0075,.0055,{q:1});a.t.talo(c,[[0,-.018,.018],[s*.008,-.02,.035]],.004,.003,4);return {g:a.g,s}})
  return {update(k){for(const {g,s} of ant){g.rotation.z=-s*(.06+.1*sn(k*1.4+s+p.fase));g.rotation.x=.1*sn(k*1.1+s)}}}
 },
 minhoca(m,p){
  const c=0xf08fae,N=16,l=.36/N,raio=u=>.0265*Math.pow(sn(pi*Math.min(1,.1+u*.86)),.35),segs=[];for(let i=0;i<N;i++){const s=m.parte(0,0,0),a=raio(i/N),b=raio((i+1)/N),k=i===10||i===11?1.16:1,f=k>1?tom(c,1.12):i%2?c:tom(c,.92);corpo(s.t,[[-l*.06,a*.86*k,a*.9*k,a*.86*k],[l*.5,(a+b)*.46*k,(a+b)*.53*k,(a+b)*.5*k],[l*1.06,b*.86*k,b*.9*k,b*.86*k]],f,10);if(i===N-1){s.t.bola(c,0,b*.86,l,b*.86,b*.8,b*1.1,{q:2});olho(s.t,.0085,b*1.5,l*1.25,.0062)}if(!i)s.t.bola(c,0,a*.8,0,a*.86,a*.8,a,{q:1});segs.push(s.g)}
  const x=(k,z)=>sn(k*3+z*19+p.fase)*.02,pose=k=>segs.forEach((g,i)=>{const z=-.035+i*l;g.position.set(x(k,z),.002+Math.max(0,sn(k*3-i*.55+p.fase))*.006,z);g.rotation.y=Math.atan2(x(k,z+.01)-x(k,z-.01),.02)});pose(0);return {update:pose}
 },
 aranha(m){
  const {t}=m,c=0x4a3029,e=0x2f1d18;t.bola(c,0,.1,-.075,.062,.055,.074,{q:3,rugas:.05});for(const [z,q] of [[-.05,.017],[-.08,.022],[-.108,.015]])t.bola(0xe0a03a,0,.152-.6*Math.abs(z+.075)*.4,z,q,.008,.012,{q:1});t.bola(c,0,.088,.02,.043,.038,.044,{q:2});lado(s=>{olho(t,.014,.108,.054,.0098);t.bola(0xfaf7ef,s*.032,.108,.045,.0065,.0065,.0065,{q:1});t.bola(preto,s*.034,.109,.05,.004,.004,.003,{q:1});t.talo(e,[[s*.012,.074,.058],[s*.014,.052,.07]],.0085,.003,5);t.talo(e,[[s*.026,.08,.048],[s*.034,.09,.075],[s*.026,.072,.088]],.006,.004,5)
   for(let i=0;i<4;i++){const a=(-.75+.5*i)*s,X=s*cs(a),Z=-sn(a)*s;t.talo(i%2?e:c,[[X*.03,.09,.02+Z*.02],[X*.095,.155,.01+Z*.09]],.0085,.0068,6);t.talo(i%2?c:e,[[X*.095,.155,.01+Z*.09],[X*.145,.07,.0+Z*.135],[X*.165,.03,-.005+Z*.15]],.0065,.0025,5)}});return {}
 }
}
// Casco com placas: calota elíptica dividida em escudos separados por sulcos claros.
function casco(t,w,h,d,c,borda,y){
  t.torno(borda,[[1,-.04],[1.06,0],[.98,.05]].map(([a,b])=>[a*w,y+b]),{n:20});const n=10,an=[1,.72,.38,0],P=(j,a)=>{const q=an[j];return [sn(a)*q*w,y+.015+h*Math.sqrt(1-q*q),cs(a)*q*d]}
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=i*2*pi/n,b=(i+1)*2*pi/n,v=[P(j,a),P(j,b),P(j+1,b),P(j+1,a)],m=v[0].map((_,k)=>(v[0][k]+v[1][k]+v[2][k]+v[3][k])/4),dentro=v.map(q=>q.map((x,k)=>m[k]+(x-m[k])*.8+(k===1?.012:0)))
    t.tri(tom(c,.62),v[0],v[1],v[2]);if(j<2)t.tri(tom(c,.62),v[0],v[2],v[3])
    const cor=(i+j)%2?c:tom(c,1.14);t.tri(cor,dentro[0],dentro[1],dentro[2]);if(j<2)t.tri(cor,dentro[0],dentro[2],dentro[3])}
}

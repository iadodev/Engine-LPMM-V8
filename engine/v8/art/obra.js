import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {aco,acoE,grafite} from './objects.js'
import {sn,cs,preto,sorteio,cromo} from './cenario.js'
import {faixas} from './aparelhos.js'

// Obra, rua e fábrica. Mesmas medidas, parâmetros, etapas (setProgress), camadas e ciclos dos modelos antigos.
const lim=q=>Math.max(0,Math.min(1,q)),etapa=(p,a,b)=>lim((p-a)/(b-a)),cresce=(g,k)=>{g.visible=k>.001;g.scale.y=Math.max(.001,k)}
// Caixa viva de 12 triângulos: a arredondada gasta 108, e aqui são milhares de tijolos, chapas e travessas.
const Q=[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]]
const cx=(t,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>t.em(x,y,z,()=>{const a=w/2,b=h/2,e=d/2,P=[[-a,-b,-e],[a,-b,-e],[a,b,-e],[-a,b,-e],[-a,-b,e],[a,-b,e],[a,b,e],[-a,b,e]];for(const [i,j,k,l] of Q){t.tri(c,P[i],P[j],P[k]);t.tri(c,P[i],P[k],P[l])}},rx,ry,rz)
const barra=(t,c,a,b,r,n=4)=>t.talo(c,[a,b],r,r,n)
const aro=(t,c,r0,r1,y,h,n=24)=>t.torno(c,[[r0,y],[r1,y],[r1,y+h],[r0,y+h],[r0,y]],{n})
// Cabeça de parafuso apontando para +z (ry gira para outra face).
const porca=(t,x,y,z,r=.03,ry=0,c=grafite)=>t.em(x,y,z,()=>t.torno(c,[[r,0],[r*.8,r*.6],[0,r*.7]],{n:6}),pi/2,ry)
// Bloco de solo/asfalto em corte: cada face é uma malha de facetas com as bordas fechadas e o miolo amassado.
const bloco=(t,cores,w,h,d,{q=.45,amp=.025,s=1}={})=>{const a=w/2,e=d/2
  ;[[[-a,0,e],[w,0,0],[0,h,0],[0,0,1]],[[a,0,-e],[-w,0,0],[0,h,0],[0,0,-1]],[[a,0,e],[0,0,-d],[0,h,0],[1,0,0]],[[-a,0,-e],[0,0,d],[0,h,0],[-1,0,0]],[[-a,h,e],[w,0,0],[0,0,-d],[0,1,0]],[[-a,0,-e],[w,0,0],[0,0,d],[0,-1,0]]].forEach(([O,U,V,N],f)=>{
    const nu=Math.max(1,Math.round(Math.hypot(...U)/q)),nv=Math.max(1,Math.round(Math.hypot(...V)/q))
    const P=(i,j)=>{const dentro=i>0&&i<nu&&j>0&&j<nv,k=i*31+j*7+f*101+s,u=(i+(dentro?(sorteio(k,2)-.5)*.55:0))/nu,v=(j+(dentro?(sorteio(k,3)-.5)*.55:0))/nv,r=dentro&&f<5?(sorteio(k,4)-.5)*2*amp:0;return O.map((o,x)=>o+U[x]*u+V[x]*v+N[x]*r)}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const [m,T] of [[1,[[i,j],[i+1,j],[i+1,j+1]]],[2,[[i,j],[i+1,j+1],[i,j+1]]]])t.tri(cores[Math.floor(sorteio(i*13+j*5+m,f+s)*cores.length)],...T.map(p=>P(...p)))})}
// Pedras aparecendo nas quatro faces do corte.
const pedras=(t,cores,n,w,d,h,r,s)=>{for(let i=0;i<n;i++){const u=sorteio(i,s)-.5,k=r*(.6+.7*sorteio(i,s+1)),m=Math.min(k,h*.4),y=m+sorteio(i,s+2)*(h-2*m),f=i%4;t.bola(cores[i%cores.length],f<2?u*(w-3*r):(f===2?1:-1)*w/2,y,f<2?(f?-1:1)*d/2:u*(d-3*r),k,m,k,{q:0,rugas:.3,semente:i+s})}}
// Faixa zebrada recortada entre x0 e x1.
const recorte=(P,x0,x1)=>{for(const [l,s] of [[x0,1],[x1,-1]]){const R=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],da=(a[0]-l)*s,db=(b[0]-l)*s;if(da>=0)R.push(a);if(da*db<0)R.push([l,a[1]+(b[1]-a[1])*da/(da-db)])});P=R}return P}
const camadas=(parte,p,lista)=>{let y=0;const G=lista.map(([,h,fazer])=>{const g=parte(0,y,0);fazer(g.t,h);y+=h;return g.g}),set=q=>G.forEach((g,i)=>cresce(g,lim(q*G.length-i)));return {layers:lista.map(l=>l[0]),mexem:G,setProgress:set,inicio:()=>set(p.progress)}}
const MATERIAL={pedra:[0x8e9196,0x6d7077,0xa39e94],brita:[0x9a9a94,0x7d7e84,0xb0b0aa],areia:[0xdcc58f,0xcdb27a,0xe8d5a6],terra:[0x7a5a3a,0x6a4a2c,0x8c6a48],concreto:[0xb5b5b0,0xa0a09b,0xc6c6c0],grao:[0xe8c25a,0xd9a93c,0xf2d684],carvao:[0x2a2b30,0x1d1e22,0x3f4149]}
const concreto=0xb9b9b4,madeira=0xb98a55,ferrugem=0x8a5a44,vermelho=0xd9473a,amarelo=0xf2c230

export const OBRA={
 guindaste(m,p){const {t,parte}=m,H=p.height,J=p.jib,c=tinta(0xf2b61e,.42,.2),c2=tinta(0xd89c12,.45,.2)
  // Base: sapata, blocos de lastro com alça de içamento e chumbadores.
  cx(t,0x9a9a94,0,.25,0,4,.5,4);for(const x of [-1.38,1.38])for(const z of [-.9,.9]){cx(t,0xaaaaa3,x,.65,z,1.1,.3,1.7);t.talo(acoE,[[x,.8,z-.18],[x,.9,z-.1],[x,.9,z+.1],[x,.8,z+.18]],.022,.022,5)}
  for(const x of [-.7,.7])for(const z of [-.7,.7]){cx(t,c2,x,.82,z,.42,.05,.42);for(const a of [-.15,.15])for(const b of [-.15,.15])t.disco(grafite,x+a,.845,z+b,.035,.05,6)}
  // Torre treliçada: montantes, travessas, diagonais em zigue-zague, emendas parafusadas e escada.
  for(const x of [-.7,.7])for(const z of [-.7,.7])barra(t,c,[x,.8,z],[x,H+.8,z],.1)
  const n=Math.max(1,Math.round(H/1.6)),dy=H/n,F=[[[-.7,.7],[.7,.7]],[[.7,.7],[.7,-.7]],[[.7,-.7],[-.7,-.7]],[[-.7,-.7],[-.7,.7]]]
  for(let i=0;i<=n;i++){const y=.8+i*dy;F.forEach(([a,b],f)=>{barra(t,c,[a[0],y,a[1]],[b[0],y,b[1]],.045);if(i<n){const [u,v]=(i+f)%2?[a,b]:[b,a];barra(t,c2,[u[0],y,u[1]],[v[0],y+dy,v[1]],.035)}})
   if(i&&i<n&&i%2===0)for(const x of [-.7,.7])for(const s of [-1,1]){cx(t,c2,x,y,s*.775,.16,.34,.02);for(const k of [-.1,.1])porca(t,x,y+k,s*.79,.028,s<0?pi:0)}}
  for(const x of [-.62,-.3])barra(t,acoE,[x,.8,.55],[x,H+.8,.55],.022);for(let y=1.1;y<H+.7;y+=.32)barra(t,acoE,[-.62,y,.55],[-.3,y,.55],.012)
  const topo=parte(0,H+.8,0),q=topo.t
  // Coroa de giro dentada, mesa e cabine de vidro.
  q.torno(0x4a4f57,[[0,0],[.92,0],[.92,.16],[.82,.18],[.82,.34],[0,.34]],{n:32});for(let i=0;i<36;i++){const a=i*pi/18;cx(q,grafite,cs(a)*.94,.08,sn(a)*.94,.08,.1,.09,0,-a)}cx(q,0x4a4f57,0,.42,0,1.7,.16,1.5)
  const az=tinta(0x2f6fb6,.35,.15);cx(q,az,.15,.56,.95,1.3,.12,1);cx(q,az,.15,1.72,.95,1.4,.12,1.1);for(const x of [-.46,.76])for(const z of [.49,1.41])cx(q,az,x,1.14,z,.08,1.1,.08);cx(q,az,-.46,1.14,.95,.05,1.1,.86);cx(q,az,.15,.8,1.41,1.16,.4,.05);cx(q,az,.76,.72,.95,.05,.24,.86)
  const vd=tinta(0xaee0f5,.08,.1,.45);cx(q,vd,.77,1.25,.95,.02,.8,.84);cx(q,vd,.15,1.33,1.42,1.14,.66,.02);cx(q,preto,.15,1.33,1.45,.04,.66,.02);cx(q,preto,-.05,.95,.95,.3,.12,.34);cx(q,preto,-.2,1.2,.95,.08,.4,.34);cx(q,grafite,.45,.95,.8,.18,.14,.14)
  // Lança em treliça triangular, com ponta vermelha.
  const x1=J-1.5,N=Math.max(3,Math.round((J-2.2)/1.2)),px=(J-2.2)/N
  for(const z of [-.32,.32]){barra(q,c,[-.6,1.05,z],[x1,1.05,z],.075);cx(q,c2,0,.78,z,.5,.55,.08)}barra(q,c,[0,1.78,0],[J-2.2,1.78,0],.07)
  for(let i=0;i<N;i++){const a=i*px,b=a+px,k=a+px/2;for(const z of [-.32,.32]){barra(q,c2,[a,1.05,z],[k,1.78,0],.03);barra(q,c2,[k,1.78,0],[b,1.05,z],.03)}barra(q,c2,[a,1.05,-.32],[a,1.05,.32],.028);barra(q,c2,[a,1.05,-.32],[b,1.05,.32],.022)}
  for(const z of [-.32,.32]){barra(q,c,[J-2.2,1.78,0],[x1,1.05,z],.05);porca(q,x1,1.05,z+Math.sign(z)*.08,.05,z<0?pi:0)}cx(q,vermelho,x1+.04,1.15,0,.1,.34,.74)
  // Contralança: passarela de tábuas, guarda-corpo, guincho e contrapeso de placas.
  for(const z of [-.5,.5]){barra(q,c,[-6.5,1.05,z],[-.6,1.05,z],.09);barra(q,acoE,[-6.4,1.9,z],[-.8,1.9,z],.025);for(let x=-6.4;x<=-.8;x+=1.12)barra(q,acoE,[x,1.05,z],[x,1.9,z],.022)}
  for(let i=0;i<14;i++)cx(q,i%2?0x6d7783:0x7b858f,-4.9+i*.31,1.14,0,.28,.04,1)
  for(let i=0;i<4;i++){const x=-6.3+i*.36;cx(q,i%2?0x7a8189:0x8b9299,x,1,0,.32,1.2,1.3);q.talo(grafite,[[x,1.6,-.15],[x,1.72,0],[x,1.6,.15]],.025,.025,5)}
  faixas(q,-5.76,.55,.66,1.36,.2,8);faixas(q,-5.76,.55,-.66,1.36,.2,8)
  q.em(-3.1,1.45,-.3,()=>{q.torno(grafite,[[0,0],[.28,0],[.28,.06],[.2,.06],[.2,.54],[.28,.54],[.28,.6],[0,.6]],{n:16});for(let i=1;i<7;i++)aro(q,0x55606a,.2,.225,.06+i*.065,.035,16)},pi/2);cx(q,az,-3.1,1.38,.42,.5,.42,.3)
  // Torreta em A com tirantes e luz de balizamento.
  for(const z of [-.3,.3])for(const x of [-.5,.5])barra(q,c,[x,1.05,z],[0,4,0],.07);for(const y of [2,2.9]){const k=(4-y)/2.95;for(const z of [-1,1])barra(q,c2,[-.5*k,y,z*.3*k],[.5*k,y,z*.3*k],.03)}
  for(const x of [J*.34,J*.68])barra(q,grafite,[0,3.98,0],[x,1.8,0],.028,5);for(const z of [-.45,.45])barra(q,grafite,[0,3.98,0],[-5.2,1.1,z],.028,5)
  q.disco(grafite,0,4,0,.12,.07,10);q.bola(brilho(0xff3b30,.9),0,4.15,0,.09,.09,.09,{q:1})
  // Carrinho na lança, cabo duplo, moitão com roldana e gancho com trava.
  const h=J-2.5;cx(q,c2,h,.82,0,.55,.16,.8);for(const x of [-.2,.2])for(const z of [-.4,.4])q.em(h+x,.93,z-Math.sign(z)*.03,()=>q.disco(grafite,0,-.03,0,.09,.06,12),pi/2)
  for(const x of [-.09,.09])barra(q,preto,[h+x,.8,0],[h+x,-6.1,0],.016,5)
  cx(q,amarelo,h,-6.28,0,.36,.34,.24);faixas(q,h,-6.28,.123,.36,.12,6);for(const z of [-.13,.13])q.em(h,-6.14,z,()=>q.disco(acoE,0,-.015,0,.13,.03,16),pi/2)
  q.talo(vermelho,[[h,-6.44,0],[h,-6.58,0],[h+.1,-6.68,0],[h+.09,-6.79,0],[h,-6.83,0],[h-.09,-6.78,0],[h-.11,-6.7,0]],.045,.02,7);barra(q,grafite,[h+.01,-6.57,0],[h-.1,-6.69,0],.012)
  const set=v=>{topo.g.rotation.y=p.angle+v*2*pi};return {mexem:[topo.g],setProgress:set,inicio:()=>{topo.g.rotation.y=p.angle}}},
 andaime(m,p){const {t}=m,L=p.largura,N=p.andares,n=Math.max(2,Math.round(L/2)),v=L/n,tubo=tinta(0x8fa3ad,.35,.3),esc=tinta(0x5f747e,.4,.3),X=i=>-L/2+i*v
  for(let i=0;i<=n;i++)for(const z of [0,1.1]){const x=X(i)
   // Sapata com fuso regulável e braçadeiras parafusadas em cada nível.
   cx(t,grafite,x,.012,z,.18,.024,.18);for(const a of [-.06,.06])porca(t,x+a,.03,z+.06,.012);t.torno(aco,[[.02,.02],[.02,.2],[0,.2]],{n:8,x,z});t.disco(amarelo,x,.13,z,.055,.035,8)
   barra(t,tubo,[x,.16,z],[x,N*2+1,z],.032,8);t.disco(vermelho,x,N*2+1,z,.038,.025,8)
   for(let a=0;a<=N;a++)for(const y of a?[a*2-.06,a*2+.5,a*2+1]:[.3]){if(y>N*2+1)continue;t.disco(esc,x,y-.035,z,.048,.07,8);porca(t,x,y,z+.048,.018)}}
  for(let a=0;a<=N;a++){const y=a?a*2-.06:.3;for(const z of [0,1.1])barra(t,tubo,[-L/2,y,z],[L/2,y,z],.026,6);for(let i=0;i<=n;i++)barra(t,tubo,[X(i),y,0],[X(i),y,1.1],.026,6)
   if(!a)continue
   // Pranchas soltas com cinta de aço, rodapé e guarda-corpo duplo.
   for(let i=0;i<n;i++)for(let k=0;k<4;k++){const z=.14+k*.273,c=tom(madeira,.86+.28*sorteio(i+k*n,a)),w=v-.03;cx(t,c,X(i)+v/2,a*2,z,w,.05,.26);for(const s of [-1,1])cx(t,0x6d7783,X(i)+v/2+s*(w/2-.04),a*2,z,.05,.056,.264);cx(t,tom(c,.82),X(i)+v*(.3+.4*sorteio(i,k)),a*2+.0262,z+(sorteio(k,i)-.5)*.12,v*.4,.003,.012)}
   cx(t,0xc99a62,0,a*2+.1,1.13,L,.15,.025);for(const y of [.5,1])barra(t,tinta(0xf28c1e,.45,.15),[-L/2,a*2+y,1.1],[L/2,a*2+y,1.1],.026,6);for(const x of [-L/2,L/2])barra(t,tinta(0xf28c1e,.45,.15),[x,a*2+1,0],[x,a*2+1,1.1],.024,6)}
  for(let a=0;a<N;a++){for(let i=0;i<n;i++){const s=(i+a)%2;barra(t,esc,[X(i+s),a*2+.3,-.035],[X(i+1-s),a*2+1.9,-.035],.018,6)}for(const x of [-L/2,L/2])barra(t,esc,[x,a*2+.3,a%2*1.1],[x,a*2+1.9,(1-a%2)*1.1],.018,6)
   // Escada de um andar ao outro.
   const x=X(0)+.2,y0=a*2+.02,z=.3+.3*(a%2);for(const dz of [-.18,.18])barra(t,aco,[x,y0,z+dz],[x+.55,y0+2.75,z+dz],.022,6);for(let k=1;k<10;k++)barra(t,aco,[x+.055*k,y0+.275*k,z-.18],[x+.055*k,y0+.275*k,z+.18],.014,5)}
  t.em(L/2-.5,2.03,.6,()=>{t.torno(tinta(0x3c3f44,.6),[[0,0],[.13,0],[.17,.26],[.155,.26],[.12,.03],[0,.03]],{n:12});t.disco(0x9a968c,0,.16,0,.14,.02,12);t.talo(aco,[[-.165,.24,0],[-.1,.38,0],[.1,.38,0],[.165,.24,0]],.008,.008,5)})
  t.em(L/2-1.2,N*2+.03,.3,()=>{for(let i=0;i<9;i++)cx(t,tom(0xb5532f,.9+.2*sorteio(i)),(i%3-1)*.22,.05+Math.floor(i/3)*.095,0,.2,.09,.3)});return {}},
 casa_obra(m,p){const {t,parte}=m,w=6,d=7,massa=0xbdb6a8,colunas=[[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].map(([a,b])=>[a*w/2,b*d/2])
  // Baldrame com emendas de fôrma e esperas de ferragem.
  const base=parte(0,0,0),f=base.t;for(const s of [-1,1]){cx(f,concreto,0,.175,s*d/2,w+.4,.35,.4);cx(f,concreto,s*w/2,.175,0,.4,.35,d-.4);for(let x=-2;x<=2;x+=1)cx(f,0x8f8f88,x,.175,s*(d/2+.202),.025,.35,.006);for(let z=-2;z<=2;z+=1)cx(f,0x8f8f88,s*(w/2+.202),.175,z,.006,.35,.025)}
  cx(f,concreto,0,.175,0,.4,.35,d-.4);for(const [x,z] of colunas)for(const a of [-.08,.08])for(const b of [-.08,.08])barra(f,ferrugem,[x+a,.3,z+b],[x+a,.8,z+b],.012)
  const piso=parte(0,.35,0);cx(piso.t,0xcfcfca,0,.06,0,w,.12,d);for(let x=-2;x<=2;x+=1)cx(piso.t,0xb4b4ae,x,.1205,0,.015,.002,d-.1);for(let i=0;i<60;i++)piso.t.bola(i%2?0x9a9a94:0xb0b0aa,(sorteio(i)-.5)*5.4,.12,(sorteio(i,2)-.5)*6.4,.035,.015,.035,{q:0})
  const pil=parte(0,.47,0),u=pil.t;for(const [x,z] of colunas){cx(u,0xa9a9a3,x,1.2,z,.28,2.4,.28);for(const y of [.6,1.2,1.8])cx(u,0x93938c,x,y,z,.286,.018,.286)
   for(const a of [-.08,.08])for(const b of [-.08,.08])barra(u,ferrugem,[x+a,2.4,z+b],[x+a,2.57,z+b],.012);for(const y of [2.43,2.53]){const P=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[x+a*.093,y,z+b*.093]);u.talo(0x5d5f66,P,.008,.008,4)}}
  // Alvenaria fiada a fiada: tijolo furado com junta de massa, vãos com verga e peitoril.
  const fiadas=Array.from({length:12},(_,j)=>{const g=parte(0,.47+j*.2,0),q=g.t,janela=j>=5&&j<10
   const parede=(eixo,fixo,fora,a,b,vaos)=>{let ini=a;for(const [c,e] of [...vaos,[b,b]]){if(c-ini>.02){const P=(u,y,v)=>eixo?[fixo+v,y,u]:[u,y,fixo+v],S=(l,h,e2)=>eixo?[e2,h,l]:[l,h,e2]
       cx(q,massa,...P((ini+c)/2,.01,0),...S(c-ini,.02,.17))
       for(let x=ini-(j%2)*.21;x<c-.03;x+=.42){const x0=Math.max(ini,x),x2=Math.min(c,x+.4);if(x2-x0<.05)continue;const cor=tom(p.brick,.87+.24*sorteio(Math.round((x+9)*7)+j*31,eixo*3+fora+4));cx(q,cor,...P((x0+x2)/2,.11,0),...S(x2-x0,.18,.2));cx(q,tom(cor,.78),...P((x0+x2)/2,.11,fora*.101),...S(x2-x0-.03,.022,.004))}}ini=e}
     if(j===10||j===4)for(const [c,e] of vaos)if(e-c<1.25)cx(q,j===10?0xa9a9a3:massa,...(eixo?[fixo,j===10?.11:.195,(c+e)/2]:[(c+e)/2,j===10?.11:.195,fixo]),...(j===10?(eixo?[.215,.18,e-c+.24]:[e-c+.24,.18,.215]):(eixo?[.3,.035,e-c+.1]:[e-c+.1,.035,.3])))}
   parede(0,-d/2,-1,-w/2,w/2,[]);for(const s of [-1,1]){parede(1,s*w/2,s,-d/2,d/2,janela?[[-2.35,-1.15],[1.15,2.35]]:[]);parede(0,d/2,1,s<0?-w/2:.6,s<0?-.6:w/2,janela?[[s*1.75-.5,s*1.75+.5]]:[])}
   if(j>=10){cx(q,0xa9a9a3,0,.1,d/2,1.2,.2,.21)}return g.g})
  const laje=parte(0,2.87,0),l=laje.t;cx(l,concreto,0,.1,0,w+.3,.2,d+.3);for(let x=-w/2;x<=w/2;x+=.5){cx(l,0xc4713a,x,.06,d/2+.152,.36,.09,.006);cx(l,0xc4713a,x,.06,-d/2-.152,.36,.09,.006)}
  const baseY=3.07,rise=1.8,over=.4,a=Math.atan2(rise,d/2),len=(d/2+over)/cs(a),yLow=baseY-over*Math.tan(a)
  const agua=(sg,dist,off)=>[yLow+sn(a)*dist+off*cs(a),sg*(d/2+over-cs(a)*dist+off*sn(a))]
  const oit=parte(0,0,0),o=oit.t;for(const s of [-1,1]){o.em(s*(w/2-.02),baseY,0,()=>o.placa(p.brick,[[-d/2,0],[d/2,0],[0,rise]],.16),0,pi/2);for(let y=.2;y<1.7;y+=.2){const half=d/2*(1-y/rise)-.04;cx(o,massa,s*(w/2+.062),baseY+y,0,.006,.02,half*2);for(let z=-half+.3;z<half-.1;z+=.42)cx(o,massa,s*(w/2+.062),baseY+y+.1,z+(Math.round(y*5)%2)*.2,.006,.18,.02)}}
  const mad=parte(0,0,0),r=mad.t;for(let x=-w/2;x<=w/2+.01;x+=w/6)for(const sg of [-1,1]){const [y,z]=agua(sg,len/2,.08);cx(r,0xb98a55,x,y,z,.12,.16,len,sg*a);const [y1,z1]=agua(sg,len*.13,.17);porca(r,x,y1+.01,z1,.02)}
  for(const sg of [-1,1])for(let j=0;j<8;j++){const [y,z]=agua(sg,(j+.15)*len/8,.185);cx(r,0x8a5f38,0,y,z,w+over*2,.05,.07,sg*a)}cx(r,0x8a5f38,0,baseY+rise+.03,0,w+over*2,.16,.14)
  // Telhas capa e canal, fileira por fileira.
  const nt=23,lt=(w+over*2)/nt,h=lt/2,perfil=[[-h,0],[-h*.55,.055],[h*.55,.055],[h,0],[h*.68,0],[h*.4,.032],[-h*.4,.032],[-h*.68,0]]
  const telhas=Array.from({length:8},(_,j)=>{const g=parte(0,0,0),q=g.t;for(const sg of [-1,1]){const [y,z]=agua(sg,(j+.5)*len/8,.215);cx(q,tom(p.tile,.62),0,y,z,w+over*2,.012,len/8+.02,sg*a);for(let i=0;i<nt;i++)q.em(-w/2-over+(i+.5)*lt,y+.008,z,()=>q.placa(tom(p.tile,.9+.2*sorteio(i+j*nt,sg+2)),perfil,len/8+.04),sg*(a-.035))}return g.g})
  const cume=parte(0,baseY+rise+.19,0),cu=cume.t;for(let i=0;i<17;i++)cu.em(-w/2-over+(i+.5)*(w+over*2)/17,i%2*.006,0,()=>cu.placa(tom(p.tile,.86+.1*(i%3)),[[-.17,0],[-.11,.1],[0,.14],[.11,.1],[.17,0],[.1,.02],[0,.06],[-.1,.02]],(w+over*2)/17+.015),0,pi/2)
  const set=v=>{cresce(base.g,etapa(v,0,.1));piso.g.visible=v>.1;cresce(pil.g,etapa(v,.12,.25));const k=etapa(v,.25,.55)*12;fiadas.forEach((g,j)=>{g.visible=k>j+.001});cresce(laje.g,etapa(v,.55,.65));oit.g.visible=v>.66;mad.g.visible=etapa(v,.65,.82)>0&&v<.99;telhas.forEach((g,j)=>{g.visible=v>.82+.18*(j+1)/9});cume.g.visible=v>.99}
  return {mexem:[base.g,piso.g,pil.g,...fiadas,laje.g,oit.g,mad.g,...telhas,cume.g],setProgress:set,inicio:()=>set(p.progress)}},
 predio_estrutura(m,p){const {t,parte}=m,n=Math.max(2,Math.round(p.floors)),sp=5,fh=3.2,W=15,D=10,c=p.concrete,X=[0,1,2,3].map(i=>-W/2+i*sp),Z=[0,1,2].map(i=>-D/2+i*sp)
  cx(t,0x9a9a94,0,.25,0,W+1.2,.5,D+1.2);for(let x=-7;x<=7;x+=2)cx(t,0x82827c,x,.25,D/2+.602,.03,.5,.006)
  const andares=Array.from({length:n},(_,i)=>{const col=parte(0,.5+i*fh,0),a=col.t
   for(const x of X)for(const z of Z){cx(a,c,x,fh/2,z,.45,fh,.45);for(const y of [1.1,2.2])cx(a,tom(c,.82),x,y,z,.458,.03,.458);for(const y of [.55,1.65,2.65])porca(a,x,y,z+.226,.04)}
   // Escoras metálicas e escada entre os pavimentos.
   for(const x of [-5,0,5])for(const z of [-2.5,2.5]){barra(a,tinta(0xd9632f,.5,.2),[x,0,z],[x,1.7,z],.055,6);barra(a,acoE,[x,1.6,z],[x,fh-.3,z],.038,6);for(const y of [.02,fh-.34])cx(a,grafite,x,y,z,.24,.04,.24);barra(a,preto,[x-.1,1.7,z],[x+.1,1.7,z],.018)}
   for(let k=0;k<14;k++)cx(a,tom(c,k%2?.93:1),-6.9+k*.3,(k+.5)*fh/14,-3.6,.32,fh/14,1.3);for(const z of [-4.2,-3])barra(a,amarelo,[-6.9,1,z],[-3,fh+.6,z],.035,6)
   const laje=parte(0,.5+(i+1)*fh,0),l=laje.t;cx(l,0xa7a7a1,0,.15,0,W+.8,.3,D+.8);for(const z of Z)cx(l,tom(c,.93),0,-.17,z,W,.34,.3);for(const x of X)cx(l,tom(c,.9),x,-.17,0,.3,.34,D)
   for(const x of X)for(const z of Z)for(const a2 of [-.13,.13])for(const b of [-.13,.13]){barra(l,ferrugem,[x+a2,.3,z+b],[x+a2,1.05,z+b],.022);cx(l,vermelho,x+a2,1.07,z+b,.07,.06,.07)}
   // Guarda-corpo provisório em toda a borda.
   const x=W/2+.32,z=D/2+.32;for(let u=-x;u<=x+.01;u+=x/3)for(const s of [-1,1])barra(l,madeira,[u,.3,s*z],[u,1.4,s*z],.045);for(let u=-z+z/2;u<z-.1;u+=z/2)for(const s of [-1,1])barra(l,madeira,[s*x,.3,u],[s*x,1.4,u],.045)
   for(const s of [-1,1]){for(const [y,k] of [[.85,vermelho],[1.32,amarelo]]){cx(l,k,0,y,s*z,x*2,.1,.035);cx(l,k,s*x,y,0,.035,.1,z*2)}}
   return {col:col.g,laje:laje.g}})
  const set=v=>andares.forEach(({col,laje},i)=>{const k=lim(v*n-i);cresce(col,lim(k/.6));cresce(laje,lim((k-.6)/.4))})
  return {mexem:andares.flatMap(a=>[a.col,a.laje]),setProgress:set,inicio:()=>set(p.progress)}},
 rua_camadas(m,p){
  // Corte didático em degraus: cada camada recua 1,2 m na frente e deixa a de baixo à vista.
  const degrau=(t,i,cores,h,o,solto,k,sem)=>{const d=8-i*1.2;t.em(0,0,-i*.6,()=>{bloco(t,cores,8,h,d,o);if(k)pedras(t,solto,k,8,d,h,sem[0],sem[1])
    if(k&&i<4)for(let j=0;j<k/3;j++){const r=sem[0]*(.5+.6*sorteio(j,sem[1]+4));t.bola(solto[j%solto.length],(sorteio(j,sem[1]+5)-.5)*(8-2*r),h,d/2-r-sorteio(j,sem[1]+6)*(1.2-2*r),r,r*.45,r,{q:0,rugas:.3,semente:j})}})}
  return camadas(m.parte,p,[
  ['solo compactado (subleito)',.5,(t,h)=>{degrau(t,0,[0x7a5a3a,0x6a4a2c,0x87664a,0x74543a],h,{q:.3,s:1},[0x9a8a72,0x5f4630,0xa89a82],90,[.05,3])
    for(const x of [-2.2,2.4])t.em(x,.24,4,()=>{aro(t,0xc2bfb6,.13,.19,0,.07,14);t.disco(0x1d1e20,0,0,0,.13,.03,14)},pi/2)}],
  ['sub-base de brita',.35,(t,h)=>degrau(t,1,[0x8b8880,0x9d9a93,0x77756f],h,{q:.25,s:2},[0xaeaba3,0x6f6d68,0x99958c,0xc0bcb2],230,[.085,5])],
  ['base de brita graduada',.3,(t,h)=>degrau(t,2,[0xc9c4b4,0xbab5a5,0xd8d3c4],h,{q:.2,s:3},[0xe4e0d4,0xa29e92,0xcbc6b6],260,[.048,7])],
  ['asfalto base (binder)',.12,(t,h)=>degrau(t,3,[0x5c5c63,0x525258,0x68686f],h,{q:.14,s:4},[0x9a9a9e,0x3c3c42,0x7d7d82],240,[.022,9])],
  ['capa de rolamento (asfalto)',.08,(t,h)=>{degrau(t,4,[0x2f3034,0x292a2e,0x36373b,0x2f3034],h,{q:.32,s:5})
    // A capa vai de z=-4 a z=-0,8.
    for(const x of [-3.55,3.55])for(let z=-3.5;z<-1;z+=1)cx(t,0xf2f2ee,x,h+.003,z,.14,.006,1);for(const z of [-3.1,-1.5]){cx(t,amarelo,0,h+.004,z,.16,.008,1);cx(t,grafite,0,h+.008,z+.7,.13,.016,.11);cx(t,brilho(0xffd54a,.5),0,h+.018,z+.7,.07,.006,.05)}
    for(let i=0;i<70;i++)t.bola(i%2?0x55565b:0x1d1e21,(sorteio(i,11)-.5)*7.8,h,-2.4+(sorteio(i,12)-.5)*3,.03,.006,.03,{q:0})}]])},
 corte_terreno(m,p){return camadas(m.parte,p,[
  ['rocha',.9,(t,h)=>{bloco(t,[0x8e8a86,0x77736f,0xa19d96,0x6a6764],8,h,6,{q:.45,amp:.09,s:6});pedras(t,[0x9b9790,0x6f6b67,0xb0aca4],44,8,6,h,.22,13)
    for(const [x,y] of [[-2.6,.8],[.4,.55],[2.7,.85]])t.talo(0x4a4744,[[x,y,3.07],[x+.14,y-.2,3.09],[x+.02,y-.34,3.09],[x+.2,y-.55,3.07]],.022,.008,4)}],
  ['argila',.7,(t,h)=>{[[0xb5673f,0xa85c37],[0xc8805a,0xbc744c],[0xa4512f,0xb05e38]].forEach((c,i)=>t.em(0,i*h/3,0,()=>bloco(t,c,8+i%2*.02,h/3,6+i%2*.02,{q:.35,amp:.02,s:7+i})));pedras(t,[0xd69a72,0x8c4a2c],70,8,6,h,.055,17)}],
  ['terra',.6,(t,h)=>{bloco(t,[0x6a4a2c,0x5a3d22,0x7a5a3a,0x604228],8,h,6,{q:.28,amp:.035,s:10});pedras(t,[0x9a8a72,0xc0b39a,0x4a3320],120,8,6,h,.065,19)
    for(let i=0;i<14;i++){const x=-3.7+i*.57,c=i%2?0xc9a77a:0xb08e62;t.talo(c,[[x,h,3.03],[x+.08,h*.66,3.05],[x-.05,h*.38,3.04],[x+.07,h*.1,3.04]],.022,.004,4);t.talo(c,[[x+.08,h*.66,3.05],[x+.25,h*.5,3.04],[x+.3,h*.3,3.035]],.012,.003,4)}
    t.talo(0xd87f86,Array.from({length:9},(_,i)=>[1.15+i*.05,.3+.05*sn(i*1.2),3.05]),.035,.022,6)}],
  ['grama',.2,(t,h)=>{t.em(0,0,0,()=>bloco(t,[0x6a4a2c,0x5a3d22],8,h*.55,6,{q:.3,s:11}));t.em(0,h*.55,0,()=>bloco(t,[0x5f9e3f,0x6fae4a,0x538c36],8.04,h*.45,6.04,{q:.3,s:12}))
    for(let i=0;i<260;i++){const borda=i<80,x=borda&&i%2?(i%4<2?1:-1)*4:(sorteio(i,21)-.5)*7.9,z=borda&&!(i%2)?(i%4<2?1:-1)*3:(sorteio(i,22)-.5)*5.9;for(let k=0;k<2;k++)t.folha([0x6fae4a,0x82bf55,0x4f8f3a][(i+k)%3],{x,y:h-.02,z,giro:i*2.4+k*2.6,l:.13+.09*sorteio(i,23),w:.035,sobe:1.3-k*.3,cai:.9,n:2,forma:'lamina'})}
    for(let i=0;i<16;i++){const x=(sorteio(i,31)-.5)*7.4,z=(sorteio(i,32)-.5)*5.4;barra(t,0x4f8f3a,[x,h,z],[x,h+.16,z],.008);t.em(x,h+.16,z,()=>t.flor([0xf6f4ee,0xf2c230,0xf08ab2][i%3],{r:.07,w:.05,abre:.4}))}}]])},
 tubulacao(m,p){const {t}=m,r=p.raio,c=tinta(p.cor,.35,.2),e=tinta(tom(p.cor,.72),.4,.25),verm=tinta(vermelho,.4,.1)
  // Trechos retos com curva de verdade nas quinas.
  const rota=pts=>{const P=[pts[0]],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);for(let i=1;i<pts.length-1;i++){const q=pts[i],ponta=o=>mix(q,o,Math.min(.45,3*r/Math.hypot(...o.map((v,j)=>v-q[j])))),a=ponta(pts[i-1]),b=ponta(pts[i+1]);for(let k=0;k<=6;k++){const u=k/6;P.push(mix(mix(a,q,u),mix(q,b,u),u))}for(const u of [a,b]){const o=u===a?pts[i-1]:pts[i+1],d=o.map((v,j)=>v-q[j]),h=Math.hypot(...d),n=d.map(v=>v/h*r*.5);t.talo(e,[u.map((v,j)=>v-n[j]/2),u.map((v,j)=>v+n[j]/2)],r*1.16,r*1.16,12)}}P.push(pts.at(-1));t.talo(c,P,r,r,12)}
  // Flange parafusado no eixo x, y ou z.
  const flange=(x,y,z,eixo,boca)=>t.em(x,y,z,()=>{t.disco(e,0,-r*.22,0,r*1.6,r*.44,14);for(let i=0;i<6;i++){const a=i*pi/3;for(const s of [-1,1])t.disco(aco,cs(a)*r*1.3,s>0?r*.22:-r*.38,sn(a)*r*1.3,r*.17,r*.16,6)}if(boca)t.disco(0x14161a,0,boca>0?r*.22:-r*.26,0,r*.72,.004,12)},eixo==='z'?pi/2:0,0,eixo==='x'?-pi/2:0)
  rota([[-3,.3,-1.6],[-3,.3,0],[.5,.3,0],[.5,2.2,0]]);rota([[.5,1.2,0],[2.5,1.2,0],[2.5,1.2,-1.5]])
  flange(-3,.3,-1.6,'z',-1);flange(2.5,1.2,-1.5,'z',-1);flange(.5,2.2,0,'y',1);flange(-.4,.3,0,'x');flange(2.5,1.2,-.7,'z')
  barra(t,e,[.5,1.2-r*1.7,0],[.5,1.2+r*1.7,0],r*1.22,12);barra(t,e,[.5,1.2,0],[.5+r*2,1.2,0],r*1.22,12)
  for(const [x,y] of [[-1.5,.3],[1.5,1.2]]){for(const s of [-1,1])flange(x+s*r*1.9,y,0,'x');t.bola(verm,x,y,0,r*1.5,r*1.35,r*1.35,{q:1});t.disco(verm,x,y+r*.9,0,r*.8,r*.8,10);barra(t,cromo,[x,y+r*1.6,0],[x,y+.32,0],r*.16,8);t.disco(grafite,x,y+r*1.7,0,r*.45,r*.35,6)
   t.em(x,y+.32,0,()=>{t.anel(verm,.15,.022,{n:20,m:6});for(let i=0;i<3;i++){const a=i*pi/3;barra(t,verm,[cs(a)*.14,0,sn(a)*.14],[-cs(a)*.14,0,-sn(a)*.14],.012)}t.disco(cromo,0,0,0,.03,.03,8)})}
  // Manômetro na subida.
  barra(t,cromo,[.5,1.82,0],[.5,1.82,r+.09],.022,8);t.em(.5,1.82,r+.08,()=>{t.disco(grafite,0,0,0,.14,.06,20);t.disco(0xf6f4ee,0,.06,0,.12,.006,20);for(let i=0;i<7;i++){const a=-pi*.75+i*pi/4;cx(t,i>4?vermelho:preto,sn(a)*.095,.069,-cs(a)*.095,.014,.004,.028,0,-a)}cx(t,vermelho,.028,.072,-.02,.012,.004,.11,0,-.9);t.disco(preto,0,.066,0,.018,.012,8)},pi/2)
  // Berços com pé, sapata e braçadeira em U.
  for(const [x,y,z,dx] of [[-2.3,.3,0,1],[-.95,.3,0,1],[2.05,1.2,0,1],[2.5,1.2,-1.1,0],[-3,.3,-1.1,0]]){const h=y-r;cx(t,acoE,x,h/2,z,.07,h,.07);cx(t,grafite,x,.012,z,.24,.024,.24);for(const a of [-.08,.08])porca(t,x+a,.03,z+.08,.016);cx(t,acoE,x,h-.02,z,dx?.1:r*3.2,.04,dx?r*3.2:.1)
   const U=Array.from({length:9},(_,i)=>{const a=i*pi/8,u=cs(a)*r*1.12,v=y+sn(a)*r*1.12;return dx?[x,v,z+u]:[x+u,v,z]});t.talo(aco,U,.016,.016,6);for(const q of [U[0],U[8]])t.disco(grafite,q[0],h-.005,q[2],.026,.026,6)}
  return {}},
 esteira(m,p){const {t,parte}=m,L=p.comprimento,W=p.largura,a=p.inclinacao*pi/180,C=MATERIAL[p.material]??MATERIAL.pedra,est=tinta(0x2f7d6d,.45,.25),borr=0x26292e
  const gr=parte(0,.55+sn(a)*L/2,0),g=gr.t;gr.g.rotation.z=a
  cx(g,borr,0,-.012,0,L,.024,W);cx(g,borr,0,-.31,0,L,.02,W)
  for(const s of [-1,1]){const z=s*(W/2+.06);cx(g,est,0,-.16,z,L,.22,.025);for(const y of [-.05,-.27])cx(g,est,0,y,z+s*.025,L,.022,.07)
   for(let x=-L/2+.25;x<L/2;x+=.6)porca(g,x,-.16,z+s*.014,.022,s<0?pi:0)
   // Guia lateral de borracha e botão de emergência com cabo.
   cx(g,0x3b4046,0,.075,s*(W/2+.035),L-.2,.11,.018,s*.35);for(let x=-L/2+.3;x<L/2;x+=1)cx(g,acoE,x,.02,z+s*.01,.04,.14,.02)}
  barra(g,vermelho,[-L/2+.3,-.02,W/2+.13],[L/2-.3,-.02,W/2+.13],.008,5);cx(g,amarelo,0,-.04,W/2+.12,.12,.09,.07);g.bola(vermelho,0,-.04,W/2+.165,.028,.028,.02,{q:1})
  for(let x=-L/2+.4;x<L/2-.2;x+=.55){barra(g,acoE,[x,-.075,-W/2-.05],[x,-.075,W/2+.05],.048,8)}for(let x=-L/2+.9;x<L/2-.5;x+=1.4)barra(g,acoE,[x,-.37,-W/2-.08],[x,-.37,W/2+.08],.048,8)
  for(const x of [-L/2,L/2])for(const s of [-1,1]){cx(g,grafite,x,-.16,s*(W/2+.1),.16,.16,.06);for(const u of [-.05,.05])porca(g,x+u,-.16+u,s*(W/2+.132),.018,s<0?pi:0)}
  // Motorredutor com aletas no tambor de cima.
  const mz=W/2+.22;cx(g,0x3d6fb6,L/2,-.16,mz,.26,.26,.18);barra(g,0x2f5a96,[L/2-.14,-.16,mz],[L/2-.5,-.16,mz],.11,12);for(let i=0;i<6;i++)barra(g,0x3d6fb6,[L/2-.18-i*.05,-.16,mz],[L/2-.2-i*.05,-.16,mz],.128,12);cx(g,grafite,L/2-.34,-.03,mz,.14,.06,.1)
  const tambores=[-L/2,L/2].map(x=>{const d=parte(x,-.16,0,gr.g),q=d.t;q.em(0,0,-W/2,()=>{q.disco(0x555c66,0,0,0,.135,W,18);for(const y of [-.008,W+.002]){q.disco(aco,0,y,0,.075,.006,12);for(let i=0;i<4;i++){const b=i*pi/2;q.disco(preto,cs(b)*.1,y,sn(b)*.1,.022,.007,8)}}},pi/2);barra(q,cromo,[0,0,-W/2-.11],[0,0,W/2+.11],.028,8);cx(q,cromo,0,0,W/2+.075,.11,.022,.022);return d.g})
  // Pés em cavalete até o chão.
  for(let x=-L/2+1;x<L/2;x+=2){const u=x*cs(a),h=.55+sn(a)*(x+L/2)-.29,z=W/2+.06;for(const s of [-1,1]){cx(t,tinta(0x6d7783,.4,.3),u,h/2,s*z,.1,h,.07);cx(t,grafite,u,.012,s*z,.26,.024,.18);for(const k of [-.09,.09])porca(t,u+k,.03,s*z+.06,.018)}cx(t,acoE,u,h-.05,0,.08,.07,z*2);barra(t,acoE,[u,.08,-z],[u,h-.1,z],.018,5);barra(t,acoE,[u,.08,z],[u,h-.1,-z],.018,5)}
  // Taliscas e material andando juntos sobre a correia.
  const n=Math.max(8,Math.round(L*2.8)),vao=L/n,cargas=Array.from({length:n},(_,k)=>{const d=parte(0,0,0,gr.g),q=d.t;cx(q,0x3f454d,0,.014,0,.035,.028,W*.94)
   for(let i=0;i<6;i++){const s=(p.material==='grao'||p.material==='areia'?.055:.085)*(.7+.6*sorteio(k*6+i,3));q.bola(C[(k+i)%C.length],(sorteio(k*6+i)-.5)*vao,s*.6+(i>3?.07:0),(sorteio(k*6+i,2)-.5)*W*(i>3?.3:.68),s,s*.8,s,{q:0,rugas:.3,semente:k*6+i})}return d.g})
  const up=v=>{cargas.forEach((c,k)=>{const s=v*.18*p.velocidade+k/n;c.position.x=-L/2+vao*.5+(L-vao)*(s-Math.floor(s))});for(const d of tambores)d.rotation.z=-v*.18*p.velocidade*L/.135}
  return {mexem:[...cargas,...tambores],update:up,inicio:()=>up(0)}},
 tanque(m,p){const {t,parte}=m,R=p.raio,H=p.altura,aro_=tinta(0x8d97a3,.35,.4),esc=tinta(0x5f6b73,.45,.35)
  cx(t,0x9a9a94,0,.06,0,R*2.2,.12,R*2.2);for(const x of [-1,1])for(const z of [-1,1]){cx(t,grafite,x*R*.95,.13,z*R*.95,.16,.02,.16);t.disco(aco,x*R*.95,.14,z*R*.95,.035,.05,6)}
  t.disco(aro_,0,.12,0,R*1.02,.05,28)
  // Casco transparente preso por aros parafusados e montantes.
  t.torno(tinta(p.casca,.15,.15,.26),[[R,.17],[R,H]],{n:28})
  for(const y of [.17,H*.34,H*.67,H-.08]){aro(t,aro_,R*.995,R*1.04,y,.08,28);for(let i=0;i<16;i++){const a=i*pi/8;porca(t,sn(a)*R*1.04,y+.04,cs(a)*R*1.04,.025,a)}}
  for(let i=0;i<6;i++){const a=i*pi/3+.5;barra(t,tinta(tom(p.casca,.75),.35,.3),[sn(a)*R*1.012,.17,cs(a)*R*1.012],[sn(a)*R*1.012,H,cs(a)*R*1.012],.018)}
  const topo=H+.06+R*.15;t.torno(aro_,[[0,H],[R*1.05,H],[R*1.05,H+.06],[R*.2,topo],[0,topo]],{n:28});t.disco(esc,R*.45,H+.06+R*.09,0,R*.2,.09,14);barra(t,grafite,[R*.38,topo+.03,0],[R*.52,topo+.03,0],.018);barra(t,aro_,[0,topo,0],[0,topo+.18,0],.05,10);t.disco(esc,0,topo+.17,0,.11,.04,10)
  // Escada lateral com guarda, régua de nível e saída com registro.
  const x=R+.11;for(const z of [-.18,.18]){barra(t,amarelo,[x,.12,z],[x,H+.3,z],.022,6);for(const y of [H*.34,H*.67,H-.06])barra(t,esc,[R*.98,y,z],[x,y,z],.015)}for(let y=.42;y<H+.2;y+=.28)barra(t,amarelo,[x,y,-.18],[x,y,.18],.014,5)
  const zr=R*1.05;cx(t,0xf4f3ee,0,H*.5,zr,.09,H*.78,.012);for(let i=0;i<=10;i++)cx(t,i%5?preto:vermelho,i%5?.015:0,H*.11+i*H*.078,zr+.008,i%5?.05:.09,.012,.004)
  t.em(R*.55,.3,0,()=>{const z=R*.83;barra(t,esc,[0,0,z],[0,0,z+.34],.07,12);barra(t,aro_,[0,0,z+.1],[0,0,z+.16],.11,12);barra(t,cromo,[0,.06,z+.24],[0,.2,z+.24],.014,6);t.em(0,.2,z+.24,()=>{t.anel(vermelho,.08,.016,{n:14,m:5});barra(t,vermelho,[-.08,0,0],[.08,0,0],.01);barra(t,vermelho,[0,0,-.08],[0,0,.08],.01)})})
  const nivel=parte(0,.17,0);nivel.t.torno(tinta(p.liquido,.25),[[0,0],[R*.95,0],[R*.95,1]],{n:28});nivel.t.torno(tinta(tom(p.liquido,1.18),.15),[[R*.95,1],[R*.6,1],[R*.3,1],[0,1]],{n:28})
  const set=k=>{nivel.g.scale.y=Math.max(.02,(H-.21)*lim(k))};return {mexem:[nivel.g],setProgress:set,inicio:()=>set(p.nivel)}},
 barreira(m,p){const {t}=m,L=p.length,pe=tinta(0x2b2f34,.5,.3)
  // Cavaletes em A com sapata de borracha e lâmpada de aviso.
  for(const s of [-1,1]){const x=s*(L/2-.15);for(const z of [-1,1]){barra(t,pe,[x,.04,z*.3],[x,1.1,z*.055],.032);cx(t,0x17191c,x,.03,z*.3,.16,.06,.14)}for(const y of [.24,.66])barra(t,pe,[x,y,-.3+(y-.04)*.23],[x,y,.3-(y-.04)*.23],.018)
   cx(t,pe,x,1.11,0,.12,.04,.15);t.torno(grafite,[[0,1.13],[.075,1.13],[.075,1.17],[0,1.17]],{n:12,x});t.torno(brilho(0xffa000,.75),[[.062,1.17],[.058,1.23],[.035,1.27],[0,1.285]],{n:12,x})}
  for(let i=0;i<3;i++){const y=.45+i*.22;cx(t,0xf4f3ee,0,y+.1,0,L,.2,.045)
   for(const s of [-1,1])for(let x=-L/2-.2;x<L/2;x+=.36){const P=recorte([[x,y+.004],[x+.18,y+.004],[x+.29,y+.196],[x+.11,y+.196]],-L/2+.004,L/2-.004);if(P.length>2)t.em(0,0,s*.0255,()=>t.placa(vermelho,P,.005))}
   for(const s of [-1,1])for(const z of [-1,1])for(const u of [.05,.15])porca(t,s*(L/2-.15),y+u,z*.029,.016,z<0?pi:0,aco)}
  return {}},
 ponte_arco(m,p){const {t}=m,L=p.comprimento,c=tinta(p.cor,.4,.25),esc=tinta(tom(p.cor,.72),.45,.25),H=L*.225,pedra=[0xbdbab2,0xaaa79f,0xcbc8c0,0x9c9992]
  // Encontros em cantaria, tabuleiro sobre longarinas e transversinas.
  for(const z of [-L/2,L/2])t.em(0,0,z,()=>{bloco(t,pedra,10,6,2,{q:.7,amp:.06,s:z>0?2:3});cx(t,0x8d8a83,0,.15,0,10.3,.3,2.3)})
  cx(t,0xa9a9a3,0,6.55,0,10,.5,L);cx(t,0x34363b,0,6.82,0,7,.04,L);for(const x of [-3.6,0,3.6])cx(t,esc,x,6.15,0,.3,.34,L-2);for(let k=1;k<10;k++)cx(t,esc,0,6.15,-L/2+k*L/10,9.6,.3,.25)
  for(let z=-L/2+1.5;z<L/2-1;z+=3.5){cx(t,amarelo,0,6.845,z,.16,.012,1.6)}for(const x of [-3.3,3.3])cx(t,0xf2f2ee,x,6.845,0,.14,.012,L);for(const z of [-L/2+1,L/2-1])cx(t,grafite,0,6.846,z,9.9,.014,.12)
  // Dois arcos em caixão duplo travejado, pendurais com olhal e contraventamento no alto.
  const n=20,Y=z=>Math.sqrt(Math.max(0,1-(2*z/L)**2))*H,Z=i=>-L/2*cs(i*pi/n),P=(x,i,d=0)=>[x,6.8+Math.max(0,Y(Z(i))-d),Z(i)]
  for(const s of [-1,1]){const x=s*4.6;for(const d of [0,.9]){const A=Array.from({length:n+1},(_,i)=>P(x,i,d));t.talo(c,A,.26,.26,4)}
   for(let i=1;i<n;i++){barra(t,esc,P(x,i),P(x,i,.9),.09);if(i<n-1)barra(t,esc,P(x,i,i%2?0:.9),P(x,i+1,i%2?.9:0),.08)}
   for(let k=1;k<10;k++){const z=-L/2+k*L/10,y=Y(z)-.9;if(y<.4)continue;barra(t,0xeceff1,[x,6.8,z],[x,6.8+y,z],.06,6);cx(t,grafite,x,6.9,z,.3,.2,.3);cx(t,grafite,x,6.8+y,z,.24,.2,.24)}
   // Guarda-corpo e postes.
   for(const y of [7.45,7.95])barra(t,acoE,[s*4.95,y,-L/2],[s*4.95,y,L/2],.05);for(let z=-L/2;z<=L/2;z+=2)barra(t,acoE,[s*4.95,6.8,z],[s*4.95,7.95,z],.05)}
  for(let i=6;i<=14;i+=2){barra(t,c,P(-4.6,i),P(4.6,i),.14);if(i<14){barra(t,esc,P(-4.6,i),P(4.6,i+2),.08);barra(t,esc,P(4.6,i),P(-4.6,i+2),.08)}}
  return {}},
 ponte_estaiada(m,p){const {t}=m,L=p.comprimento,c=0xe4e2da,junta=0xbcbab2,cabo=tinta(0xfafafa,.35,.3)
  for(const z of [-L/2,L/2])t.em(0,0,z,()=>bloco(t,[0xaaa79f,0x9c9992,0xbdbab2],12,8,2,{q:.8,amp:.05,s:z>0?4:5}))
  // Mastro afunilado em aduelas sobre bloco de fundação.
  cx(t,0x8d8a83,0,.6,0,4.6,1.2,4.6);const k=y=>1.25-.5*y/40;for(let y=1.2,i=0;y<40;i++){const h=Math.min(3.2,40-y),a=k(y),b=k(y+h),P=(u,v,s,q)=>[u*s,q,v*s],F=[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]
   for(const [u,v,u2,v2] of F){t.tri(i%2?c:0xd9d7cf,P(u,v,a,y),P(u2,v2,a,y),P(u2,v2,b,y+h));t.tri(i%2?c:0xd9d7cf,P(u,v,a,y),P(u2,v2,b,y+h),P(u,v,b,y+h))}cx(t,junta,0,y,0,a*2+.04,.08,a*2+.04);y+=h}
  cx(t,junta,0,40.1,0,1.7,.2,1.7);t.bola(brilho(0xff3b30,.9),0,40.45,0,.25,.25,.25,{q:1})
  // Tabuleiro em caixão com balanços, canteiro central, faixas e guarda-corpo.
  cx(t,0xbdbdbd,0,8.7,0,12,.3,L);cx(t,0x9a9a94,0,8.25,0,7,.6,L);for(let z=-L/2+2;z<L/2-1;z+=3)cx(t,0x8d8a83,0,8.4,z,11.6,.3,.3)
  cx(t,0x34363b,0,8.87,0,11,.06,L);for(const x of [-5,5])cx(t,0xf2f2ee,x,8.905,0,.14,.012,L);for(const x of [-3.1,3.1])for(let z=-L/2+2;z<L/2-1;z+=4)cx(t,0xf2f2ee,x,8.905,z,.14,.012,1.8)
  for(const s of [-1,1]){cx(t,amarelo,s*1.35,9.05,0,.18,.3,L);for(const y of [9.55,10])barra(t,acoE,[s*5.85,y,-L/2],[s*5.85,y,L/2],.06);for(let z=-L/2;z<=L/2;z+=2.5)barra(t,acoE,[s*5.85,8.85,z],[s*5.85,10,z],.06)
   // Estais em leque, com ancoragem no tabuleiro e no mastro.
   for(let n=1;n<=7;n++){const z=s*n*L/16,y=38-n*2;for(const x of [-1.15,1.15]){barra(t,cabo,[x,9.1,z],[x*.5,y,s*k(y)*.9],.06,5);cx(t,grafite,x,9.05,z,.3,.34,.6);cx(t,grafite,x*.5,y,s*k(y),.22,.3,.3)}}}
  return {}},
 viaduto(m,p){const {t}=m,L=p.comprimento,h=p.altura,conc=[0xbdbdb6,0xb0b0a9,0xc7c7c0]
  cx(t,0xbdbdbd,0,h+.9,0,12,.6,L);for(const x of [-3.8,0,3.8])cx(t,0xa3a39d,x,h+.35,0,1,.7,L);cx(t,0x3b3d42,0,h+1.22,0,11,.04,L)
  // Barreira de concreto em módulos, juntas, faixas e drenos.
  for(const s of [-1,1]){for(let z=-L/2;z<L/2-.1;z+=4){const l=Math.min(4,L/2-z)-.06;t.em(s*5.75,h+1.2,z+.03+l/2,()=>t.placa(0xcfd8dc,[[-.3,0],[.3,0],[.3,.15],[.14,.35],[.1,.9],[-.1,.9],[-.14,.35],[-.3,.15]],l));cx(t,s>0?vermelho:amarelo,s*5.6,h+1.75,z+2,.02,.1,.3)}
   cx(t,0xf2f2ee,s*5.1,h+1.246,0,.14,.012,L)}
  for(let z=-L/2;z<L/2-1;z+=4)cx(t,0xfdd835,0,h+1.246,z+1,.15,.012,2)
  for(let z=-L/2+6;z<L/2;z+=12){cx(t,grafite,0,h+1.248,z+6<L/2?z+6:z,11,.016,.12)
   // Pilar oitavado em sapata, travessa em T e aparelhos de apoio.
   cx(t,0x8d8a83,0,.2,z,3,.4,3);t.em(0,0,z,()=>t.torno(0xaaa9a2,[[1.2,.4],[1.05,.9],[1.05,h-1.5],[1.3,h-.8]],{n:8}));for(let y=2;y<h-1.6;y+=1.6)t.em(0,0,z,()=>aro(t,0x93928c,1,1.065,y,.05,8))
   t.em(0,h-.8,z,()=>t.placa(0x9e9e9e,[[-1.3,0],[1.3,0],[4.5,.4],[4.5,.66],[-4.5,.66],[-4.5,.4]],2));for(const x of [-3.8,0,3.8]){cx(t,preto,x,h-.07,z,.7,.14,.9);for(const d of [-1.01,1.01])porca(t,x,h-.35,z+d,.09,d<0?pi:0)}
   for(const s of [-1,1])barra(t,0x6d7783,[s*4.6,h+.6,z+1.2],[s*4.6,h-1,z+1.2],.09,8)}
  return {}},
 bueiro(m){const {t}=m,f=tinta(0x5a5f66,.5,.45),g=tinta(0x7b8794,.45,.5)
  // Aro de ferro fundido chumbado, grelha de barras com travessas, dobradiças e folhas presas.
  cx(t,0x0b0c0e,0,.006,0,.84,.012,.44);for(const s of [-1,1]){cx(t,f,0,.022,s*.245,.95,.044,.06);cx(t,f,s*.445,.022,0,.06,.044,.43);for(const u of [-.3,0,.3])t.disco(grafite,u,.044,s*.248,.014,.006,6)}
  for(let i=-5;i<=5;i++)cx(t,g,i*.072,.033,0,.026,.03,.43);for(const z of [-.075,.075])cx(t,g,0,.028,z,.83,.018,.022)
  for(const x of [-.25,.25])barra(t,grafite,[x-.05,.046,-.222],[x+.05,.046,-.222],.012,6)
  for(let i=0;i<5;i++)t.em((sorteio(i,41)-.5)*.7,.049,(sorteio(i,42)-.5)*.34,()=>t.placa([0x8a6a2f,0xa9852f,0x6f7a3a][i%3],[[-.04,0],[0,-.022],[.045,0],[0,.022]],.003),-pi/2,0,i*1.3)
  return {}},
 ponto_onibus(m,p){const {t}=m,aco_=tinta(0x78909c,.35,.4),esc=tinta(0x45555e,.45,.35),vd=tinta(0xb3e5fc,.08,.1,.35),c=tinta(p.cor,.4,.1)
  // Piso tátil, pilares com flange parafusada e cobertura com vigas e calha.
  for(let i=0;i<12;i++)cx(t,0xfdd835,-1.4+i*.255,.008,.5,.22,.016,.22)
  for(const x of [-1.5,1.5]){barra(t,aco_,[x,0,-.55],[x,2.45,-.55],.055,8);cx(t,esc,x,.012,-.55,.22,.024,.22);for(const a of [-.07,.07])for(const b of [-.07,.07])t.disco(grafite,x+a,.024,-.55+b,.018,.018,6);barra(t,esc,[x,2.45,-.6],[x,2.45,.62],.04);barra(t,esc,[x,2,-.55],[x,2.44,-.1],.025)}
  cx(t,0xcfd8dc,0,2.52,0,3.2,.06,1.4);for(let x=-1.4;x<=1.45;x+=.4)cx(t,0xb0bec5,x,2.555,0,.035,.02,1.38);cx(t,esc,0,2.47,.69,3.22,.08,.05);cx(t,esc,0,2.47,-.69,3.22,.08,.05);barra(t,esc,[-1.56,2.45,-.69],[-1.56,.1,-.69],.022,6)
  for(let i=0;i<3;i++){const x=-1+i;cx(t,vd,x,1.4,-.6,.94,1.76,.02);for(const y of [.5,2.3])cx(t,aco_,x,y,-.6,.98,.04,.045);for(const u of [-.48,.48])cx(t,aco_,x+u,1.4,-.6,.035,1.84,.045);for(const u of [-.4,.4])for(const y of [.62,2.18])porca(t,x+u,y,-.585,.018)}
  // Banco de ripas, quadro de itinerário e lixeira.
  for(let i=0;i<4;i++)cx(t,tom(madeira,.9+.07*i),-.2,.47,-.5+i*.105,2.3,.04,.085);for(const x of [-1.2,-.2,.8]){cx(t,esc,x,.43,-.34,.05,.04,.44);barra(t,esc,[x,0,-.34],[x,.43,-.34],.03,6)}
  cx(t,esc,1.12,1.45,-.565,.5,.72,.04);cx(t,0xf6f4ee,1.12,1.45,-.543,.44,.66,.006);[[0xd9473a,1.68],[0x2f6fb6,1.52],[0x3f8a45,1.36],[0xf2c230,1.2]].forEach(([k,y],i)=>{cx(t,k,1.12,y,-.538,.34,.028,.004);for(let j=0;j<4;j++)t.em(.98+j*.09+i*.008,y,-.535,()=>t.disco(preto,0,0,0,.018,.004,8),pi/2)})
  t.em(1.2,0,.2,()=>{barra(t,esc,[0,0,0],[0,.45,0],.025,6);t.torno(0x2e7d32,[[0,.4],[.11,.4],[.15,.82],[.13,.82],[.1,.44],[0,.44]],{n:12});aro(t,esc,.13,.165,.8,.04,12)})
  // Totem da linha com o desenho do ônibus.
  barra(t,aco_,[1.75,0,.5],[1.75,2.86,.5],.04,8);t.disco(esc,1.75,0,.5,.11,.025,14);cx(t,c,1.75,2.6,.5,.52,.52,.05);cx(t,0xf6f4ee,1.75,2.2,.5,.4,.24,.04);cx(t,c,1.75,2.21,.526,.3,.13,.008);for(let i=0;i<4;i++)cx(t,0xdff1fb,1.645+i*.07,2.235,.532,.05,.05,.004);for(const u of [-.09,.09])t.em(1.75+u,2.14,.522,()=>t.disco(preto,0,0,0,.028,.012,10),pi/2)
  cx(t,0x37474f,0,2.37,.69,2.4,.3,.04);for(const x of [-1.12,1.12])porca(t,x,2.37,.711,.018)
  return {rotulos:[[String(p.linha),0xffffff,1.75,2.6,.531,.4,.3],['ÔNIBUS',0xffffff,0,2.37,.715,1.3,.22]]}},
}

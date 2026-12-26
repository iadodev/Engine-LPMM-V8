// V8: anatomia de livro infantil. Mesmas medidas, pivôs, parâmetros e ciclos dos modelos antigos.
// Vista de frente em +Z; o lado ESQUERDO do corpo fica em +X.
import {Vector3,CatmullRomCurve3,Box3} from 'three'
import {pi,seed} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {SCENERY} from '../../../assets/scenery/kit.js'

const {sin,cos,abs,min,max,sqrt,pow,exp}=Math,TAU=2*pi
const cl=x=>max(0,min(1,x))
const igual=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<1e-7
// Faz a casca entre anéis (ângulo de x para z, anéis empilhados em +y = face para fora). dentro: cavidade.
function casca(t,aneis,cor,dentro=false){
 const n=aneis[0].length,tri=(c,a,b,d)=>{if(!igual(a,b)&&!igual(b,d)&&!igual(a,d))dentro?t.tri(c,a,d,b):t.tri(c,a,b,d)}
 for(let j=0;j<aneis.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=typeof cor==='function'?cor(i,j):cor,a=aneis[j][i],b=aneis[j][k],d=aneis[j+1][i],e=aneis[j+1][k];tri(c,a,d,b);tri(c,b,d,e)}
}
// Volume orgânico: f deforma a esfera unitária (sem espelhar) e cor olha o ponto unitário do meio da face.
function massa(t,cor,f,{n=28,m=18,dentro=false}={}){
 const U=(i,j)=>{const a=i*TAU/n,e=-pi/2+pi*j/m,c=j===0||j===m?0:cos(e);return [c*cos(a),sin(e),c*sin(a)]}
 casca(t,Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>f(...U(i,j)))),typeof cor==='function'?(i,j)=>cor(...U(i+.5,j+.5)):cor,dentro)
}
const elipse=(t,c,[x,y,z],[a,b,d],o={})=>massa(t,c,(u,v,w)=>[x+a*u,y+b*v,z+d*w],{n:14,m:10,...o})
// Tubo de raio variável numa curva suave. r e cor podem depender de (u, ângulo). boca: cor da ponta cortada.
function tubo(t,cor,pts,r,{n=10,seg=20,boca,ponta=true,pe=true,dentro=false}={}){
 const c=new CatmullRomCurve3(pts.map(q=>new Vector3(...q))),P=[],D=[],aneis=[],R=typeof r==='function'?r:()=>r
 const x=new Vector3(),y=new Vector3()
 for(let i=0;i<=seg;i++){const u=i/seg,q=c.getPointAt(u),d=c.getTangentAt(u).normalize();P.push(q);D.push(d)
  if(!i)x.set(abs(d.y)<.9?0:1,abs(d.y)<.9?1:0,0).cross(d);x.addScaledVector(d,-x.dot(d)).normalize();y.crossVectors(d,x)
  aneis.push(Array.from({length:n},(_,k)=>{const a=k*TAU/n,rr=R(u,a);return q.clone().addScaledVector(x,cos(a)*rr).addScaledVector(y,sin(a)*rr).toArray()}))}
 const C=typeof cor==='function'?cor:()=>cor,tri=(k,a,b,d)=>dentro?t.tri(k,a,d,b):t.tri(k,a,b,d)
 for(let i=1;i<=seg;i++)for(let k=0;k<n;k++){const j=(k+1)%n,q=C((i-.5)/seg,(k+.5)*TAU/n);tri(q,aneis[i-1][k],aneis[i-1][j],aneis[i][k]);tri(q,aneis[i-1][j],aneis[i][j],aneis[i][k])}
 const tampa=(i,fim)=>{const m=P[i].toArray(),o=aneis[i];for(let k=0;k<n;k++){const j=(k+1)%n,q=boca??C(i/seg,(k+.5)*TAU/n);fim?tri(q,m,o[k],o[j]):tri(q,m,o[j],o[k])}}
 if(ponta)tampa(seg,true);if(pe)tampa(0,false)
}
// Curva fina (nervo, veia, fissura).
const fio=(t,c,pts,r0,r1=r0,n=5)=>tubo(t,c,pts,u=>r0+(r1-r0)*u,{n,seg:max(8,pts.length*5)})
// O corte fecha a peça com a cor de dentro; o material fundido é compartilhado, por isso a cópia.
const corCorte=(g,c)=>g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.userData.corCorte=c}})

// Materiais próprios de um grupo (os fundidos são compartilhados entre objetos).
const copias=g=>{const L=[];g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();L.push(o.material)}});return L}
// "Por dentro": um grupo por parte da biblioteca, com a âncora dos rótulos no centro em repouso.
const porDentro=(id,montar)=>m=>{
 const lista=SCENERY[id].partes,P={},partes={}
 for(const {nome} of lista){P[nome]=m.parte(0,0,0);P[nome].g.name='parte:'+nome}
 const ciclo=montar(P,m)
 return {partes,ciclo,inicio(){
  ciclo(0);const g=m.r.parent;g.updateMatrixWorld(true)
  const caixa=new Box3(),usados=[],perto=v=>usados.reduce((d,u)=>min(d,u.distanceTo(v)),Infinity),tam=caixa.setFromObject(g).getSize(new Vector3()).length()
  for(const pt of lista){
   const obj=P[pt.nome].g;let c=caixa.setFromObject(obj).getCenter(new Vector3())
   // Partes concêntricas: a âncora vai para a malha mais longe das outras.
   if(perto(c)<.12*tam){let d=perto(c);obj.traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})}
   usados.push(c);partes[pt.nome]={...pt,obj,centro:obj.worldToLocal(c.clone())}}
 }}
}

export const CORPO={
 coracao(m,p){
  const c=m.parte(0,p.altura,0);c.g.scale.setScalar(p.tamanho*.62)
  const MIO=0xd14a45,MIO2=0xb83a3c,AZ=0x4f68c8,VM=0xe53935,CAVA=0x3f55b5,GORD=0xf2c766
  const vent=m.parte(.05,-.12,0,c.g),atr=m.parte(0,0,0,c.g),aorta=m.parte(0,0,0,c.g);vent.g.rotation.z=.42
  // Ventrículos: cone rombudo com o ápice para +X (depois do giro); o direito é a faixa da frente, o esquerdo dá a ponta.
  const raio=u=>sin(min(1,u*1.15)*pi*.62)*.58*(1-(max(0,u-.75)/.25)**2*.35)
  const sup=(u,a,f=1)=>[raio(u)*1.05*cos(a)*f,-.95+1.45*u,raio(u)*.82*sin(a)*f]
  const sulco=u=>1.46-.3*u // ângulo do sulco da frente, do alto até perto do ápice
  const n=36,aneis=[[.002,-.97],...Array.from({length:20},(_,i)=>[0,(i+1)/20])].map(([r,u],j)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n;if(!j)return [0,-.97,0];const fundo=1-.05*exp(-(((a-sulco(u))/.14)**2));return sup(u,a,fundo)}))
  for(const [r,y] of [[.27,.57],[.14,.62],[.001,.635]])aneis.push(Array.from({length:n},(_,i)=>[r*1.05*cos(i*TAU/n),y,r*.82*sin(i*TAU/n)]))
  casca(vent.t,aneis,(i,j)=>{const a=(i+.5)*TAU/n,u=j/21,d=a-sulco(u);return abs(d)<.13?tom(MIO,.82):a>sulco(u)&&a<pi+.2?tom(MIO2,i%3?1:1.05):tom(MIO,(i+j*2)%5?1:1.07)})
  massa(vent.t,AZ,(x,y,z)=>[-.2+.2*x,.02+.46*y,.12+.17*z],{dentro:true,n:14,m:10})
  massa(vent.t,VM,(x,y,z)=>[.13+.17*x,-.08+.5*y,-.04+.17*z],{dentro:true,n:14,m:10})
  // Coronárias deitadas na superfície, com a gordura amarela do sulco.
  const rota=(L,f=1.035)=>L.map(([u,a])=>sup(u,a,f))
  const anterior=[.93,.8,.66,.52,.38,.24,.13].map(u=>[u,sulco(u)])
  fio(vent.t,GORD,rota(anterior,.975),.05,.015);fio(vent.t,0xc62828,rota(anterior,1.0),.03,.009)
  fio(vent.t,0x3949ab,rota(anterior.map(([u,a])=>[u,a-.11]),.99),.02,.007)
  for(const [u,a] of [[.76,1.15],[.55,1.2],[.35,1.27]])fio(vent.t,0xc62828,rota([[u,a],[u-.08,a-.22],[u-.16,a-.42]],1.0),.016,.005)
  const direita=[[.9,sulco(.9)],[.88,1.85],[.82,2.25],[.76,2.65],[.72,3.05]]
  fio(vent.t,GORD,rota(direita,.97),.055,.03);fio(vent.t,0xc62828,rota(direita,1.01),.028,.014)
  for(const [u,a] of [[.83,2.2],[.76,2.65]])fio(vent.t,0xc62828,rota([[u,a],[u-.18,a-.08],[u-.34,a-.2]],1.0),.016,.005)
  // Átrios com cavidade e as aurículas (orelhinhas franzidas) por cima da saída das artérias.
  for(const [pos,esc,cav] of [[[-.33,.52,.04],[.27,.3,.26],AZ],[[.24,.52,-.14],[.26,.25,.24],VM]]){
   elipse(atr.t,(x,y,z)=>y>.35?tom(MIO2,1.06):MIO2,pos,esc,{n:20,m:14});elipse(atr.t,cav,pos,esc.map(v=>v*.72),{dentro:true})}
  for(const [x,y,z,a,s] of [[-.25,.62,.27,-.5,1],[.37,.6,.12,.55,-1]])atr.t.em(x,y,z,()=>massa(atr.t,(u,v,w)=>v+u*u*.3>.25?0xc4454a:0xa93338,(u,v,w)=>{const q=1+.13*sin(9*Math.atan2(v,u))*(1-abs(w));return [.17*u*q,.11*v*q,.07*w]},{n:24,m:12}),0,s*.35,a)
  // Válvulas: três folhetos em cada passagem.
  for(const [x,y,z,r] of [[-.26,.3,.06,.13],[.2,.32,-.08,.12]])for(let i=0;i<3;i++){const P=k=>[x+cos(k*TAU/3)*r,y+.02,z+sin(k*TAU/3)*r];for(const [a,b,d] of [[P(i),P(i+.9),[x,y-r,z]],[P(i),[x,y-r,z],P(i+.9)]])atr.t.tri(0xfff3e0,a,b,d)}
  // Aorta: sai atrás do tronco pulmonar, faz o arco para +X e desce por trás. Três ramos saem do alto do arco.
  const boca=0x7f1d1d
  tubo(aorta.t,(u,a)=>tom(VM,sin(a*3)>.7?1.08:1),[[.02,.35,.02],[0,.78,.06],[.08,1.08,-.02],[.32,1.12,-.18],[.46,.86,-.32],[.46,.3,-.38],[.44,-.4,-.38]],u=>.135-u*.035,{n:14,seg:36,boca})
  tubo(aorta.t,VM,[[.05,1.1,.01],[-.03,1.3,.02],[-.07,1.4,.02]],.07,{boca})
  for(const [a,b] of [[[-.06,1.38,.02],[-.17,1.62,.01]],[[-.06,1.38,.02],[.0,1.63,.03]]])tubo(aorta.t,VM,[a,b],.042,{boca})
  for(const [x,z,i] of [[.2,-.09,0],[.33,-.18,.2]])tubo(aorta.t,VM,[[x,1.1,z],[x+i*.4,1.38,z],[x+i*.8,1.62,z]],.047,{boca})
  // Tronco pulmonar (azul, leva sangue ao pulmão) com os dois ramos; veias cavas e veias pulmonares.
  const azul=0x5873cf
  tubo(c.t,azul,[[-.12,.28,.32],[-.08,.62,.31],[.03,.87,.15]],.115,{n:14})
  tubo(c.t,azul,[[0,.85,.15],[.3,.88,0],[.64,.78,-.1]],.078,{boca:0x26357a})
  tubo(c.t,azul,[[.03,.86,.13],[-.2,.84,-.06],[-.64,.74,-.16]],.078,{boca:0x26357a})
  tubo(c.t,CAVA,[[-.42,1.38,-.02],[-.41,1.0,0],[-.38,.66,.04]],.1,{n:14,boca:0x26357a})
  tubo(c.t,CAVA,[[-.36,.34,-.02],[-.37,-.1,-.08],[-.36,-.55,-.12]],.11,{n:14,boca:0x26357a})
  for(const s of [-1,1])for(const dy of [.05,-.13])tubo(c.t,0xef5350,[[.36,.55+dy,-.28],[.52,.56+dy,-.33+s*.06],[.74,.54+dy,-.28+s*.13]],.048,{boca})
  if(p.rostinho)for(const s of [-1,1]){const x=s*.16-.05;elipse(c.t,0xffffff,[x,.05,.5],[.085,.095,.06]);elipse(c.t,0x161616,[x,.045,.555],[.042,.048,.025]);elipse(c.t,0xffffff,[x+.015,.065,.578],[.012,.012,.006])}
  // Átrios contraem primeiro, depois os ventrículos (e a aorta pulsa).
  return {update(t){
   const f=(t*p.bpm/60)%1,a=f<.14?sin(f/.14*pi):0,v=f>.16&&f<.5?sin((f-.16)/.34*pi):0
   atr.g.scale.setScalar(1-.09*a);vent.g.scale.set(1-.08*v,1-.05*v,1-.08*v);vent.g.rotation.y=.04*v;aorta.g.scale.set(1+.03*v,1,1+.03*v)},
   inicio(){corCorte(vent.g,0xa33030);corCorte(atr.g,0x9e2b2b)}}
 },

 pulmao(m,p){
  const c=m.parte(0,p.altura,0);c.g.scale.setScalar(p.tamanho*.55)
  const alfa=p.bronquios?.42:1
  const lados=[-1,1].map(s=>{
   const l=m.parte(s*.4,0,0,c.g),{t}=l
   // Fissura oblíqua (os dois) e horizontal (só o direito, que tem três lobos).
   const obliqua=(lat,z)=>-.3+.32*lat-.42*z,horizontal=.14
   const forma=(x,y,z,f=1)=>{
    const lat=x*s,topo=y>0?1-.52*y*y:1;let X=x*.43*topo,Y=y*.85,Z=z*.36*topo
    if(lat<0)X*=.5
    if(s>0&&lat<0&&y<.2&&y>-.75&&z>0){const q=sin(cl((y+.75)/.95)*pi);X*=1-.75*q*z;Z*=1-.2*q} // incisura cardíaca
    if(Y<-.55)Y=-.55+(Y+.55)*.25
    Y+=.13*max(0,-y-.5)*max(0,1-lat*1.4) // base côncava, apoiada no diafragma
    return [X*f,Y,Z*f]}
   massa(t,(x,y,z)=>{const lat=x*s,o=y-obliqua(lat,z),h=y-horizontal,k=(sin(x*23+y*11)*sin(y*19-z*17)>.35?1.05:1)
     return tinta(tom(o<0?0xe0708f:s<0&&h<0&&z>-.1?0xf7a6bd:0xf28aaa,k),.6,0,alfa)},(x,y,z)=>forma(x,y,z),{n:36,m:28})
   const linha=(f,a0,a1)=>Array.from({length:13},(_,i)=>{const a=a0+(a1-a0)*i/12;let y=0;for(let k=0;k<8;k++){const r=sqrt(max(0,1-y*y));y=max(-.95,min(.95,f(cos(a)*r*s,sin(a)*r)))}const r=sqrt(1-y*y);return forma(cos(a)*r,y,sin(a)*r,1.008)})
   fio(t,0xa83a63,linha(obliqua,-1.4,pi-.15),.009)
   if(s<0)fio(t,0xa83a63,linha(()=>horizontal,-.05,pi-.35),.008) // em s<0 o ângulo pi é o lado de fora
   return l})
  // Laringe, traqueia com anéis em C e a árvore de brônquios (o direito é mais curto, largo e em pé).
  const {t}=c,AR=0xf6c9d6,ANEL=0xfdf0f4
  tubo(t,AR,[[0,1.2,.02],[0,.95,.02],[0,.62,.02]],.062,{n:12})
  massa(t,0xf2b8ca,(x,y,z)=>[.105*x*(1+.18*y),1.25+.085*y,.02+.085*z+(z>0?.025*(1-abs(x))*z:0)],{n:16,m:10})
  for(let i=0;i<8;i++)t.em(0,.66+i*.068,.02,()=>t.anel(ANEL,.066,.016,{n:16,m:6,arco:TAU*.8,de:pi*.7}))
  const fim=p.bronquios?4:1
  const ramo=(x,y,a,comp,r,nivel)=>{if(nivel>fim)return;const x2=x+sin(a)*comp,y2=y-cos(a)*comp,z2=.02+(nivel%2?.035:-.035)
   tubo(t,nivel<2?AR:0xee7fa6,[[x,y,.02],[x+sin(a)*comp*.5,y-cos(a)*comp*.45,(.02+z2)/2],[x2,y2,z2]],u=>r*(1-.25*u),{n:nivel<2?10:6,seg:8})
   if(nivel<2)for(const u of [.35,.65])t.em(x+sin(a)*comp*u,y-cos(a)*comp*u,.02+(z2-.02)*u,()=>t.anel(ANEL,r*(1.02-.25*u),r*.2,{n:12,m:5}),0,0,a)
   ramo(x2,y2,a-.48,comp*.68,r*.68,nivel+1);ramo(x2,y2,a+.48,comp*.68,r*.68,nivel+1)}
  ramo(0,.62,-.75,.3,.053,0);ramo(0,.62,.98,.36,.045,0)
  // Diafragma: cúpula de músculo com o centro em tendão claro.
  let dia=null
  if(p.diafragma){dia=m.parte(0,-.82,0,c.g);const {t:d}=dia
   for(const [dy,dentro,f] of [[0,false,1],[-.035,true,.985]]){const n=36,A=Array.from({length:9},(_,j)=>{const e=pi/2-pi*.4*(1-j/8);return Array.from({length:n},(_,i)=>{const a=i*TAU/n,c1=j===8?0:cos(e);return [.95*f*c1*cos(a),.32*sin(e)+dy,.6*f*c1*sin(a)]})});casca(d,A,(i,j)=>dentro?0xa83636:j>5?0xf4e1d2:tom(0xd05050,i%2?1:.9),dentro)}
   d.em(0,.32*sin(pi*.1),0,()=>d.talo(0xb84242,Array.from({length:37},(_,i)=>{const a=i*TAU/36;return [.95*cos(pi*.1)*cos(a),-.017,.6*cos(pi*.1)*sin(a)]}),.026,.026,6))}
  return {update(t){
   const r=.5-.5*cos(t*p.respiracoes*TAU/60)
   for(const l of lados)l.g.scale.set(1+.1*r,1+.07*r,1+.1*r)
   if(dia)dia.g.position.y=-.82-.12*r}}
 },

 cerebro(m,p){
  const c=m.parte(0,p.altura,0),{t}=c;c.g.scale.setScalar(p.tamanho*.5)
  const LOBO={frontal:0x64b5f6,parietal:0xffd54f,temporal:0x81c784,occipital:0xe57373},ROSA=0xf2a3b6
  // Sulco de Sylvius (separa o temporal) e sulco central (entre frontal e parietal).
  const sylvius=z=>-.1-.32*z,central=y=>.16-.34*y
  for(const s of [-1,1]){
   const sulcos=(x,y,z)=>{
    const a=abs(sin(5.2*y+2.1*sin(4.3*z+2.2*x)+s)),b=abs(sin(5.6*z+2.3*sin(4.6*y-3.1*x)-s*2))
    let h=min(1,min(a,b*1.15)*2.6)
    const lat=x*s
    if(lat>.25&&z>-.55&&z<.75)h=min(h,abs(y-sylvius(z))*9)
    if(y>sylvius(z))h=min(h,abs(z-central(y))*11)
    return h}
   const lobo=(x,y,z)=>z<-.64?LOBO.occipital:y<sylvius(z)&&x*s>0?LOBO.temporal:z>central(y)?LOBO.frontal:LOBO.parietal
   massa(t,(x,y,z)=>{const h=sulcos(x,y,z);return tinta(tom(p.lobos?lobo(x,y,z):ROSA,h<.35?.62:h<.7?.84:1),.65)},(x,y,z)=>{
    const h=sulcos(x,y,z),k=.94+.08*h,temporal=x*s>.3&&y<sylvius(z)&&z>-.4&&z<.65?1.05:1
    let X=x*k*((x*s<0)?.33:.5)*temporal,Y=y*k*.64,Z=z*k*.9*(1-.1*max(0,z)*abs(x))
    if(Y<-.22)Y=-.22+(Y+.22)*.55
    return [X+s*.34,Y,Z]},{n:56,m:42})
  }
  // Cerebelo com as folhas deitadas e o tronco encefálico com a ponte.
  massa(t,(x,y,z)=>tinta(tom(p.lobos?0xba68c8:0xdc7f9a,sin(y*24)>.2?1:.74),.65),(x,y,z)=>{const k=1+.035*sin(y*24),vale=1-.16*exp(-((x/.14)**2));return [.62*x*k,-.48+.29*y*vale,-.55+.38*z*k*vale]},{n:32,m:30})
  const tronco=p.lobos?0x9575cd:0xe6a0a0
  tubo(t,(u,a)=>tom(tronco,sin(a*4)>.6?.9:1),[[0,-.22,-.14],[0,-.52,-.2],[0,-.8,-.28],[0,-1.07,-.3]],u=>.15-.05*u+.075*exp(-(((u-.34)/.16)**2)),{n:16,seg:30})
  for(let i=0;i<6;i++)fio(t,tom(tronco,.8),Array.from({length:7},(_,k)=>{const a=pi*(.1+.8*k/6),y=-.44-i*.038,r=.15-.05*((i+2)/14)+.075*exp(-((((i*.038+.22)/.86-.34)/.16)**2));return [cos(a)*r,y,-.19-i*.008+sin(a)*r]}),.008)
  const luzes=Array.from({length:10},(_,i)=>{const b=m.parte(cos(i*2.3)*.66,.25+sin(i*1.7)*.25,sin(i*2.3)*.8,c.g);b.t.bola(brilho(0xfff59d,2.5),0,0,0,.055,.055,.055,{q:1});b.g.visible=false;return b.g})
  const inicio=()=>{corCorte(c.g,0xf8d7df)}
  return p.pensando?{inicio,update:t=>luzes.forEach((b,i)=>{b.visible=sin(t*7+i*1.7)>.55})}:{inicio}
 },

 estomago(m,p){
  const c=m.parte(0,p.altura,0),{t}=c;c.g.scale.setScalar(p.tamanho*.5)
  const corpo=m.parte(0,0,0,c.g),ROSA=0xf08cab
  // Contorno em J de frente: a curvatura menor e a maior (o fundo sobe à esquerda do corpo, o piloro fica à direita).
  const curva=L=>new CatmullRomCurve3(L.map(([x,y])=>new Vector3(x,y,0)))
  const menor=curva([[-.04,.64],[.02,.34],[-.01,.04],[-.14,-.17],[-.3,-.22],[-.44,-.19]])
  const maior=curva([[.16,.72],[.44,.9],[.74,.7],[.82,.24],[.68,-.28],[.32,-.62],[-.1,-.63],[-.44,-.4]])
  const N=40,n=30,centros=[]
  const aneis=(f,prega=0)=>Array.from({length:N+1},(_,i)=>{const u=i/N,l=menor.getPointAt(u),g=maior.getPointAt(u),o=l.clone().add(g).multiplyScalar(.5),h=g.sub(l).multiplyScalar(.5),fundo=min(.36,h.length()*.82)
   if(f===1)centros.push([o.x,o.y,u])
   return Array.from({length:n},(_,k)=>{const a=k*TAU/n,q=f*(1-prega*max(0,sin(a*9))**2);return [o.x+h.x*cos(a)*q,o.y+h.y*cos(a)*q,-fundo*sin(a)*q]})})
  casca(corpo.t,aneis(1),(i,j)=>{const a=(i+.5)*TAU/n;return tom(ROSA,sin(a*11+j*.12)>.75?1.07:j%9===4?.95:1)})
  casca(corpo.t,aneis(.8,.14),(i)=>sin((i+.5)*TAU/n*9)>.2?0xd9607a:0xe8798e,true)
  for(const [anel,dentro] of [[0,false],[N,false]]){const A=aneis(1)[anel],o=A.reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n,s[2]+q[2]/n],[0,0,0]);for(let k=0;k<n;k++){const j=(k+1)%n;anel?corpo.t.tri(ROSA,o,A[k],A[j]):corpo.t.tri(ROSA,o,A[j],A[k])}}
  elipse(corpo.t,tinta(0xffd93b,.3,0,.8),[.22,-.34,0],[.34,.17,.19])
  for(const [x,y,r] of [[.08,-.27,.035],[.3,-.24,.025],[.38,-.3,.045]])elipse(corpo.t,tinta(0xfff3a0,.3),[x,y,.12],[r,r,r])
  // Esôfago, esfíncter do piloro e o duodeno em C.
  tubo(t,(u,a)=>tom(0xee84a2,sin(a*6)>.5?1.08:.96),[[-.12,1.14,0],[-.08,.93,0],[.05,.66,0]],.088,{n:18,boca:0x9c3e55})
  t.em(.04,.68,0,()=>t.anel(0xd96a8a,.096,.028,{n:20,m:6}),0,0,.42)
  t.em(-.45,-.295,0,()=>t.anel(0xc95277,.098,.042,{n:22,m:8}),0,0,pi/2)
  tubo(t,(u)=>tom(0xf3a18f,sin(u*44)>.6?1.08:1),[[-.44,-.29,0],[-.63,-.24,0],[-.79,-.36,0],[-.82,-.6,0],[-.68,-.76,0],[-.42,-.78,0]],.1,{n:16,seg:44,boca:0x9c3e55})
  let base=null
  const onda=tc=>{
   base??=corpo.g.children.filter(o=>o.isMesh).map(o=>{const a=o.geometry.attributes.position,q=Float32Array.from(a.array),V=new Float32Array(a.count*3)
    for(let i=0;i<a.count;i++){let d=1e9,s;for(const c of centros){const e=(q[i*3]-c[0])**2+(q[i*3+1]-c[1])**2;if(e<d){d=e;s=c}}V.set(s,i*3)}return {a,q,V}})
   for(const {a,q,V} of base){for(let i=0;i<a.count;i++){const k=1-.07*max(0,sin((V[i*3+2]*3-tc*.8)*TAU))*sin(pi*cl(V[i*3+2]*1.1-.05)),x=V[i*3],y=V[i*3+1];a.setXYZ(i,x+(q[i*3]-x)*k,y+(q[i*3+1]-y)*k,q[i*3+2]*k)}a.needsUpdate=true}}
  return {update:onda,inicio:()=>corCorte(corpo.g,0xd9667f)}
 },

 intestino(m,p){
  const c=m.parte(0,p.altura,0),{t}=c;c.g.scale.setScalar(p.tamanho*.55)
  const fino=m.parte(0,0,0,c.g),GROSSO=0xe0a48c
  // Grosso: ceco, cólon ascendente, transverso, descendente, sigmoide e reto, com as bolsas (haustros) e a fita.
  const bolsa=(u,a)=>(.132+.026*sqrt(abs(sin(u*pi*24))))*(u<.04?.6+10*u:u>.9?1-(u-.9)*3:1)*(1-.05*exp(-(((a-pi)/.3)**2)))
  tubo(t,(u,a)=>abs(sin(u*pi*24))<.22?tom(GROSSO,.82):tom(GROSSO,1),[[-.64,-.72,0],[-.69,-.4,0],[-.69,.05,.02],[-.68,.48,.02],[-.44,.68,.05],[-.05,.58,.08],[.36,.62,.06],[.64,.72,.02],[.72,.4,0],[.71,-.15,0],[.68,-.55,.02],[.42,-.7,.05],[.2,-.6,.06],[.1,-.78,.05],[.04,-.96,.04]],bolsa,{n:18,seg:150,boca:0x8d4a3c})
  tubo(t,0xf2c7b4,[[-.64,-.74,.12],[-.5,-.84,.14],[-.55,-.96,.1],[-.46,-1.01,.08]],u=>.038-.01*u,{n:10})
  // Delgado: voltas em S empilhadas, saindo do duodeno e chegando no ceco.
  const pts=[[-.2,.4,0],[.05,.42,.06]]
  for(let j=0;j<6;j++){const y=.3-j*.135,ida=j%2?-1:1
   for(let i=0;i<=6;i++){const u=i/6,x=ida*(-.4+.8*u);pts.push([x+sin(i*2.2+j)*.035,y+sin(i*pi*.95+j*1.7)*.05,.09+cos(i*2.5+j*2)*.085])}}
  pts.push([-.3,-.52,.08],[-.48,-.52,.04],[-.62,-.55,0])
  tubo(fino.t,(u,a)=>tom(0xf59f9f,sin(u*520)>.8?1.07:1),pts,.066,{n:10,seg:520})
  return {update(tc){fino.g.scale.set(1+.02*sin(tc*2.2),1,1+.02*cos(tc*2.2))}}
 },

 esqueleto(m,p){
  const r=m.parte(0,0,0),{t}=r;r.g.scale.setScalar(p.altura/1.7)
  const O=0xf4ecd4,CART=0xbcd9dc,SOMBRA=0x4a362e
  // Osso longo: diáfise fina com as cabeças alargadas e arredondadas.
  const longo=(a,b,r0,k=1.9,k2=k)=>{const meio=a.map((v,i)=>(v+b[i])/2);tubo(t,O,[a,meio,b],u=>r0*(1+(u<.5?k-1:k2-1)*abs(2*u-1)**5),{n:9,seg:16})
   for(const [q,q2,kk] of [[a,b,k],[b,a,k2]]){const d=new Vector3(...q).sub(new Vector3(...q2)).normalize().multiplyScalar(r0*.3);elipse(t,O,[q[0]+d.x,q[1]+d.y,q[2]+d.z],[r0*kk,r0*kk*.7,r0*kk*.9],{n:9,m:6})}}
  const osso=(x,y,z,w,h,d)=>elipse(t,O,[x,y,z],[w,h,d],{n:8,m:6})
  // Crânio: calota, rosto, órbitas, nariz, dentes e mandíbula em U.
  massa(t,(x,y,z)=>tom(O,y>.55&&abs(sin(x*9+z*4))<.08?.88:1),(x,y,z)=>{const q=y<0?1-.3*(-y):1;return [.105*x*q,1.585+.112*y,.118*z*(y<-.3&&z<0?.7:1)-.008]},{n:30,m:22})
  massa(t,O,(x,y,z)=>[.072*x*(y<0?1+.15*y:1),1.522+.038*y,.052+.05*z],{n:18,m:12})
  for(const s of [-1,1]){t.em(s*.043,1.573,.102,()=>t.anel(O,.031,.009,{n:18,m:6}),pi/2,s*.25,0);elipse(t,SOMBRA,[s*.043,1.573,.097],[.029,.027,.016]);osso(s*.066,1.533,.074,.026,.016,.022)}
  t.tri(SOMBRA,[0,1.556,.117],[-.015,1.522,.117],[0,1.53,.119]);t.tri(SOMBRA,[0,1.556,.117],[0,1.53,.119],[.015,1.522,.117])
  for(let i=0;i<8;i++){const a=(i-3.5)*.19,x=sin(a)*.052,z=.05+cos(a)*.05;t.caixa(0xffffff,x,1.484,z,.0115,.02,.01,.003,0,a);t.caixa(0xfbf8ee,x,1.461,z-.002,.0105,.018,.009,.003,0,a)}
  fio(t,O,[[-.082,1.535,-.005],[-.074,1.468,.012],[-.048,1.442,.07],[0,1.432,.103],[.048,1.442,.07],[.074,1.468,.012],[.082,1.535,-.005]],.017,.017,7)
  // Coluna: 7 cervicais, 12 torácicas e 5 lombares com a curva em S, disco entre elas, sacro e cóccix.
  const zc=y=>y>1.33?-.03+.015*sin((y-1.33)*pi/.17):y>1.05?-.03-.035*sin((y-1.05)*pi/.28):-.03+.03*sin((y-.9)*pi/.15)
  let y=1.455
  for(let i=0;i<24;i++){const h=i<7?.0175:i<19?.0225:.029,w=i<7?.021:i<19?.024+i*.0004:.038
   t.torno(O,[[0,0],[w*.92,.001],[w,h*.2],[w*.85,h*.5],[w,h*.8],[w*.92,h*.97],[0,h]],{n:12,x:0,y:y-h,z:zc(y)});t.disco(CART,0,y-h-.0045,zc(y),w*.9,.0045,12)
   fio(t,O,[[0,y-h*.4,zc(y)-w*.7],[0,y-h*.9,zc(y)-w*1.9]],h*.36,h*.2,5)
   for(const s of [-1,1])fio(t,O,[[s*w*.6,y-h*.5,zc(y)-w*.3],[s*w*1.55,y-h*.55,zc(y)-w*.7]],h*.3,h*.2,5)
   y-=h+.0045}
  t.em(0,y,zc(y),()=>{t.torno(O,[[0,-.12],[.014,-.115],[.026,-.07],[.05,-.01],[.044,.002],[0,.004]],{n:10});for(const [x,h] of [[-.014,-.03],[.014,-.03],[-.01,-.062],[.01,-.062]])elipse(t,SOMBRA,[x,h,.033+(h>-.04?.006:-.004)],[.005,.005,.004],{n:6,m:5})},-.35)
  // Costelas: 7 chegam ao esterno, 3 se unem na margem de cartilagem e 2 são flutuantes.
  for(let i=0;i<12;i++){const yb=1.362-i*.0285,w=.074+.072*sin(min(1,(i+1.2)/9)*pi/2)-max(0,i-8)*.008
   for(const s of [-1,1]){const costa=[[s*.022,yb,zc(yb)-.02],[s*w*.62,yb-.008,-.092],[s*w,yb-.03,-.022],[s*w*.95,yb-.055,.048]]
    const frente=i<7?[s*w*.62,yb-.068,.102]:i<10?[s*w*.7,yb-.068,.092]:[s*w*.96,yb-.066,.056]
    if(i<10)costa.push(frente);fio(t,O,costa,.0085,.0075,6)
    if(i<7)fio(t,CART,[frente,[s*w*.34,yb-.06+i*.001,.118],[s*.02,1.29-i*.031,.12]],.0075,.007,6)
    else if(i<10)fio(t,CART,[frente,[s*(.07-(i-7)*.0),1.075-(i-7)*.022,.114],[s*.028,1.1-(i-7)*.004,.119]],.007,.006,6)}}
  t.placa(O,[[-.036,1.338],[-.024,1.352],[0,1.343],[.024,1.352],[.036,1.338],[.019,1.285],[-.019,1.285]].map(([a,b])=>[a,b]),.02)
  t.em(0,0,.12,()=>{t.placa(O,[[-.019,1.282],[.019,1.282],[.023,1.13],[.012,1.098],[-.012,1.098],[-.023,1.13]],.018);t.placa(CART,[[-.008,1.096],[.008,1.096],[0,1.066]],.01)})
  // Bacia: duas asas do ilíaco, ramos do púbis e do ísquio e a sínfise.
  for(const s of [-1,1]){
   const asa=[[[.04,1.0,-.075],[.04,.93,-.085]],[[.1,1.045,-.06],[.075,.92,-.06]],[[.155,1.035,-.005],[.11,.91,-.02]],[[.158,.98,.055],[.1,.9,.025]]]
   for(let i=0;i<3;i++){const [a,b]=asa[i],[d,e]=asa[i+1],M=q=>[q[0]*s,q[1],q[2]]
    for(const [u,v,w] of [[a,d,e],[a,e,b]]){t.tri(O,M(u),M(v),M(w),true)}}
   fio(t,O,asa.map(([a])=>[a[0]*s,a[1],a[2]]),.013,.012,6)
   fio(t,O,[[s*.1,.9,.0],[s*.062,.892,.06],[s*.012,.874,.078]],.019,.015,7)
   fio(t,O,[[s*.012,.854,.074],[s*.045,.822,.045],[s*.078,.842,.0],[s*.1,.9,0]],.014,.018,7)
   elipse(t,O,[s*.098,.908,0],[.033,.038,.033])}
  elipse(t,CART,[0,.865,.078],[.013,.022,.011],{n:8,m:6})
  // Ombros: clavícula em S e escápula atrás; braços com as palmas para a frente.
  for(const s of [-1,1]){const X=q=>[q[0]*s,q[1],q[2]],L=(a,b,...k)=>longo(X(a),X(b),...k)
   fio(t,O,[[.026,1.345,.105],[.07,1.358,.098],[.13,1.362,.038],[.185,1.372,0]].map(X),.012,.012,7)
   for(const [a,b,d] of [[[.052,1.34,-.098],[.165,1.33,-.062],[.075,1.19,-.1]]]){t.tri(O,X(a),X(b),X(d),true);fio(t,O,[a,b,d,a].map(X),.008,.008,5);fio(t,O,[[.06,1.3,-.11],[.13,1.335,-.095],[.188,1.365,-.02]].map(X),.009,.011,6)}
   L([.193,1.325,-.005],[.232,1.045,.0],.0165,2,1.7)
   L([.248,1.03,.008],[.292,.79,.038],.0095,1.6,2.1);L([.214,1.028,-.004],[.246,.79,.022],.0095,2.2,1.4)
   for(const [dx,dy] of [[-.018,0],[0,.003],[.018,0],[-.009,-.019],[.012,-.019]])osso(s*(.27+dx),.762+dy,.032,.01,.01,.009)
   for(let k=0;k<4;k++){const x=.252+k*.0135,a=[x,.745,.034],b=[x+.004+k*.003,.69,.038],d=[x+.007+k*.004,.655-.008*(k===1||k===2),.042],e=[x+.009+k*.005,.63-.012*(k===1||k===2),.047];L(a,b,.0042,1.5);L(b,d,.0036,1.5);L(d,e,.003,1.4)}
   L([.298,.757,.036],[.326,.722,.048],.005,1.5);L([.328,.718,.049],[.344,.688,.058],.0038,1.4)
   // Pernas: cabeça e colo do fêmur, patela, tíbia por dentro e fíbula por fora, pés com cinco dedos.
   fio(t,O,[[.098,.906,0],[.122,.888,0],[.142,.866,.0]].map(X),.018,.022,8);elipse(t,O,X([.147,.868,0]),[.028,.026,.026])
   L([.14,.862,0],[.1,.49,.008],.0235,1.45,2)
   elipse(t,O,X([.1,.485,.062]),[.026,.028,.015])
   L([.098,.455,.004],[.098,.085,-.008],.019,2.2,1.6);L([.132,.435,-.022],[.128,.072,-.022],.0085,1.8,1.9)
   osso(s*.104,.058,-.018,.027,.022,.032);osso(s*.11,.03,-.055,.022,.026,.04)
   for(let k=0;k<5;k++){const x=.078+k*.016,a=[x*.5+.052,.04,0],b=[x,.017,.082-k*.007],d=[x+.002*k,.012,.125-k*.012];L(a,b,.0055-(k?0:-.0015),1.6);L(b,d,k?.0042:.006,1.5)}}
  return {update(tc){r.g.rotation.z=sin(tc*1.1)*.012}}
 },

 neuronio(m,p){
  const c=m.parte(0,p.altura,0),{t}=c,L=p.comprimento,ROXO=0xb569cc,CLARO=0xca8fda
  // Corpo celular que se abre nos dendritos, cada vez mais finos, com espinhos.
  massa(t,(x,y,z)=>tom(ROXO,sin(x*8+y*5)*sin(z*7)>.3?1.07:1),(x,y,z)=>{const a=Math.atan2(y,x),q=1+.2*max(0,sin(a*6+.6))**3*(1-abs(z))+(x>.75?.3*(x-.75)*4*x:0);return [.38*x*q,.34*y*q,.3*z]},{n:40,m:24})
  elipse(t,0x6a1b9a,[-.02,.02,.23],[.17,.16,.11],{n:20,m:12});elipse(t,0x35105a,[.03,.06,.33],[.062,.062,.04])
  for(let i=0;i<7;i++){const a=i*2.4;elipse(t,0xe1bee7,[cos(a)*.24,sin(a)*.21,.25-.02*(i%2)],[.03,.02,.02],{n:8,m:6})}
  const sorte=seed(31)
  const dend=(x,y,z,a,incl,comp,r,nivel)=>{const x2=x+cos(a)*comp,y2=y+sin(a)*comp,z2=z+incl*comp,w=(sorte()-.5)*.14
   tubo(t,nivel?CLARO:ROXO,[[x,y,z],[(x+x2)/2-sin(a)*w,(y+y2)/2+cos(a)*w,(z+z2)/2],[x2,y2,z2]],u=>r*(1-.45*u),{n:8-nivel,seg:8,ponta:nivel>=2})
   if(nivel)for(const u of [.35,.7])elipse(t,CLARO,[x+(x2-x)*u-sin(a)*r,y+(y2-y)*u+cos(a)*r,z+(z2-z)*u],[r*.55,r*.55,r*.55],{n:6,m:4})
   if(nivel<2)for(const d of [-.52,.48])dend(x2,y2,z2,a+d+(sorte()-.5)*.25,incl*.6-d*.25,comp*.66,r*.56,nivel+1)}
  for(let i=0;i<6;i++){const a=pi*.52+i/5*pi*.96;dend(cos(a)*.34,sin(a)*.3,0,a,i%2?.22:-.22,.52,.075,0)}
  // Axônio: cone de implantação, bainha de mielina em gomos (com os nódulos entre eles) e os botões.
  tubo(t,CLARO,[[.3,0,0],[.55,0,0],[L*.5,.03,0],[L+.3,0,0]],u=>.04+.09*max(0,1-u*L/.45)**2,{n:12,seg:40})
  const n=max(3,Math.round(L/.7)),passo=(L-.3)/n
  for(let i=0;i<n;i++){const x=.55+i*passo,w=passo*.8;t.em(x,.02,0,()=>{t.torno(0xffefd2,[[.04,0],[.085,w*.07],[.108,w*.28],[.112,w*.5],[.108,w*.72],[.085,w*.93],[.04,w]],{n:18,cores:(k,j)=>j===2||j===3?0xfff5e2:0xf7ddb0})},0,0,-pi/2)}
  for(let i=0;i<5;i++){const a=-.85+i*.43,x0=L+.28,z=(i-2)*.07,fim=[x0+cos(a)*.46,sin(a)*.46,z]
   tubo(t,CLARO,[[x0,0,0],[x0+cos(a)*.22,sin(a)*.17,z*.5],fim],u=>.033-.015*u,{n:8,seg:10})
   elipse(t,0xa33fb8,fim,[.085,.068,.068]);for(const [dx,dy] of [[.02,.02],[-.02,-.01],[.035,-.025]])elipse(t,0xffd9f5,[fim[0]+dx,fim[1]+dy,z+.066],[.014,.014,.01],{n:6,m:4})}
  const luz=m.parte(0,0,0,c.g);luz.t.bola(brilho(0xffee58,3),0,0,0,.18,.115,.115,{q:2})
  return {update(tc){if(!p.impulso){luz.g.visible=false;return}const f=tc*.6%1;luz.g.position.set(.3+f*L,.02,.02);luz.g.visible=f<.95}}
 },

 celula(m,p){
  const R=p.tamanho/2,veg=p.tipo==='vegetal',c=m.parte(0,R*.55,0),{t}=c
  const sy=.6
  // Tigela em corte: membrana por fora, citoplasma no fundo e a borda grossa. Vegetal: parede em volta.
  const contorno=(f,z)=>Array.from({length:44},(_,i)=>{const a=i*TAU/44,cx=cos(a),cy=sin(a),e=veg?pow(cx**6+cy**6,-1/6):1;return [cx*e*R*f,cy*e*R*f*sy,z]})
  const liga=(A,B,cor)=>{for(let i=0;i<44;i++){const k=(i+1)%44,q=typeof cor==='function'?cor(i):cor;t.tri(q,A[i],A[k],B[k]);t.tri(q,A[i],B[k],B[i])}}
  const MEMB=veg?0x8bc34a:0xf48fb1,BORDA=veg?0x558b2f:0xd9608a,CITO=veg?0xdcedc8:0xfde3ec
  const fora=[1,.94,.78,.52,.01].map((f,i)=>contorno(f,-R*[0,.22,.4,.5,.55][i]))
  for(let i=0;i<4;i++)liga(fora[i+1],fora[i],(k)=>tom(MEMB,(k+i)%3?1:1.06))
  const d1=contorno(.9,R*.02),d2=contorno(.86,-R*.03),piso=contorno(.01,-R*.03)
  liga(contorno(1,0),contorno(.99,R*.05),BORDA);liga(contorno(.99,R*.05),contorno(.92,R*.05),veg?0x7cb342:0xf06292);liga(contorno(.92,R*.05),d1,BORDA);liga(d1,d2,tom(CITO,.9));liga(d2,piso,CITO)
  for(let i=0;i<44;i+=1){const q=contorno(.955,R*.05)[i];elipse(t,veg?0xaed581:0xffc1d6,q,[R*.022,R*.022,R*.02],{n:6,m:4})}
  if(veg)for(const [f,cor] of [[1.075,0x6a9a3a]]){const a=contorno(f,R*.02),b=contorno(1.0,R*.02),e=contorno(f,-R*.12);liga(a,b,0x86b04e);liga(e,a,cor);liga(contorno(.95,-R*.3),e,tom(cor,.85))}
  // Núcleo (com o envelope furado de poros, a cromatina e o nucléolo).
  const nx=veg?-R*.34:-R*.16,ny=veg?-R*.08:R*.01,nr=veg?R*.21:R*.27
  elipse(t,0x8e6bd0,[nx,ny,0],[nr,nr*.86,nr*.55],{n:28,m:16});elipse(t,0x6f4cb5,[nx,ny,nr*.45],[nr*.66,nr*.56,nr*.14],{n:22,m:10});elipse(t,0x3c1f8a,[nx+nr*.14,ny+nr*.1,nr*.56],[nr*.24,nr*.22,nr*.1])
  for(let i=0;i<11;i++){const a=i*TAU/11;elipse(t,0xe9dcff,[nx+cos(a)*nr*.82,ny+sin(a)*nr*.7,nr*.32],[R*.016,R*.016,R*.012],{n:7,m:5})}
  for(let i=0;i<5;i++){const a=i*1.3+.4;fio(t,0x4a2d99,[[nx+cos(a)*nr*.45,ny+sin(a)*nr*.38,nr*.57],[nx+cos(a+.5)*nr*.3,ny+sin(a+.5)*nr*.28,nr*.6],[nx+cos(a+.9)*nr*.48,ny+sin(a+.9)*nr*.36,nr*.55]],R*.008,R*.006,4)}
  // Retículo em fitas dobradas abraçando o núcleo, com ribossomos grudados.
  for(let k=0;k<3;k++){const raio=nr*(1.22+k*.2),pts=Array.from({length:17},(_,i)=>{const a=-1.15+i/16*2.3,q=raio+(i%2?.014:-.014)*R;return [nx+cos(a)*q,ny+sin(a)*q*.9,R*(.03+.008*k)]})
   tubo(t,0x4fc3f7,pts,R*.017,{n:7,seg:48});if(k===2)for(let i=1;i<16;i+=1)elipse(t,0x37474f,[pts[i][0]+R*.022,pts[i][1],R*.055],[R*.012,R*.012,R*.01],{n:6,m:4})}
  // Mitocôndrias com a membrana dobrada em cristas; Golgi em sacos empilhados com vesículas.
  const mito=(x,y,a)=>t.em(x,y,R*.055,()=>{elipse(t,0xf4683c,[0,0,0],[R*.15,R*.075,R*.05],{n:20,m:12});elipse(t,0xffc7a8,[0,0,R*.035],[R*.122,R*.052,R*.022],{n:18,m:8});fio(t,0xd9481f,Array.from({length:11},(_,i)=>[R*(-.1+i*.02),R*(i%2?.032:-.032),R*.056]),R*.008,R*.008,5)},0,0,a)
  for(const [x,y,a] of veg?[[R*.02,R*.36,.2],[R*.1,-R*.38,-.3]]:[[R*.5,R*.22,.5],[R*.28,-R*.33,-.35],[-R*.58,-R*.2,1.1],[-R*.02,R*.4,-.15]])mito(x,y,a)
  const gx=veg?R*.0:R*.46,gy=veg?R*.04:-R*.08
  for(let k=0;k<4;k++){const w=R*(.14-.014*k),x=gx+k*R*.05;tubo(t,k%2?0xffca28:0xffd95a,[[x-R*.02,gy+w,R*.05],[x+R*.035,gy,R*.06],[x-R*.02,gy-w,R*.05]],u=>R*(.018+.008*(abs(2*u-1)**4)),{n:8,seg:14})}
  for(const [dx,dy,r] of [[.22,.12,.026],[.25,-.04,.02],[.2,-.14,.03]])elipse(t,0xffe082,[gx+R*dx,gy+R*dy,R*.05],[R*r,R*r,R*r])
  const sorte=seed(7)
  for(let i=0;i<46;i++){const a=i*2.39996,q=sqrt((i+2)/50)*.8;elipse(t,0x8d6e63,[cos(a)*q*R,sin(a)*q*R*sy,-R*.012+sorte()*R*.02],[R*.012,R*.012,R*.012],{n:5,m:3})}
  if(!veg){for(const [x,y] of [[-R*.6,R*.22],[R*.06,-R*.45],[R*.66,-R*.2]]){elipse(t,0xa1887f,[x,y,R*.04],[R*.055,R*.055,R*.04]);for(let k=0;k<4;k++)elipse(t,0x6d4c41,[x+cos(k*1.7)*R*.022,y+sin(k*1.7)*R*.022,R*.078],[R*.011,R*.011,R*.008],{n:6,m:4})}
   for(const [x,y,a] of [[R*.14,R*.14,.9],[R*.18,R*.06,.9]])t.em(x,y,R*.05,()=>t.talo(0x26a69a,[[-R*.04,0,0],[R*.04,0,0]],R*.022,R*.022,9),0,0,a)}
  else{elipse(t,0x9fd8f7,[R*.46,R*.0,R*.0],[R*.33,R*.35,R*.09],{n:30,m:14});elipse(t,0xc6ecff,[R*.4,R*.09,R*.08],[R*.14,R*.1,R*.02])
   for(const [x,y,a] of [[-.7,.3,.5],[-.34,.37,-.2],[-.7,-.02,1.4],[-.66,-.33,-.6],[-.3,-.42,.1],[.42,.44,.15],[.46,-.45,-.2]])t.em(R*x,R*y,R*.04,()=>{elipse(t,0x2e7d32,[0,0,0],[R*.11,R*.062,R*.042],{n:18,m:10});elipse(t,0x66bb6a,[0,0,R*.03],[R*.088,R*.043,R*.018],{n:16,m:8});for(let k=0;k<4;k++)t.torno(0x1b5e20,[[0,0],[R*.018,0],[R*.018,R*.02],[0,R*.022]],{n:9,x:R*(-.048+k*.032),y:sin(k*2)*R*.012,z:R*.04})},0,0,a)}
  return {}
 },

 // Molar na gengiva e no osso. Nervo e vasos ficam nos mesmos pontos por onde os fluxos correm.
 dente_por_dentro:porDentro('dente_por_dentro',P=>{
  const esm=P.esmalte.t,den=P.dentina.t,M=0xfbfaf2,D=0xf7d77a
  // Seção de cantos redondos; o alto tem quatro cúspides e um sulco em cruz.
  const coroa=(t,cor,k,perfil)=>{const n=48,quadra=a=>pow(cos(a)**4+sin(a)**4,-.25)
   casca(t,perfil.map(([r,y,c=0])=>Array.from({length:n},(_,i)=>{const a=i*TAU/n,q=quadra(a)*r*k;return [cos(a)*q,y+c*(sin(2*a)**2-.45),sin(a)*q*.93]})),cor)}
  coroa(esm,(i,j)=>j<2?tom(M,.95):M,1,[[.001,.64],[.185,.66],[.215,.73],[.25,.85],[.265,.96],[.245,1.04,.03],[.205,1.085,.07],[.13,1.09,.05],[.06,1.065,.012],[.001,1.05]])
  for(const [a,b] of [[[-.15,1.082,0],[.15,1.082,0]],[[0,1.082,-.14],[0,1.082,.14]]])fio(esm,0xd8d2c0,[a,[0,1.055,0],b],.007)
  coroa(den,D,1,[[.001,.56],[.15,.58],[.17,.68],[.2,.82],[.2,.93],[.15,.99,.03],[.07,.99],[.001,.985]])
  for(const s of [-1,1])tubo(den,D,[[s*.08,.66,0],[s*.115,.42,0],[s*.14,.24,0],[s*.155,.1,0]],u=>.095-.06*u*u,{n:14})
  // Polpa com os chifres para dentro das cúspides e os canais das raízes.
  massa(P.polpa.t,0xe57373,(x,y,z)=>{const chifre=y>0?1+.45*y*y*abs(x):1;return [.12*x*(1-.15*(y<0)),.75+.13*y*chifre,.1*z]},{n:24,m:16})
  for(const s of [-1,1]){tubo(P.polpa.t,0xe57373,[[s*.06,.67,0],[s*.1,.45,0],[s*.14,.14,0]],u=>.036-.022*u,{n:10})
   fio(P.nervo.t,brilho(0xffd54f,.35),[[s*.03,.82,.02],[s*.09,.5,.02],[s*.15,.12,.02],[s*.2,.02,.02]],.01,.009,6)
   fio(P.nervo.t,brilho(0xffd54f,.35),[[s*.09,.5,.02],[s*.12,.62,.05],[s*.08,.8,.04]],.005,.003,4)
   fio(P.vasos.t,0xe53935,[[s*.02,.84,-.02],[s*.08,.5,-.02],[s*.14,.12,-.02],[s*.2,.02,-.02]],.009,.01,6)
   fio(P.vasos.t,0x3949ab,[[s*.05,.8,0],[s*.1,.5,0],[s*.16,.12,0],[s*.22,.02,0]],.008,.009,6)}
  // Gengiva que sobe em colar em volta do colo, sobre o bloco de osso com a textura esponjosa na frente.
  const n=48,anel=(f,y,onda=0)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n,e=pow(cos(a)**6+sin(a)**6,-1/6);return [cos(a)*e*.45*f,y+onda*abs(cos(a)),sin(a)*e*.275*f]})
  const colar=(r,y)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n,q=pow(cos(a)**4+sin(a)**4,-.25)*r;return [cos(a)*q,y+.035*abs(cos(2*a)),sin(a)*q*.93]})
  casca(P.gengiva.t,[anel(.001,.5),anel(.98,.5),anel(1,.55),anel(.985,.62),anel(.93,.645),colar(.265,.66),colar(.228,.72),colar(.2,.7),colar(.19,.66)],(i,j)=>j===6?0xf9a8c0:(i+j*3)%7?0xf4869f:0xf597ac)
  P.osso.t.caixa(0xeee3c8,0,.26,0,.9,.52,.55,.03)
  const s=seed(9);for(let i=0;i<70;i++){const x=-.41+s()*.82,y=.04+s()*.43;if(abs(abs(x)-(.08+(.66-y)*.14))<.1)continue;elipse(P.osso.t,0xc9b48c,[x,y,.275],[.012+.012*s(),.009+.008*s(),.004],{n:8,m:4})}
  let brilhantes
  return tc=>{brilhantes??=copias(P.nervo.g);for(const mt of brilhantes)mt.emissiveIntensity=.3+.9*(.5+.5*sin(tc*3))}
 }),

 // Olho de 0,8 m: a esclera abre na frente, onde fica a íris atrás da córnea transparente.
 olho_por_dentro:porDentro('olho_por_dentro',(P,m)=>{
  const Y=.62,R=.4,{t}=m,AB=.45 // meio ângulo da abertura da frente
  t.disco(0x78909c,0,0,0,.22,.04,28,.2);t.disco(0x90a4ae,0,.04,0,.022,Y-.4,10);t.em(0,Y-.34,0,()=>t.anel(0x90a4ae,.2,.02,{n:28,m:8}))
  // Anéis em volta do eixo z: ang é medido a partir da frente.
  const calota=(t,cor,r,a0,a1,{n=40,m=20,dentro=false,cz=0}={})=>casca(t,Array.from({length:m+1},(_,j)=>{const f=a1+(a0-a1)*j/m,s=max(.0004,sin(f));return Array.from({length:n},(_,i)=>{const a=i*TAU/n;return [cos(a)*s*r,Y-sin(a)*s*r,cz+cos(f)*r]})}),cor,dentro)
  calota(P.esclera.t,(i,j)=>j>17?0xe3eef0:0xfafafa,R,AB,pi-.001)
  P.esclera.t.em(0,Y,R*cos(AB),()=>P.esclera.t.anel(0xd5e6ea,R*sin(AB),.012,{n:44,m:6}),pi/2)
  const e=P.esclera.t,no=(th,f,r=R*1.008)=>[sin(f)*cos(th)*r,Y+sin(f)*sin(th)*r,cos(f)*r]
  for(const [th,f0,d] of [[.35,.55,.18],[2.7,.6,-.15],[3.7,.56,.2],[5.6,.62,-.2],[1.9,.95,.15]]){fio(e,0xe57373,[no(th,f0),no(th+d,f0+.25),no(th+d*.4,f0+.55),no(th+d*1.3,f0+.9)],.006,.002,4);fio(e,0xe57373,[no(th+d,f0+.25),no(th+d*2,f0+.45)],.003,.001,3)}
  for(const th of [pi/2,-pi/2,0,pi])tubo(e,(u,a)=>u<.18?0xf3e6e0:sin(a*4)>.4?0xd9686a:0xc95558,[no(th,.62,R*1.015),no(th,1.15,R*1.05),no(th,1.75,R*1.05),no(th,2.45,R*1.0)],u=>.022+.022*sin(pi*u),{n:8,seg:20})
  // Córnea: a bolha mais curva que continua a esclera.
  const rc=.24,cz=R*cos(AB)-sqrt(rc*rc-(R*sin(AB))**2)
  calota(P.cornea.t,tinta(0xd6f1fc,.08,0,.28),rc,.001,Math.asin(R*sin(AB)/rc),{m:10,cz})
  elipse(P.cornea.t,tinta(0xffffff,.1,0,.75),[-.07,Y+.085,cz+.22],[.022,.015,.006])
  // Íris raiada e a pupila, que abre e fecha.
  const disco=(t,cor,r0,r1,z,n=48)=>{for(let i=0;i<n;i++){const a=i*TAU/n,b=a+TAU/n,P0=(r,q)=>[cos(q)*r,Y+sin(q)*r,z],c=typeof cor==='function'?cor(i):cor;t.tri(c,P0(r0,a),P0(r1,a),P0(r1,b));if(r0)t.tri(c,P0(r0,a),P0(r1,b),P0(r0,b))}}
  disco(P.iris.t,i=>[0x6d4c41,0x8d6248,0x5d3b2e,0x7b5540][(i*3)%4],.07,.166,.357);disco(P.iris.t,0xb98a5a,.07,.095,.358);disco(P.iris.t,0x3e2723,.155,.172,.359)
  const pup=m.parte(0,Y,.362,P.iris.g)
  for(let i=0;i<40;i++){const a=i*TAU/40,b=a+TAU/40;pup.t.tri(0x080808,[0,0,0],[cos(a)*.075,sin(a)*.075,0],[cos(b)*.075,sin(b)*.075,0])}
  calota(P.vitreo.t,tinta(0xe1f5fe,.1,0,.18),.37,.001,pi-.001,{n:28,m:16})
  elipse(P.cristalino.t,tinta(0xfff59d,.1,0,.65),[0,Y,.3],[.13,.13,.055],{n:28,m:18})
  for(const s of [-1,1])for(const x of [-.07,0,.07])fio(P.cristalino.t,0xd9c58a,[[x,Y+s*.108,.305],[x*1.9,Y+s*.19,.3]],.003)
  // Retina no fundo, virada para dentro, com a mácula e os vasos; o nervo sai atrás.
  const rt=P.retina.t;calota(rt,0xef6a5f,.385,pi*.56,pi-.001,{dentro:true,m:14})
  calota(rt,0xd9534f,.386,pi*.56,pi-.001,{m:10})
  elipse(rt,0xffb74d,[0,Y,-.375],[.04,.04,.006])
  for(const th of [.6,1.8,2.9,4.1,5.3])fio(rt,0xa8323a,[no(th,3.0,.378),no(th+.25,2.6,.378),no(th,2.25,.378)],.007,.002,4)
  tubo(P.nervo.t,(u,a)=>sin(a*5)>.3?0xf2bd74:0xffd18f,[[0,Y,-.37],[.04,Y-.04,-.55],[.1,Y-.1,-.7]],u=>.064-.008*u,{n:16,boca:0xc98d4a})
  return tc=>pup.g.scale.setScalar(.8+.4*(.5+.5*sin(tc/4*TAU)))
 }),
}

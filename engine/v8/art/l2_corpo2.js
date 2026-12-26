// V8: corpo humano por dentro, músculo e osso. Mesmas medidas, pivôs, ciclos e pontos de fluxo dos modelos antigos.
// Lado ESQUERDO do corpo em +X. Ajudantes copiados de corpo.js (lá não são exportados).
import {Vector3,CatmullRomCurve3,Box3} from 'three'
import {pi,seed} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {SCENERY} from '../../../assets/scenery/kit.js'

const {sin,cos,abs,min,max,sqrt,pow,exp}=Math,TAU=2*pi
const cl=x=>max(0,min(1,x))
const igual=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2])<1e-7
// Casca entre anéis (ângulo de x para z, anéis empilhados em +y = face para fora). dentro: cavidade.
function casca(t,A,cor,dentro=false){
 const n=A[0].length,tri=(c,a,b,d)=>{if(!igual(a,b)&&!igual(b,d)&&!igual(a,d))dentro?t.tri(c,a,d,b):t.tri(c,a,b,d)}
 for(let j=0;j<A.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,c=typeof cor==='function'?cor(i,j):cor;tri(c,A[j][i],A[j+1][i],A[j][k]);tri(c,A[j][k],A[j+1][i],A[j+1][k])}
}
// Volume orgânico: f deforma a esfera unitária (sem espelhar); cor olha o ponto unitário do meio da face.
function massa(t,cor,f,{n=24,m=16,dentro=false}={}){
 const U=(i,j)=>{const a=i*TAU/n,e=-pi/2+pi*j/m,c=j===0||j===m?0:cos(e);return [c*cos(a),sin(e),c*sin(a)]}
 casca(t,Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>f(...U(i,j)))),typeof cor==='function'?(i,j)=>cor(...U(i+.5,j+.5)):cor,dentro)
}
const elipse=(t,c,[x,y,z],[a,b,d],o={})=>massa(t,c,(u,v,w)=>[x+a*u,y+b*v,z+d*w],{n:14,m:10,...o})
const grao=(t,c,p,r,ry=r,rz=r)=>elipse(t,c,p,[r,ry,rz],{n:8,m:6})
// Tubo de raio variável numa curva suave; r e cor podem depender de (u, ângulo).
function tubo(t,cor,pts,r,{n=10,seg=20,boca,dentro=false}={}){
 const c=new CatmullRomCurve3(pts.map(q=>new Vector3(...q))),P=[],aneis=[],R=typeof r==='function'?r:()=>r
 const x=new Vector3(),y=new Vector3()
 for(let i=0;i<=seg;i++){const u=i/seg,q=c.getPointAt(u),d=c.getTangentAt(u).normalize();P.push(q)
  if(!i)x.set(abs(d.y)<.9?0:1,abs(d.y)<.9?1:0,0).cross(d);x.addScaledVector(d,-x.dot(d)).normalize();y.crossVectors(d,x)
  aneis.push(Array.from({length:n},(_,k)=>{const a=k*TAU/n,rr=R(u,a);return q.clone().addScaledVector(x,cos(a)*rr).addScaledVector(y,sin(a)*rr).toArray()}))}
 const C=typeof cor==='function'?cor:()=>cor,tri=(k,a,b,d)=>dentro?t.tri(k,a,d,b):t.tri(k,a,b,d)
 for(let i=1;i<=seg;i++)for(let k=0;k<n;k++){const j=(k+1)%n,q=C((i-.5)/seg,(k+.5)*TAU/n);tri(q,aneis[i-1][k],aneis[i-1][j],aneis[i][k]);tri(q,aneis[i-1][j],aneis[i][j],aneis[i][k])}
 for(const [i,fim] of [[seg,true],[0,false]]){const m=P[i].toArray(),o=aneis[i];for(let k=0;k<n;k++){const j=(k+1)%n,q=boca??C(i/seg,(k+.5)*TAU/n);fim?tri(q,m,o[k],o[j]):tri(q,m,o[j],o[k])}}
}
const fio=(t,c,pts,r0,r1=r0,n=5)=>tubo(t,c,pts,u=>r0+(r1-r0)*u,{n,seg:max(8,pts.length*5)})
const helice=(r,y0,y1,voltas,x,z,n)=>Array.from({length:n+1},(_,i)=>{const u=i/n,a=u*voltas*TAU;return [x+cos(a)*r,y0+(y1-y0)*u,z+sin(a)*r]})
// Materiais próprios de um grupo (os fundidos são compartilhados entre objetos).
const copias=g=>{const L=[];g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();L.push(o.material)}});return L}
const corCorte=(g,c)=>g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.userData.corCorte=c}})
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
   if(perto(c)<.12*tam){let d=perto(c);obj.traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})}
   usados.push(c);partes[pt.nome]={...pt,obj,centro:obj.worldToLocal(c.clone())}}
 }}
}
// Cuia: elipsoide de parede dupla aberto para +Z (corte em z=zc*rz).
function cuia(t,fora,dentro,[x,y,z],[a,b,d],zc){
 const n=40,e1=Math.asin(zc),A=f=>Array.from({length:17},(_,j)=>{const e=-pi/2+(e1+pi/2)*j/16,c=max(.001,cos(e));return Array.from({length:n},(_,i)=>{const q=i*TAU/n;return [a*f*c*cos(q),d*f*sin(e),b*f*c*sin(q)]})})
 const o=A(1),i=A(.94)
 t.em(x,y,z,()=>{casca(t,o,fora);casca(t,i,dentro,true);casca(t,[o[16],i[16]],tom(dentro,1.1))},pi/2)
}
const suporte=(t,y,x=0)=>{t.disco(0x78909c,x,0,0,.22,.04,28,.2);t.disco(0x90a4ae,x,.04,0,.022,y-.04,10)}
// Alça de intestino, rins etc.: a mesma linha de pontos dos fluxos.
const DELG=(()=>{const p=[];for(let i=0;i<=6;i++){const y=.76-i*.035;p.push([i%2?.1:-.1,y,.06],[i%2?-.1:.1,y-.015,.06])}return p})()

export const L2_CORPO2={
 coracao_por_dentro:porDentro('coracao_por_dentro',(P,m)=>{
  suporte(m.t,.42)
  const MIO=0xc62828,AZ=0x3949ab,VM=0xd32f2f
  const musc=m.parte(0,.74,0,P.musculo.g),giro=([x,y,z])=>[x*cos(.3)-y*sin(.3),x*sin(.3)+y*cos(.3),z]
  const forma=(x,y,z,f=1)=>{const afina=y<0?1-.55*y*y:1;return giro([.32*x*afina*f,.38*y*f,.26*z*afina*f])}
  massa(musc.t,(x,y,z)=>{const s=abs(x-.25*y);return z>0&&s<.12?0xf2c766:tom(MIO,sin(x*9+y*14)>.6?1.1:1)},(x,y,z)=>forma(x,y,z),{n:32,m:24})
  const sobre=(L,f=1.035)=>L.map(([y,a])=>{const r=sqrt(1-y*y);return forma(cos(a)*r,y,sin(a)*r,f)})
  const desce=[[.65,1.75],[.35,1.6],[.05,1.48],[-.3,1.4],[-.65,1.3],[-.88,1.2]]
  fio(musc.t,0xf2c766,sobre(desce,1.02),.035,.012,7);fio(musc.t,0xff6659,sobre(desce,1.11),.016,.006);fio(musc.t,AZ,sobre(desce.map(([y,a])=>[y,a-.22]),1.07),.015,.006)
  for(const [y,a,s] of [[.4,1.6,1],[0,1.45,-1],[-.35,1.4,1],[.2,1.5,-1]])fio(musc.t,0xe53935,sobre([[y,a],[y-.12,a+s*.4],[y-.26,a+s*.7]],1.06),.01,.004)
  // Quatro câmaras, cada uma com o seu volume e detalhes.
  const cam=(parte,cor,pos,[a,b,d],atrio)=>{const h=m.parte(...pos,parte.g)
   massa(h.t,(x,y,z)=>tom(cor,sin(atrio?y*16:x*13+z*5)>.55?.85:1),(x,y,z)=>{const k=atrio?1+.05*sin(5*Math.atan2(y,x))*abs(z):y<0?1-.4*y*y:1;return [a*x*k,b*y,d*z*k]},{n:20,m:16})
   if(atrio)massa(h.t,tom(cor,.8),(x,y,z)=>{const q=1+.16*sin(8*Math.atan2(y,x))*(1-abs(z));return [(pos[0]<0?-.6:.6)*a+.05*x*q,.55*b+.035*y*q,.6*d+.03*z]},{n:20,m:8})
   else for(let i=-1;i<=1;i++)fio(h.t,tom(cor,1.25),[[i*a*.45,b*.55,d*.9],[i*a*.55,0,d*.98],[i*a*.25,-b*.6,d*.75]],.007,.004)
   return h.g}
  const ad=cam(P.atrio_d,0x5c6bc0,[-.15,.9,.02],[.1,.09,.09],true),vd=cam(P.ventriculo_d,AZ,[-.1,.64,.04],[.11,.16,.1])
  const ae=cam(P.atrio_e,0xef5350,[.15,.92,-.04],[.1,.08,.09],true),ve=cam(P.ventriculo_e,VM,[.1,.6,-.02],[.12,.18,.11])
  massa(P.septo.t,0x8e2424,(x,y,z)=>{const [u,v,w]=[.024*x*(1-.5*y),.26*y,.1*z];return [u*cos(.25)-v*sin(.25),.72+u*sin(.25)+v*cos(.25),w]},{n:16,m:14})
  const valv=[[-.13,.78,.03],[.12,.78,-.03],[-.05,.82,.08],[.05,.84,0]].map(([x,y,z])=>{const h=m.parte(x,y,z,P.valvulas.g),t=h.t
   t.em(0,0,.03,()=>{t.anel(0xffe0b2,.04,.006,{n:18,m:5})
    for(let i=0;i<3;i++){const a=i*TAU/3,b=(i+.94)*TAU/3,A=[cos(a)*.04,0,sin(a)*.04],B=[cos(b)*.04,0,sin(b)*.04],C=[0,-.014,0];t.tri(0xfff59d,A,C,B);t.tri(0xfff59d,A,B,C);fio(t,0xfff3e0,[C,[cos(a)*.015,-.07,sin(a)*.015]],.0025)}})
   return h.g})
  const v=P.vasos.t,boca=0x7f1d1d,azb=0x1a237e
  tubo(v,AZ,[[-.2,1.22,0],[-.19,1,0],[-.16,.93,.02]],.04,{boca:azb})
  tubo(v,AZ,[[-.18,.4,0],[-.17,.55,0],[-.15,.84,.02]],.035,{boca:azb})
  tubo(v,0x5c6bc0,[[-.05,.82,.1],[-.02,1.05,.1],[.15,1.12,.05],[.3,1.05,0]],.035,{boca:azb,n:14})
  tubo(v,0x5c6bc0,[[.02,1.08,.09],[-.04,1.13,-.02],[-.26,1.08,-.06]],.022,{boca:azb})
  for(const d of [.035,-.035])tubo(v,0xe57373,[[.34,.96+d,-.06],[.16,.92+d*.4,-.05]],.024,{boca})
  tubo(v,VM,[[.05,.84,0],[.05,1.1,0],[0,1.2,-.05],[-.12,1.16,-.1],[-.15,.95,-.15]],.045,{boca,n:14,seg:30})
  for(const [a,b] of [[[.04,1.14,-.01],[.08,1.28,0]],[[0,1.2,-.05],[-.01,1.3,-.04]],[[-.07,1.19,-.08],[-.1,1.28,-.09]]])tubo(v,VM,[a,b],.018,{boca})
  return tc=>{const c=tc%1,pulso=(a,b)=>{const p=(c-a)/(b-a);return p>0&&p<1?sin(p*pi):0},ka=1-.16*pulso(0,.3),kv=1-.2*pulso(.15,.6)
   ad.scale.setScalar(ka);ae.scale.setScalar(ka);vd.scale.setScalar(kv);ve.scale.setScalar(kv);musc.g.scale.set(.96+.04*kv,.96+.04*kv,1)
   valv.forEach((h,i)=>{h.rotation.x=(i<2?pulso(0,.35):pulso(.2,.6))*1.1})}
 }),

 pulmao_por_dentro:porDentro('pulmao_por_dentro',(P,m)=>{
  suporte(m.t,.3)
  const lobos=[-1,1].map(s=>{const l=m.parte(s*.22,.72,0,P.pleura.g),t=l.t
   const obliqua=(lat,z)=>-.3+.3*lat-.42*z
   const forma=(x,y,z,f=1)=>{const lat=x*s;let X=.19*x*(y>0?1-.5*y*y:1),Y=.33*y,Z=.155*z*(y>0?1-.4*y*y:1)
    if(lat<0)X*=.55
    if(s>0&&lat<0&&y<.2&&y>-.75&&z>0){const q=sin(cl((y+.75)/.95)*pi);X*=1-.7*q*z}
    if(Y<-.22)Y=-.22+(Y+.22)*.3
    Y+=.05*max(0,-y-.5)*max(0,1-lat*1.4)
    return [X*f,Y*f,Z*f]}
   massa(t,(x,y,z)=>{const o=y-obliqua(x*s,z),h=y-.14,k=sin(x*23+y*11)*sin(y*19-z*17)>.35?1.07:1
     return tom(abs(o)<.04||s<0&&abs(h)<.035&&z>-.1?0xb04a72:o<0?0xe0708f:s<0&&h<0&&z>-.1?0xf7a6bd:0xf48fb1,k)},(x,y,z)=>forma(x,y,z),{n:36,m:30})
   const linha=(f,a0,a1)=>Array.from({length:13},(_,i)=>{const a=a0+(a1-a0)*i/12;let y=0;for(let k=0;k<8;k++){const r=sqrt(max(0,1-y*y));y=max(-.95,min(.95,f(cos(a)*r*s,sin(a)*r)))}const r=sqrt(1-y*y);return forma(cos(a)*r,y,sin(a)*r,1.015)})
   fio(t,0x9c2f5c,linha(obliqua,-1.4,pi-.15),.006)
   if(s<0)fio(t,0x9c2f5c,linha(()=>.14,-.05,pi-.35),.005)
   return l.g})
  const tr=P.traqueia.t,AN=0xcfd8dc
  tubo(tr,0xeceff1,[[0,1.3,0],[0,1.1,0],[0,.96,0]],.033,{n:14})
  for(let y=1;y<1.26;y+=.042)tr.em(0,y,0,()=>tr.anel(AN,.035,.009,{n:20,m:6,arco:TAU*.8,de:pi*.7}))
  massa(tr,0xf2b8ca,(x,y,z)=>[.055*x*(1+.2*y),1.3+.045*y,.045*z+(z>0?.015*(1-abs(x))*z:0)],{n:16,m:10})
  const br=P.bronquios.t,pontas=[]
  for(const s of [-1,1]){
   tubo(br,0xeceff1,[[0,.96,0],[s*.12,.88,0],[s*.2,.82,0]],.025)
   for(const u of [.35,.7])br.em(s*.2*u,.96-.14*u,0,()=>br.anel(AN,.028,.006,{n:12,m:5}),0,0,s*.95)
   for(const [dx,dy] of [[-.06,.1],[.07,-.02],[0,-.18]]){const ponta=[s*.2+s*dx,.76+dy,.02],meio=[s*.2+s*dx*.6,.8+dy*.6,.01]
    tubo(br,0xeceff1,[[s*.2,.82,0],meio,ponta],u=>.014-.005*u)
    for(const d of [-1,1])fio(br,0xdde4e8,[meio,[meio[0]+d*.02+s*dx*.2,meio[1]+dy*.2+d*.025,.03]],.006,.003)
    pontas.push(ponta)}}
  const cachos=pontas.map((pt,i)=>{const h=m.parte(...pt,P.alveolos.g)
   for(let k=0;k<9;k++){const a=k*2.4,y=1-2*(k+.5)/9,r=sqrt(1-y*y);grao(h.t,k%3?0xf8bbd0:0xf4a6c0,[cos(a)*r*.036,y*.036,sin(a)*r*.036],.024)}
   return h.g})
  for(const pt of pontas)for(let k=0;k<(pt===pontas[1]?6:3);k++){const [x,y,z]=pt;fio(P.capilares.t,k%2?0xe53935:0x3949ab,[[x-.06,y-.05+k*.02,z+.02],[x-.02,y-.03+k*.02,z+.062],[x+.02,y-.045+k*.02,z+.062],[x+.06,y-.05+k*.02,z+.02]],.0038,.0038,4)}
  const dia=m.parte(0,.36,0,P.diafragma.g),d=dia.t,n=36
  const aneis=(dy,f)=>Array.from({length:8},(_,j)=>{const th=.9*(1-j/7);return Array.from({length:n},(_,i)=>{const a=i*TAU/n,r=.42*f*max(.001,sin(th));return [r*cos(a),-.3+.315*cos(th)+dy,r*.6*sin(a)]})})
  casca(d,aneis(0,1),(i,j)=>j>4?0xf0d9c0:i%3?0xbf360c:0xd04a1c);casca(d,aneis(-.022,.99),0x8d2a0a,true)
  d.talo(0xa0330c,[...aneis(0,1)[0],aneis(0,1)[0][0]].map(([x,y,z])=>[x,y-.01,z]),.016,.016,6)
  return tc=>{const k=.5-.5*cos(tc/4*TAU)
   for(const l of lobos)l.scale.set(1+.07*k,1+.05*k,1+.07*k)
   for(const h of cachos)h.scale.setScalar(1+.22*k)
   dia.g.position.y=.36-.06*k}
 }),

 neuronio_por_dentro:porDentro('neuronio_por_dentro',(P,m)=>{
  const Y=.55,ROXO=0xce93d8
  for(const x of [-.55,.3]){m.t.caixa(0x78909c,x,.015,0,.2,.03,.2,.01);m.t.disco(0x90a4ae,x,.03,0,.015,Y-.1,8)}
  const dir=Array.from({length:6},(_,i)=>pi*.55+i/5*pi*.9)
  massa(P.membrana.t,(x,y,z)=>tom(0xba68c8,sin(x*11+y*7)*sin(z*13-y*5)>.3?1.08:1),(x,y,z)=>{const a=Math.atan2(y,x),k=1+dir.reduce((s,d)=>s+.28*exp(-((Math.atan2(sin(a-d),cos(a-d))/.17)**2)),0)*(1-abs(z))+.3*max(0,x)**6
    return [-.55+.135*x*k,Y+.115*y*k,.125*z]},{n:40,m:24})
  elipse(P.nucleo.t,0x4a148c,[-.56,Y,.09],[.06,.055,.055],{n:20,m:14});grao(P.nucleo.t,0xe1bee7,[-.55,Y+.01,.145],.018)
  const s=seed(4),d=P.dendritos.t
  for(const a of dir){
   const p1=[-.55+cos(a)*.14,Y+sin(a)*.13,(s()-.5)*.08],p2=[-.55+cos(a)*.3,Y+sin(a)*.26,(s()-.5)*.15]
   tubo(d,ROXO,[p1,[(p1[0]+p2[0])/2+.02*sin(a*5),(p1[1]+p2[1])/2+.02*cos(a*7),(p1[2]+p2[2])/2],p2],u=>.024-.012*u)
   for(const g of [-.4,.4]){const p3=[p2[0]+cos(a+g)*.1,p2[1]+sin(a+g)*.1,p2[2]];fio(d,ROXO,[p2,p3],.01,.004)
    for(const u of [.4,.75]){const q=p2.map((v,i)=>v+(p3[i]-v)*u);grao(d,0xe1bee7,[q[0],q[1],q[2]+.012],.007)}}}
  tubo(P.axonio.t,ROXO,[[-.44,Y,0],[0,Y,0],[.52,Y,0]],u=>u<.1?.036-.18*u:.018,{seg:30})
  const mi=P.mielina.t
  for(let i=0;i<5;i++){mi.em(-.3+i*.16,Y,0,()=>{mi.torno(0xfff9c4,[[.022,-.072],[.037,-.07],[.046,-.055],[.046,.055],[.037,.07],[.022,.072]],{n:18,cores:(k,j)=>j%2?0xfff176:0xfff9c4})},0,0,-pi/2)
   elipse(mi,0xffe082,[-.3+i*.16,Y+.046,0],[.028,.012,.02])}
  const te=P.terminais.t,term=[]
  for(const dy of [-.07,0,.07]){const y=Y+dy*1.3
   fio(te,ROXO,[[.52,Y,0],[.6,Y+dy,0],[.66,y,0]],.012,.008,8);elipse(te,0xab47bc,[.68,y,-.008],[.032,.032,.024])
   for(let k=0;k<3;k++){const h=m.parte(.68,y+(k-1)*.012,0,P.terminais.g);grao(h.t,0xffeb3b,[0,0,.02],.008);term.push(h.g)}}
  const si=P.sinapse.t
  tubo(si,0x81d4fa,[[.73,Y-.12,0],[.745,Y,0],[.73,Y+.12,0],[.85,Y+.2,0]],u=>.02+.006*sin(u*pi),{n:12})
  for(let i=-3;i<=3;i++)si.em(.722,Y+i*.03,.012,()=>si.anel(0x0288d1,.008,.003,{n:8,m:4}),0,0,pi/2)
  const imp=m.parte(-.42,Y,0,P.impulso.g)
  imp.t.bola(brilho(0xffeb3b,2),0,0,.035,.032,.032,.032,{q:1})
  imp.t.em(0,0,0,()=>imp.t.anel(brilho(0xfff59d,1.5),.056,.007,{n:18,m:5}),0,0,pi/2)
  return tc=>{const c=tc%2/2,no=c*6,k=Math.floor(no)+min(1,no%1*3)
   imp.g.position.x=-.42+k/6*.95;imp.g.scale.setScalar(c>.97?.01:1)
   term.forEach((h,i)=>{const f=(c*3+i*.37)%1;h.position.x=.68+f*.05;h.position.z=.012*sin(i*2.1)})}
 }),

 celula_por_dentro:porDentro('celula_por_dentro',(P,m)=>{
  const Y=.62
  suporte(m.t,Y-.38)
  cuia(P.membrana.t,(i,j)=>(i*7+j*5)%6?0x81c784:0x5fa866,0xa5d6a7,[0,Y,0],[.45,.383,.45],.16)
  cuia(P.citoplasma.t,0xdcefd2,0xdcefd2,[0,Y,0],[.415,.353,.415],.08)
  const nu=P.nucleo.t,s=seed(13)
  elipse(nu,0x7e57c2,[-.05,Y+.03,0],[.13,.12,.12],{n:28,m:20});elipse(nu,0x311b92,[-.02,Y+.05,.115],[.042,.04,.022])
  for(let i=0;i<34;i++){const y=1-2*(i+.5)/34,r=sqrt(1-y*y),a=i*2.4;grao(nu,0xb39ddb,[-.05+cos(a)*r*.13,Y+.03+y*.12,sin(a)*r*.12],.008)}
  const mitos=[[.22,.12,.1],[.2,-.15,-.05],[-.25,-.12,.08]].map(([x,y,z],i)=>{const h=m.parte(x,Y+y,z,P.mitocondrias.g),t=h.t;h.g.rotation.z=i*1.1
   t.em(0,0,0,()=>{elipse(t,0xff7043,[0,0,-.012],[.095,.045,.035],{n:20,m:14});elipse(t,0xbf4a25,[0,0,.012],[.084,.036,.016])
    fio(t,0xffccbc,Array.from({length:11},(_,k)=>[-.068+k*.0136,(k%2?.022:-.022),.03]),.0055,.0055,5)})
   return h.g})
  const re=P.reticulo.t
  for(let i=0;i<5;i++){const R=.155+i*.022;tubo(re,i%2?0x4fc3f7:0x29b6f6,Array.from({length:15},(_,k)=>{const a=pi*.55+k/14*pi*1.15;return [-.05+cos(a)*(R+.012*sin(k*2+i)),Y+.02+sin(a)*(R+.012*sin(k*2+i))*.9,.04-i*.012]}),.009,{n:8,seg:30})}
  const ri=P.ribossomos.t
  for(let i=0;i<34;i++){const a=s()*TAU,r=.17+s()*.08,p=[-.05+cos(a)*r,Y-.06+s()*.16,sin(a)*r];grao(ri,0x283593,p,.01);grao(ri,0x3f51b5,[p[0],p[1]+.01,p[2]],.0065)}
  const go=P.golgi.t
  for(let i=0;i<5;i++){const R=.092-i*.009;tubo(go,i%2?0xffca28:0xffb300,Array.from({length:9},(_,k)=>{const a=k/8*pi;return [.12+cos(a)*R*.83,Y+.19-i*.028+sin(a)*R*.55,-.12-cos(a)*R*.55]}),u=>.009+.008*(abs(u-.5)*2)**5,{n:8,seg:18})}
  const ves=[0,1,2].map(()=>{const h=m.parte(.12,Y+.2,-.12,P.golgi.g);grao(h.t,0xffe082,[0,0,0],.018);return h.g})
  for(const [x,y,z] of [[.05,-.25,.15],[-.2,.2,-.1]]){grao(P.lisossomos.t,0xab47bc,[x,Y+y,z],.032);for(let k=0;k<7;k++){const a=k*2.4;grao(P.lisossomos.t,0x6a1b9a,[x+cos(a)*.02,Y+y+sin(a)*.02,z+.025],.007)}}
  return tc=>{mitos.forEach((h,i)=>{h.rotation.y=.3*sin(tc*.8+i)});ves.forEach((v,i)=>{const k=(tc/4+i/3)%1;v.position.set(.12+k*.22,Y+.2+k*.1,-.12+k*.05)})}
 }),

 osso_por_dentro:porDentro('osso_por_dentro',(P,m)=>{
  const Y=.42
  for(const x of [-.35,.35]){m.t.caixa(0x78909c,x,.015,0,.16,.03,.3,.01);m.t.disco(0x90a4ae,x,.03,0,.02,Y-.15,8)}
  // Perfil ao longo do eixo (local +y vira +x): diáfise fina e epífises largas; dois côndilos numa ponta.
  const deitar=(t,fn)=>t.em(0,Y,0,fn,0,0,-pi/2)
  const raio=y=>{const a=abs(y),b=a>.38?sqrt(max(0,1-((a-.6)/.215)**2))*.19:0,h=a<.6?.132+.045*cl((a-.25)/.3)**2:0;return max(b,h,.001)}
  const pe=P.periosteo.t,n=32
  deitar(pe,()=>casca(pe,Array.from({length:49},(_,j)=>{const y=-.815+1.63*j/48,r=j===0||j===48?.001:raio(y);return Array.from({length:n},(_,i)=>{const a=i*TAU/n,c=y>.45?1-.13*cl((y-.45)/.15)*exp(-((sin(a)/.25)**2)):1;return [cos(a)*r*c,y,sin(a)*r*c]})}),(i,j)=>(i*7+j*3)%11?0xf5f5dc:0xe8dcc0))
  const co=P.compacto.t
  deitar(co,()=>{co.torno(0xe0d6c0,[[.12,-.475],[.12,.475],[.09,.475],[.09,-.475],[.12,-.475]],{n:28,cores:(i,j)=>j%2?0xefe6d2:j===2?0xc9bda0:0xe0d6c0})
   for(const y of [-.477,.477])for(let i=0;i<14;i++){const a=i*TAU/14;grao(co,0x8d6e63,[cos(a)*.105,y,sin(a)*.105],.006,.002,.006)}})
  const ca=P.cartilagem.t
  for(const s of [-1,1])ca.em(s*.62,Y,0,()=>{casca(ca,Array.from({length:8},(_,j)=>{const e=j/7*pi/2;return Array.from({length:28},(_,i)=>{const a=i*TAU/28,r=.19*max(.001,cos(e));return [r*cos(a),.114*sin(e),r*sin(a)]})}),0xb3e5fc)
   casca(ca,Array.from({length:8},(_,j)=>{const e=j/7*pi/2;return Array.from({length:28},(_,i)=>{const a=i*TAU/28,r=.172*max(.001,cos(e));return [r*cos(a),.096*sin(e),r*sin(a)]})}),0x81d4fa,true)
   ca.torno(0x9fd6f5,[[.19,0],[.172,0]],{n:28})},0,0,-s*pi/2)
  const am=P.medula_amarela.t
  deitar(am,()=>am.disco(0xffd54f,0,-.45,0,.075,.9,18))
  const s=seed(21),vermelhas=[],es=P.esponjoso.t
  for(const lado of [-1,1]){
   for(let i=0;i<34;i++){const a=[lado*.6+(s()-.5)*.22,Y+(s()-.5)*.24,(s()-.5)*.24],b=a.map(v=>v+(s()-.5)*.14);fio(es,i%3?0xffe0b2:0xf0c890,[a,b],.008,.008,4);grao(es,0xffe0b2,a,.012)}
   for(let i=0;i<10;i++){const h=m.parte(lado*.6+(s()-.5)*.2,Y+(s()-.5)*.2,(s()-.5)*.2,P.medula_vermelha.g);grao(h.t,0xe53935,[0,0,0],.018);vermelhas.push(h.g)}}
  for(let i=0;i<40;i++){const a=i*2.4;grao(am,0xffe57f,[-.44+i*.022,Y+cos(a)*.072,sin(a)*.072],.014)}
  for(const [c,dy] of [[0xe53935,.035],[0x3949ab,-.035]]){fio(P.vasos.t,c,[[-.7,Y+dy*.6,.07],[-.3,Y+dy,.082],[.3,Y+dy,.082],[.7,Y+dy*.6,.07]],.01,.01,8)
   for(const x of [-.5,-.15,.2,.52])fio(P.vasos.t,c,[[x,Y+dy,.082],[x+.06,Y+dy*2.2,.09],[x+.11,Y+dy*2.8,.075]],.006,.003)}
  return tc=>{vermelhas.forEach((h,i)=>h.scale.setScalar(.8+.3*(.5+.5*sin(tc*3+i))))}
 }),

 pele_por_dentro:porDentro('pele_por_dentro',(P,m)=>{
  const s=seed(17),hi=P.hipoderme.t
  hi.caixa(0xfff59d,0,.15,0,1.2,.3,.8,.01)
  for(let i=0;i<46;i++)elipse(hi,i%3?0xf7d94c:0xeec23a,[-.54+(i%12)*.098+(s()-.5)*.03,.045+(i/12|0)*.066+(s()-.5)*.02,.398],[.05,.038,.022],{n:10,m:7})
  P.derme.t.caixa(tinta(0xf8bbd0,.4,0,.6),0,.49,0,1.2,.38,.8,.01)
  for(let i=0;i<34;i++){const x=-.56+s()*1.08,y=.33+s()*.28;fio(P.derme.t,0xe79ab3,[[x,y,.405],[x+.05,y+(s()-.5)*.05,.408],[x+.1,y+(s()-.5)*.06,.405]],.004,.004,4)}
  const ep=P.epiderme.t
  ep.caixa(0xffccbc,0,.73,0,1.2,.1,.8,.01)
  for(let i=0;i<30;i++){const x=-.58+i*.04;elipse(ep,0xf2a98f,[x,.682,.385],[.018,.028,.018],{n:8,m:6});ep.caixa(i%2?0xffbfaa:0xf7b9a2,x,.781,0,.022,.006,.795,.002)}
  for(const y of [.71,.745])ep.caixa(y>.72?0xf5b49c:0xe79c83,0,y,.401,1.19,.008,.003,.001)
  const pelos=[]
  for(const [x,z] of [[-.35,.405],[.05,-.15],[.35,.405]]){const t=P.pelo.t
   grao(t,0x5d4037,[x-.05,.36,z],.04,.052,.04)
   tubo(t,0xc98a72,[[x-.05,.35,z],[x-.02,.55,z],[x+.01,.785,z]],u=>.032-.013*u,{n:10})
   fio(t,0x3e2723,[[x-.048,.37,z+.022],[x-.018,.55,z+.026],[x+.012,.79,z+.014]],.012,.009)
   const h=m.parte(x+.01,.78,z,P.pelo.g);fio(h.t,0x3e2723,[[0,0,0],[.05,.11,0],[.13,.23,0]],.011,.003,6);pelos.push(h.g)
   fio(t,0xc0606a,[[x-.02,.5,z],[x-.1,.6,z],[x-.14,.675,z]],.013,.01)
   for(const [dx,dy] of [[.045,.55],[.08,.565],[.075,.525],[.05,.515],[.105,.54]]){grao(P.sebacea.t,0xffee58,[x+dx,dy,z+.01],.024)}
   fio(P.sebacea.t,0xfdd835,[[x+.06,.54,z+.01],[x,.6,z+.01]],.008)}
  const su=P.suor.t,Z=.41
  tubo(su,0x4fc3f7,[...helice(.045,.33,.43,3,-.15,Z,36),[-.13,.55,Z],[-.16,.68,Z],[-.15,.79,Z]],.011,{n:8,seg:90})
  su.em(-.15,.787,Z-.02,()=>su.anel(0x4fc3f7,.018,.006,{n:14,m:5}))
  const v=P.vasos.t
  for(const [c,y,z] of [[0xe53935,0,.41],[0x3949ab,-.045,.405]]){tubo(v,c,[[-.59,.38+y,z],[-.2,.42+y,z],[.1,.6+y,z],[.3,.42+y,z],[.59,.38+y,z]],.016,{n:8,seg:40})
   for(const x of [-.45,-.25,.18,.45])fio(v,c,[[x,.41+y,z],[x+.02,.6+y*.3,z],[x+.05,.66+y*.3,z],[x+.06,.55+y*.3,z]],.006)}
  const nv=P.nervo.t,sensor=m.parte(.25,.6,.41,P.nervo.g)
  for(let i=0;i<4;i++)sensor.t.anel(brilho(0xffd54f,.3),.052-i*.012,.0045,{n:20,m:5})
  elipse(sensor.t,brilho(0xffd54f,.3),[0,0,0],[.012,.04,.012])
  fio(nv,0xffd54f,[[.25,.57,.41],[.3,.45,.41],[.45,.33,.41],[.59,.3,.41]],.012,.012,8)
  fio(nv,0xffca28,[[.3,.45,.41],[.22,.36,.41],[.1,.32,.41]],.007,.004)
  let mats
  return tc=>{pelos.forEach((h,i)=>{h.rotation.z=.08*sin(tc*2+i)});mats??=copias(sensor.g);for(const x of mats)x.emissiveIntensity=.3+.9*(.5+.5*sin(tc*4))}
 }),

 digestorio:porDentro('digestorio',(P,m)=>{
  suporte(m.t,.38)
  // Tronco liso: pescoço, ombros, cintura e quadril.
  const PERFIL=[[.36,.001],[.38,.17],[.47,.25],[.6,.245],[.74,.21],[.9,.235],[1.08,.28],[1.19,.29],[1.26,.2],[1.3,.09],[1.36,.085],[1.362,.001]]
  const anel=f=>PERFIL.map(([y,r])=>Array.from({length:17},(_,i)=>{const a=pi+i*pi/16;return [cos(a)*r*f,y,sin(a)*min(.16,r*.95)*f]}))
  for(const [f,cor,inv] of [[1,0xffcc80,false],[.94,0xd99a6c,true]]){const A=anel(f),t=P.corpo.t
   for(let j=0;j<A.length-1;j++)for(let i=0;i<16;i++)for(const [a,b,c] of [[A[j][i],A[j+1][i],A[j][i+1]],[A[j][i+1],A[j+1][i],A[j+1][i+1]]])inv?t.tri(cor,a,c,b):t.tri(cor,a,b,c)}
  for(const i of [0,16])P.corpo.t.talo(0xf2a96b,anel(.97).map(r=>r[i]),.011,.011,6)
  tubo(P.esofago.t,(u,a)=>sin(u*60)>.5?0xd81b60:0xf06292,[[0,1.34,-.02],[0,1.1,-.03],[.06,.98,0]],.023,{n:12,seg:40})
  const est=m.parte(.1,.92,.02,P.estomago.g)
  tubo(est.t,(u,a)=>u>.9?0xc2185b:sin(a*7)>.6?0xd8346a:0xec407a,[[-.045,.07,-.02],[.04,.075,0],[.095,.01,0],[.05,-.065,0],[-.04,-.07,0],[-.085,-.035,0]],u=>.024+.05*sin(pi*min(1,u*1.15))**2*(1-.25*u),{n:16,seg:30})
  const s=seed(9),bol=Array.from({length:5},()=>{const h=m.parte((s()-.5)*.12,(s()-.5)*.06,.075,est.g);grao(h.t,0x8d6e63,[0,0,0],.015);return h.g})
  const fg=P.figado.t
  massa(fg,(x,y,z)=>x>.05&&abs(x-.2)<.06&&z>0?0x4e342e:0x6d4c41,(x,y,z)=>{const fino=1-.6*cl((x+.2)/1.2),Y=.085*y*fino*(y<0?.65:1);return [-.1+.17*x,.98+Y+.03*x,.05+.085*z*fino]},{n:28,m:18})
  elipse(fg,0x689f38,[-.09,.91,.11],[.025,.042,.025]);fio(fg,0x8bc34a,[[-.09,.94,.11],[-.05,.9,.08],[-.04,.85,.05]],.008)
  const pa=P.pancreas.t
  massa(pa,(x,y,z)=>sin(x*21)*sin(y*9+z*11)>.2?0xffd59a:0xf5b867,(x,y,z)=>{const g=1-.35*x,k=1+.1*sin(x*18)*abs(y);return [.03+.12*x,.83+.02*x+.027*y*g*k,.04+.03*z*g]},{n:30,m:14})
  fio(pa,0xfff3e0,[[-.07,.82,.072],[.03,.832,.074],[.13,.852,.06]],.004)
  tubo(P.delgado.t,(u,a)=>sin(u*260)>.3?0xec7aa0:0xf48fb1,DELG,.019,{n:10,seg:220})
  const gr=P.grosso.t
  tubo(gr,(u,a)=>sin(u*85)<-.5?0xbd8c52:0xd7a86e,[[-.1,.5,.05],[-.18,.55,.04],[-.18,.8,.04],[0,.815,.04],[.18,.82,.04],[.18,.55,.04],[.05,.47,.04],[.02,.42,.02]],u=>.029+.008*abs(sin(u*42)),{n:14,seg:110})
  fio(gr,0xc99a60,[[-.12,.5,.05],[-.11,.45,.06],[-.08,.43,.06]],.014,.008,8)
  return tc=>{est.g.scale.set(1+.08*sin(tc*3),1-.06*sin(tc*3),1);bol.forEach((b,i)=>{b.position.x=.05*sin(tc*2+i*1.3);b.position.y=.03*cos(tc*2.4+i)})}
 }),

 // Boneco didático liso e translúcido com os órgãos dentro.
 corpo_humano(m,p){
  const c=m.parte(0,0,0),t=c.t;c.g.scale.setScalar(p.altura/1.8)
  const PELE=tinta(0x90caf9,.3,0,.34)
  elipse(t,PELE,[0,1.63,0],[.12,.145,.13],{n:24,m:18})
  tubo(t,PELE,[[0,1.44,0],[0,1.52,0]],.055,{n:14,seg:4})
  casca(t,[[.82,.001,.001],[.86,.14,.1],[.95,.185,.12],[1.07,.145,.095],[1.22,.185,.12],[1.36,.225,.13],[1.43,.2,.11],[1.47,.07,.06],[1.475,.001,.001]].map(([y,a,b])=>Array.from({length:28},(_,i)=>{const q=i*TAU/28;return [cos(q)*a,y,sin(q)*b]})),PELE)
  for(const s of [-1,1]){
   tubo(t,PELE,[[s*.19,1.39,0],[s*.29,1.2,0],[s*.31,1.08,0],[s*.33,.86,.01],[s*.34,.79,.01]],u=>.07-.033*u+.008*sin(u*TAU)**2,{n:14,seg:30})
   elipse(t,PELE,[s*.215,1.37,0],[.075,.07,.07])
   elipse(t,PELE,[s*.345,.74,.012],[.032,.065,.02]);tubo(t,PELE,[[s*.33,.76,.02],[s*.3,.71,.035]],.012,{n:8,seg:4})
   tubo(t,PELE,[[s*.095,.9,0],[s*.1,.66,0],[s*.1,.5,.005],[s*.1,.3,0],[s*.1,.08,0]],u=>.095-.052*u+.012*sin(u*TAU*.95)**2,{n:14,seg:34})
   elipse(t,PELE,[s*.1,.052,.045],[.048,.026,.1])}
  massa(t,(x,y,z)=>abs(x)<.08?0xc2627a:sin(x*14+2*sin(y*9))*sin(z*13+2*sin(x*8))>.1?0xf48fb1:0xe57a9e,(x,y,z)=>{const v=1-.07*exp(-((x/.12)**2));return [.092*x,1.665+.07*y*v,.102*z]},{n:32,m:22})
  elipse(t,0xc2627a,[0,1.6,-.05],[.05,.03,.04]);tubo(t,0xe6a0a0,[[0,1.61,-.02],[0,1.5,-.02]],.014,{seg:4})
  tubo(t,0xeceff1,[[0,1.52,.02],[0,1.38,.02]],.017,{n:10,seg:6});for(let i=0;i<5;i++)t.em(0,1.4+i*.025,.02,()=>t.anel(0xcfd8dc,.019,.004,{n:14,m:5}))
  for(const s of [-1,1]){tubo(t,0xeceff1,[[0,1.38,.02],[s*.07,1.32,.01]],.01,{seg:4})
   massa(t,(x,y,z)=>y<-.25+.3*x*s?0xe0708f:0xf48fb1,(x,y,z)=>{const lat=x*s;return [s*.095+.07*x*(y>0?1-.5*y*y:1)*(lat<0?.6:1),1.29+max(-.1,.13*y),.062*z*(y>0?1-.35*y*y:1)]},{n:24,m:18})}
  const cor=m.parte(.03,1.27,.07,c.g),h=cor.t
  massa(h,(x,y,z)=>abs(x-.3*y)<.14&&z>0?0xf2c766:0xe53935,(x,y,z)=>{const k=y<0?1-.55*y*y:1;return [.05*x*k+(y<0?-.018*y:0),.058*y,.042*z*k]},{n:24,m:16})
  tubo(h,0xc62828,[[0,.04,0],[.005,.078,0],[.035,.082,-.01],[.045,.045,-.02]],.014,{seg:14});tubo(h,0x3949ab,[[-.025,.035,.01],[-.03,.095,0]],.012,{seg:6})
  massa(t,0x8d5a48,(x,y,z)=>{const f=1-.6*cl((x+.2)/1.2);return [-.05+.1*x,1.12+.048*y*f+.015*x,.035+.055*z*f]})
  tubo(t,0xffab91,[[.02,1.17,.01],[.07,1.16,.03],[.095,1.1,.03],[.05,1.055,.04],[0,1.06,.045]],u=>.014+.028*sin(pi*u),{n:14})
  tubo(t,0xffcc80,[[-.09,.9,.02],[-.11,.95,.03],[-.11,1.04,.03],[0,1.035,.06],[.11,1.04,.03],[.11,.95,.03],[.05,.9,.02],[0,.87,.02]],u=>.022+.004*abs(sin(u*50)),{n:10,seg:60})
  tubo(t,0xf48fb1,Array.from({length:11},(_,i)=>[(i%4<2?-1:1)*.065,1.0-i*.011,.045+(i%2)*.015]),.015,{n:8,seg:90})
  return {update:tt=>cor.g.scale.setScalar(1+.2*pow(max(0,sin(tt*7.5)),8))}
 },

 musculo_braco(m,p){
  const c=m.parte(0,.7*p.tamanho,0);c.g.scale.setScalar(p.tamanho)
  const OSSO=0xefe6cf,TEND=0xfff3e0
  const osso=(t,a,b,r)=>{tubo(t,(u,q)=>tom(OSSO,sin(q*3)>.6?.96:1),[a,a.map((v,i)=>(v+b[i])/2),b],u=>r*(.7+.8*(abs(u-.5)*2)**5),{n:10,seg:16});for(const q of [a,b])grao(t,OSSO,q,r*1.25,r*1.1,r)}
  osso(c.t,[-.5,0,0],[0,0,0],.03);elipse(c.t,OSSO,[-.52,0,0],[.07,.056,.056])
  const ante=m.parte(0,0,0,c.g)
  osso(ante.t,[0,0,.01],[.45,0,.02],.02);osso(ante.t,[0,-.02,-.02],[.45,-.02,-.02],.016)
  for(let k=0;k<6;k++)grao(ante.t,OSSO,[.465+(k%2)*.014,-.006,-.028+k*.01],.012)
  for(let k=0;k<4;k++){const z=-.032+k*.022;osso(ante.t,[.485,0,z*.8],[.545,.008,z],.0075);osso(ante.t,[.56,.01,z*1.05],[.6,.008,z*1.12],.006);osso(ante.t,[.612,.006,z*1.14],[.636,.002,z*1.17],.0045)}
  osso(ante.t,[.47,-.01,.03],[.51,-.02,.058],.008);osso(ante.t,[.524,-.022,.064],[.555,-.025,.074],.006)
  // Fusos de 1 m em x, raio 1: a escala da parte dá o tamanho. Fibras em listras e pontas de tendão.
  const fuso=cor=>{const f=m.parte(0,0,0,c.g);tubo(f.t,(u,a)=>u<.09||u>.91?TEND:tom(cor,sin(a*9+u*3)>.45?1.16:sin(a*9+u*3)<-.6?.82:1),[[-.5,0,0],[0,0,0],[.5,0,0]],(u,a)=>max(.08,pow(sin(u*pi),.8))*(1+.04*sin(a*9)),{n:36,seg:24});return f.g}
  const bic=fuso(0xe53935),tri=fuso(0xc62828);tri.position.set(-.26,-.055,-.01)
  fio(c.t,TEND,[[-.47,.05,.01],[-.53,.055,0]],.012)
  elipse(c.t,tinta(0xf3c9a8,.5,0,.22),[-.25,.01,0],[.36,.115,.11],{n:28,m:18})
  const tendao=m.parte(0,0,0,c.g);fio(tendao.t,TEND,[[-.05,.06,.01],[0,.035,0],[.07,0,0]],.012,.008,8)
  const set=q=>{const x=cl(q),k=x*x*(3-2*x)
   ante.g.rotation.z=k*1.9;bic.position.set(-.25+.04*k,.055+.02*k,.01);bic.scale.set(.44-.1*k,.05+.03*k,.055+.025*k)
   tri.scale.set(.44+.03*k,.05-.012*k,.06-.008*k);tendao.g.rotation.z=k*.9}
  set(p.progress)
  const vida={setProgress:set}
  if(p.automatico)vida.update=t=>set(.5-.5*cos(t*1.6))
  return vida
 },

 // Fêmur deitado: local +y aponta para -x; corte com a cor do osso compacto.
 osso(m,p){
  const c=m.parte(.5*p.tamanho,.14*p.tamanho,0);c.g.scale.setScalar(p.tamanho);c.g.rotation.z=pi/2
  const t=c.t,OSSO=0xefe6cf,CART=0xbfe3ee
  const perfil=Array.from({length:37},(_,i)=>{const u=i/36;return [.055+.07*pow(abs(u-.5)*2,6)+.012*sin(u*pi),u-.5]})
  t.torno(OSSO,[[.001,-.5],...perfil,[.001,.5]],{n:28,cores:(i,j)=>(i*5+j*3)%13?OSSO:0xe4d8bb})
  // Cabeça com colo, trocânter e os dois côndilos.
  tubo(t,OSSO,[[.02,.43,0],[.075,.5,0],[.11,.54,0]],.045,{n:16})
  elipse(t,CART,[.12,.55,0],[.062,.062,.062],{n:20,m:14});elipse(t,OSSO,[-.075,.46,0],[.055,.075,.06])
  for(const s of [-1,1]){elipse(t,OSSO,[0,-.52,s*.095],[.11,.1,.085],{n:20,m:14});elipse(t,CART,[0,-.57,s*.095],[.092,.072,.07],{n:18,m:12})}
  fio(t,0xd8ccae,[[.062,-.3,0],[.072,0,.012],[.062,.3,0]],.008)
  // Interior (aparece no corte): medula amarela no meio, esponjoso vermelho nas pontas.
  t.disco(0xf9d77e,0,-.3,0,.029,.6,14)
  for(const y of [-.42,.42]){elipse(t,0xe57373,[0,y,0],[.075,.045,.075]);const s=seed(5);for(let i=0;i<30;i++)grao(t,0xf4c9a0,[(s()-.5)*.14,y+(s()-.5)*.1,(s()-.5)*.14],.014)}
  return {inicio:()=>corCorte(c.g,0xefe3c2)}
 },
}

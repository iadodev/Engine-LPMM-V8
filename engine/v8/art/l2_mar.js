import {pi} from '../mesh.js'
import {tom} from './garden.js'
import {sn,cs} from './cenario.js'

// Peixes: corpo em anéis (faixas viram faces pintadas), mesmas medidas, altura e ciclo de nado do V7.
// Arraia, libélula, vagalume e mosquito já são V8 (wildlife.js) e não entram aqui.
const num=c=>typeof c==='string'?parseInt(c.slice(1),16):c
const branco=0xf6f1e4,breu=0x161b24
// Perfil [u (z/L), meia altura/H, meia largura/W, centro/H], da cauda ao focinho.
const PERFIL=[[-.36,.13,.14,0],[-.26,.2,.24,0],[-.14,.34,.38,0],[0,.46,.49,0],[.14,.48,.5,0],[.27,.42,.45,-.01],[.38,.31,.34,-.03],[.46,.18,.2,-.05],[.5,.05,.07,-.06]]
const em=(u,P)=>{let j=1;while(j<P.length-1&&P[j][0]<u)j++;const a=P[j-1],b=P[j],q=(u-a[0])/(b[0]-a[0]);return a.map((v,i)=>v+(b[i]-v)*q)}

function peixe({t,parte,r},p,{L,H,W,v,corpo,cortes=[],nada,cauda,borda,iris,forma}){
  const k=p.escala??1,f=p.fase??0,alt=p.altura??1
  const frente=parte(0,alt/k,0,r),tras=parte(0,0,-L*.08,frente.g),rabo=parte(0,0,-L*.26,tras.g)
  const ponto=(u,a,folga=1)=>{const [,h,w,y]=em(u,PERFIL);return [sn(a)*w*W*folga,(y+cs(a)*h*folga)*H,u*L]}
  const casco=(m,de,ate,z0)=>{
    const us=[...new Set([de,...PERFIL.map(q=>q[0]),...cortes,ate])].filter(u=>u>=de&&u<=ate).sort((a,b)=>a-b),n=16
    const P=(u,i)=>{const q=ponto(u,i*2*pi/n);q[2]-=z0;return q}
    for(let j=1;j<us.length;j++)for(let i=0;i<n;i++){
      const a=us[j-1],b=us[j],c=corpo((a+b)/2,cs((i+.5)*2*pi/n),i+j)
      m.t.tri(c,P(a,i),P(b,i),P(a,i+1));m.t.tri(c,P(a,i+1),P(b,i),P(b,i+1))
    }
    // tampas
    for(let i=1;i<n-1;i++){m.t.tri(corpo(de,0,i),P(de,0),P(de,i),P(de,i+1));m.t.tri(corpo(ate,0,i),P(ate,0),P(ate,i+1),P(ate,i))}
  }
  casco(frente,-.11,.5,0);casco(tras,-.36,-.06,-L*.08)
  // Nadadeira no plano do corpo, contorno [z/L, y/H], com raios e borda.
  const aleta=(m,c,pts,z0,raiz)=>{
    const P=pts.map(([z,y])=>[0,y*H,z*L-z0])
    m.t.em(0,0,0,()=>m.t.placa(c,P.map(q=>[-q[2],q[1]]),W*.07),0,pi/2)
    const o=[0,raiz[1]*H,raiz[0]*L-z0]
    for(let i=1;i<P.length-1;i++)m.t.talo(tom(c,.72),[o,P[i]],H*.012,H*.006,3)
    if(borda)m.t.talo(borda,P.slice(1),H*.018,H*.018,4)
  }
  aleta(rabo,cauda,forma,-L*.34,[-.34,0])
  aleta(frente,nada,[[.2,.4],[.13,.68],[.02,.72],[-.1,.6],[-.09,.33]],0,[.04,.3])
  aleta(tras,nada,[[-.09,.34],[-.14,.54],[-.24,.44],[-.3,.12]],-L*.08,[-.16,.14])
  aleta(tras,nada,[[-.3,-.12],[-.23,-.48],[-.12,-.52],[-.07,-.3]],-L*.08,[-.16,-.14])
  aleta(frente,nada,[[.12,-.4],[.04,-.68],[-.03,-.6],[.02,-.4]],0,[.07,-.35])
  const peitorais=[-1,1].map(s=>{
    const [x,y,z]=ponto(.14,s*1.9,.98),n=parte(x,y,z,frente.g)
    n.t.em(0,0,0,()=>n.t.placa(nada,[[0,H*.07],[L*.11,H*.11],[L*.17,-H*.04],[L*.13,-H*.19],[0,-H*.07]],W*.05),0,pi/2-s*.42)
    return {n:n.g,s}
  })
  const T=frente.t
  for(const s of [-1,1]){
    // olho, opérculo e boca
    const [x,y,z]=ponto(.33,s*1.2),e=H*.13
    T.bola(branco,x,y,z,e*.45,e,e,{q:1});T.bola(iris,x+s*e*.34,y,z+e*.08,e*.24,e*.66,e*.66,{q:1});T.bola(breu,x+s*e*.5,y,z+e*.12,e*.16,e*.4,e*.4,{q:1});T.bola(branco,x+s*e*.64,y+e*.16,z+e*.22,e*.07,e*.11,e*.11,{q:0})
    T.talo(tom(nada,.68),[.4,.8,1.2,1.6,2,2.4,2.75].map(a=>ponto(.22-.05*sn((a-.4)*1.34),s*a,1.01)),H*.008,H*.008,4)
    T.talo(0x7a2f2a,[ponto(.5,s*2.6,1.1),ponto(.47,s*2,1.04),ponto(.43,s*1.9,1.03)],H*.018,H*.01,4)
  }
  let base
  // marcas do V7.2 que o contrato cobra: partes já fundidas (vida.js não refunde) e sem malha leve (são poucos triângulos)
  return {animal72:{chave:"mar",ossos:5},lodAnimal:null,update:s=>{
    const a=sn(s*v+f);base=(alt+sn(s*1.3+f)*.05*k)/k
    frente.g.position.y=base;frente.g.rotation.y=a*.08
    tras.g.rotation.y=sn(s*v+f-1.1)*.26;rabo.g.rotation.y=sn(s*v+f-2.1)*.42
    for(const {n,s:lado} of peitorais)n.rotation.y=lado*sn(s*v*.8+f)*.35
  }}
}
const vivo=(m,p,o)=>{const vida=peixe(m,p,o);return {...vida,inicio:()=>vida.update(0)}}
const FURCADA=[[-.34,.12],[-.45,.4],[-.56,.52],[-.5,.14],[-.47,0],[-.5,-.14],[-.56,-.52],[-.45,-.4],[-.34,-.12]]
const REDONDA=[[-.34,.13],[-.44,.34],[-.52,.36],[-.57,.2],[-.585,0],[-.57,-.2],[-.52,-.36],[-.44,-.34],[-.34,-.13]]
const LEQUE=[[-.34,.12],[-.46,.42],[-.54,.46],[-.52,0],[-.54,-.46],[-.46,-.42],[-.34,-.12]]

export const MAR={
 peixe(m,p){const c=num(p.cor||'#ff8f00')
  return vivo(m,p,{L:.42,H:.22,W:.1,v:5,iris:0xf5c542,cauda:c,nada:tom(c,.88),forma:FURCADA,cortes:[-.2,-.11,.05,.13],
   corpo:(u,alto,i)=>(u>-.2&&u<-.11)||(u>.05&&u<.13)?branco:alto<-.6?0xffd9a0:alto>.7?tom(c,.72):i%2&&u<.2?tom(c,1.14):c})},
 peixe_palhaco(m,p){const faixas=[[-.29,-.23],[-.04,.06],[.2,.27]]
  return vivo(m,p,{L:.13,H:.075,W:.045,v:8,iris:0xf28a1a,cauda:0xff6d00,nada:0xff7a12,borda:breu,forma:REDONDA,cortes:faixas.flatMap(([a,b])=>[a-.022,a,b,b+.022]),
   corpo:(u,alto)=>faixas.some(([a,b])=>u>a&&u<b)?branco:faixas.some(([a,b])=>u>a-.022&&u<b+.022)?breu:alto<-.7?0xff8f2a:0xff6d00})},
 peixe_tropical(m,p){const c=num(p.cor||'#1e88e5'),ouro=0xfdd835,azul=tom(c,.3)
  return vivo(m,p,{L:.2,H:.16,W:.04,v:7,iris:ouro,cauda:ouro,nada:tom(c,.78),borda:azul,forma:LEQUE,cortes:[-.24,-.14,.02,.14],
   corpo:(u,alto,i)=>u<-.24?ouro:alto>.6&&u<.3?azul:u>-.24&&u<.14&&alto>(u>.02?.3:u>-.14?-.3:.1)&&!(u>-.14&&u<.02&&alto>.1&&alto<.6)?azul:alto<-.75?tom(c,1.35):i%2?tom(c,1.08):c})},
}

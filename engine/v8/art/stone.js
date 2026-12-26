import {Color,IcosahedronGeometry} from 'three'
import {group,seed} from '../mesh.js'
import {tom,solido} from './dwellings.js'

const mistura=(a,b,k)=>new Color(a).lerp(new Color(b),k).getHex()
// Ruído de valor em três oitavas, determinístico por semente.
function campo(n){
 const h=(x,y,z)=>{let a=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683)^Math.imul(n+7,1274126177);a=Math.imul(a^(a>>>13),1103515245);return ((a^(a>>>16))>>>0)/4294967296}
 const um=(x,y,z)=>{
   const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),l=v=>v*v*(3-2*v),a=l(x-i),b=l(y-j),c=l(z-k),m=(p,q,t)=>p+(q-p)*t
   return m(m(m(h(i,j,k),h(i+1,j,k),a),m(h(i,j+1,k),h(i+1,j+1,k),a),b),m(m(h(i,j,k+1),h(i+1,j,k+1),a),m(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)
 }
 return (x,y,z)=>um(x,y,z)*.57+um(x*2.1,y*2.1,z*2.1)*.29+um(x*4.3,y*4.3,z*4.3)*.14
}
const malha=new Map()
const esfera=d=>{if(!malha.has(d))malha.set(d,Array.from(new IcosahedronGeometry(1,d).attributes.position.array));return malha.get(d)}
// Bloco assentado: a base é aplainada no chão e cada face recebe a cor da sua classe mineral.
function bloco(s,g,nome,{size:[rx,ry,rz],n,detalhe=4,rugas=.32,ponta=0,corte,forma,cor}){
 const f=campo(n),src=esfera(detalhe),faces=new Map()
 const ponto=i=>{
   let x=src[i],y=src[i+1],z=src[i+2]
   const k=1+(f(x*1.3+4,y*1.3+4,z*1.3+4)-.5)*rugas*2
   x*=k;y*=k;z*=k
   if(ponta&&y>0){const q=1-Math.min(.94,y*ponta);x*=q;z*=q}
   if(forma)[x,y,z]=forma(x,y,z)
   if(corte)x=corte>0?Math.max(x,-.32+.09*Math.sin(y*7+z*3)):Math.min(x,.32+.09*Math.sin(y*7+z*3))
   return [x*rx,Math.max(-.7,y)*ry+.7*ry,z*rz]
 }
 for(let i=0;i<src.length;i+=9){
   const p=[ponto(i),ponto(i+3),ponto(i+6)],c=[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k])/3)
   const tinta=cor(c[0]/rx,c[1]/ry,c[2]/rz,f,i/9)
   if(!faces.has(tinta))faces.set(tinta,[])
   faces.get(tinta).push(...p.flat())
 }
 for(const [tinta,pos] of faces)s.surface(g,'rocha:'+nome+':'+n+':'+tinta,tinta,pos)
}
const TIPOS={
 granito(s,g,o){const {c1,c2}=o,rosa=mistura(c1,0xc99a86,.4);bloco(s,g,'granito',{...o,rugas:.26,cor:(x,y,z,f,i)=>{const h=(i*7919)%23;return h<3?tom(c2,.55):h<8?c2:h<11?rosa:c1}})},
 arenito(s,g,o){const {c1,c2}=o;bloco(s,g,'arenito',{...o,rugas:.22,forma:(x,y,z)=>{const k=1+.075*Math.sin(y*17)+.03*Math.sin(y*41);return [x*k,y,z*k]},
   cor:(x,y,z,f)=>[c1,c2,tom(c1,.84),mistura(c1,0xffffff,.22)][Math.abs(Math.floor(y*4.6+f(x*2,y,z*2)*1.6))%4]})},
 basalto(s,g,{size:[rx,ry,rz],n,c1,c2,ponta=0,corte}){
   // Colunas hexagonais de resfriamento, mais altas no centro da forma.
   const r=seed(n*91+5),raio=Math.max(.13,Math.min(rx,rz)*.215),dx=raio*1.74,dz=raio*1.51
   const nx=Math.ceil(rx/dx),nz=Math.ceil(rz/dz)
   for(let j=-nz;j<=nz;j++)for(let i=-nx;i<=nx;i++){
     const x=(i+(j&1?.5:0))*dx,z=j*dz,q=Math.hypot(x/rx,z/rz)
     if(q>1||corte>0&&x<-.3*rx||corte<0&&x>.3*rx)continue
     const h=2*ry*Math.max(.16,Math.pow(1-q*q,.38+ponta*1.5))*(.8+.2*r()),t=r()
     s.cyl(g,t<.25?c2:t<.6?tom(c1,.82):c1,x,h/2,z,raio*.985,h,6,.97)
     s.cyl(g,mistura(c1,0xffffff,.17),x,h+.006,z,raio*.86,.014,6)
   }
 },
 calcario(s,g,o){
   const {c1,c2}=o;bloco(s,g,'calcario',{...o,rugas:.36,cor:(x,y,z,f)=>{const v=f(x*3+9,y*3,z*3);return v<.36?tom(c2,.72):v<.47?c2:v>.68?mistura(c1,0xffffff,.4):c1}})
 },
 marmore(s,g,o){const {c1,c2}=o;bloco(s,g,'marmore',{...o,detalhe:5,rugas:.2,forma:(x,y,z)=>[Math.sign(x)*Math.min(Math.abs(x),.86),Math.min(y,.8),Math.sign(z)*Math.min(Math.abs(z),.84)],
   cor:(x,y,z,f)=>{const v=Math.abs(Math.sin((x*1.4+y*2.3-z)*2.1+f(x*2,y*2,z*2)*5));return v<.13?tom(c2,.7):v<.25?c2:c1}})},
 ardosia(s,g,{size:[rx,ry,rz],n,c1,c2,ponta=0,corte}){
   const r=seed(n*53+11),H=2*ry,m=Math.max(5,Math.round(H/.13))
   for(let i=0;i<m;i++){
     const t=(i+.5)/m,k=Math.pow(1-t*t*(.72+.25*ponta),.5)*(.86+.17*r()),lado=corte?corte*.3*rx:0,placa=group(g,lado+(r()-.5)*.1*rx,H*t,(r()-.5)*.1*rz)
     placa.rotation.set((r()-.5)*.05,r()*3,(r()-.5)*.05)
     const chapa=s.cyl(placa,i%3===1?c2:i%3===2?tom(c1,.8):c1,0,0,0,1,H/m*.94,7,.94+.05*r())
     const w=(corte?.62:1)*k;chapa.scale.x=rx*w;chapa.scale.z=rz*k
     if(i%2)s.box(placa,mistura(c1,0xffffff,.2),rx*w*.5,H/m*.49,0,rx*w*.5,.008,rz*k*.32)
   }
 },
 laterita(s,g,o){
   const {c1,c2,size:[rx,ry,rz],n}=o,r=seed(n*17+3)
   bloco(s,g,'laterita',{...o,rugas:.42,cor:(x,y,z,f)=>{const v=f(x*4,y*4+3,z*4);return v<.38?tom(c1,.55):v>.63?c2:c1}})
   for(let i=0;i<16;i++){const a=i*2.4,q=.55+.4*r();s.orb(g,i%3?c2:tom(c1,.6),Math.cos(a)*rx*q*.9,.06*ry+r()*.18,Math.sin(a)*rz*q*.95,.05+.08*r(),.05+.05*r(),.06+.07*r())}
 }
}
const FORMAS={redonda:[[1.2,.95,1.1]],alta:[[.8,1.6,.8]],chata:[[1.6,.5,1.3]],pontuda:[[1,1.5,1],.62],rachada:[[1.2,.9,1]],pilha:[[.9,.6,.9]]}
export function rocha(s,g,{forma,tipo,cor,c2,medidas},col){
 const n=[...forma+tipo].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>8&1023,faz=TIPOS[tipo]
 const base={c1:cor,c2:c2??tom(cor,.8)},[sx,sy,sz]=medidas??FORMAS[forma][0]
 const pedra=(size,k,x=0,y=0,z=0,extra={})=>{const o=group(g,x,y,z);o.rotation.y=(extra.giro??0);faz(s,o,{...base,size,n:n+k,...extra});solido(col,x,y,z,size[0]*1.7,size[1]*1.7,size[2]*1.7)}
 if(forma==='pilha'){pedra([1.1,.55,1],0);pedra([.75,.42,.7],1,.12,.9,.05,{giro:.7});pedra([.45,.3,.45],2,-.05,1.58,0,{giro:1.9});return}
 if(forma==='rachada'){pedra([sx,sy,sz],0,.3,0,0,{corte:1,giro:-.09});pedra([sx,sy*.9,sz],0,-.3,0,.06,{corte:-1,giro:.1});for(let i=0;i<4;i++)s.orb(g,i%2?base.c2:cor,(i%2?.08:-.07),.06,sz*(.95-.42*i),.11,.09,.1,1);return}
 pedra([sx,sy,sz],0,0,0,0,{ponta:forma==='pontuda'?.62:0})
 const r=seed(n+77);if(forma!=='alta')for(let i=0;i<3;i++){const a=.6+i*2.1,q=.14+.1*r();s.orb(g,i%2?base.c2:cor,Math.cos(a)*sx*1.02,q*.5,Math.sin(a)*sz*1.02,q*1.2,q*.8,q,1)}
}

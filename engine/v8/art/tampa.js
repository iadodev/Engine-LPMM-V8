import {group,pi} from '../mesh.js'
import {printMark} from './signage.js'
import {fundirEstatico} from '../../lotes.js'
// Poço de visita com tampa solta. Medidas de tampão DN 600: vão livre de 0,60 m, tampa de 0,68 m apoiada no aro.
const ferro=0x59616a,claro=0x858e97,escuro=0x14171c,concreto=0xa9a598,VAO=.6,TAMPA=.68,ALTO=.05
// Contorno de cada forma pela largura (a menor distância entre dois lados paralelos).
const FORMAS={
 redonda:w=>Array.from({length:32},(_,i)=>[Math.cos(i*pi/16)*w/2,Math.sin(i*pi/16)*w/2]),
 quadrada:w=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,z])=>[x*w/2,z*w/2]),
 // Triângulo de Reuleaux: três arcos com centro no canto oposto. Largura igual em qualquer direção.
 gorducha:w=>[0,1,2].flatMap(k=>{const c=a=>[Math.cos(a)*w/Math.sqrt(3),Math.sin(a)*w/Math.sqrt(3)],[x,z]=c(k*2*pi/3+pi/2),m=k*2*pi/3+pi*1.5
   return Array.from({length:10},(_,i)=>{const a=m-pi/6+i*pi/30;return [x+Math.cos(a)*w,z+Math.sin(a)*w]})})
}
// Maior largura do contorno na direção do ângulo a: é a conta que decide se a tampa passa pelo vão.
export function largura(forma,a,w=1){
 const p=FORMAS[forma](w).map(([x,z])=>x*Math.cos(a)+z*Math.sin(a))
 return Math.max(...p)-Math.min(...p)
}
function prisma(s,g,chave,cor,pontos,y,h){
 const v=[]
 pontos.forEach(([x,z],i)=>{const [a,b]=pontos[(i+1)%pontos.length]
   v.push(0,h,0,a,h,b,x,h,z, 0,0,0,x,0,z,a,0,b, x,0,z,x,h,z,a,h,b, x,0,z,a,h,b,a,0,b)})
 const o=s.surface(g,chave,cor,v);o.position.y=y;return o
}
const dentro=(pontos,x,z,f)=>pontos.every(([a,b],i)=>{const [c,d]=pontos[(i+1)%pontos.length];return (c-a)*(z/f-b)-(d-b)*(x/f-a)>=0})
function tampa(s,g,forma){
 const p=FORMAS[forma](TAMPA)
 prisma(s,g,'tampa/'+forma,ferro,p,-ALTO/2,ALTO)
 // Borda e anel em relevo, como no tampão fundido, com a inscrição no meio.
 for(const [w,e] of [[TAMPA-.012,.022],[TAMPA*.52,.016]]){const q=FORMAS[forma](w);q.forEach(([x,z],i)=>{const [a,b]=q[(i+1)%q.length],l=Math.hypot(a-x,b-z),o=s.box(g,claro,(x+a)/2*(1-e/w),ALTO/2+.004,(z+b)/2*(1-e/w),l+.004,.014,e);o.rotation.y=-Math.atan2(b-z,a-x)})}
 const nome=group(g,0,ALTO/2+.003,0);nome.rotation.x=-pi/2;printMark(s,nome,'ESGOTO',0xc9d0d4,0,0,0,.27)
 for(const lado of [1,-1]){ // relevo antiderrapante em cima, nervuras embaixo
   if(lado>0)for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++){const x=i*.07,z=k*.07;if((i+k)%2===0&&dentro(p,x,z,.86)&&!(Math.abs(k)<=1&&Math.abs(i)<=2)&&(forma!=='quadrada'||Math.abs(Math.max(Math.abs(x),Math.abs(z))-TAMPA*.26)>.03)&&(forma==='quadrada'||Math.abs(Math.hypot(x,z)-TAMPA*.26)>.035))s.box(g,claro,x,ALTO/2+.004,z,.042,.012,.042)}
   if(lado<0)for(const q of [0,pi/2]){const n=s.box(g,claro,0,-ALTO/2-.012,0,.44,.026,.035);n.rotation.y=q}
 }
 for(const x of [-.245,.245])s.box(g,escuro,x,ALTO/2+.011,0,.06,.004,.026) // furos da chave de içar
}
const liga=(a,b,u)=>a+(b-a)*u
/* passos: [{t, p:[x,y,z], giro, tomba, rola, curva}] em segundos da cena, metros e graus. giro vira a tampa no chão, tomba a põe
 em pé (90), rola gira a tampa em torno do próprio eixo. curva: 'cai' acelera como queda, 'reta' mantém a velocidade. medidas: réguas sobre a tampa
 [{ang, comp, cor, de, gira}]. */
export function tampaBueiro(s,g,{forma='redonda',vao=true,passos=[{t:0}],medidas=[]}={}){
 if(!Object.hasOwn(FORMAS,forma))throw Error('Forma de tampa: '+Object.keys(FORMAS).join(', '))
 if(!passos.length||passos.some((k,i)=>!Number.isFinite(k.t)||i&&k.t<=passos[i-1].t))throw Error('Passos da tampa com tempo crescente')
 if(vao){
   prisma(s,g,'gola/'+forma,concreto,FORMAS[forma](TAMPA+.26),0,.012)
   prisma(s,g,'aro/'+forma,claro,FORMAS[forma](TAMPA+.07),.006,.014)
   prisma(s,g,'parede/'+forma,0x4a4d50,FORMAS[forma](VAO),.012,.012)
   prisma(s,g,'fundo/'+forma,escuro,FORMAS[forma](VAO-.05),.014,.013)
 }
 const base=group(g),eixo=group(base),peca=group(eixo)
 base.name='tampa';base.rotation.order='YXZ'
 tampa(s,peca,forma);fundirEstatico(peca,{liso:true})
 const chaves=passos.map(({t,p=[0,.045,0],giro=0,tomba=0,rola=0,curva})=>({t,p,giro,tomba,rola,curva}))
 s.move(base,(o,t)=>{
   let i=chaves.findIndex(k=>k.t>t);if(i<0)i=chaves.length;const a=chaves[Math.max(0,i-1)],b=chaves[Math.min(i,chaves.length-1)]
   const x=b.t>a.t?Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t))):0,u=b.curva==='cai'?x*x:b.curva==='reta'?x:x*x*(3-2*x),r=pi/180
   o.position.set(...a.p.map((v,k)=>liga(v,b.p[k],u)))
   o.rotation.set(liga(a.tomba,b.tomba,u)*r,liga(a.giro,b.giro,u)*r,0)
   peca.rotation.y=liga(a.rola,b.rola,u)*r
 })
 for(const {ang=0,comp=TAMPA,cor=0xffd23f,de=0,gira=0} of medidas){
   const q=group(peca,0,ALTO/2+.03,0),barra=group(q)
   s.box(barra,cor,0,0,0,comp-.08,.018,.03)
   for(const a of [-1,1]){const c=s.cyl(barra,cor,a*(comp/2-.04),0,0,.045,.09,8,0);c.rotation.z=-a*pi/2}
   s.move(q,(o,t)=>{const u=Math.min(1,Math.max(0,(t-de)/.5));o.visible=u>0;o.scale.set(Math.max(.01,1-(1-u)**3),1,1);o.rotation.y=(ang+gira*Math.max(0,t-de))*pi/180})
 }
 return {forma}
}

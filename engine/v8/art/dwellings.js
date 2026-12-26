import {Color} from 'three'
import {group,pi,seed} from '../mesh.js'
import {section} from '../sets/geometry.js'
import {lamp} from './forms.js'
import {printMark} from './signage.js'

const creme=0xfff4dc,ferro=0x2d3a45,vidro=0x4f7f96,claro=0xa9cfdb,madeira=0x7a4a2f,pedra=0xa9a294,latao=0xdda444
export const tom=(c,k)=>new Color(c).multiplyScalar(k).getHex()
const folha=[0x3f8a48,0x6aa63f,0x2d6f4a]
// Colisores em metros locais: centro da base e tamanho. A física usa a lista no lugar da caixa inteira.
export function solido(lista,x,y,z,w,h,d){lista?.push({p:[x,y+h/2,z],size:[w,h,d]})}
function arbusto(s,g,x,y,z,k=1,flor){
 for(let i=0;i<4;i++)s.orb(g,folha[i%3],x+(i%2?.16:-.14)*k,y+(.2+.09*(i%3))*k,z+(i>1?.11:-.09)*k,.24*k,.25*k,.22*k)
 if(flor)for(let i=0;i<4;i++)s.orb(g,flor,x+Math.sin(i*2.1)*.2*k,y+(.38+.05*(i%2))*k,z+(.17+.04*(i%2))*k,.05*k)
}
export function janela(s,g,x,y,z,w,h,{giro=0,trim=creme,persiana,floreira,grade,cortina=0xf0e6d0,luz}={}){
 const j=group(g,x,y,z);j.rotation.y=giro
 s.box(j,trim,0,0,.025,w+.17,h+.17,.09)
 s.box(j,luz?0xf4cf83:vidro,0,0,.06,w,h,.04)
 if(cortina&&!luz)for(const a of [-1,1])s.box(j,cortina,a*w*.38,0,.084,w*.19,h*.96,.012)
 s.box(j,claro,w*.04,h*.27,.086,w*.42,h*.36,.008)
 s.box(j,trim,0,0,.1,.05,h,.034);s.box(j,trim,0,h*.12,.1,w,.042,.03)
 s.box(j,trim,0,-h/2-.12,.12,w+.32,.075,.24)
 if(persiana)for(const a of [-1,1]){
   s.box(j,persiana,a*(w/2+.31),0,.05,.42,h+.12,.06)
   for(let i=0;i<6;i++)s.box(j,tom(persiana,1.25),a*(w/2+.31),h*(.41-.164*i),.086,.33,h*.07,.02).rotation.x=.35
 }
 if(floreira){
   s.box(j,madeira,0,-h/2-.24,.27,w+.1,.19,.24)
   for(let i=0;i<5;i++){const u=(i-2)*w*.21;s.orb(j,folha[i%3],u,-h/2-.1,.28,.13,.11,.12);s.orb(j,i%2?floreira:creme,u+.04,-h/2-.02,.35,.052)}
 }
 if(grade)for(let i=0;i<7;i++)s.box(j,ferro,(i-3)*w/6.4,0,.145,.022,h+.06,.022)
 return j
}
export function porta(s,g,x,y,z,w,h,{cor=madeira,trim=creme,giro=0,bandeira=true,capacho=true}={}){
 const p=group(g,x,y,z);p.rotation.y=giro
 for(const a of [-1,1])s.box(p,trim,a*(w/2+.055),h/2,.04,.12,h+.12,.12)
 s.box(p,trim,0,h+.05,.04,w+.23,.12,.13)
 s.box(p,cor,0,h/2,.03,w,h,.06)
 const topo=bandeira?h*.79:h
 if(bandeira){s.box(p,vidro,0,h*.89,.066,w*.84,h*.16,.02);s.box(p,trim,0,h*.89,.08,.035,h*.16,.018)}
 for(const a of [-1,1])for(const [v,k] of [[.2,.26],[.55,.3]])s.box(p,tom(cor,1.35),a*w*.23,topo*v+topo*.06,.068,w*.33,topo*k,.022)
 s.cyl(p,latao,w*.38,h*.44,.1,.034,.05,10).rotation.x=pi/2
 if(capacho)s.box(p,0x6d4a36,0,.012,.42,w*.86,.02,.46)
 return p
}
function luminaria(s,g,x,y,z){
 s.box(g,ferro,x,y+.13,z+.06,.05,.05,.14)
 s.cyl(g,ferro,x,y+.13,z+.14,.095,.06,8,.4)
 lamp(s.orb(g,0xffd98e,x,y+.03,z+.14,.068,.085,.068),0xffcd7a,.75)
}
// Água de telhado: fiadas sobrepostas, capas no sentido da queda e beiral aparente.
function agua(s,g,w,c,cor,ripas=.46){
 const n=Math.max(4,Math.round(c/.42)),passo=c/n
 s.box(g,0x8a5a3b,0,-.03,0,w-.1,.06,c)
 for(let i=0;i<n;i++)s.box(g,i%2?cor:tom(cor,.86),0,.05,-c/2+(i+.5)*passo,w-(i%2)*.012,.055,passo*1.12).rotation.x=.07
 const m=Math.floor(w/ripas)
 for(let i=0;i<=m;i++)s.box(g,tom(cor,1.16),(i-m/2)*(w-.16)/m,.1,0,.13,.06,c-.02)
}
function duasAguas(s,g,L,P,y,rh,cor,parede){
 const meia=P/2+.42,c=Math.hypot(meia,rh)+.02,ang=Math.atan2(rh,meia)
 for(const a of [-1,1]){
   const o=group(g,0,y+rh/2,a*meia/2);o.rotation.set(a*ang,a<0?pi:0,0,'YXZ')
   if(a<0)o.rotation.set(ang,pi,0,'YXZ')
   agua(s,o,L+.62,c,cor)
 }
 for(let i=0;i<9;i++)s.cyl(g,tom(cor,1.12),(i-4)*(L+.5)/9,y+rh+.08,0,.13,(L+.62)/9*1.04,8).rotation.z=pi/2
 const oitao=group(g,0,y,0);oitao.rotation.y=pi/2
 section(s,oitao,[[-P/2,0],[P/2,0],[0,rh*P/(P+.84)-.03]],L,parede)
 for(const a of [-1,1]){
   s.cyl(g,creme,a*(L/2+.012),y+rh*.42,0,.3,.05,16).rotation.z=pi/2
   s.cyl(g,ferro,a*(L/2+.03),y+rh*.42,0,.22,.05,12).rotation.z=pi/2
   for(let i=-1;i<=1;i++)s.box(g,creme,a*(L/2+.06),y+rh*.42+i*.12,0,.03,.045,.42)
 }
}
function quatroAguas(s,g,L,P,y,rh,cor){
 const n=11,W=L+.86,D=P+.86
 for(let i=0;i<n;i++){
   const t=i/n,k=(rh/n)
   s.box(g,i%2?cor:tom(cor,.86),0,y+k*(i+.5),0,W-D*.93*t,k*1.02,D*(1-.93*t))
 }
 const r=(W-D*.93)/2
 s.box(g,tom(cor,1.15),0,y+rh+.03,0,2*r+.26,.12,.3)
 for(const a of [-1,1])for(const b of [-1,1])s.bar(g,tom(cor,1.15),[a*W/2,y+.1,b*D/2],[a*r,y+rh+.02,0],.085,6)
}
function calha(s,g,L,P,y,y0){
 for(const a of [-1,1]){
   s.box(g,0xd8d8d0,0,y-.03,a*(P/2+.44),L+.6,.1,.12)
   s.bar(g,0xd8d8d0,[a*(L/2+.06),y-.05,P/2+.1],[a*(L/2+.06),y0+.1,P/2+.1],.045,8)
 }
}
const CORES_JANELA=[0x2f6f73,0x365f86,0xa8482f,0x4e7b46,0x6d4a7a,0x8a5a32]
export function casa(s,g,{estilo,cor,indice=0},col){
 const L=estilo==='varanda'?8:7,P=7,n=estilo==='sobrado'?2:1,H=n*2.8,y0=.2,f=P/2,telha=indice%3===1?0x9a4a35:indice%3===2?0xb8694a:0xc65f39
 const folhaCor=CORES_JANELA[indice%6],portaCor=[0x7a4a2f,0x2f5d57,0x9b3f2f,0x3f4e63][indice%4],flor=[0xe45b4f,0xf2b632,0xd2639a,0xffffff][indice%4]
 const {box}=s
 box(g,pedra,0,y0/2,0,L+.34,y0,P+.34)
 box(g,cor,0,y0+H/2,0,L,H,P);solido(col,0,0,0,L,H+y0,P)
 box(g,tom(cor,.62),0,y0+.2,0,L+.05,.4,P+.05)
 for(const a of [-1,1])for(const b of [-1,1])box(g,creme,a*(L/2-.08),y0+H/2+.2,b*(P/2-.08),.24,H-.42,.24)
 porta(s,g,-L*.22,y0,f,.98,2.14,{cor:portaCor});luminaria(s,g,-L*.22+.8,y0+1.75,f)
 janela(s,g,L*.21,y0+1.5,f,1.35,1.1,{persiana:folhaCor,floreira:indice%2?flor:null})
 // Número da casa e relógio de luz: diferem em cada variação.
 box(g,0x25495c,-L*.22-.86,y0+1.72,f+.03,.36,.24,.04);printMark(s,g,String(17+indice*24),creme,-L*.22-.86,y0+1.72,f+.056,.3,.2)
 box(g,0xc6ccd0,L/2+.05,y0+1.3,f-.7,.1,.42,.32);box(g,0x4a6b78,L/2+.106,y0+1.36,f-.7,.012,.16,.2)
 for(const a of [-1,1])for(let k=0;k<n;k++){
   janela(s,g,a*L/2,y0+k*2.8+1.5,-.9,1.1,1,{giro:a*pi/2,cortina:0xf5ddbb});janela(s,g,a*L*.24,y0+k*2.8+1.5,-f,1.15,1,{giro:pi})
 }
 porta(s,g,0,y0,-f,.9,2.05,{cor:0x8b8f92,giro:pi,bandeira:false,capacho:false})
 box(g,0xe9ebea,-L/2-.14,y0+2.2,1.7,.26,.5,.82);s.cyl(g,ferro,-L/2-.275,y0+2.2,1.7,.19,.02,14).rotation.z=pi/2
 if(n===2){
   box(g,creme,0,y0+2.8,0,L+.12,.16,P+.12)
   porta(s,g,-L*.22,y0+2.9,f,1.25,2.1,{cor:0xdfe5e4,capacho:false})
   janela(s,g,L*.21,y0+4.3,f,1.35,1.1,{persiana:folhaCor})
   box(g,creme,-L*.22,y0+2.82,f+.55,2.6,.14,1.12)
   for(let i=0;i<11;i++)box(g,ferro,-L*.22+(i-5)*.247,y0+3.32,f+1.05,.032,.88,.032)
   for(const a of [-1,1])for(let i=0;i<4;i++)box(g,ferro,-L*.22+a*1.24,y0+3.32,f+.18+i*.27,.03,.88,.03)
   box(g,madeira,-L*.22,y0+3.79,f+1.05,2.58,.07,.09)
   for(const a of [-1,1])s.bar(g,creme,[-L*.22+a*1.05,y0+2.78,f+.95],[-L*.22+a*1.05,y0+2.2,f+.05],.06,6)
 }
 const yt=y0+H
 if(estilo==='laje'){
   box(g,0xc9c4ba,0,yt+.1,0,L+.5,.2,P+.5)
   for(const a of [-1,1]){box(g,cor,0,yt+.45,a*(P/2+.1),L+.36,.5,.14);box(g,cor,a*(L/2+.1),yt+.45,0,.14,.5,P+.1);box(g,creme,0,yt+.72,a*(P/2+.1),L+.44,.06,.22)}
   s.cyl(g,0x2f6fb0,L*.25,yt+.75,-P*.2,.68,1.1,18,1.09);s.cyl(g,0x3d82c4,L*.25,yt+1.35,-P*.2,.8,.12,18,.86)
   for(let i=0;i<3;i++)s.cyl(g,0x285f99,L*.25,yt+.42+i*.33,-P*.2,.7+.02*i,.035,18)
   for(const a of [-1,1])s.cyl(g,madeira,-1.9+a*1.25,yt+1,.9,.035,1.6,7)
   s.bar(g,creme,[-3.15,yt+1.7,.9],[-.65,yt+1.7,.9],.012,4)
   for(let i=0;i<4;i++)box(g,[0xe5684f,0xf4f1e6,0x3f7fa8,0xf0bf45][(i+indice)%4],-2.8+i*.6,yt+1.36,.9,.44,.62,.03)
   s.cyl(g,ferro,-2.6,yt+.9,-2.3,.028,1.5,6);const d=s.orb(g,0xd9dde0,-2.6,yt+1.55,-2.18,.46,.46,.11,1);d.rotation.x=-.6
 }else if(estilo==='varanda'){quatroAguas(s,g,L,P,yt,1.6,telha);calha(s,g,L,P,yt,y0)}
 else if(estilo==='garagem'){
   const c=Math.hypot(P+.7,.96),o=group(g,0,yt+.5,0);o.rotation.x=Math.atan2(.96,P+.7);agua(s,o,L+.6,c,telha)
   const lado=group(g,0,yt,0);lado.rotation.y=pi/2;section(s,lado,[[-P/2,0],[P/2,0],[P/2,.92]],L-.02,cor)
 }else{duasAguas(s,g,L,P,yt,1.6,telha,cor);calha(s,g,L,P,yt,y0)}
 if(estilo==='terrea'||estilo==='sobrado'||estilo==='muro'){
   box(g,0xb0583e,L*.29,yt+1.35,-1.5,.72,1.4,.72);for(let i=0;i<4;i++)box(g,0x8d4431,L*.29,yt+.95+i*.3,-1.5,.745,.03,.745)
   box(g,creme,L*.29,yt+2.09,-1.5,.88,.1,.88);s.cyl(g,ferro,L*.29,yt+2.25,-1.5,.15,.26,10)
 }
 if(estilo==='varanda'){
   box(g,0xb77b4f,0,.12,f+1.05,L*.94,.22,2.14);for(let i=0;i<8;i++)box(g,0x9c6440,0,.236,f+.12+i*.265,L*.93,.012,.02)
   for(let i=0;i<4;i++){
     const x=(i-1.5)*L*.29
     box(g,creme,x,.36,f+1.9,.34,.28,.34);s.cyl(g,creme,x,1.6,f+1.9,.11,2.3,12,.86);box(g,creme,x,2.74,f+1.9,.3,.12,.3);solido(col,x,0,f+1.9,.3,2.8,.3)
     if(i!==1&&i<3){box(g,madeira,x+L*.145,1.08,f+1.9,L*.29-.3,.07,.08);for(let k=0;k<7;k++)box(g,creme,x+.3+k*(L*.29-.5)/6,.66,f+1.9,.045,.78,.045)}
   }
   const o=group(g,0,2.98,f+1.1);o.rotation.x=.16;agua(s,o,L*.98,2.5,telha)
   box(g,0x4f7a5d,L*.3,.55,f+.6,1.3,.08,.42);for(const a of [-1,1])box(g,ferro,L*.3+a*.55,.36,f+.6,.06,.34,.4);box(g,0x4f7a5d,L*.3,.92,f+.38,1.3,.42,.05)
   s.cyl(g,0xb5643f,-L*.42,.45,f+.45,.24,.42,12,1.2);arbusto(s,g,-L*.42,.55,f+.45,.95,flor)
   box(g,pedra,-L*.145,.1,f+2.42,1.5,.12,.6)
 }
 if(estilo==='garagem'){
   const gx=L/2+1.62,d=P*.8
   box(g,cor,gx,y0+1.35,0,3.22,2.7,d);solido(col,gx,0,0,3.22,2.9,d);box(g,pedra,gx,y0/2,.2,3.4,y0,d+.5)
   box(g,creme,gx,y0+1.22,d/2+.02,2.86,2.42,.08)
   for(let i=0;i<5;i++){box(g,i%2?0xa7adb0:0xb8bec1,gx,y0+.27+i*.45,d/2+.08,2.6,.42,.05);for(let k=-1;k<=1;k++)box(g,0x8c9499,gx+k*.82,y0+.27+i*.45,d/2+.11,.62,.24,.014)}
   box(g,ferro,gx,y0+.78,d/2+.14,.36,.05,.06);box(g,0x7b7f82,gx,y0+2.8,0,3.5,.2,d+.4);box(g,creme,gx,y0+2.95,d/2+.14,3.51,.12,.128)
   box(g,0xb9b4a8,gx,.05,d/2+1.2,2.9,.1,2.1);for(let k=0;k<3;k++)box(g,0x9f998c,gx,.104,d/2+.65+k*.6,2.86,.01,.03)
   luminaria(s,g,gx-1.62,y0+2.2,d/2);arbusto(s,g,L/2-.7,.1,f+.55,1.2,flor)
 }
 if(estilo==='muro'){
   const z=f+2.5
   for(const a of [-1,1]){
     const w=L/2-.9,x=a*(.9+w/2);box(g,cor,x,.52,z,w,1.04,.18);box(g,creme,x,1.08,z,w+.06,.09,.3);solido(col,x,0,z,w,1.1,.22)
     for(let i=0;i<3;i++)box(g,tom(cor,.75),x+(i-1)*w*.31,.52,z+.095,w*.2,.5,.02)
     box(g,pedra,a*.86,.66,z,.34,1.32,.34);box(g,creme,a*.86,1.36,z,.46,.1,.46);luminaria(s,g,a*.86,1.42,z-.02)
     arbusto(s,g,a*2.1,0,z-.55,1.25,flor);arbusto(s,g,a*2.9,0,z-.5,1)
   }
   for(let i=0;i<8;i++)box(g,ferro,(i-3.5)*.18,.62,z,.035,1.08-.06*Math.abs(i-3.5),.035)
   for(const y of [.24,.9])box(g,ferro,0,y,z,1.38,.05,.05)
   box(g,0xc9402f,1.28,.86,z+.16,.3,.24,.16);box(g,creme,1.28,.89,z+.245,.2,.03,.012)
   for(let i=0;i<4;i++)box(g,0xbab4a6,(i%2?.1:-.1)-L*.055*(4-i)/2,.03,f+.42+i*.52,.72,.06,.38)
 }
}

// Prédio: faixas de vidro por andar e montantes contínuos dão a grade da fachada com poucas peças.
export function predio(s,g,{estilo,cor,indice=0},col){
 const [n,L,P]={baixo:[4,10,9],medio:[8,11,10],alto:[14,12,11],varandas:[8,12,10],comercial:[6,12,10],espelhado:[12,12,12]}[estilo]
 const ha=3,H=n*ha,{box,cyl}=s,r=seed(900+indice*37+n),escuro=tom(cor,.55),clarinho=tom(cor,1.22),espelho=estilo==='espelhado'
 const tinta=[0x2c4f63,0x365b52,0x5a3f55,0x31506f][indice%4],base=estilo==='comercial'?3.4:3
 box(g,espelho?0x41697f:cor,0,H/2,0,L,H,P);solido(col,0,0,0,L,H,P)
 box(g,0x8d8a83,0,.12,0,L+.5,.24,P+.5)
 const vaos={baixo:4,medio:5,alto:5,varandas:4,comercial:5,espelhado:8}[estilo]
 for(let a=1;a<n;a++){
   const y=a*ha
   if(espelho){box(g,a%2?0x5d8ea6:0x4a7c95,0,y+1.42,0,L+.05,2.36,P+.05);box(g,cor,0,y+.12,0,L+.14,.26,P+.14);continue}
   box(g,vidro,0,y+1.55,0,L+.05,1.5,P+.05)
   box(g,estilo==='alto'?clarinho:creme,0,y+.72,0,L+.22,.12,P+.22)
   if(estilo==='baixo')box(g,creme,0,y+2.36,0,L+.16,.1,P+.16)
 }
 // Montantes: na frente/fundos e nas laterais.
 for(let i=0;i<=vaos;i++)for(const a of [-1,1]){
   const u=i/vaos-.5,ponta=i===0||i===vaos,w=espelho?.09:ponta?1:estilo==='alto'?.62:.86,c=espelho?0xcfdde3:estilo==='alto'&&!ponta?clarinho:cor,h=H-base,y=base+h/2
   box(g,c,u*(L-w+(espelho?.1:0)),y,a*(P/2+.05),w,h,.18);box(g,c,a*(L/2+.05),y,u*(P-w),.18,h,w)
 }
 // Janelas habitadas: cortinas, luzes acesas e aparelhos de ar.
 if(!espelho)for(let k=0;k<n*4;k++){
   const a=1+Math.floor(r()*(n-1)),i=Math.floor(r()*vaos),lado=k%4,frente=lado<2,q=r(),span=frente?L:P,x=((i+.5)/vaos-.5)*(span-.86),b=lado%2?-1:1,c=q<.3?0xf3cf85:q<.72?0xe8dfcc:claro
   const w=span/vaos*.36,y=a*ha+1.55
   if(frente)box(g,c,x+(q-.5)*.4,y,b*(P/2+.04),w,1.42,.05);else box(g,c,b*(L/2+.04),y,x+(q-.5)*.4,.05,1.42,w)
   if(q>.8){if(frente){box(g,0xe6e8e6,x,a*ha+.98,b*(P/2+.3),.78,.44,.34);cyl(g,ferro,x,a*ha+.98,b*(P/2+.48),.16,.02,12).rotation.x=pi/2}else box(g,0xe6e8e6,b*(L/2+.3),a*ha+.98,x,.34,.44,.78)}
 }
 if(estilo==='varandas')for(let a=1;a<n;a++)for(const m of [-1,1]){
   const x=m*L*.235,y=a*ha,z=P/2
   box(g,creme,x,y+.05,z+.72,L*.4,.16,1.36);box(g,claro,x,y+.64,z+1.36,L*.4,.9,.035,.55)
   for(const b of [-1,1])box(g,claro,x+b*L*.198,y+.64,z+.74,.035,.9,1.2,.55)
   box(g,ferro,x,y+1.12,z+1.36,L*.4+.05,.05,.07);box(g,0x35596b,x,y+1.3,z+.09,L*.27,2.2,.06);box(g,creme,x,y+1.3,z+.13,.06,2.2,.04)
   const q=(a*3+(m>0?1:0)+indice)%4
   if(q===0){cyl(g,0xb5643f,x-L*.14,y+.32,z+1.02,.16,.32,9,1.2);arbusto(s,g,x-L*.14,y+.42,z+1.02,.8,0xe45b4f)}
   if(q===1){box(g,0xc58f4d,x+.6,y+.42,z+.85,.5,.07,.5);for(const b of [-1,1])box(g,0xc58f4d,x+.6+b*.2,y+.26,z+.85,.05,.3,.45);box(g,0xc58f4d,x+.6,y+.72,z+.62,.5,.5,.05)}
   if(q===2)for(let i=0;i<3;i++)box(g,[0xe5684f,0xf4f1e6,0x3f7fa8][i],x-.6+i*.52,y+.86,z+1.3,.38,.52,.03)
 }
 if(estilo==='comercial'){
   box(g,0x26343d,0,1.55,P/2+.02,L-.5,3,.1)
   for(let k=0;k<3;k++){
     const x=(k-1)*L*.315,c=[0xc8402f,0x23709c,0x3b8a4b][(k+indice)%3]
     box(g,claro,x-.5,1.35,P/2+.09,2,2.3,.05,.6);box(g,0x3a4c57,x+1.05,1.3,P/2+.1,.95,2.4,.06);box(g,latao,x+.72,1.3,P/2+.15,.05,.5,.05)
     for(let i=0;i<4;i++)box(g,[0xf0b63f,0xe4664c,0x4fa27a,0xf1ebda][(i+k)%4],x-1.2+i*.45,.62+.1*(i%2),P/2+.075,.3,.5+.2*(i%2),.03)
     box(g,c,x,2.95,P/2+.14,L*.29,.62,.16);printMark(s,g,['CAFÉ','MODA','LIVROS','SAÚDE','ÓTICA','SABOR'][(k*2+indice)%6],creme,x,2.95,P/2+.23,L*.24,.5)
     for(let i=0;i<8;i++)box(g,i%2?creme:c,x+(i-3.5)*L*.036,2.42,P/2+.72,L*.036,.06,1.24).rotation.x=.3
   }
 }else{
   // Portaria: marquise, porta dupla, degraus e canteiros.
   box(g,escuro,0,1.5,P/2+.03,4.4,3,.14);box(g,creme,0,3.02,P/2+.9,4.7,.22,2);for(const a of [-1,1])cyl(g,creme,a*2.05,1.5,P/2+1.62,.12,2.86,12)
   for(const a of [-1,1]){box(g,claro,a*.62,1.32,P/2+.13,1.12,2.3,.05,.62);box(g,latao,a*.14,1.3,P/2+.2,.05,.62,.05);box(g,pedra,a*(L*.33),.34,P/2+.55,L*.2,.5,.8);arbusto(s,g,a*L*.29,.55,P/2+.55,1.3,0xf2b632);arbusto(s,g,a*L*.37,.55,P/2+.55,1.2)}
   for(let i=0;i<2;i++)box(g,0xc4bfb2,0,.28-.1*i,P/2+1.05+.35*i,3.6,.12,1.9)
   printMark(s,g,String(100+indice*75+n),latao,0,2.72,P/2+.12,1.1,.34)
   for(const a of [-1,1])lamp(box(g,0xffe2a5,a*1.1,2.88,P/2+1,.5,.05,.3),0xffd68a,.6)
   if(!espelho)for(const a of [-1,1]){janela(s,g,a*L*.36,1.75,P/2,1.5,1.2,{grade:true});janela(s,g,a*L/2,1.75,0,1.6,1.2,{giro:a*pi/2,grade:true})}
 }
 // Cobertura: platibanda, casa de máquinas, caixa d'água, condensadoras, placas e antena.
 for(const a of [-1,1]){box(g,espelho?0xcfdde3:creme,0,H+.32,a*(P/2+.02),L+.3,.64,.22);box(g,espelho?0xcfdde3:creme,a*(L/2+.02),H+.32,0,.22,.64,P+.3)}
 box(g,cor,-L*.24,H+1.1,-P*.18,3,2.2,2.8);box(g,creme,-L*.24,H+2.26,-P*.18,3.3,.14,3.1);box(g,0x5d6a70,-L*.24,H+.95,-P*.18+1.42,.8,1.8,.05)
 for(const a of [0,1]){cyl(g,0x3a78b4,L*.13+a*1.7,H+.85,-P*.26,.68,1.3,16,1.05);cyl(g,0x4b8cc8,L*.13+a*1.7,H+1.55,-P*.26,.76,.12,16,.8)}
 for(let i=0;i<3;i++){box(g,0xd9dcda,L*.06+i*1.3,H+.42,P*.17,.98,.62,.8);cyl(g,ferro,L*.06+i*1.3,H+.75,P*.17,.29,.04,14)}
 if(indice%2)for(let i=0;i<3;i++)box(g,0x1f3c63,-L*.33+i*1.35,H+.6,P*.27,1.24,.05,1.7).rotation.x=.3
 cyl(g,ferro,L*.36,H+1.7,P*.1,.045,3.2,7);for(let i=0;i<4;i++)box(g,ferro,L*.36,H+2.1+i*.32,P*.1,1-.18*i,.03,.03)
 lamp(s.orb(g,0xff5a3c,L*.36,H+3.34,P*.1,.07),0xff3a20,1)
 if(estilo==='alto'){box(g,tinta,0,H-.9,0,L+.3,1.5,P+.3);for(let i=0;i<9;i++)for(const a of [-1,1])box(g,clarinho,(i-4)*L*.115,H-.9,a*(P/2+.2),.22,1.7,.12)}
}

// ---------- lojas ----------
const disco=(s,g,c,x,y,z,r,h=.05,n=18)=>{const o=s.cyl(g,c,x,y,z,r,h,n);o.rotation.x=pi/2;return o}
// Cada comércio tem uma peça própria na placa lateral, em um quadro de 1 × 1 m visto de frente.
export const SIMBOLOS={
 padaria(s,g){for(let i=0;i<5;i++)s.orb(g,i%2?0xc98a45:0xd9a05a,(i-2)*.15,-.02+.04*Math.abs(i-2)*-1,.03,.12,.17,.1,1);s.box(g,0xf6e2bd,0,.03,.12,.5,.03,.02).rotation.z=.2},
 farmacia(s,g){s.box(g,0x2fa35a,0,0,.05,.74,.26,.12);s.box(g,0x2fa35a,0,0,.05,.26,.74,.12);s.box(g,0xffffff,0,0,.12,.5,.08,.02);s.box(g,0xffffff,0,0,.12,.08,.5,.02)},
 mercadinho(s,g){s.box(g,0xc8402f,.02,.03,.05,.62,.34,.2);for(let i=0;i<5;i++)s.box(g,0xf4e9d8,-.22+i*.12,.03,.16,.02,.3,.01);s.bar(g,0x37434b,[-.46,.3,.05],[-.3,.2,.05],.025);for(const a of [-1,1])disco(s,g,0x22292e,a*.2,-.26,.05,.075,.06)},
 acougue(s,g){s.orb(g,0xb8362f,0,.02,.04,.36,.27,.1,1);s.orb(g,0xf4d9cd,.04,.04,.09,.22,.15,.07,1);s.orb(g,0xb8362f,.05,.03,.12,.15,.1,.06,1);disco(s,g,0xf7efe2,.1,.05,.18,.05,.04)},
 papelaria(s,g){const p=s.group(g);p.rotation.z=-.7;s.box(p,0xf2b632,0,0,.05,.16,.62,.14);s.cyl(p,0xf1d3a3,0,-.39,.05,.11,.18,6,.15).rotation.x=pi;s.box(p,0xd96a5b,0,.36,.05,.16,.1,.14)},
 lanchonete(s,g){s.box(g,0xc8402f,0,-.12,.05,.34,.44,.16);for(let i=0;i<6;i++)s.box(g,0xf4c044,-.14+i*.056,.2+.05*(i%2),.05,.045,.34,.05)},
 pizzaria(s,g){s.cyl(g,0xd99a4b,0,-.02,.05,.44,.07,3).rotation.set(pi/2,pi/6,0,'YXZ');for(const [x,y] of [[-.1,.06],[.12,.08],[0,-.14]])disco(s,g,0xc33d2c,x,y,.1,.07,.03);s.box(g,0xb06f33,0,.2,.06,.74,.09,.1)},
 salao_beleza(s,g){s.box(g,0xd14b8f,-.05,.1,.05,.42,.22,.18);disco(s,g,0x33363f,-.28,.1,.05,.12,.16);s.box(g,0xd14b8f,.02,-.16,.05,.12,.34,.12).rotation.z=.2;s.box(g,0xf3c5dd,.19,.1,.1,.1,.14,.1)},
 barbearia(s,g){s.cyl(g,0xf6f4ee,0,0,.06,.15,.6,14);for(let i=0;i<5;i++){const c=s.cyl(g,i%2?0x2c5fa8:0xc8362f,0,-.22+i*.11,.06,.156,.045,14);c.rotation.z=.32}for(const a of [-1,1])s.cyl(g,0xc9ced2,0,a*.35,.06,.19,.1,14)},
 oficina(s,g){const p=s.group(g);p.rotation.z=.75;s.box(p,0xb9c2c8,0,0,.05,.13,.6,.08);disco(s,p,0xb9c2c8,0,.34,.05,.18,.08,8);s.box(p,0xf9a825,0,.42,.05,.13,.2,.12);disco(s,p,0xb9c2c8,0,-.34,.05,.14,.08,8);disco(s,p,0x3b444a,0,-.34,.09,.07,.04,6)},
 sorveteria(s,g){s.cyl(g,0xd9a05a,0,-.2,.05,.19,.42,10,.05).rotation.x=pi;s.orb(g,0xf29ab8,-.1,.1,.05,.17,.16,.15,1);s.orb(g,0xf6e8c8,.11,.1,.05,.17,.16,.15,1);s.orb(g,0x7a4a34,0,.27,.05,.17,.16,.15,1);s.orb(g,0xc8302f,0,.44,.07,.05)},
 floricultura(s,g){for(let i=0;i<6;i++)s.orb(g,0xe0527f,Math.cos(i*pi/3)*.2,.1+Math.sin(i*pi/3)*.2,.05,.13,.13,.06,1);s.orb(g,0xf6c338,0,.1,.09,.12,.12,.07,1);s.box(g,0x3f8a48,0,-.28,.04,.05,.36,.05);s.orb(g,0x3f8a48,.13,-.26,.04,.14,.06,.04).rotation.z=.5},
 livraria(s,g){for(let i=0;i<4;i++)s.box(g,[0xb5452f,0x2f6f73,0xe0a93f,0x4a4f86][i],-.2+i*.135,-.02+.03*(i%2),.05,.115,.56-.06*(i%3),.2);s.box(g,0xe9ddc2,0,-.34,.05,.7,.06,.26)},
 bazar(s,g){s.box(g,0x8e24aa,0,-.08,.05,.5,.42,.2);s.arc(g,0xf6c338,[[-.13,.13,.05],[-.12,.3,.05],[0,.36,.05],[.12,.3,.05],[.13,.13,.05]],.025);s.orb(g,0xf6c338,0,-.06,.16,.1,.1,.03,1)},
 pet_shop(s,g){s.orb(g,0x0277bd,0,-.1,.05,.21,.17,.08,1);for(const [x,y] of [[-.25,.08],[-.1,.23],[.1,.23],[.25,.08]])s.orb(g,0x0277bd,x,y,.05,.085,.11,.07,1)},
 otica(s,g){for(const a of [-1,1]){s.cyl(g,0x3d2a80,a*.22,0,.05,.2,.07,20).rotation.x=pi/2;s.cyl(g,claro,a*.22,0,.07,.15,.06,18).rotation.x=pi/2;s.box(g,0x3d2a80,a*.43,.05,.03,.08,.05,.05)}s.box(g,0x3d2a80,0,.04,.05,.1,.05,.06)},
 academia(s,g){s.bar(g,0xc9ced2,[-.42,0,.06],[.42,0,.06],.035,8);for(const a of [-1,1])for(const [x,r] of [[.24,.24],[.33,.18]])s.cyl(g,r>.2?0xffd600:0x37434b,a*x,0,.06,r,.07,16).rotation.z=pi/2},
 banco(s,g){s.box(g,0xe7e0cd,0,-.28,.05,.72,.1,.2);for(let i=0;i<4;i++)s.cyl(g,0xf4efdf,-.24+i*.16,-.04,.05,.045,.38,10);s.box(g,0xe7e0cd,0,.18,.05,.72,.07,.2);s.cyl(g,0xe7e0cd,0,.3,.05,.4,.18,3).rotation.set(pi/2,pi,0,'YXZ')},
 loterica(s,g){for(let i=0;i<5;i++){const a=i*2*pi/5+pi/2;disco(s,g,[0xf2c230,0x3aa04f,0xd9473a,0x2f7fc0,0xe98a2b][i],Math.cos(a)*.23,Math.sin(a)*.23,.05,.13,.1)}disco(s,g,0xffffff,0,0,.07,.13,.1)},
 bar(s,g){s.cyl(g,0xf0b13c,-.04,-.08,.05,.2,.44,12);s.cyl(g,0xfffaf0,-.04,.18,.05,.22,.12,12);for(let i=0;i<4;i++)s.orb(g,0xfffaf0,-.16+i*.09,.25,.09,.075);s.arc(g,0xe0d9c6,[[.16,.08,.05],[.31,.05,.05],[.31,-.18,.05],[.16,-.22,.05]],.03)},
 acaiteria(s,g){s.cyl(g,0xf4efe6,0,-.12,.05,.2,.34,14,1.5);s.orb(g,0x4e1a6b,0,.07,.05,.29,.16,.25,1);for(let i=0;i<3;i++)disco(s,g,0xf6e2a0,-.14+i*.14,.14+.04*(i%2),.24,.06,.03);s.box(g,0xd9a05a,.2,.32,.05,.05,.34,.02).rotation.z=-.4},
 hortifruti(s,g){s.cyl(g,0xe98a2b,-.1,-.1,.05,.1,.46,9,.12).rotation.z=2.5;for(let i=0;i<3;i++)s.orb(g,0x3f8a48,-.27+.07*i,.18+.04*(i%2),.05,.045,.16,.04);s.orb(g,0xc8362f,.2,-.1,.06,.17,.16,.15,1);s.orb(g,0x3f8a48,.22,.09,.06,.08,.03,.05)},
 roupas(s,g){s.box(g,0xd81b60,0,-.08,.05,.42,.5,.09);for(const a of [-1,1])s.box(g,0xd81b60,a*.28,.08,.05,.24,.16,.085).rotation.z=-a*.6;s.box(g,0xffffff,0,-.04,.1,.2,.05,.01);s.arc(g,0x37434b,[[0,.18,.05],[0,.28,.05],[.07,.34,.05]],.015)},
 sapataria(s,g){s.box(g,0x4e342e,-.02,-.2,.05,.68,.08,.2);s.orb(g,0x9a5a34,.15,-.08,.05,.22,.13,.12,1);s.box(g,0x9a5a34,-.18,.03,.05,.26,.36,.19);for(let i=0;i<3;i++)s.box(g,creme,-.02+i*.05,.02-i*.03,.15,.11,.02,.02)},
 joalheria(s,g){s.cyl(g,0x86d3e8,0,-.14,.05,.32,.4,8,.02).rotation.x=pi;s.cyl(g,0xb9ebf6,0,.13,.05,.32,.14,8,.66);for(const a of [-1,1])s.box(g,0xffffff,a*.36,.32,.05,.1,.025,.02).rotation.z=a*.7},
 brinquedos(s,g){s.orb(g,0xb3743f,0,-.1,.05,.21,.23,.14,1);s.orb(g,0xb3743f,0,.18,.06,.18,.17,.14,1);for(const a of [-1,1]){s.orb(g,0xb3743f,a*.15,.32,.05,.07);s.orb(g,0xb3743f,a*.22,-.05,.06,.08,.14,.08);s.orb(g,0x22201f,a*.065,.21,.19,.02)}s.orb(g,0xf0d6b0,0,.13,.17,.075,.06,.05,1)},
 celulares(s,g){s.rounded(g,0x20272c,0,0,.05,.36,.7,.07,.03);s.box(g,0x35a0dc,0,.02,.09,.3,.56,.01);for(let i=0;i<6;i++)s.box(g,[0xf2c230,0xe4664c,0x5cc27a,0xffffff,0xb067c9,0xf29a3f][i],-.09+(i%3)*.09,.16-Math.floor(i/3)*.1,.1,.06,.06,.012)},
 informatica(s,g){s.box(g,0x2a3138,0,.08,.05,.7,.46,.05);s.box(g,0x4f9fd6,0,.08,.08,.62,.38,.01);s.box(g,0xb9c2c8,0,-.22,.1,.78,.05,.24);s.box(g,0xffffff,-.12,.14,.09,.3,.03,.01);s.box(g,0xb8f1c1,-.17,.06,.09,.2,.03,.01)},
 eletro(s,g){s.box(g,0xe9ecec,0,0,.05,.42,.7,.22);s.box(g,0xb6bcbf,0,.14,.165,.42,.015,.01);for(const y of [.24,-.02])s.box(g,0x59636a,-.15,y,.18,.03,.14,.03);s.box(g,0xc62828,.1,.27,.166,.1,.05,.01)},
 construcao(s,g){for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(!(j%2&&i===2))s.box(g,(i+j)%2?0xc65b38:0xb64f2f,-.26+i*.26+(j%2)*.13,-.24+j*.14,.05,.24,.12,.16);s.box(g,0xb9c2c8,.08,.28,.08,.28,.03,.18).rotation.z=-.3;s.box(g,0xe98a2b,.3,.34,.08,.2,.05,.05).rotation.z=.5},
 lavanderia(s,g){s.box(g,0xf2f4f3,0,0,.03,.62,.68,.18);disco(s,g,0x9aa6ad,0,-.05,.13,.23,.04);disco(s,g,0x55b8d6,0,-.05,.16,.17,.03);for(let i=0;i<3;i++)s.box(g,0x59636a,-.2+i*.1,.26,.13,.06,.05,.02)},
 chaveiro(s,g){const a=group(g);a.rotation.z=.6;s.arc(a,0xe0a93f,Array.from({length:11},(_,i)=>[Math.cos(i*pi/5)*.15,.24+Math.sin(i*pi/5)*.15,.05]),.045);s.box(a,0xe0a93f,0,-.13,.05,.08,.46,.06);for(const y of [-.22,-.32])s.box(a,0xe0a93f,.08,y,.05,.12,.06,.06)},
 costura(s,g){for(const y of [-.24,.24])s.cyl(g,0xb3743f,0,y,.05,.22,.08,14);s.cyl(g,0xc2185b,0,0,.05,.16,.4,14);for(let i=0;i<5;i++)s.cyl(g,0xe0528c,0,-.14+i*.07,.05,.167,.018,14);s.bar(g,0xd3d9dc,[.24,-.34,.1],[.34,.34,.1],.014,6)},
 doceria(s,g){s.cyl(g,0x8a5a78,0,-.18,.05,.17,.28,12,1.35);s.orb(g,0xf6a5c4,0,.02,.05,.25,.14,.22,1);s.orb(g,0xfbd0df,0,.14,.05,.18,.11,.16,1);s.orb(g,0xc8302f,0,.27,.06,.06)},
 cafeteria(s,g){s.cyl(g,0xf6efe2,-.04,-.08,.05,.19,.36,16,1.25);s.cyl(g,0x4a2a1b,-.04,.095,.05,.2,.02,16);s.arc(g,0xf6efe2,[[.17,.03,.05],[.31,0,.05],[.29,-.16,.05],[.15,-.17,.05]],.028);s.cyl(g,0xe5d9c2,-.04,-.28,.05,.32,.03,18);for(const x of [-.12,.04])s.arc(g,0xffffff,[[x,.18,.05],[x+.04,.26,.05],[x-.02,.34,.05]],.014)},
 restaurante(s,g){disco(s,g,0xf7f2e6,0,0,.03,.3,.04,24);disco(s,g,0xe3dac6,0,0,.055,.2,.02,24);s.box(g,0xc9ced2,-.4,-.02,.05,.045,.6,.03);for(let i=-1;i<=1;i++)s.box(g,0xc9ced2,-.4+i*.045,.32,.05,.022,.16,.03);s.box(g,0xc9ced2,.4,-.12,.05,.045,.42,.03);s.box(g,0xc9ced2,.41,.2,.05,.09,.34,.03)},
 hamburgueria(s,g){s.orb(g,0xd9953f,0,.13,.05,.35,.2,.24,1);s.box(g,0x5cab4a,0,.05,.05,.72,.05,.42);s.box(g,0xf4c044,0,.005,.05,.68,.04,.4);s.box(g,0x5f3423,0,-.07,.05,.64,.11,.4);s.rounded(g,0xd9953f,0,-.2,.05,.64,.14,.4,.05)},
 pastelaria(s,g){s.orb(g,0xe3aa4f,0,0,.05,.4,.22,.08,1);for(let i=0;i<9;i++)s.orb(g,0xc98a35,Math.cos(pi+i*pi/8)*.38,Math.sin(pi+i*pi/8)*.2,.06,.045);s.orb(g,0xf0c878,.02,.05,.12,.2,.08,.03,1)},
 borracharia(s,g){disco(s,g,0x1c1f22,0,0,.05,.38,.2,20);disco(s,g,0xb9c2c8,0,0,.1,.2,.16,14);disco(s,g,0x37434b,0,0,.17,.07,.06,8);for(let i=0;i<10;i++){const a=i*pi/5;s.box(g,0x34383c,Math.cos(a)*.38,Math.sin(a)*.38,.05,.05,.1,.21).rotation.z=a}},
 clinica(s,g){s.orb(g,0xe4574f,-.12,.08,.05,.18,.18,.09,1);s.orb(g,0xe4574f,.12,.08,.05,.18,.18,.09,1);s.cyl(g,0xe4574f,0,-.12,.05,.3,.36,4,.02).rotation.set(pi,0,0);s.arc(g,0xffffff,[[-.3,-.02,.17],[-.1,-.02,.17],[-.04,.14,.17],[.04,-.16,.17],[.1,-.02,.17],[.3,-.02,.17]],.018)},
 dentista(s,g){s.orb(g,0xffffff,0,.12,.05,.28,.22,.14,1);for(const a of [-1,1]){s.orb(g,0xffffff,a*.14,.24,.05,.14,.1,.12,1);s.cyl(g,0xffffff,a*.13,-.18,.05,.1,.4,8,.3).rotation.x=pi}},
 imobiliaria(s,g){s.box(g,0xf6e2bd,0,-.12,.05,.52,.42,.18);for(const a of [-1,1])s.box(g,0xc65b38,a*.17,.2,.05,.46,.07,.24).rotation.z=-a*.72;s.box(g,0x37474f,0,-.18,.15,.13,.28,.02);s.box(g,claro,.17,-.05,.15,.1,.1,.02)},
 autoescola(s,g){s.arc(g,0x22292e,Array.from({length:17},(_,i)=>[Math.cos(i*pi/8)*.34,Math.sin(i*pi/8)*.34,.05]),.045);disco(s,g,0x37434b,0,0,.05,.1,.08);for(const a of [0,2.1,4.2])s.box(g,0x37434b,Math.cos(a+pi/2)*.2,Math.sin(a+pi/2)*.2,.05,.07,.28,.05).rotation.z=a},
 idiomas(s,g){s.rounded(g,0x3f51b5,-.12,.1,.05,.52,.4,.1,.04);s.box(g,0x3f51b5,-.26,-.13,.05,.12,.12,.08).rotation.z=.7;s.rounded(g,0xf2b632,.14,-.12,.12,.46,.34,.1,.04);printMark(s,g,'OLÁ',creme,-.12,.14,.104,.4,.24);printMark(s,g,'HI!',0x3b2d12,.14,-.12,.174,.32,.24)},
 correios(s,g){s.box(g,0xf6c338,0,0,.05,.74,.48,.07);for(const a of [-1,1])s.bar(g,0x1f5fa8,[a*.35,.21,.09],[0,-.03,.09],.016,5);disco(s,g,0x1f5fa8,0,-.06,.09,.05,.02)}
}
const PORTA_ROLO=new Set(['oficina','borracharia','chaveiro','construcao']),PORTA_CENTRO=new Set(['banco','joalheria','restaurante','clinica','livraria','cafeteria','academia','dentista'])
export function loja(s,g,{tipo,texto,cor,destaque,indice=0,aberta=0},col){
 const L=6,H=4.2,P=6,f=P/2,{box,cyl}=s,escuro=tom(destaque,.62),rolo=PORTA_ROLO.has(tipo),centro=PORTA_CENTRO.has(tipo)
 const tintaTexto=new Color(destaque).getHSL({}).l>.62?0x26231f:creme
 // Casca oca: fundo, lados, laje e a frente recortada ao redor da vitrine e da porta.
 box(g,0xc9c2b3,0,.075,.6,L+.4,.15,P+1.6);box(g,0xb58d63,0,.16,0,L-.3,.03,P-.3)
 box(g,cor,0,H/2,-f+.1,L,H,.2);solido(col,0,0,-f+.1,L,H,.2)
 for(const a of [-1,1]){box(g,cor,a*(L/2-.1),H/2,0,.2,H,P);solido(col,a*(L/2-.1),0,0,.2,H,P);box(g,tom(cor,.7),a*(L/2+.012),.45,0,.03,.9,P)}
 box(g,cor,0,H-.08,0,L,.16,P);box(g,0x9f9a8f,0,H+.03,0,L+.06,.06,P+.06)
 for(const a of [-1,1])box(g,cor,0,H+.3,a*(f-.08),L,.5,.16),box(g,cor,a*(L/2-.08),H+.3,0,.16,.5,P)
 const dx=rolo?-.55:centro?0:1.75,dw=rolo?3.4:centro?1.5:1.15,dh=2.5
 box(g,cor,0,(H+2.62)/2,f-.1,L,H-2.62,.2)
 const vaos=rolo?[[dx-dw/2,dx+dw/2]]:centro?[[-2.7,-.95],[-.75,.75],[.95,2.7]]:[[-2.7,.95],[dx-dw/2,dx+dw/2]]
 let x0=-L/2
 for(const [a,b] of [...vaos,[L/2,L/2]]){if(a-x0>.02){box(g,cor,(x0+a)/2,1.31,f-.1,a-x0,2.62,.2);solido(col,(x0+a)/2,0,f-.1,a-x0,2.62,.2)}x0=b}
 for(const [a,b] of vaos){
   const w=b-a,x=(a+b)/2,porta=Math.abs(x-dx)<.01
   if(porta)continue
   box(g,escuro,x,.42,f-.08,w,.54,.24);box(g,claro,x,1.65,f-.06,w,1.92,.03,.3);solido(col,x,0,f-.1,w,2.6,.2)
   for(const u of [a+.03,x,b-.03])box(g,ferro,u,1.65,f-.03,.055,1.92,.07);box(g,ferro,x,2.6,f-.03,w,.07,.08);box(g,ferro,x,.7,f-.03,w,.06,.1)
   box(g,creme,x-w*.23,1.05,f-.036,w*.3,.03,.006)
 }
 if(rolo){
   box(g,0x8a9298,dx,2.62,f-.02,dw+.2,.34,.3)
   const abre=.62,h=dh*(1-abre);for(let i=0;i<7;i++)box(g,i%2?0xaab2b6:0x97a0a5,dx,dh-h*(i+.5)/7,f-.08,dw,h/7*.96,.05)
   for(const a of [-1,1])box(g,ferro,dx+a*(dw/2+.03),1.3,f-.05,.07,2.6,.14)
   // Bancada, ferramentas penduradas e pneus aparecem pelo vão aberto.
   box(g,0x6a4a34,-1.6,1,-1.9,2,.1,.7);for(const a of [-1,1])box(g,0x6a4a34,-1.6+a*.9,.55,-1.9,.1,.8,.6)
   box(g,0x39505c,-1.2,2,-f+.24,2.6,1.1,.05);for(let i=0;i<6;i++)box(g,[0xc8402f,0xb9c2c8,0xf2b632][i%3],-2.2+i*.4,2,-f+.3,.08,.6-.1*(i%3),.05)
   for(let i=0;i<4;i++)s.cyl(g,0x1f2326,1.75,.32+i*.24,-1.7,.42,.22,18)
 }else{
   const giro=group(g,dx-dw/2+.04,.17,f-.07);giro.rotation.y=aberta*1.45
   for(const a of centro?[0,1]:[0]){
     const w=centro?dw/2:dw,o=a?group(g,dx+dw/2-.04,.17,f-.07):giro;if(a)o.rotation.y=pi-aberta*1.45
     box(o,claro,w/2-.04,1.2,0,w-.12,2.3,.028,.38);for(const [u,v,p,q] of [[w/2-.04,2.36,w-.06,.09],[w/2-.04,.07,w-.06,.14],[.02,1.2,.07,2.36],[w-.1,1.2,.07,2.36]])box(o,ferro,u,v,0,p,q,.06)
     box(o,latao,w-.2,1.15,a?-.07:.07,.035,.6,.035)
   }
   if(aberta<.2)solido(col,dx,0,f-.08,dw,2.5,.1)
   for(const a of [-1,1])box(g,ferro,dx+a*(dw/2+.01),1.4,f-.04,.06,2.5,.12)
   // Prateleiras com mercadoria, balcão e luminárias, visíveis pela vitrine.
   const r=seed(71+indice*13+texto.length),bens=[destaque,0xe9b445,0x4f9f8c,0xd8694f,0xf2ead6,0x4c6f9f]
   for(const y of [.62,1.24,1.86]){box(g,0x93684a,-.5,y,-f+.45,4.4,.05,.46);for(let i=0;i<11;i++){const h=.22+r()*.24;box(g,bens[Math.floor(r()*6)],-2.5+i*.4,y+.025+h/2,-f+.44,.26+r()*.08,h,.3)}}
   box(g,escuro,centro?1.7:1.2,.66,-.7,1.9,1,.7);box(g,creme,centro?1.7:1.2,1.19,-.7,2.06,.07,.84);solido(col,centro?1.7:1.2,0,-.7,1.9,1.2,.7);box(g,ferro,centro?1.4:.9,1.37,-.7,.4,.28,.3)
   box(g,0xe9dfc9,-1.2,.5,f-.62,centro?1.5:2.8,.66,.62)
   for(let i=0;i<(centro?3:5);i++){const u=group(g,-1.2+(i-(centro?1:2))*.52,.86,f-.62);i%2?s.orb(u,bens[i],0,.14,0,.16,.15,.16,1):box(u,bens[(i+3)%6],0,.17,0,.28,.34+.08*(i%3),.24)}
 }
 for(let i=-1;i<=1;i++){cyl(g,ferro,i*1.6,3.6,.8,.012,.7,5);cyl(g,destaque,i*1.6,3.2,.8,.2,.16,12,.45);lamp(s.orb(g,0xffe0a0,i*1.6,3.1,.8,.09),0xffd58a,.9)}
 // Letreiro em relevo, toldo listrado com babado, luzes de fachada e placa lateral do ofício.
 box(g,destaque,0,H-.42,f+.1,L+.1,.94,.22);box(g,escuro,0,H+.07,f+.13,L+.2,.09,.3);box(g,escuro,0,H-.91,f+.13,L+.2,.06,.3)
 printMark(s,g,texto,tintaTexto,0,H-.42,f+.215,L*.92,.84)
 for(let i=0;i<13;i++){const x=(i-6)*L*.074,c=i%2?creme:destaque;box(g,c,x,2.93,f+.72,L*.074,.05,1.24).rotation.x=.33;box(g,c,x,2.64,f+1.3,L*.074,.18,.035)}
 for(const a of [-1,1])s.bar(g,ferro,[a*L*.46,2.62,f+1.26],[a*L*.46,2.45,f+.03],.02,6)
 const placa=group(g,L/2-.12,3.05,f+.75);s.bar(g,ferro,[L/2-.12,3.62,f+.1],[L/2-.12,3.62,f+1.2],.028,6)
 const aro=group(placa,.0,0,0);aro.rotation.y=pi/2
 s.cyl(aro,escuro,0,0,0,.53,.07,28).rotation.x=pi/2;s.cyl(aro,creme,0,0,0,.47,.085,28).rotation.x=pi/2
 for(const a of [0,pi]){const q=group(aro);q.rotation.y=a;q.scale.setScalar(.82);const m=group(q,0,0,.055);SIMBOLOS[tipo]?.(s,m)}
 for(const a of [-1,1])s.cyl(g,ferro,L/2-.12,3.59,f+.75+a*.2,.012,.1,5)
 // Calçada viva: vaso ou cavalete.
 if(indice%2){cyl(g,0xb5643f,-L/2+.35,.36,f+1.1,.22,.42,12,1.2);arbusto(s,g,-L/2+.35,.46,f+1.1,.95,destaque)}
 else for(const a of [-1,1]){const q=group(g,-L/2+.5,.15,f+1.05+a*.12);q.rotation.x=-a*.22;box(q,madeira,0,.42,0,.56,.84,.035);if(a>0){box(q,0x27323a,0,.46,.022,.46,.62,.012);printMark(s,q,'HOJE',0xf6d67e,0,.62,.032,.36,.16);for(let i=0;i<3;i++)box(q,creme,0,.46-i*.1,.031,.3-.06*i,.022,.006)}}
}

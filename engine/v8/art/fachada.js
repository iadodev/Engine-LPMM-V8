import {group,seed,pi} from '../mesh.js'
import {trepadeira} from './arrimo.js'
import {condensador} from './loja.js'
// O que falta numa parede lateral para ela parecer morada: rodapé, calha, vitrô, veneziana, ar, relógio de luz, tijolo à mostra e hera.
// Local: a parede olha para +z, y=0 é o piso. Nada passa de 12 cm para fora abaixo de 1,9 m.
const claro=0xf3ead6,metal=0xc3cac8,ferro=0x4b545a,vidro=0x72b5cf,tijolo=[0xb5623f,0xc4744c,0xa65636]
const escurece=(c,k)=>[16,8,0].reduce((n,d)=>n|Math.min(255,Math.round((c>>d&255)*k))<<d,0)

function caixilho(s,g,x,y,w,h){
 s.box(g,vidro,x,y,.012,w,h,.02,.55)
 for(const a of [-1,1]){s.box(g,claro,x+a*(w/2+.03),y,.03,.06,h+.12,.06);s.box(g,claro,x,y+a*(h/2+.03),.03,w,.06,.06)}
 s.box(g,claro,x,y-h/2-.075,.055,w+.2,.045,.11)
}
export function vitro(s,g,x,y,w=.62,h=.5){
 caixilho(s,g,x,y,w,h)
 for(let i=0;i<3;i++)s.box(g,ferro,x,y-h/2+(i+.5)*h/3+.06,.04,w,.018,.02)
 s.box(g,ferro,x,y,.04,.018,h,.02)
}
export function veneziana(s,g,x,y,cor,w=.74,h=.9){
 caixilho(s,g,x,y,w,h)
 for(const a of [-1,1]){
   const q=group(g,x+a*(w/2+.06),y,.06);q.rotation.y=a*.12
   s.box(q,cor,a*w*.24,0,0,w*.48,h+.06,.028)
   for(let i=0;i<8;i++)s.box(q,escurece(cor,.82),a*w*.24,-h/2+.09+i*(h-.1)/8,.018,w*.4,.03,.014)
 }
 s.box(g,0xa9552f,x,y-h/2-.17,.075,w+.1,.13,.09)
 for(let i=0;i<7;i++){const u=x-w/2+.04+i*(w-.08)/6;s.orb(g,0x4f8a3f,u,y-h/2-.09,.075,.07,.06,.05,1);if(i%2)s.orb(g,[0xf6c52e,0xf06292][i%4===1?0:1],u,y-h/2-.045,.09,.03,.028,.03,1)}
}
function relogio(s,g,x,h){
 s.box(g,0x9aa3a5,x,1.35,.05,.3,.42,.1);s.box(g,vidro,x,1.42,.104,.18,.16,.008);s.box(g,claro,x,1.42,.1,.2,.18,.006);s.box(g,0xe6b53a,x,1.23,.103,.16,.05,.006)
 s.cyl(g,metal,x+.07,(1.56+h)/2,.035,.018,h-1.56,7);s.cyl(g,metal,x-.07,.6,.035,.018,1.08,7)
}
function reboco(s,g,r,x,y){
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
   if((j===0||j===4)&&(i===0||i===3)||r()<.12)continue
   s.box(g,tijolo[Math.floor(r()*3)],x-.33+i*.21+(j%2)*.09,y-.2+j*.095,.006,.19,.078,.018)
 }
}
export function empena(s,g,{nome,w,h,indice=0,cor,meia=0}){
 const r=seed(indice*97+13),lado=indice%2?1:-1,esc=escurece(cor,.72)
 s.box(g,esc,0,.21,.008,w,.42,.02);s.box(g,escurece(cor,1.12),0,.435,.012,w,.035,.03)
 const u=lado*(w/2-.16)
 s.cyl(g,metal,u,h/2+.06,.055,.038,h-.12,8);for(const y of [.5,h*.55,h-.2])s.box(g,ferro,u,y,.05,.11,.03,.1)
 s.box(g,metal,0,h-.05,.07,w+.06,.08,.1)
 const c=-lado*w*.16
 switch(indice%5){
   case 0:vitro(s,g,c,1.72);relogio(s,g,c-lado*w*.24,h);break
   case 1:veneziana(s,g,c,1.42,0x2b6f77);reboco(s,g,r,c+lado*w*.32,.95);break
   case 2:condensador(s,g,c,Math.min(h-.42,2.32),.02,0);vitro(s,g,c-lado*.1,1.3,.5,.4);break
   case 3:trepadeira(s,g,nome,r,[[c-.3,h-.1,1.5],[c+.35,h-.1,1.1],[c-.1,h-.1,1.9]]);reboco(s,g,r,-c,1.7);break
   default:veneziana(s,g,c,1.42,0xa5492f);vitro(s,g,c+lado*w*.34,1.8,.4,.36)
 }
 if(h>4.2)vitro(s,g,c,meia||h*.72)
}

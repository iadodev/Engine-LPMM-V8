// Fábrica de embalagens com portão aberto, linha de produção em movimento e corredor livre para visita.
import {group,pi} from '../mesh.js'
import {section} from '../sets/geometry.js'
import {lamp} from './forms.js'
const tijolo=0xb8694a,junta=0x9a5238,creme=0xf4e8cf,aco=0x4b5965,claro=0x9fb0b8,ambar=0xf0b13c,azul=0x23698a,piso=0xb9b7ad
const W=9,D=7,H=3.6
export function factory(s,g,wall=()=>{}){
 const {box,cyl,bar}=s
 const solid=(id,c,x,y,z,w,h,d,ver=true)=>{wall(id,x,y-h/2,z,w,d,h);if(ver)return box(g,c,x,y,z,w,h,d)}
 solid('piso',piso,0,-.02,0,W-.02,.06,D-.02)
 solid('fundos',tijolo,0,H/2,-D/2+.09,W,H,.18)
 // Laterais com faixa de janelas altas: peitoril, pilares e verga separados pelo vidro.
 for(const a of [-1,1]){
   wall('lado'+a,a*(W/2-.09),0,0,.18,D-.36,H)
   box(g,tijolo,a*(W/2-.09),.85,0,.18,1.7,D-.36);box(g,tijolo,a*(W/2-.09),3.2,0,.18,.8,D-.36)
   for(let i=0;i<=4;i++)box(g,junta,a*(W/2-.09),2.25,(i-2)*1.66*.98,.2,1.12,.3)
   box(g,0x8ccadb,a*(W/2-.09),2.25,0,.05,1.1,D-.4,.34)
   for(let i=0;i<12;i++)box(g,creme,a*(W/2-.02),2.25,(i-5.5)*.55,.06,1.1,.035)
   box(g,creme,a*(W/2-.02),1.72,0,.16,.07,D-.02)
 }
 // Frente: portão de enrolar recolhido e porta de pedestres ao lado do letreiro.
 for(const [id,x,w] of [['frente-esq',-3.55,1.9],['frente-dir',2.75,3.5]])solid(id,tijolo,x,H/2,D/2-.09,w,H,.18)
 solid('verga',tijolo,-.8,3.18,D/2-.09,3.6,.84,.18)
 for(const x of [-2.58,.98])box(g,aco,x,1.38,D/2+.02,.14,2.76,.24)
 cyl(g,claro,-.8,2.86,D/2+.12,.2,3.5,14).rotation.z=pi/2
 for(let i=0;i<4;i++)box(g,i%2?ambar:aco,-.8,2.72-.07*i,D/2+.04,3.42,.065,.05)
 box(g,azul,2.75,2.95,D/2+.05,3,.62,.1)
 for(let i=0;i<3;i++)box(g,creme,1.75+i*1,2.95,D/2+.11,.72-.14*i,.13,.02)
 box(g,0x2d6b57,3.5,1.05,D/2+.02,.92,2.1,.08);box(g,creme,3.5,2.13,D/2+.03,1.06,.09,.12);box(g,0x9fd2dc,3.5,1.55,D/2+.07,.5,.6,.02)
 cyl(g,ambar,3.17,1,D/2+.09,.035,.05,10).rotation.x=pi/2
 for(let i=0;i<9;i++)box(g,junta,2.75,.25+i*.24,D/2+.004,3.42,.02,.012)
 // Cobertura em dente de serra, com vidro voltado para o norte.
 for(let i=0;i<4;i++){
   const v=group(g,0,H,-D/2+(i+.5)*D/4);v.rotation.y=pi/2
   section(s,v,[[-D/8,0],[D/8,0],[D/8,.95]],W+.2,i%2?0x7d8d97:0x8b9aa3)
   box(g,0x8ccadb,0,H+.48,-D/2+i*D/4-.02,W-.5,.7,.03,.55)
   for(let k=0;k<=6;k++)box(g,creme,(k-3)*1.4,H+.48,-D/2+i*D/4-.03,.05,.8,.05)
 }
 wall('cobertura',0,H,0,W+.2,D,.95)
 box(g,creme,0,H-.02,0,W+.3,.12,D+.2)
 for(const [i,x] of [-2.6,-.4,1.8].entries()){
   const y=H+.4
   cyl(g,0xb4472f,x,y+1.9,-2.3,.5,4,14,.7)
   for(let k=0;k<3;k++)cyl(g,k%2?0xb4472f:creme,x,y+2.6+k*.42,-2.3,.44-k*.018,.42,14,.97)
   cyl(g,aco,x,y+3.95,-2.3,.4,.16,14)
   const nuvem=group(g,x,y+4.2,-2.3)
   for(let k=0;k<4;k++){
     const puff=s.orb(nuvem,0xf4f6f5,0,0,0,.3,.26,.3,1,.55)
     s.move(puff,(o,t)=>{const u=(t*.23+k/4+i*.13)%1;o.position.set(u*1.1+.12*Math.sin(9*u),u*2.4,.2*u);o.scale.setScalar(.16+.5*u*(1.25-u))})
   }
 }
 // Linha: prensa, esteira e caixas que atravessam a prensa e saem fechadas.
 const y=.86,x0=-4.3,x1=4.3,z=-1.7
 solid('esteira',aco,(x0+x1)/2,y/2,z,x1-x0,y,.92,false)
 box(g,aco,(x0+x1)/2,y-.08,z,x1-x0,.16,.9);box(g,0x2b3238,(x0+x1)/2,y+.005,z,x1-x0-.05,.02,.74)
 for(let i=0;i<10;i++)for(const a of [-1,1])bar(g,ambar,[x0+.25+i*.9,0,z+a*.4],[x0+.25+i*.9,y-.1,z+a*.4],.04)
 for(let i=0;i<27;i++)cyl(g,claro,x0+.2+i*.315,y-.02,z,.045,.86,8).rotation.x=pi/2
 solid('prensa',azul,0,1.5,z-.05,1.3,3,1.25,false)
 for(const a of [-1,1])box(g,azul,a*.55,1.3,z-.05,.2,2.6,1.2)
 box(g,azul,0,2.55,z-.05,1.34,.6,1.26);box(g,ambar,0,2.3,z+.6,1.3,.1,.04)
 const pistao=group(g,0,2,z)
 box(pistao,claro,0,-.1,0,.8,.14,.66);cyl(pistao,claro,0,.2,0,.09,.5,12)
 const ritmo=.5,passo=1.3,N=6
 s.move(pistao,(o,t)=>{const u=(t*ritmo)%1;o.position.y=2-.5*Math.max(0,Math.sin(pi*Math.min(1,u/.42)))**2})
 const curso=t=>{const k=Math.floor(t*ritmo),u=(t*ritmo)%1,e=Math.max(0,Math.min(1,(u-.44)/.5));return (k+e*e*(3-2*e))*passo}
 for(let i=0;i<N;i++){
   const caixa=group(g,0,y+.02,z)
   box(caixa,0xc99557,0,.17,0,.5,.34,.42)
   const tampa=group(caixa,0,.345,0);box(tampa,0xdcae72,0,0,0,.51,.02,.43);box(tampa,ambar,0,.012,0,.09,.008,.435)
   const abas=group(caixa,0,.34,0)
   for(const a of [-1,1])box(abas,0xdcae72,a*.33,.09,0,.2,.018,.42).rotation.z=a*.9
   // Entra e sai dentro dos túneis das pontas, onde o ciclo recomeça sem salto visível.
   const x=t=>-3*passo+(i*passo+curso(t))%(N*passo)
   const fechada=t=>x(t)>.01||Math.abs(x(t))<=.01&&(t*ritmo)%1>.21
   s.move(caixa,(o,t)=>{o.position.x=x(t)})
   s.move(tampa,(o,t)=>{o.scale.setScalar(fechada(t)?1:.0001)})
   s.move(abas,(o,t)=>{o.scale.setScalar(fechada(t)?.0001:1)})
 }
 for(const a of [-1,1]){
   for(const b of [-1,1])box(g,azul,a*3.81,y+.32,z+b*.42,1,.68,.08)
   box(g,azul,a*3.81,y+.68,z,1,.08,.92)
   for(let k=0;k<4;k++)box(g,k%2?ambar:aco,a*3.3,y+.68,z+(k-1.5)*.23,.03,.09,.23)
 }
 // Painel, paletes empilhados e faixa de segurança no piso.
 solid('painel',claro,-3.75,.75,1.3,.5,1.5,.7,false)
 box(g,claro,-3.75,.62,1.3,.5,1.24,.7);box(g,aco,-3.68,1.36,1.3,.4,.3,.66).rotation.z=-.4
 for(let i=0;i<6;i++)lamp(s.orb(g,[0xe4502f,0x4fb866,ambar][i%3],-3.51,1.4,1.06+i*.096,.028),[0xff3a12,0x3bd06a,0xffb52e][i%3],.8)
 for(let k=0;k<2;k++){
   const px=2.2+k*1.35,pz=1.2
   solid('palete'+k,0xc99557,px,.62,pz,1.1,1.24,1,false)
   for(let i=0;i<3;i++)box(g,0x9b6a3c,px,.05,pz+(i-1)*.42,1.1,.1,.12);box(g,0xb88249,px,.12,pz,1.12,.04,1.02)
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let l=0;l<3-k;l++){
     box(g,(i+j+l)%2?0xc99557:0xd3a165,px+(i-.5)*.53,.31+l*.35,pz+(j-.5)*.47,.51,.34,.45)
     box(g,ambar,px+(i-.5)*.53,.483+l*.35,pz+(j-.5)*.47,.08,.006,.452)
   }
 }
 for(const zf of [-.85,2.7])box(g,ambar,0,.013,zf,7.6,.008,.09)
 for(const x of [-2.4,0,2.4]){
   bar(g,aco,[x,H-.05,.4],[x,2.95,.4],.018)
   lamp(cyl(g,0xffe6b2,x,2.86,.4,.24,.05,14),0xffd98e,.95);cyl(g,aco,x,2.95,.4,.3,.14,14,.35)
 }
 return {passagem:[[-.8,0,4.6],[-.8,0,.3],[1,0,.3],[-2.6,0,.3]]}
}

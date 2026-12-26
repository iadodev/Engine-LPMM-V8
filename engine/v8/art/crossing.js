import {group,pi,seed,tree,home} from '../mesh.js'
import {loft} from './forms.js'

const road=0x494652,iron=0x292731,red=0xad2e21,ivory=0xefe8d0
// Pés no passeio. O corrimão fixa as mãos, o olhar acompanha a proa.
function observer(s,g){
 const p=group(g,-.388,.067,.571),skin=0xc88551,hair=0x362228,shirt=0xf3b331
 const {box,orb,bar}=s
 for(const a of [-1,1]){
   const x=a*.031
   box(p,0x23263a,x,.014,.008,.046,.028,.081)
   box(p,0xf9e4cd,x,.005,.008,.048,.009,.083)
   bar(p,skin,[x,.022,0],[x,.16,0],.018,8)
   bar(p,0x243971,[x,.105,0],[x,.176,0],.029,8)
   bar(p,shirt,[a*.047,.257,.013],[a*.064,.2,.033],.024,8)
   bar(p,skin,[a*.064,.2,.033],[a*.065,.192,.104],.015,8)
   orb(p,skin,a*.065,.192,.105,.019,.016,.02,1)
 }
 bar(p,shirt,[0,.153,0],[0,.274,.018],.058,9)
 bar(p,skin,[0,.263,.02],[0,.304,.028],.026,8)
 const head=group(p,0,.324,.031)
 orb(head,skin,0,0,0,.055,.061,.053,2)
 orb(head,hair,0,.033,-.009,.059,.038,.061,2)
 for(let j=-2;j<=2;j++)orb(head,hair,j*.02,.034,.032-.003*j*j,.019,.019,.018,1)
 for(const a of [-1,1]){
   orb(head,skin,a*.053,0,0,.01,.013,.009)
   orb(head,0x231b17,a*.019,.001,.049,.005,.008,.005)
 }
 orb(head,skin,0,-.009,.054,.008,.008,.008)
 box(head,0x762f26,0,-.023,.048,.019,.004,.004)
 s.move(head,(o,t,u)=>{
   o.rotation.order='YXZ'
   o.rotation.y=.13+1.19*u*u*(3-2*u)
   o.rotation.x=.21+.28*Math.sin(pi*u)
 })
}
function suspension(s,g,span){
 const {bar,box}=s
 box(g,road,0,-.046,0,19.441,.126,1.37)
 for(let j=-18;j<=18;j++)box(g,ivory,j*.504,.023,0,.286,.009,.02)
 for(const a of [-1,1]){
   const z=.676*a
   box(g,0x997f67,0,-.047,z,19.443,.108,.024)
   box(g,0xb0a69d,0,.036,z,19.443,.06,.144)
   for(const y of [.162,.25])box(g,iron,0,y,z,19.443,.017,.021)
   for(let j=-36;j<=36;j++)box(g,iron,j*.261,.141,z,.014,.248,.019)
   for(const x of [-span,span]){
     box(g,red,x,.228,z,.183,4.207,.174)
     box(g,iron,x,2.391,z,.254,.092,.226)
     box(g,0xb2a58a,x,-1.142,z,.367,.621,.422)
   }
   const cable=x=>[x,.608+1.788*(x/span)**2,z]
   const samples=Array.from({length:37},(_,j)=>cable(span*(j-18)/18))
   s.arc(g,iron,samples,.021)
   for(const [x,y] of samples)bar(g,iron,[x,.244,z],[x,y,z],.008)
   for(const k of [-1,1])bar(g,iron,[k*span,2.396,z],[k*7.371,.023,z],.022)
 }
 for(const x of [-span,span]){
   for(const y of [1.487,2.264])box(g,red,x,y,0,.18,.174,1.51)
   box(g,0x393136,x,-.149,0,.194,.131,1.448)
 }
 observer(s,g)
}
function barge(s,g){
 const {box,orb}=s
 const ring=(y,h)=>[[-1.687,y,.557],[1.112,y,.557],[1.467*h,y,.489],[1.679*h,y,.261],[1.679*h,y,-.261],[1.467*h,y,-.489],[1.112,y,-.557],[-1.687,y,-.557]]
 loft(s,g,'chata-casco',0x98251e,[ring(-.168,.899),ring(.116,1)])
 loft(s,g,'chata-borda',0x282224,[ring(.117,1),ring(.207,1)])
 box(g,0x554838,-.44,.212,0,2.43,.022,1.027)
 box(g,ivory,-1.152,.31,0,.604,.188,.843)
 box(g,0xada595,-1.152,.417,0,.677,.035,.898)
 for(let i=-2;i<=2;i++)box(g,0x283531,-1.144+i*.105,.36,.426,.086,.061,.023)
 for(const a of [-1,1])for(let j=0;j<5;j++){
   const x=-1.513+j*.517
   s.cyl(g,0x1d1d20,x,.097,.565*a,.065,.041,9).rotation.x=pi/2
 }
 orb(g,0xac905c,.48,.231,0,.832,.41,.456,3)
 for(let i=0;i<29;i++){
   const phase=i*.449
   const crest=orb(g,0xd2eee3,0,0,0,.032,.017,.016)
   s.move(crest,(o,t)=>{
     const u=(phase+t*.321)%1
     o.position.set(1.378-u*3.621,-.092+.007*Math.sin(i+5*t),(i%2?1:-1)*(.535+u*.347))
   })
 }
}
export function riverCrossing(s,g,{span=3.145}={}){
 if(!(span>=2&&span<=4))throw Error('Meio vão fora da faixa de 2 a 4')
 const {box,orb}=s,r=seed(836)
 // Céu do vale na direção oposta à câmera. O fundo da praia fica atrás da serra.
 for(let j=0;j<88;j++){
   const c=(Math.max(28,93-j)<<16)+(Math.max(70,151-j)<<8)+Math.max(130,217-j)
   s.box(g,c,8,-.875+j*.32,-14,74,.322,.01)
 }
 box(g,0x255471,0,-1.076,0,13,.184,28)
 for(let i=0;i<128;i++){
   const x=r()*10-5,z=r()*13-7
   orb(g,i%3?0x3174a1:0x518caf,x,-.982,z,.031,.005,.219+.347*r())
 }
 for(let j=0;j<18;j++){
   const x=j*2.34-20
   orb(g,j%2?0x77a249:0x87b051,x,-1.299,-9.713,4.01,1.86+.66*r(),3.211,2)
   for(let k=0;k<5;k++)tree(s,g,x-.926+1.748*r(),.334+.251*r(),-7.993+r(),.356+.337*r(),0x336d33)
 }
 for(const a of [-1,1]){
   box(g,0x9d7e50,a*8.638,-.815,0,10,1.509,34)
   box(g,0x84a853,a*8.634,-.032,0,10.011,.078,34.01)
   for(let j=0;j<96;j++){
     const x=a*(3.72+r()*5),z=r()*13-8
     if(Math.abs(z)<.884||x>3&&x<6&&z<0&&z>-3)continue
     if(j%3===0)tree(s,g,x,0,z,.425+.533*r(),0x326832)
     else s.cyl(g,0x477837,x,.066,z,.05,.177,5,.034)
   }
 }
 home(s,g,4.473,0,-2.456,1.285,.752,1.38,0xe2ac9e)
 const cottage=group(g,-7.035,0,1.72)
 cottage.rotation.y=pi*.64
 home(s,cottage,0,0,0,1.13,.667,1.14,0xe2b2b0)
 // O contracampo vê o fim do tabuleiro. A pista segue pelo vale até a curva.
 box(g,0x789d52,-19.45,-.192,0,12.34,.384,28)
 const end=19.441/2
 box(g,road,-end-6,-.046,0,12,.126,1.37)
 for(let j=19;j<=42;j++)box(g,ivory,-j*.504,.023,0,.286,.009,.02)
 for(const a of [-1,1])box(g,ivory,-end-6,.021,.624*a,12,.006,.018)
 const grove=seed(823)
 for(let j=-6;j<=6;j++){
   const z=j*2.86
   orb(g,j%2?0x87b44f:0x71a844,-22.997,-.645,z,2,1.53+grove()*1.62,4.238,2)
   if(j!==0)orb(g,0x83b446,-12.79,-.791,z*1.38,5.416,1.3+grove()*.646,2.69,2)
 }
 for(let j=0;j<93;j++){
   const z=(j%2?1:-1)*(1+8*grove())
   tree(s,g,-9.52-grove()*11.4,.005,z,.26+.754*grove(),j%3?0x346f37:0x668941)
 }
 for(let j=-4;j<6;j++)orb(g,ivory,j*3.78,4.373+r()*.879,-5.836,.37+r()*.406,.28+r()*.376,.53,1)
 orb(g,0x83b64b,-4.741,-1.417,5.047,2.89,.582,3.92,3)
 for(let i=0;i<42;i++){
   const x=-3.457+r()*1.262,z=1.651+r()*4
   orb(g,0x87b047,x,-1.338,z,.544,.537,.811)
   if(i%4===0)orb(g,0x797472,x,-.799,z,.156,.142,.213)
   else s.cyl(g,0x476b2a,x,-.778,z,.041,.219,5,.03)
 }
 suspension(s,g,span)
 const boat=group(g)
 barge(s,boat)
 boat.rotation.y=-1.035
 s.move(boat,(o,t,u)=>o.position.set(-.764+.829*u,-.896+.008*Math.sin(t*3),-.311+1.418*u))
}

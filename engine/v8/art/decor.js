import {tabby} from './pets.js'
import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
const linen=0xf0e7d5,teak=0x804833,oak=0xad7446,slate=0x26353d,leaf=0x3d8159
function vase(s,g,x,y,z,size){
 const p=group(g,x,y,z)
 p.scale.setScalar(size)
 s.cyl(p,0xc36641,0,.118,0,.134,.231,12,1.209)
 s.cyl(p,0x41241b,0,.231,0,.144,.019,12)
 for(let i=0;i<9;i++){
   const a=group(p);a.rotation.y=i*2.4
   const h=.26+(i%4)*.079
   s.bar(a,leaf,[0,.175,0],[.157,h+.067,0],.013,6)
   s.orb(a,i%2?leaf:0x8aa348,.17,h+.069,0,.065,.14,.059).rotation.z=-.399-i%3*.46
 }
}
function print(s,g,x,y,z,w,h,c){
 const p=group(g,x,y,z)
 p.scale.set(w,h,1)
 s.box(p,teak,0,0,0,1.056,1.051,.054)
 s.box(p,linen,0,0,.029,1,1,.019)
 s.box(p,c,0,.026,.041,.909,.862,.019)
 s.cyl(p,0xffbf55,.148,.167,.064,.154,.017,17).rotation.x=pi/2
 for(let i=0;i<3;i++)s.orb(p,[0x316669,0x244657,0x224346][i],-.242+i*.241,-.24,.081+.022*i,.218,.116+.091*(i%2),.024)
 s.box(p,0x438996,0,-.345,.155,.916,.177,.023)
}
// Detalhes com escala em metros. A decoração mantém o caminho da escada livre.
export function furnish(s,g){
 const {box,cyl,orb}=s
 const upper=group(g,0,3.048,0)
 const pet=group(upper,1.963,.767,-1.86)
 pet.rotation.y=-.416
 tabby(s,pet)
 const board=group(g,.453,1.009,-4.132)
 box(board,oak,0,0,0,.649,.033,.409)
 for(const k of [-1,0,1]){
   const x=k*.159
   orb(board,k===0?0x99af34:0xd94528,x,.094,k%2*.047,.083,.087,.087,1)
   s.bar(board,teak,[x,.161,k%2*.047],[x+.019,.212,k%2*.047],.005)
   orb(board,leaf,x+.038,.197,k%2*.047,.032,.017,.016).rotation.z=.313
 }
 for(let j=0;j<25;j++)box(upper,j%2?teak:oak,.006+j*.182,1.257,-4.54,.125,2.532,.136)
 print(s,upper,1.882,1.784,-4.378,1.017,.873,0xdb9067)
 print(s,upper,3.093,1.784,-4.378,.963,.873,0x5d9c9c)
 box(upper,0xdbba8f,2.207,.009,-1.989,3.307,.02,2.795)
 for(let i=0;i<6;i++)box(upper,0xc2a27c,2.147,.024,-.755-i*.048,3.168,.012,.021)
 for(const k of [-1,1]){
   orb(upper,linen,2.26+k*.46,.751,-3.205,.431,.165,.324,1)
   s.rounded(upper,0xc8854d,2.26+k*.324,.816,-2.91,.536,.356,.181).rotation.x=-.283
   cyl(upper,slate,2.26+k*1.434,.636,-3.44,.053,.257,12)
   for(const y of [.296,.467])box(upper,teak,2.26+k*1.434,y,-3.133,.442,.032,.013)
 }
 s.rounded(upper,0xe1c9a3,2.26,.734,-1.752,2.178,.064,.496)
 for(let j=-5;j<=5;j++)box(upper,j%3?0xc1946a:0x946847,2.26+j*.182,.768,-1.752,.024,.008,.417)
 for(const k of [-1,1])box(upper,0xe1c9a3,2.26+k*1.062,.548,-1.752,.069,.378,.496)
 vase(s,upper,4.063,.009,-1.244,1.947)
 for(let j=0;j<7;j++)box(upper,j%2?0xb78252:0x925730,4.431,1.274,-2.988+j*.382,.382,2.482,.366)
 for(let j=0;j<3;j++)box(upper,slate,4.206,1.18,-2.624+j*.722,.067,.5,.04)
 for(let j=-13;j<=13;j++){
   const x=2.26+j*.076
   s.bar(upper,0xd9b681,[x,.746,-1.537],[x+.017,.713,-1.446],.01,5)
 }
 for(const k of [-1,1]){
   const table=group(upper,2.26+k*1.423,.571,-3.275)
   box(table,k<0?0x923931:0x414a4d,0,0,0,.27,.055,.19)
   box(table,linen,0,.004,.01,.263,.032,.193)
 }
 for(let j=0;j<7;j++)box(upper,j%2?0x905138:0x965c39,2.337,2.635,-.609-j*.581,4.65,.056,.552)
 // Cozinha e sala
 const right=group(g,4.618,0,-1.914);right.rotation.y=-pi/2
 print(s,right,0,1.621,0,1.75,1.124,0xcc7352)
 vase(s,g,3.671,0,-.869,2.287)
 vase(s,g,1.362,.996,-4.227,.799)
 for(let i=0;i<4;i++){
   box(g,oak,-.787+i*.612,1.764,-4.461,.599,.739,.276)
   box(g,slate,-.787+i*.612,1.456,-4.311,.13,.024,.034)
 }
 box(g,0x82928d,-1.657,1.056,-4.167,.843,2.105,.741)
 for(const y of [.745,1.671])box(g,slate,-1.957,y,-3.765,.043,.515,.048)
 box(g,slate,-1.657,1.321,-3.786,.832,.037,.027)
 box(g,0x587677,.627,.504,-.667,.289,.027,.21).rotation.y=.376
 cyl(g,linen,.932,.549,-.778,.067,.154,12)
 cyl(g,0x502a1e,.932,.626,-.778,.061,.011,12)
 for(const x of [-.861,-.67,1.028]){
   cyl(g,0xe3d2b1,x,1.139,-4.357,.061,.243,10)
   cyl(g,teak,x,1.271,-4.357,.064,.037,10)
 }
 for(let j=0;j<8;j++)box(g,j%2?0xba9c6a:0xe1c8a4,.492+j*.269,.042,-.142,.099,.014,.074)
 for(let j=0;j<3;j++)box(g,oak,4.276-j*.51,2.649,-2.421,.129,.154,4.196)
 // Abrigo de veículo no vão do portão.
 for(const x of [-5.034,-1.841]){
   box(g,slate,x,1.303,3.718,.139,2.579,.156)
   box(g,slate,x,2.529,2.098,.174,.181,3.612)
 }
 for(let j=0;j<16;j++)box(g,teak,-3.442,2.654,.412+j*.223,3.481,.114,.136)
 for(const x of [-4.64,-2.24])lamp(box(g,linen,x,2.581,2.235,.068,.067,2.787),0xffc17a,.469)
}
// Persiana, varal, floreira, caixa d'água e antenas na comunidade.
export function hillside(s,g,i,j,h,interior=false){
 const {box,cyl,bar}=s
 const a=i<0?-1:1
 if(!interior)for(const k of [-1,1]){
   box(g,linen,k*.843,h*.262,1.526,.817,.072,.252)
   box(g,0x70443a,k*.843,h*.542,1.552,.493,.049,.063)
 }
 if(!interior)box(g,0xf7c587,.177,.827,1.495,.067,.057,.034)
 if((i+2*j)%3!==0&&(!interior||h>3.02)){
   box(g,0x6a8081,0,h*.77,1.612,2.381,.083,.761).rotation.x=.245
   for(let k=-5;k<=5;k++)box(g,k%2?0x328572:linen,k*.215,h*.832,1.63,.201,.058,.769).rotation.x=.245
 }
 if((i+j)%2===0){
   for(const y of [.727,.976,1.291])cyl(g,0x23437a,.69,h+y-(interior?.371:0),0,.506,.044,12)
   cyl(g,0x244d81,.69,h+(interior?1.132:1.494),0,.562,.095,12)
   bar(g,slate,[-.886,h+(interior?.105:.536),.617],[-.886,h+1.873,.617],.017)
   for(let k=0;k<3;k++)box(g,slate,-.886,h+1.585+k*.125,.617,.652,.023,.039)
 }else{
   if(interior&&a<0)return
   box(g,teak,-a*1.111,h*.41,1.593,.47,.382,.339)
   for(let k=0;k<3;k++)s.orb(g,leaf,-a*1.111+.098*(k-1),h*.41+.213,1.603,.123,.134,.135)
 }
}
export function laundry(s,g){
 for(const j of [1,3,4]){
   const y=1.45*(5-j)+3.656,z=j*4-8.7
   for(const a of [-1,1])s.bar(g,slate,[a*2.603,y-1.794,z],[a*2.603,y+.104,z],.03)
   s.arc(g,slate,[[-2.603,y,z],[0,y-.387,z],[2.603,y,z]],.016)
   for(let i=-3;i<=3;i++){
     const p=group(g,i*.584,y-.621+Math.abs(i)*.083,z+(i&1)*.0045)
     p.rotation.z=Math.sign(i)*.131
     const c=[0xa64233,0xf1b448,linen,0x55878f][(j+i+4)%4]
     s.box(p,c,0,0,0,.388,.495,.045)
     for(const k of [-1,1])s.box(p,c,k*.223,.163,0,.132,.166,.05)
   }
 }
 for(let j=0;j<6;j++){
   const y=1.45*(5-j),z=j*4-10
   for(const a of [-1,1]){
     s.bar(g,slate,[a*.974,y+2.272,z-1.767],[a*.974,y+.931,z+1.872],.043)
     for(const k of [-1,1])s.bar(g,slate,[a*.974,y+.647-k*.653,z+k*1.707],[a*.974,y+1.612-k*.653,z+k*1.707],.031)
   }
 }
}

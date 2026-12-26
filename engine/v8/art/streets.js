import {undergrowth} from './undergrowth.js'
import {plant} from './botany.js'
import {product} from './pantry.js'
import {printMark} from './signage.js'
import {lamp} from './forms.js'
const charcoal={finish8:true,color:0x20393b,roughness:.35,metalness:.42},wood=0x98502d,honey=0xb9713c,paper=0xffe6b5,pine=0x12514c
function parkSeat(s,g){
 for(const x of [-.715,.715]){
   s.arc(g,charcoal,[[x,.026,.26],[x,.399,.176],[x,.402,-.24],[x,.03,-.296]],.043)
   s.bar(g,charcoal,[x,.387,-.215],[x,.932,-.337],.029)
   s.arc(g,charcoal,[[x,.389,.206],[x,.613,.16],[x,.61,-.27]],.027)
   for(const z of [-.29,.259])s.box(g,charcoal,x,.015,z,.145,.03,.121)
 }
 for(let i=0;i<8;i++){
   const back=i>=5,x=back?-.24-(i-5)*.033:i*.112-.213,y=back?.589+(i-5)*.138:.451
   const z=back?x+.042:x
   const m=s.rounded(g,[honey,wood,0xaa6235][i%3],0,y,z,1.808,back?.115:.054,back?.052:.098,.009)
   if(back)m.rotation.x=-.224
   for(const a of [-1,1])s.orb(g,charcoal,a*.715,y+(back?0:.029),z+(back?.028:0),.011)
 }
}
function gardenLamp(s,g){
 const brass=0xbc8a46
 for(const [y,r,h,c] of [[.05,.154,.1,charcoal],[.242,.102,.32,charcoal],[.434,.113,.07,brass],[1.439,.06,1.956,charcoal],[2.44,.142,.07,charcoal],[2.499,.188,.055,brass],[2.958,.23,.062,charcoal]]){
   s.cyl(g,c,0,y,0,r,h,10)
 }
 lamp(s.cyl(g,paper,0,2.72,0,.149,.39,8,1.29),0xffce79,.45)
 for(let j=0;j<4;j++){
   const x=j%2?1:-1,z=j<2?1:-1
   s.bar(g,charcoal,[x*.112,2.503,z*.112],[x*.146,2.966,z*.146],.013)
 }
 s.cyl(g,charcoal,0,3.067,0,.267,.164,8,.135)
 s.orb(g,brass,0,3.188,0,.056)
}
function bollard(s,g){
 s.cyl(g,charcoal,0,.064,0,.145,.128,10,.777)
 s.cyl(g,charcoal,0,.449,0,.085,.678,10,.838)
 s.cyl(g,paper,0,.69,0,.079,.058,10)
 s.orb(g,charcoal,0,.785,0,.078,.064,.078,1)
}
function crate(s,p){
 for(let i=0;i<6;i++)s.box(p,honey,i*.087-.218,.012,0,.082,.024,.355)
 for(const x of [-.237,.237])for(const z of [-.153,.153])s.box(p,wood,x,.107,z,.041,.21,.038)
 for(const a of [-1,1])for(let j=0;j<3;j++){
   const y=.055+j*.061
   s.box(p,j===1?wood:honey,0,y,.183*a,.557,.051,.02)
   if(j===2)for(const k of [-1,1])s.box(p,honey,a*.268,y,k*.119,.02,.05,.109)
   else s.box(p,honey,.268*a,y,0,.02,.052,.361)
   for(const k of [-1,1])s.cyl(p,charcoal,k*.236,y,.195*a,.004,.008,6).rotation.x=Math.PI/2
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const a=s.group(p,(i-2)*.099,.114,(j-1)*.112)
   product(s,a,['maca','maca_verde','laranja'][j],{detail:true})
   a.rotation.y=j*2.34+i
   if(i<4&&j<2)product(s,s.group(p,(i-1.5)*.099,.184,(j-.5)*.111),j?'pera':'maca',{detail:true})
 }
}
function shelving(s,g){
 const {box,group}=s
 box(g,pine,0,1.162,-.226,2.49,2.31,.056)
 for(let i=-10;i<=10;i++)box(g,0x1a6358,i*.117,1.165,-.182,.103,2.284,.044)
 for(let k=-1;k<=1;k++)box(g,wood,k*1.21,1.164,.017,.058,2.328,.449)
 const stock=['cafeMoido','chaVerde','geleiaAmora','melFlorada','caixa_cereal','granola','garrafa_suco','azeite','garrafa_agua','caixa_leite']
 for(let j=0;j<5;j++){
   const y=.172+j*.377
   box(g,honey,0,y,.027,2.413,.045,.437)
   box(g,wood,0,y,.248,2.429,.065,.018)
   lamp(box(g,paper,0,y-.041,.155,2.358,.008,.058),0xffd087,.38)
   for(const k of [-1,1]){
     const id=stock[j*2+(k+1)/2],num=[8,9,10,10,5,7,10,10,10,10][j*2+(k+1)/2]
     for(let i=0;i<num;i++){
       const p=group(g,k*.606+((i+.5)/num-.5)*1.12,y+.023,.086+.024*Math.sin(i))
       p.rotation.y=Math.sin(i*1.715)*.098
       product(s,p,id,{detail:true})
     }
     box(g,paper,.611*k,y,.264,.157,.068,.011)
     printMark(s,g,['7,50','8,90','9,80','5,30','4,60'][j],inkColor,.611*k,y,.271,.116)
   }
 }
 box(g,wood,0,2.16,.019,2.566,.386,.475)
 box(g,pine,0,2.16,.265,2.405,.314,.023)
 printMark(s,g,'MERCEARIA',paper,0,2.159,.283,1.729,.3)
 for(const k of [-1,1])s.orb(g,0xf39d2e,k*.994,2.163,.28,.069,.069,.013,1)
}
const inkColor=0x282f38
function countertop(s,g){
 const {box,cyl,group}=s
 box(g,0x174744,0,1,-1.44,7,4,.074)
 box(g,0x703d25,0,-.119,0,6,.14,5)
 for(let j=-13;j<=13;j++)box(g,[0x95542f,0xa6653c,0x9c5830][(j+15)%3],0,-.026,j*.173,6,.052,.172)
 for(let i=0;i<3;i++){
   const x=[-.247,.225,0][i],z=[-.095,-.11,-.36][i],h=[.044,.087,.133][i]
   cyl(g,0x663822,x,h*.5,z,.199,h,32)
   cyl(g,0xe6b56e,x,h-.007,z,.202,.008,32)
   cyl(g,paper,x,h,z,.199,.008,32)
 }
 // Fundo de ripas, friso metálico e azulejos sem letreiro atrás dos rótulos.
 for(let i=-22;i<=22;i++){
   const x=i*.133
   box(g,i%2?0x1a564c:0x21584e,x,.759,-1.391,.128,1.88,.064)
   box(g,0x2b6e60,x-.057,.759,-1.354,.012,1.88,.016)
 }
 for(const y of [.072,.879,.918])box(g,0xd09853,0,y,-1.333,6,.017,.036)
 for(let i=-12;i<=12;i++){
   for(let j=0;j<4;j++){
     const x=.151*(i+j%2*.5),y=j*.075+.118
     box(g,[0x487e70,0x406e5e,0x265c50][(i+j+15)%3],x,y,-1.34,.148,.071,.024)
   }
 }
 for(const a of [-1,1]){
   const vase=group(g,a*.684,.005,-.59)
   cyl(vase,0xb45937,0,.162,0,.119,.324,12,1.36)
   cyl(vase,0xe98d4e,0,.305,0,.179,.059,12)
   for(let j=0;j<16;j++){
     const shoot=group(vase,0,.323,0)
     shoot.rotation.y=j*2.399
     const t=.362+.287*Math.sin(j*2.44)
     s.bar(shoot,0x4a7932,[0,0,0],[.233,t,0],.008,5)
     s.orb(shoot,j%2?0x59954c:0x93b447,.229,t,0,.211,.045,.073,1).rotation.z=.53
   }
 }
 for(let i=0;i<11;i++){
   const x=.237*Math.sin(i*1.68),z=.329+.036*Math.cos(i)
   s.orb(g,i%3?0x4d2b21:0x82442b,x,.006,z,.011,.006,.007,1).rotation.y=i
 }
}
function square(s,g){
 undergrowth(g,true)
 const {box,group}=s
 box(g,0x668f46,0,-.131,0,34,.198,30)
 for(let j=-7;j<=7;j++)for(let i=-3;i<=3;i++){
   box(g,[0xe6c698,0xf8d7a9,0xd7b585,0xdeb58d][(i+7*j+70)%4],i*.664,-.03,j*.686,.659,.06,.681)
 }
 for(const a of [-1,1]){
   for(let i=-6;i<=6;i++)box(g,0xcbba95,a*2.347,-.018,i*.797,.126,.116,.79)
   for(let i=0;i<6;i++)plant(s,group(g,a*3.76,-.026,3.7-i*3.56),{species:['sombra','flamboyant','manacá','ipê'][(i+1+a)%4],height:3.9+.88*Math.cos(i),seed:i+7*a})
   const seat=group(g,a*1.778,0,.34)
   seat.rotation.y=-a*1.57;parkSeat(s,seat)
   gardenLamp(s,group(g,a*2.047,0,-1.778))
   bollard(s,group(g,a*1.613,0,2.402))
 }
 const well=group(g,0,0,-3.732)
 for(const [y,r,h,c] of [[.097,1.59,.194,0xb98c6c],[.226,1.43,.185,0xffdeb0],[.336,1.33,.042,0x40a9b5],[.541,.186,.647,0xebc69c],[.873,.702,.166,paper],[1.04,.105,.383,0xeccda1],[1.231,.326,.106,paper]]){
   s.cyl(well,c,0,y,0,r,h,20)
 }
 s.orb(well,0x986041,0,1.39,0,.143,.15,.143,1)
 for(let i=0;i<12;i++){
   const arm=group(well)
   arm.rotation.y=2*Math.PI*i/12
   s.arc(arm,0x69c6c6,[[.619,.953,0],[.731,.968,0],[.807,.899,0],[.897,.691,0],[.959,.356,0]],.018,5)
 }
 for(let j=-2;j<=2;j++)plant(s,group(g,j*2.725,0,-7.336),{species:j%2?'sombra':'quaresmeira',height:3+Math.sin(j),seed:11+j})
 for(let i=-4;i<5;i++)s.orb(g,0x589246,i*3.2,-.52,-12,4,2+Math.sin(i),4,2)
}
function pisoJardim(s,g){
 s.box(g,0x759546,0,-.124,0,38,.248,34)
 undergrowth(g)
 for(let i=0;i<14;i++)s.orb(g,0x5d833d,i*2.1-14,-.464,-11,4,2.171+Math.cos(i),3,2)
 for(let i=0;i<14;i++)for(const a of [-1,1])s.box(g,0xd9b880,a*.584,0,1.026+i*.572,1.147,.036,.553)
}
function pisoEmporio(s,g){
 s.box(g,0xc69469,0,-.1,0,12,.2,12)
 s.box(g,0x22625b,0,1.2,-.4,12.01,5,.215)
 for(let i=-7;i<=7;i++)s.box(g,0xb07342,i*.434,-.012,0,.019,.026,10)
 for(let j=-2;j<=2;j++)if(j)shelving(s,s.group(g,j*2.58,0,0))
}
export const streetFurniture={pisoJardim,pisoEmporio,bancoRipado:parkSeat,lampiaoPraca:gardenLamp,balizadorBollard:bollard,caixoteHorta:crate,estanteEmporio:shelving,bancadaMadeira:countertop,alameda:square}

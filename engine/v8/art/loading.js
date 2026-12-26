import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
const iron=0x33495a,yellow=0xffb31a,milk=0xfff1d5
// Origem no tablado. O plano tangente superior dos roletes define o suporte físico.
export const conveyor={at:[14.361,.718,56.623],height:1.989,length:2.936,width:.61}
export function rollers(s,g,{speed=3.033}={}){
 const {height:h,length:L,width:w}=conveyor
 const {box,bar,cyl}=s
 for(const a of [-1,1]){
   const z=(w*.5+.047)*a
   for(const x of [-1.367,-.064,1.351]){
     box(g,iron,x,(h-.11)/2,z*1.316,.097,h-.11,.094)
     box(g,iron,x,.051,z*1.316,.217,.1,.19)
     bar(g,iron,[x-.086,h-.092,z],[x,h-.271,z*1.316],.044)
     for(let i=0;i<4;i++)box(g,yellow,x,.48+i*.232,z*1.316,.102,.077,.1)
   }
   box(g,yellow,0,h-.105,z,L,.168,.094)
   for(let k=-1;k<2;k++){
     const x=k*.864
     for(const d of [-1,1])bar(g,iron,[x-.092,h-.106+d*.049,.405*a],[x+.028,h-.106,.405*a],.016)
     for(const d of [-1,1])cyl(g,milk,x+d*.221,h-.108,.404*a,.022,.017,7).rotation.x=pi/2
   }
 }
 const r=L/32-.002
 for(let j=0;j<16;j++){
   const x=-L/2+(j+.5)*L/16
   const roll=group(g,x,h-r,0)
   cyl(roll,0x92a8ac,0,0,0,r,w,12).rotation.x=pi/2
   box(roll,iron,0,0,0,.014,r*2+.0004,w-.012)
   s.move(roll,(o,t)=>o.rotation.z=-t*speed/r)
 }
 const lampPost=group(g,1.298,h,-.437)
 cyl(lampPost,iron,0,.295,0,.032,.78)
 cyl(lampPost,iron,0,.684,0,.114,.125)
 lamp(cyl(lampPost,0xf58422,0,.822,0,.094,.16,9,.822),0xffca67,1)
}
export function uniform(s,j){
 const {box,cyl,bar}=s,ink=0x214050,white=0xfff6dc
 box(j.chest,ink,0,.151,.134,.019,.29,.011)
 for(const a of [-1,1]){
   const hand=j['hand'+(a===1?'L':'R')]
   const glove=group(hand,0,-.035,0)
   glove.name='Luva de carga'
   s.rounded(glove,ink,0,0,0,.133,.135,.159,.039)
   for(let k=0;k<4;k++){
     s.rounded(glove,0x27383b,-.009*a,-.059,-.047+.036*k,.118,.043,.031,.014)
     box(glove,white,.046*a,-.056,-.047+.036*k,.011,.023,.012)
   }
   s.orb(glove,ink,.014*a,.024,.079,.047,.039,.071,1)
   box(glove,0xe59b31,.068*a,.006,0,.011,.048,.109)
   cyl(hand,ink,0,.056,0,.066,.064,10)
   cyl(hand,0xeabe64,0,.074,0,.067,.017,10)
   box(j.chest,white,.148*a,.166,.138,.031,.251,.011)
   box(j.chest,ink,.148*a,.275,.102,.04,.021,.063)
   box(j.hips,ink,.147*a,.082,.071,.056,.063,.082)
   box(j['leg'+(a<0?'R':'L')],0x224065,a*.066,-.15,.026,.033,.143,.108)
   bar(j.head,ink,[a*.09,.282,.201],[a*.146,.263,.163],.009)
 }
 box(j.hips,ink,0,.097,0,.355,.048,.23)
 box(j.hips,0xbd9e56,0,.097,.121,.065,.042,.019)
 box(j.chest,ink,.086,.163,.153,.109,.098,.012)
 box(j.chest,white,.086,.161,.164,.092,.074,.011)
 for(let k=0;k<2;k++)box(j.chest,ink,.085,.171-.023*k,.171,.057,.011,.006)
 cyl(j.head,ink,0,.371,.211,.055,.047,10).rotation.x=pi/2
 for(const k of [-1,1])box(j.head,yellow,k*.014,.374,.242,.013,.049,.012).rotation.z=k*.526
}

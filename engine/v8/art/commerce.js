import {group,pi} from '../mesh.js'
import {lamp,sculpture} from './forms.js'
const sand=0xffe9c1,gold=0xcf9945,milk=0xf0e6d8,ink=0x26323d,wood=0x90573d
function bag(s,g,x,y,z,c){
 const a=group(g,x,y,z)
 s.rounded(a,c,0,.134,0,.327,.254,.15)
 s.rounded(a,wood,0,.211,.072,.335,.11,.033)
 s.box(a,gold,0,.166,.102,.061,.062,.023)
 for(const k of [-1,1])s.arc(a,ink,[[-.103,.238,k*.046],[-.071,.384,k*.046],[0,.415,k*.046],[.071,.384,k*.046],[.103,.238,k*.046]],.012)
}
function form(s,g,c,skirt){
 const {orb,bar,cyl}=s
 cyl(g,gold,0,.035,0,.334,.06,18)
 for(const a of [-1,1]){
   const x=a*.105,z=a*.089
   bar(g,skirt?milk:ink,[x,.148,z],[a*.076,.924,0],skirt?.057:.09)
   orb(g,wood,x,.12,z+.041,.078,.07,.16,1)
   s.arc(g,milk,[[a*.219,1.397,0],[.306*a,1.077,.046],[.277*a,.838,.129]],.053)
   bar(g,c,[a*.198,1.379,0],[a*.271,1.204,.022],.097)
   orb(g,milk,a*.272,.823,.129,.054,.083,.048,1)
 }
 sculpture(s,g,'blusa',c,[[.873,.222,.15],[1.066,.161,.119],[1.293,.209,.153],[1.412,.243,.115],[1.473,.091,.092]],14)
 if(skirt)sculpture(s,g,'bainha',gold,[[.566,.356,.301],[.602,.344,.291]],22,.053)
 if(skirt)sculpture(s,g,'saia',c,[[.564,.354,.299],[.971,.222,.165],[1.067,.164,.121]],22,.053)
 cyl(g,wood,0,1.072,0,.179,.057,14).scale.z=.143
 s.box(g,gold,0,1.074,.142,.072,.051,.029)
 cyl(g,milk,0,1.517,0,.074,.176,9)
 orb(g,milk,0,1.704,.007,.126,.181,.139,1)
 if(skirt){
   cyl(g,0xd9b981,0,1.806,0,.254,.033,18)
   cyl(g,0xdbb17d,0,1.867,0,.158,.133,16,.811)
   cyl(g,wood,0,1.836,0,.16,.034,16)
   s.arc(g,gold,[[-.089,1.467,.073],[0,1.284,.164],[.089,1.467,.073]],.012)
 }else for(const k of [-1,1])s.bar(g,milk,[.104*k,1.46,.083],[0,1.293,.164],.035)
}
export function boutique(s,g,side,obstacle){
 const {box,cyl,bar}=s
 const a=group(g,side*3.116,0,2.883)
 obstacle('moda'+side,side*3.116,.997,2.883,3.08,2,1.316)
 box(a,wood,0,.116,0,3.146,.212,1.308)
 box(a,sand,0,.243,0,3.067,.048,1.283)
 const colors=side>0?[0xbf4228,0x265260]:[0x238575,0xc2792d]
 for(const k of [-1,1]){
   const p=group(a,k*.643,.264,.047*k)
   p.rotation.y=-k*.357
   form(s,p,colors[(k+1)/2],side*k<0)
   cyl(a,ink,k*.671,2.702,.203,.102,.322,10)
   lamp(cyl(a,0xffe9a6,k*.671,2.531,.203,.089,.024),0xffb453)
 }
 box(a,ink,0,2.874,.147,3.274,.113,1.723)
 for(const k of [-1,1])box(a,gold,k*1.513,1.543,-.452,.037,2.635,.077)
 cyl(a,ink,0,.549,.242,.317,.565,12)
 cyl(a,sand,0,.836,.242,.329,.034,12)
 bag(s,a,0,.858,.282,0xb35a33)
 // Arara, cabides, malhas, mesa de bolsas e prateleiras.
 const rack=group(g,3.203*side,0,-.91)
 for(const k of [-1,1]){
   box(rack,wood,1.188*k,.079,0,.233,.132,.844)
   cyl(rack,gold,1.188*k,1,0,.038,1.877)
 }
 bar(rack,gold,[-1.242,1.932,0],[1.242,1.932,0],.044)
 for(let i=0;i<10;i++){
   const a=group(rack,-1.028+.218*i,0,0)
   const c=[ink,0x2b7777,0xc9552e,sand,gold][Math.floor(i/2)]
   a.rotation.y=-1.003
   s.arc(a,wood,[[-.25,1.69,0],[0,1.838,0],[.25,1.69,0]],.019)
   cyl(a,wood,0,1.889,0,.014,.137)
   s.rounded(a,c,0,1.306,0,.424,.792,.11)
   for(let j=0;j<4;j++)cyl(a,gold,0,1.541-j*.13,.068,.012,.021,7).rotation.x=pi/2
   for(const k of [-1,1])s.rounded(a,c,k*.236,1.573,0,.187,.274,.141).rotation.z=k*.51
 }
 box(rack,wood,0,.421,1.257,2.328,.814,.745)
 box(rack,milk,0,.855,1.257,2.383,.055,.81)
 for(let j=-1;j<=1;j++)bag(s,rack,j*.67,.889,1.294,[ink,0xb34523,gold][j+1])
 for(let i=0;i<3;i++){
   box(rack,wood,0,1+i*.589,-2.519,2.73,.086,.597)
   for(let j=-2;j<=2;j++)bag(s,rack,j*.51,1.047+i*.589,-2.516,[ink,0xb34523,gold][(j+2+i)%3])
 }
}
export function services(s,g,name,a){
 const {box,cyl}=s
 if(name==='ESCOLA'){
   for(let i=0;i<4;i++){
     const p=group(g,i%2?.635:-.638,0,i>1?.676:-.68)
     box(p,wood,0,.774,0,1.063,.077,.559)
     box(p,0x2c717c,0,.464,.616,.481,.082,.468)
     box(p,0x2c717c,0,.768,.842,.487,.403,.062)
     for(const k of [-1,1])for(const z of [0,.64])box(p,ink,k*(z?.184:.412),z?.235:.387,z,.047,z?.463:.774,.211)
     box(p,milk,.18,.831,.013,.355,.041,.242)
   }
 }else if(name==='BISTRO'){
   cyl(g,wood,0,.806,0,.828,.078,24)
   cyl(g,ink,0,.413,0,.148,.79)
   for(let i=0;i<4;i++){
     const p=group(g);p.rotation.y=i*pi/2
     cyl(p,milk,0,.866,.551,.189,.031,13)
     cyl(p,wood,0,.483,1,.222,.082,12)
     cyl(p,ink,0,.237,1,.061,.477)
     box(p,wood,0,.765,1.207,.42,.55,.055)
   }
   cyl(g,gold,0,.969,0,.117,.254,9,.65)
   for(const k of [-1,0,1])s.orb(g,0xb33125,k*.111,1.156,.03,.123)
 }else{
   for(let j=-1;j<=1;j++){
     const c=name==='HOSPITAL'?0x3b9085:0x34517a
     box(g,c,j*.78,.484,0,.729,.133,.69)
     box(g,c,j*.78,.822,-.306,.718,.698,.117)
     for(const k of [-1,1])box(g,ink,j*.78+k*.261,.238,0,.048,.471,.506)
   }
   box(g,wood,0,.284,.963,1.678,.058,.523)
   for(const k of [-1,1])box(g,ink,k*.607,.157,.963,.061,.292,.351)
   box(g,milk,.28,.346,.969,.234,.066,.323)
 }
}

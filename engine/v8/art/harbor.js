import {pierEquipment,moorings,cargoSize,cargoAt} from './pier.js'
import {group,pi} from '../mesh.js'
import {extra} from '../sets/geometry.js'
import {lamp} from './forms.js'
const wood=0x9f6846,oak=0xb88055,milk=0xfff8de,red=0xce4936,metal=0x314653
function dock(s,g,count){
 const {box,cyl}=s
 for(let i=0;i<count;i++)box(g,i%3?wood:oak,0,.652,.181+.362*i,1.853,.132,.358)
 for(const a of [-1,1]){
   box(g,0x704734,a*.764,.5,.181*count,.168,.191,.361*count)
   for(let i=0;i<count;i+=5){
     cyl(g,wood,a*.834,.598,.362*i,.106,1.157,9)
     cyl(g,milk,a*.834,1.146,.362*i,.115,.137,9)
     if(i+5<count)s.arc(g,0xe1c18f,[[a*.834,1.014,.362*i],[a*.834,.829,.362*(i+2.5)],[a*.834,1.014,.362*(i+5)]],.027)
   }
 }
}
function beacon(s,p){
 const {box,cyl}=s
 for(let j=0;j<9;j++)s.orb(p,j%2?0x717475:0x697571,1.21*Math.sin(2.4*j),.402,1.296*Math.cos(2.4*j),1.155,.531,.88,1)
 cyl(p,0x7c7a70,0,.716,0,1.566,.746,12)
 for(let j=0;j<5;j++){
   const r=1.13-j*.115
   cyl(p,j%2?red:milk,0,1.543+j*.928,0,r,.928,12,(r-.115)/r)
   if(j%2)cyl(p,metal,0,1.484+j*.928,r-.049,.148,.114,12).rotation.x=pi/2
 }
 cyl(p,metal,0,5.747,0,.988,.146,14)
 for(let j=0;j<14;j++){
   const at=(i,y)=>[.911*Math.sin(i*pi/7),y,.911*Math.cos(i*pi/7)]
   s.bar(p,metal,at(j,5.789),at(j,6.249),.024)
   s.bar(p,metal,at(j,6.249),at(j+1,6.249),.024)
 }
 cyl(p,metal,0,6.183,0,.474,.802,10)
 lamp(cyl(p,0xffeecb,0,6.413,0,.491,.493,10),0xffc654,.77)
 cyl(p,red,0,6.914,0,.779,.534,12,.143)
 cyl(p,metal,0,7.381,0,.038,.482,8)
 box(p,0x443731,0,1.763,1.041,.502,1.336,.193)
}
function chair(s,g,c){
 const {box,bar}=s
 box(g,c,0,.448,-.333,.628,.067,1.226)
 box(g,c,0,.733,.472,.628,.067,.778).rotation.x=-.932
 for(const a of [-1,1]){
   bar(g,milk,[a*.323,.163,-.562],[a*.323,.525,.339],.029)
   bar(g,milk,[a*.323,.163,.353],[a*.323,.477,-.497],.029)
   box(g,milk,a*.323,.417,-.333,.045,.062,1.226)
   box(g,milk,a*.323,.719,.472,.045,.067,.791).rotation.x=-.932
 }
}
export function harbor(s,g){
 const {box}=s
 const pier=group(g,10.523,0,47.742)
 dock(s,pier,27)
 const side=group(g,11.457,0,56.642);side.rotation.y=pi/2
 dock(s,side,35)
 beacon(s,group(g,9.23,0,57.676))
 pierEquipment(s,g)
 for(const [index,x] of moorings.entries()){
   for(let i=0;i<(x<16?2:1);i++){
     const [,y,z]=cargoAt(index)
     const p=group(g,x,y-.32+i*.658,z)
     box(p,oak,0,.32,0,...cargoSize)
     for(const a of [-1,1])box(p,metal,a*.344,.324,0,.053,.642,.713)
     for(const y of [.112,.236,.36,.485])box(p,wood,0,y,.348,.882,.022,.021)
   }
   s.cyl(g,metal,x,.606,57.681,.291,.184,12).rotation.x=pi/2
   s.cyl(g,0x5a5a4c,x,.606,57.791,.149,.024,12).rotation.x=pi/2
 }
 for(const x of [11.25,20.416])extra(s,g,x,.721,56.633,1.653,x>15?milk:0xcf7c28)
 for(let j=-9;j<=9;j++){
   const x=4*j,k=j%2===0
   if(j===3)continue
   chair(s,group(g,x-.771,0,45.411),k?0x316d94:red)
   chair(s,group(g,x+.871,0,45.412),k?red:0x278f9b)
   if(j%3===0){
     box(g,0x387681,x+.24,.352,46.284,.56,.414,.316)
     box(g,milk,x+.24,.569,46.284,.589,.066,.343)
   }
 }
 for(let k=0;k<6;k++)if(k!==3)extra(s,g,-11.4+k*3.447,.148,46.528,1.54+.08*(k%3),[milk,0xd25d31,0xe49a2a][k%3]).rotation.y=.844*k
}

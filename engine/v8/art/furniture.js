import {group} from '../mesh.js'

const brass=0xdfa351,iron=0x30404c,trim=0xf8e4bb
const palette=[0x166e70,0xd85539,0x2e5084,0xeda941,0x73314e]
function feet({bar,cyl},g,x,z,h,c){
 for(const a of [-1,1])for(const b of [-1,1]){
   bar(g,c,[x*a,.015,z*b],[(x-.03)*a,h,(z-.023)*b],.027)
   cyl(g,brass,x*a,.017,z*b,.028,.034,8)
 }
}
function dining(s,g,{wood,fabric},kind){
 const chair=kind==='cadeira',table=kind==='mesa'
 const [w,d,y]=chair?[.46,.46,.46]:table?[1.5,.9,.77]:[1.3,.35,.47]
 feet(s,g,w/2-.046,d/2-.047,y-.036,wood)
 s.rounded(g,wood,0,y-.032,0,w,.064,d,.019)
 for(const a of [-1,1]){
   s.box(g,wood,0,y-.102,a*(d/2-.089),w-.137,.095,.041)
   s.box(g,brass,0,y-.113,a*(d/2-.067),w-.167,.008,.006)
   s.box(g,wood,a*(w/2-.077),y-.102,0,.033,.085,d-.172)
 }
 if(chair){
   for(const a of [-1,1])s.box(g,wood,a*.194,.708,-.188,.048,.556,.052).rotation.x=-.065
   s.rounded(g,fabric,0,.845,-.188,.382,.243,.063,.024)
   for(let i=-1;i<=1;i++)s.orb(g,brass,.107*i,.84,-.155,.011)
   s.rounded(g,wood,0,.977,-.205,.457,.046,.054,.013)
 }else{
   s.box(g,wood,0,.204,0,w-.16,.046,.044)
   for(const a of [-1,1])s.box(g,wood,a*(w/2-.07),.204,0,.046,.046,d-.095)
   for(const a of [-1,1])s.box(g,brass,a*(w/2-.053),y-.027,0,.009,.058,d-.041)
 }
}
function storage(s,g,{wood,dark,fabric},kind){
 const [w,h,d,n]=({estante:[1,1.9,.36,5],comoda:[1,.85,.45,3],criado_mudo:[.45,.5,.4,2],rack:[1.8,.5,.42,1],armario:[1.2,2,.55,1]})[kind]
 const shelf=kind==='estante',wardrobe=kind==='armario',tv=kind==='rack'
 const v=(h-.134)/n
 feet(s,g,w/2-.057,d/2-.05,.115,iron)
 s.box(g,dark,0,(h+.09)/2,-d/2+.021,w-.046,h-.134,.032)
 for(const a of [-1,1])s.box(g,wood,a*(w/2-.023),(h+.09)/2,0,.046,h-.106,d)
 for(let i=0;i<=n;i++)s.box(g,wood,0,.112+i*v,0,w-.008,.044,d)
 if(shelf){
   for(let i=0;i<n;i++){
     const dir=i%2?1:-1,y=.134+i*v
     for(let k=0;k<7;k++){
       const x=dir*(k*.046-.406),b=.179+((k+3*i)%4)*.025,z=.042-.012*(k%3)
       s.box(g,palette[(i+k)%5],x,y+b/2,z,.043,b,.188)
       s.box(g,trim,x,y+.041,z+.095,.036,.012,.004)
     }
     if(i%2===1){
       for(let k=0;k<3;k++)s.box(g,palette[(i+k)%5],.253*dir,y+.026+.052*k,.004,.23,.051,.21).rotation.y=.08*k
     }else{
       s.cyl(g,fabric,dir*.236,y+.061,0,.089,.122,10)
       s.cyl(g,brass,dir*.236,y+.139,0,.054,.046,10)
     }
   }
   return
 }
 const front=d/2
 for(let i=0;i<n;i++)for(const a of [-1,1]){
   const panel=wardrobe||tv||kind==='comoda'
   if(!panel&&a===1)continue
   const x=panel?a*w*.25:0,y=.112+(i+.5)*v
   const width=tv?.565:panel?w*.5-.051:w-.097
   const cx=tv?a*.565:x
   s.box(g,dark,cx,y,front-.023,width,v-.048,.032)
   s.box(g,wood,cx,y,front-.004,width-.018,v-.067,.021)
   if(wardrobe||tv){
     for(let k=-4;k<=4;k++)s.box(g,wood,cx+k*.05,y,front+.008,.013,v-.129,.013)
   }
   s.box(g,brass,wardrobe?a*.066:cx,y,front+.018,wardrobe?.023:Math.min(width*.39,.193),wardrobe?.32:.023,.024)
 }
 if(tv){
   s.box(g,wood,0,.286,0,.565,.031,d)
   s.box(g,iron,0,.193,.058,.425,.114,.243)
   for(let i=0;i<5;i++)s.box(g,brass,.103+i*.016,.204,.181,.008,.016,.006)
 }
}
function seating(s,g,{wood,fabric,detail},kind){
 const wide=kind==='sofa',w=wide?2.02:.86,h=wide?.8:.88,d=wide?.86:.8
 feet(s,g,w/2-.077,d/2-.063,.161,wood)
 s.rounded(g,wood,0,.17,0,w-.036,.105,d-.052,.022)
 s.rounded(g,fabric,0,(h+.345)/2,-d/2+.079,w-.04,h-.345,.153,.049)
 for(const a of [-1,1]){
   s.rounded(g,fabric,a*(w/2-.073),.392,.012,.146,.422,d-.03,.049)
   s.rounded(g,wood,a*(w/2-.073),.607,.012,.118,.034,d-.062,.012)
 }
 const n=wide?3:1,b=(w-.3)/n
 for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*b
   s.rounded(g,fabric,x,.315,.065,b-.008,.19,d-.175,.053)
   s.rounded(g,fabric,x,(h+.389)/2,-d/2+.206,b-.007,h-.413,.148,.052).rotation.x=-.149
   for(const a of [-1,1])s.orb(g,detail,x+a*b*.21,.591,-d/2+.281,.017)
   s.box(g,detail,x,.307,d/2-.022,b-.106,.011,.006)
 }
 if(wide)for(const a of [-1,1]){
   const cushion=group(g,a*.685,.569,-.043)
   cushion.rotation.set(-.24,0,-a*.23)
   s.rounded(cushion,detail,0,0,0,.305,.306,.108,.051)
   for(const u of [-1,1])s.box(cushion,trim,u*.089,0,.055,.018,.224,.005)
 }
}
function bed(s,g,{wood,fabric,detail}){
 feet(s,g,.669,.906,.186,wood)
 s.rounded(g,wood,0,.224,0,1.499,.136,1.999,.027)
 s.rounded(g,wood,0,.531,-.981,1.5,.738,.118,.032)
 for(let i=-2;i<=2;i++)s.rounded(g,fabric,i*.282,.683,-.901,.274,.336,.068,.021)
 s.rounded(g,trim,0,.389,.033,1.435,.194,1.86,.069)
 s.rounded(g,fabric,0,.488,.361,1.464,.091,1.272,.039)
 for(const a of [-1,1]){
   s.rounded(g,trim,a*.349,.55,-.624,.636,.138,.371,.068).rotation.x=.13
   s.rounded(g,detail,a*.735,.407,.361,.025,.227,1.265,.009)
 }
 s.rounded(g,detail,0,.54,-.16,1.476,.063,.227,.029)
 for(let i=0;i<4;i++)s.box(g,trim,0,.535,.646+i*.043,1.402,.005,.016)
}
const kinds={mesa:dining,banco:dining,cadeira:dining,estante:storage,armario:storage,comoda:storage,criado_mudo:storage,rack:storage,sofa:seating,poltrona:seating,cama:bed}
export const furniture=Object.fromEntries(Object.entries(kinds).flatMap(([kind,build])=>
 ['madeira','branco','preto'].map((tone,i)=>[kind+'_'+tone,(s,g,p)=>{
   const wood=p.cor,fabric=p.tecido??palette[i],detail=palette[(i+3)%5]
   build(s,g,{wood,dark:iron,fabric,detail},kind)
 }])))

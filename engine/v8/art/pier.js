import {group,pi} from '../mesh.js'
export const moorings=[12.384,15.337,18.769,22.292]
export const deckHeight=.718
export const cargoSize=[.894,.621,.692]
export const cargoAt=i=>[moorings[i],1.054,56.623]
const steel=0x56616a,navy=0x243944,linen=0xffeed1,rope=0xd7b77b

function lifesaver(s,g){
 const p=(i,r)=>[Math.cos(pi*i/16)*r,Math.sin(pi*i/16)*r,.027]
 for(let i=0;i<32;i++){
   s.bar(g,(i+2)%8<4?0xdc401c:linen,p(i,.254),p(i+1,.254),.065,9)
   s.bar(g,rope,p(i,.344),p(i+1,.344),.012)
   if(i%8===0)s.bar(g,linen,p(i,.253),p(i,.351),.023)
 }
}
function coil(s,g){
 const pts=Array.from({length:74},(_,i)=>{
   const r=.075+.00233*i,a=i*pi/9
   return [r*Math.cos(a),.026,.72*r*Math.sin(a)]
 })
 s.arc(g,rope,pts,.016)
 s.arc(g,rope,[pts.at(-1),[.182,.028,.212],[.124,.052,.284],[.045,.119,.319]],.016)
}
export function pierEquipment(s,g){
 const {box,cyl,bar}=s
 for(const x of [11.932,14.494,17.019,19.687,22.964]){
   const p=group(g,x,deckHeight,57.341)
   box(p,navy,0,.016,0,.31,.032,.169)
   for(const d of [-1,1])cyl(p,steel,d*.068,.077,0,.027,.117,8)
   box(p,steel,0,.147,0,.361,.046,.065)
   if(x<16||x>21)coil(s,group(p,0,0,-.319))
 }
 for(const x of [14.486,21.294]){
   const p=group(g,x,deckHeight,57.397)
   box(p,navy,0,.494,0,.069,.988,.071)
   box(p,navy,0,.758,0,.497,.043,.136)
   lifesaver(s,group(p,0,.576,.09))
 }
 for(const x of [16.289,21.998]){
   const p=group(g,x,deckHeight,57.646)
   for(const sign of [-1,1]){
     const a=sign*.233
     s.arc(p,steel,[[a,-.844,.12],[a,.259,.12],[a,.336,.061],[a,.336,-.093],[a,.259,-.186],[a,-.05,-.186]],.025)
   }
   for(let k=0;k<4;k++)bar(p,steel,[-.228,.038-k*.232,.12],[.228,.038-k*.232,.12],.029)
 }
 for(const x of [12.384,15.337,18.769,22.292]){
   const p=group(g,x,1.121,56.983)
   box(p,linen,0,.041,0,.357,.221,.02)
   for(const a of [-1,1]){
     const x=.082*a
     bar(p,navy,[x,-.011,.021],[x,.103,.021],.009)
     for(const k of [-1,1])bar(p,navy,[x+k*.035,.059,.021],[x,.103,.021],.009)
   }
 }
}

export function shippingLabel(s,g,{tape=0xc94e26,handles=false}={}){
 for(const a of [-1,1]){
   // A face inferior do apoio está a 256 mm do piso da caixa.
   if(handles){
     for(const z of [-.181,.039]){
       s.box(g,navy,a*.253,.266,z,.009,.106,.041)
       s.box(g,0xde8021,a*.304,.273,z,.105,.036,.025)
       s.cyl(g,linen,a*.259,.235,z,.008,.006,8).rotation.z=pi/2
     }
     s.rounded(g,0xffbe36,.321*a,.274,-.071,.084,.036,.225,.009)
     for(const z of [-.137,-.071,-.005])s.box(g,navy,.363*a,.274,z,.004,.023,.017)
   }
   s.box(g,tape,0,.177,.207*a,.076,.352,.005)
   s.box(g,tape,.237*a,.203,.208*a,.022,.066,.006)
   s.box(g,linen,.138*a,.219,.211*a,.146,.128,.004)
   for(let j=0;j<9;j++)s.box(g,navy,(.087+j*.012)*a,.231,.214*a,j%3?.004:.009,.072-j%2*.014,.002)
   s.box(g,navy,.137*a,.177,.214*a,.106,.009,.002)
   for(const x of [-.173,-.119]){
     const X=x*a
     s.box(g,navy,X,.199,.21*a,.012,.089,.004)
     for(const k of [-1,1])s.box(g,navy,X+k*.014,.234,.21*a,.012,.048,.005).rotation.z=k*.7
   }
 }
 s.box(g,tape,0,.356,0,.076,.005,.418)
}

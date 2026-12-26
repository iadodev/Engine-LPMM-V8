import {offset,dye} from './grove.js'
// Uma rama de conífera reúne duas saias recortadas sobre uma nervura inclinada.
// O ramo nasce no tronco e termina numa ponta estreita que volta a subir.
function spray(m,root,a,w,h,c,snow){
 const r=m.r,curve=t=>offset(root,a,w*t,h*(1-t)-w*(.34*t+.057*Math.sin(3.14*t)))
 let previous
 for(let i=0;i<5;i++){
   const t=i/4,p=curve(t),half=w*(.19+.122*Math.sin(t*3.14))*(1-t**3)
   const ridge=m.vertex(p,c,.82+.34*t)
   const section=[ridge]
   if(i<4){
     for(const sign of [-1,1]){
       const side=a+1.571*sign
       const outer=offset(curve(t+.054),side,half*(.82+r()*.34),-half*.73)
       section.push(m.vertex(outer,c,.59+.26*r()))
       const tip=offset(outer,a,.223*w,-w*(.034+r()*.112))
       const needle=offset(tip,side,w*(.035+r()*.069),-.011)
       m.blade(p,needle,a+sign*.695,w*.106,w*.037,dye(c,1.07+r()*.39))
     }
   }
   if(i){
     const [q,l,b]=previous
     m.indices.push(q,l,ridge,q,ridge,b)
     if(i<4)m.indices.push(l,section[1],ridge,b,ridge,section[2])
   }
   previous=section
   if(i>0&&i<4){
     const k=offset(curve(t+.15),a,.018,w*.102)
     m.blade(curve(t-.22),k,a,w*.148,.009,snow?dye(0xf2f7ff,.87+r()*.13):dye(c,1.23))
   }
 }
}
export function conifer(m,{leaf,trunk,species,layers}){
 const r=m.r,fir=species==='abeto',snow=species==='pinheiro_neve'
 const n=Math.max(43,Math.min(106,Math.round((fir?16:13)*layers)))
 m.limb([[0,0,0],[0,.047,0],[fir?0:.01,.35,0],[fir?0:.024,.68,0],[fir?0:.012,.97,0]],[.038,.027,.019,.012,.004],trunk,9,true)
 for(let i=0;i<n;i++){
   const t=i/n,y=(fir?.157:.271)+(fir?.815:.675)*t
   const a=i*2.39996+r()*.41,w=(.204+r()*.109)*(1-t)**(fir?.941:.635)*(fir?.786:1+.087*Math.sin(a*3))+.013
   const start=[fir?0:.024*Math.sin(t*2.65),y+.038*r(),0]
   const tone=dye(leaf,.66+t*.39+r()*.33,0x0d3536,.192)
   const tip=offset(start,a,w*.88,-w*.254)
   m.limb([start,tip],[.008*(1-t*.81),.001],trunk,4)
   spray(m,start,a,w,(fir?.094:.054)+w*.22,tone,false)
   for(const side of [-1,1]){
     const branch=offset(start,a,w*.244,.016-w*.136)
     spray(m,branch,a+side*.528,w*((fir?.41:.547)+.29*r()),.026+w*.207,dye(tone,.86+r()*.31),false)
   }
   if(snow&&i%4!==0)spray(m,offset(start,a,.013,.019),a,w*.856,.071+w*.21,dye(0xe3efff,.89+r()*.11),true)
 }
 for(let i=0;i<13;i++){
   const a=2.4*i,p=offset([fir?0:.012,.958,0],a,.039*r(),r()*.068)
   m.blade([fir?0:.015,.86,0],p,a,.021,.011,snow?0xe9f5ff:dye(leaf,1+r()*.44))
 }
}
export function palmTree(m,season,{leaf,trunk,species}){
 const r=m.r,royal=species==='palmeira_imperial',fan=species==='palmeira_leque'
 const lean=royal?.008:fan?.042:.057+r()*.121,top=royal?.854:.789
 const path=t=>[lean*(.4*t+.6*t*t),top*t,Math.sin(t*3.14)*lean*.36]
 const radius=t=>(royal?.015:.027)*(1-.347*t+.57*Math.exp(-t*22))
 const points=[],radii=[]
 for(let i=0;i<=12;i++){points.push(path(i/12));radii.push(radius(i/12))}
 m.limb(points,radii,trunk,10,true)
 const bands=royal?31:22
 for(let i=1;i<bands;i++){
   const t=i/bands,k=radius(t)
   m.limb([path(t-.009),path(t),path(t+.009)],[k*.946,k*1.09,k*.94],dye(trunk,.56+r()*.32),9)
 }
 const base=path(1)
 m.limb([path(.93),base,offset(base,0,0,.052)],[radius(.93),.029,.014],0x819538,8)
 for(let i=0;i<15;i++){
   const a=i*2.4+r()*.233,t=i/14
   const length=(royal?.257:fan?.326:.437)*(.97+r()*.145-t*t*.456)
   const color=dye(leaf,.6+t*.543+r()*.182,0xcecc35,t*.133)
   const spine=u=>offset(base,a,length*u,length*((.57+t*.886)*u-(1.079-.607*t)*u*u))
   if(fan){
     const hub=spine(.57)
     m.limb([base,hub],[.009,.004],0x7b9937)
     for(let k=-7;k<=7;k++){
       const dir=a+k*.157,l=length*(.54-.0029*k*k)
       m.blade(hub,offset(hub,dir,l,l*(t-.43-r()*.175)),dir,l*.125,l*.072,color)
     }
   }else{
     const path=[],width=[]
     for(let k=0;k<=10;k++){path.push(spine(k/10));width.push(.0064-.0059*k/10)}
     m.limb(path,width,0x9ba441,4)
     for(let k=1;k<=17;k++){
       const u=k/18,root=spine(u)
       for(const side of [-1,1]){
         const w=length*(.169+.066*r())*Math.sin(Math.PI*u)**.59
         const tip=offset(spine(u+.079),a+side*Math.PI/2,w,-w*(.46+r()*.47))
         m.blade(root,tip,a+side*1.128,length*.052,w*.19,dye(color,.79+r()*.436))
       }
     }
   }
 }
 if(!royal&&!fan)for(let j=0;j<7;j++){
   const a=j*2.4,p=offset(base,a,.039+r()*.013,-.034-r()*.034)
   season.limb([base,p],[.006,.003],0x86752b,4)
   season.cluster(p,.018,.024,.019,j%2?0xb49138:0x859137,a,.088)
 }
}

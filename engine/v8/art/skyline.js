import {canteiro} from './comercio.js'
import {lobby} from './rooms.js'
import {alturaTorre,andares,pavimentos,vidros,folga} from './stories.js'
import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
import {extra} from '../sets/geometry.js'

const cream=0xfff2d9,brass=0xdb9745,ink=0x223846,terracotta=0xc56643,leaf=0x398358
function planter(s,p,x,y,z,w){
 s.box(p,0xab6644,x,y+.115,z,w,.218,.36)
 for(let j=0;j<4;j++){
   const u=x+(.238*j-.361)*w
   s.orb(p,j%2?0x5fa74b:0x288053,u,y+.298,z,w*.176,.164,.21)
   if(j%2)s.orb(p,0xe56742,u+.051,y+.41,z+.113,.069)
 }
}
function front(s,p,style,h,side,access){
 const {box}=s
 const {n,rise}=andares(h),vidro=access?.4:1
 const tint=[0x184761,0x32677a,0x53889b,0x619494]
 const accent=[0x176562,0xad523a,0x29878f,0x50647b][style]
 // Cada parede é desenhada em coordenadas locais, inclusive as voltadas para o mar.
 const a=group(p);a.rotation.y=side*pi/2
 const face=group(a,0,0,side%2?3.25:3.35)
 if(!(access&&side===0))box(face,ink,0,1.066,.026,5.909,2.103,.073)
 if(!(access&&side===0))for(let j=-3;j<=3;j++)box(face,cream,j*.94,1.032,.093,.091,2.024,.091)
 box(face,accent,0,2.16,.243,6.394,.256,.604)
 if(side===0){
   box(face,cream,0,2.074,.819,3.236,.173,1.758)
   for(const k of [-1,1]){
     box(face,accent,k*1.472,1.034,1.489,.201,2.068,.207)
     if(k===1)planter(s,face,2.226,.012,.433,1.2)
   }
 }
 for(let j=0;j<n;j++){
   const y=2.36+j*rise
   const m=vidros[style]
   const step=5.94/m
   for(let k=0;k<m;k++){
     const x=(k-(m-1)/2)*step
     const glass=tint[(k+j+side)%4]
     box(face,style===0?glass:tint[(style+j%2)%4],x,y+rise*.503,.03,step*folga(style),rise*.781,.085,vidro)
     if(style!==0){
       box(face,cream,x,y+.5*rise,.091,.037,rise*.789,.066)
       if((j+side+k)%3===0)box(face,0x9fc3b8,x+.229*step,y+.516*rise,.095,.274*step,rise*.747,.052)
     }
   }
   if(style===0){
     box(face,ink,0,y+.034,.061,6.511,rise*.254,.135)
     box(face,brass,0,y+.041,.167,6.547,.055,.084)
   }else if(style===1){
     box(face,cream,0,y,.073,6.62,.196,.313)
     for(let k=-1;k<1;k++){
       const x=(k+.5)*2.977
       if(k<0||j%2===0){
         box(face,terracotta,x,y,.457,2.794,.166,.936)
         for(const d of [-1,1])box(face,ink,x+1.311*d,y+.488,.867,.048,.852,.049)
         box(face,ink,x,y+.909,.894,2.72,.061,.081)
         box(face,0x457c83,x,y+.492,.871,2.622,.702,.047)
         if((j+k+side)%2===0)planter(s,face,x+.29,y+.089,.547,1.199)
       }
     }
   }else{
     box(face,style===2?cream:accent,0,y,.21,6.782,.137,.563)
     const x=(j%2===0?1:-1)*1.834
     if(style===2){
       for(let k=-3;k<=3;k++)box(face,0xbd803b,x+.263*k,y+rise*.503,.188,.089,rise-.096,.28).rotation.y=-.193
       planter(s,face,-x,y+.06,.281,1.62)
     }else{
       for(const k of [-1,1])box(face,brass,k*2.468,y+rise*.86,.125,.813,.143,.18)
     }
   }
 }
 const ribs=style===0?[-3.06,-1.801,1.801,3.06]:[-3,3]
 for(const x of ribs)box(face,style===0?brass:accent,x,(h+2.141)/2,.236,style===0?.164:.244,h-1.807,.503)
}

function crown(s,g,style,h){
 const {box,bar,cyl}=s
 box(g,cream,0,h+.102,0,6.993,.221,7.179)
 box(g,ink,0,h+.236,0,6.511,.068,6.758)
 if(style===0||style===3){
   const m=style===0?2:3
   for(let j=0;j<m;j++){
     const w=4.576-1.316*j
     box(g,style===0?0x326378:0xd2ac75,0,h+.694+j*.93,0,w,.908,w)
     box(g,cream,0,h+1.163+j*.93,0,w+.23,.137,w+.23)
     for(const k of [-1,1])for(const a of [-1,1])box(g,brass,(w-.133)*.5*k,h+.688+j*.93,w*.499*a,.124,.818,.128)
   }
   const y=h+1.207+(m-1)*.93
   cyl(g,ink,0,y+1.183,0,.084,2.42,9,.444)
   lamp(s.orb(g,0xe4592a,0,y+2.404,0,.112),0xff3912)
   for(const k of [-1,1])bar(g,ink,[0,y+1.523,0],[k*.67,y,0],.027)
 }else{
   for(const dir of [-1,1]){
     box(g,cream,0,h+.48,dir*3.322,6.625,.495,.14)
     box(g,cream,dir*3.207,h+.48,0,.148,.496,6.608)
   }
   box(g,style===1?terracotta:cream,-1.768,h+1.09,-1.636,2.273,1.666,2.633)
   box(g,ink,-1.76,h+1.927,-1.636,2.55,.117,2.879)
   if(style===2){
     box(g,0x48b9c2,.091,h+.289,1.744,4.831,.044,1.796)
     for(const k of [-1,1])box(g,cream,.091,h+.322,1.744+k*.981,4.983,.12,.166)
   }else for(let j=0;j<4;j++)box(g,0x214365,-1.948+j*1.275,h+.673,1.298,1.22,.088,2.199).rotation.x=.295
   for(const z of [-2.66,-.909])planter(s,g,1.191,h+.281,z,2.442)
 }
}
export function tower(s,g,h,x,z,wall,options){
 const style=z===-32?3:x===32?1:((x+32)/16)%4
 const p=group(g,-1,0,0)
 p.name=['Edifício Atlântico','Residencial Ocre','Jardins da Baía','Torre Imperial'][style]
 const paint=[0x1d5266,0xf2bd87,0xe8e5d6,0xffdda7][style]
 if(wall){lobby(s,p,wall,paint);pavimentos(s,p,wall,style,h,paint,options)}
 else s.box(p,paint,0,h/2,0,6.5,h,6.7)
 for(let side=0;side<4;side++)front(s,p,style,h,side,wall)
 crown(s,p,style,h)
}
// Torre avulsa para storyboards, com os mesmos interiores da cidade.
export function towerBlock(s,g,{height=16,style=0,open=true,id='torre',wall=()=>{}}={}){
 if(!Number.isFinite(height)||height<8||height>40||![0,1,2,3].includes(style))throw Error('Altura ou estilo inválido na torre '+id)
 const h=alturaTorre(height)
 tower(s,group(g,1,0,0),h,16*style-32,-16,(k,...rest)=>wall(id+'/'+k,...rest),{aberta:k=>open===true||Array.isArray(open)&&open.includes(k)})
 return {height:h,...andares(h)}
}
export function plaza(s,g){
 const {box,cyl}=s
 for(let k=0;k<4;k++){
   const p=group(g);p.rotation.y=k*pi/2
   box(p,0xdfc191,0,.142,3.708,1.632,.069,2.994)
   const seat=group(p,2.08,.12,2.654)
   seat.rotation.y=-2.346
   for(const x of [-.68,.68])box(seat,ink,x,.206,0,.11,.411,.432)
   for(let j=0;j<3;j++){
     box(seat,terracotta,0,.454,.154*(j-1),1.735,.072,.141)
     box(seat,terracotta,0,.57+.134*j,-.228,1.734,.119,.07)
   }
   planter(s,p,-1.848,.14,2.536,1.431)
   const fixture=group(p,-1.106,.121,3.266)
   cyl(fixture,ink,0,1.328,0,.048,2.618,8)
   lamp(s.orb(fixture,0xffcb76,0,2.728,0,.196,.232,.196,1),0xffcd82)
   cyl(fixture,ink,0,2.957,0,.239,.192,8,.171)
   if(k!==2)extra(s,p,0,.178,2.946,1.562,[terracotta,brass,cream,ink][k],ink).rotation.y=k*.887
 }
 cyl(g,cream,0,.392,0,2.265,.481,32)
 cyl(g,0x428d99,0,.647,0,2.182,.067,32)
 cyl(g,cream,0,1.12,0,.315,.974,12,.618)
 cyl(g,cream,0,1.626,0,.471,.27,24,2.151)
 cyl(g,0x5fbec2,0,1.768,0,.909,.029,24)
 cyl(g,brass,0,2.127,0,.152,.683,10,.528)
 s.orb(g,brass,0,2.497,0,.221,.263,.224,1)
 for(let k=0;k<10;k++){
   const p=group(g);p.rotation.y=k*pi/5
   const point=t=>[0,1.784+.504*t-1.619*t*t,.827+t*.931]
   s.arc(p,0x9adddd,Array.from({length:9},(_,i)=>point(i/8)),.037)
   s.move(s.orb(p,0xc9eeee,0,.686,1.76,.145,.056,.185), (o,t)=>o.scale.y=.118+.059*Math.sin(k+9*t))
 }
}

export function shopTrim(s,g,name,h,color){
 const {box}=s
 const mall=name==='SHOPPING',pharmacy=name==='FARMACIA'
 const dark=mall?0x173349:pharmacy?0x126058:0x393d42
 box(g,dark,0,h-1.453,4.76,11.467,.113,.293)
 box(g,cream,0,h+.418,4.482,11.536,.113,.971)
 for(const a of [-1,1]){
   for(let i=0;i<7;i++){
     const x=a*(3.227+i*.312)
     box(g,i===0?cream:dark,x,h-.53,4.823,.136,i===0?1.03:1.592,.163)
   }
   if(mall){
     for(let i=0;i<7;i++)box(g,0xb38258,a*(3.476+.193*i),4.486,4.289,.079,2.413,.27).rotation.y=a*.177
     box(g,ink,a*2.746,3.292,4.386,4.163,.289,.4)
     canteiro(s,g,'marquise'+a,a*2.574,3.44,4.398,3.5,.5)
     for(let j=0;j<3;j++)lamp(s.cyl(g,cream,a*(.932+1.363*j),2.926,4.725,.097,.062,9),0xffd37b,.713)
   }else{
     box(g,dark,4.996*a,1.63,4.403,.211,2.878,.173)
   }
 }
 if(name==='ESCOLA'||name==='BISTRO'||name==='MERCADO'){
   for(let j=-13;j<=13;j++){
     const x=j*.389,c=j%2?cream:color
     box(g,c,x,2.933,4.528,.386,.07,1.1).rotation.x=.265
     box(g,c,x,2.719,5.064,.386,.194,.061)
   }
 }
}

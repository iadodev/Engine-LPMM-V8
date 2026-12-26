import {signals,brakes} from './crosswalk.js'
import {group,pi} from '../mesh.js'
import {section} from '../sets/geometry.js'
import {lamp,canopy} from './forms.js'
import {sedan} from './cars.js'
const asphalt=0x424957,pale=0xe8e5d5,steel=0x444f57,amber=0xe6b53a
// Perfil longitudinal. As esquinas são planas para receber a transversal.
export const profile=[[-43.5,5.38],[-37.5,5.38],[-33.8,5.38],[-26.5,3.5],[-17.8,3.5],[-10.5,1.54],[-5.5,1.54],[-.5,.124],[44,.124]]
export function roadY(x){
 for(let j=1;j<profile.length;j++){
   const [a,y]=profile[j-1],[b,h]=profile[j]
   if(x<=b)return y+(h-y)*Math.max(0,(x-a)/(b-a))
 }
 return .124
}

function ribbon(s,g,name,c,x1,y1,x2,y2,z,width){
 const a=[x1,y1,z-width*.5],b=[x2,y2,z-width*.5],u=[x1,y1,z+width*.5],v=[x2,y2,z+width*.5]
 return s.surface(g,name+':'+[x1,y1,x2,y2,z,width],c,[...a,...u,...b,...u,...v,...b])
}
export const lotY=(x,z)=>roadY(x<0&&z===0?x-3.46:x)+.12
export function streets(s,g){
 for(let j=-2;j<=3;j++){
   const z=j*16-8
   for(let k=1;k<profile.length;k++){
     const [a,y]=profile[k-1],[b,h]=profile[k]
     if(a<-.5)section(s,group(g,0,0,z),[[a,-.23],[b,-.23],[b,h-.013],[a,y-.013]],5.236,0x968778)
     ribbon(s,g,'asfalto',asphalt,a,y,b,h,z,5.24)
     for(const sign of [-1,1])ribbon(s,g,'borda',pale,a,y+.019,b,h+.019,z+sign*2.35,.079)
   }
   for(let x=-43;x<41;x+=.5){
     const intersection=Math.abs(((x+56.25)%16)-8)
     if(intersection>4.7)continue
     if(Math.floor(x)%3===0)ribbon(s,g,'faixa',amber,x,roadY(x)+.023,x+.5,roadY(x+.5)+.023,z,.101)
   }
   if(z===40){
     for(let i=0;i<40;i++){
       const x=-41.5+i,y=roadY(x)
       s.box(g,0xada18b,x,y*.5,42.667,.993,y,.115)
       s.box(g,0xe3d4b9,x,y+.072,42.676,1,.148,.209)
       if(i%3===0)canopy(s,g,x,.132,42.997,Math.min(2.816,y+.74),i%4)
       else s.orb(g,i%2?0x507644:0x3e7045,x,.398,42.864,.695,.459,.462)
     }
   }
   const x=z
   if(z===8)for(const cross of [4.665,11.337,20.66,27.33]){
     for(let j=-2;j<=2;j++)s.box(g,pale,cross,.143,z+j*.883,.991,.016,.394)
   }
   for(let k=-2;k<3;k++){
     const start=k*16-5.38,end=k*16+5.38
     const height=roadY(x)
     if(x<0)s.box(g,0x9e907c,x,height/2-.1352,k*16,5.234,height+.0546,end-start)
     s.box(g,asphalt,x,height-.054,k*16,5.24,.108,end-start)
     for(const i of [-3,0,3])s.box(g,pale,x,roadY(x)+.014,k*16+i,.077,.026,1.141)
     for(let i=-2;i<=2;i++)s.box(g,pale,x+i*.894,roadY(x)+.013,k*16-4.484,.438,.021,1.06)
   }
 }
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const x=i*16,z=j*16
   if(z===-32&&x<=0)continue
   const a=lotY(x,z)
   if(x<0&&z===0){
     // Rampa curta do passeio até a cota horizontal do portão.
     const l=x-5.01,r=x-1.892,front=z+5.435
     const p=[l,a+.011,front],q=[r,a+.011,front],u=[l,a-.109,front+.417],v=[r,a-.109,front+.417]
     s.surface(g,'rampa'+x,0xbaa690,[...p,...u,...q,...u,...v,...q])
     for(const sign of [-1,1])s.box(g,0x877c69,x+5.415*sign,a/2-.005,z,.123,a-.01,10.756)
     for(const sign of [-1,1])s.box(g,0x897b6a,x,a/2-.003,z+5.34*sign,10.69,a-.006,.097)
   }else s.box(g,0xbeb8aa,x,(a-.242)/2,z,10.715,a+.218,10.715)
   if((i+j)%2===0){
     const pole=group(g,x+4.93,a,z+4.86)
     s.cyl(pole,steel,0,1.959,0,.062,3.941,8,.682)
     s.bar(pole,steel,[0,3.84,0],[0,4.171,1.192],.042)
     s.box(pole,steel,0,4.17,1.242,.282,.116,.614)
     lamp(s.box(pole,0xffedb7,0,4.102,1.251,.23,.038,.513),0xffd785,s.night?2.4:.56)
   }
 }
}
// Pista e pneus compartilham a mesma função de altura. A inclinação usa os dois eixos.
export function vehiclePose(x,dir=1){
 const front=roadY(x+dir*1.17),rear=roadY(x-dir*1.17)
 return {y:(front+rear)*.5,pitch:-Math.atan2(front-rear,2.34)}
}
function wrap(x,min,len){return min+((x-min)%len+len)%len}
export function traffic(s,g,{tunnel=false,phase=0,walls,duration=5,plan}={}){
 const palette=[0xbf432b,0xecd491,0x2b656c,0xe2e2d9,0x48649b,0x76513d,0xc29442,0x30454d]
 if(plan)signals(s,g,plan,walls)
 const count=tunnel?4:7
 for(const dir of [-1,1])for(let i=0;i<count;i++){
   const anchor=group(g)
   anchor.name=(tunnel?'Serra':'Avenida')+'/'+dir+'/'+i
   const turn=group(anchor),wheels=sedan(s,turn,palette[(i+(dir>0?1:4))%8],(i+(dir>0?1:0))%3)
   turn.rotation.y=tunnel?(dir>0?0:pi):dir*pi/2
   turn.rotation.order='YXZ'
   const speed=tunnel?6.1:5.34
   const length=tunnel?68:98,start=tunnel?-47:-42
   const track=plan?t=>plan.sample(dir,i,t):null
   const distance=track?t=>dir*track(t).distance:t=>dir*(speed*t+phase+i*(tunnel?17:14)+.72)
   if(track)brakes(s,turn,track)
   function pose(u){
     if(tunnel)return {p:[-47-dir*1.344,5.415,u],pitch:0}
     const {y,pitch}=vehiclePose(u,dir)
     const grade=Math.min(1,Math.max(0,(u-37)/8))
     return {p:[u,y+grade*1.036,8+dir*1.224],pitch:grade>0&&grade<1?-dir*Math.atan(1.036/8):pitch}
   }
   // Cada passagem tem seu próprio corpo contínuo. O retorno no fim da via
   // nunca vira uma varredura instantânea através da cidade inteira.
   if(walls){
     const cycle=t=>Math.floor((distance(t)-start)/length)
     for(let k=Math.min(cycle(0),cycle(duration));k<=Math.max(cycle(0),cycle(duration));k++){
       const path=t=>{
         const [x,y,z]=pose(distance(t)-k*length).p
         return [x,y+.754,z]
       }
       walls.push({id:anchor.name+'/'+k,kinematic:true,p:path(0),path,
         activeAt:t=>cycle(t)===k,size:tunnel?[1.724,1.51,3.854]:[3.854,1.51,1.724]})
     }
   }
   s.move(anchor,(o,t)=>{
     const {p,pitch}=pose(wrap(distance(t),start,length))
     o.position.fromArray(p);turn.rotation.x=pitch
     for(const axle of wheels)axle.rotation.x=(track?dir*(distance(t)-distance(0)):t*speed)/.336
   })
 }
}
function archPoint(a,scale=1){
 return [3.192*Math.cos(a)*scale,2.557+2.784*Math.sin(a)*scale]
}
export function tunnel(s,g,walls){
 const p=group(g,-47,5.38,-21)
 const {box,bar}=s
 box(p,0x638443,-1.36,-2.77,0,9.952,5.398,76)
 box(p,asphalt,0,-.041,0,6.88,.152,76.03)
 for(let j=-18;j<19;j++)box(p,pale,0,.049,j*2,.082,.022,1.142)
 for(const a of [-1,1]){
   box(p,0x6a706d,a*3.471,1.281,0,.553,2.562,32)
   box(p,0x515455,a*4.746,2.977,0,2.052,5.993,31.961)
   box(p,pale,a*2.942,.155,0,.46,.252,32)
   box(p,amber,a*3.167,1.264,0,.072,.161,31.98)
   box(p,0x323944,a*3.158,1.093,0,.081,.107,32)
   walls.push({id:'tunel-'+a,p:[-47+a*3.21,6.69,-21],size:[.896,2.631,32],fixed:true})
   for(let i=-7;i<=7;i++){
     box(p,0x878881,a*3.182,1.352,i*2,.081,2.368,.063)
     lamp(box(p,0xffb332,a*2.743,.393,i*2,.092,.17,.124),0xf98928,.61)
   }
   for(let i=0;i<8;i++)canopy(s,p,a*(4.27+.82*(i%2)),6.324,-13+i*3.72,2.56+.323*(i%4),i%3)
 }
 for(let j=0;j<14;j++){
   const u=j*pi/14,v=(j+1)*pi/14,a=archPoint(u),b=archPoint(v)
   const shape=[a,archPoint(u,1.151),archPoint(v,1.151),b]
   section(s,p,shape,31.986,j%2?0x737879:0x6c7378)
   for(const z of [-16,16]){
     const end=group(p,0,0,z)
     section(s,end,[[u,.975],[u,1.166],[v,1.166],[v,.975]].map(([w,k])=>archPoint(w+.004,k)),.679,j%2?0xb8b7ad:0xcac7b9)
   }
   const tipA=archPoint(u,1.148),tipB=archPoint(v,1.148)
   section(s,p,[tipA,[tipA[0],6.041],[tipB[0],6.041],tipB],31.799,0x737468)
   for(let i=-3;i<=3;i++)bar(p,0x4a5359,[...a,i*4],[...b,i*4],.068)
 }
 walls.push({id:'tunel-laje',p:[-47,10.94,-21],size:[7.6,1.016,32],fixed:true})
 box(p,0x72894c,0,6.192,0,11.58,.294,31.895)
 for(const z of [-16,16]){
   for(const a of [-1,1]){
     box(p,0xbbbbb3,3.406*a,1.285,z,.639,2.61,.692)
     for(let i=0;i<5;i++)box(p,i%2?amber:steel,3.402*a,.404+i*.389,z,.463,.384,.753)
   }
   for(const a of [-1,1]){
     const face=group(p,0,0,z)
     face.rotation.y=z>0?0:pi
     for(let k=0;k<4;k++)box(face,k%2?0x686e67:0x74766b,a*(3.945+k*.512),2.894,.075,.474,5.758,.31)
     box(face,0xd0cbb2,a*4.784,5.923,.111,2.068,.221,.499)
     for(let k=0;k<5;k++)s.orb(face,k%2?0x387146:0x5a8c4a,a*(4.214+k*.348),6.263+.047*(k%3),.133+.031*(k%2),.552,.636,.58)
     s.cyl(face,steel,2.861*a,1.47,.766,.038,2.294,8)
     for(const [c,r,d] of [[0xb73127,.41,.814],[pale,.323,.875]])s.cyl(face,c,2.861*a,2.507,d,r,.058,16).rotation.x=pi/2
     const b=group(face,2.86*a,2.506,.92)
     for(const [x,y,w,h] of [[-.185,.074,.044,.151],[-.108,.014,.194,.043],[-.061,0,.044,.328],[.072,0,.043,.314],[.198,0,.043,.314],[.136,.142,.13,.044],[.136,-.142,.13,.044]])box(b,steel,x,y,0,w,h,.021)
   }
   box(p,0x115856,0,5.893,z,2.992,.728,.97)
   for(const a of [-1,1])for(const sign of [-1,1])bar(p,pale,[0,5.713,z+sign*.5],[.349*a,6.054,z+sign*.5],.051)
 }
 for(const side of [-1,1])for(let i=-5;i<=5;i++){
   box(p,steel,1.391*side,4.848,i*2.754,.481,.112,1.332)
   lamp(box(p,0xffe4b0,1.391*side,4.771,i*2.754,.384,.081,1.16),0xffbf76,1.178)
 }
}

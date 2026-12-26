import {crossingDelay} from '../footfalls.js'
import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
const speed=5.34,step=1/120,length=98
const wrap=x=>x-Math.floor(x/length)*length
// A posição é contínua mesmo ao cruzar o limite da avenida. Só a malha usa módulo.
export function crossingPlan(duration,phase=0,{request=.35,x=4.665,walk=4.65}={}){
 if(![duration,phase,request,x,walk].every(Number.isFinite)||duration<=0||duration>180||request<0||walk<3.2||
   ![4.665,11.337,20.66,27.33].includes(x))throw Error('Travessia inválida')
 const start=request+crossingDelay,finish=start+walk,release=finish+.6
 const frames=Math.ceil(duration/step),tracks=new Map()
 for(const sign of [-1,1]){
   const cars=Array.from({length:7},(_,i)=>({pos:phase+14*i+.72,v:speed,target:null,data:new Float64Array((frames+1)*2)}))
   for(let k=0;k<=frames;k++){
     const t=k*step
     for(const car of cars){
       car.data[2*k]=car.pos;car.data[2*k+1]=car.v
       if(t>=request&&t<release&&car.target==null){
         const gap=wrap(sign*x-3.78-car.pos)
         // Os que já perderam a distância de frenagem devem liberar a faixa.
         car.target=car.pos+gap+(gap<car.v**2/8+.09?length:0)
       }
     }
     for(let i=0;i<7;i++){
       const car=cars[i],front=cars[(i+1)%7]
       const clearance=wrap(front.data[2*k]-car.pos)-4.94
       const following=Math.sqrt(Math.max(0,front.data[2*k+1]**2+8*clearance))
       const remaining=t<release&&car.target!=null?car.target-car.pos:Infinity
       const target=Math.min(speed,following,Math.sqrt(Math.max(0,7.4*(remaining-.037))))
       const next=Math.max(0,Math.min(car.v+2.38*step,Math.max(car.v-4*step,target)))
       car.pos+=(car.v+next)*step*.5
       car.v=next
     }
   }
   cars.forEach((car,i)=>tracks.set(sign+'/'+i,car.data))
 }
 const sample=(sign,i,t)=>{
   const data=tracks.get(sign+'/'+i)
   const u=Math.max(0,Math.min(duration,t))/step,j=Math.min(frames-1,Math.floor(u)),w=u-j
   const read=k=>data[j*2+k]*(1-w)+w*data[j*2+k+2]
   return {distance:read(0),v:read(1)}
 }
 const light=t=>t<request||t>=release?0:t<start-.44?1:2
 const pedestrian=t=>{
   const u=Math.max(0,Math.min(1,(t-start)/walk))
   // Entrada e saída suaves sem diminuir o tempo de segurança.
   const r=.095,p=u<r?u*u/(2*r):u>1-r?1-(1-u)**2/(2*r)-r:u-r/2
   const z=5.085+5.83*p/(1-r)
   return [x,Math.abs(z-8)>2.56?.244:.151,z]
 }
 return {sample,light,pedestrian,start,finish,release,x}
}

export function signals(s,g,plan,walls){
 for(const a of [-1,1]){
   const post=group(g,plan.x+a*.834,.13,8+a*2.799)
   post.rotation.y=-a*pi/2
   s.cyl(post,0x28414b,0,1.49,0,.061,2.98,8)
   s.cyl(post,0x364c51,0,.216,0,.13,.43,8)
   s.rounded(post,0x172c36,0,2.663,0,.442,1.14,.248)
   for(const [i,color] of [0x69f692,0xffb82e,0xff3624].entries()){
     const y=2.663+(i-1)*.341
     s.cyl(post,0x33464b,0,y,.14,.145,.068,12).rotation.x=pi/2
     const bulb=lamp(s.cyl(post,color,0,y,.181,.123,.027,12),color,1.64)
     bulb.rotation.x=pi/2
     s.box(post,0x203139,0,y+.149,.188,.316,.023,.21)
     s.move(bulb,(o,t)=>o.visible=plan.light(t)===i)
   }
   s.box(post,0xe1ab35,0,1.174,0,.159,.268,.162)
   s.cyl(post,0x162c34,0,1.183,.086,.058,.023).rotation.x=pi/2
   if(walls)walls.push({id:'sinal/'+a,p:[post.position.x,1.63,post.position.z],size:[.25,3,.25],fixed:true})
 }
}
export function brakes(s,turn,track){
 for(const a of [-1,1]){
   const led=lamp(s.box(turn,0xff2028,a*.51,.657,-1.924,.334,.043,.022),0xff2010,2.25)
   s.move(led,(o,t)=>{const v=track(t).v;o.visible=v<.09||v>track(t+.025).v+.005})
 }
}
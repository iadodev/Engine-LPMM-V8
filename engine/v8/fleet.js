import {Box3,Vector3} from 'three'
import {makeScenery,updateScenery} from '../../assets/index.js'
import {definirVersaoCenario,versaoDoCenario} from '../../assets/scenery/kit.js'
import {group} from './mesh.js'
import {drive} from './drive.js'
import {roadHeight} from './suspension.js'
import {vehicleDoor} from './door.js'

// Largura nominal (sem espelhos), massa em kg, aceleração e frenagem em m/s².
export const fleetTypes=Object.freeze({
 carro_hatch:[2,1110,4.5,8.8],carro_sedan:[2,1430,5.1,9],esportivo:[2.08,1510,7.6,10.6],
 suv:[2.1,1970,4.6,8.6],picape:[2.1,2130,4,8],viatura:[2.1,2010,5.2,9],
 ambulancia:[2.15,3270,3.6,7.3],van_entrega:[2.15,2950,3.6,7.4],
 caminhao_bau:[2.45,9600,2.2,5.8],caminhao_cacamba:[2.45,14200,1.86,5.6],
 betoneira:[2.45,16200,1.68,5.3],onibus:[2.55,12600,2.04,5.1],
 bicicleta:[0,88,2.3,4.8],moto:[0,252,6.4,8.6],trator:[0,4300,1.46,4.1],rolo_compressor:[0,9600,.98,3.5]
})
function build(id){
 const previous=versaoDoCenario()
 try{definirVersaoCenario(8);return makeScenery(id)}
 finally{definirVersaoCenario(previous)}
}
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function fleet(s,g,{asset='carro_sedan',duration=6,profile,controls,doorAt,closeAt,doorSide=1,doorMoving=false,rear:giroTraseiro=true}={}){
 if(!Object.hasOwn(fleetTypes,asset))throw Error('Veículo sem perfil de rodagem '+asset)
 const [width,mass,power,braking]=fleetTypes[asset],ground=roadHeight(profile)
 const car=build(asset),root=group(g),body=group(root)
 root.name='chassi';body.name='carroceria'
 const box=new Box3().setFromObject(car,true),size=box.getSize(new Vector3()).toArray(),center=box.getCenter(new Vector3())
 const parts=[]
 car.traverse(o=>{
   const radius=o.userData.wheelRadius
   if(radius)parts.push({o,radius,p:o.getWorldPosition(new Vector3())})
 })
 if(parts.length<2)throw Error('Eixos não encontrados em '+asset)
 const front=Math.max(...parts.map(a=>a.p.z)),rear=Math.min(...parts.map(a=>a.p.z))
 const base=front-rear,mid=(front+rear)/2,track=2*Math.max(...parts.map(a=>Math.abs(a.p.x)))
 const desired=drive(controls??[{time:0,gas:.8},{time:duration*.45,brake:1}],duration,{base,track:track||.015,ground,power,braking,rear:giroTraseiro})
 let state=desired,door
 if(doorAt!=null){
   if(!width||![1,-1].includes(doorSide)||!Number.isFinite(doorAt)||doorAt<0||doorAt>=duration||closeAt!=null&&(!Number.isFinite(closeAt)||closeAt<doorAt+.71||closeAt>duration))throw Error('Configuração de porta inválida '+asset)
   if(!doorMoving)for(let i=doorAt;i<Math.min(duration,(closeAt??duration)+.7);i+=1/120)if(desired(i).speed>.01)throw Error('Abertura com veículo em movimento '+asset+'. Pare antes ou use doorMoving:true')
   door=vehicleDoor(s,car,{width,side:doorSide,bus:asset==='onibus',truck:width===2.45})
   door.angle=t=>-door.side*(width===2.45?1.42:1.14)*(ease((t-doorAt)/.69)-ease((t-(closeAt??Infinity))/.69))
   door.z=door.z1-mid
   s.move(door.pivot,(o,t)=>o.rotation.y=door.angle(t))
 }
 // Bicicleta e moto deitam inteiras em torno da linha de contato, rodas incluídas.
 const lean=track<.1,wheels=lean?group(root):root
 if(lean)s.move(wheels,(o,t)=>o.rotation.z=state(t).roll)
 const turn=Math.max(0,...(controls??[]).map(k=>Math.abs(k.steer||0)))
 for(const [index,{o,p,radius}] of parts.entries()){
   if(p.z===front&&turn){ // roda ou tambor esterçado pode passar da lataria
     const w=new Box3().setFromObject(o,true).getSize(new Vector3()).x/2,c=Math.cos(turn),sn=Math.sin(turn)
     size[0]=Math.max(size[0],2*(Math.abs(p.x)+w*c+radius*sn))
     size[2]=Math.max(size[2],2*(p.z+radius*c+w*sn-center.z))
   }
   const pivot=group(wheels,p.x,radius,p.z-mid)
   pivot.name='eixo-'+index
   pivot.add(o);o.position.set(0,0,0)
   s.move(pivot,(axle,t)=>{
     const a=state(t),c=Math.cos(a.yaw),sin=Math.sin(a.yaw)
     const x=a.x+c*p.x+sin*(p.z-mid),z=a.z-sin*p.x+c*(p.z-mid)
     axle.position.y=(ground(x,z)-a.y)/(lean?Math.cos(a.roll):1)+radius
     const tan=Math.tan(a.steer)
     axle.rotation.y=p.z===front?Math.atan2(base*tan,base-p.x*tan):0
     o.rotation.x=a.distance/radius
   })
 }
 const crank=car.getObjectByName('pedivela'),pedals=crank?['L','R'].map(n=>car.getObjectByName('pedal-'+n)):[]
 // Relação de marcha 2,2; os pedais ficam sempre na horizontal.
 const cadence=t=>state(t).distance/(parts[0].radius*2.2)
 if(crank){
   s.move(crank,(o,t)=>o.rotation.x=cadence(t))
   for(const p of pedals)s.move(p,(o,t)=>o.rotation.x=-cadence(t))
 }
 car.position.z=-mid
 body.add(car)
 s.move(root,(o,t)=>{
   const a=state(t)
   o.position.set(a.x,a.y,a.z);o.rotation.y=a.yaw
   body.rotation.set(a.pitch,0,a.roll,'ZXY')
   updateScenery(car,t)
 })
 return {fleet:true,lean,duration,desired,mass,size,offset:[center.x,center.y,center.z-mid],root,parts,door,car,bind(fn){state=fn}}
}

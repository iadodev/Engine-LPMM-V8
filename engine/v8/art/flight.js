import {pilot} from '../pilot.js'
import {group,pi} from '../mesh.js'
import {section} from '../sets/geometry.js'
import {loft,lamp} from './forms.js'
import {fundirEstatico} from '../../lotes.js'

const yellow=0xffb11e,red=0xc03e23,ink=0x20364a,milk=0xfff6d9,glass=0x28485a,steel=0xa6b4bb
// Seções ao longo do eixo longitudinal X. A altura do grupo é a do motor.
export function hull(s,g,key,tone,rings){
 const sections=rings.map(([x,base,ry,rz])=>Array.from({length:12},(_,i)=>{
   const a=i*pi/6
   return [x,base+ry*Math.cos(a),rz*Math.sin(a)]
 }))
 return loft(s,g,key,tone,sections)
}
function floats(s,g){
 for(const side of [-1,1]){
   const p=group(g,0,0,side*1.006)
   hull(s,p,'flutuador',milk,[[-2.691,-1.278,.065,.13],[-1.253,-1.414,.189,.214],[.32,-1.472,.26,.274],[2.42,-1.428,.22,.245],[3.173,-1.192,.078,.094]])
   for(const a of [-1,1]){
     s.bar(p,ink,[-1.969,-1.372,.166*a],[2.338,-1.382,.246*a],.028)
     s.bar(p,ink,[2.338,-1.382,.246*a],[3.174,-1.189,.093*a],.028)
   }
   for(const x of [-.66,1.76]){
     s.bar(p,steel,[x,-1.249,0],[x-.23,-.377,-side*.712],.059)
     s.bar(p,steel,[x,-1.358,0],[x,-1.358,-side*1.013],.051)
   }
   s.bar(p,steel,[1.713,-1.311,0],[-.412,-.377,-side*.682],.028)
   for(let j=0;j<6;j++)s.box(p,ink,-.56+j*.296,-1.212,0,.122,.03,.254)
 }
}
function wings(s,g){
 for(const side of [-1,1]){
   const base=group(g,.611,.958,0)
   base.rotation.x=-side*.048
   const shape=[[-.898,-.048],[.507,-.113],[.883,-.059],[.94,.044],[.814,.132],[.44,.171],[-.654,.06]]
   for(const [z,d,c] of [[2.258,4.516,yellow],[4.694,.356,ink],[4.964,.184,milk],[5.249,.386,red]]){
     section(s,group(base,0,0,z*side),shape,d,c)
   }
   s.box(base,ink,-.659,.069,3.716*side,.036,.024,3.342)
   for(const z of [2.03,3.566])s.box(base,ink,-.783,.035,z*side,.23,.04,.024)
   lamp(s.orb(base,side>0?0x55d8a7:0xeb2d23,.465,.031,5.446*side,.142,.084,.078),side>0?0x00bb55:0xee2820)
   for(const x of [.248,1.29])s.bar(g,milk,[x,-.384,.51*side],[x,1.069,3.64*side],.045)
   s.bar(g,ink,[.34,.32,2.13*side],[.34,.968,2.13*side],.017)
   s.box(g,yellow,-3.241,.245,side*.976,.778,.095,1.894).rotation.y=-side*.148
   s.box(g,red,-3.383,.242,side*1.883,.738,.098,.139)
 }
}
export function seaplane(s,g,options={}){
 const {speed=0,climb=0,bank=0}=options
 if(![speed,climb,bank].every(Number.isFinite))throw Error('Trajetória inválida do hidroavião')
 const a=group(g),body=group(a)
 a.name='Hidroavião · atitude'
 hull(s,body,'fuselagem',yellow,[[-3.864,.181,.124,.124],[-2.67,.135,.233,.213],[-.66,0,.522,.535],[.31,-.041,.541,.604],[1.639,-.05,.539,.598],[2.243,-.033,.474,.531],[2.597,-.064,.382,.413]])
 const cab=[[-.684,.173],[1.856,.223],[1.171,.936],[-.269,.911],[-.674,.559]]
 section(s,body,cab,1.073,glass)
 section(s,body,[[-3.905,.159],[-2.539,.169],[-3.249,1.537],[-3.718,1.596]],.123,red)
 for(const side of [-1,1]){
   const z=.549*side
   for(const x of [-.26,.516,1.121])s.bar(body,yellow,[x,.186,z],[x,.926,z],.042)
   s.bar(body,yellow,[1.167,.936,z],[1.832,.224,z],.046)
   s.bar(body,milk,[-.634,.201,z],[1.757,.216,z],.042)
   s.bar(body,ink,[-3.535,.221,.134*side],[-.591,.043,.569*side],.052)
   s.bar(body,ink,[-.591,.043,.569*side],[1.826,.061,.577*side],.052)
   s.box(body,milk,-3.491,1.053,side*.067,.364,.123,.028)
   s.box(body,milk,-3.491,1.053,side*.07,.124,.364,.029)
   for(let k=0;k<4;k++)s.box(body,ink,1.731+k*.111,-.123,(.578-k*.011)*side,.043,.177,.028)
 }
 for(const [x,c,r,d] of [[2.233,red,.536,.209],[2.478,yellow,.489,.302],[2.628,ink,.419,.048]]){
   s.cyl(body,c,x,-.033,0,r,d,12).rotation.z=-pi/2
 }
 floats(s,body);wings(s,body)
 fundirEstatico(body,{liso:true})
 const rotor=group(a,2.742,-.038,0)
 rotor.name='Hélice'
 s.cyl(rotor,milk,.048,0,0,.159,.314,10,.16).rotation.z=-pi/2
 for(const k of [0,1,2]){
   const b=group(rotor);b.rotation.x=2*pi*k/3
   s.rounded(b,ink,0,.556,0,.079,.949,.125,.03)
   s.box(b,red,0,1.024,0,.081,.106,.121)
 }
 if(options.flight||options.solid){
   if(options.airflow)for(const side of [-1,1])for(let j=0;j<6;j++){
     const arrow=group(a)
     s.arrow(arrow,0xfafeef,[.68,0,0],[-.68,0,0],.049)
     s.move(arrow,(o,t)=>{
       const u=(t*.875+j*.179)%1
       o.position.set(4-u*8,1.7+.35*Math.sin(pi*u),side*(1.725+(j%3)*1.368))
       o.scale.setScalar(.001+Math.sin(pi*u)*Math.max(0,Math.min(1,4*(t-(options.marcas?.ar??0)))))
     })
   }
   const driver=pilot(s,a,options,[3.94,1.74,5.61],'sea')
   s.move(rotor,(o,t)=>o.rotation.x=driver.sample(t).rotor)
   return driver
 }
 s.move(rotor,(o,t)=>o.rotation.x=t*2*pi*13.2)
 s.move(a,(o,t)=>{
   o.position.set(t*speed,t*climb,0)
   o.rotation.set(bank+.027*Math.sin(t*1.631),0,Math.atan2(climb,Math.max(.01,speed))+.031,'YXZ')
 })
}

import {footfalls} from './footfalls.js'
import {andares,lance} from './art/stories.js'
import {Box3,Vector3} from 'three'
import {group} from './mesh.js'
import {makePreset} from '../../assets/characters/presets.js'
import {applyPose} from '../../assets/animations/animator.js'
import {fundirPersonagem} from '../lotes.js'
import {makeScenery} from '../../assets/index.js'
import {rigFrame} from './pickup.js'
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const angle=x=>Math.acos(Math.max(-1,Math.min(1,x)))

// Solver de dois segmentos no plano da marcha. Os ângulos são absolutos em relação
// à vertical, de modo que a sola permaneça horizontal durante o apoio.
function bend(joints,side,y,z){
  const thigh=joints['leg'+side],calf=joints['shin'+side],foot=joints['foot'+side]
  const a=-calf.position.y,b=-foot.position.y,h=Math.hypot(y,z)
  if(h>a+b+1e-5||h<Math.abs(a-b)+1e-5)throw Error('Alvo fora do alcance da perna '+side)
  const u=Math.atan2(z,y)+angle((a*a+h*h-b*b)/(2*a*h))
  const flex=angle((h*h-a*a-b*b)/(2*a*b))
  thigh.rotation.set(-u,0,0)
  calf.rotation.set(flex,0,0)
  foot.rotation.set(u-flex,0,0)
}
export function stepsActor(s,g,{name,preset='mulher',scale=1,start,duration,steps,point,stairs=false,down=false,cargo=false}){
  if(!Number.isFinite(start)||start<0||!Number.isFinite(duration)||duration<=0||(typeof steps!=='function'&&(!Number.isInteger(steps)||steps<2))||
     !Number.isFinite(scale)||scale<1||scale>1.3)throw Error('Parâmetros de passada inválidos')
  const ch=makePreset(preset,{v8:true,...(cargo&&{held:{L:'none',R:'none'}})}),holder=group(g)
  holder.name=name
  holder.add(ch.root);ch.root.scale.multiplyScalar(scale)
  const k=ch.root.scale.y,j=ch.joints
  ch.root.updateWorldMatrix(true,true)
  // Mede no espaço local do tornozelo. O giro e a escala da vila não mudam o sapato.
  const sole=new Box3(),inv=j.footL.matrixWorld.clone().invert(),v=new Vector3()
  j.footL.traverse(mesh=>{
    if(!mesh.isMesh)return
    const attr=mesh.geometry.attributes.position,m=inv.clone().multiply(mesh.matrixWorld)
    for(let i=0;i<attr.count;i++)sole.expandByPoint(v.fromBufferAttribute(attr,i).applyMatrix4(m))
  })
  const height=-sole.min.y*k,toe=sole.max.z*k,heel=-sole.min.z*k
  // Só a extremidade voltada ao espelho do degrau limita o apoio.
  const correction=stairs?(down?Math.max(0,heel-.102):Math.min(0,.203-toe)):0
  const reach=k*(-j.shinL.position.y-j.footL.position.y-.003)
  if(typeof steps==='function')steps=steps(reach) // perna curta dá mais passos
  fundirPersonagem(ch)
  let caixa
  if(cargo){
    caixa=group(ch.root,0,.93,.37)
    const obj=makeScenery('caixa_papelao',{}),lado=new Vector3(),meio=new Vector3(),b=new Box3().setFromObject(obj)
    b.getSize(lado);b.getCenter(meio)
    const f=.4/lado.x
    obj.scale.multiplyScalar(f);obj.position.set(-meio.x*f,-meio.y*f,-meio.z*f)
    caixa.add(obj)
  }
  const points=Array.from({length:steps+1},(_,i)=>{
    const [x,y,z]=point(i,steps)
    return [x,y,z+correction]
  })
  const events=footfalls(start,duration,steps).map((event,i)=>({...event,p:points[Math.min(i+1,steps)]}))
  function pose(t){
    const q=sat((t-start)/duration)*(steps+1),i=Math.min(steps,Math.floor(q)),u=q-i
    const first=points[Math.max(0,i-1)],fixed=points[i],last=points[Math.min(steps,i+1)]
    const up=last[1]>first[1],dz=stairs?(up?smooth((u-.39)/.61):smooth(u/.61)):smooth(u)
    const dy=stairs?(up?smooth(u/.37):smooth((u-.63)/.37)):smooth(u)
    const moving=[0,first[1]+(last[1]-first[1])*dy+(stairs?.052:.094)*Math.sin(Math.PI*u)**2,
      first[2]+(last[2]-first[2])*dz]
    const p=i%2?[fixed,moving]:[moving,fixed]
    const z=(first[2]+fixed[2])*.5+(last[2]-first[2])*.5*(stairs?smooth(u):u)
    const y=Math.min(...p.map(a=>a[1]+height+Math.sqrt(Math.max(0,reach**2-(a[2]-z)**2))))
    return {x:fixed[0],y,z,p,q}
  }
  s.move(holder,(o,t)=>{
    const {x,y,z,p,q}=pose(t),swing=Math.sin((q-.5)*Math.PI)*Math.min(1,q,steps+1-q)
    applyPose(ch,{chest:[stairs?8:3,swing*5,0],head:[stairs?6:0,-swing*4,0],
      armL:[swing*24,0,0],armR:[-swing*24,0,0],forearmL:[-18,0,0],forearmR:[-18,0,0]},{t})
    o.position.set(x,y-j.hips.position.y*k,z)
    j.hips.rotation.set(0,0,0)
    for(const [idx,side] of ['L','R'].entries())bend(j,side,(y-p[idx][1]-height)/k,(p[idx][2]-z)/k)
    if(!caixa)return
    // A caixa balança com o quadril e as palmas ficam nas laterais dela.
    caixa.position.y=.93+.012*Math.sin(q*Math.PI*2)
    ch.root.updateWorldMatrix(true,true)
    const {chain}=rigFrame(ch.root)
    for(const [lado,n] of [[1,'L'],[-1,'R']])chain(j['arm'+n],j['forearm'+n],j['hand'+n],new Vector3(lado*.255,caixa.position.y+.02,.3),new Vector3(lado*.92,-.44,-1))
  })
  return {holder,ch,events,pose}
}

export function climbHouse(s,g,house,{start=0,duration=7,preset,scale,down=false}={}){
  if(!house?.opts.interior||house.opts.floors!==2)throw Error('A escada exige um sobrado mobiliado')
  const placement=group(g,...house.position)
  placement.rotation.y=house.yaw
  const pivot=group(placement,0,0,-1.71)
  pivot.rotation.y=(down?-1:1)*Math.PI/2
  return climbFlight(s,pivot,{name:'Escada · '+house.address,preset,scale,start,duration,down,from:-1.7,steps:16,rise:3.143/16})
}
// Um pé por degrau de 0,2125 m. `from` é a borda do primeiro degrau no eixo Z do pivô.
function climbFlight(s,pivot,{name,preset,scale,start,duration,down,from,steps,rise}){
  if(scale!=null&&scale>1.15)throw Error('Escala do calçado excede a profundidade dos degraus')
  return stepsActor(s,pivot,{name,preset,scale,start,duration,stairs:true,down,steps:steps+1,point:i=>{
    const n=down?steps+1-i:i
    const x=from+(n-1)*.2125+(down?.104:.007)
    return [0,Math.min(n,steps)*rise,down?-x:x]
  }})
}
export function climbTower(s,g,h,{floor=0,start=0,duration=6,preset,scale,down=false}={}){
  const {n,niveis}=andares(h)
  if(!Number.isInteger(floor)||floor<0||floor>=n)throw Error('Lance inexistente na torre: '+floor+' de '+n)
  const pivot=group(g,lance.x,niveis[floor],lance.z)
  pivot.rotation.y=down?0:Math.PI
  return climbFlight(s,pivot,{name:'Torre · lance '+(floor+1),preset,scale,start,duration,down,from:0,steps:lance.degraus,
    rise:(niveis[floor+1]-niveis[floor])/lance.degraus})
}
// Escadaria principal da comunidade: 54 degraus entre a rua e a última casa. `from` conta a partir da rua.
export function climbHill(s,g,{from=0,steps=12,start=0,duration=6,preset='carteiro_mulher',scale=1,cargo=false,side=0}={}){
  if(![from,steps].every(Number.isInteger)||from<0||steps<2||from+steps>53||Math.abs(side)>.6)throw Error('Trecho fora dos 54 degraus do morro')
  const pivot=group(g,side,0,0)
  pivot.rotation.y=Math.PI
  return stepsActor(s,pivot,{name:'Morro · degrau '+from,preset,scale,start,duration,steps,stairs:true,cargo,
    point:i=>[0,.302+(from+i)*.161,-11.76+(from+i)*.445]})
}
export function crossStreet(s,stage,plan,options,walls){
  const actor=stepsActor(s,stage,{name:'Travessia',preset:options.preset,scale:options.scale,start:plan.start,duration:plan.finish-plan.start,
    steps:reach=>Math.max(14,Math.ceil(Math.abs(plan.pedestrian(plan.finish)[2]-plan.pedestrian(plan.start)[2])/(reach*.9))),point:(i,n)=>plan.pedestrian(plan.start+(plan.finish-plan.start)*i/n)})
  const path=t=>{
    const p=actor.pose(t)
    return [p.x,p.y+.188,p.z]
  }
  walls.push({id:'pedestre/faixa',size:[.57,1.74,.57],kinematic:true,path,p:path(0)})
  return actor
}
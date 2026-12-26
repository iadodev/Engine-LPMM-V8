import {Vector3,Euler} from 'three'
import {barriers,constrain} from './cargo.js'
import {fixedTrack} from './dynamics.js'

export const anchor=[.113,.489,1.426], baseOffset=.7635
export function attachment(pose){
  return new Vector3(...anchor).applyEuler(new Euler(pose.roll,pose.yaw,pose.pitch,'YZX'))
    .add(new Vector3(pose.x,pose.y,pose.z))
}

// Posição da junção das cintas em relação à origem inicial do veículo.
// O cabo limita a distância, mas não empurra a carga se a bobina soltar depressa.
export function suspendedLoad(sample,duration,{start,end,drop,deck,wind=[0,0],obstacles=[]}){
  if(![start,end,drop,...wind].every(Number.isFinite)||wind.length!==2||start<0||end<=start||drop<.5||drop>60||
    (deck!==undefined&&!Number.isFinite(deck)))throw Error('Geometria ou tempo do guincho inválido')
  const walls=barriers(obstacles)
  const minY=deck===undefined?-Infinity:deck+baseOffset
  const head=attachment(sample(0))
  if(minY>=head.y)throw Error('Piso do guincho acima do ponto de suspensão')
  const state={x:head.x,y:Math.max(head.y-1.096,minY),z:head.z,vx:0,vy:0,vz:0}
  return fixedTrack(duration,state,(a,t,dt)=>{
    const b=attachment(sample(t+dt))
    if(minY>b.y)throw Error('Ponto de suspensão atravessou a altura de apoio')
    const f=Math.max(0,Math.min(1,(t+dt-start)/(end-start)))
    const length=1.096+(drop-1.096)*(f<.7?f*f/.7:1-(1-f)**2/.3)
    const drag=Math.exp(-.48*dt)
    const p=new Vector3(a.x+dt*(drag*a.vx+wind[0]*dt),a.y+dt*(a.vy-9.81*dt),a.z+dt*(drag*a.vz+wind[1]*dt))
    const d=p.distanceTo(b)
    if(d>length)p.lerp(b,1-length/d)
    const contact=p.y<=minY
    if(contact)p.y=minY
    if(walls.length){
      constrain(a,p,b,walls,length)
      if(p.y<minY-1e-7)throw Error('Carga sem espaço entre o piso e o obstáculo')
    }
    const friction=contact?Math.exp(-22*dt):1
    return {x:p.x,y:p.y,z:p.z,vx:friction*(p.x-a.x)/dt,vy:contact?0:(p.y-a.y)/dt,vz:friction*(p.z-a.z)/dt}
  },240)
}

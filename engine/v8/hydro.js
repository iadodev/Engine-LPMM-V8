import {controlsAt,fixedTrack} from './dynamics.js'
// Y para cima, proa em +X. Quatro pontos de apoio amostram duas ondas viajantes.
// Área e massa calibram o calado de equilíbrio num casco de sete metros.
export function sailTrack({duration=12,mass=2150,speed=0,heading=0,waves=.085,phase=0,wind=4.8,current=[0,0],controls=[{time:0,sheet:.53}]}={}){
  if(![mass,speed,heading,waves,wind,phase].every(Number.isFinite)||mass<450||mass>12000||Math.abs(speed)>16||
    waves<0||waves>.45||wind<0||wind>25||!Array.isArray(current)||current.length!==2||current.some(x=>!Number.isFinite(x)||Math.abs(x)>12))
    throw Error('Condições de navegação inválidas')
  const control=controlsAt(controls,duration,{sheet:[0,1],rudder:[-1,1],brake:[0,1]})
  const k=9.81*1025*1.57, draft=mass*9.81/(4*k)
  const wave=(x,z,t)=>waves*(.68*Math.sin(.82*x+.39*z-2.56*t+phase)+.32*Math.sin(.64*z-.49*x-1.87*t+.73))
  const start={x:0,y:0,z:0,yaw:heading,roll:0,pitch:0,vy:0,spin:0,wr:0,wp:0,speed,distance:0}
  return fixedTrack(duration,start,(a,t,dt)=>{
    const {sheet=0,rudder=0,brake=0}=control(t)
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
    const relative=wind-a.speed
    const drive=sheet*16*relative*Math.abs(relative)
    const drag=96*a.speed*Math.abs(a.speed)+(35+brake*1670)*a.speed
    const speed=a.speed+dt*(drive-drag)/mass
    const spin=a.spin+dt*(rudder*speed*Math.abs(speed)*87-(1120+450*Math.abs(speed))*a.spin)/(.94*mass)
    const x=a.x+dt*(c*speed+current[0]),z=a.z+dt*(-s*speed+current[1])
    let lift=0,torquePitch=0,torqueRoll=drive*rudder*.67
    for(const u of [-2.18,2.18])for(const v of [-.84,.84]){
      const surface=wave(x+c*u+s*v,z-s*u+c*v,t)
      const depth=draft+surface-a.y-u*a.pitch+v*a.roll
      const vertical=a.vy+u*a.wp-v*a.wr
      const f=depth>0?Math.max(0,k*depth-2180*vertical):0
      lift+=f;torquePitch+=u*f;torqueRoll-=v*f
    }
    const vy=a.vy+dt*(lift/mass-9.81)
    const wr=a.wr+dt*(torqueRoll-720*a.wr)/(mass*.85)
    const wp=a.wp+dt*(torquePitch-3100*a.wp)/(mass*3.8)
    return {x,z,y:a.y+dt*vy,vy,speed,spin,yaw:a.yaw+dt*spin,roll:a.roll+dt*wr,pitch:a.pitch+dt*wp,wr,wp,distance:a.distance+Math.abs(speed)*dt}
  },240)
}

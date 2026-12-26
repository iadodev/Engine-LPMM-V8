import {fixedTrack,controlsAt} from './dynamics.js'
const gravity=9.81
const start={x:0,y:0,z:0,yaw:0,roll:0,pitch:0,rotor:0}
const close=(v,target,rate,dt)=>v+(target-v)*(1-Math.exp(-rate*dt))
function initialState(clearance,mass){
  if(!Number.isFinite(mass)||mass<1||!Number.isFinite(clearance)||clearance<0)throw Error('Massa ou altura de voo inválida')
}
// Modelo de massa pontual em SI. +X é a proa e Y é a vertical.
// clearance é a distância inicial entre a parte inferior e o plano de pouso.
export function fixedWing({duration=5,mass=1120,area=16.2,engineThrust=2400,airspeed=39,clearance=120,controls=[{time:0}]}={}){
  initialState(clearance,mass)
  if(!Number.isFinite(engineThrust)||engineThrust<=0||!Number.isFinite(area)||area<=0||!Number.isFinite(airspeed)||airspeed<0||airspeed>140)throw Error('Asa ou velocidade inválida')
  const input=controlsAt(controls,duration,{throttle:[0,1],alpha:[-.3,.6],bank:[-1.2,1.2]})
  const initial={...start,pitch:input(0).alpha??.091,alpha:input(0).alpha??.091,vx:airspeed,vy:0,lift:0,drag:0,stall:0}
  return fixedTrack(duration,initial,(a,t,dt)=>{
    const {alpha=.091,bank=0,throttle=.46}=input(t)
    a.roll=close(a.roll,bank,3.8,dt);a.alpha=close(a.alpha,alpha,4.2,dt)
    const speed=Math.hypot(a.vx,a.vy),gamma=Math.atan2(a.vy,Math.max(a.vx,.001))
    const q=.5*1.225*area*speed**2
    const beyond=Math.max(0,Math.abs(a.alpha)-.255)
    const cl=(.26+5.14*a.alpha)*Math.exp(-5.1*beyond)
    a.stall=beyond>0?1:0
    a.lift=q*cl;a.drag=q*(.044+.055*cl**2+.71*beyond)
    const thrust=throttle*engineThrust
    const forward=(thrust*Math.cos(a.alpha)-a.drag)/mass
    const normal=(a.lift*Math.cos(a.roll)+thrust*Math.sin(a.alpha))/mass
    a.vx=Math.max(0,a.vx+(forward*Math.cos(gamma)-normal*Math.sin(gamma))*dt)
    a.vy+=(forward*Math.sin(gamma)+normal*Math.cos(gamma)-gravity)*dt
    a.yaw-=a.lift*Math.sin(a.roll)*dt/(mass*Math.max(4,a.vx))
    a.y+=a.vy*dt
    if(a.y<=-clearance){a.y=-clearance;a.vy=Math.max(0,a.vy);a.vx=Math.max(0,a.vx-.44*dt)}
    a.x+=Math.cos(a.yaw)*a.vx*dt;a.z-=Math.sin(a.yaw)*a.vx*dt
    a.pitch=Math.max(-1.2,Math.min(1.2,Math.atan2(a.vy,Math.max(a.vx,1))+a.alpha))
    a.rotor+=dt*2*Math.PI*(6+throttle*14)
    return a
  },240)
}
// Empuxo orientado pela atitude do disco. collective=1 equilibra o peso em voo nivelado.
export function rotorcraft({duration=5,mass=1340,clearance=0,controls=[{time:0}]}={}){
  initialState(clearance,mass)
  const input=controlsAt(controls,duration,{collective:[0,1.65],cyclic:[-.47,.47],bank:[-.63,.63],yawRate:[-1.3,1.3]})
  return fixedTrack(duration,{...start,vx:0,vy:0,vz:0,thrust:1,turn:0},(a,t,dt)=>{
    const {collective=1,cyclic=0,bank=0,yawRate=0}=input(t)
    a.roll=close(a.roll,bank,4,dt);a.pitch=close(a.pitch,-cyclic,4,dt)
    a.turn=close(a.turn,yawRate,4,dt);a.yaw+=a.turn*dt
    a.thrust=close(a.thrust,collective,5,dt)
    const accel=gravity*a.thrust,drag=.5*1.225*3.2*Math.hypot(a.vx,a.vy,a.vz)/mass
    const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    const forward=-Math.sin(a.pitch)*Math.cos(a.roll),right=Math.sin(a.roll)
    a.vx+=(accel*(c*forward+s*right)-drag*a.vx)*dt
    a.vz+=(accel*(-s*forward+c*right)-drag*a.vz)*dt
    a.vy+=(accel*Math.cos(a.pitch)*Math.cos(a.roll)-gravity-(drag+.25)*a.vy)*dt
    a.y+=a.vy*dt
    if(a.y<=-clearance){a.y=-clearance;a.vy=Math.max(0,a.vy);a.vx*=.96;a.vz*=.96}
    a.x+=a.vx*dt;a.z+=a.vz*dt
    a.rotor+=dt*2*Math.PI*5.37
    return a
  },240)
}
export function aircraftPose(object,pose){
  object.position.set(pose.x,pose.y,pose.z)
  object.rotation.set(pose.roll,pose.yaw,pose.pitch,'YZX')
}

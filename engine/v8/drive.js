import {group,pi,wheel} from './mesh.js'
import {roadHeight,suspension} from './suspension.js'
import {controlsAt,fixedTrack} from './dynamics.js'

// Modelo bicicleta, esterço em radianos. Projeta a velocidade na pista incluindo a componente da gravidade.
export function drive(keys,duration,{base=2.56,track=1.806,power=5.4,braking=9,ground=()=>0,rear=false}={}){
  if(!(Number.isFinite(base)&&base>0))throw Error('Entre-eixos inválido')
  const input=controlsAt(keys,duration,{gas:[0,1],brake:[0,1],steer:[-.9,.9]})
  // rear: o giro nasce no eixo traseiro, que rola sem escorregar de lado. Sem ele, vale a trajetória das cenas antigas.
  const mid=a=>rear?{...a,x:a.x+Math.sin(a.yaw)*base/2,z:a.z+(Math.cos(a.yaw)-1)*base/2}:a
  const track0=fixedTrack(duration,{x:0,z:0,yaw:0,speed:0,distance:0,steer:input(0).steer??0},(a,t,dt)=>{
    const {gas=0,brake=0,steer=0}=input(t)
    a.steer=steer
    const dx=Math.sin(a.yaw)*base/2,dz=Math.cos(a.yaw)*base/2
    const c=mid(a),grade=Math.atan2(ground(c.x+dx,c.z+dz)-ground(c.x-dx,c.z-dz),base)
    if(!Number.isFinite(grade))throw Error('Terreno inválido no eixo')
    a.speed=Math.max(0,a.speed+dt*(power*gas-braking*brake-.015*a.speed*a.speed-.13-9.81*Math.sin(grade)))
    const ds=a.speed*dt*Math.cos(grade)
    a.yaw+=ds*Math.tan(steer)/base
    a.x+=Math.sin(a.yaw)*ds;a.z+=Math.cos(a.yaw)*ds;a.distance+=a.speed*dt
    return a
  })
  const path=rear?t=>mid(track0(t)):track0
  return suspension(path,duration,ground,{base,track})
}
export function coupe(s,g,{color=0xe65929,controls=[{time:0,gas:1},{time:1.45,brake:1}],duration=5,door=0,profile,rear=false}={}){
  const root=group(g),body=group(root),dark=0x212838
  const ground=roadHeight(profile),desired=drive(controls,duration,{ground,rear})
  let state=desired
  root.name='chassi'
  s.move(root,(o,t)=>{const a=state(t);o.position.set(a.x,a.y,a.z);o.rotation.y=a.yaw})
  body.name='carroceria'
  s.move(body,(o,t)=>{const a=state(t);o.rotation.set(a.pitch,0,a.roll,'ZXY')})
  s.rounded(body,color,0,.66,0,1.87,.59,4.27,.126)
  for(let i=-3;i<=3;i++)s.box(body,0x636973,i*.105,.633,2.171,.028,.17,.03)
  for(const side of [-1,1]){
    s.rounded(body,color,side*.978,1.142,.743,.18,.124,.172,.03)
    s.box(body,dark,side*.976,1.142,.652,.147,.085,.018)
    s.bar(body,dark,[side*.824,.972,.763],[side*1.022,1.146,.738],.038)
    s.rounded(body,dark,side*.421,1.332,-.378,.34,.233,.189,.056)
    s.cyl(body,0x858990,side*.687,.376,-2.144,.069,.201,12).rotation.x=pi/2
  }
  s.box(body,dark,0,.42,0,1.9,.13,4.28)
  s.box(body,dark,0,.64,2.143,.87,.22,.04)
  s.box(body,color,0,1.55,-.18,1.66,.13,1.82)
  for(const a of [-1,1]){
    s.box(body,0xffefbb,.668*a,.815,2.16,.48,.167,.058)
    s.box(body,0xef3523,.68*a,.82,-2.16,.45,.17,.045)
    s.box(body,dark,a*.44,1.1,-.4,.55,.59,.26)
    s.box(body,0x93c7dc,0,1.23,a*1.147-.16,1.58,.82,.044,.54).rotation.x=-a*.62
    for(const b of [-1,1]){
      s.bar(body,color,[a*.816,.89,b*1.4-.14],[a*.798,1.52,b*.91-.14],.061)
      const pivot=group(root,a*.903,.36,b*1.28)
      const w=wheel(s,pivot,0,0,0,.359)
      s.move(w,(o,t)=>o.rotation.x=state(t).distance/.359)
      const index=(a>0?2:0)+(b>0?1:0)
      pivot.name='roda'+index
      s.move(pivot,(o,t)=>{
        const pose=state(t)
        o.position.y=.359+pose.wheels[index]
        if(b>0)o.rotation.y=Math.atan2(2.56*Math.tan(pose.steer),2.56-a*.903*Math.tan(pose.steer))
      })
    }
    const panel=group(body,a*.94,0,.87)
    s.box(panel,color,0,.821,-.64,.07,.52,1.34)
    s.box(panel,0x90bad4,0,1.25,-.63,.04,.48,1.29,.43)
    s.box(panel,dark,a*.05,.95,-1.1,.056,.05,.22)
    s.move(panel,(o,t)=>o.rotation.y=-a*door*Math.min(1,Math.max(0,(t-2.7)*2)))
  }
  s.cyl(body,dark,-.4,1.126,.352,.19,.066,12).rotation.x=1.18
  return {desired,bind(fn){
    state=suspension(t=>{
      const p=fn(t),step=1/120,start=Math.min(Math.max(0,t-step),Math.max(0,duration-step))
      return {...p,speed:(fn(start+step).distance-fn(start).distance)/step}
    },duration,ground)
  }}
}
export function burst(s,g,{atTime:at=.8,color=0xffad26,radius=1,count=20}={}){
  for(let i=0;i<count;i++){
    const a=i*2.4,speed=1+i%5*.35
    const p=s.orb(g,i%2?color:0xffdc7b,0,0,0,.052)
    s.move(p,(o,t)=>{
      const u=t-at
      o.visible=u>=0&&u<.58
      o.position.set(Math.sin(a)*u*speed*radius,u*(2.85-4.9*u),Math.cos(a)*u*speed*radius)
    })
  }
}

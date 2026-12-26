import {fixedTrack} from './dynamics.js'

// O perfil longitudinal e a inclinação transversal são compartilhados pela pista e pelos pneus.
export function roadHeight({samples=[[-12,0],[60,0]],crossfall=0}={}){
  if(!Array.isArray(samples)||samples.length<2||!Number.isFinite(crossfall)||Math.abs(crossfall)>.35)throw Error('Perfil da pista inválido')
  for(const [i,p] of samples.entries()){
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||i&&samples[i-1][0]>=p[0])throw Error('Seção inválida na pista '+i)
  }
  return (x,z)=>{
    let i=0,j=samples.length-1
    while(j-i>1){
      const m=(i+j)>>1
      if(samples[m][0]<=z)i=m;else j=m
    }
    const [z0,h0]=samples[i],[z1,h1]=samples[j]
    return h0+(h1-h0)*Math.max(0,Math.min(1,(z-z0)/(z1-z0)))+x*crossfall
  }
}
export const corners=[[-1,-1],[-1,1],[1,-1],[1,1]]
export function suspension(path,duration,ground,{base=2.56,track=1.806,hz=120,stiffness=162,damping=21}={}){
  if(![base,track,stiffness,damping].every(v=>Number.isFinite(v)&&v>0)||stiffness>1200||damping>80||hz<100)throw Error('Suspensão inválida')
  function sample({x,z,yaw}){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    return corners.map(([a,b])=>{
      const height=ground(x+c*track*a/2+s*base*b/2,z-s*track*a/2+c*base*b/2)
      if(!Number.isFinite(height))throw Error('Terreno inválido na roda '+a+','+b)
      return height
    })
  }
  // Carro rola para fora da curva; duas rodas deitam para dentro até o peso equilibrar a força lateral.
  const roll=track<.1?-track/19.62:.004
  const initial=sample(path(0))
  const axles=fixedTrack(duration,{h0:initial[0],h1:initial[1],h2:initial[2],h3:initial[3],v0:0,v1:0,v2:0,v3:0},(p,t,dt)=>{
    const a=path(t),b=path(t+dt),heights=sample(b)
    const forward=Math.max(-12,Math.min(9,(b.speed-a.speed)/dt)),side=(b.yaw-a.yaw)*b.speed/dt
    for(const [i,[x,z]] of corners.entries()){
      const target=heights[i]+.0045*z*forward+roll*x*Math.max(-10,Math.min(10,side))
      const h='h'+i,v='v'+i
      p[v]+=dt*(stiffness*(target-p[h])-damping*p[v])
      p[h]+=dt*p[v]
      // Batentes de fim de curso, sem deslocar a roda para dentro da pista.
      const gap=p[h]-heights[i]
      if(Math.abs(gap)>.145){p[h]=heights[i]+Math.sign(gap)*.145;if(p[v]*gap>0)p[v]=0}
    }
    return p
  },hz)
  return time=>{
    const point=path(time),{h0,h1,h2,h3}=axles(time)
    const y=(h0+h1+h2+h3)/4
    const pitch=Math.atan2(h0+h2-h1-h3,base*2)
    const roll=Math.atan2(h2+h3-h0-h1,track*2)
    return {...point,y,pitch,roll,wheels:sample(point).map(v=>v-y)}
  }
}
export function gradeRoad(s,g,{profile={},width=7.6}={}){
  if(!Number.isFinite(width)||width<2)throw Error('Largura da pista inválida')
  const at=roadHeight(profile),sections=profile.samples??[[-12,0],[60,0]]
  const w=width/2
  const strip=(key,color,x0,x1,y0,y1,z0,z1)=>{
    const node=(x,z,h)=>[x,at(x,z)+h,z],points=[]
    const zs=[z0,...sections.map(p=>p[0]).filter(z=>z>z0&&z<z1),z1]
    for(let i=1;i<zs.length;i++){
      const a=node(x0,zs[i-1],y0),b=node(x0,zs[i],y0),c=node(x1,zs[i],y1),d=node(x1,zs[i-1],y1)
      points.push(...a,...b,...c,...a,...c,...d)
    }
    s.surface(g,key,color,points)
  }
  const start=sections[0][0],end=sections.at(-1)[0]
  if(end-start>2000)throw Error('Trecho de via excede 2 km')
  strip('asfalto',0x424251,-w,w,0,0,start,end)
  for(const k of [-1,1]){
    strip('faixa',0xf2e8c9,k*w-.37*k-.055,k*w-.37*k+.055,.012,.012,start,end)
    strip('berma',0x928e89,k*w+.31*k-.31,k*w+.31*k+.31,0,0,start,end)
    const slope=k===1?[w+.62,w+20,0,-3.6]:[-w-20,-w-.62,-3.6,0]
    strip('talude',0x749340,...slope,start,end)
    for(let z=start;z<end;z+=3){
      const x=k*(w+.24)
      s.box(g,0x958e83,x,at(x,z)+.292,z,.098,.61,.106)
      const z1=Math.min(z+3,end)
      s.bar(g,0xb7bbbc,[x,at(x,z)+.46,z],[x,at(x,z1)+.46,z1],.085,6)
      s.box(g,0xfece53,x-k*.079,at(x,z)+.487,z,.04,.103,.146)
    }
  }
}

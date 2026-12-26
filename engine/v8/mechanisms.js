import {group,pi,seed} from './mesh.js'
const dark=0x272b37,steel=0x8697ac,white=0xf3f2e8,gold=0xf7ae21,red=0xc83d32,blue=0x308ac3,wood=0x975639
function room(s,g,night=false){
  const {box}=s
  box(g,night?0x232239:0xf6e2bd,0,0,-3.3,17,12,.2)
  for(let i=-7;i<=7;i++)box(g,night?0x58322a:i%2?0xcd9157:0xc68850,0,-2.4,i*.55,16.98,.22,.542)
  box(g,white,-1.8,1,-3.1,3.45,4,.23)
  box(g,night?0x141f55:0xa7d5eb,-1.8,1,-2.97,3.2,3.7,.1)
  box(g,white,-1.8,1,-2.89,.11,3.69,.09)
  if(night)s.orb(g,white,-2.6,2,-2.75,.29,.29,.05,1)
}
function coil(s,g,c,x,y,z,r,h,n){
  const pts=Array.from({length:n*14+1},(_,i)=>[x+r*Math.cos(i*pi/7),y+h*i/(14*n),z+r*Math.sin(i*pi/7)])
  s.arc(g,c,pts,.025)
}
export const mechanisms={
  fechadura(s,g){
    const {box,cyl,move}=s
    for(let i=-5;i<6;i++)box(g,i%2?0x975430:0xac6740,i*.69,0,-.55,.69,12,.3)
    box(g,steel,0,0,-.29,2.7,5,.19)
    box(g,0x694839,.1,0,-.15,2.2,4.55,.17)
    box(g,0xdddddb,1.37,0,.08,.16,6,1.04)
    box(g,white,2.47,0,.105,.9,11,1.59)
    for(const y of [1,-1.08]){
      const bolt=group(g,0,y,.1)
      box(bolt,y>0?0x3683a1:gold,.92,0,0,1.75,.42,.45)
      move(bolt,(o,t,u)=>o.position.x=.38*u)
      cyl(g,steel,-.68,y,.44,.46,.65,20).rotation.x=pi/2
    }
    box(g,0xc4d0ce,-1.47,1,.84,1.8,.2,.25)
    cyl(g,gold,-.68,-1.08,.86,.32,.4).rotation.x=pi/2
    const key=group(g,-.68,-1.08,1.14)
    box(key,dark,0,0,0,.47,.085,.14);box(key,dark,0,0,0,.085,.45,.14)
    move(key,(o,t,u)=>o.rotation.z=-2*pi*u)
    const spring=group(g,-1.1,1.61,.24)
    spring.rotation.z=-pi/2
    coil(s,spring,steel,0,0,0,.13,1.38,9)
    box(g,0xdf941c,.18,.61,.17,.17,.94,.16)
    box(g,0x397299,-.25,-.51,.19,.21,1.28,.16)
    box(g,0xa1bbca,0,0,.53,2.5,4.8,.06,.07)
  },
  ar(s,g){
    room(s,g)
    s.cyl(g,wood,0,-.95,0,1.4,.23,24)
    for(let i=0;i<4;i++)s.cyl(g,wood,Math.sin(i*pi/2),-1.62,Math.cos(i*pi/2),.085,1.31)
    s.cyl(g,0x505963,0,-.12,0,.79,1.52,22,1.32)
    s.cyl(g,0x959ea9,0,.63,0,1.07,.12,22)
    for(const y of [-.64,-.32,.19])s.cyl(g,steel,0,y,0,.958+y*.157,.044,22)
    const rnd=seed()
    for(let i=0;i<17;i++){
      const c=s.box(g,i%2?0xd6edff:white,(rnd()-.5)*1.18,.72+rnd()*.3,(rnd()-.5)*1.24,.45,.45,.45)
      c.rotation.set(rnd(),rnd(),rnd())
      if(i%6===0)s.move(c,(o,t,u)=>o.position.y=.84+.11*Math.sin(t*4+i))
    }
    s.arc(g,dark,Array.from({length:23},(_,i)=>[1.07*Math.cos(i*pi/22),.6+1.07*Math.sin(i*pi/22),0]),.047)
    s.box(g,0x299e83,-2,-1.03,-1.85,2.8,2.3,1.3)
  },
  microondas(s,g){
    const {box,cyl}=s
    box(g,0x575968,0,0,-2,10,12,.2)
    cyl(g,0x91b0c4,0,-.75,0,2.22,.21,32)
    const tray=group(g)
    s.move(tray,(o,t,u)=>o.rotation.y=(u-.5)*.78)
    for(let i=0;i<7;i++)box(tray,i%2?red:0xffdd80,0,i*.172-.54,0,2.78,.17,1.76)
    for(let i=0;i<12;i++)cyl(tray,red,Math.sin(12*i)*1.17,.594,Math.sin(i*1.7)*.66,.13,.023)
    for(let i=0;i<6;i++)box(tray,[0xf64521,0xff971c,0xffdf5f,0x4ed8ff,0x37aeff,0x3282e3][i],0,0,.892+.009*i,2.77-i*.23,1.17-i*.17,.023)
    for(let i=-2;i<=2;i++){
      const wave=group(g,i*.91,.7,0)
      s.arc(wave,0xff59ed,Array.from({length:22},(_,j)=>[.14*Math.sin(j*.63),j*.14,0]),.046)
      s.move(wave,(o,t)=>o.position.y=.8+.19*Math.sin(t*5+i))
    }
  },
  motor(s,g){
    room(s,g)
    const {box,cyl}=s
    box(g,0x342e2e,0,0,-2.5,7,6,.1)
    box(g,0xb78756,0,0,-2.36,6.6,5.5,.16)
    for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++)box(g,wood,i*.49,j*.47,-2.23,.052,.052,.03)
    const p=group(g)
    cyl(p,0xf68931,0,0,0,.89,1.55,24)
    for(const y of [.32,.46,.6])cyl(p,wood,0,y,0,.91,.065,24)
    cyl(p,dark,0,-2,0,.18,2.5)
    const combustion=cyl(p,0xffc264,0,1.26,0,.86,1.02,24)
    combustion.material.emissive.setHex(0xff9936)
    combustion.material.emissiveIntensity=2.25
    box(g,0xb9aaa1,0,-1.79,0,5.81,.19,2.65)
    box(g,0x16705d,2.02,-1.32,0,1.46,.74,1.5)
    for(const x of [1.6,2.5])cyl(g,dark,x,-1.7,.69,.28,.18).rotation.x=pi/2
    s.move(p,(o,t)=>o.position.y=.46*Math.cos(t*6))
    cyl(g,0xadcce9,0,.35,0,1,4.28,24,1,.046)
    for(const a of [-1,1])box(g,steel,a,0,0,.09,4.8,.14)
    box(g,steel,0,2.48,0,1.95,.14,1.89)
    box(g,dark,0,-2.19,0,4,.32,3)
  },
  mirante(s,g){
    const {box,orb,move}=s
    box(g,0x0c2344,0,0,-2,10,13,.2)
    for(let i=-7;i<=7;i++){
      box(g,0x265286,i*.7,0,-1.87,.011,12,.02)
      box(g,0x265286,0,i*.7,-1.86,10,.011,.02)
    }
    box(g,0x33528a,0,0,-.45,3.4,5.05,.17,.25)
    for(let i=-4;i<=4;i++)for(let j=-6;j<=6;j++){
      const b=orb(g,0x617a9c,i*.32,j*.325,0,.129,.129,.129,1)
      if(i<0)move(b,(o,t,u)=>o.position.x=i*.32+Math.max(0,Math.sin(u*2*pi-pi*.55))*.13*Math.exp(-.15*j*j))
    }
    box(g,steel,0,-2.6,0,3.72,.22,.7)
    move(orb(g,white,-1.8,0,0,.2,.15,.14),(o,t,u)=>o.position.x=-1.55-1.1*Math.abs(u-.5))
    for(let i=0;i<10;i++){
      const ray=box(g,0xfff8c0,-1.55,0,.21,.043,.82,.02)
      ray.rotation.z=i*pi/5
      move(ray,(o,t,u)=>o.visible=Math.abs(u-.5)<.17)
    }
  },
  lampada(s,g){
    room(s,g,true)
    s.orb(g,0xe0f5ff,0,.37,0,1.5,2.36,1.5,2,.32)
    s.cyl(g,0xbacee3,0,-1.56,0,.61,1.3,24,1.72,.2)
    for(let i=0;i<5;i++)s.cyl(g,steel,0,-2.18-i*.11,0,.73,.085,20)
    for(const x of [-.49,.49])s.cyl(g,dark,x,-.9,0,.048,2.42)
    const wire=s.arc
    wire(g,0xfff485,Array.from({length:51},(_,i)=>[-.49+i*.0196,.28+.052*Math.sin(i*1.54),0]),.037)
    const flash=s.orb(g,0xffeca7,0,.28,0,.47,.04,.06,1,.4)
    flash.material.emissive.setHex(0xffd36d);flash.material.emissiveIntensity=3
    s.move(flash,(o,t,u)=>o.scale.y=.019+u*.049)
  },
  geladeira(s,g){
    room(s,g)
    s.box(g,0x4a8b88,0,0,-2.96,11,9,.1)
    const {box,cyl,arc}=s
    box(g,white,-.6,0,-.89,3.4,6,1.4)
    for(let i=-7;i<=7;i++)box(g,dark,i*.15-.3,.69,.03,.038,3.8,.04)
    const pts=[]
    for(let i=0;i<9;i++){
      const d=i%2?1:-1,y=2.45-i*.41
      pts.push([-.29+d*1.25,y,.14],[-.29-d*1.25,y,.14])
    }
    arc(g,0x302933,pts,.055)
    cyl(g,dark,-.3,-1.93,0,.63,1.24,16)
    s.orb(g,dark,-.3,-1.35,0,.637,.38,.637,1)
    arc(g,wood,[[.02,-1.38,0],[.02,-1.01,.1],[.96,-1.01,.1],[.96,-.85,.14]],.06)
    for(let i=0;i<4;i++){
      const a=group(g,.6,1.9-i*.75,.4)
      arc(a,0xf45c26,Array.from({length:17},(_,j)=>[j*.092,Math.sin(j)*.09,0]),.03)
      s.move(a,(o,t)=>o.position.x=.45+.28*Math.sin(t*4))
    }
  }
}

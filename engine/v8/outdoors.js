import {group,pi,seed,home,tree,wheel} from './mesh.js'
const dark=0x2a303b,gold=0xffb819,red=0xe24031,white=0xf7f7ef,grass=0x74b94f,blue=0x3b92c4
export function river(s,g,y=-2){
  s.box(g,blue,0,y,0,36,.42,80)
  const r=seed()
  for(const a of [-1,1]){
    s.box(g,grass,a*10,y+.25,0,15,.55,44)
    for(let i=0;i<94;i++)tree(s,g,a*(3+r()*10),y+.5,6-r()*19,.45+r()*1.36)
    for(let i=0;i<7;i++)s.orb(g,0x659752,a*(2+r()*10),y,-12-r()*7,5,3+r()*6,5,1)
  }
}
export function facade(s,g,x,y,z,w,h,depth,color){
  s.box(g,color,x,y+h/2,z,w,h,depth)
  s.box(g,white,x,y+h,z,w+.16,.17,depth+.19)
  for(let j=0;j<Math.floor(h/1.3);j++){
    for(let i=-1;i<=1;i++)s.box(g,j%3?0x487388:0x74abba,x+i*w*.29,y+.76+j*1.3,z+depth*.5,w*.21,.79,.08)
    s.box(g,white,x,y+.23+j*1.3,z+depth*.5,w+.05,.105,.21)
  }
}
export function compact(s,g,color=red){
  s.box(g,color,0,.69,0,1.76,.73,3.79)
  s.box(g,0x2c4654,0,1.29,-.17,1.55,.7,2.38)
  s.box(g,color,0,1.63,-.17,1.59,.12,2.46)
  for(const a of [-1,1]){
    s.box(g,color,a*.77,1.3,-.23,.082,.65,.12)
    for(const z of [-1,1]){
      wheel(s,g,a*.83,.36,z*1.25,.36)
      s.box(g,z>0?white:0xff4f1d,a*.59,.79,z*1.9,.47,.185,.052)
    }
  }
}
export function deck(s,g){
  s.box(g,dark,0,0,0,15,.18,1.5)
  for(let i=-7;i<=7;i++)s.box(g,white,i,.1,0,.5,.012,.039)
  for(const z of [-.72,.72]){
    s.box(g,white,0,.27,z,15,.049,.05)
    for(let i=-15;i<=15;i++)s.box(g,dark,i*.5,.17,z,.033,.28,.036)
    for(const a of [-1,1])s.box(g,red,a*2.2,.58,z,.18,4.46,.18)
    const pts=[]
    for(let i=-15;i<=15;i++){
      const x=i*.2,y=.72+2.08*Math.min(1,x*x/4.84)
      pts.push([x,y,z]);s.bar(g,dark,[x,.27,z],[x,y,z],.012)
    }
    s.arc(g,dark,pts,.042)
  }
  for(const a of [-1,1])s.box(g,red,a*2.2,2.58,0,.18,.18,1.58)
}
export function airliner(s,g){
  s.cyl(g,white,0,0,0,.44,6,18).rotation.z=pi/2
  for(const a of [-1,1]){
    s.orb(g,white,3*a,0,0,.78,.441,.441,2)
    for(let i=-9;i<=9;i++)s.box(g,0x283748,i*.27,.08,.426*a,.12,.155,.035)
    s.box(g,0x1c5097,0,-.127,.421*a,6,.075,.034)
    s.box(g,white,.26,-.13,a*1.69,1.24,.095,3.17).rotation.y=.44*a
    s.cyl(g,0xa6b6c6,-.24,-.43,a*1.54,.31,.96,16).rotation.z=pi/2
    s.cyl(g,dark,-.73,-.43,a*1.54,.263,.05,16).rotation.z=pi/2
    s.box(g,white,3,.13,a*.69,.57,.09,1.39).rotation.y=.34*a
  }
  s.box(g,0x19549d,3.02,.65,0,.8,1.32,.12).rotation.z=-.41
}
export const outside={
 metro(s,g){
  s.box(g,dark,0,-1.5,-12,7,.1,41)
  for(let i=-2;i<=2;i++)s.box(g,white,i*1.28,-1.427,-12,.034,.025,41)
  const rand=seed()
  for(let k=-2;k<=2;k++){
    const row=group(g,k*1.24,-1.45,0)
    for(let i=-2;i<18;i++){
      const car=group(row,0,0,4-i*2.24)
      car.scale.setScalar(.45);compact(s,car,[0xa62422,0xb6ad96,0x243e72,0x1d5148,0x494658][Math.floor(rand()*5)])
    }
    s.move(row,(o,t,u)=>o.position.z=u*.55*(k%2?.36:1))
  }
  for(const a of [-1,1]){
    s.box(g,0xcec8af,a*4,-1.47,-12,1.62,.32,41.02)
    const b=group(g,a*6,-1.4,0);b.rotation.y=-a*pi/2
    for(let i=-9;i<=9;i++){
      facade(s,b,i*3.52,0,0,3.5,8+rand()*7,2.81,i%2?0xd7c3a5:0xb1bcc9)
      tree(s,g,a*3.61,-1.27,i*3,1.78)
    }
  }
 },
 bungee(s,g){
  river(s,g,-3.4)
  const tower=group(g,-1.21,-3.15,0)
  s.box(g,grass,-2.43,-3.01,0,3.9,.22,3.71)
  for(const a of [-.51,.51])for(const b of [-.51,.51])s.cyl(tower,dark,a,3,b,.052,6)
  for(const a of [-.51,.51])for(let i=0;i<6;i++)for(const b of [-.51,.51]){
    s.bar(tower,dark,[a,i,b],[a,i+1,-b],.027)
    s.bar(tower,dark,[a,i,b],[-a,i+1,b],.027)
  }
  s.box(tower,dark,1,6,0,3.14,.14,1.22)
  s.box(tower,gold,1,6.037,.612,3.18,.087,.035)
  const line=s.cyl(tower,white,2.43,4,0,.024,4)
  const weight=group(tower,2.43,2,0)
  s.cyl(weight,gold,0,-.22,0,.074,.21,8)
  s.orb(weight,0xa05d38,0,-.39,0,.078,.081,.078,1)
  for(const a of [-1,1]){
    s.bar(weight,blue,[a*.04,-.17,0],[a*.017,0,0],.023)
    s.bar(weight,0xd88752,[0,-.2,0],[a*.21,-.29,0],.022)
  }
  s.move(line,(o,t,u)=>{o.scale.y=4.2-1.24*Math.cos(2*pi*u);o.position.y=6-o.scale.y/2})
  s.move(weight,(o,t)=>o.position.y=6-line.scale.y)
 },
 estadio(s,g){
  for(let i=-8;i<=8;i++)s.box(g,i%2?0x32984d:0x44aa55,i*.79,-.07,0,.79,.14,8)
  s.box(g,white,0,.012,0,.054,.02,7.97)
  s.arc(g,white,Array.from({length:49},(_,i)=>[1.32*Math.cos(i*pi/24),.038,1.32*Math.sin(i*pi/24)]),.024)
  for(const a of [-1,1])for(let j=0;j<6;j++){
    s.box(g,0xbec8d6,0,.21*j,a*(4.18+.29*j),14,.24,.32)
    for(let i=-20;i<=20;i++){
      s.cyl(g,i%2?gold:0x5532a1,i*.32,.21*j+.22,a*(4.18+.29*j),.105,.22,6)
      s.orb(g,0x9c613e,i*.32,.21*j+.41,a*(4.18+.29*j),.091)
    }
  }
  s.box(g,0xbcbacd,0,1.92,-5.49,13,.18,2.3)
  for(let i=-6;i<=6;i++)s.box(g,dark,i,1.16,-5.84,.065,1.62,.08)
  for(let i=0;i<20;i++){
    const p=group(g,Math.sin(i*4)*4,0,Math.cos(i*3.8)*3.51)
    s.cyl(p,i%2?gold:0x603cac,0,.21,0,.098,.26,7)
    s.orb(p,0xa36a44,0,.42,0,.103)
    for(const a of [-1,1]){
      s.bar(p,dark,[0,.21,0],[.1*a,0,.14*a],.036)
      s.bar(p,0xc88756,[.08*a,.31,0],[.16*a,.19,-.06*a],.032)
    }
    s.move(p,(o,t,u)=>o.position.x=Math.sin(i*4)*4+.35*u)
  }
 },
 aviao(s,g){
  river(s,g,-3.74)
  const jet=group(g)
  jet.rotation.y=.16
  airliner(s,jet)
  s.move(jet,(o,t,u)=>{o.position.x=.66-u*1.15;o.rotation.x=-.1+.13*u})
 },
 paraquedas(s,g,{gomas=false,edition=1}={}){
  s.box(g,edition===2?0x689238:0x80b75b,0,-4,0,36,.12,36)
  if(edition===2){
    for(let i=-16;i<=16;i++)tree(s,g,i*.66,-3.97,-4.98+i*.21,.78+Math.sin(i)*.15,0x254415)
  }else for(let i=0;i<60;i++)tree(s,g,Math.sin(i*2)*7,-3.97,-5+Math.cos(i*4),.6)
  const chute=group(g)
  // Um painel de tecido, com o mesmo raio e a mesma altura nos dois bordos.
  const gore=[]
  function point(i,j){
    const u=i/7,v=j/4,phi=v*pi/10
    const r=(edition===2?.506:.47)+(edition===2?1.454:1.49)*u+.09*Math.sin(v*pi)*u
    return [r*Math.sin(phi),.84*Math.sqrt(1-u*u)+.11*Math.sin(v*pi),r*Math.cos(phi)]
  }
  if(gomas){
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
      const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),w=point(i,j+1)
      gore.push(...p,...q,...r,...p,...r,...w)
    }
  }else s.orb(chute,white,0,-.03,0,1.93,.88,1.93,2)
  for(let i=0;i<20;i++){
    const a=group(chute);a.rotation.y=i*pi/10
    if(gomas){
      const panel=s.surface(a,'gomos20',i%2?(edition===2?0xcfc8bb:white):(edition===2?0xbf6938:0xd95424),gore)
      if(edition===2)panel.castShadow=false
    }
    else s.orb(a,i%2?white:0xe95229,0,0,1.1,.34,.72,1.01,2).rotation.x=.29
    const line=s.bar(a,white,[0,gomas?0:-.35,1.96],[0,-2.46,0],.008)
    if(edition===2)line.castShadow=false
  }
  if(!gomas)s.cyl(chute,0x56a9c7,0,.82,0,.43,.22,20)
  else for(const a of [-1,1])s.orb(chute,blue,a*.14,-1.98,.11,.11,.12,.11)
  if(edition===2){
    for(const a of [-1,1])s.orb(chute,0x70afdb,a*.191,-1.946,.09,.152,.178,.159,1)
    s.orb(chute,0x699ecc,0,-1.773,-.128,.19,.199,.169,1)
  }
  s.orb(chute,0xffcf34,0,-2.55,0,.11,.25,.11)
  s.orb(chute,0x492e2a,0,-2.26,0,.13,.135,.13)
  for(const a of [-1,1])s.bar(chute,blue,[a*.04,-2.75,0],[a*.08,-3.16,0],.051)
  s.move(chute,(o,t,u)=>{o.rotation.y=u*.89;o.position.y=.63-u})
 },
 ponte(s,g){
  river(s,g,-1.42);deck(s,g)
  const b=group(g,0,-1.04,2.67)
  s.box(b,0x8e3124,0,0,0,2.68,.36,1.12)
  s.box(b,dark,0,.18,0,2.73,.11,1.15)
  s.orb(b,0xb9a470,0,.23,0,1.2,.34,.47,1)
  s.move(b,(o,t,u)=>o.position.x=u*1.5-1.13)
 },
 rua(s,g){
  s.box(g,dark,0,-1.46,0,6,.13,30)
  for(const x of [-4.8,4.8])for(let i=0;i<6;i++){
    const h=group(g,x,-1.38,3-i*3)
    h.rotation.y=x<0?pi/2:-pi/2
    home(s,h,0,0,0,2.79,2.8,2.35,i%2?0xffeba4:0x96cabb)
    tree(s,h,-1.3,0,1.5,1.85)
  }
  const r=group(g,0,-1.37,0)
  s.box(r,gold,0,.88,0,2.45,.64,2.76)
  s.box(r,gold,0,2.73,-.38,2,.17,1.85)
  s.box(r,dark,0,1.48,-.7,1.19,1.14,.5)
  s.box(r,dark,0,1.23,0,.69,.23,.74)
  for(const x of [-.89,.89]){
    s.cyl(r,gold,x,1.93,-.88,.06,1.65)
    wheel(s,r,x,.61,-1,.6)
  }
  s.cyl(r,0x767676,0,.58,1.36,.59,2.79,24).rotation.z=pi/2
  s.move(r,(o,t,u)=>o.position.z=u*1.8-1)
 }
}

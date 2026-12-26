import {group,pi,seed} from '../mesh.js'
import {lathe,bloom} from './geometry.js'
const dark=0x281e1d,white=0xece6d9,metal=0x4e5664
export function microondas(s,g,{edition}={}){
  const fine=edition===3
  const {box,cyl}=s
  box(g,0x545461,0,0,-2.8,11,10,.12)
  cyl(g,0x969ca1,0,-1.15,0,2.22,.28,40)
  cyl(g,0x295278,0,-.92,0,2.08,.13,42)
  cyl(g,white,0,-.83,0,2.08,.09,42)
  const food=group(g)
  s.move(food,(o,t,u)=>o.rotation.y=fine?.36*Math.cos(pi*u):.22*Math.max(0,1-2*u)+.038*Math.sin(6*u))
  for(let i=0;i<7;i++)box(food,i%2?0x9a3320:0xd7ac42,0,i*.175-.657,0,2.984,.176,2.02)
  const r=seed(519)
  if(fine){
    for(let i=0;i<64;i++){
      const x=(r()-.5)*2.79,z=(r()-.5)*1.76
      s.orb(food,i%4?0xb34a23:0x8c391b,x,.483,z,.08+r()*.21,.026,.055+r()*.137,1)
    }
    for(let i=0;i<7;i++)s.arc(food,i%2?0x9c3920:0xefba51,Array.from({length:31},(_,j)=>[j*.096-1.44,i*.175-.585+.026*Math.sin(j*1.68+i),-1.012]),.075)
  }
  for(let i=0;i<66;i++){
    const x=(r()-.5)*2.81,z=(r()-.5)*1.8
    s.orb(food,i%5?0xb45121:0xa43519,x,.498,z,.046+r()*.095,.018,.045+r()*.08,1)
  }
  const stops=[0xd54816,0xfa8e1c,0xffc830,0xffeb7a,0x84dce0,0x74badd,fine?0x428ad2:0x529dcd]
  const heat=group(food)
  for(let j=0;j<=36;j++){
    const n=Math.min(5,Math.floor(j/6)),f=j/6-n
    const blend=k=>Math.round(((stops[n]>>k)&255)*(1-f)+((stops[n+1]>>k)&255)*f)
    box(heat,(blend(16)<<16)+(blend(8)<<8)+blend(0),0,-.132,1.016+j*.001,2.98-j*.018,1.227-j*.017,.003)
  }
  s.move(heat,(o,t,u)=>o.visible=u>.06)
  for(let i=-1;i<=1;i++){
    const wave=group(g,i*1.01,fine?.51:.6,fine?.4:-.12)
    s.arc(wave,0xc46acd,Array.from({length:41},(_,j)=>[.102*Math.sin(j*.297),j*.071,0]),.047)
    for(const ob of wave.children)bloom(ob,0xf93dfa,.56)
    if(fine){
      const halo=group(wave)
      s.arc(halo,0xf48bd9,Array.from({length:41},(_,j)=>[.102*Math.sin(j*.297),j*.071,0]),.104)
      for(const m of halo.children){bloom(m,0xf350ca,.72);m.material.transparent=true;m.material.opacity=.131;m.material.depthWrite=false}
    }
    s.move(wave,(o,t)=>o.scale.y=.91+.12*Math.sin(t*5+i))
  }
  box(g,0x080814,0,-2.38,2.31,10,2.42,.06)
}
export function mirante(s,g){
  const {box,orb}=s
  box(g,0x061d39,0,0,-2.54,14,12,.1)
  for(let i=-6;i<=6;i++){
    box(g,0x133865,i*1.52,0,-2.46,.018,13,.02)
    box(g,0x133865,0,i*1.52,-2.46,11,.018,.023)
  }
  box(g,0x405577,0,0,-.37,3.04,4.87,.11,.48)
  box(g,0x3a5983,0,0,.14,2.93,4.71,.025,.076)
  for(let i=-4;i<=4;i++)for(let j=-6;j<=6;j++){
    const b=orb(g,0x868499,i*.31,j*.317,0,.109,.109,.109,2)
    s.move(b,(o,t,u)=>{
      const shift=Math.exp(-((u-.5)**2)*160-.22*j*j-.27*(i+4)**2)
      o.position.x=i*.31+.187*shift
    })
  }
  box(g,0x424650,0,-2.49,0,3.45,.24,.76)
  for(const x of [-1,1])for(const a of [-1,1])s.cyl(g,0x5a5144,x,a*2.84,-.24,.021,1.13)
  bloom(box(g,0x6b9cbc,-1.42,-.086,.24,.076,4.43,.035),0x508bc6,.59)
  const hammer=group(g,-1.66,-.22,0)
  hammer.scale.setScalar(.849)
  s.cyl(hammer,metal,-.42,0,0,.115,.82).rotation.z=pi/2
  s.box(hammer,0x884424,-.43,-.73,0,.154,1.48,.166)
  s.box(hammer,0xb12216,-.43,-1.46,0,.18,.66,.185)
  s.move(hammer,(o,t,u)=>{o.rotation.z=-.95+.41*Math.sin(pi*u);o.position.x=-1.59-.66*Math.abs(u-.5)})
  for(let i=0;i<10;i++){
    const a=i*pi/5,r=i%2?.158:.32
    const ray=bloom(s.bar(g,0xffeda8,[-1.52,-.11,.28],[-1.52+r*Math.sin(a),-.11+r*Math.cos(a),.28],.017),0xffe8a7,.6)
    s.move(ray,(o,t,u)=>o.visible=Math.abs(u-.5)<.14)
  }
}
export function lampada(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,cyl}=s
  if(polish){
    bloom(box(g,0x172942,0,0,-3.41,19,12,.1),0x152644,.72)
    for(const x of [-4,-.154])bloom(box(g,0xfff4da,x,1.97,-2.38,.201,3.43,.086),0xfff6ea,.58)
    bloom(box(g,0xf7f6e5,-2.021,.43,-2.35,3.95,.156,.082),0xfff6ea,.62)
    for(const a of [-1,1])bloom(cyl(g,0x646672,a*.4,-.42,.037,.009,1.75,8),0xb8b2ae,.42)
  }
  box(g,0x283042,0,0,-3.6,19,12,.27)
  box(g,0x071442,fine?-1.97:-2.18,1.95,-2.84,3.64,3.11,.176)
  box(g,0x355228,fine?-1.97:-2.18,.92,-2.7,3.64,.859,.14)
  for(const x of [-4,fine?-.154:-.36])box(g,0xe5dec9,x,1.97,-2.53,.23,3.43,.24)
  box(g,0xe0d8c8,-2.21,.43,-2.51,3.98,.16,.19)
  const r=seed(7)
  for(let i=0;i<18;i++)bloom(s.orb(g,white,-2.65+r()*2.12,.97+r()*1.81,-2.56,.018,.018,.018),white,.53)
  bloom(s.orb(g,white,-1.7,2.66,-2.58,.28,.28,.054,2),white,.84)
  s.orb(g,0x08133c,-1.593,2.735,-2.511,.243,.243,.062,2)
  box(g,0x171e2b,0,-1.74,-2.05,2.08,2.3,.69)
  box(g,0x75412e,0,-2.79,0,10,.13,5)
  const profile=[[.42,-2.62],[.44,-2.08],[.51,-1.61],[.68,-1.263],[1.13,-.535],[1.33,.03],[1.42,.73],[1.35,1.44],[1.15,1.93],[.81,2.31],[.55,2.42],[0,2.48]]
  const glass=lathe(s,g,'vidro',0xedf2ff,profile,64,polish?.122:fine?.079:.16)
  glass.material.roughness=fine?.141:.53
  glass.material.metalness=.21
  bloom(glass,0xbdbfbf,polish?.69:.466)
  // Lâminas transparentes tangentes ao vidro, distribuídas sobre os flancos.
  for(const side of [-1,1])for(let j=0;j<12;j++){
    const angle=.025+j*.065
    const band=group(g)
    band.rotation.y=-side*angle
    const pts=[]
    for(let i=1;i<profile.length;i++){
      const [r1,h1]=profile[i-1],[r2,h2]=profile[i]
      const a=[side*r1,h1,0],b=[side*r2,h2,0]
      const c=[side*r1*Math.cos(.067),h1,r1*Math.sin(.067)]
      const d=[side*r2*Math.cos(.067),h2,r2*Math.sin(.067)]
      pts.push(...a,...b,...c,...b,...d,...c)
    }
    bloom(s.surface(band,'reflexo-lampada-'+side,0xdbe5ee,pts,fine?.49*(1-j/12)**2:.384-j*.029),white,.53)
  }

  for(const a of [-1,1]){
    const path=profile.slice(0,-1).map(([r,h])=>[r*a,h,0])
    s.arc(g,0xe4e7eb,path,fine?.008:.015,8)
    cyl(g,0x19191e,a*.4,-.42,0,.032,1.77,16)
  }
  s.arc(g,white,[[-.55,2.42,0],[0,2.48,0],[.55,2.42,0]],.011)
  const wire=bloom(s.bar(g,0xffee94,[-.4,.419,0],[.4,.419,0],.024),0xffba3d,2.1)
  const glow=bloom(s.orb(g,0xfff5dd,0,.42,.053,.134,.065,.1,2,.42),0xffebb6,3)
  s.move(glow,(o,t,u)=>{o.scale.x=.06+.26*u;o.position.x=.13-u*.27})
  s.move(wire,(o,t,u)=>o.scale.x=.022+.005*Math.sin(u*pi))
  if(fine){
    const shaft=group(g)
    for(let i=1;i<=12;i++)bloom(s.orb(shaft,0xfff7de,0,.419,.075,i*.039,i*.034,i*.032,2,.116*(1-i/13)**2),0xffecac,1.98)
    s.move(shaft,(o,t,u)=>o.position.x=.13-u*.27)
    cyl(g,0x797f88,0,-1.992,0,.119,1.207,20,1,.49)
    for(const a of [-1,1])s.bar(g,0x7b7d79,[0,-1.41,0],[a*.396,-1.266,0],.019)
  }
  const particles=group(g)
  for(let i=0;i<35;i++)s.orb(particles,0x98a8c7,r()*1.55-.77,r()*1.74-.19,r()-.5,.036,.036,.036,1)
  s.move(particles,(o,t,u)=>{o.visible=!polish&&u>.55;o.position.y=.32*Math.sin(t);o.rotation.y=u})
}
export function geladeira(s,g,{edition}={}){
  const fine=edition===3
  const {box,cyl}=s
  box(g,0x5b9290,0,.12,-3.13,16,9,.14)
  box(g,0x543e32,0,3,-.66,15,.1,9)
  for(let x=-8;x<9;x++)for(let j=-5;j<8;j++)box(g,(x+j)%2?0x8b909d:0xb4b2ae,x*.63,-2.312,j*.63,.62,.062,.62)
  for(let j=0;j<3;j++){
    box(g,woodTone,j*.76+.29,1.57,-2.81,.59,.58,.096)
    box(g,0xa9a061,j*.76+.29,1.57,-2.75,.49,.46,.04)
  }
  box(g,0x93918e,-.62,.15,-.88,3.15,6.13,1.48)
  for(let i=-8;i<=8;i++)box(g,0x141217,i*.146-.51,.68,.094,.023,3.47,.036)
  const pipe=[]
  for(let i=0;i<6;i++){
    const d=i%2?1:-1,y=2.39-i*.654
    pipe.push([-.51+d*1.09,y,.14],[-.51-d*1.09,y,.14])
    if(i<5)for(let k=1;k<10;k++)pipe.push([-.51-d*(1.09+.22*Math.sin(k*pi/10)),y-.327+.327*Math.cos(k*pi/10),.14])
  }
  s.arc(g,0x21161c,pipe,.042)
  for(const x of [-1.85,.82])box(g,0x14151b,x,.75,.084,.064,3.48,.067)
  box(g,0x171621,-.53,-2.21,.25,2.83,.1,1.43)
  lathe(s,group(g,fine?-.119:-.28,-2.15,.47),'compressor',fine?0x10273a:0x09192c,[[.378,0],[.38,.18],[.363,.831],[.311,1.045],[.212,1.133],[0,1.175]],28)
  if(fine){
    cyl(g,0x161f29,-.119,-1.416,.47,.383,.044,32)
    for(const a of [-1,1]){
      box(g,0x18181e,-.119+a*.369,-2.118,.45,.251,.064,.35)
      cyl(g,0x999383,-.119+a*.422,-2.053,.546,.046,.075,6)
    }
    s.arc(g,0x221a1c,[[-1.6,-.875,.14],[-1.8,-1.107,.14],[-1.77,-1.638,.25],[-.44,-1.68,.47]],.045)
    for(let j=0;j<6;j++)box(g,0xe0bb93,2.635,1.981-j*.177,-2.967,1.17,.103,.12)
  }
  s.arc(g,0x853628,[[.026,-1.57,.41],[.621,-1.45,.45],[.813,-1.22,.441],[.79,-.99,.142]],.039)
  bloom(s.orb(g,0x7fb1cc,-.152,-1.218,.73,.039,.051,.025,1),0x5490c7,.65)
  for(let i=0;i<7;i++){
    const g1=group(g,.43*(i%3)-.16,1.82-i*.41,.79)
    const path=Array.from({length:25},(_,j)=>[j*.046,.68*j*.046+Math.sin(j*.65)*.042,0])
    s.arc(g1,0xef5419,path,.021)
    s.arrow(g1,0xfc531c,path[20],path[24],.025)
    s.move(g1,(o,t)=>o.position.x=.54*(i%3)-1.06+.29*Math.sin(4*t+i))
  }
}
const woodTone=0x865336

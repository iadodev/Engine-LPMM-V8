import {group,pi,seed,home,tree,roof} from './mesh.js'
const gold=0xffbc12,steel=0x676b75,cement=0xb2aba2,brown=0x86462d,white=0xf7f4e5,green=0x7bbc52,blue=0x279ce3
function land(s,g,y=-2){
  s.box(g,0xcab685,0,y-.21,0,45,.4,36)
  const r=seed(27)
  for(let i=0;i<48;i++)tree(s,g,r()*30-15,y,-4-r()*10,1+r()*3)
}
function frame(s,g,n=3,w=4.6){
  for(let i=0;i<=n;i++)s.box(g,cement,0,i*1.7,0,w+.25,.17,3.9)
  for(const x of [-w/2,0,w/2])for(const z of [-1.8,0,1.8])s.box(g,0x958c7f,x,.85*n,z,.22,1.7*n,.22)
}
export function tiles(s,g,w=17,n=10){
  for(let i=0;i<n;i++)for(let j=0;j<w;j++){
    // 4 mm entre fileiras e 3 mm na ponta da capa: telhas vizinhas não dividem o mesmo plano
    const x=(j-(w-1)/2)*.32+i%2*.004,c=[0xa64124,0xa33c1f,0xb74926][(i+j*2)%3]
    s.box(g,c,x,i*.025, i*.47,.32,.074,.55)
    s.cyl(g,c,x+.137,i*.025+.04,i*.47,.078,.556,8,1.16).rotation.x=pi/2
  }
}
function lattice(s,g,h,c=gold,r=.04){
  for(const x of [-.35,.35])for(const z of [-.35,.35])s.cyl(g,c,x,h/2,z,r,h,6)
  for(let i=0;i<h;i++)for(const a of [-.35,.35]){
    const b=i%2?.35:-.35
    s.bar(g,c,[a,i,b],[a,i+1,-b],r*.8)
    s.bar(g,c,[b,i,a],[-b,i+1,a],r*.8)
    s.bar(g,c,[a,i,-.35],[a,i,.35],r*.8)
    s.bar(g,c,[-.35,i,a],[.35,i,a],r*.8)
  }
}
export function crane(s,g,{payload=brown,rigged=false}={}){
  lattice(s,g,8)
  const a=group(g,0,8,0)
  s.move(a,(o,t,u)=>o.rotation.y=.18+.42*u)
  const boom=group(a,-1.7,0,0)
  boom.rotation.z=-pi/2;lattice(s,boom,8)
  for(const x of [-1.65,4.8])s.bar(a,steel,[0,2,0],[x,.37,0],.024)
  for(const z of [-.35,.35])s.bar(a,gold,[0,0,z],[0,2,0],.065)
  s.box(a,steel,-1.38,-.26,0,.74,1.06,.86)
  s.box(a,0x2b6582,0,-.25,.59,.82,.84,.59)
  if(rigged){
    const hook=group(a,4,0,0)
    const rope=s.cyl(a,steel,4,-1.7,0,.024,3.4)
    for(const x of [-.65,.65])for(const z of [-.41,.41])s.bar(hook,steel,[0,0,0],[x,-.58,z],.018)
    s.box(hook,gold,0,0,0,.222,.235,.17)
    s.cyl(hook,steel,0,.01,.095,.071,.054,12).rotation.x=pi/2
    s.box(hook,payload,0,-.681,0,1.58,.205,1.02)
    for(const x of [-.65,.65])s.box(hook,steel,x,-.682,0,.034,.223,1.04)
    s.move(hook,(o,t,u)=>{o.position.y=-2.18+1.14*u;o.rotation.y=.14*Math.sin(t*3)})
    s.move(rope,o=>{o.scale.y=-hook.position.y;o.position.y=hook.position.y/2})
    return
  }
  const rope=s.cyl(a,steel,4,-1.7,0,.029,3.4)
  const load=s.box(a,payload,4,-3.5,0,1.13,.5,.85)
  s.move(rope,(o,t,u)=>{o.scale.y=3.4-u*1.8;o.position.y=-o.scale.y/2})
  s.move(load,(o,t,u)=>o.position.y=-3.62+u*1.8)
}
export const builds={
 arrimo(s,g){
  const {box,bar}=s
  box(g,0x795745,0,-2,0,15,.5,15)
  box(g,0x815137,0,.24,-1.3,11.98,4,1)
  box(g,green,0,2.3,-1.3,12,.16,1.3)
  box(g,cement,-2.26,.05,.1,.42,3.6,3)
  const iron=group(g)
  for(let i=-10;i<=10;i++){
   const x=i*.171
   s.arc(iron,0x372624,[[x,2.12,0],[x,-1.57,0],[x,-1.57,1.82]],.023)
   bar(iron,brown,[-1.74,i*.18+.25,.03],[1.74,i*.18+.25,.03],.024)
   if(i>=0)bar(iron,brown,[-1.74,-1.53,i*.18],[1.74,-1.53,i*.18],.024)
  }
  s.move(iron,(o,t,u)=>o.position.y=.6*(1-u))
 },
 estufa(s,g){
  land(s,g,-1.32)
  home(s,g,0,-1.32,-6.2,5,2.85,3,0xf1b479)
  for(let i=-3;i<=3;i++)s.arc(g,0xd5e6d9,[[-2,-1.32,i],[-2,.75,i],[0,1.89,i],[2,.75,i],[2,-1.32,i]],.044)
  for(const x of [-2,0,2])s.bar(g,white,[x,x?.75:1.89,-3],[x,x?.75:1.89,3],.052)
  for(const x of [-1.47,-.49,.49,1.47]){
   s.box(g,brown,x,-1.23,0,.68,.26,6)
   for(let j=-6;j<=6;j++){
    s.cyl(g,green,x,-.81,j*.45,.027,.67)
    for(let k=0;k<4;k++)s.orb(g,[0x3a913e,0x7dbb21][k%2],x+.13*(k%2?1:-1),-1+k*.148,j*.45,.24,.094,.21)
   }
  }
  for(const a of [-1,1])s.bar(g,steel,[a*2,-1.29,-3],[a*2,.76,3],.035)
 },
 elevador(s,g){
  s.box(g,0xa99079,0,0,-1,5.6,9,.1)
  for(let i=-3;i<=3;i++){
   const y=i*1.45,flip=i%2?-1:1
   s.box(g,cement,0,y,-.21,5.6,.13,1.42)
   s.box(g,0x633422,1.79,y+.58,-.89,.62,1.14,.09)
   for(let j=0;j<12;j++)s.box(g,0xac622f,-1.94+flip*(j-5.5)*.15,y+.004+j*.12,.65,.17,.13,.89)
   s.bar(g,steel,[-1.94-.85*flip,y+.54,1.01],[-1.94+.85*flip,y+1.89,1.01],.037)
  }
  s.box(g,0x383e45,0,0,.51,1.27,9.2,.2)
  for(const x of [-.48,.48])s.cyl(g,steel,x,0,.81,.043,9)
  const car=group(g)
  s.box(car,0x394659,0,0,.83,1.06,1.42,.87)
  s.box(car,0x62676b,0,.08,1.29,.84,1.01,.04)
  s.move(car,(o,t,u)=>o.position.y=-.72+1.45*u)
 },
 torre(s,g){
  land(s,g,-2.4)
  frame(s,group(g,0,-2.32,0))
  const c=group(g,1.3,-2.35,-3.2);c.scale.setScalar(.76);crane(s,c)
 },
 telhado(s,g){
  const a=group(g,0,1.95,-1.45);a.rotation.x=.64;a.scale.set(2.4,1.8,2.1);tiles(s,a,12,7)
  s.box(a,brown,0,-.06,2.8,7.7,.14,6.3)
 },
 raio(s,g){
  const a=group(g,0,-.32,-1.22);a.rotation.x=.43;tiles(s,a,34,14)
  s.box(a,0xc5522c,0,-.19,2.9,12,.25,6.9)
  s.cyl(g,steel,0,.52,-1,.035,2.1);s.cyl(g,steel,0,-.36,-1,.15,.31)
  const bolt=group(g)
  s.arc(bolt,white,[[0,1.55,-1],[.48,2.54,-1],[.25,2.75,-1],[1.25,5,-1]],.055)
  const light=s.orb(bolt,0xbaffc5,0,1.6,-1,.39,.46,.41,1,.65)
  light.material.emissive.setHex(0x99ffab);light.material.emissiveIntensity=4
  s.move(bolt,(o,t,u)=>o.visible=Math.abs(u-.5)<.16||Math.abs(u-.22)<.04)
  const rain=group(g),r=seed()
  for(let i=0;i<190;i++){
    const x=r()*9-4.5,y=r()*12-4,z=r()*6-2
    s.bar(rain,0xb5daef,[x,y,z],[x-.025,y+.24,z],.006)
  }
  s.move(rain,(o,t)=>o.position.y=-t*1.82)
 },
 barragem(s,g){
  s.box(g,0x797365,0,-2.42,0,23,2.34,2)
  const r=seed(23)
  for(let i=0;i<260;i++)s.orb(g,i%2?0x827e74:0x958977,8*r()-4,-1.5-2*r(),1,.13+r()*.18,.15+i*.0001,.13)
  s.box(g,0x6dc5eb,2.63,.34,0,4.5,3.2,1.7)
  s.box(g,0xc7a782,0,.4,0,.86,3.34,1.96)
  for(let i=0;i<50;i++)s.box(g,0xdea452,-.42-i*.012,-1.21+(49-i)*.059,.07,.05+i*.024,.085,2.04)
  for(let i=0;i<7;i++)s.arrow(g,0x1765b7,[1+i*.188,1.64-i*.42,1.16],[.47,1.64-i*.42,1.16],.042)
  s.arrow(g,0x28b641,[-.48,1.63,1.17],[-.48,-.93,1.17],.074)
 },
 encosta(s,g){
  for(let i=-18;i<=18;i++){
   s.box(g,0x806750,i*.28,i*.098-3.7,0,.29,4.2+i*.196,6)
   s.box(g,green,i*.28,i*.196-1.54,0,.29,.075,6)
  }
  s.box(g,cement,0,.63,0,4.3,.2,3)
  for(const x of [-1.83,0,1.8])for(const z of [-1.2,1.2])s.box(g,cement,x,-1.13,z,.18,3.54,.18)
  home(s,g,0,.72,0,4.1,2.8,2.75,0xef9a57)
  s.box(g,cement,0,.64,1.66,4.24,.17,.79)
  for(const x of [-1.9,1.9])s.cyl(g,white,x,2.09,1.84,.074,2.8)
  s.box(g,0xbc4931,0,3.53,1.64,4.51,.11,1.06)
  for(let i=0;i<4;i++)s.arrow(g,gold,[2.4-i*1.23,.01-i*.86,3.12],[1.52-i*1.23,-.606-i*.86,3.12])
 },
 casa(s,g){
  land(s,g,-1.56)
  s.box(g,0xd4b289,0,-1.57,0,12,.21,11)
  for(let k=0;k<4;k++){
   const wall=group(g);wall.rotation.y=k*pi/2
   for(let j=0;j<16;j++)for(let i=-4;i<=4;i++)s.box(wall,(i+j)%3?0x7a3222:0x94341d,i*.391+(j%2)*.09,j*.149-1.39,1.8,.379,.139,.14)
   s.box(wall,cement,1.8,-.23,1.8,.21,2.57,.21)
   s.box(wall,cement,0,1.03,1.8,3.73,.14,.21)
  }
 },
 grua(s,g){
  land(s,g,-4)
  const a=group(g,-1.54,-4,0);a.scale.setScalar(.84);crane(s,a)
  frame(s,group(g,.804,-4,-1.78),2,3.9)
  for(let i=-6;i<=6;i++)home(s,g,3*i,-4,-6,2.77,2.8+(i*i%4))
 },
 sacada(s,g){
  for(const a of [-1,1])s.box(g,0xfcdc5c,a*3.2,0,-1.25,3.9,9,.27)
  s.box(g,0xfcdc5c,0,-2.004,-1.25,2.6,4,.27)
  s.box(g,0xfcdc5c,0,3.82,-1.25,2.6,1.44,.27)
  for(const x of [-1.2,1.2])s.box(g,white,x,1.57,-1.12,.17,3.24,.34)
  s.box(g,white,0,3.15,-1.12,2.62,.17,.34)
  s.box(g,0xe6d5bc,0,1.65,-4.21,8,3.32,.1)
  for(const x of [-2.73,2.73])s.box(g,white,x,1.57,-2.5,.21,3.2,4)
  for(let i=-6;i<=6;i++)for(let j=1;j<=7;j++)s.box(g,(i+j)%2?0xece2d5:0xd2ccbe,i*.49,-.035,-.6-j*.49,.48,.07,.48)
  s.cyl(g,0xb43c31,-.5,.02,-1.9,.59,.04,24)
  s.box(g,0x432f1a,.54,.35,-3,1.6,.69,1.86)
  s.box(g,0x2752a7,.54,.79,-3,1.66,.21,1.92)
  s.box(g,white,0,0,-.76,2.6,.13,.37)
  for(let i=-6;i<=6;i++){
    for(const a of [-1,1])s.box(g,0x196cb3,a*1.67,1.6+i*.218,-.86,.72,.203,.17)
    s.box(g,0xb37b45,i*.313,-.21,.68,.3,.18,3.63)
    s.bar(g,steel,[i*.313,-.052,-.95],[i*.313,-.052,2.52],.025)
    if(i%3===0)s.bar(g,steel,[-2,0,.79+i*.27],[2,0,.79+i*.27],.034)
  }
  for(const x of [-1.95,1.95])s.box(g,brown,x,-2,2.39,.21,3.52,.22)
 }
}

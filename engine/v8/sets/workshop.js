import {group,pi,seed} from '../mesh.js'
import {bench,bloom,lathe} from './geometry.js'
const white=0xebe8dd,steel=0x828389,iron=0x303139,gold=0xc59832,wood=0x76412c
function rivet(s,g,x,y,z,r=.07){
  s.cyl(g,steel,x,y,z,r,.08,12).rotation.x=pi/2
  s.box(g,iron,x,y,z+.043,r*1.3,r*.22,.012).rotation.z=.38
}
export function fechadura(s,g,{edition}={}){
  const fine=edition===3
  if(fine){
    const rand=seed(922)
    for(let j=0;j<90;j++){
      const x=rand()*3.38-1.84,y=rand()*8-4
      s.bar(g,j%3?0x966b46:0x765238,[x,y,-.385],[x+.013,y+.11+rand()*.67,-.385],.004,4)
    }
    for(const y of [1.46,0])s.box(g,0x373643,1.263,y,0,.038,.63,.524)
    s.box(g,0x688d9c,2.23,0,-.08,.18,9,.89)
    for(const y of [-2.54,2.51])s.cyl(g,0x5b606a,1.96,y,.04,.049,.081,8,.05).rotation.z=-pi/2
  }
  const {cyl,box}=s
  for(let i=-9;i<3;i++)box(g,i%2?0x916d4e:0x916848,i*.62,0,-.57,.615,11,.36)
  box(g,0x866e57,.02,.08,-.345,2.03,4.66,.13)
  for(const a of [-1,1]){
    box(g,0x53525a,a*1.02,0,-.09,.089,4.63,.57)
    box(g,0x69676a,0,a*2.26,-.09,2.1,.085,.57)
  }
  box(g,0x95a0a9,1.11,0,.01,.19,6,.84)
  box(g,0x6b7382,1.23,0,.02,.057,6.22,.92)
  box(g,white,2.52,0,.2,.38,10,1.24)
  box(g,0x85b2c0,2.1,1,-3,3.6,5,.2)
  box(g,0x779957,3,-2.51,-2.7,3.4,.06,7.4)
  for(let i=0;i<9;i++)box(g,0xddddcb,1+i*.46,-.37,-1.95,.09,2.53,.09)
  for(const h of [-1.03,.1])box(g,white,2.43,h,-1.87,4,.1,.09)
  for(const y of [-2.54,2.51]){
    cyl(g,0xabaeb1,1.52,y,.04,.048,.84).rotation.z=pi/2
    for(let i=0;i<7;i++)cyl(g,0x97989b,1.34+i*.081,y,.04,.077,.03).rotation.z=pi/2
    rivet(s,g,1.03,y,.46,.08)
  }
  const latch=group(g,0,1.47,.033)
  box(latch,gold,.74,0,0,1.29,.5,.42)
  box(latch,gold,.44,-.41,0,.19,.45,.19)
  const spring=group(g,-.93,1.47,0)
  s.arc(spring,0x98918a,Array.from({length:fine?111:113},(_,i)=>[i/(fine?110:112),.201*Math.cos(i*pi/(fine?10:8)),.201*Math.sin(i*pi/(fine?10:8))]),fine?.021:.018)
  s.move(spring,(o,t,u)=>o.scale.x=1.02+(fine?.32:.23)*Math.sin(u*2*pi))
  s.move(latch,(o,t,u)=>o.position.x=(fine?.32:.23)*Math.sin(u*2*pi))
  cyl(g,0x5f626a,-.31,.55,.29,.46,.57,fine?48:28).rotation.x=pi/2
  s.bar(g,0x6e6d72,[-.31,.55,.58],[-.31,.55,1.07],.176,fine?32:16)
  s.bar(g,0x85838a,[-.31,.55,1.07],[-2.41,.55,1.07],.14,fine?32:14)
  s.orb(g,0x85838a,-.31,.55,1.07,.15,.15,.16,1)
  s.arc(g,0x1e94ad,[[-.24,.58,.07],[.67,.82,.07],[.59,.99,.07]],.096)
  const deadbolt=group(g)
  box(deadbolt,0x425f96,.82,.026,0,1.69,.55,.43)
  box(deadbolt,0x425f96,.093,-.52,.072,.19,1.23,.21)
  box(deadbolt,0x425f96,-.17,-1.07,0,.76,.19,.26)
  s.move(deadbolt,(o,t,u)=>o.position.x=(fine?-.43:-.31)+(fine?.78:.561)*(u-Math.sin(u*2*pi)/(2*pi)))
  for(const [z,r,c] of [[.31,.43,steel],[.59,.376,0xb7babc],[.65,.28,gold]])cyl(g,c,-.34,-1.51,z,r,z===.31?.56:.097,26).rotation.x=pi/2
  const key=group(g,-.34,-1.51,.711)
  for(const a of [0,1])box(key,0x201e27,0,0,0,.366,.082,.048).rotation.z=a*pi/2
  s.move(key,(o,t,u)=>o.rotation.z=-u*pi*4+.55)
  box(g,0x929899,.02,0,.237,2.09,4.62,.024,.062)
}
export function ar(s,g,{polish=false}={}){
  const {box,cyl}=s,r=seed(3)
  box(g,0xd6c1a6,0,.81,-2.65,20,12,.17)
  box(g,white,0,-1.91,-2.47,17,.19,.19)
  for(let i=-5;i<8;i++)box(g,i%2?0xb37d49:0xa57149,0,-2.08,i*.78,19,.14,.768)
  box(g,0xf4a943,-1.72,-1.995,1.4,3.41,.023,4.2)
  box(g,white,-3.41,2,-2.48,2.34,2.6,.23)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(g,0x99af65,-4.23+i*.55,1.25+j*.76,-2.35,.43,.67,.1)
  box(g,white,-3.35,.72,-2.31,2.69,.14,.5)
  for(const a of [-1,1])for(const b of [-1,1])cyl(g,wood,-2.58+a*.64,-1.44,-1.64+b*.58,.074,1.25)
  box(g,0x1d6c54,-2.53,-.69,-1.64,1.94,.43,1.59)
  box(g,0x24674f,-2.53,-.1,-2.15,1.89,1.5,.44)
  for(let i=0;i<3;i++){
    const angle=i*2*pi/3
    s.bar(g,0x8c4726,[.58*Math.cos(angle),-.968,.58*Math.sin(angle)],[.74*Math.cos(angle),-2.02,.74*Math.sin(angle)],.094)
  }
  cyl(g,0x9d5c2c,0,-.882,0,1.014,.21,24)
  lathe(s,g,'balde',0x665a53,[[0,-.77],[.78,-.77],[.998,.68],[.948,.68],[.74,-.7],[0,-.7]],28)
  for(const y of [-.694,-.207,.254,.68])lathe(s,g,'aro',0x766d64,[[.924+y*.15,y-.016],[.924+y*.15,y+.014],[.84+y*.15,y+.018]],28)
  cyl(g,0x57809c,0,.21,0,.87,.02,26)
  const ice=group(g)
  for(let j=0;j<18;j++){
    const a=j*2.39996,d=.651*Math.sqrt(j/18)
    const cube=box(ice,[0xd4dcde,0xdde5ea,0xacbcc8][j%3],Math.cos(a)*d,.68-d*.27+r()*.16,Math.sin(a)*d,.472,.43,.446,.785)
    cube.rotation.set(r()*.9,r(),r())
  }
  s.move(ice,(o,t,u)=>o.position.y=-.228+.157*Math.min(1,Math.max(0,(u-.18)*4)))
  s.arc(g,0x362d2c,Array.from({length:31},(_,i)=>[1.049*Math.cos(i*pi/30),.52+1.15*Math.sin(i*pi/30),0]),.041)
  for(const sign of [-1,1])cyl(g,steel,sign*.992,.52,0,.095,.14,14).rotation.z=pi/2
  for(let i=0;i<16;i++){
    const x=-2.64+r()*1.23,y=.92+r()*1.77
    const gust=s.bar(g,0xffead2,[x,y,-1.18],[x+.59,y-.19,-1.18],.013)
    s.move(gust,(o,t)=>{o.position.x=x+.72*((i*.31+t)%1);o.position.y=y-1.37})
    const dot=s.orb(g,0xd26d2d,0,0,0,.039,.042,.038,1)
    s.move(dot,(o,t,u)=>{if(polish){
      const v=(u-.29)*2.91-i*.044
      o.visible=v>0&&v<1
      o.position.set(.65*Math.sin(i*7.33)+v*.145,.64+.58*v-.83*v*v,.431*Math.cos(i*1.4))
      return
    }
    o.visible=u>.44;o.position.set(.9*Math.sin(i*7.33)+.55*u,.54+(u-.44)*1.93*Math.cos(i*7),.55*Math.cos(i*1.4))})
  }
}
export function motor(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,cyl}=s
  box(g,0xd4c4ae,0,0,-4.78,24,12,.22)
  box(g,0x543226,0,3.76,-2.79,17,.434,.67)
  for(let i=-6;i<7;i++)for(let j=-4;j<6;j++)box(g,(i+j)%2?0xaca59f:0x918884,i*1.46,-3.23,j*1.45,1.45,.1,1.44)
  box(g,0xba8856,1.64,1.3,-4.41,6.4,4.01,.15)
  for(let i=0;i<27;i++)for(let j=0;j<17;j++)cyl(g,0x643d24,i*.23-1.35,j*.226-.54,-4.3,.021,.1,6).rotation.x=pi/2
  bench(s,g,-1.26,-.72,-3.22,5.21)
  for(const x of [1.95,2.36,2.77]){
    box(g,0xae3230,x,1.33,-4.22,.109,.52,.08)
    box(g,steel,x,1.74,-4.22,.055,.33,.067)
  }
  box(g,0x14735b,2.01,-1.26,-2.19,1.57,1.53,2.46)
  box(g,0x14594a,1.4,-.43,-2.36,.46,.32,1.64)
  for(const x of [1.52,2.41])cyl(g,iron,x,-2.01,-.98,.32,.25).rotation.x=pi/2
  box(g,0x2a2424,0,-2.87,0,4.56,.42,3.42)
  for(const a of [-1,1]){
    box(g,0x19191a,a*.98,-1.83,0,.13,1.85,.19)
    box(g,0x231d1f,a*.82,-2.32,1.21,.49,.67,.34)
    s.arc(g,iron,Array.from({length:13},(_,j)=>[a*.82+.17*Math.cos(j*pi/12),-2.02+.19*Math.sin(j*pi/12),1.21]),.049)
    box(g,0xae794c,a*.97,.52,0,.176,3.23,.22)
    box(g,0xb88d62,a*.94,1.61,.02,.27,1.12,.32)
  }
  box(g,steel,0,2.06,0,1.97,.16,1.76)
  cyl(g,iron,0,2.22,0,.178,.31,18)
  for(const y of [-.947,1.914])lathe(s,g,'flange',0xd09363,[[.904,y-.045],[.922,y-.032],[.922,y+.034],[.894,y+.043]],32,.51)
  const p=group(g)
  cyl(p,fine?0x9b421d:0x743219,0,-.09,0,.82,1.06,32)
  cyl(p,0xe18a3a,0,.46,0,.83,.17,32)
  for(const y of [.23,.105,-.02])cyl(p,0x211713,0,y,0,.834,fine?.039:.054,32)
  cyl(p,0x2e2929,0,-1.196,0,.114,1.212,18)
  const fire=bloom(cyl(g,0xd5894e,0,1.1,0,.83,1.43,32),polish?0xffcb65:fine?0xffda85:0xffb554,.7)
  s.move(p,(o,t,u)=>o.position.y=(fine?.18:.42)-(fine?.77:1.11)/(1+Math.exp(-19*(u-.624))))
  s.move(fire,(o,t,u)=>{
    const h=1.44-p.position.y
    o.scale.y=h;o.position.y=1.98-h/2
    o.material.emissiveIntensity=.27+(polish?1.009:fine?2.7:1.199)*Math.exp(-155*(u-.5)**2)
  })
  cyl(g,0xd69f73,0,.52,0,.919,3.14,32,1,fine?.057:.133)
  if(fine){
    for(const side of [-1,1]){
      cyl(g,0xcbc1a9,side*.935,.46,.072,.045,2.87,14)
      for(const y of [-.94,1.97])cyl(g,iron,side*.943,y,.05,.095,.067,6)
    }
    for(let j=0;j<4;j++)cyl(p,0xb46028,0,-.39-j*.054,0,.821,.009,32)
  }
}

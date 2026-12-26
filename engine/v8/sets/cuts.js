import {group,pi,seed,tree} from '../mesh.js'
import {section,extra,treeLine,bloom} from './geometry.js'
const white=0xece5db,cream=0xbfae87,red=0x90391f,green=0x6aa245,dark=0x333335
function stones(s,g,x1,x2,lo,hi,z,coarse=false){
  const r=seed(437),h=coarse?.34:.216
  for(let y=lo;y<hi;y+=h)for(let x=x1;x<x2;x+=.39){
    const c=[0x787765,0x777769,0x67675b,0x717166,0x858476][Math.floor(r()*5)]
    s.orb(g,c,x+r()*.17,y+.11*r(),z,.27,h*.87,.041,0).rotation.z=r()-.5
  }
}
export function barragem(s,g){
  const {box,bar}=s
  box(g,0x9e9388,0,-3.31,0,18,4.11,3.66)
  const r=seed(832)
  for(let i=0;i<350;i++){
    const x=r()*9-4.5,y=-1.27-r()*3.35
    bar(g,0x696365,[x,y,1.837],[x+.096+r()*.29,y+(r()-.5)*.26,1.837],.0046,4)
  }
  for(let i=0;i<230;i++){
    const x=r()*9-4.5,y=-1.29-r()*2.98
    bar(g,0x7a7169,[x,y,1.848],[x+.236,y+.046-r()*.127,1.848],.005,4)
  }
  for(let j=0;j<9;j++)box(g,0x73665d,0,-1.72-j*.4,1.834,15,.01,.008)
  for(let i=0;i<136;i++){
    const x=r()*8-4,y=-1.31-r()*2.42
    s.arc(g,0x726862,[[x,y,1.845],[x+.169,y-.158,1.845],[x+.365,y-.18,1.845],[x+.45,y-.381,1.845]],.005,4)
  }
  box(g,0x5898be,2.88,.337,0,4.91,3.152,3.1)
  box(g,0x3e8bbb,-3.01,-1.113,0,3.7,.26,3.1)
  const points=[[-1.98,-1.255],[.49,-1.255],[.49,2.236],[-.132,2.236],[-.132,1.86]]
  section(s,g,points,3.63,0x94816e)
  const face=group(g,0,0,1.83)
  section(s,face,points,.023,0xba7946)
  s.arc(face,white,points.concat([points[0]]).map(([x,y])=>[x,y,.022]),.01)
  s.move(face,(o,t,u)=>o.visible=u>.075&&u<.855)
  for(let i=0;i<9;i++){
    const y=1.819-i*.307
    const arrow=group(g,.521,y,1.901)
    s.arrow(arrow,0x294e80,[.34+i*.115,0,0],[0,0,0],.027)
    s.move(arrow,(o,t,u)=>o.scale.x=.952+.06*Math.sin(5*u))
  }
  s.arrow(g,0x128934,[-.46,1.432,1.911],[-.46,-.56,1.911],.062)
  extra(s,g,.023,2.242,.29,.221,0xcba540)
  box(g,0x8db457,0,-.35,-7,40,3,7)
  for(let i=-5;i<=5;i++)s.orb(g,0x779852,i*4,.62,-7,5.2,2.42+r()*.55,4,2)
  treeLine(s,g,[-12,2.81,-6],[12,2.94,-6],20,1.14)
}
export function encosta(s,g,{edition}={}){
  const fine=edition===3
  const {box}=s
  const slope=.688,base=-1.88
  const face=[[-5,-7],[5,-7],[5,base+5*slope],[-5,base-5*slope]]
  section(s,g,face,4.2,0x777763)
  const rock=group(g,0,0,2.127)
  const r=seed(12)
  stones(s,g,-5,4,-7,-5.48,2.11)
  for(let x=-5;x<5;x+=.27)for(let y=-6.5;y<base+slope*x-.436;y+=.19){
    const a=s.orb(rock,[0x606154,0x777664,0x626555,0x767361][Math.floor(r()*4)],x,y+r()*.094,r()*.031,(fine?.14:.189)+r()*.07,(fine?.096:.131)+r()*.074,fine?.049:.035)
    a.rotation.z=r()*pi
  }
  stones(s,g,-5,4,-5.47,-4.78,2.147)
  const top=group(g,0,base+.27,0);top.rotation.z=Math.atan(slope)
  box(top,0x765033,0,0,0,11.86,.672,4.24)
  box(top,green,0,.362,0,11.87,.094,4.25)
  for(let i=0;i<165;i++)s.orb(top,i%2?0x5b351b:0xc78543,r()*10-5,r()*.55-.24,2.132,.025,.025,.01)
  box(g,0xb6b0a3,0,1.25,0,4.73,.125,3.58)
  for(let i=-2;i<=2;i++)for(const z of [-1.47,1.471]){
    const x=i*1.05,h=1.22-(base+x*slope)
    if(z>0){
      box(g,0xb3aea4,x,base+x*slope+.17,2.21,.101,1.284,.114)
      box(g,0xc0b9a3,x,base+x*slope+.679,2.212,.263,.109,.192)
    }
    box(g,0xaea998,x,1.246-h/2,z,.112,h,.116)
    box(g,0xbeb7aa,x,1.246-h+.62,z,.36,.114,.362)
  }
  box(g,0xd7864c,0,2.076,-.33,4.49,1.47,2.53)
  box(g,white,0,1.413,-.33,4.52,.146,2.561)
  for(const a of [-1,1]){
    box(g,0x148587,a*1.46,2.13,.962,.47,.69,.076)
    for(const b of [-1,1])box(g,white,a*1.46+b*.316,2.13,.991,.16,.76,.085)
    box(g,0x693723,a*1.46,1.72,1.037,.74,.164,.24)
    for(let j=-2;j<=2;j++)s.orb(g,0x3c8341,a*1.46+j*.122,1.86,1.118,.097,.12,.133)
    box(g,red,0,3.125,a*.9,4.84,.135,2.035).rotation.x=a*.372
    for(const x of [-2.115,0,2.115])s.cyl(g,white,x,2.073,a*1.56,.063,1.51)
  }
  box(g,0x268990,-.37,2.021,.978,.648,1.29,.09)
  if(fine){
    for(const side of [-1,1]){
      for(let i=0;i<8;i++)box(g,0xe1ded1,side*1.46,1.878+i*.073,1.014,.475,.022,.034).rotation.x=.24
      for(let i=-14;i<=14;i++)s.cyl(g,0xa44431,i*.165,3.197,side*.901,.039,2.032,8).rotation.x=pi/2+side*.372
      for(let j=0;j<=4;j++)box(g,0xdfb481,side*2.258,1.61+j*.222,-.32,.016,.043,2.53)
    }
    for(const z of [-1.48,1.48])for(const x of [-2.1,-1.05,0,1.05,2.1])box(g,0xb2b0aa,x,1.15,z,.225,.128,.224)
  }
  box(g,white,0,2.83,1.723,4.84,.12,.123)
  for(let j=0;j<6;j++)s.arrow(top,0xffbc19,[3.648-j*1.273,.021,2.32],[2.94-j*1.273,.021,2.32],.047)
  box(g,0x7ba74e,0,-2.6,-3.8,38,1.072,7.72)
  treeLine(s,g,[-11,-2.14,-4],[11,-2.14,-4],16,4.74)
  extra(s,g,-2.31,-2.51,1.98,.691,0xecbb26)
}
function shingles(s,g,cols,rows,c,hero=false){
  const pitch=.42,dy=.061
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const tile=group(g,(i-(cols-1)*.5)*pitch,-j*dy,j*.664)
    const base=c-[0,0x030202,0x050203,0x080304][(i+j*3)%4]
    s.box(tile,base,0,0,0,.422,.081,.734)
    s.cyl(tile,base,.174,.035,0,.068,.761,12,.84).rotation.x=pi/2
    s.box(tile,base,0,.013,.351,.353,.079,.041)
    if(hero&&i===Math.floor(cols/2)){
      tile.position.y+=.19
      s.move(tile,(o,t,u)=>{o.position.y=-j*dy+.25+.091*Math.sin(u*pi);o.position.z=j*.664+.15*(1-u)})
    }
  }
}
export function telhado(s,g){
  const a=group(g,0,1.54,-1.78)
  a.rotation.x=.56;a.scale.set(1.51,1.25,1.42)
  shingles(s,a,11,6,0xa44824,true)
  s.box(a,0x622c1a,0,-.39,1.62,5.21,.191,4.19)
  s.box(g,green,0,-.18,-6,35,.29,12)
  tree(s,g,-.58,-.035,-3.462,1.52)
  tree(s,g,1.22,-.035,-3.6,1.41)
}
export function raio(s,g,{edition}={}){
  const fine=edition===3
  const a=group(g,0,-.12,-1.22)
  a.rotation.x=.43
  shingles(s,a,34,14,0xe5bba1)
  s.box(a,0xc59079,0,-.591,3.36,14,.1,6.584)
  const b=group(g,3.49,-.72,-1.61);b.rotation.y=1
  b.rotation.x=.36;shingles(s,b,18,9,0xc78c6c)
  s.cyl(g,dark,0,.84,-1,.025,1.944)
  s.cyl(g,dark,0,-.16,-1,.101,.36)
  s.box(g,cream,1.014,.18,-1.221,.34,.68,.326)
  s.box(g,white,1.014,.55,-1.221,.419,.1,.411)
  const bolt=group(g)
  const path=[[0,1.78,-1],[.223,2.81,-1],[fine?.263:.22,3.01,-1],[1.12,6.2,-1]]
  s.arc(bolt,0xbac3f2,path,fine?.017:.031)
  if(fine){
    for(const [radius,opacity] of [[.047,.28],[.081,.11],[.132,.042]])for(let i=1;i<path.length;i++){
      const halo=bloom(s.bar(bolt,0xa5baff,path[i-1],path[i],radius),0x9aafff,1.3)
      halo.material.transparent=true;halo.material.opacity=opacity;halo.material.depthWrite=false
    }
    for(let j=0;j<34;j++)s.cyl(g,0xdba789,-6.92+.42*j,-.081,-1.42,.137,.429,10).rotation.z=pi/2
    for(let i=0;i<4;i++)s.cyl(g,0x8992a1,0,.04+.076*i,-1,.09-.011*i,.028)
  }
  for(const item of bolt.children)bloom(item,0xadb0ff,1.63)
  const core=bloom(s.orb(bolt,0xbffbca,0,1.797,-1,.066,.067,.062,2),0x77ff99,4)
  const haze=bloom(s.orb(bolt,0xb3ffbd,0,1.797,-1,.403,.394,.361,2,.026),0x8bffa9,.669)
  for(let i=0;i<25;i++){
    const f=.054+i*.031
    bloom(s.orb(bolt,0xb7ffb2,0,1.796,-1,f,f,f,2,(fine?.103:.063)*(1-i/25)**2),0xd0ffdd,.956)
  }
  s.move(bolt,(o,t,u)=>o.scale.setScalar(.96+.04*Math.cos(4*pi*u)))
  s.move(haze,(o,t,u)=>o.scale.setScalar(.21+.38*Math.exp(-80*(u-.52)**2)))
  const rain=group(g),r=seed(842)
  for(let i=0;i<520;i++){
    const x=r()*11-5.5,y=r()*15-4,z=r()*9-5
    s.bar(rain,0x97acb4,[x,y,z],[x-.012,y+.205,z],.005,4)
  }
  s.move(rain,(o,t)=>o.position.y=-t*2.52)
  s.box(g,fine?0x4a745a:0x608658,0,-1.58,-5,38,.68,41)
  treeLine(s,g,[-12,-1.262,-7],[12,-1.262,-7],11,2.29)
  for(let i=-3;i<=3;i++)s.orb(g,0x659359,i*5,-1,-9,4.84,2.02,3,1)
}
export function sacada(s,g,{polish=false,lowerFloor=false}={}){
  const {box,bar}=s
  const gold=0xeab835,wood=0x874923
  for(const a of [-1,1]){
    box(g,gold,a*2.83,.99,-1.188,3.201,6.6,.259)
    box(g,white,a*1.177,1.483,-1.134,.142,3.069,.353)
    box(g,0x164c88,a*1.623,1.483,-.924,.731,3.04,.119)
    for(let j=0;j<10;j++)box(g,0x316398,a*1.623,j*.291+.173,-.844,.603,.252,.098)
    box(g,white,a*2.78,1.5,-3.119,.136,3.242,4.283)
  }
  box(g,gold,0,-1.32,-1.221,2.62,2.62,.26)
  box(g,gold,0,3.42,-1.221,2.62,.91,.246)
  box(g,white,0,3,-1.082,2.6,.126,.223)
  box(g,0xada8a4,0,1.68,-4.71,8,3.49,.118)
  for(let i=-6;i<=6;i++)for(let j=1;j<=8;j++)box(g,0xcecbc3,i*.427,-.037,-.775-j*.439,.417,.074,.431)
  s.cyl(g,0xaa361a,.926,.024,-1.99,.58,.034,32)
  box(g,0x4d2516,-.012,.31,-3.431,1.96,.57,2.05)
  box(g,white,-.012,.644,-3.43,1.96,.241,2.05)
  box(g,0x1b357f,-.012,.812,-3.43,2,.157,2.05)
  s.arc(g,0xd67a20,[[.22,.092,-1.04],[.317,.067,-1.251],[.582,.053,-1.319],[.716,.052,-1.68],[1.13,.052,-1.917]],.022)
  box(g,white,0,.015,-.829,2.6,.125,.348)
  for(let j=0;j<12;j++){
    const z=-.732+j*.282
    box(g,polish?(j%2?0x9c623d:0x87522e):0x935934,0,-.212,z,5.42,.231,polish?.215:.274)
    if(polish)for(const side of [-1,1])box(g,0x684329,side*2.71,-.21,z,.011,.158,.133)
    for(let k=0;k<3;k++)box(g,k%2?0xa16838:0x85512a,0,-.095,z-.074+k*.068,5.41,.006,.014)
  }
  if(polish)for(const x of [-2.03,0,2.03])box(g,wood,x,-.413,.799,.206,.17,3.472)
  for(let i=-3;i<=3;i++){
    const x=i*.721+.031*Math.sin(i*17)
    s.arc(g,0x424345,[[x,-.006,-.972],[x,-.006,2.431],[x-.077,-.085,2.541]],.024)
  }
  for(let i=0;i<4;i++)bar(g,dark,[-2.605,.024,-.539+i*.636],[2.605,.024,-.511+i*.636],.018)
  for(const x of [-2.54,2.54])box(g,wood,x,-1.808,2.369,.201,3.146,.23)
  if(!lowerFloor){
    box(g,0x195337,0,-2.398,.961,2.62,1.55,2.12)
    return
  }
  box(g,0xafa79a,0,-3.459,1.34,20,.164,11)
  for(const k of [-1,1]){
    box(g,gold,k*2.276,-1.696,-1.238,2.01,3.37,.29)
    box(g,white,k*2.276,-.364,-1.061,2.009,.233,.11)
    box(g,white,k*2.276,-3.08,-1.041,2.009,.569,.131)
    for(let j=0;j<17;j++)for(let i=0;i<2;i++){
      const x=k*(1.19+i*.162+.044*(j%2))
      box(g,j%3?0xa14b31:0xbc6538,x,-3.266+j*.161,-.973,.154,.148,.218)
    }
    box(g,0x532c18,k*2.36,-1.93,-1.02,.889,2.89,.13)
    for(let i=0;i<5;i++)box(g,0x714323,k*2.36+(i-2)*.151,-1.93,-.949,.142,2.75,.022)
    box(g,white,k*1.81,-1.926,-.994,.135,2.899,.219)
    s.orb(g,0xd4bc82,k*2.092,-2.01,-.915,.061)
    box(g,0x51301e,k*2.52,-.582,2.38,.31,.127,.32)
  }
  box(g,0x2b3c45,0,-2.008,-.981,2.161,2.795,.17)
  for(let i=0;i<10;i++)box(g,0x42515a,0,-3.17+i*.25,-.871,2.12,.235,.076)
  box(g,0x242833,0,-.743,-.78,2.148,.24,.31)
  box(g,0x627466,0,-3.358,1.23,2.09,.057,4.24)
  for(const z of [.27,1.66])box(g,0xe3d2b1,0,-3.337,z,1.98,.039,.066)
}

import {archipelago} from './village.js'
import {group,pi,seed} from '../mesh.js'
import {lamp} from './forms.js'
import {lathe,section} from '../sets/geometry.js'
const ivory=0xfff3d8,red=0xdf3825,night=0x17304a,grey=0x597686,teal=0x047887
const ramp=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}

export function ocean(s,g,{width=470}={}){
  const rand=seed(188)
  s.box(g,0x238eaf,0,-.13,0,width,.25,width)
  const ripple=group(g)
  for(let i=0;i<410;i++){
    const z=(rand()-.5)*139
    s.orb(ripple,[0x69d1d1,0x50c1cf,0x1785a2,0xaddfde][i%4],(rand()-.5)*260,.016,z,.4+rand()*3.15,.029,.045+rand()*.143)
  }
  s.move(ripple,(o,t)=>{o.position.z=.225*t;o.scale.y=.91+.23*Math.sin(3*t)})
  for(let i=0;i<36;i++){
    const x=-170+i*9.4,z=-90-rand()*26,h=12+rand()*18+10*Math.cos(i*.76)
    s.orb(g,0x679da5,x,-3,z-4,23,h,21,1).rotation.z=.26*Math.cos(i)
    s.orb(g,0x518b77,x,-3,z+14,19,h*.55,15,1)
    if(i%5===0){
      const cloud=group(g,x,31+rand()*12,z)
      for(let j=0;j<8;j++)s.orb(cloud,0xfff5ec,(j-3)*3,rand()*1.63,0,4.5,1.2+rand()*2,4,1)
    }
  }
  archipelago(s,g)
  for(let n=0;n<135;n++)rand() // mantém a sequência dos veleiros
  for(let i=-2;i<=2;i++){
    const x=37*i+10,z=-18-rand()*11
    const dinghy=group(g,x,0,z)
    dinghy.rotation.y=i*.426
    s.orb(dinghy,night,0,.106,0,2.079,.61,.728,1)
    s.box(dinghy,ivory,0,.491,0,3.36,.221,1.025)
    s.cyl(dinghy,night,.32,2.952,0,.041,4.82,7)
    section(s,dinghy,[[-1.911,1.035],[.233,1.035],[.233,5.243]],.045,ivory)
    section(s,dinghy,[[.392,1.034],[1.878,1.034],[.392,4.627]],.04,i%2?red:0xffaf32)
  }
}
function balcony(s,g){
  s.cyl(g,night,0,9.46,0,3.113,.229,32)
  s.cyl(g,ivory,0,9.636,0,3.17,.126,32)
  s.box(g,ivory,3.27,9.565,0,2.532,.266,3.206)
  for(let j=0;j<32;j++){
    const a=(j+.5)*pi/16
    const pt=(k,y)=>[3.036*Math.cos(k),y,3.036*Math.sin(k)]
    if(Math.cos(a)>.84)continue
    s.cyl(g,night,...pt(a,10.145),.036,.941,8)
    if(Math.cos(a+pi/16)>.84)continue
    for(const h of [10.069,10.61])s.bar(g,h>10.2?red:night,pt(a,h),pt(a+pi/16,h),.041)
  }
  for(const k of [-1,1]){
    for(let j=0;j<4;j++)s.cyl(g,night,2.741+j*.571,10.147,k*1.544,.033,.936)
    for(const y of [10.05,10.61])s.bar(g,y>10.3?red:night,[2.641,y,1.544*k],[4.489,y,1.544*k],.046)
    s.bar(g,night,[1.681,7.385,k*1.15],[4.145,9.397,k*1.15],.129)
  }
  for(const y of [10.05,10.61])s.bar(g,y>10.3?red:night,[4.449,y,-1.544],[4.449,y,1.544],.045)
  for(const z of [-.711,0,.711])s.cyl(g,night,4.449,10.136,z,.033,.93)
}
export function lighthouse(s,g){
  const r=seed(1037)
  for(let i=0;i<48;i++){
    const a=i*2.399,h=r(),rad=3.23+4.35*h
    s.orb(g,[0x5a6269,0x344854,0x877b72,0x6e6c6a][i%4],rad*Math.cos(a),-.441,rad*Math.sin(a),1.422+r(),1.6+2.3*(1-h),1.4+r(),0)
    s.orb(g,0x84d7d0,8.933*Math.cos(a),.043,8.933*Math.sin(a),.432+r(),.044,.426+r())
  }
  s.cyl(g,grey,0,1.41,0,5.31,2.787,24,.868)
  s.cyl(g,0x7da448,0,2.794,0,4.72,.274,24,.997)
  s.cyl(g,ivory,0,2.976,0,3.131,.346,32)
  for(let i=0;i<4;i++){
    const radius=2.424-i*.168
    s.cyl(g,i%2?red:ivory,0,3.977+i*1.686,0,radius,1.686,32,(radius-.168)/radius)
    for(let j=0;j<6;j++){
      const w=group(g,0,3.983+i*1.686,0)
      w.rotation.y=j*pi/3
      s.rounded(w,night,0,0,radius-.074,.483,.852,.131,.043)
      s.box(w,0x5db0be,0,.037,radius+.002,.347,.595,.045)
      s.box(w,ivory,0,0,radius+.033,.36,.045,.032)
      s.box(w,night,0,-.436,radius-.015,.581,.087,.359)
    }
  }
  balcony(s,g)
  s.cyl(g,red,0,10.9,0,1.623,2.406,24,.906)
  const door=group(g,0,9.701,0);door.rotation.y=pi*.5
  s.rounded(door,night,0,1.018,1.569,1.294,2.113,.191,.067)
  s.box(door,teal,0,.976,1.681,1.074,1.952,.08)
  s.cyl(door,ivory,0,1.454,1.731,.294,.046,16).rotation.x=pi/2
  s.cyl(door,night,0,1.454,1.767,.238,.034,16).rotation.x=pi/2
  s.orb(door,0xffb725,-.374,.925,1.784,.081)
  for(const y of [12.041,14.373])s.cyl(g,night,0,y,0,1.979,.17,24)
  s.cyl(g,0x447f96,0,13.186,0,1.437,2.245,12)
  for(let j=0;j<12;j++){
    const pane=group(g);pane.rotation.y=j*pi/6
    s.cyl(pane,night,0,13.208,1.563,.055,2.255)
    for(let k=0;k<6;k++)lamp(s.box(pane,0xffcf5b,0,12.64+k*.216,1.462,.526,.179,.071),0xffab16,.66)
  }
  s.cyl(g,red,0,14.888,0,2.094,1.023,20,.13)
  s.cyl(g,night,0,15.997,0,.062,1.3)
  s.orb(g,0xffbc29,0,16.618,0,.119)
  const bar=group(g,0,13.176,0)
  lamp(s.orb(bar,ivory,0,0,1.623,.311,.643,.166,1),0xffd249,1.5)
  s.move(bar,(o,t)=>o.rotation.y=t*2.8)
}
export function pizza(s,g,{marcas={}}={}){
  const orange=0xf1551b,biscuit=0xe89544
  s.rounded(g,orange,0,.047,0,.856,.094,.856,.017)
  s.box(g,ivory,0,.098,0,.814,.022,.818)
  s.cyl(g,biscuit,0,.13,0,.386,.049,32)
  lathe(s,g,'massa',0xf9b35a,[[.385,.129],[.381,.153],[.36,.178],[.342,.168],[.331,.151]],32)
  s.cyl(g,0xffc34c,0,.155,0,.341,.025,32)
  for(let j=0;j<8;j++){
    const a=group(g);a.rotation.y=j*pi/4
    s.bar(a,biscuit,[0,.167,0],[0,.167,.355],.004,5)
    s.cyl(a,0xcd3825,.097,.174,.24,.062,.012,14)
    s.cyl(a,0xbf301d,.04,.174,.116,.032,.012,12)
    for(let k=0;k<3;k++)s.cyl(a,0xff9559,.065+k*.026,.182,.234+Math.sin(k*3.7)*.027,.007,.005,6)
    s.orb(a,0x42883c,.048,.178,.302,.014,.008,.029,1).rotation.y=.765
    s.cyl(a,night,.114,.173,.158,.017,.016,9)
  }
  const lid=group(g,0,.249,-.417)
  s.rounded(lid,orange,0,0,.418,.861,.037,.864,.014)
  for(const dx of [-.266,.266])s.box(lid,night,dx,.023,.418,.047,.014,.827)
  s.box(lid,ivory,0,-.023,.418,.81,.012,.813)
  s.box(lid,orange,0,-.079,.831,.856,.134,.03)
  s.move(lid,(o,t)=>o.rotation.x=-1.881*ramp((t-(marcas.pizza??.24)-.107)/.48))
  for(let i=0;i<3;i++){
    const plume=group(g,(i-1)*.194,.166,.045)
    s.arc(plume,ivory,Array.from({length:13},(_,k)=>[.014*Math.sin(k*.651+i),k*.018,0]),.004)
    s.move(plume,(o,t)=>{o.scale.y=.001+ramp((t-(marcas.quente??1.1)+.426)/.355)*(.68+.25*Math.sin(6*t+i));o.rotation.z=.122*Math.sin(3*t+i)})
  }
}
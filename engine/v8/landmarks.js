import {pi,tree,group} from './mesh.js'
const white=0xe9e7d5,shade=0xb3b9b0,stone=0x817f79,steel=0x4b5157
export function cristo(s,g){
  const {box,cyl,orb,bar}=s
  for(let i=0;i<5;i++)cyl(g,stone,0,.13+i*.25,0,2.1-i*.21,.25,8)
  box(g,0x68686b,0,2,0,2.24,1.7,2)
  box(g,stone,0,2.89,0,2.5,.24,2.2)
  box(g,0xb99b56,0,2.09,1.02,.77,.81,.05)
  cyl(g,white,0,5.35,0,1.25,4.76,10,.62)
  orb(g,white,0,7.41,0,1.21,.9,.8,1)
  cyl(g,white,0,8.08,0,.46,.91,9)
  orb(g,shade,0,8.68,-.04,.61,.81,.566,1)
  orb(g,white,0,8.59,.256,.506,.646,.405,1)
  orb(g,white,0,8.49,.664,.099,.186,.125)
  orb(g,shade,0,8.19,.49,.34,.33,.15)
  for(const a of [-1,1]){
    box(g,shade,a*.178,8.68,.62,.17,.04,.044)
    bar(g,white,[a*.52,7.46,0],[a*3.93,7.63,0],.49,8)
    bar(g,white,[a*.75,6.48,0],[a*3.83,7.5,0],.365)
    orb(g,white,a*4.28,7.63,.04,.64,.26,.22,1)
    bar(g,white,[a*4.02,7.74,.09],[a*4.17,7.98,.06],.12)
    for(let i=0;i<4;i++)bar(g,i%2?white:0xd7dbd4,[a*(.15+i*.254),3,1.19-i*.1],[a*(.09+i*.212),7.28,.71-i*.04],.113)
    bar(g,shade,[a*.54,7.9,.62],[0,7.36,.83],.067)
  }
}
export function eiffel(s,g){
  for(const a of [-1,1])for(const b of [-1,1]){
    const leg=y=>[a*(.07+1.81*Math.pow(1-y/9,2.5)),y,b*(.07+1.81*Math.pow(1-y/9,2.5))]
    for(let i=0;i<12;i++){
      const f=leg(.75*i),t=leg(.75*i+.75)
      s.bar(g,0x734638,f,t,.106-i*.006)
      if(i<9){
        s.bar(g,0x875b40,f,[-t[0],t[1],t[2]],.036)
        s.bar(g,0x875b40,f,[t[0],t[1],-t[2]],.036)
      }
    }
  }
  for(const [y,w] of [[1.98,2.63],[4.12,1.34],[8.42,.62]])s.box(g,0x7b4e38,0,y,0,w,.21,w)
  s.cyl(g,steel,0,9.2,0,.06,.88)
}
export function bigben(s,g){
  s.box(g,0xd7aa72,0,3,0,2,6,2)
  for(let i=0;i<4;i++){
    const side=group(g);side.rotation.y=i*pi/2
    for(let j=-3;j<=3;j++)s.box(side,0x916338,j*.27,2,1,.092,3.8,.15)
    for(const [c,r,z] of [[steel,.84,1.04],[white,.75,1.09]])s.cyl(side,c,0,5,z,r,.07,24).rotation.x=pi/2
    s.bar(side,steel,[0,5,1.15],[.4,5.4,1.15],.035)
    s.bar(side,steel,[0,5,1.15],[-.28,5.21,1.15],.045)
  }
  for(const y of [0,2,4,6])s.box(g,0xeeb96c,0,y,0,2.3,.15,2.3)
  s.cyl(g,0x304856,0,7.54,0,1.66,3.14,4,.015).rotation.y=pi/4
}
export function liberdade(s,g){
  const c=0x6db9a0
  s.box(g,stone,0,1,0,2.35,2,2.35)
  s.cyl(g,c,0,3.83,0,1,3.7,9,.51)
  s.orb(g,c,0,6,0,.55,.66,.59,1)
  for(let i=0;i<7;i++)s.bar(g,c,[0,6.32,0],[1.09*Math.cos(i*pi/6),6.28+1.04*Math.sin(i*pi/6),0],.079)
  s.bar(g,c,[-.43,5.37,0],[-1.06,7.65,0],.22)
  s.bar(g,c,[.46,5.41,0],[.83,4.21,.53],.25)
  s.box(g,0x408876,.62,4.85,.56,.7,1,.16).rotation.z=-.21
  s.cyl(g,0x455650,-1.06,7.82,0,.2,.52,9,1.74)
  s.orb(g,0xffc130,-1.06,8.37,0,.24,.48,.24,1)
}
export function mansion(s,g){
  s.box(g,0xeed8b3,0,.1,0,11.02,.2,11.02)
  s.box(g,0x40bfd9,1.7,.234,2.68,5,.08,3.6)
  for(let i=0;i<2;i++){
    const y=1.5+i*2.63,x=i?-.51:.36
    s.box(g,white,x,y,-1.53,8.33,2.6,4.13)
    s.box(g,0x376171,x,y,.59,7.94,2.12,.15)
    for(let j=-3;j<=3;j++)s.box(g,white,x+1.14*j,y,.7,.086,2.18,.1)
    s.box(g,white,x,y+1.35,-1.15,9.71,.27,5.68)
  }
  for(let j=0;j<11;j++)s.box(g,0x966039,-4.35+j*.122,3,1,.077,5.62,.28)
  s.box(g,white,-2.67,1.36,1.34,3.75,2.72,2)
  for(let i=0;i<12;i++)s.box(g,0x384853,-2.66,.15+i*.19,2.36,3.37,.169,.13)
  for(const a of [-1,1]){
    s.box(g,white,a*5.31,.76,0,.27,1.48,11)
    for(let i=0;i<5;i++)tree(s,g,a*4.88,.21,-4+i*1.88,1.6+i*.38)
  }
  for(let i=0;i<9;i++)s.box(g,steel,-4.21+i*.38,.61,5.42,.29,1.1,.1)
}
export const landmarks={cristo,eiffel,bigben,liberdade,mansion}

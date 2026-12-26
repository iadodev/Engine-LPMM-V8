import {group} from '../mesh.js'
import {furniture} from './furniture.js'

export function porch(s,g,{width=6,depth=6,seat=false}={}){
 const wood=0x9e593a,trim=0xffefd4,ink=0x224450
 if(!(width>=4&&width<=24&&depth>=4&&depth<=24))throw Error('Varanda fora das dimensões de 4 a 24 metros')
 const n=Math.ceil(depth/.225),d=depth/n
 s.box(g,wood,0,-.146,0,width,.194,depth)
 for(let i=0;i<n;i++){
   const z=d*(i+.5)-depth/2
   s.box(g,[0xb77548,0xc68b5b,0xc4804e][i%3],0,-.03,z,width-.004,.06,d-.004)
   for(const a of [-1,1])s.cyl(g,ink,a*(width/2-.098),.001,z,.009,.003,6)
 }
 const x=-width/2+.09
 for(let i=0;i<=4;i++)s.box(g,wood,x,.484,(depth-.21)*(.25*i-.5),.124,.968,.126)
 for(const y of [.166,.91])s.box(g,trim,x,y,0,.135,.083,depth)
 for(let i=0;i<30;i++)s.box(g,trim,x,.549,(depth-.3)*((i+.5)/30-.5),.037,.717,.041)
 for(const z of [-1.56,1.56]){
   const pot=group(g,-1.67,0,z)
   s.cyl(pot,ink,0,.212,0,.213,.422,10,.72)
   s.cyl(pot,trim,0,.41,0,.227,.044,10)
   s.cyl(pot,wood,0,.438,0,.186,.019,10)
   for(let i=0;i<11;i++){
     const a=i*2.4,h=.37+.156*(i%4)
     const leaf=group(pot,0,.415,0)
     leaf.rotation.set(.35+.16*(i%5),a,0,'YXZ')
     s.orb(leaf,[0x45804d,0x7eac40,0x23684c][i%3],0,h/2,0,.094,h/2,.029,1)
   }
 }
 if(seat){
   const table=group(g,-.755,0,-.21)
   furniture.criado_mudo_madeira(s,table,{cor:wood})
   const mug=group(table,0,.503,0)
   s.cyl(mug,trim,0,.066,0,.061,.132,12)
   s.cyl(mug,0x522d23,0,.133,0,.051,.003,12)
   s.arc(mug,trim,[[.04,.11,0],[.096,.105,0],[.096,.041,0],[.043,.036,0]],.009)
 }
}

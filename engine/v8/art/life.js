import {group} from '../mesh.js'
import {extra} from '../sets/geometry.js'
import {lotY} from './roads.js'

function gull(s,g,x,y,z,offset){
 const bird=group(g,x,y,z)
 const white=0xfff8e2, grey=0xc4d3d9
 bird.name='Gaivota'
 s.orb(bird,white,0,0,0,.228,.073,.074)
 s.orb(bird,white,.161,.051,0,.084,.075,.079)
 s.orb(bird,0xf1a23a,.237,.041,0,.077,.022,.028)
 s.orb(bird,grey,-.245,.008,0,.111,.021,.094)
 const wing=(p,name,c,a,b,d,f)=>{
   const triangle=[...a,...b,...d,...b,...f,...d]
   s.surface(p,'gaivota-'+name,c,[...triangle,...a,...d,...b,...b,...d,...f])
 }
 for(const sign of [-1,1]){
   const side=group(bird)
   const a=[-.091,0,0],b=[.082,0,0],c=[-.054,.078,.291*sign],d=[.124,.078,.315*sign]
   const p=[-.123,.035,.486*sign],q=[-.006,.028,.502*sign]
   wing(side,'base'+sign,white,a,b,c,d)
   wing(side,'meio'+sign,grey,c,d,p,q)
   wing(side,'ponta'+sign,0x293c49,p,q,[-.231,-.036,.593*sign],[-.177,-.029,.624*sign])
   s.move(side,(o,t)=>{o.rotation.x=sign*(.086+.526*Math.sin(offset+8.2*t)*Math.max(0,Math.sin(t*1.193+offset)))})
 }
 s.move(bird,(o,t)=>{
   const a=t*.182+offset*.124
   o.position.set(x+20*(Math.sin(a)-Math.sin(offset*.124)),y+.306*Math.sin(1.53*t+offset),z+3.545*(1-Math.cos(a)))
   o.rotation.set(.065*Math.sin(a),-a,.075*Math.cos(offset+1.53*t),'YXZ')
 })
}

export function life(s,g){
 for(const [x,y,z,phase] of [[-8,26,-49,0],[-6,25.3,-51,.9],[-9,24.9,-50,2],[11,7.6,60,1.2],[13,8.1,60,2],[10,8.478,61,0],[-6,6.9,45,.67]])gull(s,g,x,y,z,phase)
 const skinTones=[0x3c8292,0xb55232,0xeab639,0xf6e4cd]
 for(const [i,x,z] of [[0,-32,-16],[1,16,-16],[2,0,-16],[3,-16,-16],[4,16,16],[5,32,16],[6,-32,16],[7,-16,16]]){
   const y=lotY(x,z)
   const a=group(g,x,y,z)
   const back=z>0
   const walker=extra(s,a,0,0,back?-4.805:4.474,1.65,skinTones[i%4],0x1e3647,.308)
   s.move(walker,(o,t)=>{
     const u=t*.316+i*2.618
     o.position.x=3.831*Math.sin(u)
     o.rotation.y=Math.atan2(Math.cos(u),.071*Math.sin(u))
   })
   if(!back)continue
   for(const k of [-1,1]){
     s.box(a,0xcd9a70,3.172*k,.27,-4.37,2.334,.546,.585)
     for(let j=-2;j<=2;j++){
       s.orb(a,j%2?0x568649:0x326850,3.172*k+.427*j,.72,-4.37,.341,.384,.296)
       s.orb(a,j%2?0xf4ac46:0xc45f41,3.172*k+.427*j,.877,-4.557,.084)
     }
   }
 }
 for(const [i,j,k] of [[1,1,6],[2,3,3],[3,4,1]]){
   const sign=i===1?1:-1
   const p=extra(s,g,-24+.643*sign,5.24+(5-j)*1.45-.161*k,-43.8+4*j+.445*k,1.54,skinTones[i])
   p.rotation.y=-.46*sign
 }
}

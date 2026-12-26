import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
const ink=0x1a2332,white=0xfaf2db,gold=0xeab949
// Membrana visível pelas duas faces, dobrada ao longo da nervura.
function wing(s,parent,id,outline,c,pivot,alpha=1){
 const data=[]
 for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   data.push(...pivot,...a,...b)
   if(alpha===1)data.push(...pivot,...b,...a)
 }
 return s.surface(parent,id,c,data,alpha)
}
function ray(s,r,p){
 const {orb,bar}=s
 const c=p.cor
 orb(r,c,0,0,.039,.264,.083,.37,1)
 orb(r,0xf3e7cd,0,-.038,.059,.225,.052,.304,1)
 s.arc(r,ink,[[0,0,-.219],[0,-.021,-.442],[0,-.052,-.63],[.063,-.033,-.88]],.012)
 for(const side of [-1,1]){
   const fin=group(r,side*.163,0,0)
   const outline=[[0,0,.321],[.201*side,0,.246],[.428*side,.025,.092],[.536*side,.039,-.06],[.301*side,-.008,-.122],[.092*side,0,-.259],[0,0,-.291]]
   wing(s,fin,'nadadeira',outline,c,[.144*side,.054,.006])
   bar(fin,0x405564,outline[1],outline[2],.008)
   bar(fin,0x405564,outline[2],outline[3],.006)
   for(let i=0;i<4;i++)orb(fin,0xf1d69c,side*(.112+.064*i),.046,.08-.03*i,.025,.012,.019,1)
   s.move(fin,(o,t)=>o.rotation.z=side*Math.sin(t*2.5+p.fase)*.4)
   orb(r,ink,.105*side,.066,.231,.041,.032,.046,1)
   orb(r,gold,.105*side,.081,.253,.021,.019,.023,1)
   orb(r,ink,.105*side,.089,.262,.012)
   for(let i=0;i<5;i++)orb(r,white,side*(.058+.046*(i%2)),.08-.005*i,-.044*i,.016,.01,.02)
 }
 return ()=>{r.position.y=p.altura}
}
function bug(s,r,p,id){
 const fly=id==='mosquito',beetle=id==='vagalume'
 const k=fly?.155:beetle?.265:1
 const b=group(r);b.scale.setScalar(k)
 const hue=fly?ink:beetle?0x703c27:0x087e84
 const {orb,bar}=s
 orb(b,hue,0,0,0,.0079,.0078,.0148,1)
 orb(b,ink,0,.001,.014,.007,.0068,.007,1)
 if(fly)bar(b,ink,[0,0,.018],[0,-.019,.054],.00118)
 if(!beetle)for(let i=0;i<(fly?6:8);i++){
   const d=(fly?.004:.005)-.00025*i
   orb(b,i%2?hue:fly?white:0x25c3b5,0,fly?.0023*i:0,-.013-i*.008,d,d,.0061,1)
 }
 if(beetle){
   orb(b,ink,0,0,-.022,.014,.012,.023,1)
   const bulb=lamp(orb(b,0xe2fa4d,0,-.002,-.044,.013,.012,.015,1),0xeffa44,2)
   s.move(bulb,(o,t)=>o.material.emissiveIntensity=.012+2.4*Math.max(0,Math.sin(t*3+p.fase*5))**2)
 }
 for(const a of [-1,1]){
   orb(b,fly?0xaf3429:beetle?ink:0x3bbd9c,a*.006,.003,.015,.0055,.006,.0068,1)
   orb(b,white,a*.007,.005,.02,.0016)
   bar(b,ink,[a*.002,.005,.018],[a*.009,.014,.026],.00059)
   for(let j=-1;j<=1;j++){
     const c=[a*(fly?.021:.012),-.004,.004+j*.012]
     bar(b,ink,[a*.004,0,j*.005],c,.00086)
     bar(b,ink,c,[a*(fly?.043:.016),fly?-.036:-.014,.002+j*.02],.00081)
   }
   if(beetle){
     orb(b,0x9d522c,.006*a,.008,-.018,.0075,.005,.019,1)
     continue
   }
   for(const z of fly?[0]:[.004,-.009]){
     const base=group(b,.004*a,.004,z)
     const outline=[[0,0,.002],[a*.034,0,.006],[a*.053,0,.004],[a*.058,0,0],[a*.051,0,-.006],[a*.026,0,-.009],[0,0,-.002]]
     wing(s,base,'asa',outline,0xc4edf6,[.036*a,.001,0],.61)
     s.arc(base,0x46768a,outline,.00061,5)
     for(const j of [1,2,4,5])bar(base,0x73a3ad,[a*.019,.0002,0],outline[j],.00035,5)
     s.move(base,(o,t)=>o.rotation.set(0,a*(fly?.74:z<0?.268:-.073),a*Math.sin(t*(fly?54:40)+z*21)*.43,'YXZ'))
   }
 }
 return t=>{
   r.position.y=fly?1+Math.sin(t*5+p.fase)*.03:beetle?.6+Math.sin(t*1.3+p.fase)*.08:.5+Math.sin(t*2+p.fase)*.05
   if(fly)r.position.x=Math.sin(t*3.3+p.fase)*.04
 }
}
export function wildlife(s,g,id,p){
 const r=group(g)
 r.scale.setScalar(p.escala)
 const move=id==='arraia'?ray(s,r,p):bug(s,r,p,id)
 s.move(r,(_root,t)=>move(t))
 const tick=s.finish()
 g.userData.update=t=>tick(t,0)
 g.userData.update(0)
}
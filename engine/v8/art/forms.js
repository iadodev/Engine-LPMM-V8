import {pi} from '../mesh.js'
import {streetTree} from './botany.js'
// Cada seção tem a mesma quantidade de pontos. O sentido define a face externa.
export function loft(s,g,key,color,rings,{flip=false,cap=true,alpha=1}={}){
 const data=[],n=rings[0].length
 function tri(a,b,c){data.push(...a,...(flip?c:b),...(flip?b:c))}
 if(!rings.every(r=>r.length===n))throw Error('Seção inconsistente '+key)
 for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i]
   for(let j=0;j<n;j++){
     const k=(j+1)%n
     tri(a[j],a[k],b[j]);tri(a[k],b[k],b[j])
   }
 }
 if(cap)for(let j=1;j<n-1;j++){
   const a=rings[0],b=rings.at(-1)
   tri(a[0],a[j+1],a[j]);tri(b[0],b[j],b[j+1])
 }
 return s.surface(g,key,color,data,alpha)
}
export function sculpture(s,g,key,color,profiles,n=16,pleat=0){
 const rings=profiles.map(([y,w,d,z=0])=>Array.from({length:n},(_,i)=>{
   const a=2*pi*i/n,r=1+pleat*(i%2?1:-1)
   return [w*r*Math.sin(a),y,z+d*r*Math.cos(a)]
 }))
 return loft(s,g,key,color,rings)
}
export function lamp(o,c,strength=.5){
 o.material=o.material.clone()
 o.material.emissive.setHex(c);o.material.emissiveIntensity=strength
 o.castShadow=false
 return o
}
export function canopy(s,g,x,y,z,h,variant=0){
 const type=Math.abs(variant)%4
 return streetTree(s,g,x,y,z,h,[0x3b804a,0x72973c,0x23684a,undefined][type],['sombra','carvalho','mangueira','ipê'][type])
}
export function palm(s,g,x,y,z,h){
 return streetTree(s,g,x,y,z,h,undefined,'coqueiro')
}

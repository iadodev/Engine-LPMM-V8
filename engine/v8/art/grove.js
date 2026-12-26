import {BufferGeometry,Float32BufferAttribute,Color,Vector3} from 'three'

const pi=Math.PI
export const offset=([x,y,z],a,d,h=0)=>[x+d*Math.cos(a),y+h,z+d*Math.sin(a)]
export const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function random(seed){
 let k=(Math.imul(seed,69847)+351)>>>0
 return ()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}
}
export function dye(base,k,other,blend=0){
 const c=new Color(base)
 if(blend)c.lerp(new Color(other),blend)
 return c.multiplyScalar(k)
}

// Índices compartilhados dentro de cada ramo. A coloração é linear, como no restante da cena.
export class CrownMesh {
 constructor(r){
   this.r=r;this.points=[];this.paint=[];this.indices=[]
 }
 vertex(p,c,k=1){
   const n=this.points.length/3
   this.points.push(...p)
   this.paint.push(Math.min(1,c.r*k),Math.min(1,c.g*k),Math.min(1,c.b*k))
   return n
 }
 bridge(lo,hi,n){
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     this.indices.push(lo+i,hi+i,lo+j,lo+j,hi+i,hi+j)
   }
 }
 // Quadro transportado pela curva. Os anéis seguem a inclinação de cada bifurcação.
 limb(path,radii,color,n=6,base=false){
   const r=this.r,c=new Color(color)
   const phase=r()*2*pi,noise=Array.from({length:n},()=>.77+r()*.41)
   let u=new Vector3(1,0,0),last
   for(const [i,p] of path.entries()){
     const axis=new Vector3(...path[Math.min(i+1,path.length-1)]).sub(new Vector3(...path[Math.max(i-1,0)])).normalize()
     if(base&&i===0)axis.set(0,1,0)
     if(Math.abs(u.dot(axis))>.966)u.set(0,0,1)
     const v=new Vector3().crossVectors(u,axis).normalize()
     u.crossVectors(axis,v).normalize()
     const start=this.points.length/3
     for(let j=0;j<n;j++){
       const a=phase+2*pi*j/n+i*.04,rad=radii[i]*(base&&i===0&&j%2===0?1.38:1)
       const q=new Vector3(...p).addScaledVector(u,rad*Math.cos(a)).addScaledVector(v,rad*Math.sin(a))
       this.vertex(q.toArray(),c,noise[j]*(base&&i===0?.64:.98))
     }
     if(i)this.bridge(last,start,n)
     last=start
   }
   for(let i=1;i<n-1;i++)this.indices.push(last,last+i+1,last+i)
 }
 // Touceira irregular com base sombreada, topo quebrado e borda inclinada.
 cluster(p,w,h,d,color,a,rough=.25,n=7){
   const r=this.r,c=new Color(color),slope=(r()-.5)*.67
   const base=this.vertex(offset(p,a,w*.11,-h*.91),c,.52)
   const lo=base+1,hi=lo+n,top=hi+n
   for(let i=0;i<2;i++)for(let j=0;j<n;j++){
     const theta=(j+i*.29)*2*pi/n
     const k=(i?.78:1)*(1+(r()-.5)*rough*2),x=w*k*Math.cos(theta),z=d*k*Math.sin(theta)
     const y=h*((i?.47:-.25)+slope*Math.cos(theta)+(r()-.5)*rough*1.5)
     this.vertex(offset(offset(p,a,x,y),a+pi*.5,z),c,(i?.83:.54)+r()*.31)
   }
   this.vertex(offset(p,a,-.23*w,h),c,1.19)
   this.bridge(lo,hi,n)
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     this.indices.push(base,lo+i,lo+j,hi+i,top,hi+j)
   }
 }
 // Lâmina com nervura central elevada, também usada para os folíolos das palmas.
 blade(root,tip,angle,width,fold,color){
   const c=new Color(color),p=lerp(root,tip,.43),b=this.vertex(root,c,.67)
   this.vertex(offset(p,angle+pi/2,width),c,.83)
   this.vertex([p[0],p[1]+fold,p[2]],c,1.17)
   this.vertex(offset(p,angle-pi/2,width*.87),c,.92)
   this.vertex(tip,c,1.11)
   this.indices.push(b,b+1,b+2,b,b+2,b+3,b+2,b+1,b+4,b+2,b+4,b+3)
 }
 geometry(){
   if(!this.indices.length)return null
   const geo=new BufferGeometry()
   geo.setAttribute('position',new Float32BufferAttribute(this.points,3))
   geo.setAttribute('color',new Float32BufferAttribute(this.paint,3))
   geo.setIndex(this.indices);geo.computeVertexNormals();geo.computeBoundingBox()
   return geo
 }
}

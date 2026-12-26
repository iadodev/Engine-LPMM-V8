import {InstancedMesh,MeshStandardMaterial,DoubleSide,Object3D,Color} from 'three'
import {CrownMesh,random,dye,offset} from './grove.js'

// Árvores do horizonte. Conservam a sequência aleatória e a distribuição dos fundos antigos.
function skyline(pine,snow,seed,bark){
 const r=random(seed),m=new CrownMesh(r)
 m.limb([[0,0,0],[.024,.29,0],[0,.83,0]],[.051,.036,.012],bark,6,true)
 if(pine){
   for(let i=0;i<34;i++){
     const t=i/34,a=2.39996*i,w=(.214+r()*.084)*(1-t)**.72
     const p=[0,.251+.676*t,0],c=snow&&i%3?0xe3f1ff:dye(0x28603e,.69+r()*.51+t*.32)
     const tip=offset(p,a,w,-w*.484)
     m.blade([0,p[1]+.096,0],tip,a,w*.56,w*.138,c)
     m.blade([0,p[1]+.035,0],offset(tip,a,-.025,-.012),a+.547,w*.483,.021,c)
   }
   for(let i=0;i<5;i++)m.blade(offset([0,.805,0],2.4*i,.056),[0,1,0],i*2.4,.062,.014,snow?0xe8f1fa:0x367343)
 }else{
   for(let i=0;i<13;i++){
     const a=i*2.4,t=i/13,p=offset([0,.48+t*.351,0],a,(.197+.092*r())*(1-t*.683))
     const c=dye(0x437e41,.67+r()*.61+t*.25)
     if(i<7)m.limb([[0,.312,0],p],[.018,.005],bark,4)
     m.cluster(p,.153+r()*.052,.124+r()*.075,.178,c,a,.279,6)
   }
 }
 return m.geometry()
}
export function distantGrove(g,n,near,far,rnd,{pine=false,snow=false,bark=0x714931,height=1,colors}){
 const mat=new MeshStandardMaterial({flatShading:true,roughness:.93,vertexColors:true,side:DoubleSide})
 const frame=new Object3D(),tint=new Color()
 const groups=new Map()
 for(let i=0;i<n;i++){
   const a=rnd()*Math.PI*2,range=near+Math.sqrt(rnd())*(far-near)
   const h=pine?(6+8*rnd())*3*(.9+.4*rnd()):(6+9*rnd())*1.4*height
   const k=i%6
   if(!groups.has(k)){
     const geo=skyline(pine,snow&&k%3===0,k+132,bark)
     const im=new InstancedMesh(geo,mat,Math.ceil((n-k)/6))
     groups.set(k,im);g.add(im)
   }
   const obj=groups.get(k),idx=Math.floor(i/6)
   frame.position.set(Math.cos(a)*range,0,Math.sin(a)*range)
   frame.rotation.y=i*2.39996
   const w=h*(pine?.628+.049*Math.sin(i):.878)
   frame.scale.set(w,h,w);frame.updateMatrix()
   obj.setMatrixAt(idx,frame.matrix)
   tint.set(colors[i%colors.length]).lerp(new Color(0xffffff),.721)
   obj.setColorAt(idx,tint)
 }
}

export function hillTrees(g,points){
 const mat=new MeshStandardMaterial({flatShading:true,roughness:.92,vertexColors:true,side:DoubleSide})
 const frame=new Object3D()
 for(let kind=0;kind<5;kind++){
   const mesh=new InstancedMesh(skyline(kind!==2,false,163+kind,0x76523a),mat,Math.ceil((points.length-kind)/5))
   for(let i=kind;i<points.length;i+=5){
     const p=points[i],h=p.e*(kind===2?.97:1.439),w=h*(kind===2?.911:1.014)
     frame.position.set(p.x,p.y,p.z);frame.rotation.y=2.39996*i;frame.scale.set(w,h,w);frame.updateMatrix()
     mesh.setMatrixAt(Math.floor(i/5),frame.matrix)
   }
   g.add(mesh)
 }
}

// O anel do horizonte recebe a névoa através da cor das instâncias.
// Transmitir só a luminosidade das folhas evita aplicar a cor verde duas vezes.
export function skylineTemplate(pine){
 const geo=skyline(pine,false,123,0xb89572)
 const c=geo.attributes.color
 for(let i=0;i<c.count;i++){
   const k=Math.min(1,.612+c.getY(i)*1.766)
   c.setXYZ(i,k,k,k)
 }
 if(pine)geo.scale(2.86,1,2.86)
 return geo
}

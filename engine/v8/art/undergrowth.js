import {Mesh,MeshStandardMaterial,DoubleSide} from 'three'
import {CrownMesh,dye,random,offset} from './grove.js'

// Folhagem baixa, espigas, gramíneas e pétalas caídas da alameda.
export function undergrowth(g,plaza=false){
 const r=random(plaza?147:351)
 const m=new CrownMesh(r)
 const soil=plaza?-.032:0
 const flowers=[0xffcc35,0xff9055,0xfff1cc,0xd25368]
 function shrub(center,width,color,flower){
   const b=offset(center,0,0,width*.309)
   for(let k=0;k<7;k++){
     const a=k*2.4,size=width*(.273+.26*r())
     const hub=offset(b,a,width*(.17+.456*r()),width*(r()*.262-.029))
     const c=dye(color,.71+r()*.412)
     m.cluster(hub,size,size*.77,size*.84,c,a,.284,6)
     for(let j=0;j<11;j++){
       const dir=j*2.4,leaf=offset(hub,dir,size*(.864+.72*r()),size*(.22+r()*.953))
       m.blade(hub,leaf,dir,.292*size,.136*size,dye(c,1+r()*.38,0xc3c94c,r()*.246))
     }
     if(r()>.59)continue
     const stem=offset(hub,a,size*.345,size*1.21)
     m.limb([hub,stem],[.004,.0035],0x426535,4)
     for(let j=0;j<6;j++){
       const dir=j*1.0472
       m.blade(stem,offset(stem,dir,.062,.024+r()*.022),dir,.022,.006,flower)
     }
     m.cluster(offset(stem,0,0,.014),.019,.011,.018,0xf5a624,0,.137,4)
   }
 }
 for(let i=0;i<36;i++){
   const a=i*2.39,range=2.32+i*.188
   const x=plaza?(i%2?1:-1)*(2.966+r()*.662):Math.sin(a)*range
   const z=plaza?4.52-i*.509:Math.cos(a)*range
   if(!plaza&&z>0&&Math.abs(x)<1.38)continue
   shrub([x,soil,z],.276+r()*.426,[0x47793c,0x3b744b,0x82a243,0x245e38][i%4],flowers[Math.floor(r()*4)])
 }
 for(let i=0;i<557;i++){
   const x=(i%2?1:-1)*((plaza?2.48:1.24)+r()**2*6.57),z=6.66-17.73*r()
   for(let j=0;j<7;j++){
     const a=j*2.4,l=.074+r()*.175
     m.blade([x,soil,z],offset([x,soil,z],a,l*.626,l*(.33+.66*r())),a,.018,.01,dye(0x6f9d39,.64+r()*.79))
   }
 }
 for(let i=0;i<145;i++){
   const a=r()*6.28,x=(i%2?1:-1)*r()*(plaza?2.31:1.119),z=plaza?3.9-8.91*r():1.12+r()*4.873
   const p=[x,plaza?.004:.022,z]
   m.blade(p,offset(p,a,.023+r()*.061,.011),a,.022,.006,plaza?flowers[i%4]:0xa59b40)
 }
 const plants=new Mesh(m.geometry(),new MeshStandardMaterial({flatShading:true,side:DoubleSide,vertexColors:true,roughness:.91}))
 plants.name='Jardim · sub-bosque';plants.castShadow=plants.receiveShadow=true;g.add(plants)
}

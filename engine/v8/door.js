import {BufferGeometry,Euler,Float32BufferAttribute,Mesh,Vector3} from 'three'
import {group} from './mesh.js'
const UP=new Vector3(0,1,0)

// Divide a malha local pelos planos da abertura. As peças de biblioteca são
// compartilhadas. Copiamos apenas as faces que pertencem aos painéis afetados.
function split(poly,axis,sign,limit){
 const inside=[],outside=[]
 let u=poly.at(-1),a=(u[axis]-limit)*sign
 for(const v of poly){
   const b=(v[axis]-limit)*sign
   if((a<0)!==(b<0)){
     const t=a/(a-b),p=u.map((x,i)=>x+(v[i]-x)*t)
     inside.push(p);outside.push(p)
   }
   ;(b<0?outside:inside).push(v)
   u=v;a=b
 }
 return [inside,outside]
}
function append(arr,poly){
 for(let i=2;i<poly.length;i++)arr.push(...poly[0],...poly[i-1],...poly[i])
}
function part(data,attrs){
 const geo=new BufferGeometry(),stride=attrs.reduce((n,[,a])=>n+a.itemSize,0)
 let offset=0
 for(const [key,a] of attrs){
   const values=new Float32Array(data.length/stride*a.itemSize)
   for(let i=offset,k=0;i<data.length;i+=stride)for(let j=0;j<a.itemSize;j++)values[k++]=data[i+j]
   geo.setAttribute(key,new Float32BufferAttribute(values,a.itemSize))
   offset+=a.itemSize
 }
 geo.normalizeNormals()
 return geo
}
function separate(mesh,planes,pivot){
 const geo=mesh.geometry,attrs=Object.entries(geo.attributes).sort(([a],[b])=>Number(b==='position')-Number(a==='position'))
 const pos=geo.attributes.position
 if(geo.index||pos.count%3||mesh.position.lengthSq()>1e-9||mesh.quaternion.w!==1||mesh.scale.x!==1)return 0
 const read=i=>attrs.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))
 const a=[],b=[]
 for(let i=0;i<pos.count;i+=3){
   let poly=[read(i),read(i+1),read(i+2)]
   for(const [axis,dir,value] of planes){
     const [keep,reject]=split(poly,axis,dir,value)
     append(a,reject);poly=keep
     if(!poly.length)break
   }
   append(b,poly)
 }
 if(!b.length)return 0
 const panel=new Mesh(part(b,attrs),mesh.material)
 panel.position.copy(pivot.position).negate()
 panel.castShadow=mesh.castShadow;panel.receiveShadow=mesh.receiveShadow
 pivot.add(panel)
 if(a.length)mesh.geometry=part(a,attrs)
 else mesh.parent.remove(mesh)
 return b.length
}
export function vehicleDoor(s,car,{bus=false,truck=false,width=2,side=1}){
 const seat=car.userData.assentos.find(a=>a.motorista)
 const [,,center]=seat.pos
 const z1=bus?4.95:center+(truck?.78:.692),z0=bus?4:center-(truck?.437:.39)
 const y0=bus?.41:seat.pos[1]+.055,y1=bus?2.554:y0+(truck?1.567:1.481)
 const edge=width/2
 if(bus)side=-1
 const pivot=group(car,side*edge,0,z1)
 pivot.name='dobradica'
 const planes=[[0,side,side*(edge-.194)],[1,1,y0],[1,-1,y1],[2,1,z0],[2,-1,z1]]
 let count=0
 for(const m of [...car.children])if(m.isMesh&&m.name.startsWith('v72_'))count+=separate(m,planes,pivot)
 if(!count)throw Error('Sem painel de porta em '+car.name)
 const seal=0x353741
 for(const z of [z0,z1])s.box(pivot,seal,-side*.044,(y0+y1)/2,z-z1,.095,y1-y0,.016)
 s.box(pivot,seal,-side*.046,y0,(z0-z1)/2,.098,.027,z1-z0)
 return {pivot,side,z0,z1,y0,y1,edge}
}

// Folga extra de uma caixa que só gira em Y quando a peça real também arfa e rola.
// tilt=[arfagem,rolagem]; raise é a altura do centro acima do eixo de giro.
export function tiltMargin(h,tilt,raise=0){
 const [p,r]=tilt.map(Math.sin)
 return [h[0]+r*h[1]+Math.abs(r*raise),h[1]+r*h[0]+p*h[2],h[2]+p*h[1]+Math.abs(p*raise)]
}
export function maxTilt(desired,duration){
 let p=0,r=0
 for(let i=0;i<=duration*60;i++){const a=desired(i/60);p=Math.max(p,Math.abs(a.pitch||0));r=Math.max(r,Math.abs(a.roll||0))}
 return [p,r]
}
// Porta como parte do corpo do veículo: mesma dobradiça, ângulo, arfagem e rolagem da malha, parado ou andando.
// centre(t) é o centro da caixa da carroceria no mundo.
export function doorPart(id,driver,at,scale,yaw,centre,duration){
 const d=driver.door,reach=(d.z1-d.z0)*.5,tilt=maxTilt(driver.desired,duration)
 const yawAt=t=>yaw+driver.desired(t).yaw+d.angle(t)
 const offsetAt=t=>{
   const a=driver.desired(t),c=centre(t)
   const p=new Vector3(-d.side*.064,(d.y0+d.y1)/2,-reach).applyAxisAngle(UP,d.angle(t)).add(new Vector3(d.side*d.edge,0,d.z))
   p.applyEuler(new Euler(a.pitch||0,0,a.roll||0,'ZXY')).applyAxisAngle(UP,a.yaw).add(new Vector3(a.x,a.y,a.z)).multiplyScalar(scale).applyAxisAngle(UP,yaw)
   return [at[0]+p.x-c[0],at[1]+p.y-c[1],at[2]+p.z-c[2]]
 }
 return {id:id+'/porta',yawAt,offsetAt,size:tiltMargin([.134,(d.y1-d.y0)/2,reach+.009],[Math.max(...tilt),Math.max(...tilt)]).map(v=>2*v*scale)}
}

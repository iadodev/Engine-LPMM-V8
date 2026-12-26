import {streetTree} from './art/botany.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {fundirEstatico} from '../lotes.js'
export const pi=Math.PI
export const V=(...p)=>new T.Vector3(...p)
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent?.add(g)
  return g
}
// Recursos pertencem à cena, nunca a uma variável global. Formas unitárias têm pivô no centro.
export function studio(root,optimize=true){
  const geo=new Map(),materials=new Map(),updates=[],moving=new Set()
  const cached=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)}
  function mesh(g,k,create,c,x,y,z,w,h,d,alpha=1){
    if(![x,y,z,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=0)throw Error('Dimensão ou posição inválida '+k)
    const {color,roughness=.73,metalness=0,glow=0}=c?.finish8?c:{color:c}
    const mat=cached(materials,[color?.isColor?color.getHexString():color,roughness,metalness,alpha,...(glow?['luz'+glow]:[])].join('/'),()=>new T.MeshStandardMaterial({
      color,roughness,metalness,flatShading:true,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,
      side:alpha<1?T.DoubleSide:T.FrontSide,...(glow?{emissive:color,emissiveIntensity:glow}:{})
    }))
    const o=new T.Mesh(cached(geo,k,create),mat)
    o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=alpha===1;o.receiveShadow=true;g.add(o)
    return o
  }
  let panes=0
  const box=(g,c,x,y,z,w,h,d,a)=>{
    // De noite, seis em cada dez vidraças em pé acendem. A ordem de montagem decide quais, sempre as mesmas.
    if(api.night&&a<1&&h>.4&&Math.min(w,d)<.13&&++panes*7%10<6)c={finish8:true,color:panes%3?0xffc164:0xffe3ab,roughness:.6,glow:.8},a=.86
    return mesh(g,'box',()=>new T.BoxGeometry(),c,x,y,z,w,h,d,a)
  }
  function rounded(g,c,x,y,z,w,h,d,r=.046){
    if(![w,h,d,r].every(a=>Number.isFinite(a)&&a>0))throw Error('Arredondamento inválido')
    return mesh(g,'soft/'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,1,1,1)
  }
  const cyl=(g,c,x,y,z,r,h,n=12,top=1,a)=>mesh(g,'c'+n+'/'+top,()=>new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r,a)
  const orb=(g,c,x,y,z,w,h=w,d=w,q=0,a)=>mesh(g,'s'+q,()=>new T.IcosahedronGeometry(1,q),c,x,y,z,w,h,d,a)
  function bar(g,c,a,b,r,n=7){
    const v=V(...b).sub(V(...a)),p=V(...a).lerp(V(...b),.5)
    const o=cyl(g,c,...p.toArray(),r,v.length(),n)
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
    return o
  }
  function arc(g,c,pts,r,n=7){
    for(let i=1;i<pts.length;i++)bar(g,c,pts[i-1],pts[i],r,n)
  }
  function arrow(g,c,a,b,r=.04){
    const d=V(...b).sub(V(...a)).normalize(),base=V(...b).addScaledVector(d,-r*5)
    bar(g,c,a,base.toArray(),r)
    const tip=cyl(g,c,...base.addScaledVector(d,r*2.5).toArray(),r*2.8,r*5,9,0)
    tip.quaternion.setFromUnitVectors(V(0,1,0),d)
  }
  function move(o,fn){moving.add(o);updates.push((t,u)=>fn(o,t,u));return o}
  function finish(){
    if(optimize)fundirEstatico(root,{excluir:moving})
    return (t,u)=>{for(const fn of updates)fn(t,u)}
  }
  function surface(g,key,c,positions,alpha=1){
    if(!positions.length||positions.length%9!==0||!positions.every(Number.isFinite))throw Error('Superfície inválida '+key)
    // O mesmo nome pode representar seções diferentes em duas instâncias.
    let id='surface/'+key,variant=0
    while(geo.has(id)){
      const points=geo.get(id).attributes.position.array
      if(points.length===positions.length&&points.every((v,i)=>v===Math.fround(positions[i])))break
      id='surface/'+key+'#'+(++variant)
    }
    return mesh(g,id,()=>{
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geo.computeVertexNormals()
      return geo
    },c,0,0,0,1,1,1,alpha)
  }
  const api={root,group,box,rounded,cyl,bar,arc,orb,arrow,move,finish,surface,night:false}
  return api
}
export function seed(n=8){
  let state=n>>>0
  return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
}
export function tree(s,g,x,y,z,h=2,tone=0x508a33){
  return streetTree(s,g,x,y,z,h,tone)
}
export function roof(s,g,x,y,z,w,d,h,c=0xbc4931){
  for(const a of [-1,1])s.box(g,c,x+a*w/4,y+h/2,z,Math.hypot(w/2,h)+.07,.1,d).rotation.z=-a*Math.atan2(h,w/2)
}
export function home(s,g,x,y,z,w=3,h=2,d=2.6,c=0xfce4bd){
  s.box(g,c,x,y+h/2,z,w,h,d)
  const face=z+d/2
  const sill=Math.min(h,w)*.021
  const q=h<2.6?h:2.8 // só a maquete encolhe a porta; casa de verdade tem porta de 2,1 m
  s.box(g,0x90745e,x,y+h*.036,z,w*1.032,h*.072,d*1.036)
  s.box(g,0x734939,x,y+q*.375,face,h<2.6?w*.21:.9,q*.75,.07)
  for(const j of [-1,1]){
    s.box(g,0xffefcf,x+j*(h<2.6?w*.115:.49),y+q*.392,face+.033,w*.019,q*.784,.076)
    s.box(g,0xece7ce,x+j*w*.31,y+q*.313,face+.058,w*.292,sill,.152)
    s.box(g,0xfaf0df,x+j*w*.487,y+h*.495,face,w*.035,h*.974,.076)
  }
  s.box(g,0xffefcf,x,y+q*.776,face+.045,h<2.6?w*.25:1.06,q*.038,.083)
  s.orb(g,0xd8aa55,x+w*.067,y+q*.352,face+.057,sill*.79)
  s.box(g,0xeed9ae,x,y+h*.987,z,w*1.078,h*.063,d*1.078)
  for(const a of [-1,1]){
    s.box(g,0xfaf9e8,x+a*w*.305,y+q*.53,z+d/2,w*.225,q*.5,.1)
    s.box(g,0x629bae,x+a*w*.305,y+q*.53,z+d/2+.06,w*.19,q*.42,.05)
    s.box(g,0xeef1eb,x+a*w*.305,y+q*.53,z+d/2+.1,.045,q*.42,.03)
  }
  roof(s,g,x,y+h,z,w+.35,d+.45,w*.18)
}
export function wheel(s,g,x,y,z,r){
  const o=group(g,x,y,z)
  for(const [c,f,l] of [[0x212836,1,.62],[0xc2c5c8,.61,.64],[0x3b4550,.29,.66]])s.cyl(o,c,0,0,0,r*f,r*l,16).rotation.z=pi/2
  for(let i=0;i<5;i++){
    const a=i*pi*2/5
    s.box(o,0x48505a,0,.43*r*Math.cos(a),.43*r*Math.sin(a),.67*r,.18*r,.1*r).rotation.x=a
  }
  return o
}

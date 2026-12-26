import {Vector3,Quaternion} from 'three'
const V=(...xyz)=>new Vector3(...xyz)
const smooth=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
const mix=(a,b,f)=>a+(b-a)*f

// Pontos e orientação são expressos no espaço da raiz do personagem.
export function rigFrame(root){
 const orientation=root.getWorldQuaternion(new Quaternion())
 const point=o=>root.worldToLocal(o.getWorldPosition(V()))
 const worldToLocal=(bone,q)=>bone.quaternion.copy(bone.parent.getWorldQuaternion(new Quaternion()).invert())
    .multiply(orientation).multiply(q)
 function aim(bone,child,dir){
   worldToLocal(bone,new Quaternion().setFromUnitVectors(child.position.clone().normalize(),dir.normalize()))
 }
 function chain(upper,lower,end,target,pole){
   const origin=point(upper),axis=target.clone().sub(origin)
   const a=lower.position.length(),b=end.position.length()
   const d=Math.max(Math.abs(a-b)+1e-6,Math.min(axis.length(),a+b-1e-6))
   axis.normalize()
   const along=(a*a+d*d-b*b)/(2*d),radius=Math.sqrt(Math.max(0,a*a-along*along))
   const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const elbow=axis.clone().multiplyScalar(along).addScaledVector(bend,radius)
   aim(upper,lower,elbow.clone())
   aim(lower,end,axis.multiplyScalar(d).sub(elbow))
   worldToLocal(end,new Quaternion())
 }
 return {point,chain}
}

// Coleta de uma caixa à frente do personagem, apoiada em qualquer altura do piso à estante.
// carry: depois de erguer, as pernas voltam ao clip e o personagem anda com a carga.
// drop/to/yaw: instante em que a caixa pousa, ponto da base no espaço da cena e giro final em graus.
export function bindPickup(scene,spec){
 const actor=scene.ents[spec.actor],item=scene.ents[spec.object]
 if(!actor?.ch||item?.tipo!=='objeto'||item.def.corpo8!==false)throw Error('Coleta exige personagem e objeto sem corpo independente')
 const {grip=.82,rise=1.86,drop,to,yaw=0,carry=drop!=null}=spec
 const dur=scene.def.fim-scene.def.inicio
 if(!(grip>.2&&rise>grip+.05&&rise<=dur))throw Error('Intervalo de coleta inválido')
 if(drop!=null&&!(drop>=rise+1.2&&drop<=dur&&Array.isArray(to)&&to.length===3&&to.every(Number.isFinite)&&Number.isFinite(yaw)))
   throw Error('Entrega exige "to" e "drop" ao menos 1,2 s depois de erguer')
 const held=actor.ch.config.held||{}
 if(['L','R'].some(m=>held[m]&&held[m]!=='none'))throw Error(spec.actor+' precisa das duas mãos livres para a coleta')
 const root=actor.holder,box=item.holder,j=actor.ch.joints
 const [width,height,depth]=item.tamanho
 const initial=V(...item.def.pos),final=to&&V(...to)
 const s=actor.escala
 if(!(s>0&&width/s<.58&&depth/s<.46&&height/s<.45))throw Error('Carga fora do alcance para esta pose')
 const half=width/(2*s),alto=height/(2*s)
 const landed=new Quaternion().setFromAxisAngle(V(0,1,0),yaw*Math.PI/180)
 // Quanto o corpo desce depende da altura das mãos: tudo no piso, nada na altura da cintura.
 const fundo=y=>Math.min(1,Math.max(0,(.72-y-alto)/.495))
 const dentro=p=>root.worldToLocal(p.clone().applyMatrix4(box.parent.matrixWorld))
 const ossos=Object.values(j).filter(o=>o.isObject3D)
 return t=>{
   const local=t-scene.def.inicio
   if(drop!=null&&local>=drop){box.position.copy(final);box.quaternion.copy(landed)}
   if(drop!=null&&local>=drop+.55)return
   const clip=carry?ossos.map(b=>[b,b.position.clone(),b.quaternion.clone()]):null
   const lower=drop==null?0:smooth(local,drop-.85,drop),start=dentro(local<rise?initial:final??initial)
   if(local>=rise&&!lower)start.copy(V(0,.6,.42)) // carga nas mãos: a origem não importa mais
   if(start.y<-.02||start.y+alto>1.42||local<rise&&Math.hypot(start.x,start.z)>.78)throw Error('Caixa fora do alcance de '+spec.actor+': fique de frente e a menos de 0,7 m')
   const bend=smooth(local,.06,grip)
   const hold=Math.min(.151,(rise-grip)*.22)
   const lift=smooth(local,grip+hold,rise)*(1-lower)
   const q=bend*(1-lift)*fundo(start.y)*(1-(drop==null?0:smooth(local,drop,drop+.5)))
   const reach=smooth(local,.12,grip)*(1-(drop==null?0:smooth(local,drop+.04,drop+.45)))
   const show=smooth(local,rise,rise+.48)*(1-lower)
   const z=mix(start.z,.437,lift)+.022*show
   const flex=lower?0:.029*Math.sin(lift*Math.PI*2)*Math.sin(lift*Math.PI)
   const y=mix(start.y,.852,lift)+.044*show-flex
   const x=drop==null?start.x:mix(start.x,0,lift)
   if(!(drop!=null&&local>=drop)){
     box.position.copy(box.parent.worldToLocal(root.localToWorld(V(x,y,z))))
     box.quaternion.copy(root.quaternion)
     if(lower)box.quaternion.slerp(landed,lower)
   }
   positionBody(root,j,{radius:actor.def.estilo8?.dock?.068:.055,q,lift,show,local,reach,x,half,mid:y+alto,z})
   if(!clip)return
   // Andando com a carga, quadril e pernas são do clip; ao soltar, o corpo inteiro volta a ele.
   const passo=smooth(local,rise-.1,rise+.2)*(1-(drop==null?0:smooth(local,drop-1.05,drop-.8)))
   const solto=drop==null?0:smooth(local,drop+.15,drop+.55)
   const pernas=new Set([j.hips,...['L','R'].flatMap(n=>[j['leg'+n],j['shin'+n],j['foot'+n]])])
   const pulsos=['L','R'].map(n=>rigFrame(root).point(j['hand'+n]))
   for(const [b,p,r] of clip){
     const w=Math.max(solto,pernas.has(b)?passo:0)
     if(w){b.position.lerp(p,w);b.quaternion.slerp(r,w)}
   }
   // O balanço do quadril no passo não pode descolar as mãos da caixa.
   if(passo&&!solto){
     const {chain,point}=rigFrame(root)
     for(const [i,n] of ['L','R'].entries())chain(j['arm'+n],j['forearm'+n],j['hand'+n],pulsos[i],V((i?-1:1)*.92,-.44,-1))
   }
 }
}
function positionBody(root,j,{q=0,lift=0,show=0,local=0,reach=0,x=0,radius=.055,half=0,mid=0,z=0}={}){
   j.hips.position.set(0,.674-.357*q,-.148*q)
   j.hips.rotation.set(0,0,0)
   j.spine.rotation.set(1.07*q+.024-.026*show,0,0)
   j.chest.rotation.set(.092*q,0,0)
   j.neck.rotation.set(-.494*q,0,0)
   j.head.rotation.set(.397*(1-lift)-.252*q-.07*show,.15*Math.sin(5*local)*show,0)
   const {chain,point}=rigFrame(root)
   for(const [side,k] of [['L',1],['R',-1]]){
     chain(j['leg'+side],j['shin'+side],j['foot'+side],V(k*.145,.1,0),V(k*.42,0,1))
     const shoulder=point(j['arm'+side])
     const target=V(x+k*(half+radius),mid+.047,z-.076)
     const idle=shoulder.clone().add(V(k*.05,-.474,.092))
     chain(j['arm'+side],j['forearm'+side],j['hand'+side],idle.lerp(target,reach),V(k*.92,-.44,-1))
   }
}

// Faz a pose de reação convergir para a pose de espera, mesmo em busca aleatória.
export function waitForPickup(scene,actor){
 const duration=actor.def.prepararColeta8
 const {inicio,fim}=scene.def,j=actor.ch.joints
 if(!(duration>0&&duration<=fim-inicio))throw Error('Duração de espera inválida')
 const bones=[j.hips,j.spine,j.chest,j.neck,j.head]
 for(const side of ['L','R'])for(const part of ['leg','shin','foot','arm','forearm','hand'])bones.push(j[part+side])
 return t=>{
   const u=smooth(t,fim-duration,fim)
   if(u===0)return
   const origin=j.hips.position.clone()
   const before=bones.map(b=>b.quaternion.clone())
   positionBody(actor.holder,j)
   j.hips.position.lerp(origin,1-u)
   bones.forEach((b,i)=>b.quaternion.slerp(before[i],1-u))
 }
}

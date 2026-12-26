// CCD translacional. OBBs em metros, Y vertical. O eixo SAT fica constante em cada subpasso.
const axes=[[1,0,0],[0,1,0],[0,0,1]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const add=(a,b,k)=>{for(let i=0;i<3;i++) a[i]+=b[i]*k}
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
const eps=1e-8
function volume(spec){
  const {id,p,size,yaw=0,v=[0,0,0],mass=1,fixed=false,mu=.48,bounce=0}=spec
  if(!id||!vec(p)||!vec(size)||size.some(x=>x<=0)||!vec(v)||!Number.isFinite(yaw)||
    ![mass,mu,bounce].every(Number.isFinite)||mass<=0||mu<0||bounce<0||bounce>1) throw Error('Corpo inválido: '+id)
  const c=Math.cos(yaw),s=Math.sin(yaw),basis=yaw?[[c,0,-s],axes[1],[s,0,c]]:axes
  if(spec.kinematic&&(fixed||typeof spec.path!=='function'||spec.impulses||spec.accelerate))
    throw Error('Corpo cinemático precisa de trajetória sem impulso ou força '+id)
  const b={...spec,p:[...p],v:fixed?[0,0,0]:[...v],w:fixed||spec.kinematic?0:1/mass,h:size.map(x=>x/2),basis,mu,bounce,force:[0,0,0]}
  b.ext=axes.map(n=>radius(b,n))
  b.owner=b
  // Partes (portas, reboques rígidos): caixas próprias, um só corpo. O impacto na parte freia o conjunto.
  b.parts=(spec.parts||[]).map(part=>{
    if(typeof part.offsetAt!=='function'||typeof part.yawAt!=='function'||!vec(part.offsetAt(0)))throw Error('Parte inválida '+part.id)
    return Object.assign(volume({...part,p:p.map((x,i)=>x+part.offsetAt(0)[i]),yaw:part.yawAt(0),mu,bounce,fixed:true}),{owner:b,w:b.w})
  })
  return b
}
const push=(b,n,k)=>{b=b.owner;add(b.p,n,k);for(const p of b.parts)add(p.p,n,k)}
const kick=(b,n,k)=>{b=b.owner;add(b.v,n,k);for(const p of b.parts)add(p.v,n,k)}
// Para uma rotação prescrita e linear por subpasso, cada vértice se desloca
// no máximo raio × meio arco em relação à orientação de meio passo.
function orient(b,start,end){
  const a=b.yawAt(start),z=b.yawAt(end)
  if(!Number.isFinite(a)||!Number.isFinite(z))throw Error('Direção inválida '+b.id)
  const angle=(a+z)*.5,c=Math.cos(angle),s=Math.sin(angle)
  const pad=.25*Math.hypot(b.size[0],b.size[2])*Math.abs(z-a)
  b.basis=[[c,0,-s],axes[1],[s,0,c]]
  b.h[0]=b.size[0]/2+pad
  b.h[2]=b.size[2]/2+pad
  b.ext=axes.map(n=>radius(b,n))
}
function radius(b,n){return b.h.reduce((r,h,i)=>r+h*Math.abs(dot(b.basis[i],n)),0)}
function sweep(a,b,dt){
  const d=sub(a.p,b.p), v=sub(a.v,b.v)
  let enter=-Infinity,exit=Infinity,normal,depth=Infinity,mtv
  for(const n of a.basis===b.basis?axes:[...a.basis,b.basis[0],b.basis[2]]){
    const x=dot(d,n),s=dot(v,n),r=radius(a,n)+radius(b,n),gap=r-Math.abs(x)
    if(gap<depth){depth=gap;mtv=n.map(k=>x<0?-k:k)}
    // Deslizar sobre pisos coplanares não deve gerar impacto lateral na emenda.
    // Com velocidade normal nula, uma face tangente não entra no outro volume.
    if(Math.abs(s)<eps){if(gap<=1e-12)return;continue}
    const t=-x/s,h=r/Math.abs(s)
    if(t-h>enter){enter=t-h;normal=n.map(k=>s>0?-k:k)}
    exit=Math.min(exit,t+h)
    if(enter>exit+eps)return
  }
  if(depth>eps||(depth>=-eps&&dot(v,mtv)<-eps))return {t:0,n:mtv,depth:Math.max(0,depth)}
  if(!normal||exit<=eps||enter< -eps||enter>dt||dot(v,normal)>=-eps)return
  return {t:Math.max(0,enter),n:normal,depth:0}
}
function resolve(a,b,{n,depth}){
  const w=a.w+b.w
  if(depth>0){push(a,n,a.w*(depth+eps)/w);push(b,n,-b.w*(depth+eps)/w)}
  const delta=sub(a.v,b.v),vn=dot(delta,n)
  if(vn>=0)return 0
  const impulse=-(1+(vn<-.5?Math.max(a.bounce,b.bounce):0))*vn/w
  kick(a,n,impulse*a.w);kick(b,n,-impulse*b.w)
  add(delta,n,-vn)
  const f=Math.min(1/w,impulse*Math.sqrt(a.mu*b.mu)/(Math.hypot(...delta)||1))
  kick(a,delta,-f*a.w);kick(b,delta,f*b.w)
  return -vn
}
function candidates(bodies,dt,t){
  const boxes=bodies.filter(b=>!b.activeAt||b.activeAt(t)).map(b=>({b,lo:b.p.map((x,i)=>x-b.ext[i]+Math.min(0,b.v[i]*dt)-eps),
    hi:b.p.map((x,i)=>x+b.ext[i]+Math.max(0,b.v[i]*dt)+eps)})).sort((a,b)=>a.lo[0]-b.lo[0])
  const pairs=[]
  for(let i=0;i<boxes.length;i++){
    const a=boxes[i]
    for(let j=i+1;j<boxes.length&&boxes[j].lo[0]<=a.hi[0];j++){
      const b=boxes[j]
      if(!(a.b.w+b.b.w)||a.b.owner===b.b.owner||a.hi[1]<b.lo[1]||a.lo[1]>b.hi[1]||a.hi[2]<b.lo[2]||a.lo[2]>b.hi[2])continue
      pairs.push([a.b,b.b])
    }
  }
  return pairs
}
export function bake(specs,seconds,{hz=120,gravity=[0,-9.81,0],joints=[],substeps=2}={}){
  if(!(seconds>0&&seconds<=180)||!vec(gravity)||![hz,substeps].every(Number.isSafeInteger)||hz<=0||substeps<=0||hz*substeps>2000)throw Error('Relógio físico inválido')
  const roots=specs.map(volume),all=roots.flatMap(b=>[b,...b.parts]),parts=all.filter(b=>b.owner!==b)
  const mov=roots.filter(b=>b.w||b.kinematic),byId=new Map(all.map(b=>[b.id,b]))
  if(byId.size!==all.length)throw Error('ID físico repetido')
  const tick=1/(hz*substeps),steps=Math.max(1,Math.ceil(seconds*hz-1e-10)),events=[]
  // Guarda os pares ativos por identidade, mesmo se a ordem da fase ampla inverter.
  const index=new Map(all.map((b,i)=>[b,i]))
  let previousHits=new Set()
  const stalls=[] // instantes em que um grupo prensado precisou ser contido
  const links=joints.map(({a,b,length,k=600,damping=18})=>{
    if(!byId.has(a)||!byId.has(b)||a===b||![length,k,damping].every(x=>x>=0&&Number.isFinite(x)))throw Error('Junta de distância inválida '+a+'/'+b)
    return {a:byId.get(a),b:byId.get(b),length,k,damping}
  })
  for(const b of mov){
    b.data=new Float64Array((steps+1)*4);b.data.set(b.p)
    b.driven=b.path?.(0)
    if(b.path&&!vec(b.driven))throw Error('Trajetória inválida '+b.id+' em 0')
    for(const e of b.impulses||[])if(!vec(e.value)||!(e.at>=0&&e.at<seconds))throw Error('Impulso inválido '+b.id)
  }
  for(let i=0;i<steps*substeps;i++){
    // O último intervalo pode ocupar só uma fração do passo.
    const t=i*tick,dt=Math.min(tick,Math.max(0,seconds-t))
    const end=Math.min(seconds,(i+1)*tick)
    if(dt>1e-12){
      for(const b of mov){
        if(b.yawAt)orient(b,t,end)
        if(b.path){
          const target=b.path(end)
          if(!vec(target))throw Error('Trajetória inválida '+b.id+' em '+t)
          b.v=sub(target,b.driven).map(v=>v/dt)
          b.driven=target
        }else add(b.v,gravity,dt)
        if(b.accelerate){
          const force=b.accelerate(t,b)
          if(!vec(force))throw Error('Força inválida '+b.id)
          add(b.v,force,dt*b.w)
        }
        for(const e of b.impulses||[])if(Math.floor(e.at/tick+eps)===i)add(b.v,e.value,b.w)
      }
      // A parte herda a velocidade do corpo e soma o próprio movimento (porta abrindo).
      for(const part of parts){
        const from=part.offsetAt(t),to=part.offsetAt(end)
        orient(part,t,end)
        for(let i=0;i<3;i++){part.p[i]=part.owner.p[i]+from[i];part.v[i]=part.owner.v[i]+(to[i]-from[i])/dt}
      }
      for(const {a,b,length,k,damping} of links){
        const diff=sub(a.p,b.p),len=Math.hypot(...diff)
        if(len<eps)continue
        const n=diff.map(x=>x/len),j=-(k*(len-length)+damping*dot(sub(a.v,b.v),n))*dt
        kick(a,n,j*a.w);kick(b,n,-j*b.w)
      }
      let left=dt,iteration=0
      const contacts=new Set()
      while(left>eps){
        if(++iteration>400)throw Error('Contatos sem convergência em '+t+'s. Verifique sobreposição ou confinamento.')
        let hits=[],first=left
        for(const [a,b] of candidates(all,left,t+dt-left)){
          const h=sweep(a,b,left)
          if(!h)continue
          if(h.t<first){first=h.t;hits=[]}
          if(h.t===first)hits.push({...h,a,b})
        }
        const advance=first
        for(const b of mov)add(b.p,b.v,advance)
        for(const b of parts)add(b.p,b.v,advance)
        left-=advance
        if(!hits.length)break
        // Grupo prensado (carro contra várias pessoas e parede): os impulsos convergem devagar demais.
        // Quem ainda se aproxima fica parado no resto do subpasso; ninguém atravessa e a trajetória segue no próximo.
        const jam=iteration>120
        if(jam&&iteration===121)stalls.push(t)
        for(const hit of hits){
          const speed=resolve(hit.a,hit.b,hit)
          if(jam)for(const b of [hit.a.owner,hit.b.owner])if(b.w)for(const p of [b,...b.parts])p.v.fill(0)
          const x=index.get(hit.a),y=index.get(hit.b),key=Math.min(x,y)*all.length+Math.max(x,y)
          if(speed>.65&&!previousHits.has(key)&&!contacts.has(key))
            events.push({a:hit.a.id,b:hit.b.id,at:t+dt-left,speed})
          contacts.add(key)
        }
      }
      previousHits=contacts
    }
    if((i+1)%substeps===0)for(const b of mov){
      const j=(i+1)/substeps*4,d=b.data
      d.set(b.p,j);d[j+3]=d[j-1]+Math.hypot(d[j]-d[j-4],d[j+2]-d[j-2])
    }
  }
  function sample(id,t){
    const b=byId.get(id)
    if(!b||!Number.isFinite(t))throw Error('Amostra inválida '+id+' em '+t)
    if(b.owner!==b){
      const a=sample(b.owner.id,t),o=b.offsetAt(Math.max(0,Math.min(seconds,t)))
      return {x:a.x+o[0],y:a.y+o[1],z:a.z+o[2],dist:a.dist}
    }
    if(!b.data)return {x:b.p[0],y:b.p[1],z:b.p[2],dist:0}
    const q=Math.max(0,Math.min(seconds,t))*hz,k=Math.min(steps-1,Math.floor(q)),j=k*4
    const u=k===steps-1?Math.min(1,(q-k)/(seconds*hz-k)):q-k
    const at=i=>b.data[j+i]+(b.data[j+4+i]-b.data[j+i])*u
    return {x:at(0),y:at(1),z:at(2),dist:at(3)}
  }
  return {sample,events,steps,hz,stalls}
}



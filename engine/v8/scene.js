import {doorPart,maxTilt,tiltMargin} from './door.js'
import {climbHouse,climbTower,crossStreet} from './gait.js'
import {coastWalls,villageWalls} from './art/village.js'
import {uniform} from './art/loading.js'
import {bindPickup,waitForPickup} from './pickup.js'
import {bake} from './physics.js'
import {bindContacts,tirarMochila} from './contact.js'
import {obstaculosEstaticos,SENTA,sentadoEm} from '../caminhos.js'
import {studio,group} from './mesh.js'
import {catalog} from './catalog.js'
import {district} from './city.js'
import {medir} from './ocupacao.js'

// Converte a trajetória do chassi para o mundo e devolve o contato ao espaço local.
// A direção do cupê é amostrada pelo mesmo relógio usado pela malha.
function movingVehicle(id,at,scale,yaw,driver,options,duration){
  if(!driver.aircraft&&options.door)throw Error(id+' exige portas fechadas para o CCD')
  const turning=driver.aircraft||driver.vessel||options.controls?.some(k=>k.steer)
  const half=(options.collider||driver.size||[turning?2.52:2.02,1.62,4.4]).map(x=>x*scale/2)
  // Na rampa a malha inclina; a caixa cresce o bastante para contê-la.
  const size=half.map(x=>x*2)
  if(driver.fleet){ // só na horizontal: a altura maior invadiria a pista
    const wide=tiltMargin(half,maxTilt(driver.desired,duration),driver.offset[1]*scale)
    size[0]=2*wide[0];size[2]=2*wide[2]
  }
  const dy=driver.fleet||driver.aircraft||driver.vessel?driver.offset[1]*scale:size[1]/2
  function centerOffset(a){
    if(!driver.offset)return [0,0]
    const [u,,v]=driver.offset,k=Math.cos(yaw+a.yaw),l=Math.sin(yaw+a.yaw)
    return [(k*u+l*v)*scale,(k*v-l*u)*scale]
  }
  const [x,y,z]=at,s=Math.sin(yaw),c=Math.cos(yaw)
  function path(t){
    const a=driver.desired(t)
    const [ox,oz]=centerOffset(a)
    return [x+(c*a.x+s*a.z)*scale+ox,y+a.y*scale+dy,z+(c*a.z-s*a.x)*scale+oz]
  }
  return {
    spec:{id,p:path(0),size,yaw,mass:driver.mass??options.mass??1250,path,yawAt:turning?t=>yaw+driver.desired(t).yaw:undefined,
      parts:driver.door?[doorPart(id,driver,at,scale,yaw,path,duration)]:undefined},
    origin(sim,t){
      const p=sim.sample(id,t),[ox,oz]=centerOffset(driver.desired(t))
      return [p.x-ox,p.y-dy,p.z-oz]
    },
    bind(sim){
      driver.bind(t=>{
        const a=sim.sample(id,t),[ox,oz]=centerOffset(driver.desired(t)),dx=(a.x-x-ox)/scale,dz=(a.z-z-oz)/scale
        return {...driver.desired(t),x:c*dx-s*dz,z:s*dx+c*dz,y:(a.y-y-dy)/scale,distance:a.dist/scale}
      })
    }
  }
}

export function prepareStage(scene){
  const {def,grp,extras}=scene
  const {set=[],city}=def.v8||{}
  const stage=group(grp)
  stage.name='LPMM-8'
  const s=studio(stage,def.v8?.optimize!==false)
  const walls=[]
  scene.drivers8=[]
  scene.targets8=new Map()
  scene.caixas8=[]
  scene.houses8=new Map()
  scene.walkers8=[]
  scene.vehicles8=new Map()
  if(city?.crossing&&(!city.traffic||!city.cinematic))throw Error('Travessia exige cidade cinematográfica com tráfego')
  if(city)s.night=city.cinematic===true&&def.ambiente?.horario==='noite'
  const palco=[...set.filter(m=>m.attach==null).map(m=>m.at??[0,0,0]),...[...def.objetos||[],...def.personagens||[]].map(o=>o.pos).filter(p=>p?.length===3)]
  if(city)district(s,stage,{...city,palco,duration:def.fim-def.inicio,onWalker:w=>scene.walkers8.push(w),onCrossing:plan=>{
    scene.crossing8=plan
    scene.walkers8.push(crossStreet(s,stage,plan,city.crossing,walls))
  }},walls)
  if(city?.towerClimb&&!scene.walkers8.some(w=>w.holder.name.startsWith('Torre')))throw Error('Torre inexistente em towerClimb: '+city.towerClimb.tower)
  for(const [index,{model,at=[0,0,0],angle=0,scale=1,...options}] of set.entries()){
    if(!Object.hasOwn(catalog,model))throw Error('Modelo V8 ausente: '+model)
    const parent=options.attach==null?stage:scene.ents[options.attach]?.holder
    if(!parent)throw Error('Vínculo V8 ausente em '+model+' → '+options.attach)
    if(options.attach!=null&&(options.collider||options.solid))throw Error('Modelo vinculado usa o colisor do objeto pai')
    const g=group(parent,...at)
    g.name=options.id||model+'-'+index
    g.rotation.y=angle*Math.PI/180
    g.scale.setScalar(scale)
    if(model==='yacht'&&(options.sailing||options.solid||options.collider)){
      if(options.attach!=null)throw Error('Veleiro em movimento não aceita attach')
      options.duration=def.fim-def.inicio
    }
    if(options.flight||model==='helicopter'||model==='turboprop'||(model==='seaplane'&&options.solid)){
      if(options.attach!=null)throw Error('Aeronave com trajetória independente não aceita attach')
      options.duration=def.fim-def.inicio
    }
    if(model==='fleet')options.duration=def.fim-def.inicio
    if((model==='courtyardHome'||model==='tower')&&options.solid&&!options.collider){
      const yaw=g.rotation.y,c=Math.cos(yaw),sn=Math.sin(yaw)
      options.id=g.name
      options.wall=(id,x,y,z,w,d,h)=>walls.push({id,fixed:true,yaw,
        p:[at[0]+(c*x+sn*z)*scale,at[1]+(y+h/2)*scale,at[2]+(c*z-sn*x)*scale],size:[w*scale,h*scale,d*scale]})
    }
    const driver=catalog[model](s,g,options)
    scene.caixas8.push(medir(g))
    if(driver?.car)scene.vehicles8.set(g.name,driver)
    if(model==='tower'&&options.climb)scene.walkers8.push(climbTower(s,g,driver.height,options.climb))
    if(model==='fishingVillage'){
      scene.houses8.set(g.name,driver.houses)
      if(options.climb){
        const h=driver.houses.find(h=>h.address===options.climb.address)
        scene.walkers8.push(climbHouse(s,g,h,options.climb))
      }
      if(options.solid&&!options.collider)walls.push(...villageWalls(g.name,at,g.rotation.y,scale,driver.houses))
    }
    const vehicle=(model==='coupe'||driver?.fleet||driver?.aircraft||driver?.vessel)&&(options.solid||options.collider)
      ?movingVehicle(g.name,at,scale,g.rotation.y,driver,options,def.fim-def.inicio):null
    if(driver?.desired&&!options.attach){
      const sin=Math.sin(g.rotation.y),cos=Math.cos(g.rotation.y)
      scene.targets8.set(g.name,t=>{
        if(vehicle&&scene.motion8)return vehicle.origin(scene.motion8,t)
        const a=driver.desired(t)
        return [at[0]+scale*(cos*a.x+sin*a.z),at[1]+scale*a.y,at[2]+scale*(cos*a.z-sin*a.x)]
      })
    }
    if(vehicle){
      vehicle.parado=!!driver.fleet&&driver.desired(def.fim-def.inicio).distance<1e-6
      scene.drivers8.push(vehicle)
    }else if(model==='coastHouse'&&options.solid&&!options.collider){
      walls.push(...coastWalls(g.name,at,g.rotation.y,scale,options))
    }else if(options.collider){
      const size=options.collider.map(x=>x*scale)
      walls.push({id:g.name,p:[at[0],at[1]+size[1]/2,at[2]],yaw:g.rotation.y,size,fixed:true})
    }
  }
  scene.walls8=walls
  for(const ent of Object.values(scene.ents)){
    if(ent.ch&&ent.def.prepararColeta8)extras.push(waitForPickup(scene,ent))
    const tira=ent.ch&&sentaNaCena(ent.def)&&tirarMochila(ent.ch)
    if(tira)extras.push(t=>tira(sentadoEm(ent.def,t)?1:0))
  }
  if(def.v8?.pickup)extras.push(bindPickup(scene,def.v8.pickup))
  const update=s.finish()
  extras.push(t=>update(t-def.inicio,Math.min(1,Math.max(0,(t-def.inicio)/(def.fim-def.inicio)))))
  // sobre8: 'id.parte' leva gente e objeto junto com a peça que se move (cabine, plataforma, contrapeso).
  // A posição do storyboard é a do instante em que a peça está no lugar de fábrica.
  for(const ent of Object.values(scene.ents)){
    if(!ent.def.sobre8)continue
    const [id,nome]=String(ent.def.sobre8).split('.'),parte=stage.getObjectByName(id)?.getObjectByName(nome)
    if(!parte)throw Error(ent.id+': sobre8 pede "id.parte" de um modelo da cena, não '+ent.def.sobre8)
    parte.updateWorldMatrix(true,false)
    const casa=parte.matrixWorld.clone().invert(),leva=ent.leva8=ent.holder.position.clone().set(0,0,0)
    extras.push(()=>{
      const p=ent.holder.position;leva.copy(p).negate()
      parte.updateWorldMatrix(true,false);p.applyMatrix4(casa).applyMatrix4(parte.matrixWorld);leva.add(p)
    })
  }
  // Câmera em 'id.parte': a caixa de fábrica e quanto a peça andou desde então (engine/camera.js).
  for(const ref of [def.camera?.seguir8,...def.camera?.alvos??[]]){
    const [id,nome]=String(ref??'').split('.')
    if(!nome)continue
    const parte=stage.getObjectByName(id)?.getObjectByName(nome)
    if(!parte)throw Error("Câmera pede 'id.parte' de um modelo da cena, não "+ref)
    const caixa=medir(parte),casa=parte.position.clone().setFromMatrixPosition(parte.matrixWorld),agora=casa.clone()
    ;(scene.partes8??=new Map()).set(ref,{caixa,anda:()=>{parte.updateWorldMatrix(true,false);return agora.setFromMatrixPosition(parte.matrixWorld).sub(casa)}})
  }
  // Etiqueta em 'id.parte': se a parte se move, o ponto vai junto. O ponto do modelo vale para o começo do plano.
  for(const e of def.elementos??[]){
    const [id,nome]=String(e.segue8??'').split('.'),parte=nome&&stage.getObjectByName(id)?.getObjectByName(nome)
    if(!parte)continue
    update(0,0);parte.updateWorldMatrix(true,false)
    const p=parte.position.clone(),local=p.clone().fromArray(e.ancora).applyMatrix4(parte.matrixWorld.clone().invert())
    extras.push(()=>{parte.updateWorldMatrix(true,false);p.copy(local).applyMatrix4(parte.matrixWorld).toArray(e.ancora)})
  }
  if(def.v8?.contacts?.length)extras.push(bindContacts(scene,def.v8.contacts))
}
const sentaNaCena=d=>!!d.assento||d.acoes?.some(a=>SENTA.test(a.clip||''))
export function prepareMotion(scene,track){
  const options=scene.def.v8||{}
  const {inicio,fim}=scene.def
  const moving=[],specs=[...(scene.walls8||[]),...(options.walls||[]).map(w=>({...w,fixed:true}))]
  const drivers=scene.drivers8||[]
  const all=Object.values(scene.ents)
  for(const e of all){
    const d=e.def,c=d.corpo8,person=e.tipo==='personagem'
    if(c===false||(!person&&!c)||(!c&&sentaNaCena(d)))continue
    if(d.fisica)throw Error(e.id+': escolha corpo8 ou fisica legada')
    const size=c?.size||(person?[.56*e.escala,e.tamanho[1],.56*e.escala]:e.tamanho)
    const offset=c?.offset||[0,size[1]/2,0]
    const path=t=>{
      const {x,y,z}=track(e,t+inicio)
      return [x+offset[0],y+offset[1],z+offset[2]]
    }
    const spec={...c,id:e.id,p:path(0),size,mass:c?.mass??(person?75:1),yaw:c?.yaw??(person?0:e.yaw0)}
    if(!c?.dynamic&&!c?.fixed)spec.path=path
    if(c?.force)spec.accelerate=()=>c.force
    specs.push(spec)
    if(!spec.fixed)moving.push({e,offset})
  }
  if(!moving.length&&!drivers.length)return
  // Carro freado só sai do lugar se algo pesado puder bater nele; gente encostando não o arrasta.
  const pesado=drivers.some(d=>!d.parado)||specs.some(s=>!s.fixed&&s.mass>=300)
  for(const {spec,parado} of drivers)specs.push(parado&&!pesado?{...spec,fixed:true,path:undefined,yawAt:undefined}:spec)
  if(options.floor!==false)specs.push({id:'@chao',p:[0,(options.floor??0)-.5,0],size:[2000,1,2000],fixed:true})
  if(options.auto!==false){
    for(const o of obstaculosEstaticos(scene,scene.caminhosV7?.fundo)){
      if(scene.ents[o.nome]?.def.corpo8!==undefined||!Number.isFinite(o.y1-o.y0)||o.y1<=o.y0||o.y1<=.05)continue
      specs.push({id:'@fixo'+specs.length,p:[o.x,(o.y0+o.y1)/2,o.z],size:[2*o.hx,o.y1-o.y0,2*o.hz],yaw:o.giro||0,fixed:true})
    }
  }
  const simulation=bake(specs,fim-inicio,{joints:options.joints})
  scene.motion8=simulation
  if(simulation.stalls.length)console.warn(`Aviso: cena de ${inicio} s, corpos prensados ${simulation.stalls.length} vez(es) a partir de +${simulation.stalls[0].toFixed(2)} s. Eles param no lugar; afaste-os se a batida parecer travada.`)
  for(const driver of drivers)driver.bind(simulation)
  for(const {e,offset} of moving)e.sample8=t=>{
    const r=simulation.sample(e.id,t-inicio)
    r.x-=offset[0];r.y-=offset[1];r.z-=offset[2]
    return r
  }
}
// Complementos em espaço local dos ossos. A mesma hierarquia alimenta os dois motores.
export function style8(ch,{dock,hair,backpack,fingers,beard,glasses,body=1,color=0x3b2928}){
  const j=ch.joints,s=studio(ch.root,false)
  if(!(body>=.7&&body<=1.45))throw Error('Largura corporal V8 fora da faixa')
  j.chest.scale.x=body
  if(dock)uniform(s,j)
  if(hair){
    const g=group(j.head,0,.37,0)
    const count=hair==='moicano'?7:12
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count
      if(hair==='moicano')s.orb(g,color,0,.094,i*.054-.17,.054,.115,.065)
      else s.orb(g,color,Math.sin(a)*.151,.02+Math.cos(a)*.04,Math.cos(a)*.15,.092,.1,.092,1)
    }
    if(hair==='coque')s.orb(g,color,0,.12,-.15,.123,.134,.123,1)
  }
  if(beard)s.orb(j.head,color,0,.052,.122,.157,.077,.083,1)
  if(glasses){
    s.box(j.head,0x253248,0,.249,.217,.38,.02,.024)
    for(const a of [-1,1])s.box(j.head,0x283849,a*.089,.233,.218,.146,.079,.023)
  }
  if(backpack){
    const nas=group(j.chest),alcas=group(nas);nas.name='mochila-costas';alcas.name='alcas'
    s.box(nas,0xa34330,0,.08,-.194,.33,.4,.17)
    s.box(nas,0xeab352,0,.025,-.285,.27,.164,.036)
    for(const a of [-1,1])s.box(alcas,0x2b4858,a*.125,.132,0,.038,.298,.306)
  }
  if(fingers&&!ch.config?.v8)for(const hand of [j.handR,j.handL])for(let i=0;i<4;i++)s.orb(hand,0xd69765,(i-1.5)*.026,-.097,.023,.016,.055,.017,1)
}

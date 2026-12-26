import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {SCENERY,SCENERY_IDS,makeScenery,updateScenery} from '../assets/index.js'
import {definirVersaoCenario} from '../assets/scenery/kit.js'
import {treeIds,nursery} from '../engine/v8/art/botany.js'
import {catalog} from '../engine/v8/catalog.js'
import {group,studio} from '../engine/v8/mesh.js'
import {descartar} from '../engine/lotes.js'
const q=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.setClearColor(0xdbe3e0)
const camera=new T.PerspectiveCamera(32,1,.001,300)
const controls=new OrbitControls(camera,canvas)
controls.enablePan=false
const names={ipeDourado:'Ipê dourado',manacaDaSerra:'Manacá da serra',caixoteHorta:'Caixote da horta',bancoRipado:'Banco ripado',lampiaoPraca:'Lampião de praça',estanteEmporio:'Estante de empório',bancadaMadeira:'Bancada de madeira',alameda:'Alameda com fonte',azeite:'Azeite',cafeMoido:'Café moído',chaVerde:'Chá verde',farinhaMilho:'Farinha de milho',balizadorBollard:'Balizador',aguaComGas:'Água com gás',melFlorada:'Mel de florada',geleiaAmora:'Geleia de amora'}
const descriptions={arvore_redonda:"Tronco irregular, galhos ramificados e folhagem facetada.",arvore_frutifera:"Frutos em ramos curtos entre folhas dobradas. Altura de 4 m.",arvore_pinheiro:"Ramos radiais com pontas pendentes. Altura de 6 m.",palmeira:"Tronco anelado, folhas arqueadas e cachos de cocos."}
const title=id=>names[id]||SCENERY[id]?.label||id.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/_/g,' ').replace(/^./,m=>m.toUpperCase())
const objects=[...new Set([...Object.keys(names),...Object.keys(catalog),...SCENERY_IDS])]
const aircraft=new Set(['helicopter','turboprop','seaplane'])
const demos=new Set([...aircraft,'pizzaDelivery','coffeeRig'])
const variants={coastHouse:['Térrea','Sobrado','Porta aberta'],fishingVillage:['Capela','Escadaria','Cais'],turboprop:['Passageiros','Cargueiro'],helicopter:['Resgate','Guincho','Fluxo de ar'],coffeeRig:['Mola','Amortecedor','Pistão','Xícara']}
Object.assign(names,{coastHouse:'Casa de pescador',fishingVillage:'Vila costeira',helicopter:'Helicóptero de resgate',turboprop:'Avião bimotor',seaplane:'Hidroavião',lighthouse:'Farol costeiro',pizzaDelivery:'Pizza na caixa',ocean:'Arquipélago',coffeeRig:'Suspensão e café'})
Object.assign(descriptions,{coastHouse:'Casa de 6 × 5 m com sala mobiliada, venezianas e três fachadas.',fishingVillage:'Dois níveis ligados por uma escadaria, com casas, jardins e píer.',helicopter:'Rotor principal, rotor de cauda e guincho extensível.',turboprop:'Duas hélices e trem de pouso retrátil.',seaplane:'Asa alta e flutuadores para pouso na água.',pizzaDelivery:'A caixa abre e revela a pizza quente.',lighthouse:'Torre costeira com varanda de entrega.'})
const category=id=>aircraft.has(id)?'Aeronaves':SCENERY[id]?.category||'Modelos V8'
const norm=str=>str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const list=q('list'),filter=q('filter'),search=q('search')
const small=matchMedia('(max-width:760px)')
const trees=new Set([...treeIds,...Object.keys(nursery)])
filter.add(new Option('Todas as categorias',''))
filter.add(new Option('Árvores V8','arvores8'))
for(const c of [...new Set(objects.map(category))].sort())filter.add(new Option(c,c))
let current='',comparison=false,sets=[],radius=1,angle=0,last=performance.now()
let variant=0,windTime=.37
const windActive=()=>(trees.has(current)||demos.has(current))&&q('wind').getAttribute('aria-pressed')==='true'
function modelSettings(id){
 if(id==='coastHouse')return {variant:variant+3,open:variant===2,floors:variant===1?2:1}
 if(id==='fishingVillage')return {variant}
 if(id==='turboprop')return {cargo:variant===1,retract:.61}
 if(id==='helicopter')return variant===1?{hoist:{drop:3.2}}:variant===2?{flow:true}:{}
 if(id==='coffeeRig')return {modo:['spring','damped','oil','lid'][variant],marcas:{sobe:1}}
 return treeSettings(id)
}
function treeSettings(id){
 if(!trees.has(id))return {}
 const seed=variant?{seed:variant+14,...(SCENERY[id]?{variacao:variant%3}:{})}:{}
 return {...seed,vento:windActive()}
}
function create(id,version){
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xfff4ea,0x8397b3,1.89))
 const key=new T.DirectionalLight(0xffe7c1,2.42),rim=new T.DirectionalLight(0xcceaff,1.38)
 key.position.set(4,7,4);rim.position.set(-3,4,-5);scene.add(key,rim)
 let obj,update
 if(SCENERY[id]){
   definirVersaoCenario(version)
   try{obj=makeScenery(id,treeSettings(id))}finally{definirVersaoCenario(8)}
   update=t=>updateScenery(obj,t)
 }else{
   obj=group()
   const s=studio(obj)
   const rig=group(obj)
   const driver=catalog[id](s,rig,modelSettings(id))
   const sample=s.finish()
   update=t=>{
     const local=demos.has(id)?t%4:t
     sample(local,(t%4)/4)
     if(driver?.aircraft){
       const pos=driver.sample(local)
       rig.position.set(-pos.x,-pos.y,-pos.z)
     }
   }
 }
 update(windActive()?windTime:.37)
 const bbox=new T.Box3().setFromObject(obj)
 if(bbox.isEmpty())throw Error('Malha vazia em '+id)
 const pivot=group(scene)
 pivot.add(obj)
 const center=bbox.getCenter(new T.Vector3())
 obj.position.sub(center)
 const ext=bbox.getSize(new T.Vector3())
 return {scene,obj,pivot,update,ext,version}
}
function fit(){
 const w=q('stage').clientWidth/sets.length,h=q('stage').clientHeight
 renderer.setSize(q('stage').clientWidth,h,false)
 camera.aspect=w/h
 const slope=Math.tan(camera.fov*Math.PI/360)
 const direction=new T.Vector3(.62,.35,1).normalize()
 const up=direction.y,forward=Math.hypot(direction.x,direction.z)
 // Enquadra o cilindro que circunscreve o modelo durante a rotação.
 const dist=Math.max(...sets.map(({ext})=>{
   const r=Math.hypot(ext.x,ext.z)/2,b=ext.y/2
   const side=r*Math.hypot(forward,1.075/(slope*camera.aspect))+up*b
   const vertical=Math.max(...[-1,1].map(sign=>
     Math.abs(forward+sign*up*1.075/slope)*r+Math.abs(up-sign*forward*1.075/slope)*b))
   return Math.max(.01,side,vertical)
 }))
 camera.near=radius*.009;camera.far=dist+radius*24;camera.updateProjectionMatrix()
 camera.position.copy(direction).multiplyScalar(dist)
 controls.target.set(0,0,0);controls.minDistance=radius*.16;controls.maxDistance=dist*3
 controls.update()
}
function draw(){
 const w=q('stage').clientWidth,h=q('stage').clientHeight,n=sets.length
 renderer.setScissorTest(true)
 let status=[]
 for(const [i,data] of sets.entries()){
   const x=Math.floor(w*i/n),width=Math.floor(w*(i+1)/n)-x
   renderer.setViewport(x,0,width,h);renderer.setScissor(x,0,width,h)
   data.pivot.rotation.y=angle
   renderer.render(data.scene,camera)
   const f=renderer.info.render
   status.push('V'+data.version+' · '+f.triangles.toLocaleString('pt-BR')+' triângulos · '+f.calls+(f.calls===1?' desenho':' desenhos'))
 }
 renderer.setScissorTest(false)
 q('status').textContent=status.join('    /    ')
}
function show(id){
 if(!id)return
 if(current!==id){
   variant=0;windTime=.37
   if(demos.has(id)||demos.has(current))q('wind').setAttribute('aria-pressed','false')
 }
 current=id
 q('wind').hidden=!trees.has(id)&&!demos.has(id)
 q('wind').textContent=demos.has(id)?'Animar':'Vento'
 q('variation').hidden=!trees.has(id)&&!variants[id]
 q('variation').textContent=variants[id]?.[variant]??(variant?'Forma '+(variant+1):'Outra forma')
 q('compare').disabled=!SCENERY[id]
 const both=!!SCENERY[id]&&comparison
 q('compare').setAttribute('aria-pressed',String(both))
 q('title').textContent=title(id)
 q('caption').textContent=id+'  ·  '+(descriptions[id]||SCENERY[id]?.description||'Modelo nativo para storyboard V8')
 for(const data of sets)descartar(data.obj)
 sets=[];angle=0
 try{
   for(const v of both?[7,8]:[8])sets.push(create(id,v))
   radius=Math.max(.002,...sets.map(d=>Math.max(d.ext.y,Math.hypot(d.ext.x,d.ext.z)*.873)/1.81))
   q('badges').innerHTML=sets.map(d=>'<b>V'+d.version+'</b>').join('')
   fit();draw()
   history.replaceState(null,'','#'+encodeURIComponent(id))
 }catch(error){q('status').textContent=id+' · '+error.message;console.error(error)}
}
function refresh(){
 list.size=small.matches?1:16
 const query=norm(search.value.trim())
 const filtered=objects.filter(id=>(!filter.value||(filter.value==='arvores8'?trees.has(id):category(id)===filter.value))&&norm(title(id)+' '+id).includes(query))
 list.replaceChildren(...filtered.map(id=>new Option(title(id),id)))
 q('total').textContent=filtered.length+' de '+objects.length+' objetos'
 if(filtered.length){list.value=filtered.includes(current)?current:filtered[0];show(list.value)}
 else q('status').textContent='Nenhum objeto encontrado'
}
list.onchange=()=>show(list.value)
search.oninput=filter.onchange=refresh
q('compare').onclick=()=>{comparison=!comparison;show(current)}
q('variation').onclick=()=>{variant=(variant+1)%(variants[current]?.length||12);show(current)}
q('wind').onclick=()=>{q('wind').setAttribute('aria-pressed',String(!windActive()));show(current)}
q('reset').onclick=()=>{angle=0;fit();draw()}
q('spin').onclick=()=>q('spin').setAttribute('aria-pressed',String(q('spin').getAttribute('aria-pressed')!=='true'))
q('copy').onclick=async()=>{
 const data=SCENERY[current]?{id:current,asset:current,pos:[0,0,0]}:{id:current,model:current,at:[0,0,0]}
 if(demos.has(current))Object.assign(data,modelSettings(current))
 if(trees.has(current)){
   if(data.asset)data.params=treeSettings(current)
   else Object.assign(data,treeSettings(current))
 }
 try{await navigator.clipboard.writeText(JSON.stringify(data));q('status').textContent='Copiado para '+(data.asset?'objetos':'v8.set')}catch{q('status').textContent=JSON.stringify(data)}
}
function tick(now){
 const dt=Math.min(.1,(now-last)/1000)
 const spin=q('spin').getAttribute('aria-pressed')==='true'
 if(spin)angle+=.48*dt
 if(windActive()){
   windTime+=dt
   for(const sample of sets)sample.update(windTime)
 }
 if(sets.length&&(spin||windActive()))draw()
 last=now
 requestAnimationFrame(tick)
}
controls.addEventListener('change',()=>{if(sets.length)draw()})
new ResizeObserver(()=>{if(sets.length){fit();draw()}}).observe(q('stage'))
small.onchange=refresh
current=decodeURIComponent(location.hash.slice(1))||'arvore_frutifera'
refresh()
tick(last)

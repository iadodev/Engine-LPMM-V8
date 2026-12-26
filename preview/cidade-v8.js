import {takes} from './tomadas-v8.js'
import {lightSet} from '../engine/v8/art/lighting.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {studio,group} from '../engine/v8/mesh.js'
import {district} from '../engine/v8/city.js'
import {descartar} from '../engine/lotes.js'
const points={
 'Panorama':[[57,47,60],[0,2,0]],'Cristo Redentor':[[7,24,-24],[0,21,-41]],
 'Encosta':[[-23,13,-11],[-24,9,-29]],'Mansões':[[-10,10,15],[-16,6.25,0]],
 'Shopping':[[0,4,11],[0,3.8,4]],'Supermercado':[[16,3,11],[16,2.4,4]],
 'Farmácia':[[32,3,11],[32,2.4,4]],'Orla':[[24,9,59],[0,2,44]],
 'Interior do mercado':[[16,1.98,3.93],[16,1.49,-1.34]],
 'Interior da farmácia':[[31.79,2.18,3.98],[32,1.63,-2.5]],
 'Interior do shopping':[[.41,2.01,3.56],[0,1.12,-1.7]],
 'Ladeira':[[-3.4,3.386,8.095],[-25,4.49,8]],
 'Vitrine':[[2.86,1.65,5.84],[3.14,1.44,2.96]],
 'Portão':[[-19.16,5.42,8.11],[-19.3,5.04,4.83]],
 'Piscina':[[-16.97,7.35,4.96],[-13.93,3.44,2.83]],
 'Sala':[[-18.44,5.042,-.325],[-15.4,4.701,-2.401]],
 'Quarto':[[-16.12,8.18,-.584],[-13.506,7.815,-2.9]],
 'Cozinha':[[-16.746,5.154,-2.165],[-15.944,4.869,-4.551]],
 'Escritório':[[-16.487,8.251,-.715],[-18.432,7.782,-2.481]],
 'Caixa do mercado':[[15.43,2.033,.763],[15.716,1.464,-2.4]],
 'Bistrô':[[-32,6.764,19.62],[-28.817,6.192,15.4]],
 'Escola':[[16,2.211,19.615],[19.04,1.394,15.717]],
 'Hospital':[[32,2.062,19.647],[32.636,1.447,14.233]],
 'Hidroavião':[[.55,23,83.4],[-9.62,12.64,63.6]],
 'Encomenda':[[16.597,3.136,62.235],[16.39,1.854,56.58]],
 'Entrega':[[17.42,2.218,60.419],[17.891,1.556,56.598]],
 'Cais':[[17.811,4.343,62.414],[13.161,2.554,56.643]],
 'Farol':[[15.622,5.223,66.091],[9.23,3.754,57.676]],
 'Centro':[[7,28,7],[0,6,-17]],'Praça':[[9,7,23],[0,1.9,16]],
 'Mirante':[[-7,27,-55],[3,16,-17]],'Túnel':[[-46.4,7.5,5],[-47,7.8,-11]],
 'Viaduto':[[60,11,21],[45,2,8]],'Veleiros':[[23,4.2,78],[18,3.16,67]],
 'Ponte':[[65,8,22],[60,2,8]],'Estacionamento':[[13,7,42],[16,0,32]]
}
const out=document.querySelector('output'),menu=document.querySelector('select')
const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.24,420)
const controls=new OrbitControls(camera,canvas)
controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.76;controls.minDistance=1;controls.maxDistance=165
const g=group(scene),s=studio(g)
district(s,g,{cinematic:true,traffic:true,seed:314,extended:true,interiors:true})
const update=s.finish()
const sheet=await fetch('/benchmarks/cidade/cinema/storyboard.json')
if(!sheet.ok)throw Error('Storyboard da visita indisponível, HTTP '+sheet.status)
const cast=takes(scene,await sheet.json())
const sky=new T.HemisphereLight(0xd7edff,0xdec69f,1.8),sun=new T.DirectionalLight(0xffedcc,2.2)
scene.add(sky,sun)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-67,right:67,top:67,bottom:-67,near:.2,far:204})
sun.shadow.mapSize.set(1536,1536)
sun.shadow.bias=-.0007;sun.shadow.normalBias=.024
let dusk=false,paused=false,elapsed=0,last=performance.now(),next=0
function light(){
  scene.background=new T.Color(dusk?0xffcea1:0x98d6f4)
  scene.fog=new T.FogExp2(scene.background,.0058)
  sun.position.set(48,dusk?25:76,29)
  sun.color.setHex(dusk?0xffae6b:0xfff2dd)
  sky.intensity=dusk?1.07:1.83
}
function resize(){
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
const time=document.querySelector('#time'),clock=document.querySelector('#clock')
const yacht=g.getObjectByName('Veleiro 0'),offset=new T.Vector3(),delta=new T.Vector3()
function follow(){
  const local=cast.update(elapsed)
  if(menu.value==='Hidroavião')delta.set(local*15,local*-.68,0)
  else if(menu.value!=='Veleiros')return
  else delta.set(yacht.position.x-17,0,yacht.position.z-67)
  camera.position.sub(offset).add(delta)
  controls.target.sub(offset).add(delta)
  offset.copy(delta)
}
let accents=[]
const locations={'Sala':'sala','Cozinha':'sala','Quarto':'quarto','Vitrine':'vitrine','Interior do shopping':'loja','Interior do mercado':'mercado','Caixa do mercado':'mercado','Túnel':'tunel','Portão':'portao'}
function position(){
  for(const o of accents){o.removeFromParent();o.dispose()}
  accents=lightSet(scene,locations[menu.value])
  cast.set(menu.value)
  offset.setScalar(0)
  next=0
  const [eye,target]=points[menu.value]
  camera.position.fromArray(eye)
  controls.target.fromArray(target)
  follow()
  controls.update()
}
for(const name of Object.keys(points))menu.add(new Option(name,name))
menu.onchange=()=>{
  if(['Hidroavião','Encomenda','Entrega'].includes(menu.value)){
    elapsed=0
    paused=true
    document.querySelector('#pause').textContent='Retomar'
  }
  position()
 }
document.querySelector('#panel').onclick=e=>{
  const hidden=e.currentTarget.parentElement.classList.toggle('minimized')
  e.currentTarget.setAttribute('aria-expanded',String(!hidden))
  e.currentTarget.textContent=hidden?'Controles':'Ocultar'
}
document.querySelector('#pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'Retomar':'Pausar'}
document.querySelector('#light').onclick=e=>{dusk=!dusk;e.target.textContent=dusk?'Dia':'Entardecer';light()}
function seek(t){
  elapsed=t;next=0;last=performance.now()
  update(t,Math.min(1,t/5));follow()
}
time.oninput=()=>{
  paused=true;document.querySelector('#pause').textContent='Retomar';seek(+time.value)
}
document.querySelector('#replay').onclick=()=>seek(0)
function frame(t){
  if(!paused)elapsed+=Math.max(0,t-last)/1000
  last=t;update(elapsed,Math.min(1,elapsed/5));follow()
  controls.update()
  renderer.render(scene,camera)
  if(t>=next){
    next=t+160
    if(elapsed>+time.max)time.max=Math.ceil(elapsed+20)
    time.value=elapsed;clock.textContent=elapsed.toFixed(2).replace(".",",")+" s"
    out.textContent='Câmera em metros　'+camera.position.toArray().map(v=>v.toFixed(1)).join('　')
  }
}
const params=new URLSearchParams(location.search)
if(Object.hasOwn(points,params.get('vista')))menu.value=params.get('vista')
if(params.has('t')&&Number.isFinite(Number(params.get('t')))){
  seek(Math.max(0,Math.min(50,Number(params.get('t')))))
  paused=true
  document.querySelector('#pause').textContent='Retomar'
}
if(params.get('luz')==='tarde'){dusk=true;document.querySelector('#light').textContent='Dia'}
light();resize();position()
window.addEventListener('resize',resize)
renderer.setAnimationLoop(frame)
window.addEventListener('pagehide',e=>{
  if(e.persisted)return
  renderer.setAnimationLoop(null)
  cast.dispose();controls.dispose();descartar(g);renderer.dispose()
},{once:true})

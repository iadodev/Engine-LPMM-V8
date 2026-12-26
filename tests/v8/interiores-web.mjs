import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const dir='benchmarks/aceite/'
fs.mkdirSync(dir,{recursive:true})
const {server,port}=await startServer(0)
let browser
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'],protocolTimeout:220000})
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html')
 const data=await page.evaluate(async()=>{
   const T=await import('three'),{studio}=await import('/engine/v8/mesh.js')
   const {coastHouse}=await import('/engine/v8/art/village.js')
   const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   r.setSize(720,480)
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.09
   r.shadowMap.enabled=true
   r.shadowMap.type=T.PCFSoftShadowMap
   const sheet=document.createElement('canvas')
   sheet.width=1440;sheet.height=960
   const ctx=sheet.getContext('2d',{willReadFrequently:true})
   const camera=new T.PerspectiveCamera(67,1.5,.025,100)
   const scene=new T.Scene(),key=new T.DirectionalLight(0xffefd5,2.1)
   key.position.set(7,11,8);key.castShadow=true
   Object.assign(key.shadow.camera,{left:-7,right:7,bottom:-7,top:7})
   key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.018
   scene.add(key,new T.HemisphereLight(0xfff8ed,0xd8baba,1.58))
   scene.background=new T.Color(0x94ccdd)
   const g=new T.Group();scene.add(g)
   const s=studio(g)
   coastHouse(s,g,{floors:2,open:true,balconyOpen:false,variant:3})
   s.box(g,0x568675,0,-.416,0,50,.1,50)
   s.box(g,0xe6c28e,0,-.181,8.55,1.68,.352,12.2)
   s.finish()(0,0)
   function lamp(x,y,z,power,color=0xffead3){
     const l=new T.PointLight(color,power,6,2)
     l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(512,512)
     l.shadow.normalBias=.011;l.shadow.bias=-.0004
     scene.add(l)
   }
   lamp(-.55,1.923,.75,3.548);lamp(1.12,5.24,.21,6);lamp(-.478,4.22,-.125,.8,0xffae51)
   const shots=[
     [[6.55,5.36,10.11],[0,3.6,0],44],
     [[.482,1.511,1.29],[-.196,1.164,-.845],95],
     [[-2.396,1.62,-1.688],[.667,3.12,-1.658],69],
     [[1.572,4.77,1.976],[-.542,4.04,.012],83]
   ]
   const counts=[]
   for(const [i,[pos,target,fov]] of shots.entries()){
     camera.fov=fov;camera.updateProjectionMatrix();camera.position.set(...pos);camera.lookAt(...target)
     r.render(scene,camera)
     const x=i%2*720,y=Math.floor(i/2)*480
     ctx.drawImage(r.domElement,x,y)
     const pixels=ctx.getImageData(x,y,720,480).data
     const colors=new Set()
     for(let j=0;j<pixels.length;j+=16)colors.add((pixels[j]<<16)+(pixels[j+1]<<8)+pixels[j+2])
     counts.push(colors.size)
   }
   r.dispose()
   return {counts,image:sheet.toDataURL('image/png').split(',')[1]}
 })
 fs.writeFileSync(dir+'interiores.png',Buffer.from(data.image,'base64'))
 console.log(data.counts)
 assert.ok(data.counts.every(c=>c>150))
}finally{await browser?.close();server.close()}

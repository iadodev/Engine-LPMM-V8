// Compara o mesmo cenário estático e uma translação de 1 mm por quadro.
// Conta pixels que invertem o sentido da variação de brilho duas vezes seguidas.
import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {server,port}=await startServer(0)
const coast=process.argv.includes('--vila')
let browser
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const page=await browser.newPage()
 page.setDefaultTimeout(160000)
 await page.goto('http://127.0.0.1:'+port+'/engine/v8/README.md')
 await page.setContent('<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><canvas></canvas>')
 const result=await page.evaluate(async coast=>{
   const T=await import('three'),{studio,group}=await import('/engine/v8/mesh.js'),{district}=await import('/engine/v8/city.js')
   const w=512,h=512,frames=16,canvas=document.querySelector('canvas')
   const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(w,h)
   const gl=renderer.getContext(),data=new Uint8Array(w*h*4)
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.24,900)
   scene.background=new T.Color(0x9dcbe5)
   const sun=new T.DirectionalLight(0xffecda,1.95)
   sun.position.set(41,43,37)
   scene.add(new T.HemisphereLight(0xd7edff,0xdec69f,1.8),sun)
   const g=group(scene),s=studio(g)
   if(coast){
     const {fishingVillage}=await import('/engine/v8/art/village.js')
     fishingVillage(s,g,{variant:2})
   }else district(s,g,{cinematic:true,extended:true,traffic:true,seed:314})
   const update=s.finish();update(1,.4)
   function sample(eye,look,near){
     cam.near=near;cam.updateProjectionMatrix()
     cam.position.fromArray(eye);cam.lookAt(...look)
     let before,previous,incidents=0,max=0,repeat=0
     for(let f=0;f<=frames;f++){
       cam.position.x=eye[0]+Math.min(f,frames-1)*.001
       renderer.render(scene,cam)
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
       let flips=0
       const lum=new Uint8Array(w*h)
       for(let i=0;i<lum.length;i++){
         lum[i]=(data[i*4]+2*data[i*4+1]+data[i*4+2])/4
         if(f===frames){if(previous[i]!==lum[i])repeat++;continue}
         if(f<2)continue
         const a=lum[i]-previous[i],b=previous[i]-before[i]
         if(a*b<0&&Math.abs(a)>=12&&Math.abs(b)>=12)flips++
       }
       max=Math.max(max,flips);incidents+=flips;before=previous;previous=lum
     }
     return {near,incidents,max,repeat}
   }
   const {planeNear}=await import('/engine/v8/depth.js')
   const near=planeNear({v8:coast?{set:[{model:'ocean'}]}:{city:{cinematic:true}}},8)
   const cases=coast?[[[8,23,89],[0,4,0]],[[-29,17,71],[0,5,0]],[[46,26,95],[0,3,0]]]:[[[37,41,70],[-7,1,2]],[[-34,28,50],[0,2,-10]],[[57,21,58],[-15,1,8]]]
   const results=cases.map(([eye,look])=>({eye,look,antes:sample(eye,look,.015),agora:sample(eye,look,near)}))
   return {w,h,frames,bits:gl.getParameter(gl.DEPTH_BITS),results}
 },coast)
 fs.mkdirSync('benchmarks/vila',{recursive:true})
 fs.writeFileSync(coast?'benchmarks/vila/profundidade.json':'benchmarks/cidade/cinema/profundidade.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify(result,null,2))
 const sum=k=>result.results.reduce((a,b)=>a+b[k].incidents,0)
 assert.ok(result.results.every(r=>r.agora.repeat===0),'Quadros idênticos mudaram')
 assert.ok(sum('agora')<=sum('antes'),'Aumentaram as alternâncias de luminância')
}finally{await browser?.close();server.close()}

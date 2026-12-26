import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const dest='benchmarks/vila/'
const ids=JSON.parse(fs.readFileSync(dest+'anteriores.json')).unchanged
assert.equal(ids.length,24)
const {server,port}=await startServer(0)
let browser
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'],protocolTimeout:250000})
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html')
 const data=await page.evaluate(async ids=>{
   const T=await import('three'),{definirVersaoCenario}=await import('/assets/scenery/kit.js')
   const {makeScenery,updateScenery}=await import('/assets/index.js')
   const {descartar}=await import('/engine/lotes.js')
   const size=186,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   r.setSize(size,size)
   const sheet=document.createElement('canvas')
   sheet.width=size*6;sheet.height=(size+22)*8
   const ctx=sheet.getContext('2d',{willReadFrequently:true})
   ctx.fillStyle='#132535';ctx.fillRect(0,0,sheet.width,sheet.height)
   const camera=new T.PerspectiveCamera(34,1,.01,500)
   const scene=new T.Scene(),key=new T.DirectionalLight(0xffedcd,2.49)
   key.position.set(4,7,4);scene.add(key,new T.HemisphereLight(0xe7f5ff,0x8d98bc,1.94))
   scene.background=new T.Color(0x39516b)
   function draw(id,v,slot){
     definirVersaoCenario(v)
     const o=makeScenery(id)
     scene.add(o)
     const states=[]
     for(const t of [0,.37,1.37,.37]){
       updateScenery(o,t)
       o.updateMatrixWorld(true)
       const poses=[]
       o.traverse(m=>{if(m.isMesh&&m.name!=='Graduação'&&m.name!=='Borda polida'){
         poses.push([m.visible,m.material.opacity,...m.matrixWorld.elements])
       }})
       states.push(poses)
     }
     const b=new T.Box3().setFromObject(o),p=b.getCenter(new T.Vector3()),e=b.getSize(new T.Vector3())
     const d=Math.max(e.x,e.y,e.z)*2.136
     camera.position.set(.39,id==='poca'||id==='laco_indutivo'?1.4:.284,1).normalize().multiplyScalar(d).add(p)
     camera.near=d*.03;camera.far=d*6;camera.updateProjectionMatrix();camera.lookAt(p)
     r.resetState()
     r.render(scene,camera)
     const x=(slot%6)*size,y=Math.floor(slot/6)*(size+22)
     ctx.drawImage(r.domElement,x,y)
     ctx.fillStyle='#fbecc8';ctx.font='14px sans-serif';ctx.fillText('V'+v+'   '+id,x+6,y+size+16)
     const gl=r.getContext(),pix=new Uint8Array(size*size*4),stats=o.userData.art8
     if(gl.isContextLost())throw Error('Contexto WebGL perdido em '+id)
     gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pix)
     const count=r.info.render.triangles
     scene.remove(o);descartar(o)
     return {pix,poses:JSON.stringify(states),stats,count}
   }
   const rows=ids.map((id,i)=>{
     const first=draw(id,7,i*2),a=draw(id,7,i*2),b=draw(id,8,i*2+1),again=draw(id,7,i*2),twice=draw(id,8,i*2+1)
     let changed=0,legacy=0,replay=0,cold=0
     for(let k=0;k<a.pix.length;k+=4){
       if(a.pix[k]!==first.pix[k]||a.pix[k+1]!==first.pix[k+1]||a.pix[k+2]!==first.pix[k+2])cold++
       if(a.pix[k]!==b.pix[k]||a.pix[k+1]!==b.pix[k+1]||a.pix[k+2]!==b.pix[k+2])changed++
       if(b.pix[k]!==twice.pix[k]||b.pix[k+1]!==twice.pix[k+1]||b.pix[k+2]!==twice.pix[k+2])replay++
       if(a.pix[k]!==again.pix[k]||a.pix[k+1]!==again.pix[k+1]||a.pix[k+2]!==again.pix[k+2])legacy++
     }
     return {id,changed,cold,legacy,replay,poses:a.poses===b.poses,triangles:b.count,finishes:b.stats?.finishes}
   })
   definirVersaoCenario(8);r.dispose()
   return {rows,image:sheet.toDataURL('image/png').split(',')[1]}
 },process.argv.includes("--luz")?["triangulo_luz"]:ids)
 if(process.argv.includes('--luz')){console.log(data.rows);process.exitCode=data.rows.some(x=>x.legacy)?1:0}
 else {
 fs.writeFileSync(dest+'materiais.png',Buffer.from(data.image,'base64'))
 fs.writeFileSync(dest+'materiais.json',JSON.stringify(data.rows,null,2))
 const invalid=data.rows.filter(o=>o.cold||o.legacy||o.replay||!o.poses||o.triangles===0||!o.changed||!o.finishes)
 console.log('Materiais conferidos',data.rows.length,'pendentes',invalid)
 assert.deepEqual(invalid,[])
 }
}finally{await browser?.close();server.close()}

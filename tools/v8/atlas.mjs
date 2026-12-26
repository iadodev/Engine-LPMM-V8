import {startServer} from '../serve.mjs'
import {acharNavegador} from '../navegador.mjs'
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
// --ids=a,b revisa só esses modelos. --celula=320 amplia cada quadro. --saida=pasta/ evita sobrescrever o atlas completo.
const opcao=nome=>process.argv.find(a=>a.startsWith('--'+nome+'='))?.slice(nome.length+3)
const folder=opcao('saida')??(opcao('ids')?'benchmarks/conclusao/revisao/':'benchmarks/aceite/atlas/')
fs.mkdirSync(folder,{recursive:true})
const {records}=JSON.parse(fs.readFileSync('benchmarks/biblioteca/objetos-v8.json'))
const ids=opcao('ids')?.split(',')??Object.keys(records).sort((a,b)=>String(records[a].category).localeCompare(String(records[b].category),'pt')||a.localeCompare(b,'pt'))
const {server,port}=await startServer(0)
let browser
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'],protocolTimeout:300000})
 const page=await browser.newPage()
 const inicio=performance.now(),marca=n=>process.argv.includes('--tempos')&&console.log(n,((performance.now()-inicio)/1000).toFixed(1)+'s')
 if(process.env.LPMM_L2)await page.evaluateOnNewDocument(b=>{globalThis.process={env:{LPMM_L2:b}}},process.env.LPMM_L2) // bancada chega ao navegador
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html',{waitUntil:'domcontentloaded'})
 marca('página')
 const linhas=opcao('ids')?Math.min(8,Math.ceil(ids.length/8)):8
 await page.evaluate(async({linhas,size})=>{
   const T=await import('three'),{definirVersaoCenario}=await import('/assets/scenery/kit.js')
   const {makeScenery,updateScenery}=await import('/assets/index.js')
   const {descartar}=await import('/engine/lotes.js')
   definirVersaoCenario(8)
   const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   r.setSize(size,size)
   const sheet=document.createElement('canvas')
   sheet.width=size*8;sheet.height=(size+22)*linhas
   const ctx=sheet.getContext('2d',{willReadFrequently:true})
   const camera=new T.PerspectiveCamera(28,1,.01,500)
   const scene=new T.Scene(),key=new T.DirectionalLight(0xffedcd,2.49)
   key.position.set(4,7,4);scene.add(key,new T.HemisphereLight(0xe7f5ff,0x8d98bc,1.94))
   scene.background=new T.Color(0x39516b)
   const gl=r.getContext(),pix=new Uint8Array(size*size*4)
   globalThis.atlas=ids=>{
     ctx.fillStyle='#132535';ctx.fillRect(0,0,sheet.width,sheet.height)
     const rows=ids.map((id,i)=>{
       const o=makeScenery(id)
       scene.add(o);updateScenery(o,.37);o.updateMatrixWorld(true)
       const b=new T.Box3().setFromObject(o),p=b.getCenter(new T.Vector3()),e=b.getSize(new T.Vector3())
       const above=/^(arraia|libelula|mosquito|vagalume|placa_petri|frigideira|chave_inglesa_obj)$/.test(id)
       camera.position.set(id==='mosquito'?1.7:above?.8:/^peixe/.test(id)?2.6:e.x<.12*e.z?1.3:.46,id==='mosquito'?1.18:above?1.6:e.y<.2*Math.max(e.x,e.z)?1.3:.38,id==='vagalume'?-1:1).normalize().multiplyScalar(e.length()*3).add(p)
       camera.lookAt(p);camera.updateMatrixWorld()
       let d=0
       for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
         const v=new T.Vector3(x,y,z).sub(p).applyQuaternion(camera.quaternion.clone().invert())
         d=Math.max(d,v.z+Math.max(Math.abs(v.x),Math.abs(v.y))*4.39)
       }
       camera.position.sub(p).setLength(d).add(p);camera.near=d*.015;camera.far=d*6;camera.updateProjectionMatrix()
       r.render(scene,camera)
       if(gl.isContextLost())throw Error('Contexto perdido em '+id)
       const x=i%8*size,y=Math.floor(i/8)*(size+22)
       ctx.drawImage(r.domElement,x,y)
       ctx.fillStyle='#fbecc8';ctx.font='12px sans-serif';ctx.fillText(id,x+5,y+size+15,size-10)
       gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pix)
       let pixels=0,border=0
       for(let k=0;k<size*size;k++){
         if(Math.abs(pix[4*k]-57)+Math.abs(pix[4*k+1]-81)+Math.abs(pix[4*k+2]-107)<9)continue
         pixels++
         if(k<size||k>=size*(size-1)||k%size===0||k%size===size-1)border++
       }
       const triangles=r.info.render.triangles
       scene.remove(o);descartar(o)
       return {id,pixels,border,triangles}
     })
     return {rows,img:sheet.toDataURL('image/png').split(',')[1]}
   }
 },{linhas,size:+(opcao('celula')??160)})
 marca('módulos')
 const all=[]
 for(let i=0;i<ids.length;i+=64){
   const k=1+i/64,name='folha-'+String(k).padStart(2,'0')
   const file=folder+name
   if(process.argv.includes('--folha='+k)||!process.argv.includes('--retomar')||!fs.existsSync(file+'.json')){
     const {rows,img}=await page.evaluate(ids=>globalThis.atlas(ids),ids.slice(i,i+64))
     fs.writeFileSync(file+'.png',Buffer.from(img,'base64'))
     fs.writeFileSync(file+'.json',JSON.stringify(rows))
   }
   marca(name)
   const rows=JSON.parse(fs.readFileSync(file+'.json'))
   if(rows.map(x=>x.id).join()!==ids.slice(i,i+64).join())throw Error('Ordem divergente '+name)
   all.push(...rows.map(x=>({...x,folha:name})))
   console.log(name,all.length)
 }
 const flags=all.filter(o=>o.border||o.pixels<100||!o.triangles)
 fs.writeFileSync(folder+'resultados.json',JSON.stringify({total:all.length,flags,all},null,2))
 fs.writeFileSync(folder+'index.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Atlas V8</title><style>body{margin:auto;background:#132535;color:#fff;font:18px system-ui;max-width:1280px}img{width:100%}input{padding:10px;width:80%}header{position:sticky;top:0;background:#132535;padding:1em}</style><header><b>Atlas V8 · '+all.length+'</b> <input placeholder="Procurar por nome" oninput="for(const el of document.querySelectorAll(\'section\'))el.hidden=!el.dataset.ids.includes(this.value.toLowerCase())"></header>'+[...new Set(all.map(x=>x.folha))].map(name=>'<section data-ids="'+all.filter(x=>x.folha===name).map(x=>x.id).join(' ').toLowerCase()+'"><h3>'+name+'</h3><img loading="lazy" src="'+name+'.png" alt="'+name+'"></section>').join('')+'</html>')
 console.log(flags.slice(0,15),flags.length)
 if(flags.some(x=>!x.pixels||!x.triangles))process.exitCode=1
} finally{await browser?.close();server.close()}

import fs from 'node:fs'
import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const {server,port}=await startServer(0)
let browser
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 const url='http://127.0.0.1:'+port
 const studio=await fetch(url+'/')
 const html=await studio.text()
 for(const path of ['/projects/entrega-no-farol/render/video.mp4','/benchmarks/narrativa/filme/cafe-no-teto.mp4']){
   assert.ok(html.includes('href="'+path+'"'))
   const video=await fetch(url+path,{headers:{Range:'bytes=0-63'}})
   assert.ok([200,206].includes(video.status))
   assert.equal(video.headers.get('content-type')?.split(';')[0],'video/mp4')
   assert.equal(Buffer.from(await video.arrayBuffer()).toString('ascii',4,8),'ftyp')
 }
 console.log('Estúdio • links dos dois curtas OK')
 const page=await browser.newPage(),errors=[]
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.setViewport({width:1050,height:750})
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html#helicopter')
 await page.waitForFunction(()=>document.querySelector('#title').textContent.includes('Helicóptero'))
 await page.select('#filter','Aeronaves')
 assert.equal(await page.$$eval('#list option',opts=>opts.length),3)
 for(const id of ['turboprop','helicopter','seaplane']){
   await page.select('#list',id)
   await page.waitForFunction(id=>location.hash==='#'+id,{},id)
   if(id!=='seaplane')await page.click('#variation')
   await page.click('#wind')
   assert.equal(await page.$eval('#wind',n=>n.getAttribute('aria-pressed')),'true')
   await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('triângulos'))
   await page.screenshot({path:'benchmarks/voo/'+id+'.png'})
   await page.click('#wind')
 }
 fs.mkdirSync('benchmarks/vila',{recursive:true})
 await page.select('#filter','')
 for(const id of ['coastHouse','fishingVillage']){
   await page.select('#list',id)
   await page.waitForFunction(id=>location.hash==='#'+id,{},id)
   const variants=new Set()
   for(let k=0;k<3;k++){
     variants.add(await page.$eval('#variation',n=>n.textContent))
     await page.screenshot({path:'benchmarks/vila/'+id+'-'+k+'.png'})
     await page.click('#variation')
   }
   assert.equal(variants.size,3,id)
 }
 console.log('Biblioteca • 6 variantes de casa e vila OK')
 assert.deepEqual(errors,[])
 console.log('Biblioteca • 3 aeronaves, filtro, variantes e animação OK')
}finally{
 await browser?.close()
 server.close()
}

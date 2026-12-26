import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const {server,port}=await startServer(0)
let browser
try{
  browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  const page=await browser.newPage()
  page.setDefaultTimeout(120000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewport({width:1200,height:824})
  await page.goto('http://127.0.0.1:'+port+'/benchmarks/index.html')
  assert.match(await page.$eval('#render',e=>e.src),/01\/v8\/render.png/)
  assert.equal(await page.$$eval('#rounds button',buttons=>buttons.length),8)
  await page.click('#next');await page.click('#rounds button')
  await page.waitForFunction(()=>document.querySelector('#render').naturalWidth>0)
  assert.match(await page.$eval('#render',e=>e.src),/02\/v1\/render.png/)
  assert.match(await page.$eval('#film',e=>e.src),/movimento-8-1080\/02.mp4/)
  assert.match(await page.$eval('#source',e=>e.src),/02\/trajetoria.jpg/)
  await page.click('#rounds button:last-child')
  await page.waitForFunction(()=>document.querySelector('#render').naturalWidth>0)
  await page.screenshot({path:'benchmarks/cidade/cinema/web-galeria.png',fullPage:true})
  await page.setViewport({width:816,height:530})
  await page.goto('http://127.0.0.1:'+port+'/preview/cidade-v8.html')
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('metros'))
  await page.click('#pause')
  await page.screenshot({path:'benchmarks/cidade/cinema/web-explorar.png'})
  await page.$eval('#time',el=>{el.value='2.65';el.dispatchEvent(new Event('input'))})
  await page.waitForFunction(()=>document.querySelector('#clock').textContent==='2,65 s')
  await page.click('#replay')
  await page.waitForFunction(()=>document.querySelector('#clock').textContent==='0,00 s')
  await page.select('select','Interior do mercado')
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('16.0'))
  await page.screenshot({path:'benchmarks/cidade/cinema/web-mercado.png'})
  await page.select('select','Cristo Redentor')
  await page.click('#light')
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('-24.0'))
  await page.click('#panel')
  assert.equal(await page.$eval('#pause',e=>e.getClientRects().length),0)
  await page.screenshot({path:'benchmarks/cidade/cinema/web-entardecer.png'})
  await page.click('#panel')
  assert.equal(await page.$eval('#pause',e=>e.getClientRects().length),1)
  await page.click('#light')
  for(const [name,x,file] of [['Mirante','-7.0','mirante'],['Túnel','-46.4','tunel'],['Viaduto','60.0','viaduto'],['Veleiros','23.0','barcos'],['Piscina','-17.0','piscina'],['Vitrine','2.9','vitrine'],['Ladeira','-3.4','ladeira'],['Cais','17.8','cais'],['Sala','-18.4','sala'],['Quarto','-16.1','quarto']]){
    await page.select('select',name)
    await page.click('#panel')
    await page.waitForFunction(v=>document.querySelector('output').textContent.includes('metros　'+v),{},x)
    await page.screenshot({path:'benchmarks/cidade/cinema/web-'+file+'.png'})
    await page.click('#panel')
  }
  assert.deepEqual(errors,[])
  console.log('Galeria, prévia WebGL, pausa, troca de câmera e luz sem erros JS.')
}finally{
  await browser?.close()
  server.close()
}

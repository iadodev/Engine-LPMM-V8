import assert from 'node:assert/strict'
import {statSync,openSync,readSync,closeSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import puppeteer from 'puppeteer-core'
import {startServer} from '../../tools/serve.mjs'
import {acharNavegador} from '../../tools/navegador.mjs'

const folder='benchmarks/cidade/cinema/'
const {server,port}=await startServer(0)
const base='http://127.0.0.1:'+port+'/'
async function checkRange(file,spec,start,end){
  const res=await fetch(base+file,{headers:{Range:'bytes='+spec}})
  const size=statSync(file).size
  assert.equal(res.status,206)
  assert.equal(res.headers.get('content-range'),'bytes '+start+'-'+end+'/'+size)
  const buf=Buffer.alloc(end-start+1)
  const fd=openSync(file,'r')
  try{assert.equal(readSync(fd,buf,0,buf.length,start),buf.length)}finally{closeSync(fd)}
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),buf)
}

let browser
try{
  const project=(await (await fetch(base+'api/projetos')).json()).find(x=>x.nome==='baia-cinema')
  assert.equal(project?.video,'/projects/baia-cinema/render/video.mp4')
  assert.ok(project.folha)
  const file=folder+'video.mp4',size=statSync(file).size
  const head=await fetch(base+file,{method:'HEAD'})
  assert.equal(head.status,200)
  assert.equal(head.headers.get('accept-ranges'),'bytes')
  assert.equal(Number(head.headers.get('content-length')),size)
  await checkRange(file,'5-42',5,42)
  await checkRange(file,'-20',size-20,size-1)
  await checkRange(project.video.slice(1),size-30+'-',size-30,size-1)
  const invalid=await fetch(base+file,{headers:{Range:'bytes='+size+'-'}})
  assert.equal(invalid.status,416)
  assert.equal(invalid.headers.get('content-range'),'bytes */'+size)
  console.log('MP4 e projeto no estúdio OK',size,'bytes, HEAD, 3 trechos e faixa inválida')

  browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']})
  const page=await browser.newPage(),errors=[]
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewport({width:1280,height:880})
  await page.goto(base+folder+'index.html')
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1)
  assert.equal(await page.$eval('video',el=>el.duration),50)
  assert.equal(await page.$$eval('#reel button',b=>b.length),20)
  await page.waitForFunction(()=>document.querySelector('video').readyState>=2)
  await page.screenshot({path:folder+'sala-desktop.jpg',quality:90})
  await page.click('#slow')
  assert.equal(await page.$eval('video',v=>v.playbackRate),.25)
  await page.click('#slow')
  await page.$eval('video',v=>{v.currentTime=43.75})
  await page.waitForFunction(()=>!document.querySelector('video').seeking)
  for(const [key,f] of [['advance',1051],['back',1050]]){
    await page.click('#'+key)
    await page.waitForFunction(()=>!document.querySelector('video').seeking)
    assert.equal(await page.$eval('video',v=>Math.floor(v.currentTime*24)),f)
  }
  console.log('Velocidade 0,25× e navegação nos quadros 1050 e 1051 OK')
  await page.click('#compare')
  const aligned=()=>page.waitForFunction(()=>{
    const a=document.querySelector('#movie'),b=document.querySelector('#previous')
    return b.muted&&b.readyState>=2&&!b.seeking&&!a.seeking&&b.getClientRects().length&&Math.abs(a.currentTime-b.currentTime)<.001
  })
  await aligned()
  await page.click('#advance')
  await aligned()
  await page.screenshot({path:folder+'comparacao.jpg',quality:91})
  await page.click('#compare')
  assert.ok(await page.$eval('#previous',e=>e.paused&&e.getClientRects().length===0))
  console.log('Comparação das duas edições no contato e no quadro seguinte OK')
  const views=[]
  for(const i of [19,0,16,17,18,15,6,9,4,2,11,12,13,14,5,10,3,8,1,7]){
    await page.click('#reel button:nth-child('+(i+1)+')')
    await page.waitForFunction(idx=>{
      const movie=document.querySelector('video')
      return !movie.paused&&!movie.seeking&&movie.readyState>=2&&movie.currentTime>=idx*2.5&&movie.currentTime<(idx+1)*2.5
    },{},i)
    await page.$eval('video',movie=>movie.pause())
    assert.equal(await page.$eval('#reel button[aria-current]',b=>[...b.parentElement.children].indexOf(b)),i)
    const target=new URL(await page.$eval('#orbit',a=>a.href))
    views.push(target.searchParams.get('vista'))
    assert.equal(target.searchParams.get('t'),i===6?'0':i===17?'1.32':i===18?'1.63':'1.25')
    assert.equal(target.searchParams.get('luz'),i>=15?'tarde':'dia')
  }
  assert.equal(new Set(views).size,20)
  assert.match(await page.$eval('#label',e=>e.innerText),/Piscina/)
  await page.goto(await page.$eval('#orbit',a=>a.href))
  await page.waitForFunction(()=>document.querySelector('output').textContent.includes('metros'))
  assert.equal(await page.$eval('select',e=>e.value),'Piscina')
  assert.equal(await page.$eval('#clock',e=>e.textContent),'1,25 s')
  const options=await page.$$eval('select option',opts=>opts.map(o=>o.value))
  for(const view of views)assert.ok(options.includes(view),view)
  console.log(views.length,'capítulos reproduzidos e destinos válidos, piscina 3D OK')
  await page.setViewport({width:810,height:620})
  for(const [view,t,name] of [['Hidroavião',1.25,'aviao'],['Encomenda',1.32,'remessa'],['Entrega',1.63,'entrega']]){
    await page.select('select',view)
    await page.$eval('#time',(e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
    await page.waitForFunction(s=>document.querySelector('#clock').textContent===s,{},t.toFixed(2).replace('.',',')+' s')
    await page.click('#panel')
    await page.screenshot({path:folder+'web-'+name+'.png'})
    await page.click('#panel')
  }
  await page.setViewport({width:390,height:844,isMobile:true})
  await page.goto(pathToFileURL(resolve(folder,'index.html')).href)
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1)
  assert.ok(await page.$eval('#orbit',a=>a.getClientRects().length===0))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.screenshot({path:folder+'sala-celular.jpg',quality:90,fullPage:true})
  await page.click('#reel button:last-child')
  await page.waitForFunction(()=>document.querySelector('video').currentTime>47.5)
  assert.deepEqual(errors,[])
  console.log('HTML local 390 × 844 OK, último capítulo em reprodução, zero erros JS')
}finally{
  await browser?.close()
  server.close()
}

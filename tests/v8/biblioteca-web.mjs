import {acharNavegador} from '../../tools/navegador.mjs'
import {startServer} from '../../tools/serve.mjs'
import {SCENERY_IDS} from '../../assets/index.js'
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {server,port}=await startServer(0),dir='benchmarks/biblioteca/'
const browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')){errors.push(m.text());console.error(m.text().slice(0,200))}})
 await page.setViewport({width:1220,height:855})
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html')
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('triângulos'))
 const ids=await page.$$eval('#list option',opts=>opts.map(o=>o.value))
 assert.equal(SCENERY_IDS.filter(id=>!ids.includes(id)).length,0)
 await page.click('#compare')
 await page.waitForFunction(()=>document.querySelectorAll('#badges b').length===2)
 await page.screenshot({path:dir+'arvore.jpg',quality:92})
 await page.select('#filter','arvores8')
 assert.equal(await page.$$eval('#list option',rows=>rows.length),36)
 await page.click('#variation')
 assert.equal(await page.$eval('#variation',b=>b.innerText),'Forma 2')
 await page.click('#wind')
 assert.equal(await page.$eval('#wind',b=>b.getAttribute('aria-pressed')),'true')
 await page.click('#wind')
 await page.select('#filter','')
 await page.select('#list','caixa_leite')
 assert.match(await page.$eval('#caption',e=>e.innerText),/caixa_leite/)
 await page.screenshot({path:dir+'leite.jpg',quality:93})
 await page.click('#compare')
 await page.type('#search','ipe dourado')
 assert.equal(await page.$eval('#list',e=>e.value),'ipeDourado')
 await page.setViewport({width:390,height:844})
 await page.waitForFunction(()=>document.querySelector('#list').size===1)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.screenshot({path:dir+'celular.jpg',quality:93})
 console.log('Busca, troca, comparação, janela móvel e '+ids.length+' IDs disponíveis')
 const trees=process.argv.includes('--arvores')
 if(trees||process.argv.includes('--todos')){
   const batchIDs=trees?["arvore_frutifera","arvore_redonda","arvore_pinheiro","palmeira","carvalho","mangueira","ipe_amarelo","ipe_rosa","ipe_roxo","flamboyant","quaresmeira","manacaDaSerra","acacia","cerejeira","bordo","betula","araucaria","eucalipto","salgueiro","cipreste","pinheiro","abeto","pinheiro_neve","palmeira_leque","coqueiro","palmeira_imperial","macieira","limoeiro","abacateiro","laranjeira"]:ids
   const size=trees?360:192,cols=trees?3:6,rows=trees?3:5,step=cols*rows
   const folder=trees?'bosque':'atlas'
   fs.mkdirSync(dir+folder,{recursive:true})
   await page.setViewport({width:940,height:680})
   await page.evaluate(size=>{
     const input=document.querySelector('#search')
     input.value='';input.dispatchEvent(new Event('input'))
     Object.assign(document.querySelector('#stage').style,{width:size+'px',height:size+'px'})
   },size)
   const details=[]
   for(let i=0;i<batchIDs.length;i+=step){
     const data=await page.evaluate(({batch,size,cols,rows})=>{
       const out=document.createElement('canvas')
       out.width=size*cols;out.height=(size+26)*Math.ceil(batch.length/cols)
       const ctx=out.getContext('2d',{willReadFrequently:true})
       const list=document.querySelector('#list'),stage=document.querySelector('canvas')
       const results=[]
       for(const [j,id] of batch.entries()){
         const x=j%cols*size,y=Math.floor(j/cols)*(size+26)
         list.value=id;list.dispatchEvent(new Event('change'))
         const status=document.querySelector('#status').textContent
         ctx.drawImage(stage,x,y,size,size)
         const pixels=ctx.getImageData(x,y,size,size).data
         let area=0
         for(let p=0;p<pixels.length;p+=4)if(pixels[p]!==pixels[0]||pixels[p+1]!==pixels[1]||pixels[p+2]!==pixels[2])area++
         ctx.fillStyle='#10262c';ctx.fillRect(x,y+size,size,26)
         ctx.font='13px Segoe UI';ctx.fillStyle='white';ctx.fillText(id,x+7,y+size+17,size-14)
         results.push({id,status,area})
       }
       return {results,jpg:out.toDataURL('image/jpeg',.91).split(',')[1]}
     },{batch:batchIDs.slice(i,i+step),size,cols,rows})
     details.push(...data.results)
     fs.writeFileSync(dir+folder+'/'+String(i/step).padStart(2,'0')+'.jpg',Buffer.from(data.jpg,'base64'))
     fs.writeFileSync(dir+folder+'/objetos.json',JSON.stringify(details,null,2))
     console.log(details.length,'de',batchIDs.length)
   }
   const invalid=details.filter(x=>!x.status.includes('triângulos')||!x.area)
   console.log('Sem variação de cor ou erro de geometria',invalid.map(r=>r.id))
   assert.deepEqual(invalid,[])
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();server.close()}

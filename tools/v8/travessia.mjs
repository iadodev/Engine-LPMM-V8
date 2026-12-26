import {startServer} from '../serve.mjs'
import {acharNavegador} from '../navegador.mjs'
import {gravarWav,novo,normalizar,somar,tom,SR} from '../som/sintetizador.mjs'
import {EFEITOS} from '../som/efeitos.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const wide=process.argv.includes('--aberto')
const dir=wide?'benchmarks/producao/aberto/':'benchmarks/producao/',film=process.argv.includes('--filme'),fps=24
const out=dir+'frames/'
fs.mkdirSync(out,{recursive:true})
const shots=[
 {seconds:7,v8:{set:[{model:'fishingVillage',id:'porto',open:['mar1'],balconyOpen:['mar1'],solid:true,climb:{address:'mar1',preset:'turista_mochileira',duration:6.38,start:.24}}]}},
 {seconds:10,v8:{city:{cinematic:true,seed:314,traffic:true,crossing:{request:.35,x:11.337,walk:4.65,preset:'turista_mochileira'}}}}
]
const duration=wide?10:shots.reduce((a,b)=>a+b.seconds,0)
const {server,port}=await startServer(0)
let browser,shift=0
const events=[]
try{
 browser=await puppeteer.launch({executablePath:acharNavegador(),headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'],protocolTimeout:300000})
 for(const [index,shot] of shots.entries()){
 if(wide&&!index)continue
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:'+port+'/preview/biblioteca-v8.html')
 const sounds=await page.evaluate(async({width,shot,index,wide})=>{
   const T=await import('three')
   const {prepareStage}=await import('/engine/v8/scene.js')
   const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   r.setSize(width,width*16/9)
   r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08
   const camera=new T.PerspectiveCamera(45,9/16,.048,165)
   const scene=new T.Scene(),key=new T.DirectionalLight(0xffe0b3,index?2.39:2)
   const state={grp:new T.Group(),extras:[],ents:{},def:{inicio:0,fim:shot.seconds,v8:shot.v8}}
   prepareStage(state);scene.add(state.grp)
   const actor=state.walkers8[0],centre=index?[11.337,.15,8]:state.houses8.get('porto').find(h=>h.address==='mar1').position
   key.target.position.fromArray(centre)
   key.position.copy(key.target.position).add(new T.Vector3(14,22,12));key.castShadow=true
   const d=index?18:10
   Object.assign(key.shadow.camera,{left:-d,right:d,bottom:-d,top:d,near:.5,far:86})
   key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.012;key.shadow.bias=-.00025
   scene.add(key,key.target,new T.HemisphereLight(0xe5f4ff,0xeed2c1,index?1.36:1.71))
   scene.background=new T.Color(0x98cde2)
   if(index)scene.fog=new T.FogExp2(0xc4d7e3,.018)
   const local=index?new T.Group():actor.holder.parent.parent
   if(!index)for(const [x,y,z,p] of [[-.34,1.97,.12,4.8],[.41,4.54,-.62,4.7],[1.23,4.96,1.2,2.41]]){
     const l=new T.PointLight(0xffedcb,p,6,2);l.position.set(x,y,z);local.add(l)
   }
   const world=p=>local.localToWorld(new T.Vector3(...p))
   function frame(pos,target,fov,near){
     camera.position.copy(world(pos));camera.lookAt(world(target))
     camera.fov=fov;camera.near=near??(index?.175:.038);camera.updateProjectionMatrix()
   }
   globalThis.draw=t=>{
     for(const fn of state.extras)fn(t)
     state.grp.updateMatrixWorld(true)
     const p=actor.pose(t)
     if(!index){
       const x=p.z
       if(t<2.36)frame([-.81+.18*t,1.04+.36*t,1.272-.258*t],[x+.12,p.y+.157,-1.67],56)
       else if(t<4.84)frame([2.38,4.578,-1.67],[x,p.y+.345,-1.702],59)
       else frame([.38+(t-4.84)*.45,5.652-.19*(t-4.84),1.458],[x-.08,p.y+.248,-1.67],48)
     }else{
       const x=11.337
       if(wide)frame([x-9.24+.19*t,10.62-.16*t,6.94+.216*t],[x,.693,8],64)
       else if(t<2.55)frame([x-5.131+.32*t,6.12-.48*t,7.824],[x+.634,.834,7.73],67)
       else if(t<5.42)frame([x-.984,1.332,p.z+2.567],[x,.971,p.z],55)
       else if(t<7.79)frame([x-2.28,1.537,p.z+1.44],[x,.978,p.z],58)
       else frame([x+4.738,6.157+(t-7.79)*.58,9.044],[x-.68,.764,8.341],67)
     }
     r.render(scene,camera)
     if(r.getContext().isContextLost())throw Error('WebGL perdido em '+t)
     return r.domElement.toDataURL('image/jpeg',.975).split(',')[1]
   }
   return actor.events.map(({at,foot})=>({at,foot})).concat(index?[{at:state.crossing8.start,signal:true}]:[])
 },{width:film?1080:324,shot,index,wide})
 events.push(...sounds.map(e=>({...e,at:e.at+shift})))
 const frames=film?Array.from({length:shot.seconds*fps},(_,k)=>k):index?[0,54,65,111,135,167,195,235]:[0,43,58,84,109,118,150,167]
 for(const i of frames){
   const frame=await page.evaluate(t=>globalThis.draw(t),i/fps)
   fs.writeFileSync((film?out:dir+'p-')+String(i+shift*fps).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'))
   if(i%24===0)console.log('Segundo',shift+i/24)
 }
 await page.close();shift+=shot.seconds
 }
}finally{await browser?.close();server.close();server.closeAllConnections?.()}
const run=args=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args])
if(!film){
 const names=fs.readdirSync(dir).filter(n=>/^p-\d+\.jpg$/.test(n)).sort()
 const list=names.map(n=>"file '"+n+"'").join('\n')
 fs.writeFileSync(dir+'recortes.txt',list)
 run(['-f','concat','-safe','0','-i',dir+'recortes.txt','-vf','scale=225:400,tile=4x'+(wide?'2':'4')+'','-frames:v','1',dir+'amostra.jpg'])
}else{
 const mix=pan=>{
   const a=novo(duration)
   for(const [i,e] of events.entries()){
     if(e.signal){
       for(let j=0;j<8;j++)tom(a,e.at+j*.559,.046,{freq:923,vol:.058,a:.005,d:.04,s:.2,r:.06})
     }else somar(a,EFEITOS.passo(i%3),e.at,pan===(e.foot==='R')?.67:.49)
   }
   for(let i=0;i<6;i++)somar(a,EFEITOS.motor(),(wide?0:7)+i*1.82,i===0||i===5?.19:.063)
   somar(a,EFEITOS.passaros(),wide?.12:7.12,.144)
   for(let j=0;j<a.length;j++)a[j]*=Math.min(1,(a.length-j)/(.25*SR))
   return normalizar(a,.67)
 }
 gravarWav(dir+'passos.wav',mix(false),mix(true))
 fs.writeFileSync(dir+'eventos.json',JSON.stringify({shots:wide?shots.slice(1):shots,events},null,2))
 run(['-framerate','24','-i',out+'%03d.jpg','-i',dir+'passos.wav','-c:v','libx264','-threads','2','-preset','fast','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(duration),dir+'travessia.mp4'])
 const data=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',dir+'travessia.mp4']))
 const v=data.streams.find(x=>x.codec_type==='video')
 assert.equal(+v.nb_read_frames,duration*fps)
 assert.equal(v.width,1080);assert.equal(v.height,1920);assert.ok(data.streams.some(s=>s.channels===2))
 fs.writeFileSync(dir+'filme.json',JSON.stringify(data,null,2))
 console.log('Quadros conferidos',v.nb_read_frames)
}

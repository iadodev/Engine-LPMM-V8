import fs from 'node:fs'
import assert from 'node:assert/strict'
import {coastWalls} from '../../engine/v8/art/village.js'
import {stairRoute,loftStructure} from '../../engine/v8/art/loft.js'
import {bake} from '../../engine/v8/physics.js'
const folder='benchmarks/aceite/'
fs.mkdirSync(folder,{recursive:true})
const report={balcony:0,trips:0,samples:0,maxError:0}
assert.throws(()=>stairRoute(.43))
const steps=[]
loftStructure((name,x,y,z,w,h,d)=>{if(name.startsWith('degrau'))steps.push({x,y,z,w,h,d})})
assert.equal(steps.length,16)
for(const angle of [0,37,90])for(const scale of [1,1.5])for(const down of [false,true]){
  const radius=.28
  const origin=[2,1.2,-7],yaw=angle*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw)
  const walls=coastWalls('casa',origin,yaw,scale,{open:true,floors:2})
  const points=stairRoute(radius)
  if(down)points.reverse()
  const dt=.175,seconds=dt*(points.length-1)
  const local=t=>{
    const u=Math.min(points.length-1,t/dt),i=Math.min(points.length-2,Math.floor(u))
    return points[i].map((v,k)=>v+(points[i+1][k]-v)*(u-i))
  }
  const path=t=>{
    const [x,y,z]=local(t)
    return [2+(c*x+s*z)*scale,1.2+(y+.94)*scale,-7+(c*z-s*x)*scale]
  }
  const sim=bake([...walls,{id:'pessoa',p:path(0),mass:74,yaw,size:[.56*scale,1.88*scale,.56*scale],path}],seconds)
  for(const fps of [12,24,30,60]){
    for(let i=0;i<=Math.ceil(seconds*fps);i++){
      const t=Math.min(seconds,i/fps),{x,y,z}=sim.sample('pessoa',t),p=path(t)
      const error=Math.hypot(x-p[0],y-p[1],z-p[2])
      assert.ok(error<.001,JSON.stringify({angle,scale,down,t,error,local:local(t),events:sim.events.slice(0,2)}))
      report.maxError=Math.max(error,report.maxError)
      report.samples++
    }
    report.trips++
  }
}
for(const balconyOpen of [false,true]){
  const walls=coastWalls('casa',[0,0,0],0,1,{floors:2,balconyOpen})
  const path=t=>[.082,3.143+.94,.8+t*3]
  const sim=bake([...walls,{id:'ator',size:[.56,1.88,.56],p:path(0),path,mass:74}],2)
  for(const fps of [12,24,30,60]){
    for(let i=0;i<=fps*2;i++){
      const p=sim.sample('ator',i/fps)
      assert.ok(p.z<(balconyOpen?3.262:2.001),String(p.z))
      if(i===fps*2)assert.ok(p.z>(balconyOpen?3.24:1.95))
    }
    report.balcony++
  }
}
fs.writeFileSync(folder+'escada.json',JSON.stringify(report,null,2))
console.log(report)

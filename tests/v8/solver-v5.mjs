import fs from 'node:fs'
import assert from 'node:assert/strict'
import {testarFisica} from '../v5/fisica.mjs'
import {simular} from '../../engine/fisica.js'
import {createHash} from 'node:crypto'
const pose=(x,y,z)=>()=>[x,y,z,0,0,0,1]
const cases=()=>Array.from({length:20},(_,i)=>({
  esfera:i%2===0,meia:[.15+(i%3)*.05,.15,.15+(i%3)*.05],de:0,ate:30,
  pose:pose(i%5*.45-1,1+Math.floor(i/5)*.5,i%4*.3-.45),giro:[i%3,0,i%2*2],
  empurroes:[5,10,15,20,25].map((t,k)=>[t+i*.01,[(i+k)%3-1,2,i*k%3-1]])
}))
const mesa=[{meia:[.8,.38,.45],pose:pose(0,.38,0)}]
let result
const ms=[]
for(let i=0;i<6;i++){
  const t0=performance.now()
  result=simular(cases(),mesa)
  if(i>1)ms.push(+(performance.now()-t0).toFixed(1))
}
const sum=createHash("sha256")
for(const a of result)sum.update(a.dados)
const report={ms,sha256:sum.digest('hex')}

const before=JSON.parse(fs.readFileSync('benchmarks/vila/solver-antes.json'))
assert.equal(report.sha256,before.sha256,'A otimização modificou os bytes da trajetória')
report.falhas=testarFisica()
fs.writeFileSync('benchmarks/vila/solver-final.json',JSON.stringify(report,null,2))
console.log(report)
assert.deepEqual(report.falhas,[])

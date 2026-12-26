// Verificação local em uma única chamada. Não altera os filmes nem os pareceres.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const dir='benchmarks/',version=8,target=4
const onlyScores=process.argv.includes('--somente-notas')
const read=name=>JSON.parse(fs.readFileSync(dir+name,'utf8').replace(/^\uFEFF/,''))
const steps=[
 ['physics','tests/v8/physics.mjs'],
 ['cenas','tests/v8/scenes.mjs'],
 ['sistemas','--expose-gc','tests/v8/systems.mjs'],
 ['poses','tests/v8/quality.mjs',String(version)],
 ['bairro','tests/v8/cinema.mjs'],
 ['cais','tests/v8/cais.mjs'],
 ['cidade','tools/v8/diagnostico.mjs','projects/cidade-v8','--video'],
 ['ensaios','tools/v8/diagnostico.mjs','benchmarks/rodada-'+version],
 ['interiores','tools/v8/diagnostico.mjs','benchmarks/cidade/estreia'],
 ['entrega','tests/v8/entrega.mjs',String(version)]
]
if(process.argv.includes('--interface'))steps.push(['interface','tests/v8/interface.mjs'])
if(process.argv.includes('--legado'))steps.push(['legado','tools/check.mjs'])
if(onlyScores) steps.length=0
const report={version,target,tests:[],visual:null}
function save(){
 fs.writeFileSync(dir+(onlyScores?'notas-8.0.0.json':'verificacao.json'),JSON.stringify(report,null,2))
}
for(const [name,...args] of steps){
 const log='logs/verificacao-'+name+'.log',out=fs.openSync(dir+log,'w')
 const start=Date.now()
 let result
 try{result=spawnSync(process.execPath,args,{stdio:['ignore',out,out]})}finally{fs.closeSync(out)}
 const test={name,log,status:result.status,elapsedMs:Date.now()-start}
 report.tests.push(test)
 if(result.error)test.error=String(result.error)
 if(result.status!==0){
   process.exitCode=1
   console.error(test,fs.readFileSync(dir+log,'utf8').slice(-1600))
 }else console.log(name,'OK',test.elapsedMs,'ms')
 save()
}
const raw=fs.readFileSync(dir+'rodada-'+version+'/critico.txt','utf8').replace(/^\uFEFF/,'')
const scores=raw.trim().split(/\r?\n/).map(line=>{
 const [id,grade,reason]=line.split('|')
 assert.ok(/^\d\d$/.test(id)&&+id>0&&+id<=25&&+grade>=1&&+grade<=5&&reason.trim())
 const metrics=read('referencias/'+id+'/v'+version+'/metricas.json')
 assert.ok([metrics.erro_rgb,metrics.desvio_luz,metrics.mudanca_extremos].every(Number.isFinite))
 return {id,score:+grade,reason,metrics}
})
assert.equal(new Set(scores.map(c=>c.id)).size,25)
assert.equal(scores.length,25)
const mean=scores.reduce((sum,c)=>sum+c.score,0)/scores.length
const approved=scores.filter(c=>c.score>=target).length
report.visual={mean,approved,scores}
report.technicalPass=onlyScores?null:report.tests.every(t=>t.status===0)
report.visualPass=approved===25
console.log('Média visual',mean,'de 5. No patamar de',target,'ou mais,',approved,'de 25.')
if(report.technicalPass){
 const a=read('physics.json'),b=read('cenas.json'),c=read('qualidade-tecnica.json'),e=read('entrega.json')
 report.totals={physics:a.length,sceneRuns:b.data.length,poses:c.feet.length*121,keys:c.keys,labels:c.labels,files:e.movies.length}
 console.log(report.totals)
}
save()
if(process.argv.includes('--exigir-meta')&&!report.visualPass&&!process.exitCode)process.exitCode=2

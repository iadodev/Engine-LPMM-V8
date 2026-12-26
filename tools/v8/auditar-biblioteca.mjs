import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Box3,Vector3} from 'three'
import {SCENERY_IDS,SCENERY,makeScenery,updateScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'
import {descartar} from '../../engine/lotes.js'
import {inspect} from './diagnostico.mjs'
const version=Number(process.argv[2]||8)
if(![7,8].includes(version))throw Error('Use 7 ou 8')
definirVersaoCenario(version)
const root='benchmarks/biblioteca/'
fs.mkdirSync(root,{recursive:true})
// Impressão digital da silhueta, sem cor nem tamanho: dois itens iguais aqui são variações, não modelos diferentes.
function forma(o){
 o.updateMatrixWorld(true)
 const p=new Vector3(),b=new Box3().setFromObject(o,true),c=b.getCenter(new Vector3()),k=100/Math.max(...b.getSize(new Vector3())),h=createHash('sha1')
 o.traverse(m=>{if(m.isMesh){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).sub(c).multiplyScalar(k);h.update(Math.round(p.x)+','+Math.round(p.y)+','+Math.round(p.z)+';')}}})
 return h.digest('hex').slice(0,12)
}
const totals={objects:0,triangles:0,draws:0,materials:0,errors:0},records={}
const start=performance.now()
for(const id of SCENERY_IDS){
 const row=records[id]={category:SCENERY[id].category,errors:[]}
 let obj
 try{
   obj=makeScenery(id)
   if(obj.userData.art8?.model)row.forma=forma(obj)
   updateScenery(obj,.37)
   Object.assign(row,inspect(obj))
   const bbox=new Box3().setFromObject(obj)
   if(bbox.isEmpty()||!row.triangles)row.errors.push('sem geometria na pose padrão')
   row.bounds=[...bbox.min,...bbox.max].map(x=>+x.toFixed(5))
   if(!row.bounds.every(Number.isFinite))row.errors.push('limites inválidos')
   if(obj.userData.art8)row.art=obj.userData.art8
   for(const key of ['triangles','draws','materials'])totals[key]+=row[key]
 }catch(e){row.errors.push(e.stack)}
 finally{if(obj)descartar(obj)}
 if(row.errors.length){totals.errors++;console.error(id,row.errors[0].split('\n')[0])}
 totals.objects++
 if(totals.objects%100===0){console.log(totals.objects);global.gc?.()}
}
totals.ms=Math.round(performance.now()-start)
const save=(name,data)=>fs.writeFileSync(root+name+'.json',JSON.stringify(data,null,2))
save('objetos-v'+version,{version,totals,records})
console.log(totals)
if(version===8&&fs.existsSync(root+'objetos-v7.json')){
 const prev=JSON.parse(fs.readFileSync(root+'objetos-v7.json'))
 const matched=Object.keys(prev.records).filter(id=>!prev.records[id].errors.length&&!records[id]?.errors.length)
 const sums=source=>matched.reduce((acc,id)=>acc+source[id].triangles,0)
 const delta={matched:matched.length,previous:sums(prev.records),current:sums(records),
   dedicated:matched.filter(id=>records[id].art?.model),
   finish:matched.filter(id=>records[id].art?.finishes>0),
   fewerDraws:matched.filter(id=>records[id].draws<prev.records[id].draws),
   unchanged:matched.filter(id=>!records[id].art?.model&&!records[id].art?.finishes),
   missing:Object.keys(prev.records).filter(id=>!(id in records))}
 const grupos=Object.values(Object.groupBy(delta.dedicated,id=>records[id].forma))
 delta.formasProprias=grupos.length
 delta.variacoes=Object.fromEntries(grupos.filter(g=>g.length>1).map(([id,...resto])=>[id,resto]))
 save('cobertura',delta)
 console.log(Object.fromEntries(Object.entries(delta).map(([k,v])=>[k,Array.isArray(v)?v.length:k==='variacoes'?Object.values(v).flat().length:v])))
 if(delta.missing.length)process.exitCode=1
}
if(totals.errors)process.exitCode=1

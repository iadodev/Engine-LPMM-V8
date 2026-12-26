import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Group,Box3,Vector3} from 'three'
import {prepareStage} from '../../engine/v8/scene.js'
import {bake} from '../../engine/v8/physics.js'
import {inspect} from '../../tools/v8/diagnostico.mjs'
import {descartar} from '../../engine/lotes.js'
import {catalog} from '../../engine/v8/catalog.js'
import {group,studio} from '../../engine/v8/mesh.js'
import {district} from '../../engine/v8/city.js'
const report={addresses:0,tests:0,frames:0,upper:0}
for(const variant of [0,1])for(const [angle,scale] of [[0,1],[37,1.24]])for(const open of [false,true]){
  const model={id:'povoado',model:'fishingVillage',variant,angle,scale,open,at:[3,0,-2],solid:true}
  const sc={grp:new Group(),extras:[],ents:{},def:{inicio:0,fim:2,v8:{set:[model]}}}
  prepareStage(sc)
  const homes=sc.houses8.get('povoado')
  assert.equal(homes.length,6+variant)
  assert.deepEqual(inspect(sc.grp).errors,[])
  const rot=angle*Math.PI/180
  assert.equal(new Set(sc.walls8.map(o=>o.id)).size,sc.walls8.length)
  const specs=[]
  for(const {address,position:[x,y,z],yaw,opts} of homes){
    report.addresses++
    assert.equal(opts.interior,true)
    const has=part=>sc.walls8.some(w=>w.id==='povoado/'+address+'/'+part)
    assert.ok(has('piso')&&has('mesa'))
    if(opts.floors===2){assert.ok(has('cama')&&has('degrau15'));report.upper++}
    const path=t=>[3+scale*(Math.cos(rot)*x+Math.sin(rot)*z+Math.sin(rot+yaw)*(3.44-2*t)),
      (y+.938)*scale,-2+scale*(Math.cos(rot)*z-Math.sin(rot)*x+Math.cos(rot+yaw)*(3.44-2*t))]
    specs.push({id:address,size:[.56*scale,1.876*scale,.56*scale],path,p:path(0),mass:76,yaw:rot+yaw})
  }
  const sim=bake([...sc.walls8,...specs],1.46,{gravity:[0,0,0]})
  for(const {id,path} of specs)for(const fps of [12,24,30,60]){
    const at=path(0)
    for(let i=0;i<=Math.ceil(1.46*fps);i++){
      const t=Math.min(i/fps,1.46),p=sim.sample(id,t)
      const d=Math.hypot(p.x-at[0],p.z-at[2])/scale
      if(open)assert.ok(Math.abs(d-2*t)<.001,id+' bloqueado '+d+' em '+t)
      else assert.ok(d<.72,id+' atravessou a porta')
      report.frames++
    }
    report.tests++
  }
  descartar(sc.grp)
}
// Casa é maior que gente: em toda casa em tamanho real cabe um adulto de 1,75 m pela porta. Só a maquete do rio é miniatura.
const PORTA=0x734939
report.portas=0
const montes={...catalog,cidade:(s,g)=>district(s,g,{seed:314,traffic:false}),'cidade antiga':(s,g)=>district(s,g,{seed:7,traffic:false,interiors:false})}
for(const id of Object.keys(montes)){
  if(id==='riverCrossing')continue
  const g=group(),s=studio(g,false),box=s.box,portas=[]
  s.box=(p,c,x,y,z,w,h,...r)=>{const o=box.call(s,p,c,x,y,z,w,h,...r);if(c===PORTA&&h>w*1.2&&o?.isObject3D)portas.push(o);return o}
  montes[id](s,g,{duration:4,id})
  g.updateMatrixWorld(true)
  for(const o of portas){const alta=new Box3().setFromObject(o).getSize(new Vector3()).y;report.portas++;assert.ok(alta>2.05,id+': porta de '+alta.toFixed(2)+' m')}
}
assert.ok(report.portas>=20,'o teste precisa achar as portas: '+report.portas)
fs.mkdirSync('benchmarks/producao',{recursive:true})
fs.writeFileSync('benchmarks/producao/moradias.json',JSON.stringify(report,null,2))
console.log(report)

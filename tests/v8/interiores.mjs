import assert from 'node:assert/strict'
import {district} from '../../engine/v8/city.js'
import {group,studio} from '../../engine/v8/mesh.js'
import {bake} from '../../engine/v8/physics.js'
import {descartar} from '../../engine/lotes.js'
for(const openHomes of [true,false]){
 const g=group(),walls=[],s=studio(g,false)
 district(s,g,{seed:314,cinematic:true,extended:true,traffic:false,interiors:true,openHomes},walls)
 const units=walls.filter(w=>w.id.endsWith('/piso')&&!w.id.startsWith('cidade-fabrica/')&&walls.some(x=>x.id===w.id.replace(/piso$/,'verga')||x.id===w.id.replace(/piso$/,'lintel')))
 const halls=units.filter(w=>w.id.endsWith('/hall/piso')).length
 console.log({openHomes,halls,homes:units.length-halls})
 assert.equal(halls,5)
 assert.equal(units.length-halls,40)
 for(const floor of units){
   const key=floor.id.slice(0,-4),envelope=walls.filter(w=>w.id.startsWith(key))
   const [x,y,z]=floor.p,front=z+floor.size[2]/2
   const path=t=>[x,y+floor.size[1]/2+.87,front+.6-1.38*t]
   const sim=bake([...envelope,{id:'visitante',p:path(0),path,size:[.52,1.72,.52]}],1,{gravity:[0,0,0]})
   const end=sim.sample('visitante',1).z-front
   assert.ok(openHomes||key.endsWith('/hall/')?end<-.74:end>.25,key+' '+end)
 }
 // Fábrica: entra pelo portão, percorre a faixa livre e para antes da esteira.
 const [cx,cy,cz]=walls.find(w=>w.id==='cidade-fabrica/piso').p,rota=[[-.8,4.6],[-.8,.4],[1,.4],[-2.6,.4],[-2.6,-2.4]]
 const passeio=t=>{const u=Math.min(rota.length-1.000001,t),i=Math.floor(u),a=rota[i],b=rota[i+1];return [cx+a[0]+(b[0]-a[0])*(u-i),cy+.03+.87,cz+a[1]+(b[1]-a[1])*(u-i)]}
 const visita=bake([...walls.filter(w=>w.id.startsWith('cidade-fabrica/')),{id:'visitante',p:passeio(0),path:passeio,size:[.52,1.72,.52]}],4,{gravity:[0,0,0]})
 for(const t of [1,2,3]){const p=visita.sample('visitante',t),q=passeio(t);assert.ok(Math.hypot(p.x-q[0],p.z-q[2])<.001,'fábrica '+t)}
 assert.ok(visita.sample('visitante',4).z-cz>-1.1,'esteira')
 descartar(g)
}

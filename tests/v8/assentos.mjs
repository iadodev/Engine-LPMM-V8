// Todo assento da V8 fica sobre a superfície do próprio modelo V8: ninguém senta no ar nem no molde da V7.
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {group,studio} from '../../engine/v8/mesh.js'
import {towerBlock} from '../../engine/v8/art/skyline.js'
import {andares,alturaTorre} from '../../engine/v8/art/stories.js'
import {makeScenery} from '../../assets/index.js'
import {SCENERY,definirVersaoCenario} from '../../assets/scenery/kit.js'
import {SENTAVEL,assentosDe} from '../../engine/assentos.js'
definirVersaoCenario(8)
const baixo=new Vector3(0,-1,0),erros=[];let lugares=0
// 1/2 e 2/2 dividem a biblioteca para a suíte rodar as metades ao mesmo tempo.
const [parte,de]=(process.argv[2]??'1/1').split('/').map(Number);let n=0
for(const [id,{category}] of Object.entries(SCENERY)){
  if(!SENTAVEL.test(id)&&!['veiculos','transporte','maquinas'].includes(category))continue
  if(n++%de!==parte-1)continue
  const o=makeScenery(id)
  if(!SENTAVEL.test(id)&&!o.userData.assentos?.length)continue
  const malhas=[];o.updateMatrixWorld(true);o.traverse(m=>{if(m.isMesh)malhas.push(m)})
  for(const a of assentosDe(o).slice(0,6)){ // as fileiras do ônibus se repetem
    lugares++
    // No vaso o apoio é a borda; nos demais, o centro do quadril.
    const perto=(id==='vaso_sanitario'?[[.16,0],[-.16,0]]:[[0,0],[.06,0],[-.06,0],[0,.06]]).map(([x,z])=>new Raycaster(new Vector3(a.pos[0]+x,a.pos[1]+.25,a.pos[2]+z),baixo,0,1.2).intersectObjects(malhas,false)[0]).filter(Boolean).map(r=>Math.abs(r.point.y-a.pos[1]))
    if(!(Math.min(...perto)<=.045))erros.push(id+' '+a.nome+' '+(perto.length?Math.min(...perto).toFixed(3):'sem apoio'))
  }
}
// Sofá e cadeira de cada apartamento: altura de assento de gente, em todos os andares.
if(parte===1){
  const altura=14,g=group(),st=studio(g,false),malhas=[];towerBlock(st,g,{height:altura,style:1});g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh)malhas.push(m)})
  for(const [k,y] of andares(alturaTorre(altura)).niveis.entries())if(k)for(const [nome,x,z] of [['sofá',2.72,-1.88],['cadeira',2.1,2.02]]){
    const topo=new Raycaster(new Vector3(x,y+1.1,z),baixo,0,1.2).intersectObjects(malhas,false)[0]?.point.y-y;lugares++
    if(!(topo>.4&&topo<.58))erros.push('torre '+nome+' '+k+' '+topo)
  }
}
if(erros.length)console.error(erros.join('\n'))
assert.equal(erros.length,0)
console.log({lugares})

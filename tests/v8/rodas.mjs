// Veículos refeitos (engine/v8/art/rodas.js): depois da fusão do trânsito (engine/vida.js) as rodas seguem girando e nada some.
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {makeScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'
import {fundirAnimado} from '../../engine/lotes.js'
import {IDS_RODAS_V8} from '../../engine/v8/art/rodas.js'

definirVersaoCenario(8)
// Um vértice por malha visível, no mundo: muda se a roda girar de verdade.
const pose=o=>{o.updateMatrixWorld(true);const l=[],v=new Vector3();o.traverse(m=>{if(!m.isMesh)return;m.skeleton?.update();const n=m.geometry.attributes.position.count;for(let i=0;i<n;i+=Math.ceil(n/400)){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);l.push(v.x,v.y,v.z)}});return l}
const caixa=o=>{o.updateMatrixWorld(true);o.traverse(m=>{if(m.isSkinnedMesh){m.skeleton.update();m.computeBoundingBox()}});return new Box3().setFromObject(o,true).getSize(new Vector3()).toArray()}
for(const id of IDS_RODAS_V8){
  const o=makeScenery(id),antes=caixa(o),rodas=[];o.traverse(m=>{if(m.userData.wheelRadius)rodas.push(m)})
  assert.ok(rodas.length>=2&&o.getObjectByName('rodas_roda'),id+' sem rodas novas')
  fundirAnimado(o)
  caixa(o).forEach((v,i)=>assert.ok(Math.abs(v-antes[i])<.02,id+' mudou de medida na fusão'))
  const parado=pose(o);for(const r of rodas)r.rotation.x=1
  assert.ok(pose(o).some((v,i)=>Math.abs(v-parado[i])>.05),id+' roda não gira')
}
console.log(IDS_RODAS_V8.length+' veículos: rodas giram depois da fusão')

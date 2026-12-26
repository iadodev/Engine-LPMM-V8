// O detector de avesso tem de achar a face virada e deixar a caixa certa em paz.
import assert from 'node:assert/strict'
import * as T from 'three'
import {doAvesso} from '../../tools/v8/avesso.mjs'
const caixa=virada=>{
  const g=new T.BoxGeometry().toNonIndexed(),p=g.attributes.position
  if(virada)for(let k=24;k<30;k+=3){const a=[p.getX(k+1),p.getY(k+1),p.getZ(k+1)];p.setXYZ(k+1,p.getX(k+2),p.getY(k+2),p.getZ(k+2));p.setXYZ(k+2,...a)}
  return new T.Group().add(new T.Mesh(g,new T.MeshStandardMaterial()))
}
assert.equal(doAvesso(caixa(false)),null)
assert.equal(doAvesso(caixa(true))?.faces,2)
console.log('avesso: face virada achada, caixa certa em paz')

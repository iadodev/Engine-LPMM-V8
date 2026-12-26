// V8: animais do mar, insetos, répteis e tiranossauro que ainda usavam bolas e caixas. Mesmo contrato: escala, altura, fase, cor, update e andar.
import {MODELOS_V8,SCENERY} from './kit.js'
import {studio} from '../../engine/v8/mesh.js'
import {compor} from '../../engine/v8/art/garden.js'
import {CRIATURAS} from '../../engine/v8/art/creatures.js'

for(const id of Object.keys(CRIATURAS)){
  if(!SCENERY[id])throw Error('Item desconhecido na biblioteca: '+id)
  MODELOS_V8[id]=(g,p)=>Object.assign(g.userData,compor(studio(g,false),g,id,CRIATURAS[id],{fase:0,...p},{k:p.escala/SCENERY[id].params.escala[0],y:p.altura}))
}
export const IDS_CRIATURAS_V8=Object.keys(CRIATURAS)

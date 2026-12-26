// V8: espécies de planta que ainda usavam a geometria simples da V4. Mesmo contrato: estágio, frutos no fim, vento.
import {MODELOS_V8} from './kit.js'
import {studio} from '../../engine/v8/mesh.js'
import {fundirEstatico} from '../../engine/lotes.js'
import {planta,PLANTAS} from '../../engine/v8/art/garden.js'

for(const id of Object.keys(PLANTAS))MODELOS_V8[id]=(g,p)=>{
  const {pivo,crescer,vento}=planta(studio(g,false),g,id,p)
  for(const parte of pivo.children)fundirEstatico(parte,{liso:true})
  crescer(p.estagio??1)
  g.userData.setProgress=crescer
  if(p.vento)g.userData.update=vento
}
export const IDS_PLANTAS_V8=Object.keys(PLANTAS)

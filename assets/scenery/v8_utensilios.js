// V8: comida, cozinha, ferramentas e material escolar. O modelo é feito no tamanho padrão do item; a escala pedida entra como razão.
import {MODELOS_V8,SCENERY} from './kit.js'
import {studio} from '../../engine/v8/mesh.js'
import {tecelao} from '../../engine/v8/art/garden.js'
import {printMark} from '../../engine/v8/art/signage.js'
import {COMIDAS,COZINHA,ROTULOS} from '../../engine/v8/art/cuisine.js'
import {FERRAMENTAS,ESCOLA} from '../../engine/v8/art/toolbox.js'

const razao=(id,p)=>id==='panela'?p.tamanho/.35:(p.escala??1)/(SCENERY[id].params?.escala?.[0]??1)
function peca(id,fazer){
  MODELOS_V8[id]=(g,p)=>{
    const s=studio(g,true),r=s.group(g),t=tecelao(s,r,id)
    fazer(t,p);t.fim()
    const marca=ROTULOS[id]
    if(marca){const [texto,cor,[x,y,z],w,h,rx=0,rz=0]=marca,q=s.group(r,x,y,z);q.rotation.set(rx,0,rz);printMark(s,q,texto,cor,0,0,0,w,h)}
    r.scale.setScalar(razao(id,p))
    s.finish()
  }
}
const PECAS={...COMIDAS,...COZINHA,...FERRAMENTAS,...ESCOLA}
for(const [id,fazer] of Object.entries(PECAS)){if(!SCENERY[id])throw Error('Item desconhecido na biblioteca: '+id);peca(id,fazer)}
export const IDS_UTENSILIOS_V8=Object.keys(PECAS)

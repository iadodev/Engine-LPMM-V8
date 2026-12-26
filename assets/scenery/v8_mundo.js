// V8: paisagem, minerais, espaço, mobiliário urbano, casa, ciência e transporte que ainda usavam poucas primitivas.
import * as T from 'three'
import {MODELOS_V8,SCENERY} from './kit.js'
import {studio} from '../../engine/v8/mesh.js'
import {compor} from '../../engine/v8/art/garden.js'
import {printMark} from '../../engine/v8/art/signage.js'
import {PAISAGEM} from '../../engine/v8/art/landscape.js'
import {OBJETOS} from '../../engine/v8/art/objects.js'
import {CASEIROS,URBANOS} from '../../engine/v8/art/household.js'
import {PERTENCES} from '../../engine/v8/art/belongings.js'
import {MAQUINAS} from '../../engine/v8/art/maquinas.js'
import {COTIDIANO} from '../../engine/v8/art/cotidiano.js'
import {CENARIO} from '../../engine/v8/art/cenario.js'
import {TRABALHO} from '../../engine/v8/art/trabalho.js'
import {VIAGEM} from '../../engine/v8/art/viagem.js'
import {MOBILIA} from '../../engine/v8/art/mobilia.js'
import {CANTEIRO} from '../../engine/v8/art/canteiro.js'
import {ENERGIA} from '../../engine/v8/art/energia.js'
import {APARELHOS} from '../../engine/v8/art/aparelhos.js'
import {PATIO} from '../../engine/v8/art/patio.js'
import {PESADOS} from '../../engine/v8/art/pesados.js'
import {MORADAS} from '../../engine/v8/art/moradas.js'
import {RODAS} from '../../engine/v8/art/rodas.js'
import {AEROPORTO} from '../../engine/v8/art/aeroporto.js'
import {BICHOS} from '../../engine/v8/art/bichos.js'
import {NATUREZA} from '../../engine/v8/art/natureza.js'
import {INTERIOR} from '../../engine/v8/art/interior.js'
import {CORPO} from '../../engine/v8/art/corpo.js'
import {DENTRO_CASA} from '../../engine/v8/art/dentro_casa.js'
import {DENTRO_MAQUINA} from '../../engine/v8/art/dentro_maquina.js'
import {FEIRA} from '../../engine/v8/art/feira.js'
import {OBRA} from '../../engine/v8/art/obra.js'
import {L2} from '../../engine/v8/art/l2_todos.js'

// Nestes, "altura" é a elevação do centro. Nos demais é a altura do próprio objeto.
const NO_AR=new Set(['asteroide','cometa','sol','olho'])
// Bancada: LPMM_L2=nome testa engine/v8/art/l2_nome.js sem registrar o arquivo na engine.
const bancada=globalThis.process?.env?.LPMM_L2,TESTE=bancada?Object.values(await import('../../engine/v8/art/l2_'+bancada+'.js'))[0]:{}
const PECAS={...PAISAGEM,...OBJETOS,...CASEIROS,...URBANOS,...PERTENCES,...MAQUINAS,...COTIDIANO,...CENARIO,...TRABALHO,...VIAGEM,...MOBILIA,...CANTEIRO,...ENERGIA,...APARELHOS,...PATIO,...PESADOS,...MORADAS,...RODAS,...AEROPORTO,...BICHOS,...NATUREZA,...INTERIOR,...CORPO,...DENTRO_CASA,...DENTRO_MAQUINA,...FEIRA,...OBRA,...L2,...TESTE}
for(const [id,fazer] of Object.entries(PECAS)){
  if(!SCENERY[id])throw Error('Item desconhecido na biblioteca: '+id)
  const padrao=SCENERY[id].params?.escala?.[0]
  MODELOS_V8[id]=(g,p)=>{
    const s=studio(g,false),k=padrao?p.escala/(id==='telha'||id==='lampada_led'?1:padrao):1,y=NO_AR.has(id)?p.altura:0,ref={}
    const {luz,rotulos=[],...vida}=compor(s,g,id,(m,q)=>fazer({...m,luz:ref},q),p,{k,y})
    const raiz=g.children[0]
    if(luz){const [cor,forca,alcance,queda,pos]=luz,l=new T.PointLight(cor,forca,alcance,queda);l.position.set(...pos);raiz.add(l);ref.ref=l}
    for(const [texto,cor,x,h,z,w,a,rx=0] of rotulos){const q=s.group(raiz,x,h,z);q.rotation.x=rx;printMark(s,q,texto,cor,0,0,0,w,a)}
    Object.assign(g.userData,vida)
    if(p.baseNoChao===true)raiz.position.y-=new T.Box3().setFromObject(raiz,true).min.y
  }
}
export const IDS_MUNDO_V8=Object.keys(PECAS)

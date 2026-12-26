import {construirCena,atualizarCena} from '../engine/cena.js'
import {prepararStoryboard} from '../engine/padroes.js'
import {descartar} from '../engine/lotes.js'

const index={'Encosta':2,'Sala':8,'Cozinha':8,'Hidroavião':16,'Encomenda':17,'Entrega':18,'Orla':15,'Farmácia':14,'Shopping':10,'Interior do shopping':12,'Interior do mercado':13}

// O bairro fica em memória. Apenas os atores e os adereços do plano entram e saem.
export function takes(scene,board){
 const {sb}=prepararStoryboard(board)
 let take
 function dispose(){
   if(!take)return
   take.grp.removeFromParent()
   descartar(take.grp)
   take=undefined
 }
 function set(view){
   dispose()
   if(!Object.hasOwn(index,view))return
   const shot=sb.cenas[index[view]]
   if(!shot)throw Error('Plano ausente para '+view)
   const def={...shot,v8:{...shot.v8,city:false}}
   const ctx={fps:24,scene,versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false}
   take=construirCena(def,ctx)
   take.grp.visible=true
 }
 function update(seconds){
   if(!take)return 0
   const local=Math.min(seconds,take.def.fim-take.def.inicio)
   atualizarCena(take,take.def.inicio+local,[])
   return local
 }
 return {set,update,dispose}
}

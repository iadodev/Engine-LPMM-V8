import {conveyor} from '../../engine/v8/art/loading.js'
import {bake} from '../../engine/v8/physics.js'
import {cargoAt,cargoSize,deckHeight} from '../../engine/v8/art/pier.js'
import {makeScenery,sceneryBox} from '../../assets/index.js'

const z=56.623
const box=sceneryBox(makeScenery('caixa_papelao',{}))
const dim=box.max.clone().sub(box.min).toArray()
export function parcelFlight(dur){
 const start=[14.208,deckHeight+conveyor.height,z]
 const parcel={dynamic:true,mass:2.7,v:[3.033,0,0],bounce:.157,mu:.06,size:dim}
 const center=[start[0],start[1]+dim[1]/2,z]
 const target=cargoAt(2)
 const belt={id:'esteira',p:[conveyor.at[0],start[1]-.09,z],size:[conveyor.length,.18,conveyor.width],mu:0,fixed:true}
 const crate={id:'engradado',p:target,size:cargoSize,fixed:true,bounce:.42}
 const specs=[{...parcel,id:'remessa',p:center},
    belt,crate,
    {id:'@chao',p:[0,deckHeight-.5,0],size:[2000,1,2000],fixed:true}]
 const simulation=bake(specs,dur)
 const ground=simulation.events.find(e=>[e.a,e.b].includes('@chao'))
 const hit=simulation.events.find(e=>[e.a,e.b].includes('engradado'))
 if(!hit||!ground||ground.at>=hit.at)throw Error('Sem contato com as tábuas seguido de impacto no engradado')
 const edge=target[0]-cargoSize[0]/2
 let gap=Infinity
 for(let i=0;i<=Math.round(240*dur);i++){
   const r=simulation.sample('remessa',i/240)
   gap=Math.min(gap,edge-r.x-dim[0]/2,r.y-deckHeight-dim[1]/2)
 }
 if(gap<-.001)throw Error('A encomenda penetrou no píer ou no engradado '+gap)
 const rest=[simulation.sample('remessa',dur).x,deckHeight,z]
 return {parcel,start,belt,crate,rest,hit,ground,gap,edge,target,events:simulation.events}
}

export function delivery(p,report){
 const {parcel,start,hit,ground,edge,target}=report
 p.object('remessa','caixa_papelao',start,{corpo8:parcel})
  .model('fita','shippingLabel',[0,0,0],{attach:'remessa'})
  .model('transportador','rollers',conveyor.at)
  .sound('motor',0,.142,-.6)
  .model('po','burst',[edge-.036,deckHeight+.146,z+.153],{atTime:hit.at,count:13,radius:.344,color:0xffdf9b})
  .sound('impacto',ground.at,.29,-.197).sound('colisao',hit.at,.41,.137)
  .actor('entregador','construtor',[report.rest[0],deckHeight,z-.533],'surprised',{
    desviar:false,prepararColeta8:.64,estilo8:{dock:true},olhaPara:[{em:'+0',alvo:'remessa'}]})
}
export function collect(p,report){
 p.actor('entregador','construtor',[report.rest[0],deckHeight,z-.533],'idle',{
   desviar:false,estilo8:{dock:true},apoio8:false
 }).object('remessa','caixa_papelao',report.rest,{corpo8:false})
 .model('transportador','rollers',conveyor.at)
 .model('fita','shippingLabel',[0,0,0],{attach:'remessa'})
 .pickup('entregador','remessa',.82,1.86)
 .sound('tecido',.12,.114).sound('toque',.82,.107)
 .sound('tecido',1.02,.142).sound('ding',1.928,.171)
}

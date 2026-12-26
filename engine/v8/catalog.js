import {porch} from './art/porch.js'
import {elastico,eslinga,velame,raioCeu,bolaFutebol,penhasco} from './art/rigging.js'
import {openDoor,sitDown} from './interaction.js'
import {fleet} from './fleet.js'
import {courtyardHome} from './art/rooms.js'
import {towerBlock} from './art/skyline.js'
import {factory} from './art/factory.js'
import {liberty} from './art/monuments.js'
import {coastHouse,fishingVillage} from './art/village.js'
import {helicopter,turboprop} from './art/rescue.js'
import {ocean,lighthouse,pizza} from './art/beacon.js'
import {coffeeRig} from './art/coffee.js'
import {streetFurniture} from './art/streets.js'
import {tampaBueiro} from './art/tampa.js'
import {lamacal,pranchao} from './art/lama.js'
import {pantry} from './art/pantry.js'
import {nursery} from './art/botany.js'
import {riverCrossing} from './art/crossing.js'
import {tabby} from './art/pets.js'
import {rollers} from './art/loading.js'
import {shippingLabel} from './art/pier.js'
import {seaplane} from './art/flight.js'
import {redeemer} from './art/corcovado.js'
import {residence} from './art/villa.js'
import {yacht} from './art/marina.js'
import {canopy,palm} from './art/forms.js'
import {gradeRoad} from './suspension.js'
import {coupe,burst} from './drive.js'
import * as work from './sets/workshop.js'
import * as lab from './sets/lab.js'
import * as works from './sets/works.js'
import * as cuts from './sets/cuts.js'
import * as travel from './sets/travel.js'
import {landmarks} from './landmarks.js'
import {shop} from './city.js'
import {mechanisms} from './mechanisms.js'
import {builds} from './construction.js'
import {outside} from './outdoors.js'
import {MECANICAS,encaixar,pontosDe,semDesenho} from './art/pecas.js'
import {OBRAS} from './art/obras.js'
import {ELEVADORES} from './art/elevador.js'
const models={tampaBueiro,lamacal,pranchao,elastico,eslinga,velame,raioCeu,bolaFutebol,penhasco,porch,tower:towerBlock,factory:(s,g)=>factory(s,g),liberty,openDoor,sitDown,fleet,courtyardHome,coastHouse,fishingVillage,ocean,lighthouse,pizza,pizzaDelivery:pizza,helicopter,turboprop,coffeeRig,...streetFurniture,...pantry,...nursery,riverCrossing,tabby,rollers,shippingLabel,seaplane,redeemer,residence,yacht,
  canopy(s,g,{height=3,variant=0}={}){canopy(s,g,0,0,0,height,variant)},
  palm(s,g,{height=5}={}){palm(s,g,0,0,0,height)},
  ...mechanisms,...builds,...outside,...landmarks,shop,coupe,burst,gradeRoad,...encaixar({...MECANICAS,...OBRAS,...ELEVADORES})}
// Peças por dentro, com partes que têm nome. parteDe('cilindro',{},'pinos') → [x,y,z] no espaço da peça.
export const PECAS=Object.freeze({...MECANICAS,...OBRAS,...ELEVADORES})
export function parteDe(model,options,nome){
  const p=PECAS[model]&&pontosDe(PECAS[model],options)
  if(!p||!Object.hasOwn(p,nome))throw Error('Parte inexistente '+model+'.'+nome+(p?'. Use '+Object.keys(p).join(', '):': só as peças por dentro têm partes com nome'))
  return p[nome]
}
export const revised=Object.freeze({...work,...lab,...works,...cuts,...travel,
  paraquedas(s,g,options){return outside.paraquedas(s,g,{...options,gomas:true})}
})
export const catalog=Object.freeze(Object.fromEntries(Object.entries(models).map(([id,original])=>
  [id,revised[id]?(s,g,options={})=>((options.edition===2||options.edition===3)?revised[id]:original)(s,g,options):original])))
// Modelos que se movem sozinhos em todas as edições: contam como processo animado no validador. Conferidos em tests/v8/quality.mjs.
export const MECANISMOS=Object.freeze(['velame','raioCeu','seaplane','turboprop','helicopter','burst','rollers','tabby','microondas','raio','geladeira','openDoor','sitDown','coffeeRig','pizzaDelivery',...Object.keys(PECAS).filter(id=>semDesenho(PECAS[id]).anima)])

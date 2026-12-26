import {Mesh,MeshStandardMaterial,DoubleSide} from 'three'
import {random,CrownMesh} from './grove.js'
import {broadleaf} from './broadleaf.js'
import {conifer,palmTree} from './evergreen.js'

// Altura adulta em metros, pigmentos de folha, casca e fruto.
const speciesData={
 sombra:[5,0x48824a], 'frutífera':[4,0x42853d,0x71452c,0xe8452c],
 carvalho:[5.48,0x598342,0x664530],mangueira:[5.12,0x26714e,0x604032,0xf59c26],
 ipe_amarelo:[5.15,0x52662a],ipe_rosa:[5.18,0x4f753d],ipe_roxo:[5.18,0x305941],
 pinheiro:[6.27,0x297251],araucaria:[7.89,0x28684c,0x553e36],abeto:[6.97,0x255c4e],
 cipreste:[6.01,0x396745,0x5f432f],pinheiro_neve:[7.02,0x276352],
 coqueiro:[7.03,0x398144,0x9a7954],palmeira:[5.05,0x39874d,0x926646],
 palmeira_imperial:[12.41,0x27764b,0xa49782],palmeira_leque:[4.64,0x337654,0x83634c],
 laranjeira:[4.26,0x37793c,0x705337,0xff8613],macieira:[4.64,0x5a883a,0x643e2b,0xed3523],
 limoeiro:[4.1,0x3b8541,0x655037,0xdce436],abacateiro:[7.21,0x307545,0x5f4438,0x749436],
 eucalipto:[7.88,0x518671,0xb39d85],salgueiro:[5.17,0x7c9b3d,0x614833],
 acacia:[4.57,0x889234,0x634538],cerejeira:[4.49,0x7f584d,0x51332d],
 bordo:[5.95,0xd54418,0x614033],betula:[6.34,0x70a139,0xddd7c6],
 'ipê':[5.15,0x52662a],flamboyant:[5.7,0x35703b],quaresmeira:[4.63,0x285c45],'manacá':[4,0x3c7048]
}
const palms=new Set(['palmeira','coqueiro','palmeira_imperial','palmeira_leque'])
const pines=new Set(['pinheiro','abeto','pinheiro_neve'])
const gardens=new WeakMap()
function prototype(s,options){
 let garden=gardens.get(s)
 if(!garden){
   garden={geometries:new Map(),material:new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.864,flatShading:true})}
   gardens.set(s,garden)
 }
 const key=JSON.stringify(options)
 if(!garden.geometries.has(key)){
   const {species,seed}=options
   const variation=[...species].reduce((n,c)=>Math.imul(n,31)+c.codePointAt(0),seed)
   const body=new CrownMesh(random(variation)),season=new CrownMesh(random(variation+2791))
   if(pines.has(species))conifer(body,options)
   else if(palms.has(species))palmTree(body,season,options)
   else broadleaf(body,season,options)
   const parts=[body.geometry(),season.geometry()].filter(Boolean)
   const size=Math.max(...parts.map(g=>g.boundingBox.max.y))/(options.meters??1)
   for(const geo of parts)geo.scale(1/size,1/size,1/size)
   garden.geometries.set(key,parts)
 }
 return {parts:garden.geometries.get(key),material:garden.material}
}
export function plant(s,parent,{species='sombra',height=4,seed=17,leaf,trunk,fruit,layers=4}={}){
 if(!Number.isFinite(height)||height<=0||!Number.isFinite(seed)||!Number.isFinite(layers))throw Error('Altura, semente ou camadas inválidas')
 const [,foliage,bark=0x754931,crop=null]=speciesData[species]??speciesData.sombra
 const {parts,material}=prototype(s,{species,seed,leaf:leaf??foliage,trunk:trunk??bark,fruit:fruit===undefined?crop:fruit,layers})
 const p=s.group(parent)
 p.name='V8 · '+species
 p.scale.setScalar(height);p.rotation.y=random(seed+511)()*Math.PI*2
 for(const [i,geo] of parts.entries()){
   const mesh=new Mesh(geo,material)
   mesh.name=i?'floração e frutos':'tronco e copa'
   mesh.castShadow=mesh.receiveShadow=true
   p.add(mesh)
 }
 return p
}
export const treeIds=['arvore_redonda','arvore_frutifera','arvore_pinheiro','palmeira','arvore','planta_palmeira',...Object.keys(speciesData).filter(id=>!['sombra','frutífera','palmeira','ipê','flamboyant','manacá','quaresmeira'].includes(id))]
const classic={arvore_redonda:'sombra',arvore_frutifera:'frutífera',arvore_pinheiro:'pinheiro',palmeira:'coqueiro'}
// Não interceptar espécies que ainda usam o gerador original (bambu, cacto, etc.).
export function treeAsset(s,g,id,p){
 const fixed=Object.hasOwn(classic,id)
 const species=fixed?classic[id]:id==='arvore'?p.especie:id==='planta_palmeira'?'palmeira':id
 if(!Object.hasOwn(speciesData,species))return false
 const seed=p.seed??p.variacao??1
 const pivot=s.group(g)
 const tree=plant(s,pivot,{species,height:p.height??speciesData[species][0],seed,fruit:p.fruit,leaf:p.leaf,trunk:p.trunk,layers:p.layers})
 const grow=e=>{
   const size=p.escala??1,k=(.12+.88*e)*size
   pivot.scale.set(k,(.08+.92*e)*size,k)
   if(tree.children[1])tree.children[1].visible=e>=.85
 }
 grow(p.estagio??1)
 if(!fixed||p.estagio!==undefined)g.userData.setProgress=grow
 if(p.vento??!fixed)g.userData.update=t=>{
   pivot.rotation.z=Math.sin(t*1.4+seed*1.7)*.014
   pivot.rotation.x=Math.cos(t*1.1+seed)*.009
 }
 return true
}
export function streetTree(s,g,x,y,z,h,tone,species='sombra'){
 const seed=Math.abs(Math.round(x*9087+z*2471+y*127+h*569))
 const pivot=s.group(g,x,y,z)
 pivot.rotation.y=seed*.618034
 return plant(s,pivot,{species,height:h,seed:seed%17,leaf:tone})
}
export const nursery=Object.fromEntries(Object.entries({
 ipeDourado:'ipê',flamboyant:'flamboyant',quaresmeira:'quaresmeira',manacaDaSerra:'manacá',
 mangueiraDeQuintal:'mangueira',pinheiroDaSerra:'pinheiro',coqueiroDaOrla:'coqueiro'
}).map(([name,species])=>[name,(s,g,options={})=>{
 const p=plant(s,g,{species,...options})
 if(options.vento){
   const phase=options.seed??17
   s.move(p,(o,t)=>{o.rotation.z=Math.sin(1.34*t+phase)*.013;o.rotation.x=Math.cos(t*1.67+phase)*.008})
 }
 return p
}]))

// O vento da vegetação automática usa a altura LOCAL em metros.
// A matriz da instância continua livre para rotação, tom e escala individual.
export function forestGeometry(ctx,species,seed){
 if(!Object.hasOwn(speciesData,species))return null
 const [altura,leaf,trunk=0x754931,fruit=null]=speciesData[species]
 const {parts:[copa,frutos]}=prototype(ctx,{species,leaf,trunk,fruit,seed,layers:4,meters:altura})
 return {copa,frutos,altura}
}

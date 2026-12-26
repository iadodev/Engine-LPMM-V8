import {finishOptics} from './optics8.js'
import {COMPARTILHADOS,compartilhar} from '../characters/helpers.js'

const finishes=new WeakMap()
const profiles={verniz:[.248,.235],borracha:[.78,.012],inox:[.254,.676],louca:[.271,.076],pelagem:[.926,0],folhagem:[.712,0],papel:[.902,0],alimento:[.456,.013],tecidoFino:[.93,0],metal:[.32,.48],ceramica:[.39,.04],folha:[.79,0],plastico:[.44,.015],tinta:[.59,.025],mineral:[.88,.01],madeira:[.64,0],tecido:[.96,0]}
function finishType(material,category,id){
 const {r,g,b}=material.color
 if(material.vertexColors){
   if(category==='animais'||material.name==='animal72')return 'pelagem'
   if(category==='vegetacao'||category==='arvores')return 'folhagem'
   if(material.metalness>.4)return 'inox'
   if(material.name==='v72_liso')return 'louca'
   if(material.name==='v72_papelao')return 'papel'
   if(material.name==='v72_comida')return 'alimento'
   if(material.metalness>.05)return 'verniz'
   return 'borracha'
 }
 if(material.name==='metal')return 'inox'
 if(material.name==='tecido')return 'tecidoFino'
 if(material.name==='plastico')return 'plastico'
 const saturation=Math.max(r,g,b)-Math.min(r,g,b)
 if(/arvores|vegetacao|natureza/.test(category))return g>r?'folha':'madeira'
 if(/almofada|roupa|cortina|cama_|tapete|sofa/.test(id))return 'tecido'
 if(/pedra|areia|asfalto|piso|concreto|terra|rocha/.test(id))return 'mineral'
 if(/madeira|banco_praca/.test(id))return 'madeira'
 if(/prato|louca|azulejo|pia_|vaso_|xicara/.test(id))return 'ceramica'
 if(saturation<.09&&r>.039&&r<.77&&/veiculo|maquina|ferrament|industr|transporte|eletro|metal|mecan|construcao/.test(category+' '+id))return 'metal'
 if(/veiculo|eletro|alimento|brinquedo|transporte/.test(category))return 'plastico'
 return 'tinta'
}
function paint(original,type){
 let pool=finishes.get(original)
 if(!pool){pool=new Map();finishes.set(original,pool)}
 if(!pool.has(type)){
   const m=original.clone()
   ;[m.roughness,m.metalness]=profiles[type]
   m.name='V8 · '+type
   if(COMPARTILHADOS.has(original))compartilhar(m)
   pool.set(type,m)
 }
 return pool.get(type)
}
export function finishScenery(root,id,category,model=false){
 if(!model){
   const optics=finishOptics(root,id)
   if(optics)return root.userData.art8=optics
 }
 const stats={model,finishes:0}
 root.traverse(o=>{
   if(o!==root&&o.userData.art8)return
   const m=o.material,g=o.geometry
   if(!o.isMesh||!g||o.morphTargetInfluences||Array.isArray(m)||!m?.isMeshStandardMaterial||
      m.transparent||m.opacity!==1||m.map||m.normalMap||m.roughnessMap||m.metalnessMap||m.emissiveMap||m.alphaMap||m.aoMap||m.bumpMap||m.displacementMap||m.lightMap||
      m.userData.dinamico||o.userData.naoFundir||m.emissive.getHex()!==0)return
   if(!model&&!m.name.startsWith('V8 · ')&&(m.vertexColors||['tecido','metal','plastico'].includes(m.name)||(!m.name&&m.roughness===.85&&m.metalness===0))){
     o.material=paint(m,finishType(m,category,id))
     stats.finishes++
   }
 })
 root.userData.art8=stats
 return stats
}

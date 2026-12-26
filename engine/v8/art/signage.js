import {FONTE} from '../../escritas.js'
import {placaTexto} from '../../../assets/scenery/texto.js'
import {geometriaTexto,suportaTexto} from './alphabet.js'
import {Color,Mesh,MeshStandardMaterial} from 'three'

// Letreiros em malha pelo alfabeto vetorial. A geometria e a tinta são compartilhadas pelo estúdio da cena,
// então entram no mesmo lote estático das outras peças. Só caracteres fora do alfabeto voltam à textura.
const editions=new WeakMap()
export function printMark(studio,parent,word,color,x,y,z,w,h=w*1.82/Math.max(3,word.length)){
 if(!word.trim()||!(w>0&&h>0))throw Error('Letreiro sem texto ou tamanho')
 const ink='#'+new Color(color).getHexString()
 let cache=editions.get(studio)
 if(!cache){cache=new Map();editions.set(studio,cache)}
 const reuse=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)}
 let mesh
 if(suportaTexto(word)){
   const tinta=new Color(color)
   mesh=new Mesh(
     reuse(JSON.stringify([word,w,h]),()=>geometriaTexto(word,{w:w*.96,h:h*.72,relevo:h>.5?Math.min(.05,h*.06):0,passos:h>.2?4:2})),
     reuse(ink,()=>new MeshStandardMaterial({color:tinta,emissive:tinta,emissiveIntensity:.22,roughness:.58})))
   parent.add(mesh)
 }else{
   const key=JSON.stringify([word,ink,w,h])
   const copy=cache.get(key)
   mesh=copy?copy.clone():placaTexto(parent,word,w,h,{cor:ink,fonte:'900 {s}px '+FONTE,ajustar:true,resolucao:w>=4?2048:512})
   if(copy)parent.add(mesh);else cache.set(key,mesh)
   mesh.material.depthWrite=false
 }
 mesh.name='cidade:letreiro:'+word
 mesh.castShadow=false
 mesh.userData.semSombra=true
 mesh.position.set(x,y,z)
 return mesh
}

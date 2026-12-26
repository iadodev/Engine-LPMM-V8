// V8: casas, prédios, lojas e rochas das famílias da V5, com geometria própria. Só na versão 8.
// userData.pegadasV7 lista os colisores no formato que caminhos.js e a física já leem.
import {Box3} from 'three'
import {MODELOS_V8} from './kit.js'
import {MEMBROS_V5} from './v5_familias.js'
import {studio} from '../../engine/v8/mesh.js'
import {casa,predio,loja} from '../../engine/v8/art/dwellings.js'
import {rocha} from '../../engine/v8/art/stone.js'

export function montar(g,p,construir){
  const s=studio(g,true),r=s.group(g),k=p.escala??1,solidos=[]
  construir(s,r,solidos)
  r.scale.setScalar(k)
  s.finish()
  if(!solidos.length)return
  // O volume declarado é aproximado; o colisor nunca passa da silhueta real.
  const {min,max}=new Box3().setFromObject(g,true),corta=(c,t,e)=>[Math.max((c-t/2)*k,min[e]),Math.min((c+t/2)*k,max[e])]
  g.userData.pegadasV7=solidos.map(({p:[x,y,z],size:[w,h,d]},i)=>{
    const [x0,x1]=corta(x,w,'x'),[y0,y1]=corta(y,h,'y'),[z0,z1]=corta(z,d,'z')
    return {x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,y0,y1,nome:'volume'+i}
  })
}
const partes=id=>id.split('_')
const FAMILIAS={
  casa:(id,m,i)=>(g,p)=>montar(g,p,(s,r,c)=>casa(s,r,{estilo:partes(id)[1],cor:p.cor,indice:i%8},c)),
  predio:(id,m,i)=>(g,p)=>montar(g,p,(s,r,c)=>predio(s,r,{estilo:partes(id)[1],cor:p.cor,indice:i%7},c)),
  loja:(id,m,i)=>(g,p)=>montar(g,p,(s,r,c)=>loja(s,r,{tipo:id.slice(5),texto:m.texto,cor:p.cor,destaque:m.destaque,indice:i,aberta:p.portaAberta?1:0},c)),
  rocha:(id,m)=>(g,p)=>montar(g,p,(s,r,c)=>rocha(s,r,{forma:partes(id)[1],tipo:partes(id)[2],cor:p.cor,c2:m.c2},c))
}
export const IDS_EDIFICIOS_V8=[]
for(const [familia,criar] of Object.entries(FAMILIAS))Object.entries(MEMBROS_V5[familia]).forEach(([id,m],i)=>{
  MODELOS_V8[id]=criar(id,m,i);IDS_EDIFICIOS_V8.push(id)
})

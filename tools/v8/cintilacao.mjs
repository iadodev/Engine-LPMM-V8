// Procura faces coplanares de cores diferentes, viradas para o mesmo lado e sobrepostas: a causa da cintilação.
// node tools/v8/cintilacao.mjs [cidade|modelos|biblioteca] [--min 0.002] [--lista 40]
import fs from 'node:fs'
import {Mesh,Box3,Vector3,Raycaster,DoubleSide} from 'three'
import {group,studio} from '../../engine/v8/mesh.js'
import {paresCoplanares,visivel} from '../../assets/scenery/desempate72.js'
const op=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:+process.argv[i+1]}
const cor=m=>{const x=[].concat(m.material)[0];return x.color.getHexString()+'/'+x.opacity+'/'+(x.emissiveIntensity&&x.emissive?.getHexString())}
// Até 3 em 255 por canal ninguém vê a troca (faixas do céu).
const igual=(a,b)=>cor(a)===cor(b)||cor(a).slice(6)===cor(b).slice(6)&&[0,2,4].every(i=>Math.abs(parseInt(cor(a).slice(i,i+2),16)-parseInt(cor(b).slice(i,i+2),16))<=3)
const LADO=8,raio=new Raycaster(),caixaDe=m=>new Box3().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
const dentro=(m,p)=>{
  if(!caixaDe(m).containsPoint(p))return false
  const mat=[].concat(m.material)[0],lado=mat.side
  mat.side=DoubleSide
  // Direção oblíqua: evita acertar arestas. Número ímpar de faces atravessadas = ponto dentro do sólido.
  raio.set(p,new Vector3(.3713,.8567,.3581).normalize())
  const n=new Set(raio.intersectObject(m,false).map(h=>h.distance.toFixed(5))).size
  mat.side=lado
  return n%2===1
}
// Pontos da sobreposição, 4 mm à frente da face, precisam estar fora de todo sólido. Fundo encostado no chão não conta, em qualquer altura de terreno.
function exposto({n,d,si},a,b,lista,todas){
  const c=caixaDe(a).intersect(caixaDe(b))
  if(c.isEmpty())return false
  const tam=c.getSize(new Vector3()),ponto=new Vector3()
  return [[.5,.5,.5],[.15,.15,.15],[.85,.85,.85],[.15,.5,.85],[.85,.5,.15]].some(f=>{
    ponto.set(c.min.x+tam.x*f[0],c.min.y+tam.y*f[1],c.min.z+tam.z*f[2])
    ponto.addScaledVector(n,d-ponto.dot(n)+si*.004)
    if(n.y*si<-.5){
      if(ponto.y<.3)return false
      raio.set(ponto,new Vector3(0,-1,0));raio.far=.3
      const chao=todas.filter(([m,x])=>m!==a&&m!==b&&ponto.x>=x.min.x&&ponto.x<=x.max.x&&ponto.z>=x.min.z&&ponto.z<=x.max.z&&x.max.y>ponto.y-.3&&x.min.y<=ponto.y).map(([m])=>m),bate=raio.intersectObjects(chao,false).length;raio.far=Infinity
      if(bate)return false
    }
    return !lista.some(m=>m!==a&&m!==b&&dentro(m,ponto))
  })
}
export function cintilacoes(raiz,min=.002){
  raiz.updateMatrixWorld(true)
  // Quadras de 8 m limitam a memória. Uma malha grande entra em todas as quadras que toca.
  // shortcut: ignora malhas com mais de 120 triângulos (folhagem e curvas), rever se algum piso plano for tão denso.
  const quadras=new Map(),caixa=new Box3(),todas=[];let total=0
  raiz.traverse(o=>{
    if(!(o instanceof Mesh)||o.isInstancedMesh||!visivel(o)||Math.min(Math.abs(o.scale.x),Math.abs(o.scale.y),Math.abs(o.scale.z))<=.001)return
    o.geometry.boundingBox??o.geometry.computeBoundingBox();todas.push([o,caixaDe(o)])
    // Vidro não grava profundidade: a ordem de desenho resolve, sem piscar.
    if([].concat(o.material)[0].opacity<1||(o.geometry.index?.count??o.geometry.attributes.position.count)>360)return
    caixa.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);total++
    for(let x=Math.floor(caixa.min.x/LADO);x<=Math.floor(caixa.max.x/LADO);x++)for(let z=Math.floor(caixa.min.z/LADO);z<=Math.floor(caixa.max.z/LADO);z++){
      const k=x+','+z;(quadras.get(k)??quadras.set(k,[]).get(k)).push(o)
    }
  })
  const pares=new Map()
  for(const lista of quadras.values())for(const p of paresCoplanares(lista,{maxTri:4e6})){
    const a=lista[p.i],b=lista[p.j]
    if(p.ar<=min||igual(a,b))continue
    if(![...p.planos.values()].some(q=>exposto(q,a,b,lista,todas)))continue
    pares.set(a.id+'|'+b.id,{ar:+p.ar.toFixed(4),onde:p.onde.map(v=>+v.toFixed(2)),cores:[cor(a).slice(0,6),cor(b).slice(0,6)],
      nome:caminho(a)+' × '+caminho(b),n:[...p.planos.values()][0].n.toArray().map(v=>+v.toFixed(1)).join(',')})
  }
  return {malhas:total,pares:[...pares.values()].sort((a,b)=>b.ar-a.ar)}
}
function caminho(o){const l=[];for(let x=o;x;x=x.parent)if(x.name)l.unshift(x.name);return l.slice(-2).join('>')}
if(process.argv[1]?.endsWith('cintilacao.mjs')){
  const alvo=process.argv[2]??'cidade',min=op('min',.002),rel={}
  const inicio=performance.now()
  if(alvo==='cidade'){
    const {district}=await import('../../engine/v8/city.js')
    const g=group(),s=studio(g,false)
    district(s,g,{seed:314,cinematic:true,extended:true,traffic:false,interiors:true},[])
    s.finish()(0,0)
    rel.cidade=cintilacoes(g,min)
  }else if(alvo==='modelos'){
    const {catalog}=await import('../../engine/v8/catalog.js')
    for(const id of Object.keys(catalog)){
      try{const g=group(),s=studio(g,false);catalog[id](s,g,{duration:4});s.finish()(0,0);rel[id]=cintilacoes(g,min)}catch(e){rel[id]={erro:e.message,pares:[]}}
    }
  }else{
    const {definirVersaoCenario,MODELOS_V8,makeScenery}=await import('../../assets/scenery/kit.js');await import('../../assets/index.js')
    definirVersaoCenario(8)
    for(const id of Object.keys(MODELOS_V8))rel[id]=cintilacoes(makeScenery(id),min)
  }
  const total=Object.values(rel).reduce((n,r)=>n+r.pares.length,0)
  fs.mkdirSync('benchmarks/conclusao',{recursive:true})
  fs.writeFileSync('benchmarks/conclusao/cintilacao-'+alvo+'.json',JSON.stringify(rel,null,1))
  console.log(alvo,'pares coplanares de cores diferentes:',total,((performance.now()-inicio)/1000).toFixed(1)+'s')
  const padroes=new Map()
  for(const [id,r] of Object.entries(rel)){
    if(r.erro)console.log(id,'ERRO',r.erro)
    for(const p of r.pares){const k=[...p.cores,p.n,p.ar.toFixed(3)].join(' ');const x=padroes.get(k)??padroes.set(k,{id,...p,dir:p.n+" ",n:0}).get(k);x.n++}
  }
  for(const p of [...padroes.values()].sort((a,b)=>b.ar*b.n-a.ar*a.n).slice(0,op('lista',40)))console.log(`${p.id} ${p.n}x ${p.ar}m² ${p.onde} n=${p.dir??''}${p.cores} ${p.nome}`)
}

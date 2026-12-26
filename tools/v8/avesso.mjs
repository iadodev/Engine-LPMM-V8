// Procura faces do avesso: grandes, visíveis só por trás. O motor não desenha a face vista por trás, então ali aparece um buraco.
// node tools/v8/avesso.mjs [modelos [1/3]|biblioteca|1/3|id,id2]
import {Vector3,DoubleSide,BackSide} from 'three'
import {visivel} from '../../assets/scenery/desempate72.js'
const RAIOS=Array.from({length:14},(_,i)=>{const z=.25+.72*(i+.5)/14,r=Math.sqrt(1-z*z),a=i*2.39996;return [r*Math.cos(a),r*Math.sin(a),z]}) // meia esfera em volta da normal
// Caixas em árvore sobre os triângulos: sem ela cada raio olhava milhões deles. Cada item de ix é o começo de um triângulo em T.
function arvore(T,caixa){
  const ix=new Int32Array(T.length/9).map((_,i)=>i*9)
  const no=(a,b,cel,fundo)=>{
    if(b-a>12&&fundo<48){
      const X=cel[3]-cel[0],Y=cel[4]-cel[1],Z=cel[5]-cel[2],e=X>Y&&X>Z?0:Y>Z?1:2,meio=(cel[e]+cel[e+3])/2
      let m=a;for(let i=a;i<b;i++){const k=ix[i];if(T[k+e]+(T[k+3+e]+T[k+6+e])/3<meio){ix[i]=ix[m];ix[m++]=k}}
      const A=cel.slice(),B=cel.slice();A[e+3]=meio;B[e]=meio
      if(m===a||m===b)return no(a,b,m===a?B:A,fundo+1)
      const f=no(a,m,A,fundo+1),g=no(m,b,B,fundo+1)
      return {c:f.c.map((v,i)=>i<3?Math.min(v,g.c[i]):Math.max(v,g.c[i])),f,g}
    }
    const c=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
    for(let i=a;i<b;i++)for(let k=ix[i],e=0;e<3;e++){const p=T[k+e],q=p+T[k+3+e],r=p+T[k+6+e];c[e]=Math.min(c[e],p,q,r);c[e+3]=Math.max(c[e+3],p,q,r)}
    return {c,a,b}
  }
  return {raiz:no(0,ix.length,caixa,0),ix}
}
export function doAvesso(raiz,{minimo=.012}={}){
  raiz.updateMatrixWorld(true)
  const malhas=[],cand=[],a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3();let soma=0
  raiz.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!visivel(o))return
    const m=[].concat(o.material)[0]
    if(m.visible===false||m.transparent&&m.opacity<.6)return
    const total=(o.geometry.index??o.geometry.attributes.position).count/3
    malhas.push({o,m,total,de:soma*9});soma+=total
  })
  const T=new Float64Array(soma*9),caixa=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
  // Cada vértice é levado ao mundo uma vez só: as cenas grandes têm milhões de triângulos.
  for(const {o,total,de} of malhas){
    const p=o.geometry.attributes.position,ix=o.geometry.index,V=new Float64Array(p.count*3)
    for(let i=0;i<p.count;i++)a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray(V,i*3)
    for(let t=0,k=de;t<total;t++,k+=9){
      const i=(ix?ix.getX(t*3):t*3)*3,j=(ix?ix.getX(t*3+1):t*3+1)*3,l=(ix?ix.getX(t*3+2):t*3+2)*3
      for(let e=0;e<3;e++){
        const x=V[i+e],y=V[j+e],z=V[l+e];T[k+e]=x;T[k+3+e]=y-x;T[k+6+e]=z-x
        const m0=Math.min(x,y,z),m1=Math.max(x,y,z);if(m0<caixa[e])caixa[e]=m0;if(m1>caixa[e+3])caixa[e+3]=m1
      }
    }
  }
  const X=caixa[3]-caixa[0],Y=caixa[4]-caixa[1],Z=caixa[5]-caixa[2],face=Math.max(X*Y,Y*Z,X*Z),chao=caixa[1]+.004,eps=1e-3*Math.max(X,Y,Z)
  for(const {o,m,total,de} of malhas){
    if(m.side===DoubleSide)continue
    const vira=Math.sign(o.matrixWorld.determinant())*(m.side===BackSide?-1:1)
    for(let t=0,k=de;t<total;t++,k+=9){
      n.crossVectors(b.fromArray(T,k+3),c.fromArray(T,k+6));const ar=n.length()/2
      if(ar>1e-6&&ar>face*minimo/6)cand.push({ar,k,n:n.clone().normalize().multiplyScalar(vira||1),m:a.fromArray(T,k).addScaledVector(b.add(c),1/3).clone(),nome:o.name||o.parent?.name||'',cor:m.color?.getHexString?.()})
    }
  }
  let arv
  // Livre: o raio sai do modelo sem bater em nada, nem no chão. Com `perto`, só importa o que está a menos disso (o outro lado de uma chapa fina).
  const livre=(o,d,perto=0,eu=-1)=>{
    if(!perto&&d.y<0&&o.y+d.y*(o.y-chao)/-d.y<=chao+1e-9&&o.y-chao<Math.max(X,Y,Z)*2)return false
    arv??=arvore(T,caixa.slice())
    const ix=1/(d.x||1e-12),iy=1/(d.y||1e-12),iz=1/(d.z||1e-12),ate=perto||Infinity,pilha=[arv.raiz]
    while(pilha.length){
      const no=pilha.pop(),q=no.c
      let l=(q[0]-eps-o.x)*ix,h=(q[3]+eps-o.x)*ix,de=Math.min(l,h),para=Math.max(l,h)
      l=(q[1]-eps-o.y)*iy;h=(q[4]+eps-o.y)*iy;de=Math.max(de,Math.min(l,h));para=Math.min(para,Math.max(l,h))
      l=(q[2]-eps-o.z)*iz;h=(q[5]+eps-o.z)*iz;de=Math.max(de,Math.min(l,h));para=Math.min(para,Math.max(l,h))
      if(de>para||para<-1e-6||de>ate)continue
      if(no.f){pilha.push(no.f,no.g);continue}
      for(let i=no.a;i<no.b;i++){
        const k=arv.ix[i]
        if(k===eu)continue
        const e1x=T[k+3],e1y=T[k+4],e1z=T[k+5],e2x=T[k+6],e2y=T[k+7],e2z=T[k+8]
        const px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz
        if(Math.abs(det)<1e-12)continue
        const tx=o.x-T[k],ty=o.y-T[k+1],tz=o.z-T[k+2],u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue
        const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d.x*qx+d.y*qy+d.z*qz)/det;if(v<0||u+v>1)continue
        const s=(e2x*qx+e2y*qy+e2z*qz)/det;if(perto?s>-1e-6&&s<perto:s>eps*.5)return false
      }
    }
    return true
  }
  const u=new Vector3(),w=new Vector3(),d=new Vector3(),o=new Vector3()
  const aberto=(f,s)=>{let k=0;n.copy(f.n).multiplyScalar(s);u.set(Math.abs(n.y)<.9?0:1,Math.abs(n.y)<.9?1:0,0).cross(n).normalize();w.crossVectors(n,u);o.copy(f.m).addScaledVector(n,eps)
    for(const [i,j,h] of RAIOS)if(livre(o,d.set(0,0,0).addScaledVector(u,i).addScaledVector(w,j).addScaledVector(n,h)))k++;return k/RAIOS.length}
  const ruins=cand.filter(f=>f.ar>face*minimo/6).sort((p,q)=>q.ar-p.ar).slice(0,140).filter(f=>livre(f.m,d.copy(f.n).negate(),4*eps,f.k)&&aberto(f,-1)>=.5&&aberto(f,1)<=.08),area=ruins.reduce((s,f)=>s+f.ar,0)
  return area>face*minimo?{area:+(area/face).toFixed(3),faces:ruins.length,onde:ruins[0].m.toArray().map(v=>+v.toFixed(2)),n:ruins[0].n.toArray().map(v=>+v.toFixed(1)).join(','),cor:ruins[0].cor,nome:ruins[0].nome}:null
}
if(process.argv[1]?.endsWith('avesso.mjs')){
  const alvo=process.argv[2]??'biblioteca',parte=(process.argv[3]??alvo).match(/^(\d)\/(\d)$/),achados=[];let vistos=0
  const naParte=(_,i)=>!parte||i%parte[2]===parte[1]-1
  const ver=(id,g)=>{vistos++;const r=doAvesso(g);if(r)achados.push({id,...r})}
  if(alvo==='modelos'){
    const {catalog}=await import('../../engine/v8/catalog.js'),{group,studio}=await import('../../engine/v8/mesh.js')
    for(const id of Object.keys(catalog).filter(naParte)){if(/^(district|city|fishingVillage)$/.test(id))continue;const g=group();g.name=id;try{const s=studio(g,false);catalog[id](s,g,{id:'x',model:id,at:[0,0,0]});s.finish()(.5,.2)}catch(e){console.log('pulei',id,e.message.slice(0,80));continue}ver(id,g)}
  }else{
    const {makeScenery}=await import('../../assets/index.js'),{MODELOS_V8,definirVersaoCenario}=await import('../../assets/scenery/kit.js');definirVersaoCenario(8)
    const ids=/^(biblioteca|\d\/\d)$/.test(alvo)?Object.keys(MODELOS_V8).filter(naParte):alvo.split(',')
    for(const id of ids)ver(id,makeScenery(id))
  }
  achados.sort((a,b)=>b.area-a.area)
  for(const a of achados.slice(0,60))console.log(a.id,'área',a.area,'faces',a.faces,'em',a.onde.join(' '),'normal',a.n,'cor',a.cor,a.nome)
  console.log(vistos+' vistos, '+achados.length+' com face do avesso em '+Math.round(process.uptime())+' s');process.exit(achados.length?1:0)
}

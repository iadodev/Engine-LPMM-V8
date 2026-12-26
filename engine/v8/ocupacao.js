import {Box3,Triangle,Vector3} from 'three'
// Onde o palco da V8 já tem chão, móvel ou máquina. Os detalhes automáticos usam isto para não atravessar nada.
// Cada triângulo parado pinta as casas de 50 cm que cobre, visto de cima.
const lado=.5,alcance=60,n=alcance*2/lado
export function ocupacao(cena){
  const palco=cena.grp.getObjectByName('LPMM-8')
  if(!palco)return null
  palco.updateMatrixWorld(true)
  const casas=new Uint8Array(n*n),v=[new Vector3(),new Vector3(),new Vector3()],casa=x=>Math.floor((x+alcance)/lado)
  const pinta=(x0,x1,z0,z1)=>{
    for(let j=Math.max(0,casa(z0));j<=Math.min(n-1,casa(z1));j++)for(let i=Math.max(0,casa(x0));i<=Math.min(n-1,casa(x1));i++)casas[j*n+i]=1
  }
  // shortcut: usa a caixa do triângulo, não o contorno; um triângulo enorme e inclinado bloqueia um pouco a mais
  palco.traverse(o=>{
    if(!o.isMesh||!o.visible)return
    const p=o.geometry.attributes.position,ix=o.geometry.index,total=ix?ix.count:p.count
    for(let k=0;k<total;k+=3){
      v.forEach((q,m)=>q.fromBufferAttribute(p,ix?ix.getX(k+m):k+m).applyMatrix4(o.matrixWorld))
      if(Math.max(v[0].y,v[1].y,v[2].y)<-.3)continue // enterrado
      pinta(Math.min(v[0].x,v[1].x,v[2].x),Math.max(v[0].x,v[1].x,v[2].x),Math.min(v[0].z,v[1].z,v[2].z),Math.max(v[0].z,v[1].z,v[2].z))
    }
  })
  // quem anda ou voa reserva o trajeto inteiro
  const dur=cena.def.fim-cena.def.inicio
  for(const onde of cena.targets8?.values()??[])for(let k=0;k<=12;k++){const [x,,z]=onde(dur*k/12);pinta(x-2,x+2,z-2,z+2)}
  return (x,z,r=0)=>{
    for(let j=Math.max(0,casa(z-r));j<=Math.min(n-1,casa(z+r));j++)for(let i=Math.max(0,casa(x-r));i<=Math.min(n-1,casa(x+r));i++)if(casas[j*n+i])return true
    return false
  }
}
// O que barra uma pessoa em volta de cada caminho: paredes, móveis e máquinas do palco entre o joelho e o ombro.
// caminhos: listas de pontos [x,y,z] por onde alguém passa. fundo: cenário aberto, para muro, degrau e barranco fundidos no terreno. Devolve faixas de 20 cm no formato das pegadas de caminhos.js.
export function paredes8(cena,caminhos,fundo=null){
  const palco=cena.grp.getObjectByName('LPMM-8'),c=.2,folga=2,saida=[]
  if(!palco&&!fundo||!caminhos.length)return saida
  palco?.updateMatrixWorld(true)
  const areas=caminhos.map(pts=>{
    const b=new Box3().setFromPoints(pts.map(p=>new Vector3(...p))),y=pts[0][1]
    const x0=Math.floor((b.min.x-folga)/c),z0=Math.floor((b.min.z-folga)/c),nx=Math.ceil((b.max.x+folga)/c)-x0+1,nz=Math.ceil((b.max.z+folga)/c)-z0+1
    return {x0,z0,nx,nz,y,casas:new Uint8Array(nx*nz)}
  })
  const tri=new Triangle(),caixa=new Box3(),p=new Vector3(),q=new Vector3(),anda=new Set()
  const dur=cena.def.fim-cena.def.inicio
  for(const [nome,onde] of cena.targets8??[]){const a=onde(0),b=onde(dur);if(Math.hypot(a[0]-b[0],a[2]-b[2])>.1)anda.add(nome)} // veículo em movimento não é parede
  const visita=o=>{
    if(!o.visible||anda.has(o.name))return
    if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position){
      const pos=o.geometry.attributes.position,ix=o.geometry.index,total=ix?ix.count:pos.count
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
      caixa.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
      const alvos=areas.filter(a=>caixa.min.y<a.y+1.4&&caixa.max.y>a.y+.35&&caixa.min.x<(a.x0+a.nx)*c&&caixa.max.x>a.x0*c&&caixa.min.z<(a.z0+a.nz)*c&&caixa.max.z>a.z0*c)
      if(alvos.length)for(let k=0;k<total;k+=3){
        const v=[tri.a,tri.b,tri.c].map((w,m)=>w.fromBufferAttribute(pos,ix?ix.getX(k+m):k+m).applyMatrix4(o.matrixWorld))
        const lo=e=>Math.min(v[0][e],v[1][e],v[2][e]),hi=e=>Math.max(v[0][e],v[1][e],v[2][e])
        for(const a of alvos){
          if(lo('y')>a.y+1.4||hi('y')<a.y+.35)continue
          const i0=Math.max(0,Math.round(lo('x')/c)-a.x0),i1=Math.min(a.nx-1,Math.round(hi('x')/c)-a.x0),j0=Math.max(0,Math.round(lo('z')/c)-a.z0),j1=Math.min(a.nz-1,Math.round(hi('z')/c)-a.z0)
          for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
            if(a.casas[j*a.nx+i])continue
            for(const h of [.45,.85,1.25])if(tri.closestPointToPoint(p.set((a.x0+i)*c,a.y+h,(a.z0+j)*c),q).distanceTo(p)<.21){a.casas[j*a.nx+i]=1;break}
          }
        }
      }
    }
    for(const f of o.children)visita(f)
  }
  if(palco)visita(palco)
  if(fundo)visita(fundo)
  for(const a of areas)for(let j=0;j<a.nz;j++)for(let i=0;i<a.nx;i++){
    if(!a.casas[j*a.nx+i])continue
    let f=i;while(f+1<a.nx&&a.casas[j*a.nx+f+1])f++
    saida.push({x:(a.x0+(i+f)/2)*c,z:(a.z0+j)*c,hx:(f-i)*c/2+.03,hz:.03,c:1,s:0,y0:a.y+.3,y1:a.y+1.5,tipo:'palco',nome:'palco'})
    i=f
  }
  return saida
}
// Peças pequenas do palco contam como assunto: nada na frente nem colado nelas.
export function pecas(cena){
  return (cena.caixas8??[]).flatMap(caixa=>{
    const t=caixa.getSize(new Vector3()),c=caixa.getCenter(new Vector3())
    return caixa.isEmpty()||Math.max(t.x,t.z)>8?[]:[{tipo:'objeto',pos0:[c.x,caixa.min.y,c.z],tamanho:t.toArray(),def:{}}]
  })
}
export const medir=g=>{g.updateWorldMatrix(true,true);return new Box3().setFromObject(g)}

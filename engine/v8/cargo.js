// Obstáculos locais alinhados aos eixos. Minkowski inclui as alças e a base da caixa.
const axes=['x','y','z']
export function barriers(items){
  if(!Array.isArray(items))throw Error('Obstáculos do guincho devem formar uma lista')
  return items.map(({id,p,size},index)=>{
    if(![p,size].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))||size.some(v=>v<=0))
      throw Error('Obstáculo inválido no guincho '+index)
    const interval=(below,above)=>p.map((v,i)=>[v-.5*size[i]-above[i],v+.5*size[i]+below[i]])
    const r=[.022,.022,.022]
    return {id:id??index,box:interval([.432,.7635,.434],[.432,.075,.434]),line:interval(r,r)}
  })
}
function hit(from,to,bounds){
  let enter=-Infinity,exit=Infinity,axis,side
  for(let i=0;i<3;i++){
    const k=axes[i],[lo,hi]=bounds[i],v=to[k]-from[k]
    if(Math.abs(v)<1e-12){
      if(from[k]<=lo||from[k]>=hi)return
      continue
    }
    const edge=v>0?lo:hi,t=(edge-from[k])/v
    if(t>enter){enter=t;axis=k;side=edge-Math.sign(v)*1e-6}
    exit=Math.min(exit,((v>0?hi:lo)-from[k])/v)
    if(exit<enter)return
  }
  if(exit<=1e-10||enter>1)return
  return {enter,axis,side}
}
export function constrain(from,to,anchor,obstacles,length){
  for(let pass=0;pass<8;pass++){
    let nearest
    for(const obstacle of obstacles){
      const contact=hit(from,to,obstacle.box)
      if(!contact)continue
      if(contact.enter< -1e-9)throw Error('Carga começa dentro do obstáculo '+obstacle.id)
      if(!nearest||contact.enter<nearest.enter)nearest=contact
    }
    if(!nearest)break
    if(pass===7)throw Error('Sem trajetória livre para a carga')
    to[nearest.axis]=nearest.side
    const dist=to.distanceTo(anchor)
    if(dist>length)to.lerp(anchor,1-length/dist)
  }
  for(const wall of obstacles)if(hit(anchor,to,wall.line))throw Error('Cabo bloqueado por '+wall.id+' — ajuste a rota ou use um ponto de passagem')
}
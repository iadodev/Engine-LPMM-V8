// Interpolação cúbica monótona por componente. A inclinação usa o intervalo de tempo real.
// Inverter um eixo zera a derivada, impedindo a câmera de ultrapassar um extremo.
export function interpolator(keys){
  if(!Array.isArray(keys)||keys.length<2)throw Error('A câmera precisa de duas chaves')
  for(const [i,k] of keys.entries()){
    if(!Number.isFinite(k.t)||i&&k.t<=keys[i-1].t||!Array.isArray(k.pos)||k.pos.length!==3||!k.pos.every(Number.isFinite))
      throw Error('Chave de câmera inválida '+i)
  }
  function tangent(i,d){
    if(!i||i===keys.length-1)return 0
    const a=keys[i-1],b=keys[i],c=keys[i+1],h=b.t-a.t,l=c.t-b.t
    const left=(b.pos[d]-a.pos[d])/h,right=(c.pos[d]-b.pos[d])/l
    if(left*right<=0)return 0
    return 3*(h+l)/((2*l+h)/left+(l+2*h)/right)
  }
  const rates=keys.map((k,i)=>k.pos.map((_,d)=>tangent(i,d)))
  return t=>{
    if(!Number.isFinite(t))throw Error('Tempo de câmera não finito')
    let i=0
    while(i+2<keys.length&&t>keys[i+1].t)i++
    const a=keys[i],b=keys[i+1],h=b.t-a.t,u=Math.max(0,Math.min(1,(t-a.t)/h))
    return a.pos.map((x,d)=>x+(b.pos[d]-x)*u*u*(3-2*u)
       +h*u*(1-u)*((1-u)*rates[i][d]-u*rates[i+1][d]))
  }
}

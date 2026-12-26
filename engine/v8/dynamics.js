// Integra uma única vez. Reproduzir ou buscar um instante não altera o histórico.
export function fixedTrack(seconds,initial,step,hz=120){
  if(!Number.isFinite(seconds)||seconds<=0||seconds>180||!Number.isInteger(hz)||hz<1||hz>480)throw Error('Duração ou frequência inválida')
  const keys=Object.keys(initial),n=keys.length,last=Math.ceil(seconds*hz)
  const samples=new Float64Array((last+1)*n)
  let state={...initial}
  for(let frame=0;frame<=last;frame++){
    if(frame)state=step(state,(frame-1)/hz,1/hz)
    for(let j=0;j<n;j++){
      const v=state[keys[j]]
      if(!Number.isFinite(v))throw Error('Estado inválido em '+frame/hz+'s, campo '+keys[j])
      samples[frame*n+j]=v
    }
  }
  return time=>{
    if(!Number.isFinite(time))throw Error('Tempo de simulação inválido')
    const q=Math.max(0,Math.min(seconds,time))*hz,i=Math.min(last-1,Math.floor(q)),u=q-i
    const value={}
    for(let j=0;j<n;j++){
      const a=samples[n*i+j],b=samples[n*(i+1)+j]
      value[keys[j]]=a+(b-a)*u
    }
    return value
  }
}
export function controlsAt(keys,duration,ranges){
  if(!Array.isArray(keys)||keys[0]?.time!==0)throw Error('Informe o controle inicial em zero')
  let prev=-1
  for(const k of keys){
    if(!Number.isFinite(k.time)||k.time<=prev||k.time>duration)throw Error('Sequência de comandos inválida')
    for(const [name,v] of Object.entries(k)){
      if(name==='time')continue
      const range=ranges[name]
      if(!Array.isArray(range)||!Number.isFinite(v)||v<range[0]||v>range[1])throw Error('Controle fora da faixa '+name)
    }
    prev=k.time
  }
  return t=>{
    let p=0,q=keys.length
    while(q-p>1){const m=(p+q)>>1;if(keys[m].time<=t)p=m;else q=m}
    return keys[p]
  }
}

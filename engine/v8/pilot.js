import {fixedWing,rotorcraft,aircraftPose} from './aerodynamics.js'

// Projeta no referencial horizontal uma caixa que gira em Z (pitch) e X (roll).
// Mantém a envoltória das atitudes do plano para o CCD com guinada variável.
function flightEnvelope(path,seconds,bounds){
  // Cada par descreve o centro e os semieixos de uma parte, em metros.
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n)
  for(let i=0;i<=Math.ceil(seconds*240);i++){
    const {roll:r,pitch:p}=path(i/240)
    const a=Math.cos(r),b=Math.sin(r),c=Math.cos(p),d=Math.sin(p)
    for(const [[cx,cy,cz],[x,y,z]] of bounds){
      const h=Math.abs(a)*y+Math.abs(b)*z
      const center=[cx*c-(cy*a-cz*b)*d,cx*d+(cy*a-cz*b)*c,cy*b+cz*a]
      const extent=[x*Math.abs(c)+h*Math.abs(d),x*Math.abs(d)+h*Math.abs(c),z*Math.abs(a)+y*Math.abs(b)]
      for(let k=0;k<3;k++){
        lo[k]=Math.min(lo[k],center[k]-extent[k])
        hi[k]=Math.max(hi[k],center[k]+extent[k])
      }
    }
  }
  return {size:hi.map((v,i)=>v-lo[i]+.006),offset:hi.map((v,i)=>(v+lo[i])/2)}
}
export function pilot(s,frame,options,half,kind='wing'){
  const flight=options.flight??{}
  const duration=options.duration??flight.duration??5
  if(!flight||typeof flight!=='object'||Array.isArray(flight))throw Error('Comandos de voo inválidos')
  const desired=(kind==='rotor'?rotorcraft:fixedWing)({...flight,duration})
  const parts=kind==='rotor'?[
    [[0,1.71,0],[4.976,.236,4.976]], // disco principal
    [[-.99,1.621,0],[1.4,.382,.37]],
    [[.211,.123,0],[2.433,1.29,1.179]], // cabine
    [[.12,-1.178,0],[1.912,.314,1.154]], // patins
    [[-4.096,1.139,0],[2.456,1.102,1.312]] // cauda
  ]:kind==='sea'?[
    [[-.606,.15,0],[3.302,1.454,1.978]],
    [[.611,1.123,0],[1.008,.338,5.558]],
    [[.24,-1.05,0],[2.972,.685,1.301]],
    [[2.75,-.04,0],[.233,1.092,1.092]]
  ]:kind==='twin'?[
    [[-.558,.018,0],[7.508,1.163,1.175]],
    [[-.269,1.378,0],[1.788,.673,8.913]],
    [[.561,.352,0],[2.231,1.922,4.797]],
    [[-6.475,2.152,0],[1.616,1.696,3.494]],
    [[2.107,-1.2,0],[3.361,1.119,3.51]]
  ]:[[[0,0,0],half]]
  const {size,offset}=options.solid||options.collider?flightEnvelope(desired,duration,parts):{size:null,offset:[0,0,0]}
  if(options.collider&&(!Array.isArray(options.collider)||options.collider.length!==3||size.some((v,i)=>!(options.collider[i]>=v))))throw Error('Colisor menor que a envoltória da aeronave')
  let sample=desired
  const driver={aircraft:true,desired,size,offset,mass:flight.mass??(kind==='rotor'?1340:1120),bind(fn){sample=fn},sample:t=>sample(t)}
  s.move(frame,(o,t)=>aircraftPose(o,sample(t)))
  return driver
}

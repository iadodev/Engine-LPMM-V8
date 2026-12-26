import {Box3} from 'three'

// A base do rig acompanha a trajetória. Corrigimos apenas a pose, sem mover o colisor.
const grounded=new Set(['walk','run','idle','carry','walk_fast','walk_slow','point','open_door','wave','talk','surprised','jump'])
export function supportFeet(ch,layers,time){
  if(!layers[0]?.some(s=>s.start<=time&&s.end>=time&&grounded.has(s.clip)))return 0
  const {root,joints:{hips,footL,footR}}=ch
  if(!footL||!footR||hips.parent!==root)return 0
  root.updateWorldMatrix(true,false)
  const m=root.matrixWorld.elements
  if(Math.abs(m[1])+Math.abs(m[9])>1e-6||m[5]<1e-6)return 0
  const bounds=new Box3()
  for(const foot of [footL,footR]){
    foot.updateWorldMatrix(true,false)
    bounds.expandByObject(foot,true)
  }
  const rise=m[13]-bounds.min.y
  if(rise<=1e-7)return 0
  hips.position.y+=rise/m[5]
  return rise
}

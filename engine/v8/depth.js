// Plano de corte compartilhado entre WebGL e a exportação para wgpu.
export function planeNear(def,version){
  const near=def.v8?.near
  if(near!==undefined){
    if(!(Number.isFinite(near)&&near>=.005&&near<=10))throw Error('v8.near deve estar entre 0,005 e 10 metros')
    return near
  }
  if(def.v8?.city?.cinematic===true)return .24
  if(def.v8?.set?.some(m=>m.model==='ocean'))return .36
  // O mar destes fundos fica 2 cm acima da areia a mais de 75 m: com .015 os dois piscavam.
  if(version>=8&&['litoral','praia'].includes(def.ambiente?.fundo))return .24
  return version>=7 ? .015 : .5
}

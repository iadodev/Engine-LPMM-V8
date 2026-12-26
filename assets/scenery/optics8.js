import {Box3,Mesh,MeshStandardMaterial,TorusGeometry,BoxGeometry,Float32BufferAttribute} from 'three'

// Materiais já personalizados pelo autor. Preserva mapas, recortes, opacidade,
// animação da cor e emissão. Os parâmetros são aplicados só no objeto local.
const profiles={
  prisma:[.089,.015],cristal:[.144,.094],bequer:[.125,0],tubo_ensaio:[.125,0],erlenmeyer:[.125,0],
  vaso_sanguineo:[.53,0],intestino:[.394,0],agua_viva:[.28,0],
  nuvem:[.916,0],poca:[.114,.026],agua_subindo:[.132,.019],espuma_mar:[.79,0],
  sol:[.73,0],cometa:[.818,.027],chama_fogueira:[.61,0],chave_casa:[.285,.693],
  janelas_luz:[.309,.072],laco_indutivo:[.378,.385],luminaria_chao:[.312,.559],
  tag_antena:[.372,.215],triangulo_luz:[.309,0],
  titulo_arco:[],arco_iris:[],choque_eletrico:[]
}
const lab=new Set(['bequer','erlenmeyer','tubo_ensaio'])
function glassware(shell){
  const {radiusTop:r,radiusBottom:R,height:h}=shell.geometry.parameters
  const edge=Math.min(r*.078,.006),line=new MeshStandardMaterial({color:0xc5eaf0,roughness:.197})
  const ink=new MeshStandardMaterial({color:0x194968,roughness:.536})
  const rim=new Mesh(new TorusGeometry(r,edge,6,32),line)
  rim.position.y=h/2
  rim.rotation.x=Math.PI/2
  rim.name='Borda polida'
  shell.add(rim)
  const unit=new BoxGeometry()
  for(let i=1;i<=9;i++){
    const v=i/11,length=(i%3? .24:.456)*R
    const tick=new Mesh(unit,ink)
    tick.position.set(0,h*(v-.5),R+(r-R)*v+edge*.71)
    tick.scale.set(length,edge*.92,edge*.66)
    tick.name='Graduação'
    shell.add(tick)
  }
}
// Modulação por vértice no espaço da peça. Não exige textura externa ou uma
// segunda passada. Funciona nos dois caminhos de renderização do kit.
function tones(o,id,m){
  const g=o.geometry
  if(g.attributes.color||!g.attributes.position||g.morphAttributes.position?.length)return false
  const p=g.attributes.position,n=g.attributes.normal
  const copy=g.clone()
  const {min,max}=new Box3().setFromBufferAttribute(p),span=max.y-min.y
  const rgb=new Float32Array(3*p.count)
  const title=id==='titulo_arco',flash=id==='choque_eletrico'
  for(let i=0;i<p.count;i++){
    const y=span>1e-6?(p.getY(i)-min.y)/span:.5
    const face=n?.getY(i)??0
    const shade=title ? .68+.32*y : flash ? .84+.16*Math.abs(face) : .829+.137*y+.034*face
    rgb.set([shade,shade+(1-shade)*.14,shade+(1-shade)*.38],i*3)
  }
  o.geometry=copy
  o.geometry.setAttribute('color',new Float32BufferAttribute(rgb,3))
  m.vertexColors=true
  m.needsUpdate=true
  return true
}
export function finishOptics(root,id){
  if(!Object.hasOwn(profiles,id))return null
  if(root.userData.art8?.optics)return root.userData.art8
  const meshes=[],local=new Map()
  root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))meshes.push(o)})
  let finishes=0
  for(const o of meshes){
    if(!o.geometry||o.isSkinnedMesh)continue
    const original=o.material
    if(!local.has(original))local.set(original,original.clone())
    const m=local.get(original)
    if(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)continue
    o.material=m
    let changed=false
    if(m.isMeshStandardMaterial&&profiles[id].length){
      const [roughness,metalness]=profiles[id]
      m.roughness=roughness
      m.metalness=m.emissive?.getHex()?0:metalness
      changed=true
    }
    if(id==='arco_iris'&&m.transparent)m.depthWrite=false
    if(lab.has(id)){
      if(o.geometry.type==='CylinderGeometry'&&o.geometry.parameters.openEnded&&m.opacity<.55)glassware(o)
    }else if((id==='titulo_arco'||(!m.map&&!m.alphaMap))&&!o.isInstancedMesh){
      changed=tones(o,id,m)||changed
    }
    if(changed)finishes++
  }
  return {model:false,finishes,optics:true}
}

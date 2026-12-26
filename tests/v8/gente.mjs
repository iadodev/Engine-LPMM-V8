// Acabamento do personagem na V8: fora dela nada muda, o esqueleto é o mesmo e a barba não tapa a boca.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makePreset,PRESET_NAMES} from '../../assets/characters/presets.js'
import {applyFaceState} from '../../assets/characters/makeCharacter.js'
import {JOINTS} from '../../assets/characters/skeleton.js'

const malhas=o=>{let n=0;o.traverse(m=>{if(m.isMesh)n++});return n}
for(const nome of PRESET_NAMES){
  const antes=makePreset(nome),depois=makePreset(nome,{v8:true})
  for(const j of JOINTS)assert.deepEqual(depois.joints[j].position.toArray(),antes.joints[j].position.toArray(),nome+' '+j)
  assert.ok(malhas(depois.root)>malhas(antes.root),nome+' sem acabamento')
  // O pé continua apoiado na mesma altura.
  const base=ch=>new T.Box3().setFromObject(ch.joints.footL,true).min.y
  assert.ok(Math.abs(base(depois)-base(antes))<1e-4,nome+' sola fora do chão')
}
assert.equal(makePreset('homem').joints.handL.children.length,1,'mão antiga continua sendo uma bola')
assert.ok(makePreset('homem',{v8:true}).joints.handL.children.length>=6,'mão V8 sem dedos')
// De frente, o primeiro que se vê no lugar da boca é a boca, fechada, sorrindo ou aberta.
const barbudos=PRESET_NAMES.filter(n=>makePreset(n).config.face.beard)
assert.ok(barbudos.length)
for(const nome of barbudos)for(const face of [{},{smile:.8},{mouthOpen:.8}]){
  const ch=makePreset(nome,{v8:true});applyFaceState(ch,face);ch.root.updateMatrixWorld(true)
  const boca=ch.faceRig.mouth,alvo=boca.getWorldPosition(new T.Vector3())
  if(face.smile)alvo.y-=.02*ch.root.scale.y
  const raio=new T.Raycaster(alvo.clone().add(new T.Vector3(0,0,1)),new T.Vector3(0,0,-1))
  const visiveis=raio.intersectObject(ch.root,true).filter(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true})
  let o=visiveis[0]?.object;while(o&&o!==boca)o=o.parent
  assert.ok(o===boca,`${nome}: boca tapada ${JSON.stringify(face)}`)
}
// Mecha deita no cabelo (face para fora), varia no máximo 8% da cor e não aparece debaixo de chapéu.
const mechas=ch=>{const l=[];ch.root.traverse(m=>{if(m.isMesh&&m.name==='mecha')l.push(m)});return l}
for(const estilo of ['short','fringe','long','bob','side_part','ponytail']){
  const ch=makePreset('homem',{v8:true,hair:{style:estilo,color:'#6b4a2b'},hat:{type:'none'}})
  assert.ok(mechas(ch).length,estilo+' sem mecha')
  for(const m of mechas(ch)){
    const c=m.material.color.getHexString()
    ;[0x6b,0x4a,0x2b].forEach((v,i)=>assert.ok(Math.abs(parseInt(c.slice(i*2,i*2+2),16)-v)<=v*.08+1,estilo+' cor '+c))
    if(m.geometry.type!=='BufferGeometry')continue
    const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
    for(let i=0;i<p.count;i++)assert.ok(w.fromBufferAttribute(n,i).dot(v.fromBufferAttribute(p,i))>0,estilo+' face do avesso')
  }
  assert.equal(mechas(makePreset('homem',{v8:true,hair:{style:estilo},hat:{type:'hardhat'}})).length,0,estilo+' mecha furando chapéu')
}
console.log('gente ok',PRESET_NAMES.length,'presets,',barbudos.length,'com barba')

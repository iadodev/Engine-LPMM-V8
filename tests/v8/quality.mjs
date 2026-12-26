import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Box3} from 'three'
import {studio,group} from '../../engine/v8/mesh.js'
import {supportFeet} from '../../engine/v8/support.js'
import {catalog,revised,MECANISMOS} from '../../engine/v8/catalog.js'
import {descartar,fundirPersonagem} from '../../engine/lotes.js'
import {makePreset,animate} from '../../assets/index.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {criarCameraEm} from '../../engine/camera.js'
import {interpolator} from '../../engine/v8/curves.js'
import {inspect} from '../../tools/v8/diagnostico.mjs'
import {shot as take} from '../../engine/v8/director.js'
assert.throws(()=>take(2).callout('x',.5,3))
assert.throws(()=>take(2).callout('x',.5,1,-.1))
assert.throws(()=>take(2).callout('',.5,1))

const version=Number(process.argv[2]||8)
// A rodada 8 vai junto com os testes. As demais existem só na pasta de renders.
const file=version===8?'tests/v8/dados/rodada-8.json':'benchmarks/rodada-'+version+'/storyboard.json'
const {sb}=prepararStoryboard(JSON.parse(fs.readFileSync(file)))
const report={version,keys:0,labels:0,models:{},feet:[]}
const shot=criarCameraEm({aspecto:9/16})
function poseHash(root){
  const hash=createHash('sha256')
  root.updateWorldMatrix(true,true)
  root.traverse(o=>{
    if(!o.isMesh)return
    hash.update(JSON.stringify([o.matrixWorld.elements,o.visible,o.material.opacity,o.material.emissiveIntensity]))
  })
  return hash.digest('hex')
}
for(const def of sb.cenas){
  const scene={ctx:{versao:8},def}
  for(const key of def.camera.chaves){
    const pose=shot(scene,key.t)
    assert.ok(pose.pos.toArray().every((x,d)=>Math.abs(x-key.pos[d])<1e-7))
    assert.ok(pose.look.toArray().every((x,d)=>Math.abs(x-key.olha[d])<1e-7))
    assert.equal(pose.fov,key.fov)
    report.keys++
  }
  for(const label of def.textos||[]){
    assert.ok(label.de>=def.inicio&&label.ate<=def.fim&&label.de<label.ate)
    report.labels++
  }
  const opt=def.v8.set[0],id=opt.model
  if(version>=9&&id==='riverCrossing'){
    assert.equal(def, sb.cenas[21])
    assert.equal(catalog[id].name,'riverCrossing')
  }else{
    assert.ok(revised[id])
    if(version<9)assert.equal(opt.edition,2)
    else assert.ok([2,3].includes(opt.edition)&&Number.isInteger(opt.edition))
  }
  const root=group(),s=studio(root)
  catalog[id](s,root,opt)
  const sample=s.finish()
  let first
  for(const t of [1,0,1.99,1]){
    sample(t,t/2)
    const hash=poseHash(root)
    const m=inspect(root)
    assert.deepEqual(m.errors,[],id)
    assert.ok(m.triangles>0)
    if(t===1){
      if(first)assert.equal(first,hash,'Buscas não determinísticas em '+id)
      first=hash
    }
    report.models[id]=m.triangles
  }
  descartar(root)
}
assert.equal(Object.keys(report.models).length,25)
const track=[{t:0,pos:[0,4,1]},{t:.02,pos:[10,4,1.5]},{t:2,pos:[10.2,-3,0]}]
const at=interpolator(track)
for(let i=0;i<=2000;i++){
  const t=i/1000,k=+(t>.02)
  for(const [j,v] of at(t).entries()){
    const ends=[track[k].pos[j],track[k+1].pos[j]]
    assert.ok(v>=Math.min(...ends)-1e-7&&v<=Math.max(...ends)+1e-7)
  }
}
assert.throws(()=>interpolator([track[0],track[0]]))
assert.throws(()=>at(NaN))
for(const preset of ['homem','mulher'])for(const fused of [false,true]){
  const ch=makePreset(preset)
  if(fused)fundirPersonagem(ch)
  const parent=group()
  parent.position.set(2,1,5)
  parent.rotation.y=.35
  parent.scale.setScalar(fused?1.23:1)
  parent.add(ch.root)
  function low(){
    parent.updateWorldMatrix(true,true)
    return Math.min(...[ch.joints.footL,ch.joints.footR].map(o=>new Box3().setFromObject(o,true).min.y))-1
  }
  for(const clip of ['walk','carry','run','jump','sit','drive']){
    const layers=[[{clip,start:0,end:2,speed:1,fade:.05}]]
    let before=0,after=0
    for(let i=0;i<=120;i++){
      const t=i/60
      animate(ch,layers,t)
      const base=ch.root.position.clone(),a=low()
      const delta=supportFeet(ch,layers,t),b=low()
      assert.ok(base.equals(ch.root.position))
      before=Math.min(before,a)
      after=Math.min(after,b)
      if(['sit','drive'].includes(clip))assert.equal(delta,0)
      else assert.ok(b>=-1e-6&&Math.abs(b-Math.max(0,a))<1e-6,clip+' '+b)
      assert.equal(supportFeet(ch,layers,t),0)
    }
    report.feet.push({preset,fused,clip,before,after})
  }
  descartar(parent)
}
// O validador aceita estes modelos como animação: parado aqui é cena que parece foto no vídeo.
for(const id of MECANISMOS)for(const edition of [1,2,3]){
  const g=group(),s=studio(g,false);catalog[id](s,g,{duration:4,edition,...(id==='poco'&&{rota:[[0,0],[3,3]]})}) // poço sem rota é elevador parado
  const update=s.finish(),poses=new Set()
  for(let t=0;t<4;t+=.05){let vistos=0;update(t,t/4);g.traverseVisible(o=>vistos+=o.isMesh?1:0);poses.add(vistos+poseHash(g))}
  assert.ok(poses.size>1,id+' edição '+edition+' não se move')
}
fs.writeFileSync(version===8?'benchmarks/qualidade-tecnica.json':'benchmarks/rodada-'+version+'/qualidade-tecnica.json',JSON.stringify(report,null,2))
console.log(report.keys,'chaves',report.labels,'rótulos',Object.keys(report.models).length,'maquetes',report.feet.length*121,'poses')

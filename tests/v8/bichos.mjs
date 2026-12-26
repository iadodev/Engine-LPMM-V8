// Bichos V8: andando, o pé apoiado fica parado no chão (antes patinava).
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makeScenery} from '../../assets/index.js'
import {definirVersaoCenario} from '../../assets/scenery/kit.js'

definirVersaoCenario(8)
for(const [id,escala] of [['cachorro',1],['cachorro',1.2],['vaca',1],['porco',1],['galinha',1]]){
  const g=makeScenery(id,{escala}),sm=g.children.find(o=>o.isSkinnedMesh),v=new Vector3()
  const canelas=sm.skeleton.bones.filter(b=>b.name==='canela')
  // comprimento da canela = distância até o chão do joelho na pose parada
  g.userData.andar(0);g.updateMatrixWorld(true)
  const l2=canelas.map(c=>c.getWorldPosition(v).y/escala)
  const pe=d=>{g.userData.andar(d);g.position.z=d;g.updateMatrixWorld(true);return canelas.map((c,i)=>({apoio:Math.abs(c.rotation.x)<1e-6,z:c.localToWorld(v.set(0,-l2[i],0)).z}))}
  let pior=0,vistos=0,a=pe(1)
  for(let d=1.005;d<3;d+=.005){
    const b=pe(d)
    b.forEach((p,i)=>{if(p.apoio&&a[i].apoio){pior=Math.max(pior,Math.abs(p.z-a[i].z)/.005);vistos++}})
    a=b
  }
  assert.ok(vistos>100,id+': quase nenhum instante de pé apoiado')
  assert.ok(pior<.15,`${id} escala ${escala}: pé escorrega ${(pior*100).toFixed(0)}% do avanço`)
  console.log(id,escala,'ok, escorrega no máximo',(pior*100).toFixed(1)+'%')
}

// o cachorro de quem passeia na vida de fundo (engine/vida.js): anda, pernas dentro do normal, guia na coleira
{
  const T=await import('three'),{criarVida}=await import('../../engine/vida.js')
  const cena={grp:new T.Group(),ents:{},def:{inicio:0,fim:4},extras:[]}
  const ctx={versao:8,fps:24,lotes:true,cenas:[],layoutAtual:()=>({lacos:[{pts:[[-20,-20],[20,-20],[20,20],[-20,20]]}]}),
    cameraEm:()=>({pos:new T.Vector3(90,8,90),look:new T.Vector3(90,0,80),fov:50}),fundoDe:()=>'parque',ambienteDe:()=>({})}
  const rodar=criarVida(cena,ctx,{populacao:1.5})
  rodar(.5)
  const vida=cena.grp.children.find(o=>o.name==='vida'),caes=vida.children.filter(o=>o.name==='cenario:cachorro')
  assert.ok(caes.length,'nenhum cachorro na vida de fundo: '+[...new Set(vida.children.map(o=>o.name+'/'+o.type))].join(' '))
  const guias=vida.children.filter(o=>o.isMesh&&o.geometry.type==='CylinderGeometry'&&o.material.color?.getHexString()==='c62828')
  const cao=caes[0],antes=cao.position.clone()
  let maior=0
  for(let t=.5;t<=3;t+=.1){rodar(t);cao.traverse(o=>{if(o.isBone&&o.name==='coxa'||o.name==='coxa')maior=Math.max(maior,Math.abs(o.rotation.x))})}
  assert.ok(cao.position.distanceTo(antes)>1,'o cachorro não andou')
  assert.ok(maior>.1&&maior<.8,'patas fora do normal: '+maior)
  cao.updateMatrixWorld(true)
  const sm=cao.children.find(o=>o.isSkinnedMesh);assert.ok(sm,'sem malha');sm.skeleton.update()
  const ponta=new T.Vector3(),v=new T.Vector3()
  let perto=Infinity
  for(const guia of guias){ // ponta de baixo de cada guia; a deste cachorro é a mais próxima
    guia.updateMatrixWorld(true);ponta.set(0,.5,0).applyMatrix4(guia.matrixWorld)
    for(let i=0;i<sm.geometry.attributes.position.count;i++)perto=Math.min(perto,sm.getVertexPosition(i,v).applyMatrix4(sm.matrixWorld).distanceTo(ponta))
  }
  assert.ok(perto<.25,'guia solta do cachorro: '+perto.toFixed(2)+' m')
  console.log('vida ok:',caes.length,'cachorro(s), guia a',perto.toFixed(2),'m do pelo')
}

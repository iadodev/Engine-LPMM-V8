// Contatos de corpo inteiro para qualquer personagem do storyboard: sentar, tocar/segurar, pisar e embarcar.
// Tudo é função pura do tempo e usa o esqueleto comum (quadril .68, coxa .30, canela .28, braço .26, antebraço .24).
import {Box3,Matrix4,Quaternion,Vector3} from 'three'
import {group,studio} from './mesh.js'
import {rigFrame} from './pickup.js'
import {SOBRE_ASSENTO as ASSENTO} from '../assentos.js'
const V=(...p)=>new Vector3(...p)
const sat=x=>Math.max(0,Math.min(1,x)),ease=(t,a,b)=>{const u=sat((t-a)/Math.max(1e-6,b-a));return u*u*(3-2*u)}
const COXA=.3,CANELA=.28,TORNOZELO=.1,PALMA=.055,ALCANCE=.49
const LADOS={L:1,R:-1},UP=V(0,1,0)
const vetor=(p,nome)=>{if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw Error('Ponto inválido em '+nome);return V(...p)}

// Pose sentada para qualquer altura: pé no piso quando alcança, senão canela a prumo com o pé suspenso.
export function poseSentada(quadril,piso=0){
  if(!(quadril>piso+.06&&quadril<2))throw Error('Altura de assento fora do alcance: '+quadril.toFixed(2))
  const pe=Math.max(piso+TORNOZELO,quadril-CANELA-.02),dy=quadril-pe
  const alcance=COXA+CANELA-.004
  // Assento baixo: joelhos sobem até a perna caber; assento rente ao chão estica a perna para a frente.
  const frente=dy>=CANELA?Math.sqrt(Math.max(0,COXA**2-Math.min(COXA,dy-CANELA)**2)):Math.min(Math.sqrt(alcance**2-dy*dy),.3+(CANELA-dy)*.75)
  return {pe,frente,suspenso:pe>piso+TORNOZELO+1e-6}
}

// Mão articulada: quatro dedos e polegar com duas falanges, enrolados em torno de um raio (0 = mão plana).
function criarMao(s,raiz,pele){
  const mao=group(raiz),dedos=[]
  mao.name='dedos'
  for(let i=0;i<5;i++){
    const partes=[.046,.036].map((l,k)=>{const f=group(mao);s.bar(f,pele,[0,0,0],[0,0,l],.0105-.0012*k,6);s.orb(f,pele,0,0,l,.0105-.0012*k,.0105-.0012*k,.0105-.0012*k);return f})
    dedos.push(partes)
  }
  return {mao,dedos}
}
const LINHA=[-.036,-.012,.012,.036]
// N aponta da palma para o objeto; F é a direção dos dedos; o centro da palma está em C (espaço da raiz).
function posarMao({mao,dedos},C,N,F,raio,peso){
  const S=V().crossVectors(F,N),centro=C.clone().addScaledVector(N,PALMA+raio)
  mao.visible=true
  const contatos=[]
  const aponta=(f,a,b)=>{f.position.copy(a);f.quaternion.setFromUnitVectors(V(0,0,1),b.clone().sub(a).normalize())}
  for(const [i,[a,b]] of dedos.entries()){
    const polegar=i===4,lado=polegar?-1:1,desvio=polegar?0:LINHA[i],folga=.0105
    const base=C.clone().addScaledVector(F,lado*(polegar?.03:.034)).addScaledVector(S,polegar?-.012:desvio).addScaledVector(N,.024)
    const r=Math.max(.012,raio)+folga
    let p1,p2
    if(!raio||raio>=.16){
      // Superfície plana ou quase plana: dedos estendidos, encostados.
      const n=PALMA-folga
      p1=C.clone().addScaledVector(F,lado*.075).addScaledVector(S,polegar?-.04:desvio*1.15).addScaledVector(N,n)
      p2=C.clone().addScaledVector(F,lado*.109).addScaledVector(S,polegar?-.055:desvio*1.25).addScaledVector(N,n)
    }else{
      // Cada junta cai sobre o cilindro; o ângulo por falange é a corda do segmento.
      const eixo=centro.clone().addScaledVector(S,polegar?-.012:desvio)
      const no=t=>eixo.clone().addScaledVector(N,-r*Math.cos(t)).addScaledVector(F,lado*r*Math.sin(t))
      const t0=Math.min(1.5,Math.asin(Math.min(1,.036/r))),t1=t0+2*Math.asin(Math.min(1,.046/(2*r))),t2=t1+2*Math.asin(Math.min(1,.036/(2*r)))
      p1=no(t1);p2=no(t2)
    }
    const solto1=base.clone().addScaledVector(F,lado*.042).addScaledVector(N,.018),solto2=solto1.clone().addScaledVector(F,lado*.026).addScaledVector(N,.024)
    p1=solto1.lerp(p1,peso);p2=solto2.lerp(p2,peso)
    aponta(a,base,p1);aponta(b,p1,p2);b.position.copy(p1)
    contatos.push(p1,p1.clone().add(p2.clone().sub(p1).normalize().multiplyScalar(.036)))
  }
  return contatos
}
const ocupada=(ch,m)=>{const h=ch.config.held?.[m];return !!h&&h!=='none'}

function corpoAgachado(raiz,j,k){
  // Dobra quadril e joelhos com os pés no lugar e inclina o tronco; k vai de 0 (em pé) a 1 (mão no chão).
  j.hips.position.set(0,.68-.36*k,-.15*k)
  j.hips.rotation.set(0,0,0);j.spine.rotation.set(1.2*k,0,0);j.chest.rotation.set(.2*k,0,0);j.neck.rotation.set(-.5*k,0,0)
  const {chain}=rigFrame(raiz)
  for(const [m,a] of Object.entries(LADOS))chain(j['leg'+m],j['shin'+m],j['foot'+m],V(a*(.1+.03*k),TORNOZELO,0),V(a*.3*k,0,1))
}
// Contato que não encosta é erro de roteiro: sem isto a mão aponta para o vazio e só se descobre no vídeo.
function exigirContato(ent,parte,estado,t){
  if(estado.u===1&&estado.erro>.05)throw Error(`${ent.id}: ${parte} fica a ${(estado.erro*ent.escala).toFixed(2)} m do ponto em +${t.toFixed(2)} s. Aproxime o personagem ou mude o ponto.`)
}
function guardar(j,ossos){return ossos.map(b=>[b,b.position.clone(),b.quaternion.clone()])}
function misturar(antes,u){for(const [b,p,q] of antes){b.position.lerp(p,1-u);b.quaternion.slerp(q,1-u)}}

// Ninguém senta com a mochila entre as costas e o encosto. Ela sai pelo lado e vai para o chão, junto do assento.
// No veículo, "colo" é do passageiro e ±1 é o banco vizinho de quem dirige.
export function tirarMochila(ch,onde='chao'){
  const {chest}=ch.joints,nas=chest.getObjectByName('mochila-costas')
  if(!nas)return null
  const alcas=nas.getObjectByName('alcas')
  ch.root.updateWorldMatrix(true,true)
  const inverso=new Matrix4().copy(nas.matrixWorld).invert(),caixa=new Box3()
  nas.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.parent!==alcas){o.geometry.computeBoundingBox();caixa.union(o.geometry.boundingBox.clone().applyMatrix4(new Matrix4().multiplyMatrices(inverso,o.matrixWorld)))}})
  const q=new Quaternion(),giro=new Quaternion(),meia=(caixa.max.x-caixa.min.x)/2,tras=-caixa.min.z,p=V(),chao=V(.36+meia,-caixa.min.y,.1+tras/2)
  const mover=u=>{
    const s=u*u*(3-2*u)
    nas.position.set(0,0,0);nas.quaternion.identity()
    alcas.position.set(0,.06*s,-.13*s);alcas.scale.set(1,1-.3*s,1-.8*s) // sem o peito dentro, a alça murcha contra a mochila
    if(s<=0)return
    if(onde==='chao'){
      chest.updateWorldMatrix(true,false)
      p.copy(chao);chest.worldToLocal(ch.root.localToWorld(p))
      nas.position.lerp(p,s);nas.position.x+=.2*Math.sin(Math.PI*s)
      nas.quaternion.slerp(giro.copy(chest.getWorldQuaternion(giro)).invert().multiply(ch.root.getWorldQuaternion(q)),s)
    }else if(onde==='colo'){
      nas.position.set((.25+meia)*Math.sin(Math.PI*s),-.06*s,.1*s);nas.rotation.set(0,Math.PI*s,0)
    }else nas.position.set(onde*(.4+meia)*s,-.12*s,.2*s)
  }
  return Object.assign(mover,{meia,tras})
}
function sentar(scene,ent,c){
  const raiz=ent.holder,j=ent.ch.joints,{de,ate,entrada=.9,saida=.8}=c
  const ossos=Object.values(j).filter(o=>o.isObject3D)
  const alvo=pontoDe(scene,c,'sentar'),mochila=tirarMochila(ent.ch)
  return t=>{
    const u=ease(t,de,de+entrada)*(1-ease(t,ate-saida,ate))
    if(u<=0){mochila?.(0);return}
    const antes=guardar(j,ossos),p=raiz.worldToLocal(alvo(t)),y=p.y+ASSENTO
    const {pe,frente}=poseSentada(y,c.piso??0),inclina=Math.sin(Math.PI*u)
    // Os pés plantados definem o caminho: o quadril desce para trás enquanto o tronco compensa à frente.
    j.hips.position.set(p.x*u,.68+(y-.68)*u,p.z*u);j.hips.rotation.set(0,0,0)
    j.spine.rotation.set(.42*inclina+.05*u,0,0);j.chest.rotation.set(0,0,0);j.neck.rotation.set(0,0,0);j.head.rotation.set(-.2*inclina,0,0)
    const {chain,point}=rigFrame(raiz)
    for(const [m,a] of Object.entries(LADOS)){
      const pz=p.z+frente
      chain(j['leg'+m],j['shin'+m],j['foot'+m],V(p.x*u+a*.1,TORNOZELO+(pe-TORNOZELO)*u,pz*u),V(a*.12,.25,1))
      const joelho=point(j['shin'+m]),quadril=point(j['leg'+m])
      const colo=quadril.lerp(joelho,.62).add(V(a*.015,.105,0)),solto=point(j['arm'+m]).add(V(a*.05,-.46,.08))
      if(!ocupada(ent.ch,m))chain(j['arm'+m],j['forearm'+m],j['hand'+m],solto.lerp(colo,u),V(a*.8,-.4,-.7))
    }
    misturar(antes,Math.min(1,u*3))
    mochila?.(u) // por último: o chão é medido com o peito já no lugar
  }
}
// valor entre quadros-chave [instante,valor], com suavização em cada trecho
function trilho(u,pts){
  let [a,v]=pts[0]
  for(const [b,w] of pts){if(u<b)return v+(w-v)*ease(u,a,b);[a,v]=[b,w]}
  return v
}
function pontoDe(scene,c,nome){
  const p=vetor(c.ponto??c.assento??c.alvo??(c.objeto?[0,0,0]:null),nome)
  if(!c.objeto)return ()=>p.clone()
  let alvo=scene.ents[c.objeto]?.holder??scene.grp.getObjectByName(c.objeto)
  // parte com nome (prancha, porta, alavanca): o ponto é local a ela e acompanha o giro
  if(c.parte)alvo=alvo?.getObjectByName(c.parte)
  if(!alvo)throw Error('Objeto ausente no contato: '+c.objeto+(c.parte?' / '+c.parte:''))
  return ()=>{alvo.updateWorldMatrix(true,false);return alvo.localToWorld(p.clone())}
}
function direcao(v,padrao){return (v?vetor(v,'direção'):padrao.clone()).normalize()}

function tocar(scene,ent,c,aviso){
  const raiz=ent.holder,ch=ent.ch,j=ch.joints,{de,ate,entrada=.45,saida=.4,raio=0}=c
  const alvo=pontoDe(scene,c,'tocar'),s=studio(raiz,false)
  if(!(raio>=0))throw Error('Raio de pega inválido')
  const livres=['R','L'].filter(m=>!ocupada(ch,m))
  if(c.mao&&!['R','L','duas'].includes(c.mao))throw Error('Mão inválida: '+c.mao)
  const pedidas=c.mao==='duas'?['L','R']:c.mao?[c.mao]:null
  if(pedidas?.some(m=>!livres.includes(m)))throw Error(ent.id+': a mão pedida já segura um acessório. Use mao livre ou overrides.held')
  if(!livres.length)throw Error(ent.id+': as duas mãos estão ocupadas')
  const luvas=(ch.config.acessorios||[]).some(a=>a==='luvas'||a?.tipo==='luvas')
  const maos=Object.fromEntries((pedidas??livres).map(m=>[m,criarMao(s,raiz,luvas?0xffdb5a:ch.config.skin)]))
  for(const m of Object.values(maos))m.mao.visible=false
  const ossos=Object.values(j).filter(o=>o.isObject3D),sentado=c.sentado===true
  const largura=c.largura??0
  function escolher(p){return pedidas??[livres.length===1?livres[0]:p.x>=0?'L':'R']}
  const fixas=escolher((raiz.updateWorldMatrix(true,false),raiz.worldToLocal(alvo(de+entrada))))
  function alvos(t){
    const p=raiz.worldToLocal(alvo(t)),inv=raiz.getWorldQuaternion(new Quaternion()).invert()
    const N=direcao(c.normal,V(0,0,1).applyQuaternion(raiz.getWorldQuaternion(new Quaternion()))).applyQuaternion(inv).normalize()
    let F=direcao(c.dedos,UP).applyQuaternion(c.dedos?inv:new Quaternion())
    F.addScaledVector(N,-F.dot(N));if(F.lengthSq()<1e-6)F=V(0,0,1).addScaledVector(N,-N.z);F.normalize()
    return fixas.map(m=>{
      const lateral=maisDeUma(fixas)?LADOS[m]:0,q=p.clone(),n=N.clone(),f=F.clone()
      if(lateral&&largura){q.x+=lateral*largura/2;n.set(-lateral,0,0);if(!c.dedos)f.set(0,0,1)}
      // A esfera da palma encosta na superfície; o punho fica .035 acima do centro dela.
      return {m,C:q.addScaledVector(n,-(PALMA+(lateral&&largura?0:raio))),N:n,F:f}
    })
  }
  const falta=lista=>Math.max(...lista.map(({m,C})=>rigFrame(raiz).point(j['arm'+m]).distanceTo(C.clone().add(V(0,.035,0)))-ALCANCE))
  const passos=(ent.movimentos??[]).map(m=>[m.de-scene.def.inicio,m.ate-scene.def.inicio])
  const andaEm=(x,y)=>passos.some(([p,q])=>p<y&&q>x)
  // Quem anda alcança pelo tronco: agachar parava as pernas e o personagem deslizava.
  function inclinar(lista){
    const base=j.spine.rotation.x
    const resta=k=>{j.spine.rotation.x=base+k;raiz.updateWorldMatrix(true,true);return falta(lista)}
    if(resta(.7)>0){resta(0);return false}
    let a=0,b=.7
    for(let i=0;i<14;i++){const k=(a+b)/2;if(resta(k)>0)a=k;else b=k}
    resta(b);return true
  }
  function resolver(t){
    const lista=alvos(t),emPe=falta(lista)
    if(sentado||c.agachar===false||emPe<=0)return lista
    if(andaEm(de,ate)&&(inclinar(lista)||andaEm(t-.05,t+.05)))return lista
    const antes=guardar(j,ossos),voltar=()=>{misturar(antes,0);raiz.updateWorldMatrix(true,true)}
    let a=0,b=1
    corpoAgachado(raiz,j,1);raiz.updateWorldMatrix(true,true)
    if(falta(lista)>0){
      if(falta(lista)>emPe)voltar() // alvo alto: agachar só afasta a mão
      return lista
    }
    for(let i=0;i<18;i++){const k=(a+b)/2;corpoAgachado(raiz,j,k);raiz.updateWorldMatrix(true,true);if(falta(lista)>0)a=k;else b=k}
    corpoAgachado(raiz,j,b);raiz.updateWorldMatrix(true,true)
    return lista
  }
  const estado={maos,erro:0,contatos:[],fixas}
  aviso?.(estado)
  return t=>{
    const u=ease(t,de,de+entrada)*(1-ease(t,ate-saida,ate))
    for(const [m,x] of Object.entries(maos)){
      x.mao.visible=false
      // os dedos parados da mão V8 somem enquanto os articulados aparecem
      for(const d of j['hand'+m].children)if(d.name==='dedo')d.visible=u<=0
    }
    estado.u=u;estado.contatos=[]
    if(u<=0)return
    raiz.updateWorldMatrix(true,true)
    const antes=guardar(j,ossos),lista=resolver(t)
    const {chain,point}=rigFrame(raiz)
    estado.erro=0
    for(const {m,C} of lista){
      const a=LADOS[m],W=C.clone().add(V(0,.035,0))
      chain(j['arm'+m],j['forearm'+m],j['hand'+m],W,V(a*.9,-.55,-.75))
      raiz.updateWorldMatrix(true,true)
      estado.erro=Math.max(estado.erro,point(j['hand'+m]).distanceTo(W))
    }
    exigirContato(ent,'a mão',estado,t)
    misturar(antes,u);raiz.updateWorldMatrix(true,true)
    for(const {m,N,F} of lista){
      const mao=point(j['hand'+m]),giro=raiz.getWorldQuaternion(new Quaternion()).invert().multiply(j['hand'+m].getWorldQuaternion(new Quaternion()))
      estado.contatos.push({m,pontos:posarMao(maos[m],mao.add(V(0,-.035,0).applyQuaternion(giro)),N,F,raio,ease(u,.35,1))})
    }
  }
}
const maisDeUma=l=>l.length>1

function pisar(scene,ent,c,aviso){
  const raiz=ent.holder,j=ent.ch.joints,{de,ate,entrada=.4,saida=.4,pe='R'}=c,a=LADOS[pe]
  if(!a)throw Error('Pé inválido: '+pe)
  const alvo=pontoDe(scene,c,'pisar'),ossos=[j['leg'+pe],j['shin'+pe],j['foot'+pe]],estado={erro:0}
  aviso?.(estado)
  return t=>{
    const u=ease(t,de,de+entrada)*(1-ease(t,ate-saida,ate));estado.u=u
    if(u<=0)return
    raiz.updateWorldMatrix(true,true)
    const antes=guardar(j,ossos),{chain,point}=rigFrame(raiz),p=raiz.worldToLocal(alvo(t)).add(V(0,TORNOZELO,0))
    chain(...ossos,p,V(a*.2,.2,1));raiz.updateWorldMatrix(true,true)
    estado.erro=point(ossos[2]).distanceTo(p)
    exigirContato(ent,'o pé',estado,t)
    misturar(antes,u)
  }
}

// Entra pela porta aberta, senta e passa a acompanhar a carroceria em qualquer manobra.
// O lugar vem de userData.assentos do veículo: piso, almofada, aro do volante e apoio dos pés são os da própria malha.
function embarcar(scene,ent,c,aviso){
  const v=scene.vehicles8?.get(c.veiculo),raiz=ent.holder,ch=ent.ch,j=ch.joints,k=ent.escala
  if(!v)throw Error('Veículo ausente no embarque: '+c.veiculo)
  if(ent.def.corpo8!==false)throw Error(ent.id+': quem embarca usa corpo8:false e anda preso ao veículo')
  const lugares=v.car.userData.assentos??[],lugar=c.lugar==null?lugares.find(a=>a.motorista):typeof c.lugar==='number'?lugares[c.lugar]:lugares.find(a=>a.nome===c.lugar)
  if(!lugar)throw Error('Assento ausente em '+c.veiculo)
  const {de,ate}=c,dur=ate-de,dentro=c.desde==='dentro',montado=lugar.pernas==='abertas'
  const subida=!dentro&&lugar.subida,minimo=subida?2.4:1.6
  if(!dentro&&!(dur>=minimo))throw Error('Embarque em '+c.veiculo+' precisa de pelo menos '+minimo+' s')
  const [sx,py,sz]=lugar.pos,piso=lugar.pes??py,topo=lugar.pes==null?py+lugar.altura:py,giro=(lugar.giro||0)*Math.PI/180
  const lado=c.lado??v.door?.side??(sx>=0?1:-1),lz=(subida?.z??sz)+(c.recuo??0)
  if(!dentro&&v.door&&v.door.side!==lado)throw Error('A porta aberta fica do outro lado de '+c.veiculo)
  if(!dentro&&!v.door&&!montado)throw Error('Abra a porta (doorAt) antes do embarque em '+c.veiculo)
  const fora=lado*((v.door?.edge??.3)+.42*k),chao=-(c.degrau??0)
  const ossos=Object.values(j).filter(o=>o.isObject3D),m=new Matrix4(),q=new Quaternion(),estado={erro:0}
  const y=(topo-piso)/k+ASSENTO,pose=poseSentada(y)
  const dirige=lugar.maos&&c.volante!==false,maos=['L','R'].filter(n=>!ocupada(ch,n))
  const pedais=montado&&lugar.motorista?{L:v.car.getObjectByName('pedal-L'),R:v.car.getObjectByName('pedal-R')}:{}
  let encosto=lugar.inclina??-.06
  // Inclina o tronco só o necessário para as mãos chegarem ao aro.
  function ajustar(doCarro,point){
    for(;;encosto+=.02){
      j.spine.rotation.x=encosto;raiz.updateWorldMatrix(true,true)
      if(maos.every(n=>point(j['arm'+n]).distanceTo(pega(n,doCarro))<=ALCANCE))return
      if(encosto>.62)throw Error(ent.id+' não alcança o volante de '+c.veiculo+'. Use um lugar de passageiro ou volante:false')
    }
  }
  const pega=(n,doCarro)=>doCarro(V(...lugar.maos[n==='L'?0:1])).add(V(0,.06,-.02))
  const mochila=tirarMochila(ch,dirige?-lado:'colo')
  let ajustado=!dirige
  aviso?.(estado)
  return t=>{
    const u=dentro?1:sat((t-de)/dur);estado.u=u
    mochila?.(ease(u,.3,.7))
    if(u<=0&&!c.esperar)return
    v.car.updateWorldMatrix(true,false)
    const entra=ease(u,.28,.78),gira=ease(u,subida?.68:.42,subida?.92:.88),senta=ease(u,subida?.66:.36,subida?.94:.9)
    // Raiz em coordenadas do carro: do piso externo até o assoalho sob o assento.
    // Com estribo, o corpo encosta na cabine, vence um degrau por vez e só então entra.
    const beira=subida?lado*(subida.x+.17*k):fora,xe=fora+(beira-fora)*ease(u,0,.12),dentroDe=subida?ease(u,.6,.86):entra
    const alto=subida?trilho(u,[[.2,chao],[.38,subida.degraus[0]],[.44,subida.degraus[0]],[.62,subida.degraus[1]],[.82,piso]]):chao+(piso-chao)*ease(u,.3,.62)
    const base=V(xe+(sx-xe)*dentroDe,alto,lz+(sz-lz)*dentroDe)
    const yaw=giro*gira-lado*Math.PI/2*(1-gira)
    m.compose(base,q.setFromAxisAngle(UP,yaw),V(1,1,1)).premultiply(v.car.matrixWorld)
    const pos=V();m.decompose(pos,q,V())
    const pai=raiz.parent;pai.updateWorldMatrix(true,false)
    raiz.position.copy(pai.worldToLocal(pos));raiz.quaternion.copy(pai.getWorldQuaternion(new Quaternion()).invert()).multiply(q)
    for(const o of ossos)o.quaternion.identity()
    const curva=Math.sin(Math.PI*ease(u,subida?.55:.24,.92))*(subida?.6:1),deCarro=()=>{raiz.updateWorldMatrix(true,true);return rigFrame(raiz)},doCarro=p=>raiz.worldToLocal(v.car.localToWorld(p.clone()))
    if(!ajustado){ // mede uma vez, já na posição final
      const p=raiz.position.clone(),r=raiz.quaternion.clone()
      m.compose(V(sx,piso,sz),q.setFromAxisAngle(UP,giro),V(1,1,1)).premultiply(v.car.matrixWorld);m.decompose(pos,q,V())
      raiz.position.copy(pai.worldToLocal(pos));raiz.quaternion.copy(pai.getWorldQuaternion(new Quaternion()).invert()).multiply(q)
      j.hips.position.set(0,y,0);ajustar(doCarro,deCarro().point)
      raiz.position.copy(p);raiz.quaternion.copy(r);ajustado=true
    }
    const inclina=encosto*senta
    j.hips.position.set(0,.68+(y-.68)*senta,0)
    j.spine.rotation.x=.66*curva+inclina;j.neck.rotation.x=.18*curva;j.head.rotation.x=.16*curva-inclina
    const {chain,point}=deCarro()
    for(const [n,a] of Object.entries(LADOS)){
      // Primeiro o pé do lado do carro, depois o outro, com folga para passar a soleira.
      const primeiro=a===-lado,z0=lz+a*lado*.1*k,externo=V(subida?xe:fora,chao+TORNOZELO*k,z0)
      const apoio=pedais[n]?v.car.worldToLocal(pedais[n].getWorldPosition(V())).add(V(0,.0125+TORNOZELO*k,0))
        :lugar.pesEm?V(a*lugar.pesEm[0],lugar.pesEm[1]+TORNOZELO*k,lugar.pesEm[2])
        :V(a*(montado?.17:.1)*k,0,pose.frente*k).applyAxisAngle(UP,giro).add(V(sx,piso+pose.pe*k,sz))
      let p
      if(subida){
        const degrau=V(lado*(subida.x+.03),subida.degraus[primeiro?0:1]+TORNOZELO*k,z0),chega=primeiro?[.1,.2]:[.21,.4],vai=primeiro?[.42,.66]:[.63,.9]
        const x1=ease(u,...chega),x2=ease(u,...vai)
        p=externo.lerp(degrau,x1).lerp(apoio,x2);p.y+=(Math.sin(Math.PI*x1)+Math.sin(Math.PI*x2))*.1*k
      }else{
        const x=ease(u,primeiro?.24:.5,primeiro?.56:.88)
        p=externo.lerp(apoio,x);p.y+=Math.sin(Math.PI*x)*(montado?.5:.2)*k
      }
      // No estribo de cima a cabine está colada na canela: o joelho de apoio abre para o lado em vez de ir à frente.
      const abre=subida&&!primeiro?ease(u,.34,.42)*(1-ease(u,.62,.72)):0
      chain(j['leg'+n],j['shin'+n],j['foot'+n],doCarro(p),V(a*(montado?.5:.12+.9*abre),.25,1-.85*abre))
      raiz.updateWorldMatrix(true,true)
      if(ocupada(ch,n))continue
      const ombro=point(j['arm'+n]),joelho=point(j['shin'+n]),solto=ombro.clone().add(V(a*.05,-.46,.09))
      const fim=dirige?pega(n,doCarro):mochila?point(j.chest).add(V(a*(mochila.meia+.05),.02,.06+mochila.tras/2)):point(j['leg'+n]).lerp(joelho,.6).add(V(0,.11,0))
      solto.lerp(fim,ease(u,subida?.86:.78,1))
      if(subida&&a===lado){ // mão da frente: pega-mão baixo no primeiro degrau, alto no segundo
        const [gx,[g1,g2],gz]=subida.pega,firme=ease(u,.06,.16)*(1-ease(u,.74,.86))
        solto.lerp(doCarro(V(lado*(gx+.045*k),g1+(g2-g1)*ease(u,.42,.5)+.035*k,gz)),firme)
      }
      chain(j['arm'+n],j['forearm'+n],j['hand'+n],solto,V(a*.8,-.6,-.5))
      raiz.updateWorldMatrix(true,true)
      if(dirige&&u===1)estado.volante=Math.max(n==='L'?0:estado.volante??0,point(j['hand'+n]).distanceTo(fim))
    }
    raiz.updateWorldMatrix(true,true)
    if(u===1)estado.erro=point(j.hips).distanceTo(doCarro(V(sx,topo+ASSENTO*k,sz)))
    estado.cabeca=v.car.worldToLocal(j.head.getWorldPosition(V()))
  }
}

// Degrau, calçada ou palco: um pé de cada vez e o corpo vai atrás. `ponto` é onde os pés terminam.
function subir(scene,ent,c,aviso){
  const raiz=ent.holder,j=ent.ch.joints,k=ent.escala,{de,ate}=c
  const alvo=pontoDe(scene,c,'subir'),ossos=['hips','legL','shinL','footL','legR','shinR','footR'].map(n=>j[n])
  const estado={erro:0},alcance=(COXA+CANELA-.004)*k
  aviso?.(estado)
  return t=>{
    const u=sat((t-de)/(ate-de));estado.u=u
    if(u<=0)return
    const pai=raiz.parent;pai.updateWorldMatrix(true,false)
    const p0=raiz.position.clone(),p1=pai.worldToLocal(alvo(t)),d=p1.clone().sub(p0),sobe=d.y>0
    if(u>=1){raiz.position.copy(p1);return}
    if(Math.hypot(d.x,d.z)>.8*k||Math.abs(d.y)>.4*k)throw Error(ent.id+': degrau longe ou alto demais (até '+(.8*k).toFixed(2)+' m à frente e '+(.4*k).toFixed(2)+' m de altura)')
    // subindo, levanta antes de avançar; descendo, avança antes de baixar (não atravessa a quina)
    const em=(h,v)=>V(p0.x+d.x*h,p0.y+d.y*v,p0.z+d.z*h)
    const pes=[['R',-1,sat(u/.45)],['L',1,sat((u-.5)/.45)]].map(([n,a,x])=>{
      const pe=em(sobe?ease(x,.25,1):ease(x,0,.7),sobe?ease(x,0,.7):ease(x,.3,1))
      pe.add(V(a*.1*k,(TORNOZELO+.08*Math.sin(Math.PI*x))*k,0).applyQuaternion(raiz.quaternion))
      return {n,a,pe}
    })
    raiz.position.copy(em(ease(u,.2,.8),sobe?ease(u,.3,.8):ease(u,.2,.7)))
    // o quadril desce o quanto for preciso para o pé apoiado não sair do lugar
    let alto=raiz.position.y+.68*k
    for(const {a,pe} of pes){
      const lado=V(a*.1*k,0,0).applyQuaternion(raiz.quaternion),longe=Math.hypot(pe.x-raiz.position.x-lado.x,pe.z-raiz.position.z-lado.z)
      alto=Math.min(alto,pe.y+Math.sqrt(Math.max(0,alcance**2-longe**2)))
    }
    const antes=guardar(j,ossos),peso=Math.min(1,u*8,(1-u)*8)
    j.hips.position.set(0,(alto-raiz.position.y)/k,0);j.hips.rotation.set(0,0,0)
    raiz.updateWorldMatrix(true,true)
    const {chain,point}=rigFrame(raiz)
    estado.erro=0
    for(const {n,a,pe} of pes){
      const p=raiz.worldToLocal(pai.localToWorld(pe))
      chain(j['leg'+n],j['shin'+n],j['foot'+n],p,V(a*.15,.2,1));raiz.updateWorldMatrix(true,true)
      estado.erro=Math.max(estado.erro,point(j['foot'+n]).distanceTo(p))
    }
    misturar(antes,peso)
  }
}
// Duas pessoas: aperto de mão (dar_mao) ou uma entrega um objeto à outra (entregar). As mãos direitas se encontram.
function entreDois(scene,ent,c,aviso){
  const outro=scene.ents[c.com??c.para],entrega=c.tipo==='entregar'
  if(!outro?.ch||outro===ent)throw Error(c.tipo+' exige outro personagem em '+(entrega?'"para"':'"com"'))
  if(ocupada(ent.ch,'R')||ocupada(outro.ch,'R'))throw Error(c.tipo+': os dois precisam da mão direita livre')
  const coisa=entrega?scene.ents[c.objeto]:null
  if(entrega&&!(coisa?.tipo==='objeto'&&coisa.def.corpo8===false))throw Error('entregar exige "objeto" com corpo8:false')
  const {de,ate,entrada=.7,saida=.6}=c,troca=(de+ate)/2,dois=[ent,outro],estado={erro:0}
  const meia=coisa?Math.min(coisa.tamanho[0],coisa.tamanho[2],.2)/2:.02
  aviso?.(estado)
  return t=>{
    const u=ease(t,de,de+entrada)*(1-ease(t,ate-saida,ate));estado.u=u
    for(const p of dois)p.holder.updateWorldMatrix(true,true)
    const ombros=dois.map(p=>p.ch.joints.armR.getWorldPosition(V()))
    const meio=ombros[0].clone().add(ombros[1]).multiplyScalar(.5),n=ombros[1].clone().sub(ombros[0]).setY(0).normalize()
    const k=(ent.escala+outro.escala)/2
    meio.y-=.22*k
    if(!entrega)meio.y+=.03*k*Math.sin((t-de-entrada)*13)*ease(t,de+entrada,de+entrada+.2)*(1-ease(t,ate-saida-.2,ate-saida))
    if(u>0){
      estado.erro=0
      for(const [i,p] of dois.entries()){
        const raiz=p.holder,j=p.ch.joints,ossos=[j.armR,j.forearmR,j.handR],antes=guardar(j,ossos),{chain,point}=rigFrame(raiz)
        // palma (.035 abaixo do punho) de cada lado do ponto de encontro
        const palma=meio.clone().addScaledVector(n,(i?1:-1)*meia),W=raiz.worldToLocal(palma).add(V(0,.035,0))
        chain(...ossos,W,V(-.9,-.55,-.75));raiz.updateWorldMatrix(true,true)
        const falta=point(j.handR).distanceTo(W)
        if(u===1)exigirContato(p,'a mão',{u,erro:falta},t)
        estado.erro=Math.max(estado.erro,falta)
        misturar(antes,u);raiz.updateWorldMatrix(true,true)
      }
    }
    if(!coisa)return
    // o objeto vai na mão de quem dá até o meio do contato e depois na de quem recebe
    const i=t<troca?0:1,mao=dois[i].ch.joints.handR,palma=mao.localToWorld(V(0,-.035,0))
    palma.addScaledVector(n,(i?-1:1)*meia);palma.y-=coisa.tamanho[1]/2
    coisa.holder.position.copy(coisa.holder.parent.worldToLocal(palma))
    coisa.holder.updateWorldMatrix(true,true)
  }
}

const TIPOS={sentar,tocar,segurar:tocar,pisar,embarcar,subir,dar_mao:entreDois,entregar:entreDois}
// Contatos do storyboard (v8.contacts). Tempos locais ao plano; rodam depois da pose, da física e das peças móveis.
export function bindContacts(scene,lista){
  const inicio=scene.def.inicio,dur=scene.def.fim-inicio
  scene.contacts8=[]
  const funcoes=lista.map((c,i)=>{
    const ent=scene.ents[c.ator],tipo=TIPOS[c.tipo]
    if(!tipo)throw Error('Tipo de contato inválido: '+c.tipo+'. Use '+Object.keys(TIPOS).join(', '))
    if(!ent?.ch)throw Error('Contato '+i+' exige um personagem existente: '+c.ator)
    const de=c.de??0,ate=c.ate??(c.tipo==='subir'?Math.min(dur,de+1.4):dur)
    if(!(de>=0&&ate>de&&ate<=dur+1e-6))throw Error('Intervalo de contato inválido em '+c.ator)
    return tipo(scene,ent,{...c,de,ate:c.manter&&!['embarcar','subir'].includes(c.tipo)?1e6:ate},estado=>scene.contacts8.push({ator:c.ator,tipo:c.tipo,estado}))
  })
  return t=>{for(const f of funcoes)f(t-inicio)}
}

// Encostar no mundo: puxar sem patinar, assento em peça que mexe, mão em quem anda, degrau e duas pessoas.
import assert from 'node:assert/strict'
import * as T from 'three'
import {construirCena,atualizarCena} from '../../engine/cena.js'
import {descartar} from '../../engine/lotes.js'
import {conferirSentados} from '../../engine/assentos.js'
const V=(...p)=>new T.Vector3(...p),parado={corpo8:false,apoio8:false,desviar:false},livres={held:{L:'none',R:'none'}},m={}
function cena(def){
  def={inicio:0,diretor:false,vida:false,detalhe:0,...def,v8:{auto:false,floor:false,...def.v8}}
  const sc=construirCena(def,{fps:24,scene:new T.Scene(),versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false})
  sc.grp.visible=true
  return sc
}
const gente=(id,pos,extra={})=>({id,preset:'homem',pos,overrides:livres,acoes:[{clip:'idle'}],...parado,...extra})
const anda=(para,clip,de=1,ate=4)=>[{de,ate,para,clip,desviar:false}]
const em=(sc,t)=>{atualizarCena(sc,t,[]);sc.grp.updateWorldMatrix(true,true)}
const no=o=>o.getWorldPosition(V())
// cm que o tornozelo apoiado arrasta por metro andado, entre de e ate
function deslize(sc,de,ate){
  const a=sc.ents.a,ant={};let soma=0,z0,z1
  for(let t=de;t<=ate;t+=1/60){
    em(sc,t);z1=a.holder.position.z;z0??=z1
    for(const s of 'LR'){const p=no(a.ch.joints['foot'+s]);if(p.y<.103*a.escala){if(ant[s])soma+=Math.hypot(p.x-ant[s].x,p.z-ant[s].z);ant[s]=p}else ant[s]=null}
  }
  return soma/Math.abs(z1-z0)*100
}

{ // puxar andando de costas: os pés ficam no chão (antes arrastavam 115 cm por metro)
  const sc=cena({fim:5,personagens:[gente('a',[0,0,2],{movimentos:[{de:1,ate:4,para:[0,0,0],clip:'pull',vira:false,desviar:false}]})]})
  m.puxar=deslize(sc,1.5,3.5);assert.ok(m.puxar<10,'puxar desliza '+m.puxar.toFixed(1));descartar(sc.grp)
}
{ // gangorra: quem senta sobe e desce com a prancha, sem atravessá-la
  const sc=cena({fim:5,personagens:[0,1].map(n=>({id:'c'+n,preset:'crianca',pos:[n?1.4:-1.4,0,.6],assento:{objeto:'g',n},acoes:[{clip:'sit'}]})),objetos:[{id:'g',asset:'gangorra',pos:[0,0,0],corpo8:false}]})
  const ys=[]
  for(let t=.2;t<5;t+=.25){em(sc,t);ys.push(no(sc.ents.c0.ch.joints.hips).y);const r=conferirSentados(sc);assert.equal(r.length,0,t.toFixed(2)+' '+r.map(x=>x.msg).join(' '))}
  m.gangorra=Math.max(...ys)-Math.min(...ys);assert.ok(m.gangorra>.5,'quadril não acompanha: '+m.gangorra.toFixed(2));descartar(sc.grp)
}
{ // contato sentar preso à parte com nome
  const sc=cena({fim:5,personagens:[gente('a',[1.4,0,.3],{preset:'crianca'})],objetos:[{id:'g',asset:'gangorra',pos:[0,0,0],corpo8:false}],
    v8:{contacts:[{tipo:'sentar',ator:'a',objeto:'g',parte:'prancha',ponto:[1.38,.07,0],de:0,ate:5,entrada:.1,saida:.1}]}})
  for(let t=.5;t<4.5;t+=.4){
    em(sc,t);const alvo=sc.grp.getObjectByName('prancha').localToWorld(V(1.38,.07,0)),q=no(sc.ents.a.ch.joints.hips)
    assert.ok(Math.abs(q.y-alvo.y-.055*sc.ents.a.escala)<.005&&Math.abs(q.x-alvo.x)<.005,'quadril fora da prancha em '+t.toFixed(1))
  }
  descartar(sc.grp)
}
// empurrar com as mãos na caixa: longe do braço (inclina) e puxador baixo (antes agachava de pés parados)
for(const [nome,y,z] of [['longe',.95,.86],['baixo',.7,.8]]){
  const sc=cena({fim:5,personagens:[gente('a',[0,0,0],{movimentos:anda([0,0,1.8],'push')})],
    objetos:[{id:'c',asset:'forma',params:{tipo:'caixa',tamanho:[.6,1.1,.6]},pos:[0,0,z],corpo8:false,desviar:false,movimentos:[{de:1,ate:4,para:[0,0,z+1.8],desviar:false}]}],
    v8:{contacts:[{tipo:'tocar',ator:'a',mao:'duas',objeto:'c',ponto:[0,y,-.3],normal:[0,0,1],de:0,ate:5}]}})
  m['empurrar_'+nome]=deslize(sc,1.5,3.5);assert.ok(m['empurrar_'+nome]<10,nome+' desliza '+m['empurrar_'+nome].toFixed(1))
  em(sc,2.5);assert.ok(sc.contacts8[0].estado.erro<.01,nome+' mão solta');descartar(sc.grp)
}
for(const [nome,y0,y1] of [['sobe',0,.17],['desce',.17,0]]){ // degrau com a quina em z .3
  const sc=cena({fim:4,personagens:[gente('a',[0,y0,0])],v8:{contacts:[{tipo:'subir',ator:'a',ponto:[0,y1,.55],de:.5,ate:2}]}})
  const a=sc.ents.a,k=a.escala,ant={}
  for(let t=0;t<=3;t+=1/60){
    em(sc,t)
    for(const s of 'LR'){
      const p=no(a.ch.joints['foot'+s]),chao=p.z<.3?y0:y1,sola=p.y-.1*k-chao
      assert.ok(sola>-.02,nome+' pé '+s+' dentro do degrau '+sola.toFixed(3)+' em '+t.toFixed(2))
      // parado no chão antes e depois de cada passo: não arrasta
      if(Math.abs(sola)<.003&&ant[s])assert.ok(Math.hypot(p.x-ant[s].x,p.z-ant[s].z)<.012,nome+' arrasta em '+t.toFixed(2))
      ant[s]=Math.abs(sola)<.003?p:null
    }
  }
  assert.ok(a.holder.position.distanceTo(V(0,y1,.55))<1e-6,nome+' não chegou')
  for(const s of 'LR')assert.ok(Math.abs(no(a.ch.joints['foot'+s]).y-.1*k-y1)<.02,nome+' pé final')
  descartar(sc.grp)
}
{ // aperto de mão e entrega de mão em mão
  const par=()=>[gente('a',[0,0,0]),gente('b',[0,0,.8],{preset:'mulher',giro:180})]
  const sc=cena({fim:4,personagens:par(),v8:{contacts:[{tipo:'dar_mao',ator:'a',com:'b',de:.5,ate:3.5}]}})
  em(sc,2);m.aperto=no(sc.ents.a.ch.joints.handR).distanceTo(no(sc.ents.b.ch.joints.handR));assert.ok(m.aperto<.09,'mãos a '+m.aperto.toFixed(3));descartar(sc.grp)
  const s2=cena({fim:4,personagens:par(),objetos:[{id:'x',asset:'forma',params:{tipo:'caixa',tamanho:[.1,.14,.1]},pos:[2,0,0],corpo8:false,desviar:false}],
    v8:{contacts:[{tipo:'entregar',ator:'a',para:'b',objeto:'x',de:.5,ate:3.5}]}})
  const x=s2.ents.x,centro=()=>no(x.holder).add(V(0,.07,0)),mao=id=>s2.ents[id].ch.joints.handR.localToWorld(V(0,-.035,0));let ant,salto=0
  for(let t=0;t<=4;t+=1/60){
    em(s2,t);const c=centro();if(ant)salto=Math.max(salto,c.distanceTo(ant));ant=c
    assert.ok(c.distanceTo(mao(t<2?'a':'b'))<.08,'objeto fora da mão em '+t.toFixed(2))
  }
  assert.ok(salto<.04,'objeto pulou '+salto.toFixed(3));descartar(s2.grp)
  const longe=cena({fim:4,personagens:[gente('a',[0,0,0]),gente('b',[0,0,3],{giro:180})],v8:{contacts:[{tipo:'dar_mao',ator:'a',com:'b',de:.5,ate:3.5}]}})
  assert.throws(()=>em(longe,2),/a mão fica a/);descartar(longe.grp)
}
console.log(Object.fromEntries(Object.entries(m).map(([k,v])=>[k,+v.toFixed(3)])))
{ // sentado em assento comum: sola quase plana e palmas nas coxas; na V8 (a pose antiga deixava bico e braços no ar)
  const sc=cena({fim:3,personagens:[{id:'a',preset:'construtor',pos:[0,0,.02],assento:{objeto:'cad',n:0},acoes:[{clip:'sit',de:0,ate:3}]}],objetos:[{id:'cad',asset:'cadeira',pos:[0,0,0]}]})
  em(sc,1.5);const a=sc.ents.a,j=a.ch.joints,k=a.escala
  for(const s of 'LR'){
    const bico=V(0,1,0).applyQuaternion(j['foot'+s].getWorldQuaternion(new T.Quaternion())).angleTo(V(0,1,0))*180/Math.PI
    assert.ok(bico<12,'pé com bico '+bico.toFixed(0))
    const coxa=new T.Line3(no(j['leg'+s]),no(j['shin'+s])),mao=no(j['hand'+s]),d=coxa.closestPointToPoint(mao,true,V()).distanceTo(mao)
    assert.ok(d<.13*k,'mão no ar '+d.toFixed(3))
  }
  assert.equal(conferirSentados(sc).length,0);descartar(sc.grp)
}
console.log('sentado ok')

// Mãos, dedos, pés e assentos em alturas e objetos diferentes, com os 201 personagens e seus acessórios,
// pelo mesmo caminho do player e do exportador. Depois, embarque em cada veículo com cabine ou selim.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {construirCena,atualizarCena} from '../../engine/cena.js'
import {descartar} from '../../engine/lotes.js'
import {PRESET_NAMES,PRESETS} from '../../assets/characters/presets.js'
import {fleetTypes} from '../../engine/v8/fleet.js'
const V=(...p)=>new T.Vector3(...p),parte=process.argv[2]?.split('/').map(Number)
function cena(def){
  def={inicio:0,diretor:false,vida:false,detalhe:0,...def,v8:{auto:false,floor:false,...def.v8}}
  const sc=construirCena(def,{fps:24,scene:new T.Scene(),versao:8,cenas:[def],visual:{},lotes:false,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false})
  sc.grp.visible=true
  return sc
}
const m={personagens:0,maos:0,pontas:0,pes:0,assentos:0,embarques:0,passageiros:0,erroMao:0,erroPonta:0,erroPe:0,erroAssento:0,erroVolante:0,acessorios:{},maoLivre:0}
const local=(ent,o)=>ent.holder.worldToLocal(o.getWorldPosition(V()))
// alturas em unidades do corpo: interruptor, maçaneta, mesa, gaveta baixa, chão, botão, corrimão, bola
const TOQUES=[
  {nome:'parede',p:[.16,1.3,.42],normal:[0,0,1]},{nome:'botão',p:[.2,1.12,.4],normal:[0,0,1],raio:.02,dedos:[0,1,0]},
  {nome:'mesa',p:[.18,.78,.34],normal:[0,-1,0],dedos:[0,0,1]},{nome:'gaveta',p:[.2,.42,.44],normal:[0,0,1],raio:.014,dedos:[0,-1,0]},
  {nome:'chão',p:[.2,.02,.42],normal:[0,-1,0],dedos:[0,0,1]},{nome:'corrimão',p:[.36,.92,.12],normal:[0,-1,0],raio:.028,dedos:[0,0,1]},
  {nome:'bola',p:[.17,.62,.42],normal:[0,0,1],raio:.11,dedos:[0,1,0]}
]
const ASSENTOS=[.12,.3,.45,.62,.78],JANELA=1
const nomes=PRESET_NAMES.filter((_,i)=>!parte||i%parte[1]===parte[0]-1)
for(const preset of nomes){
  const k0=cena({fim:1,personagens:[{id:'a',preset,pos:[0,0,0],corpo8:false,acoes:[{clip:'idle'}]}]})
  const s=k0.ents.a.escala,cfg=k0.ents.a.ch.config,livre={L:1,R:1}
  for(const mao of ['L','R'])if(cfg.held?.[mao]&&cfg.held[mao]!=='none')livre[mao]=0
  descartar(k0.grp)
  for(const a of cfg.acessorios||[]){const n=typeof a==='string'?a:a.tipo??a.id;m.acessorios[n]=(m.acessorios[n]||0)+1}
  const lado=livre.L?1:livre.R?-1:0,contacts=[],giro=.7
  const mundo=p=>V(...p).multiplyScalar(s).applyAxisAngle(V(0,1,0),giro).toArray(),dir=p=>V(...p).applyAxisAngle(V(0,1,0),giro).toArray()
  let t=0
  if(lado)for(const q of TOQUES){
    contacts.push({tipo:'tocar',ator:'a',ponto:mundo([q.p[0]*lado,q.p[1],q.p[2]]),normal:dir(q.normal),raio:q.raio??0,...(q.dedos?{dedos:dir(q.dedos)}:{}),de:t,ate:t+JANELA,q})
    t+=JANELA
  }
  if(livre.L&&livre.R)for(const y of [.35,.85,1.2]){contacts.push({tipo:'segurar',ator:'a',mao:'duas',ponto:mundo([0,y,.38]),largura:.36,de:t,ate:t+JANELA,dupla:true});t+=JANELA}
  contacts.push({tipo:'pisar',ator:'a',pe:'R',ponto:mundo([-.12,.19,.26]),de:t,ate:t+JANELA});t+=JANELA
  for(const y of ASSENTOS){contacts.push({tipo:'sentar',ator:'a',ponto:mundo([0,y,-.3]),de:t,ate:t+2*JANELA,y});t+=2*JANELA}
  const sc=cena({fim:t,personagens:[{id:'a',preset,pos:[0,0,0],giro:giro*180/Math.PI,corpo8:false,acoes:[{clip:'idle'}]}],v8:{contacts}}),ent=sc.ents.a,j=ent.ch.joints
  assert.ok(Math.abs(ent.holder.rotation.y-giro)<1e-9||(atualizarCena(sc,0,[]),Math.abs(ent.holder.rotation.y-giro)<1e-9),preset+' giro')
  const estados=sc.contacts8.map(c=>c.estado);let e=0
  for(const c of contacts){
    const meio=c.de+(c.ate-c.de)*(c.tipo==='sentar'?.52:.53)
    for(const quando of [meio-.02,meio+.03]){
      atualizarCena(sc,quando,[]);ent.holder.updateWorldMatrix(true,true)
      if(c.tipo==='tocar'||c.tipo==='segurar'){
        const est=estados[e];assert.ok(est.u>.999,preset+' tempo')
        assert.ok(est.erro<.004,preset+' '+(c.q?.nome??'caixa '+c.ponto[1].toFixed(2))+' mão a '+est.erro.toFixed(3))
        m.erroMao=Math.max(m.erroMao,est.erro*s);m.maos+=est.contatos.length
        const alvo=ent.holder.worldToLocal(V(...c.ponto)),q=ent.holder.quaternion.clone().invert(),N=V(...(c.normal??[0,0,0])).applyQuaternion(q)
        for(const {m:qual,pontos} of est.contatos)for(const p of pontos){
          const d=p.clone().sub(alvo),raio=c.raio??0
          let falta
          if(c.dupla)falta=Math.abs((qual==='L'?1:-1)*d.x-.18)-.0105
          else if(!raio)falta=Math.abs(d.dot(N))-.0105
          else{ // distância ao eixo do cilindro, que corre na direção cruzada dedos × normal
            const F=V(...c.dedos).applyQuaternion(q),eixo=F.cross(N).normalize()
            falta=Math.abs(d.addScaledVector(eixo,-d.dot(eixo)).length()-raio)-.0105
          }
          assert.ok(falta<.006,preset+' dedo fora de '+(c.q?.nome??'caixa')+' '+falta.toFixed(3))
          m.erroPonta=Math.max(m.erroPonta,falta*s);m.pontas++
        }
        const pesNoLugar=['L','R'].map(n=>local(ent,j['foot'+n]).y)
        for(const y of pesNoLugar)assert.ok(y>.085&&y<.14,preset+' pé '+y.toFixed(3)+' em '+(c.q?.nome??'caixa'))
        // Mão com acessório de mão nunca é requisitada.
        for(const f of est.fixas)assert.ok(livre[f],preset+' usou mão ocupada')
      }else if(c.tipo==='pisar'){
        const est=estados[e];assert.ok(est.erro<.004,preset+' pé '+est.erro);m.erroPe=Math.max(m.erroPe,est.erro*s);m.pes++
      }else{
        const quadril=local(ent,j.hips),erro=Math.abs(quadril.y-c.y-.055)
        assert.ok(erro<1e-6&&Math.abs(quadril.z+.3)<1e-6,preset+' assento '+c.y+' '+quadril.y);m.erroAssento=Math.max(m.erroAssento,erro*s);m.assentos++
        for(const n of ['L','R']){
          const pe=local(ent,j['foot'+n]);assert.ok(pe.y>=.0999,preset+' pé abaixo do piso '+pe.y)
          if(c.y<.38)assert.ok(pe.y<.101,preset+' pé solto no assento '+c.y+' '+pe.y);m.pes++
        }
      }
    }
    if(c.tipo!=='sentar')e++
  }
  // Toda malha (com acessórios) permanece finita na pose.
  ent.holder.traverse(o=>{if(o.isMesh)assert.ok(o.matrixWorld.elements.every(Number.isFinite),preset+' '+o.name)})
  if(!livre.L||!livre.R)m.maoLivre++
  m.personagens++
  descartar(sc.grp)
}
// Coleta do piso, do banco, da mesa e da prateleira; caminhada com a carga e entrega em outra altura.
const alturas=[0,.35,.7,1]
for(const [i,preset] of nomes.entries()){
  const s=PRESETS[preset]?.config?.height??1,h=alturas[i%4],alvo=alturas[(i+1+(i>>2)%3)%4]
  const lado=.26*s/.6,base=h*s
  const def={fim:6,personagens:[{id:'a',preset,pos:[0,0,0],corpo8:false,desviar:false,overrides:{held:{L:'none',R:'none'}},acoes:[{clip:'idle'}],movimentos:[{de:2,ate:4,para:[0,0,1.6],clip:'walk',desviar:false}]}],
    objetos:[{id:'c',asset:'caixa_papelao',pos:[0,base,.4*s],escala:lado,corpo8:false,desviar:false}],
    v8:{pickup:{actor:'a',object:'c',grip:.82,rise:1.7,drop:5.1,to:[.05*s,alvo*s,1.6+.42*s],yaw:12}}}
  const sc=cena(def),a=sc.ents.a,c=sc.ents.c,j=a.ch.joints,k=a.escala
  const metade=c.tamanho[0]/2
  for(let q=0;q<=36;q++){
    const t=q/6;atualizarCena(sc,t,[]);a.holder.updateWorldMatrix(true,true);c.holder.updateWorldMatrix(true,true)
    assert.ok(c.holder.position.y>=-1e-6,preset+' caixa sob o piso')
    if(t>=.84&&t<=5.05)for(const [n,d] of [['L',1],['R',-1]]){
      const p=j['hand'+n].localToWorld(V(0,-.035,0)),v=p.sub(c.holder.getWorldPosition(V())).applyQuaternion(c.holder.quaternion.clone().invert())
      const folga=Math.abs(d*v.x-metade-.055*k)
      // no giro final de 12° a caixa gira nas mãos
      const tol=t>4.2?.03:.012
      assert.ok(folga<tol*k&&v.y>0&&v.y<c.tamanho[1]+.05,preset+' '+h+'→'+alvo+' mão '+n+' em '+t.toFixed(2)+' folga '+folga.toFixed(3)+' y '+v.y.toFixed(3))
      m.erroCaixa=Math.max(m.erroCaixa??0,folga);m.pegas=(m.pegas??0)+1
    }
  }
  assert.ok(c.holder.position.distanceTo(V(...def.v8.pickup.to))<1e-9);descartar(sc.grp)
}
assert.throws(()=>cena({fim:2,personagens:[{id:'a',preset:'homem',pos:[0,0,0],overrides:{held:{L:'celular',R:'livro'}}}],v8:{contacts:[{tipo:'tocar',ator:'a',ponto:[0,1,.4]}]}}),/duas mãos/)
assert.throws(()=>cena({fim:2,personagens:[{id:'a',preset:'homem',pos:[0,0,0]}],v8:{contacts:[{tipo:'voar',ator:'a'}]}}),/Tipo de contato/)
{ // ponto fora do alcance para o render com o motivo, em vez de deixar a mão no vazio
  for(const [c,parte] of [[{tipo:'tocar',ponto:[0,1.2,3],normal:[0,0,-1]},/a mão fica a 2\.\d+ m/],[{tipo:'pisar',ponto:[0,.2,3]},/o pé fica a/]]){
    const sc=cena({fim:4,personagens:[{id:'a',preset:'mulher',pos:[0,0,0],corpo8:false,acoes:[{clip:'idle'}],overrides:{held:{L:'none',R:'none'}}}],v8:{contacts:[{...c,ator:'a',de:1,ate:4}]}})
    atualizarCena(sc,.5,[]);assert.throws(()=>atualizarCena(sc,2.5,[]),parte);descartar(sc.grp)
  }
  // alvo 2 m acima do alcance: a distância informada é a de quem está em pé, não agachado
  const alto=cena({fim:4,personagens:[{id:'a',preset:'mulher',pos:[0,0,0],corpo8:false,acoes:[{clip:'idle'}],overrides:{held:{L:'none',R:'none'}}}],v8:{contacts:[{tipo:'tocar',ator:'a',ponto:[-.16,3.6,.2],normal:[0,0,1],de:1,ate:4}]}})
  assert.throws(()=>atualizarCena(alto,2.5,[]),e=>{const d=+/a ([\d.]+) m/.exec(e.message)[1],k=alto.ents.a.escala;return d<3.6-1.13*k-.4*k});descartar(alto.grp)
}

if(!parte||parte[0]===1){
  const porTipo=['homem','mulher','velhinho','mae']
  for(const asset of Object.keys(fleetTypes)){
    const cabine=fleetTypes[asset][0]>0
    const maquina=['trator','rolo_compressor'].includes(asset) // sobe pelo estribo, sem porta
    for(const [i,preset] of porTipo.entries()){
      assert.ok(PRESETS[preset],preset)
      if(cabine||maquina){
        const sc=cena({fim:5,personagens:[{id:'a',preset,pos:[0,0,0],corpo8:false,acoes:[{clip:'idle'}]}],
          v8:{set:[{model:'fleet',id:'v',at:[4,0,2],angle:35,asset,duration:5,controls:[{time:0,brake:1}],...(cabine?{doorAt:.2,closeAt:4,doorSide:1}:{})}],
            contacts:[{tipo:'embarcar',ator:'a',veiculo:'v',de:1,ate:3.6,esperar:true,...(asset==='onibus'?{lado:-1}:{})}]}})
        let antes
        for(let q=0;q<=60;q++){
          atualizarCena(sc,1+q*2.6/60,[]);sc.ents.a.holder.updateWorldMatrix(true,true)
          const p=sc.ents.a.holder.position.clone()
          if(antes)assert.ok(p.distanceTo(antes)<.16,asset+' salto '+p.distanceTo(antes));antes=p
        }
        atualizarCena(sc,3.7,[])
        const est=sc.contacts8[0].estado
        assert.ok(est.erro<1e-6,asset+' '+preset+' fora do banco '+est.erro);m.erroAssento=Math.max(m.erroAssento,est.erro)
        assert.ok(est.volante<.06,asset+' '+preset+' longe do volante '+est.volante);m.erroVolante=Math.max(m.erroVolante,est.volante)
        m.embarques++;descartar(sc.grp)
      }
      if(i)continue
      // Todos os lugares ocupados com o veículo em curva: ninguém desliza no banco.
      let comprimento
      const n=Math.min(5,(()=>{const sc=cena({fim:1,v8:{set:[{model:'fleet',id:'v',at:[0,0,0],asset}]}}),v=sc.vehicles8.get('v'),l=v.car.userData.assentos.length;comprimento=v.size[2];descartar(sc.grp);return l})())
      const sc=cena({fim:4,personagens:Array.from({length:n},(_,q)=>({id:'p'+q,preset:cabine?PRESET_NAMES[(q*37+11)%201]:'mulher',pos:[q,0,0],corpo8:false,overrides:{held:{L:'none',R:'none'}},...(q?{}:{preset:'pai'}),acoes:[{clip:'idle'}]})),
        v8:{set:[{model:'fleet',id:'v',at:[0,0,0],asset,solid:true,controls:[{time:0,gas:.7,steer:.2},{time:2.4,brake:.8}]}],
          walls:[{id:'muro',p:[0,1.5,comprimento/2+1.6],size:[30,3,.3]}],
          contacts:Array.from({length:n},(_,q)=>({tipo:'embarcar',ator:'p'+q,veiculo:'v',lugar:q,desde:'dentro'}))}})
      for(const t of [0,.7,1.9,3.1,4])for(let q=0;q<n;q++){
        atualizarCena(sc,t,[]);const est=sc.contacts8[q].estado
        if(asset==='bicicleta')for(const n of ['L','R']){ // o pé acompanha o pedal durante a pedalada
          const pe=sc.ents.p0.ch.joints['foot'+n].getWorldPosition(V()),pedal=sc.vehicles8.get('v').car.getObjectByName('pedal-'+n).getWorldPosition(V())
          const folga=Math.abs(pe.distanceTo(pedal)-.0125-.1*sc.ents.p0.escala);assert.ok(folga<.004,'pedal '+n+' '+folga);m.pedal=Math.max(m.pedal??0,folga)
        }
        assert.ok(est.erro<1e-6,asset+' passageiro '+q+' '+est.erro)
        m.passageiros++
      }
      assert.ok(sc.motion8.events.some(e=>(e.a+e.b).includes('muro')),asset+' não bateu no muro') // ninguém sai do banco na batida
      descartar(sc.grp)
    }
  }
}
// Mochila nas costas não atravessa o encosto: vai para o chão na cadeira, para o colo no carona e para o banco ao lado do motorista.
if(!parte||parte[0]===1){
  const centro=(sc,id)=>{const e=sc.ents[id];e.holder.updateWorldMatrix(true,true);const c=V(),b=new T.Box3();e.ch.joints.chest.getObjectByName('mochila-costas').traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.parent.name!=='alcas')b.expandByObject(o)});b.getCenter(c);return {c:e.ch.joints.chest.worldToLocal(c.clone()),y0:b.min.y}}
  for(const preset of ['menina_escola','carteiro_mulher','turista_mochileira']){
    const sc=cena({fim:4,personagens:[{id:'a',preset,pos:[0,0,.35],corpo8:false,overrides:{held:{L:'none',R:'none'}},acoes:[{clip:'idle'}]}],v8:{contacts:[{tipo:'sentar',ator:'a',assento:[0,.45,0],de:.5,ate:3.5}]}})
    atualizarCena(sc,.2,[]);assert.ok(centro(sc,'a').c.z<-.15,preset+' começa com a mochila nas costas')
    atualizarCena(sc,2,[]);const chao=centro(sc,'a');assert.ok(Math.abs(chao.y0)<.03&&chao.c.x>.3,preset+' mochila fora do chão '+chao.y0.toFixed(3));descartar(sc.grp)
    if(preset==='menina_escola'){m.mochilas=(m.mochilas??0)+1;continue} // criança não dirige
    const v=cena({fim:2,personagens:[0,1].map(q=>({id:'p'+q,preset,pos:[q,0,0],corpo8:false,overrides:{held:{L:'none',R:'none'}},acoes:[{clip:'idle'}]})),v8:{set:[{model:'fleet',id:'v',at:[0,0,0],asset:'caminhao_bau'}],contacts:[0,1].map(q=>({tipo:'embarcar',ator:'p'+q,veiculo:'v',lugar:q,desde:'dentro'}))}})
    atualizarCena(v,1,[]);assert.ok(Math.abs(centro(v,'p0').c.x)>.3,preset+' mochila atrás do motorista');assert.ok(centro(v,'p1').c.z>.15,preset+' mochila atrás do carona');descartar(v.grp)
    m.mochilas=(m.mochilas??0)+1
  }
}
for(const k of Object.keys(m))if(k.startsWith('erro'))m[k]=+m[k].toFixed(5)
fs.mkdirSync('benchmarks/aceite',{recursive:true})
fs.writeFileSync('benchmarks/aceite/contatos'+(parte?'-'+parte[0]:'')+'.json',JSON.stringify(m,null,1))
console.log(m)

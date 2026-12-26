// V8: os bichos mais usados ganham o que se vê de perto (coleira, patas, úbere, crina, focinho, penas)
// sobre o esqueleto da V7.2: continuam com 1 desenho, LOD, piscar, respirar, abanar, pastar, sentar e deitar.
import {MODELOS_V8} from '../../../assets/scenery/kit.js'
import {quad72,ave72,olhos,orelha,chaveDe,ESPECIES} from '../../../assets/scenery/v72_animais.js'
import {tom} from './garden.js'

export const BICHOS={} // malha com esqueleto não passa pelo estúdio do v8_mundo: registro direto no fim do arquivo

const par=[-1,1]
const cor=(o,parte)=>(x,y,z)=>o.pelo(x,y,z,parte)
// raio do pescoço na altura f (0 = base, 1 = nuca), igual ao tronco de cone que o construtor desenha
const raioPescoco=(pc,f)=>pc.r0+(pc.r1-pc.r0)*(f+.25)/1.25

function coleira(R,pes,pc,f,tira,pingente,r){
  const y=pc.comp*f,rr=raioPescoco(pc,f)*1.13,h=r*.55
  R.seg(pes,[0,y-h,0],[0,y+h,0],rr,rr*.99,tira,{lados:10})
  R.p(pes,'ico:1',[0,y-r*.9,rr+r*.25],[r,r,r*.6],pingente)
}
// pata gordinha com três riscos de dedo; a sola fica onde estava
function patinhas(R,patas,o){
  const r=Math.max(.025,Math.min(o.W,o.L)*o.grossura)*.58,h=r*1.35
  for(const {canela,l2} of patas){
    R.p(canela,'ico:1',[0,-l2+.004+h/2,r*.55],[r*1.6,h/2,r*2],cor(o,'pata'))
    for(const j of [-.55,.55])R.p(canela,'cubo:0.2',[j*r,-l2+h*.42,r*2.45],[r*.14,h*.55,r*.2],'#3a2a22',{det:true})
  }
}
const ponta=(cauda)=>cauda.children.find(b=>b.name==='cauda2')
// cabresto: focinheira e uma tira de cada lado até atrás das orelhas
function cabresto(R,cab,o,tira){
  const [w,h,d]=o.cab
  R.seg(cab,[0,-h*.165,d*.6],[0,-h*.182,d*.68],w*.425,w*.42,tira,{lados:7})
  for(const s of par)R.seg(cab,[s*w*.39,-h*.15,d*.63],[s*w*.46,h*.3,-d*.02],w*.045,w*.045,tira,{lados:4})
}

function cabecaLeitao(R,cab,o,cp){
  const [w,h,d]=o.cab,fc=o.focinho||cp('focinho')
  R.p(cab,'ico:2',[0,0,d*.15],[w*.5,h*.5,d*.45],cp('cabeca'))
  for(const s of par){
    R.p(cab,'ico:1',[s*w*.24,-h*.16,d*.3],[w*.24,h*.25,d*.26],cp('cabeca'))
    R.p(cab,'ico:1',[s*w*.33,-h*.1,d*.48],[w*.09,h*.075,d*.04],'#ec7f95',{det:true}) // bochecha corada
  }
  R.seg(cab,[0,-h*.08,d*.45],[0,-h*.11,d*.86],w*.23,w*.22,fc,{lados:10})
  R.seg(cab,[0,-h*.11,d*.86],[0,-h*.112,d*.94],w*.27,w*.27,fc,{lados:10})
  for(const s of par)R.p(cab,'ico:1',[s*w*.1,-h*.11,d*.942],[w*.055,h*.09,.012],'#7a3346')
  const boca=R.osso(cab,0,-h*.34,d*.45,'boca')
  R.p(boca,'ico:1',[0,0,d*.1],[w*.24,h*.085,d*.2],cp('cabeca'))
  const ol=olhos(R,cab,{x:w*.23,y:h*.21,z:d*.52,r:w*.115,yaw:.3,iris:'#3a2618'})
  const orelhas=[]
  for(const s of par){
    const or=orelha(R,cab,s,[w*.3,h*.38,d*.08],[.45,0,-s*.55])
    R.p(or,'cone:4',[0,h*.2,0],[w*.21,h*.46,w*.08],cp('orelha'),{rot:[0,Math.PI/4,0]})
    R.p(or,'cone:4',[0,h*.17,w*.05],[w*.12,h*.32,w*.04],'#e0697f',{rot:[0,Math.PI/4,0],det:true})
    orelhas.push(or)
  }
  return {olhos:ol,orelhas,boca,focinho:new cab.position.constructor(0,-h*.3,d*.92),raioFocinho:h*.14}
}

// ---------- quadrúpedes: ajusta a espécie da V7.2 e devolve as peças próprias ----------
const QUAD={
  cachorro(o){
    Object.assign(o,{grossura:.22,cab:o.cab.map(v=>v*1.14),pescoco:{...o.pescoco,comp:o.pescoco.comp*1.2}})
    o.cauda={...o.cauda,r:o.cauda.r*1.45}
    return (R,{tronco,pes,cab,cauda,patas})=>{
      const [w,h,d]=o.cab,sf=o.focinhoComp,claro=cor(o,'focinho')
      patinhas(R,patas,o)
      coleira(R,pes,o.pescoco,.36,'#d8342c','#ffca3a',o.W*.1)
      R.p(tronco,'ico:1',[0,-o.H*.13,o.L*.38],[o.W*.33,o.H*.34,o.L*.14],claro) // peitoral claro
      R.p(cab,'ico:1',[0,-h*.0,d*(.38+sf*.93)],[w*.18,h*.125,d*.095],'#1b1715')
      R.p(cab,'ico:0',[w*.06,h*.07,d*(.38+sf*.93)+d*.085],[w*.035,h*.025,.006],'#d9d4cf',{det:true})
      for(const s of par){
        R.p(cab,'ico:1',[s*w*.23,h*.41,d*.45],[w*.085,h*.045,d*.035],claro) // sobrancelhas
        R.p(cab,'ico:1',[s*w*.16,-h*.19,d*(.38+sf*.55)],[w*.17,h*.16,d*.17],claro) // bochechas do focinho
      }
      R.p(ponta(cauda),'ico:1',[0,o.cauda.comp*.47,0],[o.cauda.r*1.25,o.cauda.comp*.15,o.cauda.r*1.25],claro)
    }
  },
  gato(o){
    Object.assign(o,{grossura:.19,cab:o.cab.map(v=>v*1.16),detalheTronco:3})
    o.cauda={...o.cauda,r:.034}
    return (R,{pes,cab,cauda,patas})=>{
      const [w,h,d]=o.cab
      patinhas(R,patas,o)
      coleira(R,pes,o.pescoco,.3,'#2f7fd6','#ffd04a',.026)
      for(const s of par){
        R.p(cab,'ico:1',[s*w*.3,-h*.2,d*.24],[w*.24,h*.2,d*.24],cor(o,'focinho')) // bochechas peludas
        R.p(cab,'ico:1',[s*w*.075,-h*.14,d*.6],[w*.1,h*.09,d*.09],cor(o,'focinho'))
      }
      R.p(ponta(cauda),'ico:1',[0,o.cauda.comp*.47,0],[o.cauda.r*1.1,o.cauda.comp*.11,o.cauda.r*1.1],cor(o,'focinho'))
    }
  },
  vaca(o){
    Object.assign(o,{grossura:.165,cab:[.5,.47,.62]})
    return (R,{tronco,pes,cab})=>{
      const [w,h,d]=o.cab
      R.p(tronco,'ico:2',[0,-o.H*.5,-o.L*.17],[o.W*.3,o.H*.19,o.L*.15],'#f2a7b5') // úbere
      for(const s of par)for(const z of [-.07,.07])R.seg(tronco,[s*o.W*.13,-o.H*.62,-o.L*.17+z],[s*o.W*.15,-o.H*.8,-o.L*.17+z],.032,.022,'#e88c9f')
      coleira(R,pes,o.pescoco,.42,'#8a4b27','#8a4b27',.05)
      const y=o.pescoco.comp*.42,z=raioPescoco(o.pescoco,.42)*1.13
      R.seg(pes,[0,y-.02,z+.03],[0,y-.19,z+.1],.055,.095,'#e9ad2f',{lados:8}) // sino
      R.p(pes,'ico:0',[0,y-.21,z+.11],[.03,.03,.03],'#5a3a18')
      for(const s of par)R.p(cab,'ico:1',[s*w*.17,-h*.2,d*.81],[w*.085,h*.09,.022],'#8a3f52') // ventas
      R.p(cab,'ico:1',[0,h*.45,d*.1],[w*.17,h*.12,d*.12],cor(o,'cabeca')) // topete
    }
  },
  cavalo(o,p){
    Object.assign(o,{grossura:.145,cab:[.31,.35,.58],tufoPata:o.crina,crina:null})
    o.pescoco={...o.pescoco,r0:.29,r1:.175}
    o.cauda={...o.cauda,r:.05}
    const juba=cavaloJuba(o)
    return (R,q)=>{
      juba(R,q)
      const [w,h,d]=o.cab
      if(p.pelagem!=='branco'&&p.pelagem!=='alazao')R.seg(q.cab,[0,h*.34,d*.1],[0,h*.07,d*.55],w*.1,w*.075,'#f4ecdc',{lados:5}) // estrela na testa
      cabresto(R,q.cab,o,'#c8382e')
    }
  },
  burro(o){
    Object.assign(o,{grossura:.15,cab:[.31,.35,.55],orelhaComp:.44})
    return (R,{tronco,cab})=>{
      const [w,h,d]=o.cab
      R.p(cab,'ico:2',[0,-h*.29,d*.82],[w*.46,h*.33,d*.2],'#efebe3') // focinho claro
      for(const s of par){
        R.p(cab,'ico:0',[s*w*.2,-h*.24,d*1.0],[w*.08,h*.07,.02],'#3a2a26')
        R.p(cab,'ico:1',[s*w*.33,h*.16,d*.22],[w*.17,h*.15,d*.1],'#efebe3',{det:true}) // contorno claro do olho
      }
      for(const or of cab.children.filter(b=>b.name==='orelha'))R.p(or,'ico:1',[0,o.orelhaComp*.33,w*.07],[w*.07,o.orelhaComp*.27,w*.04],'#d99f97')
      R.p(tronco,'cubo:0.3',[0,o.H*.47,o.L*.2],[o.W*.72,o.H*.08,o.L*.055],o.crina||'#4a4a4a') // cruz do lombo
      cabresto(R,cab,o,'#3566b8')
    }
  },
  porco(o){
    Object.assign(o,{grossura:.17,cab:[.46,.43,.38],cabeca:cabecaLeitao,inclinaCabeca:.16}) // na V7.2 o 1.25 deixava o focinho apontado para o chão
    o.pescoco={...o.pescoco,comp:.16,ang:1.22,y:.14}
    o.cauda={...o.cauda,comp:.24}
    return null
  },
}
// crina em mechas caídas para um lado e franja
function cavaloJuba(o){
  const crina=o.crina??o.franja
  return (R,{pes,cab})=>{
    const pc=o.pescoco,[w,h,d]=o.cab
    for(let i=0;i<9;i++){
      const f=i/8,r=raioPescoco(pc,f),y=pc.comp*(.04+f*.96)
      R.p(pes,'ico:1',[r*.12,y,-r*.92],[r*.42,pc.comp*.11,r*.5],crina,{rot:[.2,0,0]})
      R.p(pes,'ico:1',[r*.88,y-pc.comp*.07,-r*.55+(i%2)*r*.14],[r*.2,pc.comp*.13,r*.34],i%2?crina:tom(crina,1.25),{rot:[.35,0,.12]})
    }
    R.p(cab,'ico:1',[w*.04,h*.46,d*.14],[w*.17,h*.13,d*.19],crina,{rot:[.45,0,0]})
  }
}

// ---------- aves ----------
// penas compridas na ponta da asa, em leque
function penas(R,asas,env,corda,tons,n){
  for(const {ponta,s} of asas)for(let i=0;i<n;i++)R.p(ponta,'ico:1',[s*env*(.46-.035*i),0,-corda*(.3+.18*i)],[env*(.2-.025*i),corda*.07,corda*.12],tons[i%tons.length],{rot:[0,-s*.05*i,0]})
}
const faixa=(R,asas,env,corda,h,x,larg,c)=>{for(const {a,s} of asas)R.p(a,'cubo:0.2',[s*env*x,0,-corda*.55],[env*larg,h*.115,corda*.62],c)}
const asaEscura=(o,k)=>{const base=o.pelo,cache=new Map();o.pelo=(x,y,z,parte)=>{const c=base(x,y,z,parte);if(parte!=='asa'&&parte!=='ponta')return c;if(!cache.has(c))cache.set(c,tom(c,k));return cache.get(c)}}

const AVES={
  galinha(o,p){
    Object.assign(o,{cabeca:.084,envergadura:p.voando?.34:.21});asaEscura(o,.86)
    const [w,h,d]=o.corpo
    return (R,{cab,pes,cauda,asas})=>{
      const rc=o.cabeca
      R.p(pes,'ico:1',[0,o.pescoco*.12,-.008],[w*.27,o.pescoco*.62,w*.27],cor(o,'pescoco')) // golinha de penas
      for(let i=-2;i<=2;i++)R.p(cauda,'ico:1',[i*w*.075,h*(.24-.03*Math.abs(i)),-d*(.19+.015*Math.abs(i))],[w*.07,h*.3,d*.11],i%2?cor(o,'cauda'):tom(o.pelo(0,0,0,'cauda'),.82),{rot:[-.62,0,-i*.12]})
      R.p(cab,'ico:1',[0,rc*1.28,rc*.12],[rc*.15,rc*.5,rc*.3],o.crista)
      for(const s of par)R.p(cab,'ico:1',[s*rc*.14,-rc*.45,rc*.86],[rc*.13,rc*.34,rc*.15],o.crista)
      penas(R,asas,o.envergadura,h*.62,[tom(o.pelo(0,0,0,'ponta'),.9),cor(o,'ponta')],4)
    }
  },
  pato(o,p){
    Object.assign(o,{cabeca:.088,bicoL:.105,envergadura:p.voando?.4:.26})
    const [w,h]=o.corpo,selvagem=!!o.pelo&&o.colar&&o.pelo(0,0,0,'cabeca')!==o.pelo(0,0,0,'corpo')
    asaEscura(o,.84)
    return (R,{bico,cauda,asas})=>{
      const rc=o.cabeca,L=o.bicoL
      R.p(bico,'cubo:0.45',[0,-rc*.04,L*.72],[rc*.88,rc*.2,L*.72],o.bico)
      R.p(bico,'ico:0',[0,-rc*.03,L*1.07],[rc*.17,rc*.09,rc*.12],'#7a4a10')
      for(const s of par)R.p(bico,'ico:0',[s*rc*.16,rc*.11,L*.62],[rc*.06,rc*.04,rc*.1],'#7a4a10',{det:true})
      R.p(cauda,'ico:1',[0,h*.18,-o.corpo[2]*.3],[w*.07,h*.1,w*.16],cor(o,'cauda'),{rot:[.9,0,0]}) // pena encaracolada
      if(selvagem)faixa(R,asas,o.envergadura,h*.62,h,.34,.2,'#2f62c4')
      penas(R,asas,o.envergadura,h*.62,['#3d3a38',cor(o,'ponta')],4)
    }
  },
  passaro(o,p){
    Object.assign(o,{cabeca:.069,bicoL:.052,envergadura:p.voando?.2:.13});asaEscura(o,.72)
    const [w,h,d]=o.corpo,env=o.envergadura,corda=h*.62,base=o.pelo(0,0,0,'corpo')
    return (R,{cab,cauda,asas})=>{
      const rc=o.cabeca
      for(const {a,ponta,s} of asas){
        R.p(a,'ico:1',[s*env*.22,0,-corda*.78],[env*.27,h*.035,corda*.6],cor(o,'asa'))
        R.p(ponta,'ico:1',[s*env*.14,0,-corda*.82],[env*.26,h*.028,corda*.48],cor(o,'ponta'))
      }
      penas(R,asas,env,corda,[tom(base,.55),tom(base,.75)],4)
      for(let i=-1;i<=1;i++){
        R.p(cauda,'ico:1',[i*w*.16,0,-d*.55],[w*.11,h*.05,d*.3],tom(base,i?.6:.75),{rot:[.3,-i*.22,0]})
        R.p(cab,'ico:1',[i*rc*.18,rc*1.22-Math.abs(i)*rc*.12,-rc*.12],[rc*.13,rc*.36,rc*.18],tom(base,.8),{rot:[-.6,0,-i*.3]}) // topetinho
      }
      for(const s of par)R.p(cab,'ico:1',[s*rc*.72,rc*.05,rc*.55],[rc*.2,rc*.16,rc*.2],'#ff9d8a',{det:true})
    }
  },
  pombo(o,p){
    Object.assign(o,{cabeca:.06,envergadura:p.voando?.34:.21})
    const [w,h,d]=o.corpo
    return (R,{cab,bico,pes,cauda,asas})=>{
      const rc=o.cabeca,y=o.pescoco
      R.seg(pes,[0,y*.05,0],[0,y*.45,0],w*.235,w*.22,'#7a4f8f',{lados:8}) // furta-cor do pescoço
      R.seg(pes,[0,y*.45,0],[0,y*.85,0],w*.22,w*.205,'#2f8a6c',{lados:8})
      R.p(bico,'ico:1',[0,rc*.12,rc*.14],[rc*.22,rc*.13,rc*.2],'#eef0f1') // cera branca
      R.p(cauda,'cubo:0.3',[0,0,-d*.42],[w*.58,h*.1,d*.1],'#2f3b43',{rot:[.15,0,0]})
      const env=o.envergadura,corda=h*.62
      for(const x of [.16,.34])faixa(R,asas,env,corda,h,x,.075,'#2f3b43')
      penas(R,asas,env,corda,['#3d4a52','#5c6b75'],4)
    }
  },
}

// o passo casa com o arco da perna apoiada (e com a escala): o pé não patina quando o bicho anda
const passoFirme=(perna,A,p)=>4*perna*Math.sin(A)*(p.escala??1)
for(const [id,ajusta] of Object.entries(QUAD))MODELOS_V8[id]=(g,p)=>{
  const o=ESPECIES[id](p)
  o.extra=ajusta(o,p)??undefined
  o.firme=true;o.passo=passoFirme(o.perna+o.H*.42,.42,p)
  quad72(g,o,p,'v8/'+chaveDe(id,p))
}
for(const [id,ajusta] of Object.entries(AVES))MODELOS_V8[id]=(g,p)=>{
  const o=ESPECIES[id](p)
  o.extra=ajusta(o,p)
  o.firme=true;o.dobra=1.72;o.passo=passoFirme(o.perna+o.corpo[1]*.25,.55,p) // dobra: asa fechada rente ao corpo
  ave72(g,o,p,'v8/'+chaveDe(id,p)+(p.voando?'/voa':''))
  if(!p.voando)return
  // A caixa de montagem está no chão. Em voo ela acompanha a altura e a envergadura aberta (senão some da tela).
  const malha=g.children.find(m=>m.isSkinnedMesh)
  g.updateMatrixWorld(true);malha.skeleton.update();malha.computeBoundingBox()
  malha.boundingBox.getBoundingSphere(malha.boundingSphere).radius*=1.35
}

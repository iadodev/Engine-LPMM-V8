// V8, bancada bichos2: ovelha, cabra, boi, touro, zebra, coelho e cachorro de raça sobre o esqueleto da V7.2
// (1 desenho, LOD, piscar, abanar, pastar, sentar e deitar), com o passo firme de bichos.js.
import {MODELOS_V8} from '../../../assets/scenery/kit.js'
import {quad72,chaveDe,ESPECIES} from '../../../assets/scenery/v72_animais.js'

export const L2_BICHOS2={} // malha com esqueleto: registro direto no fim do arquivo

const par=[-1,1],TAU=Math.PI*2
const cor=(o,parte)=>(x,y,z)=>o.pelo(x,y,z,parte)
const raioPescoco=(pc,f)=>pc.r0+(pc.r1-pc.r0)*(f+.25)/1.25
const raioPata=(o,frente)=>Math.max(.025,Math.min(o.W,o.L)*o.grossura)*(frente?1:1.08)

function coleira(R,pes,pc,f,tira,pingente,r){
  const y=pc.comp*f,rr=raioPescoco(pc,f)*1.13,h=r*.55
  R.seg(pes,[0,y-h,0],[0,y+h,0],rr,rr*.99,tira,{lados:10})
  R.p(pes,'ico:1',[0,y-r*.9,rr+r*.25],[r,r,r*.6],pingente)
}
// casco fendido: o risco escuro na frente separa as duas unhas
function fenda(R,patas,o){
  const hc=Math.max(.03,o.perna*.11)
  for(const {canela,l2,frente} of patas){
    const r=raioPata(o,frente)*.58
    R.p(canela,'cubo:0.2',[0,-l2+hc*.5,r*1.2+.01],[r*.22,hc*.95,r*.3],'#0e0a08')
  }
}
// pata gordinha com riscos de dedo
function patinhas(R,patas,o){
  const r=raioPata(o,true)*.58,h=r*1.35
  for(const {canela,l2} of patas){
    R.p(canela,'ico:1',[0,-l2+.004+h/2,r*.55],[r*1.6,h/2,r*2],cor(o,'pata'))
    for(const j of [-.55,.55])R.p(canela,'cubo:0.2',[j*r,-l2+h*.42,r*2.45],[r*.14,h*.55,r*.2],'#3a2a22',{det:true})
  }
}
const ventas=(R,cab,w,h,d,c)=>{for(const s of par)R.p(cab,'ico:1',[s*w*.18,-h*.2,d*.81],[w*.09,h*.085,.022],c)}
const orelhasDe=(cab)=>cab.children.filter(b=>b.name==='orelha')
// chifre em trechos: pontos em frações da cabeça, raio afinando, ponta escura
function chifre(R,cab,[w,h,d],pontos,r0,r1,c,ponta){
  for(const s of par)for(let i=0;i<pontos.length-1;i++){
    const n=pontos.length-1,em=([x,y,z])=>[s*w*x,h*y,d*z]
    R.seg(cab,em(pontos[i]),em(pontos[i+1]),w*(r0+(r1-r0)*i/n),w*(r0+(r1-r0)*(i+1)/n),i===n-1?ponta:c,{lados:6})
  }
}

const QUAD={
  ovelha(o,p){
    Object.assign(o,{grossura:.11,cab:[.26,.27,.32]})
    const la=p.pelagem==='preta'?['#4a4441','#423c39','#544e4a']:['#f7f4ec','#ebe6da','#fffdf7']
    return (R,{tronco,pes,cab,patas})=>{
      const [w,h,d]=o.cab,{W,H,L}=o
      // velo em cachos: anéis de tufos na superfície do tronco
      for(let i=0;i<6;i++)for(let j=0;j<11;j++){
        const z=-.44+i*.176,a=(j+(i%2)*.5)/11*TAU,k=Math.sqrt(1-z*z*2.6)*1.04
        if(Math.sin(a)<-.8)continue
        R.p(tronco,'ico:0',[Math.cos(a)*W*.52*k,H*.06+Math.sin(a)*H*.52*k,z*L],[W*.15,H*.14,L*.1],la[(i+j*2)%3],{rot:[i,j,0]})
      }
      for(let i=0;i<7;i++){const a=i/7*TAU,r=raioPescoco(o.pescoco,.1);R.p(pes,'ico:0',[Math.sin(a)*r,o.pescoco.comp*.1,Math.cos(a)*r],[r*.55,r*.55,r*.55],la[i%3],{rot:[i,i,0]})}
      for(const [x,z] of [[-.22,.05],[.22,.05],[0,.22],[0,-.1]])R.p(cab,'ico:0',[w*x,h*.47,d*z],[w*.22,h*.17,d*.18],la[0],{rot:[x*4,z*9,0]})
      fenda(R,patas,o)
    }
  },
  cabra(o){
    Object.assign(o,{grossura:.12,chifres:null,cab:[.21,.23,.33]})
    o.cauda={...o.cauda,comp:.16,ang:-.7}
    return (R,{tronco,pes,cab,patas})=>{
      const [w,h,d]=o.cab,pc=o.pescoco
      chifre(R,cab,o.cab,[[.18,.36,.12],[.24,.82,0],[.34,1.05,-.25],[.48,1.0,-.52],[.58,.74,-.64]],.11,.025,'#8d7b6a','#5f5046')
      for(const s of par){
        R.seg(pes,[s*pc.r1*.7,pc.comp*.72,pc.r1*.75],[s*pc.r1*.9,pc.comp*.42,pc.r0*1.1],.016,.024,'#d7ccc8',{lados:5}) // brincos
        R.seg(tronco,[s*o.W*.13,-o.H*.52,-o.L*.17],[s*o.W*.17,-o.H*.78,-o.L*.17],.028,.018,'#d9968f',{lados:6})
      }
      R.p(tronco,'ico:1',[0,-o.H*.47,-o.L*.19],[o.W*.26,o.H*.17,o.L*.13],'#e5aba2') // úbere
      for(const [x,l] of [[-.1,.34],[.1,.34],[0,.44]])R.seg(cab,[w*x,-h*.52,d*.55],[w*x*1.4,-h*(.52+l*1.5),d*.45],w*.085,w*.015,'#8f857b',{lados:4}) // barbicha
      fenda(R,patas,o)
    }
  },
  boi(o){
    Object.assign(o,{grossura:.14,chifres:null})
    return (R,{tronco,pes,cab,patas})=>{
      const [w,h,d]=o.cab,pc=o.pescoco
      chifre(R,cab,o.cab,[[.3,.32,.02],[.9,.46,.06],[1.3,.66,.06],[1.45,1.05,.02]],.11,.02,'#f1e3c6','#4a3a2c')
      R.p(pes,'ico:1',[0,pc.comp*.05,pc.r0*.85],[pc.r0*.22,pc.comp*.7,pc.r0*.75],cor(o,'pescoco')) // barbela solta
      R.p(tronco,'ico:1',[0,-o.H*.38,o.L*.36],[o.W*.14,o.H*.28,o.L*.11],cor(o,'corpo'))
      ventas(R,cab,w,h,d,'#5a3228')
      R.p(cab,'ico:1',[0,h*.45,d*.1],[w*.2,h*.12,d*.13],'#6b3516') // topete
      const or=orelhasDe(cab)[1]
      R.p(or,'cubo:0.2',[w*.28,-h*.12,d*.02],[w*.16,h*.17,.02],'#ffcf2e') // brinco de identificação
      coleira(R,pes,pc,.42,'#3a2a1e','#c98d2a',.07)
      fenda(R,patas,o)
    }
  },
  touro(o){
    Object.assign(o,{grossura:.165,chifres:null,topete:null,cab:[.53,.48,.56]})
    o.pescoco={...o.pescoco,comp:.34,r0:.39,r1:.27}
    return (R,{tronco,pes,cab,patas})=>{
      const [w,h,d]=o.cab,pc=o.pescoco
      chifre(R,cab,o.cab,[[.3,.32,.04],[.86,.38,.12],[1.1,.66,.36],[1.02,1.0,.62]],.14,.025,'#efe2c4','#2a211a')
      R.p(tronco,'ico:2',[0,o.H*.46,o.L*.27],[o.W*.4,o.H*.3,o.L*.2],cor(o,'corpo')) // morrilho
      for(const s of par){
        R.p(tronco,'ico:1',[s*o.W*.36,o.H*.04,o.L*.27],[o.W*.24,o.H*.42,o.L*.15],cor(o,'corpo')) // paletas
        R.p(cab,'cubo:0.3',[s*w*.33,h*.27,d*.42],[w*.28,h*.085,d*.14],'#121111',{rot:[0,s*.45,s*.38]}) // cenho fechado
      }
      for(let i=-1;i<=1;i++)R.p(cab,'ico:0',[i*w*.14,h*.46,d*.14],[w*.13,h*.14,d*.12],'#141312',{rot:[0,i,i*.5]})
      ventas(R,cab,w,h,d,'#14100e')
      R.p(cab,'toro:12:0.2',[0,-h*.4,d*.83],[w*.15,w*.15,w*.15],'#e0b23a',{rot:[0,0,Math.PI*.75]}) // argola
      fenda(R,patas,o)
    }
  },
  zebra(o){
    const preto='#1f1f1f',claro='#f7f7f4'
    Object.assign(o,{grossura:.14,crina:null,franja:null,cab:[.3,.34,.57]})
    o.pescoco={...o.pescoco,r0:.27,r1:.17}
    return (R,{pes,cab,patas})=>{
      const [w,h,d]=o.cab,pc=o.pescoco
      // crina em pé, listrada como o pescoço
      for(let i=0;i<13;i++){
        const f=i/12,r=raioPescoco(pc,f)
        R.p(pes,'cubo:0.25',[0,pc.comp*f,-r-.035],[.055,pc.comp*.095,.15],i%2?claro:preto,{rot:[.2,0,0]})
      }
      R.p(cab,'cubo:0.3',[0,h*.52,d*.02],[w*.14,h*.24,d*.16],preto,{rot:[.35,0,0]})
      for(const or of orelhasDe(cab))R.p(or,'ico:0',[0,h*.4,0],[w*.08,h*.09,w*.055],preto) // ponta escura
      for(const s of par)R.p(cab,'ico:1',[s*w*.18,-h*.26,d*.97],[w*.09,h*.085,.025],'#0c0b0b')
      // anéis deitados nas pernas
      for(const {coxa,canela,l1,l2,frente} of patas){
        const r0=raioPata(o,frente),r1=r0*.72,r2=r0*.58
        for(const f of [.5,.76]){const r=(r0+(r1-r0)*f)*1.06;R.seg(coxa,[0,-l1*f,0],[0,-l1*(f+.11),0],r,r*.98,preto,{lados:8})}
        for(const f of [.12,.36,.6]){const r=(r1+(r2-r1)*f)*1.12;R.seg(canela,[0,-l2*f,0],[0,-l2*(f+.11),0],r,r*.97,preto,{lados:8})}
      }
    }
  },
  coelho(o){
    Object.assign(o,{grossura:.21,cab:[.22,.21,.21]})
    return (R,{tronco,cab,cauda,patas})=>{
      const [w,h,d]=o.cab,claro=cor(o,'focinho')
      for(const or of orelhasDe(cab)){
        R.p(or,'ico:1',[0,h*1.08,0],[w*.125,h*.4,w*.055],cor(o,'orelha')) // orelhas bem compridas
        R.p(or,'ico:1',[0,h*1.02,w*.035],[w*.07,h*.34,w*.035],'#f1b8c2')
      }
      for(const s of par){
        R.p(cab,'ico:1',[s*w*.13,-h*.17,d*.5],[w*.16,h*.13,d*.14],claro) // bochechas
        R.p(cab,'cubo:0.15',[s*w*.042,-h*.33,d*.6],[w*.072,h*.14,d*.05],'#fffef8') // dentões
        R.p(tronco,'ico:1',[s*o.W*.36,-o.H*.14,-o.L*.24],[o.W*.24,o.H*.42,o.L*.24],cor(o,'corpo')) // ancas
      }
      for(const {canela,l2,frente} of patas)if(!frente)R.p(canela,'ico:1',[0,-l2+.022,.04],[.032,.02,.085],cor(o,'pata')) // pés compridos
      R.p(cauda,'ico:1',[0,.03,0],[.072,.072,.066],'#ffffff')
    }
  },
  cachorro_raca(o,p){
    const raca=p.raca||'vira_lata',chato=raca==='pug'||raca==='buldogue'
    Object.assign(o,{grossura:.21,cab:o.cab.map(v=>v*1.12)})
    o.cauda={...o.cauda,r:o.cauda.r*1.4}
    o.pescoco={...o.pescoco,comp:o.pescoco.comp*(chato?1.1:1.35)}
    if(raca==='pug')o.cauda={...o.cauda,tipo:'enrolada',comp:.2,ang:-.7}
    if(raca==='buldogue')o.cauda={...o.cauda,tipo:'pompom',comp:.09}
    if(raca==='poodle')o.cauda={...o.cauda,ang:-.3,curva:0}
    return (R,{tronco,pes,cab,cauda,patas})=>{
      const [w,h,d]=o.cab,sf=o.focinhoComp,claro=cor(o,'focinho'),nariz=d*(.38+sf*.93),rc=Math.max(.018,o.W*.1)
      patinhas(R,patas,o)
      coleira(R,pes,o.pescoco,.72,'#d8342c','#ffca3a',rc)
      R.p(tronco,'ico:1',[0,-o.H*.13,o.L*.38],[o.W*.33,o.H*.34,o.L*.14],claro) // peitoral
      R.p(cab,'ico:1',[0,0,nariz],[w*(chato?.23:.18),h*.125,d*.095],'#1b1715')
      for(const s of par){
        R.p(cab,'ico:1',[s*w*.23,h*.41,d*.45],[w*.085,h*.045,d*.035],claro)
        R.p(cab,'ico:1',[s*w*.16,-h*.19,d*(.38+sf*.55)],[w*.17,h*.16,d*.17],claro)
      }
      if(chato){ // máscara, rugas e beiços caídos
        const mascara=raca==='pug'?'#2e2420':claro
        R.p(cab,'ico:1',[0,-h*.13,d*(.4+sf*.75)],[w*.28,h*.2,d*.16],mascara)
        for(const s of par){
          R.p(cab,'ico:1',[s*w*.22,-h*.33,d*(.38+sf*.5)],[w*.15,h*.19,d*.15],mascara)
          R.p(cab,'cone:4',[s*w*.11,-h*.3,d*(.38+sf*.95)+d*.06],[w*.035,h*.09,w*.03],'#fffdf2')
        }
        R.p(cab,'cubo:0.4',[0,h*.16,d*(.4+sf*.3)+d*.1],[w*.34,h*.055,d*.1],cor(o,'orelha'))
      }
      if(['salsicha','beagle','golden','labrador_preto'].includes(raca))for(const or of orelhasDe(cab)){
        const s=Math.sign(or.position.x)
        R.p(or,'ico:1',[s*w*.09,-h*.62,d*.02],[w*.13,h*.3,d*.19],cor(o,'orelha'))
      }
      if(raca==='husky'){
        R.p(cab,'cubo:0.3',[0,h*.34,d*.45],[w*.09,h*.3,d*.1],claro)
      }
      if(raca==='poodle'){ // tosa em pompons
        const la=cor(o,'corpo')
        R.p(cab,'ico:1',[0,h*.66,d*.02],[w*.36,h*.34,d*.3],la)
        for(const or of orelhasDe(cab))R.p(or,'ico:1',[Math.sign(or.position.x)*w*.1,-h*.58,0],[w*.22,h*.3,d*.24],la)
        for(const {canela,l2} of patas)R.p(canela,'ico:1',[0,-l2*.74,.004],[o.W*.19,o.W*.17,o.W*.19],la)
        R.p(ponta(cauda),'ico:1',[0,o.cauda.comp*.5,0],[o.W*.22,o.W*.22,o.W*.22],la)
        R.p(tronco,'ico:2',[0,o.H*.05,o.L*.24],[o.W*.62,o.H*.6,o.L*.25],la)
      }else if(raca!=='pug'&&raca!=='buldogue')R.p(ponta(cauda),'ico:1',[0,o.cauda.comp*.47,0],[o.cauda.r*1.2,o.cauda.comp*.14,o.cauda.r*1.2],claro)
    }
  },
}
const ponta=(cauda)=>cauda.children.find(b=>b.name==='cauda2')

for(const [id,ajusta] of Object.entries(QUAD))MODELOS_V8[id]=(g,p)=>{
  const o=ESPECIES[id](p)
  o.extra=ajusta(o,p)
  // passo casado com o arco da perna apoiada: o pé não patina
  o.firme=true;o.passo=4*(o.perna+o.H*.42)*Math.sin(.42)*(p.escala??1)
  quad72(g,o,p,'v8/'+chaveDe(id,p))
}

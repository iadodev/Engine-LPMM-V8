// V8: quadrúpedes e aves que ainda eram caixas. Usam o construtor de malha única da V7.2 (esqueleto rígido, LOD,
// andar, pastar, descansar), com cabeça, pelagem e peças próprias de cada espécie. Medidas iguais às dos modelos antigos.
import * as THREE from 'three'
import {MODELOS_V8} from './kit.js'
import {quad72,ave72,pelagem,olhos,orelha,cabecaBovino,cabecaPorco,chaveDe} from './v72_animais.js'

const par=[-1,1]
const seno=(n)=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}

// Cabeça de fera: crânio, bochechas, focinho afunilado com queixo móvel, nariz, olhos e orelhas da espécie.
function fera(R,cab,o,cp){
  const [w,h,d]=o.cab,f={w:.5,d:.42,y:-.14,ponta:.8,...o.foc}
  const a=w*f.w*.56,b=a*f.ponta,fim=d*(.32+f.d),y=h*f.y
  R.p(cab,'ico:2',[0,0,d*.06],[w*.5,h*.5,d*.45],cp('cabeca'))
  for(const s of par)R.p(cab,'ico:1',[s*w*.23,-h*.13,d*.2],[w*.25,h*.29,d*.25],cp('cabeca'))
  R.seg(cab,[0,y*.6,d*.18],[0,y,fim],a*1.15,b,cp('focinho'),{lados:8})
  R.p(cab,'ico:1',[0,y,fim],[b,b*.92,b*.62],cp('focinho'))
  if(o.nariz!==null)R.p(cab,'ico:1',[0,y+b*.56,fim+b*.42],[b*.5,b*.36,b*.34],o.nariz||'#241a18')
  const boca=R.osso(cab,0,y-b*.72,d*.26,'boca')
  R.seg(boca,[0,0,0],[0,-b*.08,fim-d*.28],b*.62,b*.5,cp('focinho'),{lados:7})
  const ol=olhos(R,cab,{x:w*(o.olhoX??.25),y:h*.17,z:d*(o.olhoZ??.4),r:w*(o.olho??.1),yaw:o.olhoYaw??.42,iris:o.iris||'#5a3518',fenda:o.fenda})
  const orelhas=[]
  for(const s of o.orelhas?par:[]){
    const tipo=o.orelhas,k=o.orelhaK??1,dentro=o.orelhaDentro||'#c98f86'
    if(tipo==='abano'){
      const or=orelha(R,cab,s,[w*.44,h*.16,-d*.02],[0,s*.32,0])
      R.p(or,'ico:2',[s*w*.4,-h*.14,0],[w*.46,h*.62,d*.055],cp('orelha'))
      R.p(or,'ico:1',[s*w*.4,-h*.16,d*.035],[w*.36,h*.49,d*.04],dentro)
      orelhas.push(or);continue
    }
    const longa=tipo==='longa',or=orelha(R,cab,s,[w*(tipo==='redonda'?.35:.28),h*(tipo==='redonda'?.37:.36),-d*.04],[0,0,-s*(longa?.75:tipo==='pontuda'?.24:.3)])
    if(tipo==='pontuda'){
      R.p(or,'cone:5',[0,h*.21*k,0],[w*.17,h*.46*k,w*.085],cp('orelha'))
      R.p(or,'cone:5',[0,h*.18*k,w*.04],[w*.1,h*.32*k,w*.05],dentro,{det:true})
      if(o.tufo)R.seg(or,[0,h*.4*k,0],[0,h*.66*k,0],w*.022,w*.006,o.tufo,{lados:4})
    }else{
      const e=longa?[w*.13,h*.36*k,w*.06]:[w*.16*k,h*.18*k,w*.075]
      R.p(or,'ico:1',[0,e[1]*.8,0],e,cp('orelha'))
      R.p(or,'ico:1',[0,e[1]*.8,e[2]*.55],[e[0]*.62,e[1]*.66,e[2]*.6],dentro,{det:true})
    }
    orelhas.push(or)
  }
  if(o.juba)for(let j=0;j<2;j++)for(let i=0;i<13;i++){
    const g=i/13*Math.PI*2,q=j?1.02:.79
    R.p(cab,'ico:1',[Math.sin(g)*w*.52*q,Math.cos(g)*h*.56*q-h*.1,-d*(j?.3:.05)],[w*.23,h*.25,d*.27],(i+j)%2?o.juba:o.juba2)
  }
  if(o.galhada)for(const s of par){
    const k=o.galhadaK??1,m=(x,yy,z)=>[s*w*x*k,h*(.36+yy*k),d*z*k],c=o.galhada
    R.seg(cab,m(.2,0,-.02),m(.5,.62,-.2),w*.06,w*.045,c,{lados:5})
    if(o.palma){
      R.p(cab,'ico:1',m(.98,.86,-.16),[w*.42*k,h*.3*k,d*.055],c,{rot:[.2,0,s*.42]})
      for(let i=0;i<5;i++)R.seg(cab,m(.72+.17*i,.95+.05*i,-.16),m(.76+.23*i,1.32-.03*i*i,-.1),w*.045,w*.015,c,{lados:4})
    }else{
      R.seg(cab,m(.5,.62,-.2),m(.62,1.3,-.02),w*.045,w*.018,c,{lados:5})
      for(const [p,q] of [[[.3,.22,-.07],[.38,.44,.28]],[[.5,.62,-.2],[.86,.98,-.3]],[[.56,.95,-.11],[.4,1.28,.12]]])R.seg(cab,m(...p),m(...q),w*.04,w*.014,c,{lados:4})
    }
  }
  if(o.chifre)for(const s of par){
    const k=o.chifre
    R.seg(cab,[s*w*.17,h*.4,0],[s*w*.22,h*(.4+k*.55),-d*.2],w*.065,w*.045,o.corChifre||'#352923',{lados:6})
    R.seg(cab,[s*w*.22,h*(.4+k*.55),-d*.2],[s*w*.17,h*(.4+k),-d*.12],w*.045,w*.012,o.corChifre||'#352923',{lados:6})
  }
  if(o.presas)for(const s of par)R.seg(cab,[s*b*.8,y-b*.35,fim-b*.4],[s*b*1.15,y+b*.75*o.presas,fim-b*.05],b*.17,b*.03,'#f4ead2',{lados:5})
  return {olhos:ol,orelhas,boca,focinho:new THREE.Vector3(0,y-b*.8,fim),raioFocinho:b*.3}
}

// d: comprimento, altura e largura do tronco, comprimento da perna.
function bicho({d:[L,H,W,perna],cor,barriga,dorso,meia,listras,pintas,malhas,partes={},pescoco=[.12,.6],rabo=['fina',.45,-2.5,.03],...o}){
  return {
    L,H,W,perna,pata:!o.casco,grossura:.17,peito:1.05,anca:1.03,quadrado:.72,passo:Math.max(.25,perna*2.2),
    pelo:pelagem({base:cor,barriga,alturaBarriga:perna+H*.3,dorso,alturaDorso:perna+H*.74,meia,alturaMeia:perna*(o.alturaMeia??.62),listras,pintas,malhas,
      partes:{focinho:barriga,...partes}}),
    pescoco:{comp:pescoco[0],ang:pescoco[1],r0:pescoco[2]??W*.34,r1:pescoco[3]??W*.28,y:pescoco[4]??.22,z:.4},
    cab:[W*.95,H*.76,L*.32],cabeca:fera,orelhas:'redonda',
    cauda:{tipo:rabo[0],comp:rabo[1],ang:rabo[2],r:rabo[3],curva:rabo[4]??.15,tufo:o.pontaRabo},
    ...o
  }
}
// Pelos duros ou placas distribuídos no dorso, sobre o elipsoide do tronco.
const espinhos=(n,comp,cores,raio=.012)=>(R,{tronco},o)=>{
  for(let i=0;i<n;i++){
    const u=(i+.5)/n,z=1-2*u,ang=(i*2.39996)%(Math.PI*2),r=Math.sqrt(1-z*z)
    const v=[Math.cos(ang)*r,Math.abs(Math.sin(ang))*r,z]
    const a=[v[0]*o.W*.47,v[1]*o.H*.46,v[2]*o.L*.48],k=comp*(.75+.5*seno(i))
    R.seg(tronco,a,[a[0]+v[0]*k,a[1]+(v[1]*.8+.25)*k,a[2]+(v[2]*.55-.5)*k],raio,raio*.12,cores[i%cores.length],{lados:4,det:i%2===1})
  }
}
const com=(e,fn)=>{const o=bicho(e);o.extra=(R,p)=>fn(R,p,o);return o}
const pintado={cor:'#33211a',esc:9,raio:.27,partes:['corpo','perna','pescoco','cabeca','cauda']}
const felino=(d,cor,x={})=>bicho({d,cor,barriga:'#fbefd8',cab:[d[2]*.86,d[1]*.74,d[0]*.24],foc:{w:.56,d:.24,y:-.16},iris:'#d9a13a',orelhaDentro:'#5b3a2a',grossura:.18,
  rabo:['fina',d[0]*.6,-2.45,d[2]*.065,.65],pescoco:[d[1]*.2,.75],abana:2.2,detalheTronco:3,...x})
const cervo=(d,cor,x={})=>bicho({d,cor,casco:'#2c211b',cab:[d[2]*.62,d[1]*.5,d[0]*.3],foc:{w:.6,d:.55,y:-.2,ponta:.66},orelhas:'longa',grossura:.13,joelho:.52,
  olhoYaw:.7,olhoX:.36,olhoZ:.22,rabo:['pompom',d[1]*.28,-2.2],pescoco:[d[1]*.85,.5,d[2]*.27,d[2]*.19],peito:1.04,quadrado:.62,...x})
const urso=(d,cor,x={})=>bicho({d,cor,cab:[d[2]*.62,d[1]*.56,d[0]*.31],foc:{w:.5,d:.3,y:-.16},grossura:.24,peito:1.03,anca:1.08,quadrado:.8,rabo:['pompom',d[1]*.18,-2.2],
  pescoco:[d[1]*.12,.95,d[2]*.36,d[2]*.31],orelhaK:.92,...x})
const roedor=(d,cor,x={})=>bicho({d,cor,cab:[d[2]*.82,d[1]*.78,d[0]*.36],foc:{w:.52,d:.24,y:-.18},grossura:.17,anca:1.13,peito:.96,quadrado:.86,olho:.13,iris:'#20130e',
  rabo:['pompom',d[1]*.2,-2.2],pescoco:[d[1]*.12,.8,d[2]*.34,d[2]*.3],...x})
const gado=(d,cor,x={})=>bicho({d,cor,casco:'#241d1a',cabeca:cabecaBovino,cab:[d[2]*.54,d[1]*.48,d[0]*.27],focinho:'#3b2f2b',chifres:'longos',corChifre:'#2a2523',iris:'#2a1a12',
  grossura:.14,peito:1.1,quadrado:.6,rabo:['tufo',d[1]*.95,-2.9,.03,.05],pontaRabo:'#1d1612',pescoco:[d[1]*.38,1,d[2]*.36,d[2]*.28],inclinaCabeca:.45,abana:1.6,...x})
const lanudo=(d,cor,x={})=>bicho({d,cor,casco:'#352c28',la:true,cab:[d[2]*.5,d[1]*.46,d[0]*.27],foc:{w:.62,d:.42,y:-.2},orelhas:'pontuda',orelhaK:1.35,grossura:.13,
  olhoX:.34,olhoYaw:.6,rabo:['pompom',d[1]*.3,-2.2],...x})

const ESPECIES={
  leao:()=>felino([1.5,.6,.55,.55],'#dca04a',{cab:[.42,.4,.38],juba:'#8d4d1e',juba2:'#a9632a',rabo:['tufo',.9,-2.6,.03,.35],pontaRabo:'#6b3a18',detalheTronco:2,partes:{focinho:'#f5d9a8',orelha:'#b9762f'}}),
  tigre:()=>felino([1.6,.55,.5,.55],'#f08a24',{listras:{cor:'#24180f',freq:20,limiar:.42,ruido:2.6,partes:['corpo','perna','pescoco','cabeca','cauda']},troncoAneis:26,partes:{focinho:'#fff3e0'}}),
  onca:()=>felino([1.5,.5,.45,.5],'#e8a63a',{pintas:{...pintado,esc:8,raio:.31},partes:{focinho:'#fff3d6'}}),
  leopardo:()=>felino([1.3,.45,.36,.5],'#dfae58',{pintas:{...pintado,esc:11},partes:{focinho:'#f7e7c4'}}),
  guepardo:()=>felino([1.2,.36,.28,.62],'#e3b061',{pintas:{...pintado,cor:'#261d18',esc:14,raio:.25},peito:1.14,anca:.95,grossura:.17,partes:{focinho:'#f5e6c8'}}),
  jaguatirica:()=>felino([.9,.32,.26,.38],'#d6a052',{pintas:{...pintado,esc:14,raio:.3},partes:{focinho:'#fbefd8'}}),
  lince:()=>felino([.9,.4,.3,.45],'#c3a074',{orelhas:'pontuda',tufo:'#2b211c',pintas:{cor:'#8a6a47',esc:13,raio:.2,partes:['corpo','perna']},rabo:['fina',.16,-1.9,.035,0],partes:{focinho:'#f3e6d2'}}),
  hiena:()=>bicho({d:[1.1,.5,.4,.55],cor:'#b39767',pintas:{cor:'#4e3b26',esc:9,raio:.26,partes:['corpo','perna']},peito:1.14,anca:.9,cab:[.33,.32,.34],foc:{w:.62,d:.42,y:-.13},rabo:['peluda',.36,-2.6,.045],crina:'#5b452d',pescoco:[.24,.68,.16,.13],partes:{focinho:'#4b3829',cauda:'#4b3829'}}),
  lobo:()=>bicho({d:[1,.38,.32,.45],cor:'#858b95',barriga:'#e6e6ea',dorso:'#5a606a',cab:[.29,.27,.32],foc:{w:.5,d:.56,y:-.12,ponta:.7},orelhas:'pontuda',iris:'#d8a93a',rabo:['peluda',.46,-2.5,.06],pescoco:[.2,.7],partes:{focinho:'#d9dbe0'}}),
  lobo_guara:()=>bicho({d:[.95,.36,.3,.75],cor:'#d9642a',barriga:'#efa873',meia:'#231c1a',alturaMeia:.78,cab:[.25,.24,.3],foc:{w:.46,d:.6,y:-.12,ponta:.66},orelhas:'pontuda',orelhaK:1.45,crina:'#2b211e',rabo:['peluda',.42,-2.5,.055],pescoco:[.27,.55],partes:{focinho:'#2b2320',cauda:'#f1e6da',pata:'#1d1817'}}),
  raposa:()=>bicho({d:[.75,.28,.24,.32],cor:'#e06c34',barriga:'#fff8ef',meia:'#3a2620',cab:[.22,.21,.22],foc:{w:.42,d:.6,y:-.16,ponta:.56},orelhas:'pontuda',orelhaK:1.3,rabo:['peluda',.52,-2.1,.075,.25],pescoco:[.12,.62],partes:{focinho:'#fff8ef',orelha:'#4a2a1c',pata:'#2d1e19'}}),
  urso:()=>urso([1.4,.8,.8,.45],'#754a2c',{partes:{focinho:'#c2946a'}}),
  urso_polar:()=>urso([1.9,.95,.9,.55],'#f2f1ea',{cab:[.45,.4,.5],foc:{w:.52,d:.36,y:-.14},pescoco:[.26,.85,.32,.25],partes:{focinho:'#e9e6da'}}),
  panda:()=>com({d:[1.3,.75,.75,.4],cor:'#f7f6f1',meia:'#1f1f22',alturaMeia:2,cab:[.52,.47,.42],foc:{w:.42,d:.26,y:-.2},grossura:.25,quadrado:.84,rabo:['pompom',.14,-2.2],pescoco:[.08,.95,.27,.24],orelhaDentro:'#2c2c30',orelhaK:1.1,
    partes:{orelha:'#1f1f22',pata:'#1f1f22',focinho:'#f7f6f1',perna:'#1f1f22'}},(R,{cab,tronco},o)=>{
      for(const s of par)R.p(cab,'ico:1',[s*.125,.05,.145],[.085,.1,.05],'#1f1f22',{rot:[0,s*.4,s*.5]})
      R.p(tronco,'anel:14:.84:12',[0,.02,.36],[o.W*.51,o.H*.51,.13],'#1f1f22')
    }),
  macaco:()=>com({d:[.6,.4,.35,.35],cor:'#74492b',barriga:'#d8ab7f',cab:[.31,.3,.27],foc:{w:.6,d:.18,y:-.22,ponta:.9},nariz:'#5c3b2a',orelhaK:1.35,orelhaDentro:'#e7c39a',grossura:.13,anca:.95,quadrado:.85,olho:.12,rabo:['fina',.62,-1.5,.024,1.2],pescoco:[.08,.7],
    partes:{focinho:'#e7c39a',pata:'#4c2f1e'}},(R,{cab})=>R.p(cab,'ico:1',[0,.03,.09],[.12,.1,.055],'#e7c39a')),
  elefante:()=>com({d:[2.6,1.6,1.4,1.1],cor:'#8d949d',cab:[.88,.95,.72],foc:{w:.5,d:.1,y:-.2},nariz:null,orelhas:'abano',orelhaDentro:'#b39a9a',olho:.055,olhoX:.38,grossura:.22,joelho:.48,peito:1,quadrado:.72,passo:2.4,casco:'#767c85',rabo:['tufo',.85,-2.95,.035,0],pontaRabo:'#3c3f45',pescoco:[.1,1.1,.55,.46]},
    (R,{cab})=>{
      const seg=[];let pai=cab,p=[0,-.2,.42]
      for(let i=0;i<6;i++){
        const b=R.osso(pai,...p,'tromba');b.rotation.x=i===0?.12:-.02
        R.seg(b,[0,.03,0],[0,-.215,0],.165-.018*i,.15-.018*i,i%2?'#868d96':'#8d949d',{lados:8})
        seg.push(b);pai=b;p=[0,-.2,0]
      }
      for(const s of par){R.seg(cab,[s*.2,-.3,.34],[s*.25,-.52,.6],.055,.045,'#f3ead6');R.seg(cab,[s*.25,-.52,.6],[s*.23,-.45,.86],.045,.012,'#f3ead6')}
      return t=>seg.forEach((b,i)=>{b.rotation.x=(i?.03:.12)+Math.sin(t*.9-i*.42)*.055*(i+1)*.55-(i>3?.2:0);b.rotation.z=Math.sin(t*.63-i*.5)*.045})
    }),
  girafa:()=>com({d:[1.6,.8,.6,1.6],cor:'#efc668',malhas:{cor:'#9c5a28',esc:5.2,limiar:.47},cab:[.27,.3,.42],foc:{w:.62,d:.62,y:-.2,ponta:.7},orelhas:'longa',olhoX:.38,olhoYaw:.8,olhoZ:.2,casco:'#4a3121',grossura:.13,joelho:.52,detalheTronco:3,quadrado:.6,peito:1.12,anca:.95,passo:3,crina:'#7d4a24',rabo:['tufo',.8,-2.95,.025,0],pescoco:[1.9,.3,.27,.14,.15],partes:{focinho:'#e3b25d'}},
    (R,{cab})=>{for(const s of par){R.seg(cab,[s*.06,.12,0],[s*.075,.29,-.03],.024,.02,'#d9a850');R.p(cab,'ico:1',[s*.075,.3,-.03],[.034,.03,.034],'#4a2d1b')}}),
  rinoceronte:()=>com({d:[2.6,1.1,1.1,.65],cor:'#87959c',cab:[.56,.52,.75],foc:{w:.68,d:.42,y:-.2,ponta:.85},nariz:null,orelhas:'pontuda',olho:.055,olhoX:.4,olhoYaw:.8,grossura:.22,casco:'#5f6b71',peito:1.08,passo:2,rabo:['tufo',.6,-2.95,.028,0],pescoco:[.3,1.2,.46,.36]},
    (R,{cab,tronco},o)=>{
      R.seg(cab,[0,.02,.5],[0,.34,.62],.11,.05,'#d5cbb8',{lados:8});R.seg(cab,[0,.34,.62],[0,.5,.6],.05,.01,'#d5cbb8',{lados:8})
      R.seg(cab,[0,.12,.27],[0,.31,.31],.08,.012,'#c9bfac',{lados:7})
      for(const z of [.5,-.32])R.p(tronco,'anel:16:.72:14',[0,0,z],[o.W*.525,o.H*.525,.17],'#7c8a92')
    }),
  hipopotamo:()=>com({d:[2.6,1.2,1.3,.45],cor:'#7f6679',barriga:'#cf9da8',cab:[.76,.62,.74],foc:{w:.92,d:.5,y:-.16,ponta:1.04},nariz:null,orelhaK:.7,olho:.065,olhoX:.3,grossura:.23,casco:'#5e4b59',quadrado:.82,passo:1.6,rabo:['fina',.3,-2.8,.04],pescoco:[.18,1.25,.54,.46],partes:{focinho:'#a07a88'}},
    (R,{cab})=>{for(const s of par){R.p(cab,'ico:1',[s*.17,.14,.73],[.06,.045,.05],'#5e4b59');R.seg(cab,[s*.24,-.28,.62],[s*.25,-.12,.68],.04,.022,'#f3ead6')}}),
  camelo:()=>com({d:[1.9,.8,.6,1.2],cor:'#cf9f63',cab:[.27,.3,.42],foc:{w:.66,d:.56,y:-.2,ponta:.86},orelhaK:.8,olhoX:.38,olhoYaw:.8,casco:'#7a5634',grossura:.15,joelho:.52,passo:2.6,quadrado:.65,rabo:['tufo',.6,-2.95,.025,0],pontaRabo:'#7a5634',pescoco:[.95,.85,.19,.13,-.05],inclinaCabeca:.05,partes:{focinho:'#b9854d'}},
    (R,{tronco})=>{for(const z of [.36,-.36]){R.p(tronco,'ico:2',[0,.42,z],[.2,.4,.25],'#c08e52');R.p(tronco,'ico:1',[0,.72,z],[.1,.13,.12],'#a87640')}}),
  capivara:()=>roedor([1.1,.5,.5,.25],'#8b6343',{cab:[.33,.33,.4],foc:{w:.82,d:.42,y:-.1,ponta:.98},olho:.085,orelhaK:.72,partes:{focinho:'#6a4936',pata:'#4b3427'}}),
  cutia:()=>roedor([.5,.28,.22,.24],'#bd7c3e',{dorso:'#8d5a2d',cab:[.16,.18,.2],partes:{pata:'#4b3225'}}),
  paca:()=>roedor([.6,.32,.28,.2],'#704526',{pintas:{cor:'#f3ecdf',esc:13,raio:.24,partes:['corpo']},detalheTronco:3,partes:{focinho:'#d9c4ab'}}),
  hamster:()=>roedor([.14,.1,.1,.03],'#dea052',{barriga:'#fff9ee',cab:[.085,.08,.07],orelhaK:1.25,orelhaDentro:'#f0b8ae',nariz:'#e08d86',grossura:.16}),
  rato:()=>roedor([.2,.08,.07,.04],'#8f9095',{cab:[.058,.058,.08],foc:{w:.5,d:.42,y:-.12,ponta:.5},orelhaK:1.7,orelhaDentro:'#e9b3ac',nariz:'#d98c86',rabo:['fina',.2,-1.75,.0065,.12],partes:{cauda:'#dba49c',pata:'#dba49c'}}),
  esquilo:()=>roedor([.26,.16,.14,.08],'#9c4f28',{barriga:'#f4ddb4',cab:[.125,.125,.13],foc:{w:.46,d:.28,y:-.16,ponta:.66},orelhas:'pontuda',rabo:['peluda',.26,-.45,.05,-.45],partes:{cauda:'#8a4320'}}),
  castor:()=>com({...{d:[.7,.32,.35,.14],cor:'#67432f',cab:[.26,.25,.26],foc:{w:.62,d:.28,y:-.16},grossura:.16,anca:1.12,quadrado:.86,orelhaK:.75,rabo:['fina',.1,-1.7,.05],pescoco:[.05,.95],partes:{pata:'#2f2420'}}},
    (R,{cauda,cab})=>{
      R.p(cauda,'ico:2',[0,.23,0],[.1,.2,.022],'#3a302c')
      for(let i=0;i<4;i++)R.p(cauda,'cubo:.2',[0,.12+i*.065,.02],[.13-.012*i,.008,.012],'#544640',{det:true})
      for(const s of par)R.p(cab,'cubo:.2',[s*.013,-.105,.155],[.022,.055,.014],'#f0a43c')
    }),
  lontra:()=>bicho({d:[.8,.22,.2,.14],cor:'#573a2b',barriga:'#bfa592',cab:[.18,.15,.2],foc:{w:.66,d:.26,y:-.16,ponta:.9},orelhaK:.7,rabo:['fina',.42,-1.85,.045,.1],pescoco:[.14,.9],anca:1.08,partes:{focinho:'#c7b09e'}}),
  furao:()=>com({d:[.45,.14,.13,.1],cor:'#e4d6bf',meia:'#5b4132',cab:[.105,.1,.13],foc:{w:.52,d:.34,y:-.14,ponta:.7},nariz:'#c98a80',rabo:['peluda',.17,-2,.028],pescoco:[.1,.72],partes:{cauda:'#5b4132',focinho:'#f7efe2',pata:'#3f2d24'}},(R,{cab})=>{for(const s of par)R.p(cab,'ico:1',[s*.028,.015,.045],[.028,.022,.022],'#5b4132')}),
  texugo:()=>com({d:[.7,.28,.32,.15],cor:'#8f8f8d',meia:'#29282a',alturaMeia:1.2,cab:[.2,.19,.28],foc:{w:.5,d:.42,y:-.14,ponta:.7},orelhaK:.75,rabo:['peluda',.16,-2.2,.035],pescoco:[.08,.95],partes:{cabeca:'#f1efe8',focinho:'#f1efe8',pata:'#29282a',orelha:'#29282a'}},
    (R,{cab})=>{for(const s of par)R.p(cab,'ico:1',[s*.058,.035,.08],[.03,.05,.115],'#29282a')}),
  suricato:()=>bicho({d:[.3,.14,.12,.12],cor:'#c4a173',barriga:'#efe0c6',listras:{cor:'#8d6e4e',freq:62,limiar:.6,partes:['corpo']},cab:[.1,.095,.11],foc:{w:.46,d:.4,y:-.14,ponta:.56},orelhaK:.75,rabo:['fina',.22,-2.3,.013,.3],pescoco:[.08,.4],partes:{orelha:'#4a3a2e',focinho:'#efe0c6'}}),
  gamba:()=>com({d:[.45,.22,.2,.14],cor:'#454448',barriga:'#d8d5d0',cab:[.145,.14,.19],foc:{w:.5,d:.5,y:-.12,ponta:.5},nariz:'#e29a98',orelhaK:1.2,rabo:['fina',.38,-2,.016,.5],pescoco:[.07,.85],partes:{cabeca:'#efece6',focinho:'#efece6',orelha:'#2b2a2d',cauda:'#d9a79c'}},
    (R,{cab})=>{R.p(cab,'cubo:.3',[0,.065,.03],[.03,.02,.13],'#454448');for(const s of par)R.p(cab,'ico:1',[s*.036,.022,.062],[.024,.022,.02],'#38363a')}),
  quati:()=>bicho({d:[.55,.26,.22,.22],cor:'#9a5f34',barriga:'#dcb990',cab:[.16,.16,.19],foc:{w:.42,d:.86,y:-.1,ponta:.5},listras:{cor:'#4a3021',freq:36,limiar:.1,ruido:.2,partes:['cauda']},rabo:['peluda',.5,-.75,.034,.2],pescoco:[.09,.8],partes:{focinho:'#5a3b2b',pata:'#33231b'}}),
  tamandua:()=>com({d:[1.2,.5,.4,.35],cor:'#86725d',cab:[.17,.17,.26],foc:{w:.62,d:1.35,y:-.18,ponta:.42},orelhaK:.7,olho:.085,grossura:.2,rabo:['peluda',.8,-2.15,.12,.1],pescoco:[.2,.95,.15,.1],crina:'#4a3a2e',partes:{cauda:'#54402f'}},
    (R,{tronco},o)=>{for(const s of par){R.p(tronco,'ico:2',[s*o.W*.36,.06,.28],[.075,.18,.34],'#1f1c1b',{rot:[-.5,0,0]});R.p(tronco,'ico:1',[s*o.W*.385,.15,.22],[.055,.035,.34],'#efe6d6',{rot:[-.5,0,0]})}}),
  anta:()=>com({d:[1.6,.75,.6,.55],cor:'#4b4643',cab:[.31,.34,.46],foc:{w:.58,d:.48,y:-.18,ponta:.62},nariz:null,orelhaK:.95,orelhaDentro:'#efe9e0',casco:'#292524',grossura:.19,quadrado:.78,rabo:['pompom',.13,-2.2],pescoco:[.26,.85,.22,.17],crina:'#2f2b29',partes:{focinho:'#5a5451'}},
    (R,{cab})=>{R.seg(cab,[0,-.05,.34],[0,-.15,.5],.075,.05,'#5a5451',{lados:8})}),
  javali:()=>bicho({d:[1.1,.6,.5,.32],cor:'#4f382c',cabeca:(R,cab,o,cp)=>{const r=cabecaPorco(R,cab,o,cp);for(const s of par)R.seg(cab,[s*.075,-.1,.29],[s*.105,.015,.31],.018,.004,'#f3ead6',{lados:5});return r},cab:[.34,.36,.42],focinho:'#7a5a4a',
    casco:'#241b18',grossura:.14,peito:1.12,anca:.94,crina:'#2f211a',rabo:['tufo',.24,-2.7,.014],pescoco:[.12,1.25,.21,.18],inclinaCabeca:1.05}),
  tatu:()=>com({d:[.6,.28,.36,.12],cor:'#8f7c66',barriga:'#c9ab8c',cab:[.15,.14,.22],foc:{w:.5,d:.5,y:-.14,ponta:.5},orelhas:'pontuda',orelhaK:1.25,grossura:.14,quadrado:.86,rabo:['fina',.3,-1.85,.03,.12],pescoco:[.06,1.05],partes:{focinho:'#b99c80',cauda:'#7d6a55'}},
    (R,{tronco,cab},o)=>{
      for(let i=0;i<9;i++){
        const u=(i-4)/4,f=Math.sqrt(1-.62*u*u),larga=Math.abs(i-4)>2
        R.p(tronco,'ico:2',[0,o.H*.08,-u*o.L*.41],[o.W*.55*f,o.H*.57*f,o.L*(larga?.12:.062)],i%2?'#7d6a55':'#a08b73')
      }
      R.p(cab,'ico:1',[0,.045,.04],[.07,.035,.095],'#7d6a55')
    }),
  ourico:()=>com({d:[.3,.16,.2,.06],cor:'#7a5c45',barriga:'#d9bd9a',cab:[.12,.115,.12],foc:{w:.46,d:.5,y:-.18,ponta:.44},orelhaK:.9,grossura:.15,quadrado:.9,rabo:['pompom',.03,-2.2],pescoco:[.04,1],partes:{focinho:'#d9bd9a'}},espinhos(130,.055,['#4a372b','#e4d3b6','#6d5240'],.0058)),
  porco_espinho:()=>com({d:[.6,.3,.35,.14],cor:'#3a2a24',cab:[.2,.2,.22],foc:{w:.6,d:.26,y:-.16},orelhaK:.7,grossura:.15,quadrado:.88,rabo:['pompom',.06,-2.2],pescoco:[.06,1],partes:{focinho:'#6b5145'}},espinhos(120,.24,['#f2e8d3','#2b211d','#f2e8d3'],.0075)),
  bufalo:()=>gado([2,.9,.85,.7],'#34302f',{corChifre:'#4b4541',focinho:'#1f1c1b'}),
  bisao:()=>com({d:[2.1,1.1,.9,.65],cor:'#5b3f2e',casco:'#1f1917',cabeca:cabecaBovino,cab:[.5,.52,.5],focinho:'#2b201b',chifres:'curtos',corChifre:'#2a2523',topete:'#2f1f17',barba:'#2f1f17',grossura:.15,peito:1.2,anca:.86,rabo:['tufo',.6,-2.9,.03],pescoco:[.26,1.25,.42,.34],inclinaCabeca:.6,quadrado:.68},
    (R,{tronco},o)=>{
      R.p(tronco,'ico:2',[0,.32,.42],[.4,.52,.5],'#4a3122')
      for(let i=0;i<22;i++){const a=i*2.4;R.p(tronco,'ico:1',[Math.cos(a)*o.W*.4,Math.sin(a)*.42+.12,.42+.4*seno(i)],[.17,.2,.17],i%2?'#3b271c':'#4a3122')}
    }),
  iaque:()=>com({d:[1.9,.95,.85,.55],cor:'#3a2721',casco:'#1f1917',cabeca:cabecaBovino,cab:[.44,.46,.48],focinho:'#a89a90',chifres:'longos',corChifre:'#d9d0c0',topete:'#2b1c17',grossura:.14,peito:1.1,rabo:['crina',.65,-2.85,.05],pescoco:[.3,1.1,.34,.28],inclinaCabeca:.5,quadrado:.68},
    (R,{tronco},o)=>{for(const s of par)for(let i=0;i<13;i++){const z=(i-6)*.135;R.seg(tronco,[s*o.W*.43,.12,z],[s*(o.W*.46+.03*seno(i)),-.52-.17*seno(i+4),z+.03],.095,.03,i%2?'#2f1f19':'#46302a',{lados:5})}}),
  gnu:()=>gado([1.8,.85,.6,.8],'#5c636c',{cab:[.31,.44,.52],focinho:'#262524',crina:'#232222',barba:'#232222',listras:{cor:'#454b53',freq:15,limiar:.45,partes:['corpo','pescoco']},anca:.92,peito:1.12,rabo:['crina',.75,-2.95,.03],pescoco:[.42,.9,.25,.19]}),
  veado:()=>cervo([1.2,.5,.38,.85],'#a06638',{barriga:'#efd9b8',pintas:{cor:'#f1dfc2',esc:13,raio:.17,partes:['corpo']},galhada:'#cdb58d',galhadaK:.85,partes:{cauda:'#fff8ec',focinho:'#c99d70'}}),
  rena:()=>cervo([1.6,.7,.55,.75],'#80634f',{barriga:'#e4d9ca',galhada:'#cfc2b2',galhadaK:1.25,cab:[.27,.3,.42],pescoco:[.5,.75,.19,.15],partes:{pescoco:'#e4d9ca',cauda:'#fff8ec',focinho:'#6b5141'}}),
  cervo_pantanal:()=>cervo([1.6,.7,.5,.85],'#b3611f',{meia:'#2f1f19',alturaMeia:.5,galhada:'#d9c69f',galhadaK:1.15,cab:[.27,.29,.42],pescoco:[.52,.62,.17,.13],partes:{focinho:'#3a2620',orelha:'#d9a26b'}}),
  alce:()=>com({d:[1.9,.85,.7,1.1],cor:'#533a2c',meia:'#a48e7a',casco:'#241b17',cab:[.33,.38,.56],foc:{w:.76,d:.62,y:-.2,ponta:1},orelhas:'longa',grossura:.13,joelho:.52,olhoX:.38,olhoYaw:.8,olhoZ:.15,galhada:'#c9b89c',galhadaK:1.5,palma:true,peito:1.12,anca:.93,rabo:['pompom',.12,-2.2],pescoco:[.56,.78,.27,.21],quadrado:.62,partes:{focinho:'#6b4d3b'}},
    (R,{pes})=>R.seg(pes,[0,.34,.17],[0,.12,.34],.06,.02,'#3a281e',{lados:5})),
  antilope:()=>cervo([1.3,.55,.4,.8],'#c3884e',{barriga:'#fffaf0',chifre:1.5,rabo:['tufo',.28,-2.85,.013],cab:[.22,.25,.36],pescoco:[.45,.5,.14,.1],partes:{focinho:'#f3e4cf'}}),
  lhama:()=>lanudo([1.2,.55,.45,.85],'#ebe4da',{pescoco:[.85,.22,.17,.13],partes:{focinho:'#cdbfae',la:'#f5efe6',perna:'#d8cdbf'}}),
  alpaca:()=>com({d:[1,.6,.45,.65],cor:'#ead9bd',casco:'#352c28',la:true,cab:[.24,.25,.25],foc:{w:.52,d:.34,y:-.22},orelhas:'pontuda',orelhaK:1.1,grossura:.15,olhoX:.32,olhoYaw:.55,rabo:['pompom',.18,-2.2],pescoco:[.55,.25,.17,.15],partes:{la:'#f2e4ca'}},
    (R,{cab,pes})=>{for(let i=0;i<7;i++)R.p(cab,'ico:1',[(i%3-1)*.06,.11+.02*(i%2),.03-.04*Math.floor(i/3)],[.065,.06,.065],'#f2e4ca');for(let i=0;i<9;i++)R.p(pes,'ico:1',[Math.sin(i*2.4)*.06,.02+.055*i,Math.cos(i*2.4)*.06],[.13,.09,.13],'#f2e4ca')}),
  jacare:()=>com({d:[2.4,.3,.55,.16],cor:'#4a6638',barriga:'#cdd9a6',partes:{focinho:'#557242',cauda:'#45602f'},cab:[.34,.2,.42],foc:{w:.78,d:1.02,y:-.06,ponta:.72},nariz:'#33472a',orelhas:null,olho:.13,olhoX:.27,olhoZ:.18,iris:'#e0b93a',fenda:true,grossura:.17,quadrado:.72,peito:1,anca:1,passo:.6,rabo:['fina',1.35,-1.66,.15,.03],pescoco:[.12,1.45,.2,.17,.05],inclinaCabeca:.04},
    (R,{tronco,cauda,cab},o)=>{
      for(let i=0;i<13;i++)for(const s of [-1,0,1])R.p(tronco,'cone:4',[s*.13,.135-Math.abs(s)*.022,.95-i*.155],[.045,.075,.06],i%2?'#33472a':'#5b7a45',{det:s!==0&&i%2===1})
      for(let i=0;i<9;i++)for(const s of i<5?par:[0])R.p(cauda,'cone:4',[s*.05,.1+i*.13,.13-.008*i],[.03,.09,.045],'#33472a',{rot:[Math.PI/2,0,0]})
      for(const s of par)for(let i=0;i<8;i++)R.p(cab,'cone:4',[s*(.118-.0045*i),-.055,.2+i*.042],[.009,.034,.009],'#fbf5e4',{rot:[Math.PI,0,0],det:i%2===1})
    }),
  dinossauro_pescoco:(p)=>com({d:[4,2.2,2.2,2],cor:p.cor,barriga:'#dbe7ef',partes:{focinho:p.cor},cab:[.62,.5,.72],foc:{w:.72,d:.42,y:-.12,ponta:.92},nariz:null,orelhas:null,olho:.12,iris:'#d9a13a',casco:'#5a5148',grossura:.2,joelho:.5,passo:4,quadrado:.72,abana:1,rabo:['fina',2.3,-1.75,.52,.12],pescoco:[3.4,.42,.68,.27,.12],inclinaCabeca:.1},
    (R,{tronco,cab},o)=>{
      const escura='#'+new THREE.Color(p.cor).multiplyScalar(.62).getHexString()
      for(let i=0;i<26;i++){const a=(seno(i)-.5)*2.1,z=(seno(i+40)-.5)*3;const f=Math.sqrt(Math.max(.05,1-(z/2)**2));R.p(tronco,'ico:1',[Math.sin(a)*o.W*.48*f,Math.cos(a)*o.H*.485*f,z],[.13+.13*seno(i+9),.05,.15+.12*seno(i+17)],escura,{rot:[0,0,-a]})}
      for(const s of par)R.p(cab,'ico:0',[s*.09,.0,.56],[.035,.03,.03],escura)
    })
}
for(const [id,especie] of Object.entries(ESPECIES))MODELOS_V8[id]=(g,p)=>quad72(g,especie(p),p,'v8/'+chaveDe(id,p))

// ---------- aves ----------
// Penas primárias que saem da ponta da asa e do leque da cauda.
function penas(R,asas,env,corda,cor,n=5){
  for(const {ponta,s} of asas)for(let i=0;i<n;i++)R.p(ponta,'ico:1',[s*env*(.2+.075*i),-.001*i,-corda*(.72-.05*i)],[env*.052,.006,corda*.42],cor[i%cor.length],{rot:[0,-s*.13*i,0]})
}
const curvo=(cor,rc)=>(R,{bico})=>R.seg(bico,[0,0,rc*.55],[0,-rc*.6,rc*.72],rc*.2,rc*.03,cor,{lados:6})
const AVES={
  pinguim:(p)=>({corpo:[.36,.6,.34],perna:.06,pescoco:.03,cabeca:.125,bico:'#f2a33a',bicoL:.1,pe:'#f0932b',patas:true,caudaAng:-.5,caudaLarg:.4,inclina:0,envergadura:.25,gingado:.16,iris:null,batida:8,
    pelo:pelagem({base:p.cor,partes:{ponta:p.cor}}),extra:(R,{corpo,cab})=>{
      R.p(corpo,'ico:2',[0,-.02,.055],[.147,.25,.135],'#fbfaf5');R.p(corpo,'ico:1',[0,.19,.115],[.085,.06,.05],'#f6c44a')
      for(const s of par)R.p(cab,'ico:1',[s*.083,.035,.045],[.045,.06,.055],'#fbfaf5')
    }}),
  coruja:(p)=>({corpo:[.3,.42,.3],perna:.05,pescoco:.02,cabeca:.135,bico:'#ffb300',bicoL:.055,pe:'#d99a2b',caudaAng:-.55,caudaLarg:.45,inclina:0,envergadura:.3,iris:'#f2b21f',
    pelo:pelagem({base:p.cor,pintas:{cor:'#6a4d41',esc:24,raio:.26,partes:['corpo','asa','ponta']},partes:{peito:'#d7c4b4'}}),extra:(R,{corpo,cab,asas})=>{
      for(const s of par){
        R.p(cab,'ico:1',[s*.058,.052,.085],[.075,.08,.042],'#efe3d3')
        R.p(cab,'cone:4',[s*.08,.165,.01],[.032,.085,.026],'#5d4338',{rot:[0,0,-s*.35]})
        R.p(cab,'cubo:.3',[s*.055,.125,.115],[.075,.018,.03],'#5d4338',{rot:[0,0,s*.35]})
      }
      for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)R.p(corpo,'ico:0',[j*.05+(i%2?.02:0),.07-.05*i,.142-.012*Math.abs(j)],[.016,.02,.01],'#8a6a5b',{det:true})
      penas(R,asas,.4,.26,['#6a4d41','#8d6e63'],4)
    }}),
  aguia:(p)=>({corpo:[.35,.35,.6],perna:.12,pescoco:.1,cabeca:.105,bico:'#ffb300',bicoL:.1,pe:'#f0a91f',caudaAng:.1,caudaLarg:.75,envergadura:.95,batida:5,iris:'#f2c230',
    pelo:pelagem({base:p.cor,pintas:{cor:'#432a20',esc:12,raio:.24,partes:['corpo','asa']},partes:{cabeca:'#fbf9f2',pescoco:'#fbf9f2',cauda:'#fbf9f2',ponta:'#3a251d'}}),
    extra:(R,q)=>{curvo('#ffb300',.105)(R,q);penas(R,q.asas,.95,.217,['#2f1e18','#3a251d'],6);for(let i=-2;i<=2;i++)R.p(q.cauda,'ico:1',[i*.055,0,-.36],[.035,.012,.14],'#fbf9f2',{rot:[.1,-i*.12,0]})}}),
  gaivota:(p)=>({corpo:[.18,.18,.4],perna:.1,pescoco:.05,cabeca:.058,bico:'#ffca28',bicoL:.075,pe:'#f29f3a',patas:true,caudaAng:.12,caudaLarg:.7,envergadura:.55,batida:6,iris:'#e0b33a',
    pelo:pelagem({base:p.cor,partes:{asa:'#aebbc4',ponta:'#aebbc4'}}),extra:(R,{asas,bico})=>{penas(R,asas,.55,.112,['#26292d'],4);R.p(bico,'ico:0',[0,-.008,.055],[.01,.008,.01],'#d9473a',{det:true})}}),
  arara:(p)=>({corpo:[.18,.24,.32],perna:.08,pescoco:.03,cabeca:.082,bico:'#f3e6cf',bicoL:.06,pe:'#4a4a4e',caudaAng:-.55,caudaLarg:.3,envergadura:.45,inclina:-.75,iris:'#f7e8a0',
    pelo:pelagem({base:p.cor,partes:{asa:'#f2bf2b',ponta:'#1e78d0',cauda:'#1e78d0'}}),extra:(R,{cab,bico,cauda,asas})=>{
      for(const s of par)R.p(cab,'ico:1',[s*.05,.018,.04],[.034,.04,.04],'#fbf5ea')
      R.seg(bico,[0,.012,-.005],[0,-.02,.055],.034,.026,'#f3e6cf');R.seg(bico,[0,-.02,.055],[0,-.062,.05],.026,.004,'#2b2b2e');R.p(bico,'ico:1',[0,-.035,.012],[.022,.02,.024],'#2b2b2e')
      for(let i=0;i<4;i++)R.p(cauda,'ico:1',[(i-1.5)*.02,-.1-.03*i,-.22-.035*i],[.016,.008,.17],i%2?'#1e78d0':p.cor,{rot:[-.55,0,0]})
      penas(R,asas,.45,.149,['#1e78d0','#2b93e6'],4)
    }}),
  tucano:(p)=>({corpo:[.18,.24,.3],perna:.08,pescoco:.03,cabeca:.078,bico:'#ff9800',bicoL:.1,pe:'#5a7fa8',caudaAng:-.35,caudaLarg:.42,envergadura:.35,inclina:-.6,iris:'#3aa0d8',
    pelo:pelagem({base:p.cor,partes:{}}),extra:(R,{corpo,cab,bico})=>{
      R.p(cab,'ico:1',[0,-.03,.045],[.06,.07,.05],'#fff3b0');R.p(corpo,'ico:1',[0,.075,.13],[.062,.062,.05],'#fff3b0');R.p(corpo,'ico:1',[0,-.095,-.02],[.05,.03,.06],'#d9473a')
      for(const s of par)R.p(cab,'ico:1',[s*.05,.035,.036],[.018,.026,.024],'#ff9f2b')
      R.p(bico,'ico:2',[0,.0,.085],[.031,.042,.115],'#ff9800');R.p(bico,'ico:1',[0,-.024,.175],[.02,.03,.035],'#22201f');R.p(bico,'cubo:.3',[0,-.012,.08],[.058,.006,.17],'#c9571d')
    }}),
  beija_flor:(p)=>({corpo:[.05,.05,.1],perna:.02,pescoco:.008,cabeca:.02,bico:'#212121',bicoL:.06,pe:'#3a3a3a',caudaAng:-.25,caudaLarg:.55,envergadura:.09,inclina:-.5,batida:60,iris:null,
    pelo:pelagem({base:p.cor,partes:{peito:'#e9fff0',asa:'#7fb8a8',ponta:'#9cc9bd',cauda:'#0b6e52'}}),extra:(R,{pes})=>R.p(pes,'ico:1',[0,.002,.012],[.014,.013,.01],'#d6336c')}),
  flamingo:(p)=>({corpo:[.22,.24,.42],perna:.9,pescoco:.12,pescocoR:.036,cabeca:.055,bico:'#f7d9d2',bicoL:.05,pe:'#e56a92',patas:true,caudaAng:-.3,envergadura:.5,passo:1.4,gingado:.03,iris:'#f6d743',
    pelo:pelagem({base:p.cor,partes:{ponta:'#2b2527',asa:'#ef6f98'}}),extra:(R,{pes,cab,bico})=>{
      // Pescoço em S: sobe para trás, volta para a frente e entrega a cabeça na ponta.
      const pts=[[0,.02,0],[0,.13,.09],[0,.24,.08],[0,.34,0],[0,.43,-.02],[0,.5,.03]]
      for(let i=1;i<pts.length;i++)R.seg(pes,pts[i-1],pts[i],.04-.003*i,.038-.003*i,p.cor,{lados:7})
      cab.position.set(0,.51,.05)
      R.seg(bico,[0,0,.035],[0,-.055,.07],.019,.006,'#26201f')
    }}),
  avestruz:(p)=>({corpo:[.55,.55,.8],perna:1,pescoco:.7,pescocoR:.052,cabeca:.085,bico:'#c9a58f',bicoL:.12,pe:'#e6b19c',caudaAng:-.35,caudaLarg:.7,envergadura:.42,passo:1.9,gingado:.03,inclina:0,olho:1,iris:'#4a2c17',
    pelo:pelagem({base:p.cor,partes:{pescoco:'#eebca8',cabeca:'#eebca8',cauda:'#f3efe7',ponta:'#f3efe7'}}),extra:(R,{corpo})=>{
      for(let i=0;i<34;i++){const a=i*2.4,z=(seno(i)-.55)*.62,f=Math.sqrt(1-(z/.42)**2||.1)||.4;R.p(corpo,'ico:1',[Math.cos(a)*.26*f,Math.abs(Math.sin(a))*.22*f+.02,z],[.075,.05,.13],i%5?p.cor:'#3a3634',{rot:[-.35,0,0],det:i%2===1})}
    }}),
  pavao:(p)=>({corpo:[.24,.3,.42],perna:.2,pescoco:.17,cabeca:.058,bico:'#5a5550',bicoL:.055,pe:'#8a7a63',caudaAng:-.1,caudaLarg:.5,envergadura:.4,inclina:-.15,iris:null,
    pelo:pelagem({base:p.cor,partes:{asa:'#a9896a',ponta:'#7d5f45',cauda:'#0b6e5c'}}),extra:(R,{corpo,cab})=>{
      for(const s of par)R.p(cab,'ico:1',[s*.035,.035,.03],[.02,.014,.026],'#f4f1ea')
      for(let i=-2;i<=2;i++){R.seg(cab,[0,.06,0],[i*.018,.12,-.01],.0025,.002,'#0d3f6e',{lados:3});R.p(cab,'ico:0',[i*.02,.125,-.01],[.009,.01,.006],'#1fb3c2')}
      const leque=R.osso(corpo,0,.02,-.17,'leque')
      for(let k=0;k<3;k++)for(let i=0;i<=16-k*2;i++){
        const a=(i/(16-k*2)-.5)*2.75,r=.72-.17*k,z=-.03+.022*k,x=Math.sin(a),y=Math.cos(a)
        R.seg(leque,[0,0,z],[x*r,y*r,z-.05],.008,.006,'#5c8a35',{lados:4})
        R.p(leque,'ico:1',[x*r,y*r,z-.05],[.055,.075,.012],'#0f8a6c',{rot:[0,0,-a]})
        R.p(leque,'ico:1',[x*r,y*r,z-.036],[.034,.045,.01],'#c98a2b',{rot:[0,0,-a]})
        R.p(leque,'ico:0',[x*r,y*r,z-.026],[.02,.024,.009],'#1546a8',{rot:[0,0,-a]})
      }
      return t=>{leque.rotation.z=Math.sin(t*9)*.012;leque.rotation.x=-.12+Math.sin(t*1.1)*.04}
    }}),
  morcego:(p)=>({corpo:[.08,.1,.12],perna:.02,pescoco:.012,cabeca:.036,bico:'#6d4c45',bicoL:.014,pe:'#2f2927',caudaAng:-.4,caudaLarg:.3,envergadura:.3,inclina:-.4,batida:14,iris:null,
    pelo:pelagem({base:p.cor,partes:{peito:'#7a5a4e',asa:p.cor,ponta:p.cor}}),extra:(R,{cab,asas})=>{
      for(const s of par){R.p(cab,'cone:4',[s*.021,.048,-.002],[.013,.042,.008],p.cor,{rot:[0,0,-s*.25]});R.p(cab,'cone:4',[s*.021,.044,.004],[.008,.028,.006],'#b07a72',{rot:[0,0,-s*.25],det:true})}
      // Dedos e membrana recortada: três gomos por asa, presos ao punho.
      for(const {a,ponta,s} of asas){
        R.seg(a,[0,0,0],[s*.138,.006,0],.005,.0035,'#2b2422',{lados:5})
        for(let i=0;i<3;i++){const f=[s*(.14-.055*i),0,-.105-.02*i];R.seg(ponta,[0,0,0],f,.0028,.0012,'#2b2422',{lados:4});R.p(ponta,'ico:1',[f[0]*.55,0,f[2]*.55],[.05,.003,.055],'#5b4a48')}
        R.p(a,'ico:1',[s*.07,-.001,-.06],[.075,.003,.06],'#5b4a48')
      }
    }})
}
for(const [id,ave] of Object.entries(AVES))MODELOS_V8[id]=(g,p)=>{
  ave72(g,ave(p),p,'v8/'+chaveDe(id,p))
  if(!p.voando)return
  // A caixa de montagem está no chão. Em voo ela precisa acompanhar a altura e a envergadura aberta.
  const malha=g.children.find(o=>o.isSkinnedMesh)
  g.updateMatrixWorld(true);malha.skeleton.update();malha.computeBoundingBox()
  malha.boundingBox.getBoundingSphere(malha.boundingSphere).radius*=1.35
}
export const IDS_FAUNA_V8=[...Object.keys(ESPECIES),...Object.keys(AVES)]

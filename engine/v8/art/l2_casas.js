import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {SCENERY} from '../../../assets/scenery/kit.js'

// Mundos de fundo e catálogo pedem estas casas sem v72: mostram o mesmo modelo dos vídeos (mesmo caminho de moradas.js).
const comoNaCena=id=>(m,p)=>{const c=m.parte(0,0,0);SCENERY[id].make(c.g,{...p,v72:true});return {solto:[c.g]}}

const branco=0xfbfbf9,preto=0x2b2f33,inox=tinta(0xc7cfd4,.25,.8),madeira=0xa9743f,escura=0x6e452c,piso=0xe8e4dc
const vidro=tinta(0xa8d8f0,.08,.35,.32),luz=brilho(0xfff3c4,1.6),ouro=tinta(0xc9a14a,.3,.8)
const pedras=[0xcfc6b8,0xc2b8a8,0xd8d0c2,0xb7ad9d],folhas=[0x2e7d32,0x3f8f3a,0x4f9a45]

function mansao({t},p){
  const cor=parseInt(String(p.principal).slice(1),16)
  // caixa de 12 triângulos (a boleada gasta 108 e não se vê nesta escala)
  const cx=(c,x,y,z,w,h,d,rx=0,ry=0)=>t.em(x,y,z,()=>t.placa(c,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d),rx,ry)
  const planta=(x,y,z,k,n=18)=>{for(let i=0;i<n;i++)t.folha(folhas[i%3],{x,y:y+i%3*.08*k,z,l:(.55+i%4*.08)*k,w:.24*k,sobe:.45+i%5*.22,cai:1.1,giro:i*2.39996})}
  const vaso=(x,y,z,k)=>{t.em(x,y,z,()=>t.torno(0xe0dcd5,[[0,0],[.2,0],[.3,.55],[.26,.55],[.24,.48],[0,.48]],{n:12}),0,0,0,k);planta(x,y+.5*k,z,1.2*k)}
  const caixilho=(x0,x1,y0,y1,z,n)=>{
    cx(vidro,(x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,.03)
    for(let i=0;i<=n;i++)cx(preto,x0+(x1-x0)*i/n,(y0+y1)/2,z,.07,y1-y0,.1)
    for(const y of [y0,y1-.5,y1])cx(preto,(x0+x1)/2,y,z,x1-x0,.07,.11)
    for(let i=1;i<n;i+=2)cx(inox,x0+(x1-x0)*i/n+.12,y0+1.05,z+.06,.03,.6,.04)
  }
  // terreno, deck em réguas e caminho até a porta
  cx(0xd8d0c2,0,.125,-.25,16,.25,11)
  for(let i=0;i<11;i++)cx(tom(0xb07a46,.9+i*7%5*.05),-2.2,.275,3.08+i*.2,10.4,.05,.19)
  cx(0xd8d0c2,2.35,.065,5.47,2,.13,.45);for(let i=0;i<4;i++)cx(0xefe9df,2.35,.265,3.3+i*.57,1.3,.03,.52)
  // térreo: fundos, lateral, piso e painel ripado
  cx(cor,-2,1.9,-2.9,10,3.3,4.2);cx(cor,-6.85,1.9,1.1,.3,3.3,3.8);cx(piso,-2,.265,1.1,9.6,.03,3.8)
  cx(0x8a5a3b,-2.2,1.88,-.77,9.4,3.2,.05);for(let i=0;i<28;i++)cx(escura,-6.75+i*.34,1.85,-.72,.06,3.1,.06)
  // sala: tapete, sofá com almofadas, mesa de centro, TV e pendentes
  cx(0x5b6b7a,-3,.29,1.1,3.6,.02,2.2)
  t.caixa(0xcfcac2,-3,.48,.15,3.2,.28,.95,.08).caixa(0xcfcac2,-3,.9,-.24,3.2,.6,.22,.07)
  for(const s of [-1,1])t.caixa(0xbdb7ae,-3+s*1.62,.66,.15,.22,.58,.95,.06)
  for(let i=0;i<3;i++){const x=-4+i;t.caixa(0xdcd8d0,x,.69,.22,.96,.16,.72,.06).em(x,.95,-.08,()=>t.caixa(i===1?0x4f7cac:0xdcd8d0,0,0,0,.62,.4,.16,.07),-.2)}
  t.caixa(0x3e2f25,-3,.62,1.35,1.3,.07,.7,.02);for(const x of [-.55,.55])for(const z of [-.25,.25])cx(preto,-3+x,.44,1.35+z,.05,.32,.05)
  cx(0x11151a,.2,2,-.66,1.9,1.05,.06);cx(0x3e2f25,.2,.6,-.55,2.4,.45,.4)
  for(const x of [-1.2,-.4,.4]){cx(preto,x,3.1,1.2,.02,.9,.02);t.em(x,2.4,1.2,()=>t.torno(0x2b2f33,[[.24,0],[.2,.14],[.07,.27],[0,.28]],{n:14}));t.disco(luz,x,2.41,1.2,.14,.03,12)}
  vaso(-6.15,.28,2.4,1)
  caixilho(-6.65,1.7,.3,3.5,3,7)
  // entrada: pórtico de madeira, porta de 2,1 m com bandeira de vidro
  cx(madeira,2.35,1.9,2.85,1.3,3.3,.3)
  for(const s of [-1,1])cx(preto,2.35+s*.55,1.35,3.02,.08,2.18,.08)
  cx(preto,2.35,2.44,3.02,1.18,.08,.08);cx(0x5d3b22,2.35,1.35,3.02,1,2.1,.06)
  for(let i=0;i<5;i++)cx(escura,2.35,.66+i*.4,3.056,.9,.015,.01)
  cx(ouro,2.71,1.35,3.09,.04,.9,.05);cx(vidro,2.35,2.78,3.02,1,.5,.03);cx(ouro,2.35,3.22,3.03,.5,.22,.03)
  cx(preto,1.82,1.6,3.03,.12,.24,.05);cx(luz,1.82,1.6,3.06,.05,.14,.01)
  // garagem: corpo, pedra aparente em fiadas, portão seccionado e arandelas
  cx(0xb7ad9d,5.1,1.75,-1,4.16,3,7.96)
  for(let j=0;j<10;j++){const y=.4+j*.3,q=j%2*.3
    for(let x=3+q,i=0;x<7.15;i++){const w=Math.min(.45+(i+j)%3*.17,7.2-x);if(y>2.75||x+w<3.55||x>6.65)cx(pedras[(i*3+j)%4],x+w/2,y,3,w-.03,.27,.07+(i+j)%2*.02);x+=w}
    for(let z=-5+q,i=0;z<2.9;i++){const w=Math.min(.55+(i+j)%3*.2,3-z);cx(pedras[(i+j*3)%4],7.19,y,z+w/2,.06,.27,w-.03);z+=w}
  }
  cx(preto,5.1,1.47,3,3.34,2.46,.04);for(let i=0;i<5;i++)cx(i%2?0x5f6368:0x666a70,5.1,.5+i*.47,3.03,3.2,.45,.05)
  for(let i=0;i<5;i++)cx(vidro,3.84+i*.63,2.38,3.065,.5,.26,.012)
  cx(inox,5.1,.62,3.08,.4,.05,.05)
  for(const x of [3.3,6.9]){cx(preto,x,2.2,3.07,.16,.38,.07);cx(luz,x,2.2,3.12,.09,.28,.03)}
  // laje em balanço, pilares e spots
  cx(branco,-.2,3.7,-.25,15,.3,9.5);cx(preto,-.2,3.57,4.5,15.02,.05,.03)
  for(let i=0;i<4;i++)t.disco(branco,-7.2+i*3.3,1.9,4.2,.1,3.3,12).disco(preto,-7.2+i*3.3,.29,4.2,.14,.08,12)
  for(let i=0;i<7;i++)t.disco(luz,-6+i*2,3.54,3.8,.08,.02,10)
  // andar de cima: fundos, laterais, painel, quarto (cama e criados) e pano de vidro
  cx(cor,.5,5.4,-2.9,13.4,3.1,3.4);for(const x of [-6.05,7.05])cx(cor,x,5.4,.3,.3,3.1,3)
  cx(0xd9c3a5,.5,5.38,-1.17,12.8,3,.05)
  t.caixa(0x6d4c41,-2.5,4.4,-1.05,2.3,1.1,.12,.03).caixa(0x6d4c41,-2.5,4.05,-.02,2.1,.22,2.2,.02).caixa(0xf5f5f5,-2.5,4.3,0,2,.28,2.1,.09).caixa(0x4f7cac,-2.5,4.45,.45,2.04,.08,1.2,.03)
  for(const s of [-1,1]){t.caixa(branco,-2.5+s*.5,4.5,-.72,.75,.16,.45,.07);cx(0x3e2f25,-2.5+s*1.45,4.1,-.75,.5,.5,.45);cx(preto,-2.5+s*1.45,4.45,-.75,.03,.22,.03);t.em(-2.5+s*1.45,4.55,-.75,()=>t.torno(luz,[[.17,0],[.11,.24]],{n:12}))}
  for(const x of [-5,1.4]){cx(0x2b3036,x,5.6,-1.12,1.3,.9,.04);cx(x<0?0x4f7cac:0xd8a93a,x,5.6,-1.095,1.16,.76,.01)}
  caixilho(-5.9,3.45,3.9,6.9,1.8,7)
  // brise de madeira
  cx(0x3e2f25,5.25,5.4,1.75,3.35,3,.05);for(let i=0;i<14;i++)cx(tom(madeira,.92+i*5%4*.06),3.65+i*.245,5.4,1.95,.09,3.05,.18,0,.35)
  for(const y of [3.95,6.85])cx(preto,5.25,y,1.95,3.4,.08,.22)
  // varanda: guarda-corpo de vidro, montantes, corrimão e espreguiçadeiras
  cx(vidro,-.2,4.37,4.45,14.6,1.02,.025);for(const x of [-7.5,7.1])cx(vidro,x,4.37,3.15,.025,1.02,2.6)
  for(let i=0;i<8;i++)cx(inox,-7.5+i*2.085,4.4,4.45,.05,1.1,.05)
  t.talo(inox,[[-7.5,4.95,1.9],[-7.5,4.95,4.45],[7.1,4.95,4.45],[7.1,4.95,1.9]],.035,.035,8)
  for(const x of [-5.4,-4.2,4.6,5.8]){
    cx(0xf1ece2,x,4.2,3.35,.7,.1,1.25);t.em(x,4.48,2.6,()=>t.caixa(0xf1ece2,0,0,0,.7,.1,.75,.03),.8)
    for(const a of [-.3,.3])for(const b of [2.85,3.85])cx(madeira,x+a,4,b,.06,.3,.06)
  }
  // cobertura, rufo, spots, painéis solares em cavaletes, casa de máquinas e condensadora
  cx(branco,.5,7.12,-1.1,14.2,.35,7.2);cx(preto,.5,7.31,-1.1,14.26,.05,7.26);cx(0x9aa1a7,.5,7.345,-1.1,13.7,.02,6.7)
  for(let i=0;i<6;i++)t.disco(luz,-5+i*2.2,6.93,2.2,.06,.02,10)
  for(let i=0;i<4;i++)t.em(-4.2+i*1.8,7.62,-3.2,()=>{
    cx(inox,0,0,0,1.66,.05,1.06)
    for(let a=0;a<4;a++)for(let b=0;b<3;b++)cx(tinta(0x1a3a6b,.2,.6),-.6+a*.4,.035,-.34+b*.34,.37,.012,.31)
    for(const x of [-.7,.7]){cx(0x90a4ae,x,-.15,-.3,.05,.45,.05);cx(0x90a4ae,x,-.22,.35,.05,.18,.05)}
  },.26)
  cx(0xe0e0e0,4.5,7.8,-3.2,2,1,1.5);cx(preto,4.5,7.72,-2.44,.7,.8,.03);for(let i=0;i<7;i++)cx(0x8c949b,5.1,7.5+i*.1,-2.44,.6,.03,.03)
  t.disco(preto,1.9+4.6,7.55,.2,.02,.4,6);t.em(2.9,7.34,.2,()=>{cx(branco,0,.3,0,.9,.55,.4);t.anel(preto,.2,.02,{n:14,m:3});cx(preto,-.15,.3,.205,.42,.42,.01);for(let i=0;i<6;i++)cx(0x8c949b,-.15,.14+i*.065,.215,.44,.015,.012)})
  // condutor de água e jardim da frente com balizadores
  t.talo(0x8c949b,[[-6.95,6.9,-4.66],[-6.95,.3,-4.66]],.05,.05,8)
  for(let i=0;i<4;i++){planta(-7.2+i*1.6,.25,5,.85,22)}
  for(let i=0;i<8;i++){const x=-7+i*2;if(Math.abs(x-2.35)<1.1)continue;t.disco(preto,x,.225,5.72,.05,.45,8).disco(luz,x,.48,5.72,.07,.07,8)}
}

const casas=['casa_praia','chale','casa_geminada','casa_madeira','casa_colonial','casa_rural','celeiro','casa_palafita']
export const L2_CASAS={mansao,...Object.fromEntries(casas.map(id=>[id,comoNaCena(id)]))}

import {pi} from '../mesh.js'
import {tom,tinta} from './garden.js'
import {sn,cs,sorteio} from './cenario.js'

// Mercado: frutas, embalagens e carrinho em metros reais.
const cabo=0x6a4526,verde=0x4f9a45,verdeE=0x357a38,creme=0xf6f1e4,escuro=0x203449
const metal=tinta(0xc3ccd2,.28,.7),metalE=tinta(0x8f9ca6,.35,.6),preto=tinta(0x1b2027,.6,.1)
const num=(c,d)=>c==null?d:typeof c==='string'?parseInt(c.slice(1),16):c
const roda=(n,fn,f=0)=>{for(let i=0;i<n;i++)fn(f+i*2*pi/n,i)}
const pot=(v,e)=>Math.sign(v)*Math.abs(v)**e

// Casca por anéis [y,rx,rz,dx]; e<1 deixa a seção quadrada (saco).
function casca(t,A,cor,n=18,e=1){
  const at=(i,j)=>{const a=i*2*pi/n,[y,rx,rz,dx=0]=A[j];return [dx+rx*pot(cs(a),e),y,rz*pot(sn(a),e)]}
  for(let i=0;i<n;i++)for(let j=0;j<A.length-1;j++){
    const c=typeof cor==='function'?cor(i,j):cor,a=at(i,j),b=at(i+1,j),d=at(i,j+1),f=at(i+1,j+1)
    if(A[j][1]>1e-6)t.tri(c,a,d,b);if(A[j+1][1]>1e-6)t.tri(c,b,d,f)
  }
}
const redondo=P=>P.map(([r,y,dx])=>[y,r,r,dx])
const raioEm=(P,y)=>{for(let j=1;j<P.length;j++)if(P[j][1]>=y)return P[j-1][0]+(P[j][0]-P[j-1][0])*(y-P[j-1][1])/((P[j][1]-P[j-1][1])||1);return 0}
// Pintas presas na casca.
const poros=(t,P,c,n,y0,y1,s,folga=0)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n,a=i*2.39996,q=raioEm(P,y)+folga,k=s*(.6+.8*sorteio(i,3));t.bola(c,cs(a)*q,y,sn(a)*q,k,k,k,{q:0})}}

// Letras em blocos 3x5, para rótulo sem fonte.
const FONTE={A:'010101111101101',R:'110101110101101',O:'111101101101111',Z:'111001010100111',5:'111100111001111',K:'101101110101101',G:'111100101101111'}
function escreve(t,c,texto,x,y,z,p){
  const w=texto.length*4-1
  ;[...texto].forEach((l,k)=>{for(let i=0;i<15;i++)if(FONTE[l]?.[i]==='1')t.caixa(c,x+(k*4+i%3-(w-1)/2)*p,y+(2-Math.floor(i/3))*p,z,p*1.04,p*1.04,p*.5,0)})
}

function lata(t,cor){
  t.torno(metal,[[0,0],[.036,0],[.04,.004],[.0385,.008],[.0385,.102],[.04,.106],[.0385,.11],[.035,.11],[.035,.105],[0,.105]],{n:24})
  for(const y of [.004,.106])t.em(0,y,0,()=>t.anel(metalE,.0392,.0018,{n:24,m:5}))
  for(const r of [.012,.024])t.em(0,.1052,0,()=>t.anel(metalE,r,.0007,{n:20,m:4}))
  t.em(.008,.1065,0,()=>t.anel(metal,.006,.0016,{n:10,m:5}));t.caixa(metal,0,.1062,0,.012,.0016,.006,0)
  // Rótulo de papel com vagem aberta e ervilhas.
  t.torno(cor,[[.0386,.018],[.0396,.019],[.0396,.091],[.0386,.092]],{n:24})
  for(const [a,b] of [[.024,.03],[.08,.086]])t.torno(creme,[[.0398,a],[.04,a+.001],[.04,b],[.0398,b+.001]],{n:24})
  t.caixa(creme,0,.056,.0398,.052,.036,.0012,0)
  t.folha(verdeE,{x:-.022,y:.05,z:.0412,giro:pi/2,l:.044,w:.022,sobe:.15,cai:0,n:4})
  for(let i=0;i<4;i++)t.bola(0x7cc243,-.015+i*.01,.055+.003*sn(i*1.1),.0412,.0056,.0056,.003,{q:1})
}

const CRU={
 maca_verde(m,p){const {t}=m,c=num(p.cor,0x8ec43a)
  const P=[[0,.006],[.011,.0015],[.024,.002],[.035,.013],[.042,.032],[.0435,.048],[.04,.064],[.031,.075],[.018,.0795],[.007,.076],[0,.072]]
  casca(t,redondo(P),(i,j)=>(i*7+j*3)%13<3?tom(c,1.12):i%9<2?tom(c,.9):c)
  poros(t,P,0xe4f0a8,42,.012,.07,.0007)
  t.talo(cabo,[[0,.072,0],[.0015,.084,0],[.007,.093,.001]],.0024,.0018,6)
  t.folha(verde,{x:.002,y:.083,giro:-1.5,l:.03,w:.016,sobe:.4,cai:.8,n:5})
  roda(5,a=>t.bola(0x5a3a22,sn(a)*.0048,.004,cs(a)*.0048,.0022,.0016,.0022,{q:0}))},

 limao(m,p){const {t}=m,c=num(p.cor,0x9fc22e)
  // Deitado, com o bico numa ponta e o cálice na outra.
  const P=[[0,0],[.0045,.001],[.0065,.006],[.017,.009],[.027,.018],[.0305,.033],[.028,.049],[.019,.059],[.009,.063],[.006,.068],[0,.07]].map(([r,y])=>[r,y*1.24])
  t.em(-.043,.0305,0,()=>{
    casca(t,redondo(P),(i,j)=>(i*5+j*7)%17<4?tom(c,.88):(i+j*3)%11===0?tom(c,1.14):c,20)
    poros(t,P,tom(c,.72),150,.01,.077,.0009,-.0003)
    roda(5,a=>t.folha(0x6f8f34,{y:.0002,giro:a,l:.009,w:.005,sobe:-.05,cai:-.3,n:2}))
    t.talo(cabo,[[0,0,0],[-.001,-.007,0]],.0026,.0018,6)
  },0,0,-pi/2)
  t.folha(verdeE,{x:-.038,y:.052,giro:1.2,l:.04,w:.022,sobe:.7,cai:1.1,n:5})},

 pera(m,p){const {t}=m,c=num(p.cor,0xc2cc3e)
  const P=[[0,.006],[.014,.001],[.028,.004],[.04,.018],[.043,.036],[.038,.054],[.027,.07],[.0205,.086],[.0185,.101],[.012,.112],[0,.116]]
  const A=P.map(([r,y])=>[y,r,r,y>.07?(y-.07)*.12:0])
  casca(t,A,(i,j)=>i<4&&j>1&&j<6?((i+j)%3?0xe6b83a:0xd99a34):(i*7+j*5)%13<3?tom(c,1.1):c)
  poros(t,P,0x8a7b2c,70,.01,.068,.0008)
  t.talo(cabo,[[.0055,.114,0],[.007,.128,0],[.015,.14,.002]],.0026,.002,6);t.bola(0x8a6236,.0155,.1405,.002,.0024,.0016,.0024,{q:0})
  t.folha(verde,{x:.008,y:.123,giro:-1.4,l:.036,w:.019,sobe:.35,cai:.9,n:5})
  roda(5,a=>t.bola(0x5a3a22,sn(a)*.0055,.0035,cs(a)*.0055,.0024,.0018,.0024,{q:0}))},

 manga(m,p){const {t}=m,c=num(p.cor,0xffb300)
  // Rim achatado: ombro alto de um lado, bico de lado embaixo.
  const A=[[0,0,0,.012],[.004,.012,.009,.012],[.018,.028,.022,.008],[.04,.039,.031,.002],[.064,.042,.033,-.002],[.086,.038,.031,-.003],[.102,.028,.024,.001],[.111,.015,.013,.007],[.114,0,0,.008]]
  casca(t,A,(i,j)=>i>=2&&i<=8&&j>=3?((i+j)%4?0xd9402e:0xe8692c):i>=1&&i<=10&&j>=2?((i*3+j)%5?0xf08a1e:c):j<2||i>14&&j<4?0x8fae35:(i+j)%6===0?tom(c,1.1):c,20)
  for(let i=0;i<34;i++){const j=2+i%5,a=i*2.39996,[y,rx,rz,dx]=A[j];t.bola(0xffe08a,dx+rx*cs(a),y,rz*sn(a),.0009,.0009,.0009,{q:0})}
  t.bola(0x6d5520,.0125,.112,0,.005,.003,.005,{q:0});t.talo(cabo,[[.012,.112,0],[.015,.122,0],[.02,.128,0]],.003,.0022,6)
  t.folha(verdeE,{x:.017,y:.123,giro:1.4,l:.07,w:.022,sobe:.35,cai:1.3,n:6,forma:'lamina'})},

 croissant(m){const {t}=m,N=9
  // Meia-lua enrolada: cada volta cobre a seguinte, com beirada tostada.
  const eixo=u=>{const a=u*1.9;return [sn(a)*.062,0,.04-cs(a)*.062]}
  for(let k=0;k<N;k++){
    const d=k-(N-1)/2,u=d*2/N,s=Math.sign(d)||1,grosso=.0285*(1-.68*(d*2/N)**2),passo=2/N*.62
    const pts=[u-s*passo,u,u+s*passo*.8].map(v=>{const [x,,z]=eixo(Math.max(-1,Math.min(1,v)));return [x,grosso*.92,z]})
    const r=[grosso*.86,grosso*1.05,grosso*.62]
    t.talo(k%2?0xe09a3e:0xeaad4c,pts.slice(0,2),r[0],r[1],9);t.talo(k%2?0xe09a3e:0xeaad4c,pts.slice(1),r[1],r[2],9)
    t.talo(0xa9601f,[pts[1],pts[1].map((v,i)=>v+(pts[2][i]-v)*.16)],r[1]*1.035,r[1]*.98,9)
  }
  for(const s of [-1,1]){const [x,,z]=eixo(s),[a,,b]=eixo(s*1.14);t.talo(0xb96f26,[[x,.01,z],[a,.008,b]],.008,.0028,7)}},

 lata_conserva(m,p){lata(m.t,num(p.cor,0x3a8f3e))},

 pote_iogurte(m,p){const {t}=m,c=num(p.cor,0xd9486c),branco=tinta(0xf7f4ee,.35)
  const R=y=>.027+y*.1
  t.torno(branco,[[0,0],[R(0)-.002,0],[R(0),.003],[R(.075),.075],[.0385,.076],[.0385,.079],[0,.079]],{n:24})
  t.torno(c,[[R(.014)+.0004,.014],[R(.058)+.0004,.058]],{n:24})
  t.torno(creme,[[R(.058)+.0006,.058],[R(.064)+.0006,.064]],{n:24})
  // Tampa de alumínio com aba puxada.
  t.disco(metal,0,.079,0,.0375,.0016,24)
  t.disco(tom(c,1.05),0,.0806,0,.027,.0006,24)
  t.em(0,.0798,.036,()=>t.placa(metal,[[-.009,0],[.009,0],[.006,.012],[-.006,.012]],.0009),pi*.36,0,0)
  // Morango desenhado na frente.
  t.em(0,.036,R(.036)+.0014,()=>{
    t.placa(0xc62f2f,[[-.012,.007],[-.006,.011],[.006,.011],[.012,.007],[.008,-.005],[0,-.014],[-.008,-.005]],.0024)
    for(const [x,y] of [[-.006,.005],[.002,.007],[.007,.002],[-.001,0],[-.005,-.004],[.003,-.005],[0,-.009]])t.bola(0xffd86b,x,y,.0013,.0008,.001,.0006,{q:0})
    roda(5,a=>t.placa(verde,[[0,.011],[cs(a)*.009-.0018,.0115+sn(a)*.004],[cs(a)*.009+.0018,.0115+sn(a)*.004]],.0032))
  })},

 saco_arroz(m,p){const {t}=m,c=num(p.cor,0x2f8a55),saco=tinta(0xf4f0e6,.32)
  const A=[[0,.1,.012],[.012,.104,.03],[.04,.11,.048],[.11,.112,.052],[.2,.11,.05],[.255,.104,.04],[.29,.098,.018],[.3,.096,.004]]
  casca(t,A,saco,28,.45)
  // Soldas serrilhadas em cima e embaixo.
  for(const [y,w] of [[.309,.194],[.004,.202]]){t.caixa(saco,0,y,0,w,.02,.006,.001);for(let i=0;i<19;i++)t.caixa(tom(0xf4f0e6,.82),(i-9)*w/20,y,.0032,.0025,.018,.001,0)}
  casca(t,[[.172,.1122,.0528],[.236,.1082,.0462]],c,28,.45)
  escreve(t,creme,'ARROZ',0,.204,.0525,.0085)
  // Visor com os grãos.
  t.caixa(c,0,.098,.0515,.128,.092,.003,.001);t.caixa(0xd9cfb4,0,.098,.0525,.114,.078,.003,.001)
  for(let i=0;i<90;i++){const x=(i%10-4.5)*.0108+(sorteio(i,1)-.5)*.006,y=.066+Math.floor(i/10)*.008+(sorteio(i,2)-.5)*.004
    t.em(x,y,.0545,()=>t.bola(i%3?0xfffdf3:0xf1e9cf,0,0,0,.0052,.0021,.0021,{q:0}),0,0,sorteio(i,4)*pi)}
  escreve(t,c,'5KG',0,.034,.0515,.0042)},

 carrinho_compras(m,p){const {t}=m,aco=tinta(0xb9c4cc,.3,.65),vermelho=0xd8382f
  const barra=(a,b,r=.004,c=aco)=>t.talo(c,[a,b],r,r,5)
  const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
  // Cesto afunilado: boca larga, fundo curto, nariz em +z.
  const T=[[-.27,.86,-.37],[.27,.86,-.37],[.25,.86,.43],[-.25,.86,.43]],B=[[-.21,.46,-.3],[.21,.46,-.3],[.18,.52,.33],[-.18,.52,.33]]
  for(let i=0;i<4;i++){const j=(i+1)%4,n=i%2?9:6
    barra(T[i],T[j],.009);barra(B[i],B[j],.006);barra(B[i],T[i],.007);barra(lerp(B[i],T[i],.55),lerp(B[j],T[j],.55),.0035)
    for(let k=1;k<n;k++)barra(lerp(B[i],B[j],k/n),lerp(T[i],T[j],k/n))}
  for(let k=0;k<=6;k++)barra(lerp(B[0],B[1],k/6),lerp(B[3],B[2],k/6))
  for(let k=1;k<6;k++)barra(lerp(B[0],B[3],k/6),lerp(B[1],B[2],k/6))
  // Chassi em tubo, prateleira de baixo e rodízios.
  for(const s of [-1,1]){
    const x=s*.235
    t.talo(aco,[[x,.12,.36],[x,.17,-.28],[x,.46,-.33],[x*1.05,.86,-.37],[x*1.08,.96,-.46]],.013,.013,7)
    barra([x,.12,.36],[s*.19,.52,.3],.011)
    for(const z of [-.29,.36]){
      t.disco(metalE,x,.1,z,.022,.028,10)
      for(const l of [-1,1])t.caixa(metalE,x+l*.019,.082,z-.008,.007,.07,.022,.002,.25)
      t.em(x+.015,.05,z-.018,()=>{t.disco(preto,0,0,0,.05,.03,14);t.disco(metal,0,-.002,0,.018,.034,10)},0,0,pi/2)
    }
    t.bola(vermelho,s*.262,.86,.43,.022,.022,.022,{q:1})
  }
  for(const z of [-.2,0,.2,.34])barra([-.235,z>.3?.122:.15-z*.06,z],[.235,z>.3?.122:.15-z*.06,z],.006)
  // Puxador vermelho e cadeirinha dobrável.
  barra([-.255,.96,-.46],[.255,.96,-.46],.012);barra([-.21,.96,-.46],[.21,.96,-.46],.022,vermelho)
  t.em(0,.78,-.325,()=>{t.caixa(vermelho,0,0,0,.34,.13,.012,.004);for(const s of [-1,1])t.caixa(0x1b2027,s*.075,-.01,.007,.07,.075,.002,0)},.16)
  if(p.cheio===false)return
  // Compras de verdade, apoiadas no fundo.
  const chao=z=>.466+(z+.3)*.095
  t.em(-.09,chao(-.19),-.17,()=>{t.caixa(0xf0b62e,0,.14,0,.17,.28,.06,.004);t.caixa(0x993419,0,.215,.031,.15,.07,.004,.001);t.bola(0xd8782a,0,.09,.031,.045,.04,.006,{q:1})},0,.15,.05)
  t.em(.1,chao(-.2),-.19,()=>{t.torno(tinta(0xe8861f,.15),[[0,0],[.04,0],[.042,.01],[.042,.19],[.016,.24],[.016,.27],[0,.27]],{n:14});t.disco(vermelho,0,.265,0,.019,.022,12);t.torno(creme,[[.043,.07],[.043,.14]],{n:14})},0,0,0,1.15)
  t.em(.07,chao(.02),.01,()=>CRU.saco_arroz(m,{}),-.12,-.4,0,.95)
  t.em(-.1,chao(.03),.03,()=>lata(t,0xc53a2c),0,.3,0,1.35)
  t.em(-.04,chao(.11),.12,()=>lata(t,0x3a8f3e),0,-.2,0,1.35)
  t.em(-.11,chao(.19),.2,()=>CRU.maca_verde(m,{}),0,0,0,1.25)
  t.em(.05,chao(.19),.2,()=>CRU.manga(m,{}),0,1,0,1.2)
  t.em(-.03,chao(.25),.27,()=>CRU.pera(m,{}),0,0,0,1.15)
  t.em(.09,chao(.27),.29,()=>t.talo(0xd9973f,[[-.06,.03,.02],[0,.16,0],[.05,.33,-.03]],.032,.026,9))},
}

// Medida da biblioteca (a mesma da V7); a engine leva ao tamanho real quem está em TAMANHO_REAL.
const ESCALA={croissant:1.9,maca_verde:4.8,limao:4.4,pera:3.8,manga:3.1,lata_conserva:4,pote_iogurte:5}
export const L2_MERCADO=Object.fromEntries(Object.entries(CRU).map(([id,fn])=>[id,(m,p)=>m.t.em(id==='manga'?-.06:0,0,0,()=>fn(m,p),0,0,0,ESCALA[id]??1)]))

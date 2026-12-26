import * as T from 'three'
import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {sn,cs,preto,sorteio} from './cenario.js'
import {display,TELAS} from '../../../assets/scenery/telas74.js'

// Comida, embalagem e aparelho que aparecem em close. Mesmas medidas, pivôs, parâmetros e ciclos dos antigos.
const cabo=0x6a4526,verde=0x4f9a45,verdeE=0x357a38,papel=0xf6f1e4,tinteiro=0x24344a,ouro=0xd8a93a
const metal=tinta(0xc3ccd2,.26,.75),aluminio=tinta(0x9fb0bd,.3,.65),escuro=tinta(0x1c2433,.35,.3),vidroP=tinta(0x0d1424,.12,.4)
const roda=(n,fn,f=0)=>{for(let i=0;i<n;i++)fn(f+i*2*pi/n,i)}
const num=c=>typeof c==='string'?parseInt(c.slice(1),16):c
const liga=(c,k)=>brilho(c,k)

// Fruta redonda: perfil [raio,altura] girado, com gomos e manchas de casca; devolve o raio numa altura.
const fruta=(t,P,cor,{n=30,gomos=0,amp=.04,pinta}={})=>{
  t.torno(cor,P,{n,gomos,amp,cores:pinta})
  return y=>{for(let j=1;j<P.length;j++)if(P[j][1]>=y)return P[j-1][0]+(P[j][0]-P[j-1][0])*(y-P[j-1][1])/((P[j][1]-P[j-1][1])||1);return 0}
}
// Pontos presos na casca.
const poros=(t,r,c,n,y0,y1,s,semente=1,folga=0,gomos=0,amp=0)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n,a=i*2.39996+semente,q=r(y)*(1-amp*Math.abs(cs((pi/2-a)*gomos/2))**3)+folga,k=s*(.6+.8*sorteio(i,semente));t.bola(c,sn(a)*q,y,cs(a)*q,k,k,k,{q:0})}}

// Vértices de um grão, um prisma de 6 lados já virado para fora.
const grao=(t,c,a,r,z,w,h,d)=>t.em(cs(a)*r,sn(a)*r,z,()=>t.torno(c,[[w,0],[w*.86,h*.7],[0,h]],{n:6}),0,0,a-pi/2)

// Garrafa, lata e caixa: rótulo sem marca, só desenho.
const gota=(t,c,x,y,z,k)=>{t.bola(c,x,y,z,k,k,k*.2,{q:1});t.placa(c,[[x-k*.82,y+k*.55],[x+k*.82,y+k*.55],[x,y+k*2.1]],k*.34)}
const barras=(t,x,y,z,w,h)=>{t.caixa(papel,x,y,z,w,h,w*.08,0);for(let i=0;i<11;i++)t.caixa(tinteiro,x+(i-5)*w*.078,y,z+w*.05,w*(i%3?.03:.055),h*(i%4?.66:.82),w*.04,0)}

// Aparelhos: tecla a tecla, portas e luzes.
const teclas=(t,y,z,w,d,{lin=5,col=14}={})=>{
  t.caixa(0x161c27,0,y,z,w+.02,.006,d+.016,.002)
  const px=w/col,pz=d/lin
  for(let i=0;i<lin;i++)for(let j=0;j<col;j++){
    if(i===lin-1&&j>=4&&j<=9){if(j===4)t.caixa(0x56657a,0,y+.0065,z+(i-(lin-1)/2)*pz,px*5.8,.007,pz*.78,.002);continue}
    const c=i===0&&j===0?0xe2543f:i===2&&j===col-1?0xfa9040:i===0?0x3f4b5f:0x56657a
    t.caixa(c,(j-(col-1)/2)*px,y+.0065,z+(i-(lin-1)/2)*pz,px*.8,.007,pz*.78,.0018)
    t.caixa(0xdbe6f0,(j-(col-1)/2)*px-px*.14,y+.0105,z+(i-(lin-1)/2)*pz-pz*.1,px*.16,.0008,pz*.2,0)
  }
}
const ventoinha=(t,r,c=0x17bfdf)=>{t.torno(0x10151d,[[r*.94,-.004],[r*.94,.001]],{n:20});t.disco(0x0b0f15,0,-.006,0,r,.002,20);t.anel(liga(c,.9),r*.98,r*.07,{n:22,m:5});t.disco(0x3b4657,0,0,0,r*.24,.006,12);roda(7,a=>t.em(0,.001,0,()=>t.caixa(0x55657a,0,0,r*.55,r*.34,.0025,r*.64,0,0,0,.38),0,a))}
const porta=(t,x,y,z,w,h,face=0xaebcc8)=>{t.caixa(face,x,y,z,w,h,.004,.001);t.caixa(0x0a0d12,x,y,z+.0022,w*.76,h*.6,.001,0)}

// Rack: gabinete com trilhos, unidades com baias, portas, ventilação e luzes que piscam.
function armario(m,x,W,H,D,n,base,passo,grupos){
  const {t}=m,w=W-.08,f=D/2
  t.caixa(0x222b36,x,H/2,-.02,W-.03,H-.06,D-.09,.012)
  for(const s of [-1,1]){
    t.caixa(0x2f3b49,x+s*(W/2-.018),H/2,0,.036,H,D,.008);t.caixa(0x7f8fa0,x+s*(W/2-.05),H/2,f-.012,.024,H-.14,.014,.003)
    for(let i=0;i<n*3;i++)t.caixa(0x161d26,x+s*(W/2-.05),base-passo*.3+i*passo/3,f-.004,.008,.012,.004,0)
    for(const z of [-1,1])t.disco(0x14181f,x+s*(W/2-.08),0,z*(D/2-.08),.035,.02,10)
    for(let i=0;i<9;i++)t.caixa(0x171f29,x+s*(W/2+.001),H*.62+i*.045,-.05,.004,.014,D*.55,0)
  }
  t.caixa(0x3b4857,x,H-.02,0,W,.04,D,.01);t.caixa(0x3b4857,x,.04,0,W,.04,D,.01)
  const led=(i,cor,px,py)=>grupos[i%4].t.caixa(liga(cor,1.4),px,py,f+.026,.018,.018,.01,.003)
  for(let i=0;i<n;i++){
    const y=base+i*passo,h=passo*.84
    t.caixa(i%3===2?0x55677b:0x46566a,x,y,f-.004,w-.04,h,.035,.006)
    for(const s of [-1,1]){t.caixa(0xb9c7d4,x+s*(w/2-.045),y,f+.018,.014,h*.62,.014,.004);t.bola(0xdfe8ef,x+s*(w/2-.022),y,f+.015,.007,.007,.004,{q:0})}
    if(i%3===2){
      // Switch: fileira de portas de rede com cabos azuis e amarelos.
      for(let k=0;k<8;k++){const px=x-w*.3+k*w*.062;porta(t,px,y-h*.12,f+.015,w*.048,h*.34);if(k%3!==1)t.talo(k%2?0x2f8fe0:0xf2c230,[[px,y-h*.12,f+.018],[px,y-h*.24,f+.06],[px+.03,y-h*.62,f+.035]],.008,.008,5)}
      for(let k=0;k<8;k++)led(k+i,0x76ff03,x-w*.3+k*w*.062,y+h*.24)
    }else{
      for(let k=0;k<4;k++){const px=x-w*.02+k*w*.11;t.caixa(0x1c242f,px,y,f+.016,w*.095,h*.72,.008,.003);t.caixa(0x8ea0b2,px,y-h*.22,f+.023,w*.07,h*.1,.006,.002);for(let q=0;q<3;q++)t.caixa(0x0c1118,px,y+h*(.02+q*.11),f+.021,w*.064,h*.045,.002,0)}
      for(let k=0;k<3;k++)led(i*3+k,k?0x00e5ff:0x76ff03,x-w*.33+k*.045,y+h*.14)
      for(let k=0;k<6;k++)t.caixa(0x10161f,x-w*.33+k*.022,y-h*.18,f+.016,.008,h*.34,.003,0)
    }
  }
}
const pisca=(grupos,vel,fase)=>t=>grupos.forEach((q,i)=>{q.g.visible=Math.sin(t*(vel+i*1.3)+i*fase)>-.3})

export const FEIRA={
 maca(m,p){const {t}=m,c=num(p.cor),P=[[0,.03],[.05,.008],[.11,.012],[.165,.07],[.195,.15],[.199,.225],[.185,.3],[.145,.355],[.085,.375],[.035,.358],[0,.34]]
  const r=fruta(t,P,c,{gomos:5,amp:.035,pinta:(i,j)=>(j>6&&(i*3+j)%11===0)||(j<4&&i%9===2)?0xf0a93c:(i*7+j*2)%13<3?tom(c,1.14):i%10<2?tom(c,.86):c})
  poros(t,r,0xf7d98a,46,.06,.33,.0032,3,-.001,5,.035)
  t.talo(cabo,[[0,.34,0],[.006,.39,0],[.028,.428,.004]],.012,.009,7);t.bola(0x8a6236,.029,.429,.004,.011,.006,.011,{q:0})
  t.folha(verde,{x:.008,y:.388,giro:-1.5,l:.14,w:.072,sobe:.42,cai:.75,n:5});t.talo(verdeE,[[.004,.386,0],[-.045,.41,0],[-.095,.4,0]],.004,.002,4)
  roda(5,a=>t.bola(0x5a3a22,sn(a)*.022,.012,cs(a)*.022,.009,.006,.009,{q:0}))},

 laranja(m,p){const {t}=m,c=num(p.cor),P=Array.from({length:13},(_,j)=>{const a=pi*j/12;return [.199*sn(a)*(j===12?0:1),.205-.205*cs(a)]})
  P[0]=[0,.004];P[12]=[0,.406]
  const r=fruta(t,P,c,{n:32,pinta:(i,j)=>(i*5+j*7)%17<3?tom(c,.9):(i+j*3)%11===0?tom(c,1.1):c})
  poros(t,r,tom(c,.76),230,.02,.39,.0046,2,-.0022)
  roda(6,a=>t.folha(0x6f8f34,{y:.405,giro:a,l:.04,w:.022,sobe:.05,cai:.25,n:2}));t.talo(cabo,[[0,.4,0],[.004,.428,0],[.012,.45,.002]],.015,.011,7);t.disco(0xc9b27a,.013,.449,.002,.01,.005,8)
  t.folha(verdeE,{y:.425,giro:1.9,l:.17,w:.085,sobe:.12,cai:.45,n:5});t.talo(verde,[[0,.425,0],[.06,.438,-.022],[.13,.424,-.048]],.004,.002,4)},

 banana(m,p){const {t}=m,n=p.cacho?5:1,R=.26,larg=.044
  const eixo=u=>{const a=-.95+1.9*u;return [sn(a)*R*.95,.044+(1-cs(a))*R*.4,0]},raio=u=>larg*Math.pow(sn(pi*(.09+.82*u)),.42),f=eixo(1),o=eixo(0)
  t.em(0,0,0,()=>{
   for(let k=0;k<n;k++){const d=k-(n-1)/2
    t.em(0,0,d*.045,()=>{
     // Curva em arco com cinco quinas, como a casca de verdade; pontas presas no alto.
     const anel=u=>{const c=eixo(u),b=eixo(u+.01),a=eixo(u-.01),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),s=raio(u);return Array.from({length:10},(_,i)=>{const q=i*pi/5,e=s*(i%2?.93:1.06);return [c[0]-dy/l*cs(q)*e,c[1]+dx/l*cs(q)*e,sn(q)*e]})}
     const N=14,A=Array.from({length:N+1},(_,j)=>anel(j/N))
     for(let j=0;j<N;j++)for(let i=0;i<10;i++){const h=(i+1)%10,c=j===0||j===N-1?0xc9b23a:j===1||j===N-2?0xe8c92c:(i+k)%4===0?0xeebd22:(i*3+j)%19===0?0xe0a81e:0xfbd83a;t.tri(c,A[j][i],A[j+1][h],A[j+1][i]);t.tri(c,A[j][i],A[j][h],A[j+1][h])}
     for(let i=1;i<9;i++){t.tri(0x6b5424,A[0][0],A[0][i+1],A[0][i]);t.tri(0x8a7a2a,A[N][0],A[N][i],A[N][i+1])}
     for(let i=0;i<11;i++){const u=.16+.7*sorteio(i,k+4),c=eixo(u),s=raio(u)*.98,q=(sorteio(i,k+9)-.5)*1.7;t.bola(0x6e4a1c,c[0],c[1]+sn(q)*s*.5,c[2]+(i%2?1:-1)*cs(q)*s,.004+.004*sorteio(i,2),.003,.0016,{q:0})}
     t.talo(0x93902e,[[f[0]-.006,f[1]-.006,0],[f[0]+.018,f[1]+.018,0],[f[0]+.028,f[1]+.04,0]],.016,.012,6);t.bola(cabo,f[0]+.029,f[1]+.043,0,.013,.007,.013,{q:0})
     t.bola(0x33230f,o[0]-.003,o[1]+.003,0,.013,.011,.011,{q:1})
    })
   }
   if(n>1){const x=f[0]+.028,y=f[1]+.042;t.talo(0x93902e,[[x,y,-.095],[x+.006,y+.006,0],[x,y,.095]],.018,.018,7);t.talo(cabo,[[x+.006,y+.006,0],[x+.022,y+.03,0],[x+.028,y+.052,0]],.022,.016,7)}
  },0,-pi/2)},

 tomate(m,p){const {t}=m,c=num(p.cor),P=[[0,.022],[.07,.004],[.135,.024],[.178,.085],[.189,.16],[.172,.24],[.125,.292],[.062,.306],[.02,.29],[0,.286]]
  const r=fruta(t,P,c,{gomos:6,amp:.055,pinta:(i,j)=>(i*3+j)%14===0?tom(c,1.16):j>5&&i%5===0?0xf08a2c:i%5===0?tom(c,.9):c})
  t.folha(tom(c,1.35),{x:-.09,y:.262,z:.08,giro:-.85,l:.055,w:.022,sobe:.05,cai:.9,n:3,forma:'petala'})
  roda(6,(a,i)=>{t.folha(i%2?verde:verdeE,{y:.297,giro:a,l:.11+.022*(i%3),w:.036,sobe:.3+.1*(i%2),cai:.95,n:4,forma:'lamina'})})
  t.disco(0x56823a,0,.287,0,.032,.016,10);t.talo(0x6f8f34,[[0,.29,0],[.004,.335,0],[.022,.36,.006]],.016,.012,7);t.disco(0xb7a768,.023,.359,.006,.012,.006,8)},

 morango(m){const {t}=m,P=[[0,0],[.038,.014],[.085,.06],[.128,.135],[.156,.215],[.16,.268],[.135,.308],[.082,.322],[0,.312]],c=0xe0302e
  const r=fruta(t,P,c,{n:24,pinta:(i,j)=>j<2?0xb8202a:j>6?0xf0a45a:(i*5+j*3)%11<2?0xc82530:(i+j)%9===0?0xf04a34:c})
  // Aquênios em covinhas, em espiral.
  for(let i=0;i<64;i++){const y=.028+.262*(i+.5)/64,a=i*2.39996,q=r(y),x=sn(a)*q,z=cs(a)*q;t.bola(0x9c1a22,x*.985,y,z*.985,.012,.015,.012,{q:0});t.bola(0xf6d365,x*1.035,y+.002,z*1.035,.0062,.009,.0062,{q:0})}
  roda(8,(a,i)=>t.folha(i%2?verde:verdeE,{y:.314,giro:a,l:.12+.018*(i%3),w:.05,sobe:.32,cai:1.05,n:4,forma:'lamina'}))
  t.disco(0x4f7a30,0,.304,0,.036,.016,10);t.talo(0x6f8f34,[[0,.31,0],[.006,.35,0],[.03,.372,.006]],.013,.01,6)},

 milho(m){const {t}=m,y=.062
  t.em(0,y,0,()=>{
   const rz=z=>.047*(z<.02?1:1-.62*((z-.02)/.18)**2)
   t.em(0,0,0,()=>t.torno(0xd9a93c,[[0,-.2],[.036,-.196],[.04,-.02],[.034,.1],[.017,.17],[0,.198]],{n:14}),pi/2)
   
   for(let i=0;i<19;i++){const z=-.182+i*.0198,R=rz(z),n=14,k=1-.35*Math.max(0,(z-.04)/.15)
    for(let j=0;j<n;j++){const a=2*pi*(j+(i%2)*.18)/n;grao(t,[0xffc61e,0xffdd48,0xf7ab2a,0xffd233][(i*7+j*5)%4],a,R*.76,z,.0112*k,.0155*k,.01)}
   }
   // Palha aberta para os lados e para baixo, com nervuras.
   for(const [a,abre,L,c] of [[pi+.25,.095,.3,0x9ccc65],[-.25,.1,.27,0x86b94f],[-pi/2,.02,.24,0xb2d46e]]){
    const lin=Array.from({length:8},(_,i)=>{const u=i/7,w=i===7?.002:.9*sn(pi*(.14+.66*u))+.1;return [-1,-.33,.33,1].map(s=>{const q=a+s*w*.95,R=.05+(abre-.01)*u*u*u+(Math.abs(s)>.5?.004:0);return [cs(q)*R,Math.max(-.06,sn(q)*R),-.19+L*u]})})
    for(let i=0;i<7;i++)for(let j=0;j<3;j++){const [A,B,C,D]=[lin[i][j],lin[i][j+1],lin[i+1][j],lin[i+1][j+1]],q=j===1?tom(c,1.12):c;t.tri(q,A,B,C);t.tri(q,B,D,C);t.tri(tom(q,.82),A,C,B);t.tri(tom(q,.82),B,C,D)}
    t.talo(0x6f9a3e,lin.map(l=>l[1]),.0025,.001,4)
   }
   t.talo(0xc3d172,[[0,0,-.185],[0,-.004,-.22]],.03,.022,9);t.disco(0xe7ecb0,0,-.004,-.222,.014,.001,9)
   for(let i=0;i<9;i++){const a=i*2.4;t.talo(i%2?0xe8cf8a:0xb98a4a,[[cs(a)*.008,sn(a)*.008,.19],[cs(a)*.02,.012+sn(a)*.014,.222],[cs(a)*.036,.004+sn(a)*.024,.238+.014*sorteio(i,5)]],.0024,.0008,4)}
  })},

 garrafa_agua(m){const {t}=m,pet=tinta(0x9fd8ec,.12,.05),H=.48
  // PET: base com cinco pés, anéis de reforço, gargalo rosqueado e tampa serrilhada.
  t.torno(pet,[[0,.016],[.04,.002],[.062,.01],[.072,.032],[.072,.108],[.066,.116],[.072,.124],[.072,.262],[.065,.272],[.072,.284],[.07,.322],[.056,.356],[.034,.394],[.028,.41],[.028,.428],[0,.428]],{n:30})
  roda(5,a=>t.bola(tinta(0x8acbe2,.15),sn(a)*.046,.016,cs(a)*.046,.02,.014,.02,{q:1}))
  for(const y of [.052,.072,.29])t.anel(tinta(0xd6f2fb,.1),.0715,.0022,{n:30})
  t.em(0,.082,0,()=>t.anel(tinta(0xd6f2fb,.1),.0715,.0018,{n:30}))
  t.torno(papel,[[.0726,.132],[.0736,.136],[.0736,.248],[.0726,.252]],{n:30,cores:(i,j)=>j===1?papel:0x1d6fc4})
  for(let i=0;i<30;i++){const a=i*pi/15,b=(i+1)*pi/15,onda=k=>.162+.012*sn(k*3),q=(w,y)=>[cs(w)*.0741,y,sn(w)*.0741];for(const [c,d,h] of [[0x1d6fc4,0,.022],[0x52b7e8,.024,.008]]){t.tri(c,q(a,onda(a)+d),q(a,onda(a)+d+h),q(b,onda(b)+d));t.tri(c,q(b,onda(b)+d),q(a,onda(a)+d+h),q(b,onda(b)+d+h))}}
  gota(t,0x1d6fc4,0,.206,.074,.014);for(let i=0;i<3;i++)t.caixa(0x1d6fc4,.024+i*.001,.224-i*.012,.069-i*.0012,.022-i*.004,.004,.003,0,0,.36)
  t.em(0,0,0,()=>barras(t,0,.19,.0738,.034,.028),0,pi)
  t.anel(tinta(0xd6f2fb,.1),.031,.0035,{n:24});t.em(0,.414,0,()=>t.anel(tinta(0xbfe6f4,.1),.033,.004,{n:24}))
  for(let i=0;i<3;i++)t.em(0,.426+i*.0045,0,()=>t.anel(tinta(0xbfe6f4,.1),.0285,.0016,{n:22}))
  const azul=0x1565c0;t.anel(azul,.031,.003,{n:24});t.em(0,.443,0,()=>t.anel(azul,.03,.0032,{n:24}))
  t.torno(azul,[[.028,.444],[.0315,.447],[.0315,.473],[.028,H],[0,H]],{n:32,cores:(i,j)=>j===1&&i%2?tom(azul,.72):azul})
  t.disco(0x2f86d8,0,H-.001,0,.02,.0012,20)
  for(const [a,y] of [[.9,.3],[1.3,.11],[2.4,.33],[-.8,.096],[.5,.342]])t.bola(tinta(0xe9fbff,.05),sn(a)*.071,y,cs(a)*.071,.0038,.0056,.003,{q:1})},

 lata_refri(m,p){const {t}=m,c=num(p.cor),R=.111,H=.455
  t.torno(metal,[[0,.022],[.062,.012],[.084,0],[.094,.004],[.108,.03],[R,.044]],{n:32})
  t.torno(tinta(c,.3,.35),[[R,.044],[R,.39],[.107,.402]],{n:32})
  t.torno(metal,[[.107,.402],[.094,.432],[.094,.444],[.099,.449],[.099,H],[.091,H],[.087,.444],[0,.444]],{n:32})
  // Faixa em onda, bolhas e uma fruta: rótulo sem marca.
  const q=(a,y,f=.0006)=>[cs(a)*(R+f),y,sn(a)*(R+f)]
  for(let i=0;i<32;i++){const a=i*pi/16,b=(i+1)*pi/16,onda=k=>.14+.045*sn(k*2+.6);for(const [cor,d,h] of [[papel,0,.034],[0xffd34a,.042,.012]]){t.tri(cor,q(a,onda(a)+d),q(a,onda(a)+d+h),q(b,onda(b)+d));t.tri(cor,q(b,onda(b)+d),q(a,onda(a)+d+h),q(b,onda(b)+d+h))}}
  t.bola(0xffa726,0,.292,R-.008,.05,.05,.016,{q:2});t.bola(0xffd180,-.016,.308,R+.006,.012,.012,.004,{q:1});t.folha(verde,{x:.012,y:.338,z:R+.004,giro:pi/2,l:.05,w:.026,sobe:.35,cai:.4,n:3})
  for(let i=0;i<14;i++){const a=i*2.4,y=.06+.32*((i*.618)%1),k=.004+.005*sorteio(i,7);if(Math.abs(sn(a))<.5||y<.24)t.bola(tinta(0xffffff,.15),cs(a)*R,y,sn(a)*R,k,k,k,{q:1})}
  t.em(0,0,0,()=>barras(t,0,.29,R,.055,.05),0,pi)
  // Tampa: rebaixo, boca, anel de abrir e rebite.
  t.em(0,.444,0,()=>t.anel(tom(0xc3ccd2,.8),.07,.003,{n:28}))
  t.bola(0x252d36,0,.4445,.045,.026,.0022,.03,{q:2});t.em(0,.448,-.016,()=>{t.anel(metal,.02,.0055,{n:18,m:6})},0,0,0);t.caixa(metal,0,.449,.014,.022,.006,.034,.002);t.disco(0x8d9aa6,0,.446,.022,.008,.007,10)},

 caixa_leite(m){const {t}=m,a=.071,h=.37,az=0x2a78c8
  t.caixa(papel,0,h/2,0,a*2,h,a*2,.004)
  // Topo em telhado com a aba colada e a rosca da tampa.
  const Y=.428
  for(const s of [-1,1]){
   const b=[[-a,h,s*a],[a,h,s*a],[a,Y,0],[-a,Y,0]],o=s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]
   for(let i=0;i<6;i+=3)t.tri(s>0?0xe9e4d6:0xf2eee2,b[o[i]],b[o[i+1]],b[o[i+2]])
   const x=s*a,L=[[x,h,a],[x,h,-a],[x*.82,h+.024,0],[x,Y,0]]
   for(const [i,j] of [[0,1],[1,3],[3,0]]){const P=[L[i],L[j],L[2]];if(s<0)P.reverse();t.tri(0xdcd6c6,...P)}
  }
  t.caixa(az,0,.444,0,a*2,.032,.012,.002);for(let i=0;i<11;i++)t.caixa(0x1d5a9a,(i-5)*.012,.446,0,.003,.022,.014,0)
  const k=Math.atan2(Y-h,a)
  t.em(.018,h+(Y-h)*.5,a*.5,()=>{t.disco(0xe4e0d2,0,0,0,.028,.008,24);t.torno(az,[[.022,.006],[.022,.026],[.018,.029],[0,.029]],{n:28,cores:(i,j)=>j===0&&i%2?tom(az,.7):az})},k)
  t.caixa(az,0,.03,0,a*2+.002,.052,a*2+.002,.002)
  // Frente: faixa em onda, copo de leite servindo e a vaca malhada.
  const z=a+.0012
  const f=(x,y)=>[x,y]
  t.em(0,0,z,()=>{
   t.placa(az,[f(-.071,.255),f(.071,.255),f(.071,.34),f(.03,.325),f(-.02,.345),f(-.071,.328)],.002)
   gota(t,papel,0,.287,.0015,.015)
   t.placa(0x9fd0f0,[f(-.042,.07),f(-.012,.07),f(-.004,.155),f(-.05,.155)],.002)
   t.placa(0xffffff,[f(-.04,.074),f(-.014,.074),f(-.008,.132),f(-.02,.14),f(-.032,.128),f(-.046,.136)],.004)
   // Cabeça de vaca.
   t.bola(0xfbfbf6,.033,.128,0,.026,.03,.006,{q:2});t.bola(0x2b2b30,.022,.146,.004,.011,.011,.003,{q:1});t.bola(0xf2a6a0,.033,.108,.004,.022,.014,.004,{q:1})
   for(const s of [-1,1]){t.bola(0x2b2b30,.033+s*.028,.143,0,.012,.006,.003,{q:1});t.bola(ouro,.033+s*.012,.163,0,.0035,.01,.003,{q:0});t.bola(0x1c1c22,.033+s*.01,.132,.0065,.003,.0038,.002,{q:0});t.bola(0x9a5a58,.033+s*.007,.108,.0085,.0028,.0028,.002,{q:0})}
   for(let i=0;i<3;i++)t.caixa(tinteiro,0,.212-i*.014,0,.09-i*.02,.005,.002,0)
  })
  // Lado: tabela nutricional; atrás: código de barras.
  t.em(a+.001,0,0,()=>{t.caixa(tinteiro,0,.16,0,.1,.19,.001,0);t.caixa(papel,0,.16,.0006,.094,.184,.001,0);for(let i=0;i<11;i++)t.caixa(tinteiro,i%2?-.006:0,.24-i*.016,.0016,i?.074:.086,i?.002:.007,.001,0)},0,pi/2)
  t.em(0,0,0,()=>barras(t,0,.12,a+.001,.07,.045),0,pi)},

 pacote_macarrao(m){const {t}=m,W=.1,H=.5,azul=0x1e5aa8,am=0xf6c737
  const Z=(x,y)=>.008+.034*sn(pi*Math.min(1,Math.max(0,(y-.012)/.47)))**.5*(1-(Math.abs(x)/W)**4*.75)
  const janela=(x,y)=>y>.09&&y<.27&&Math.abs(x)<.062
  const N=10,L=[0,.012,.04,.09,.135,.18,.225,.27,.3,.345,.39,.43,.462,.476,.488,.5]
  const P=(i,j,s)=>{const x=-W+2*W*i/N,y=L[j],aberto=y>.012&&y<.47;return [x*(y>.47?1:aberto?1.0-.03*(i%N?0:sn(j*2.3)*.6):1),y,s*(aberto?Z(x,y):.004+(j%2?.0015:0))]}
  for(const s of [-1,1])for(let j=0;j<L.length-1;j++)for(let i=0;i<N;i++){
   const x=-W+2*W*(i+.5)/N,y=(L[j]+L[j+1])/2,A=P(i,j,s),B=P(i+1,j,s),C=P(i,j+1,s),D=P(i+1,j+1,s)
   const c=s>0&&janela(x,y)?0x8a5f22:y>.345&&y<.43?azul:y<.012||y>.476?tom(am,.8):y>.462?tom(am,.9):am
   for(const q of s>0?[[A,B,C],[B,D,C]]:[[A,C,B],[B,C,D]])t.tri(c,...q)
  }
  // Fecha as bordas laterais.
  for(let j=0;j<L.length-1;j++)for(const [i,k] of [[0,-1],[N,1]]){const A=P(i,j,1),B=P(i,j+1,1),C=P(i,j,-1),D=P(i,j+1,-1);for(const q of k>0?[[A,C,B],[B,C,D]]:[[A,B,C],[B,D,C]])t.tri(tom(am,.9),...q)}
  // Espaguete visto pela janela.
  for(let i=0;i<22;i++){const x=-.056+i*.0053,c=[0xf3c65a,0xe8b23e,0xffd873][i%3],y0=.094+.008*sorteio(i,1),y1=.266-.008*sorteio(i,2);t.talo(c,[[x,y0,Z(x,y0)-.001],[x+.002*sn(i),.18,Z(x,.18)+.0012],[x,y1,Z(x,y1)-.001]],.0026,.0026,4)}
  for(const [x0,y0,x1,y1] of [[-.064,.09,.064,.09],[-.064,.27,.064,.27],[-.064,.09,-.064,.27],[.064,.09,.064,.27]])t.talo(papel,[0,.25,.5,.75,1].map(u=>{const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;return [x,y,Z(x,y)+.002]}),.0035,.0035,5)
  // Ramo de trigo e prato no rótulo.
  const z=.043
  t.bola(papel,0,.388,z-.002,.05,.028,.004,{q:2})
  t.talo(0xb07d22,[[-.028,.374,z+.003],[0,.385,z+.004],[.03,.402,z+.001]],.0022,.0014,4)
  for(let i=0;i<5;i++)for(const s of [-1,1]){const x=-.012+i*.009,y=.381+i*.0045;t.em(x,y+s*.008,z+.0032,()=>t.bola(ouro,0,0,0,.0038,.0082,.003,{q:1}),0,0,.45*s-1.05)}
  t.em(0,0,0,()=>{for(let i=0;i<3;i++)t.caixa(azul,0,.315-i*.014,Z(0,.3)+.001,.12-i*.03,.005,.003,0)})
  t.em(0,0,0,()=>barras(t,0,.18,Z(0,.18)+.001,.07,.05),0,pi)},

 celular(m,p){const h=p.tamanho,leve=p.leve,u=h/150
  const f=m.parte(0,h/2,0);f.g.scale.setScalar(u)
  const {t}=f
  const contorno=(w,a,r,k=4)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([sx,sy],q)=>Array.from({length:k+1},(_,i)=>{const g=q*pi/2+i*pi/2/k;return [sx*(w/2-r)+cs(g)*r,sy*(a/2-r)+sn(g)*r]}))
  const chapa=(x,c,w,a,r,d,z,dx=0,dy=0,lado=c)=>x.em(dx,dy,z,()=>x.placa(c,contorno(w,a,r),d,lado))
  if(p.capinha){const c=num(typeof p.capinha==='string'?p.capinha:'#008479');chapa(t,c,74,154,12,8,-1.2);for(const s of [-1,1])for(const k of [-1,1])t.bola(tom(c,1.15),s*33,k*73,0,5,5,4.6,{q:1})}
  chapa(t,escuro,70.6,150,10,5.6,0,0,0,aluminio);chapa(t,aluminio,69.4,148.8,9.4,7,0)
  // Botões, porta, alto-falante e microfone.
  for(const [s,y,a] of [[1,20,20],[-1,31,13],[-1,14,13],[-1,48,7]])t.caixa(tinta(0x687a8c,.25,.8),s*(p.capinha?37.4:35.7),y,0,1.8,a,3,.7)
  const pe=p.capinha?-77.2:-75
  t.caixa(0x0b0f17,0,pe,0,13,.8,3.2,.35);t.caixa(metal,0,pe-.15,0,7,.6,1.1,0)
  if(!leve)for(const s of [-1,1])for(let i=0;i<4;i++)t.bola(0x0b0f17,s*(11+2.6*i),pe,0,.85,.5,.85,{q:0})
  // Vidro com tela: grupo próprio para a montagem.
  const painel=m.parte(0,0,0,f.g),P=painel.t
  chapa(P,vidroP,68.6,148,8.8,1.2,3.75)
  const tela=TELAS.includes(p.tela)?p.tela:'bloqueio',{m:ecra,animar}=display(painel.g,p,65,144,4.45,tela,leve)
  P.em(0,66.4,4.6,()=>{chapa(P,preto,19,4.6,2.3,.4,0);P.bola(0x1d3a6e,5.4,0,.3,1.25,1.25,.4,{q:1});P.bola(0x9cc4ff,5.8,.45,.66,.35,.35,.15,{q:0});P.bola(0x151b26,-4.5,0,.3,.8,.8,.3,{q:0})})
  P.caixa(0x39465c,0,73.2,4.4,14,.7,.5,.2)
  // Tampa traseira e ilha das câmeras.
  const costas=m.parte(17,52,-4.6,f.g),C=costas.t
  chapa(C,tinta(0x374660,.25,.5),29,38,7,2.6,0);chapa(C,tinta(0x46597a,.2,.6),25,34,6,1,-1.6)
  for(const [x,y] of [[-6,9],[6,1],[-6,-8]])C.em(x,y,-2,()=>{C.disco(metal,0,0,0,6.3,1.8,18);C.disco(preto,0,1.8,0,5,.5,18);C.disco(tinta(0x1c2c55,.08,.3),0,2.3,0,3.6,.35,16);C.disco(0x577ace,0,2.65,0,1.8,.3,12);C.bola(0xd8ecff,1.1,2.95,.9,.6,.3,.6,{q:0})},-pi/2)
  C.em(6,13,-2,()=>{C.disco(metal,0,0,0,2.9,.6,14);C.disco(brilho(0xfff5c3,.35),0,.6,0,2.2,.4,12)},-pi/2);C.bola(0x151b26,7,-10,-2.3,1,1,.4,{q:0})
  // Fusão das peças de metal não alcança a tela: ela tem textura própria.
  let update=animar,toque
  if(!leve&&Array.isArray(p.toque)&&p.toque.length===3&&p.toque.every(Number.isFinite)){
   // Close em primeira pessoa. A ponta do dedo toca o vidro uma vez e sai do quadro.
   const [em,x,y]=p.toque,pele=0xe6a753,mao=m.parte(0,0,0,f.g),M=mao.t
   mao.g.rotation.z=-.48
   M.bola(pele,0,0,0,7.4,7.4,7.4,{q:2});M.talo(pele,[[0,0,0],[30,0,0]],7.4,9,12);M.caixa(0xffd697,2,0,6.6,9,8,1.8,.8)
   M.caixa(pele,45,-11,1,41,39,21,8);for(let j=0;j<3;j++)M.caixa(pele,28+j*4,-10-j*9,3,24-j*2,10,14,4);M.caixa(0x18beac,75,-11,1,42,36,25,6)
   toque=mao.g;update=s=>{animar(s);const k=Math.min(1,Math.abs(s-em)/.46);toque.visible=k<1;toque.position.set((x-.5)*65+k*k*104,(.5-y)*144-k*12,11.9+k*34)}
  }
  return {
   som:'toque',tela,solto:[painel.g],
   ...(leve?{}:{mexem:[painel.g,costas.g,ecra,...(toque?[toque]:[])],update}),
   setProgress:q=>{costas.g.position.z=-4.6-23*Math.max(0,1-q/.35);painel.g.position.z=18*Math.min(1,(1-q)/.6);painel.g.visible=q>.38},
   ...(p.luz?{luz:[0x8bccff,.075,.85,2,[0,h/2,34*u]]}:{})
  }},

 notebook(m,p){const {t}=m,w=.58,h=w*.57
  // Base de alumínio: teclado tecla a tecla, touchpad, grades de som, portas e pés.
  t.caixa(aluminio,0,.015,0,.61,.022,.418,.009);t.caixa(tinta(0x6f7f8e,.3,.7),0,.005,0,.58,.01,.39,.004)
  teclas(t,.0262,-.058,.5,.17)
  t.caixa(0x6f7f8e,0,.0262,.122,.192,.003,.122,.001);t.caixa(tinta(0xaab9c6,.22,.55),0,.0272,.122,.186,.003,.116,.001)
  for(const s of [-1,1]){for(let i=0;i<3;i++)for(let j=0;j<13;j++)t.bola(0x39475a,s*(.268+i*.009),.0262,-.12+j*.01,.0026,.0012,.0026,{q:0});t.disco(0x39475a,s*.21,.02,-.188,.017,.022,10);for(const z of [-.15,.15])t.caixa(0x1b2230,s*.25,.001,z,.06,.002,.016,0)}
  for(const s of [-1,1])for(let k=0;k<3;k++)t.em(s*.3055,.015,-.11+k*.052,()=>porta(t,0,0,0,k===2?.014:.034,k===2?.012:.01),0,s*pi/2)
  t.caixa(liga(0x24cfaa,.9),.18,.012,.2095,.02,.004,.002,0)
  const tampa=m.parte(0,.051,-.19),L=tampa.t
  L.caixa(aluminio,0,h/2+.02,-.004,w+.03,h+.04,.018,.008);L.caixa(preto,0,h/2+.022,.008,w+.018,h+.026,.008,.003)
  L.bola(0x2c4a80,0,h+.029,.0125,.0042,.0042,.002,{q:1});L.bola(liga(0x76ff03,1),.016,h+.029,.012,.0018,.0018,.0012,{q:0})
  // Símbolo neutro nas costas: um losango, sem marca.
  L.em(0,h/2+.02,-.014,()=>L.placa(tinta(0xdfe9f2,.2,.6),[[0,.03],[.03,0],[0,-.03],[-.03,0]],.002))
  const painel=m.parte(0,h/2+.022,0,tampa.g),{animar,m:ecra}=display(painel.g,p,w,h,.0135,'trabalho',p.leve)
  return {som:'toque',solto:[painel.g],...(p.leve?{}:{update:animar,mexem:[tampa.g,ecra]}),setProgress:q=>{tampa.g.rotation.x=(1-q)*pi/2-.18*q},inicio:()=>{tampa.g.rotation.x=(1-p.progress)*pi/2-.18*p.progress}}},

 computador(m,p){const {t}=m,w=.73,h=w*.57
  // Monitor com pé e coluna; atrás dele, os cabos.
  t.caixa(aluminio,0,.012,-.106,.31,.024,.22,.009);t.caixa(aluminio,0,.155,-.128,.07,.28,.03,.008);t.disco(0x56667a,0,.024,-.128,.05,.006,16)
  const tampa=m.parte(0,.275,-.1),L=tampa.t
  L.caixa(preto,0,h/2+.02,0,w+.03,h+.04,.026,.01);L.caixa(tinta(0x2a3548,.3,.4),0,h*.5,-.022,w*.6,h*.62,.022,.01);L.caixa(aluminio,0,.004,.004,w+.03,.012,.03,.004)
  for(let i=0;i<14;i++)L.caixa(0x0e131c,-.13+i*.02,h*.72,-.034,.008,.07,.003,0)
  L.bola(liga(0x24cfaa,1.2),.38*w,.011,.02,.005,.003,.002,{q:0});for(let i=0;i<3;i++)L.caixa(0x6c7b8d,-.04+i*.03,.004,.021,.016,.004,.002,0)
  const painel=m.parte(0,h/2+.022,0,tampa.g),{animar,m:ecra}=display(painel.g,p,w,h,.015,'trabalho',p.leve)
  // Teclado e mouse na frente.
  t.caixa(tinta(0x8d9cab,.35,.5),0,.009,.21,.55,.018,.205,.007);teclas(t,.019,.21,.515,.172)
  t.caixa(0x2a3242,.353,.004,.22,.13,.006,.17,.002)
  t.bola(tinta(0x26303f,.3),.353,.022,.225,.036,.022,.058,{q:2});t.caixa(0x0e131c,.353,.043,.2,.002,.003,.052,0);t.disco(0x9fb0bd,.353,.04,.19,.006,.006,8)
  t.talo(preto,[[.353,.012,.17],[.36,.008,.08],[.43,.008,.0],[.48,.03,-.15]],.004,.004,5);t.talo(preto,[[-.2,.015,.11],[-.34,.008,.04],[-.33,.008,-.14],[-.05,.02,-.17]],.004,.004,5)
  // Gabinete com vidro, duas ventoinhas acesas, portas e botão.
  t.caixa(0x1d2634,.55,.248,-.056,.221,.47,.443,.016)
  for(const z of [-1,1])for(const x of [-1,1])t.disco(0x0e131c,.55+x*.08,0,-.056+z*.16,.022,.014,10)
  t.caixa(tinta(0x2a3548,.25,.5),.55,.248,.164,.205,.455,.008,.004)
  for(const y of [.133,.295])t.em(.55,y,.1705,()=>ventoinha(t,.074),pi/2)
  porta(t,.515,.405,.17,.028,.012);porta(t,.548,.405,.17,.028,.012);t.em(.575,.405,.17,()=>t.anel(metal,.006,.0018,{n:12}),pi/2)
  t.em(.61,.431,.168,()=>{t.disco(metal,0,-.004,0,.016,.006,14);t.disco(liga(0xceecff,.9),0,.002,0,.01,.004,12)},pi/2)
  for(let i=0;i<6;i++)t.caixa(0x0e131c,.55,.4815,-.2+i*.03,.14,.004,.012,0)
  // Vidro lateral com placa e memória iluminadas.
  t.em(.6615,.26,-.06,()=>{t.caixa(vidroP,-.002,0,0,.003,.38,.34,.001);t.caixa(0x1f7a4d,.0006,.02,-.03,.002,.25,.2,0);for(let i=0;i<4;i++)t.caixa(liga([0x40c4ff,0xff5ca8,0x76ff03,0xffca28][i],1),.002,.06,.02+i*.018,.003,.12,.008,0);t.caixa(0xaebcc8,.003,.05,-.06,.006,.07,.07,.002);t.caixa(0x2b3242,.003,-.09,-.03,.006,.045,.2,.002);for(const [y,z] of [[-.172,-.155],[-.172,.155],[.172,-.155],[.172,.155]])t.bola(0xcfdae4,.001,y,z,.003,.006,.006,{q:0})})
  return {som:'toque',solto:[painel.g],...(p.leve?{}:{update:animar,mexem:[tampa.g,ecra]})}},

 chip(m){const {t}=m
  // Placa com trilhas, vias, componentes soldados, pinos dobrados e o processador com pino 1.
  t.caixa(tinta(0x1f7a4d,.45),0,.012,0,.68,.024,.68,.004)
  for(const s of [-1,1])for(const k of [-1,1]){t.disco(metal,s*.3,.022,k*.3,.028,.004,14);t.disco(0x0f2a1c,s*.3,.025,k*.3,.015,.002,12)}
  for(let l=0;l<4;l++)t.em(0,0,0,()=>{for(let i=0;i<8;i++){
   const x=-.14+i*.04,dx=(i-3.5)*.02
   t.talo(0x52b878,[[x,.0245,.25],[x,.0245,.272],[x+dx,.0245,.305]],.004,.004,4);t.disco(ouro,x+dx,.022,.308,.0075,.005,8)
   // Pino em gancho, do encapsulamento até a solda.
   t.caixa(metal,x,.049,.188,.018,.008,.04,.002);t.caixa(metal,x,.037,.209,.018,.03,.008,.002);t.caixa(metal,x,.028,.232,.018,.008,.05,.002);t.caixa(ouro,x,.0245,.238,.026,.002,.052,0)
  }},0,l*pi/2)
  t.caixa(tinta(0x232a36,.55),0,.05,0,.35,.05,.35,.008);t.caixa(tinta(0x8696a6,.3,.7),0,.0752,0,.25,.008,.25,.002)
  t.caixa(tinta(0xb9c6d2,.25,.75),0,.079,0,.21,.002,.21,0)
  t.disco(0xe8eef4,-.142,.074,.142,.014,.002,12)
  // Gravação a laser, sem marca: linhas e um quadrado de pontos.
  for(const [z,w] of [[-.04,.11],[-.012,.07],[.05,.13]])for(let i=0;i<9;i++)t.caixa(0x56657a,(i-4)*w/9,.0802,z,w/15,.0008,.014,0)
  for(let i=0;i<9;i++)if(i%4!==1)t.caixa(0x56657a,.05+(i%3)*.012,.0802,.01+(i/3|0)*.012,.008,.0008,.008,0)
  for(let i=0;i<7;i++){const x=i<4?-.3:.3,z=-.18+(i%4)*.11+(i>3?.05:0);t.caixa(i%2?0xc98f4e:0x2b3242,x,.033,z,.026,.018,.032,.002);for(const s of [-1,1])t.caixa(metal,x,.031,z+s*.022,.026,.015,.012,.002)}},

 servidor(m,p){const n=Math.max(1,p.racks),luzes=[0,1,2,3].map(()=>m.parte(0,0,0))
  for(let r=0;r<n;r++)armario(m,(r-(n-1)/2)*.75,.7,2,.9,10,.2,.178,luzes)
  return {update:pisca(luzes,5,1.7)}},

 rack_servidores(m){const luzes=[0,1,2,3].map(()=>m.parte(0,0,0));armario(m,0,.8,2.1,1.1,10,.19,.19,luzes);return {update:pisca(luzes,3,1)}},
}

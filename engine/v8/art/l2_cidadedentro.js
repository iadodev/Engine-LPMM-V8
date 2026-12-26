import {Box3,Vector3} from 'three'
import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {aco,grafite,borracha,branco} from './objects.js'
import {sn,cs,lim,suave,preto,latao,cromo,cano,sorteio} from './cenario.js'

// Cidade por dentro. Mesmas medidas, partes e coordenadas dos fluxos dos modelos antigos (v5_pd_cidade.js).
const TAU=2*pi,CORTE=0xd8473a
const vidro=(c,a)=>tinta(c,.12,0,a)
const b=(t,c,x,y,z,w,h,d,ch=.004)=>t.caixa(c,x,y+h/2,z,w,h,d,ch) // y é a base
const EIXO={x:[0,0,-pi/2],y:[0,0,0],z:[pi/2,0,0]}
const cil=(t,c,x,y,z,r,h,e='y',n=16)=>{const k=Math.min(r,h)*.12;t.em(x,y,z,()=>t.torno(c,[[0,-h/2],[r-k,-h/2],[r,-h/2+k],[r,h/2-k],[r-k,h/2],[0,h/2]],{n}),...EIXO[e])}
const quad=(t,c,a,p,d,e)=>{t.tri(c,a,p,d,1);t.tri(c,a,d,e,1)}
// Casca em volta do eixo X: perfil [x,raio]; ângulo 0 aponta para a frente (+Z), pi/2 para cima; faces do corte em vermelho.
const casca=(t,c,perfil,e,a0=0,a1=TAU,{n=24,forro=c,corte=CORTE}={})=>{
  const P=(x,r,i)=>{const a=a0+(a1-a0)*i/n;return [x,r*sn(a),r*cs(a)]}
  for(let j=1;j<perfil.length;j++){const [x0,r0]=perfil[j-1],[x1,r1]=perfil[j]
    for(let i=0;i<n;i++){quad(t,c,P(x0,r0,i),P(x0,r0,i+1),P(x1,r1,i+1),P(x1,r1,i));quad(t,forro,P(x0,r0-e,i),P(x0,r0-e,i+1),P(x1,r1-e,i+1),P(x1,r1-e,i))}
    if(a1-a0<TAU-.01)for(const i of [0,n])quad(t,corte,P(x0,r0,i),P(x1,r1,i),P(x1,r1-e,i),P(x0,r0-e,i))}
  for(const [x,r] of [perfil[0],perfil.at(-1)])for(let i=0;i<n;i++)quad(t,corte,P(x,r,i),P(x,r,i+1),P(x,r-e,i+1),P(x,r-e,i))
}
// Tanque aberto em cima, com a parede da frente serrada baixa para ver dentro.
const tanque=(t,x,w,h,d)=>{const c=0xb9c2c6,e=.022
  b(t,0x98a2a7,x,-.0,0,w,e,d);b(t,c,x,0,-d/2+e/2,w,h,e)
  for(const s of [-1,1]){const xx=x+s*(w/2-e/2);b(t,c,xx,0,0,e,h,d);b(t,CORTE,xx,0,d/2+.002,e,h,.004,0);b(t,0xdfe4e6,xx,h,0,e*1.8,.014,d)}
  b(t,c,x,0,d/2-e/2,w,.07,e);b(t,CORTE,x,.07,d/2-e/2,w-2*e,.005,e,0);b(t,0xdfe4e6,x,h,-d/2+e/2,w,.014,e*1.8)
}
const guarda=(t,x0,x1,y,z)=>{const c=tinta(0xf2b21c,.45,.2);for(let i=0,n=Math.ceil((x1-x0)/.14);i<=n;i++){const x=x0+(x1-x0)*i/n;cano(t,c,.006,[x,y,z],[x,y+.09,z])};cano(t,c,.008,[x0,y+.09,z],[x1,y+.09,z]);cano(t,c,.005,[x0,y+.05,z],[x1,y+.05,z])}

// Contrato "por dentro": cada parte é um grupo que o motor esmaece e afasta; o ciclo só mexe nos filhos.
const porDentro=(lista,construir)=>(m,p)=>{
  const P={},partes={}
  for(const s of lista.split('|')){const [nome,camada,rotulo]=s.split(':'),q=m.parte(0,0,0);q.g.name='parte:'+nome;P[nome]=q;partes[nome]={nome,camada,rotulo,obj:q.g,centro:new Vector3()}}
  const mov=(pai,x=0,y=0,z=0)=>m.parte(x,y,z,pai?.g??pai),ciclo=construir(P,mov,m,p)
  return {partes,ciclo,inicio(){
    ciclo(0);const g=m.r.parent;g.updateMatrixWorld(true)
    const caixa=new Box3(),usados=[],perto=v=>usados.reduce((n,u)=>Math.min(n,u.distanceTo(v)),Infinity),tam=caixa.setFromObject(g).getSize(new Vector3()).length()
    for(const q of Object.values(partes)){
      let c=caixa.setFromObject(q.obj).isEmpty()?new Vector3():caixa.getCenter(new Vector3()),d=perto(c)
      if(d<.12*tam)q.obj.traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})
      usados.push(c);q.centro.copy(c)}
  }}
}

export const L2_CIDADEDENTRO={
rua_em_corte:porDentro('asfalto:casca:ASFALTO|calcada:casca:CALÇADA|brita:estrutura:BRITA|terra:estrutura:TERRA|bueiro:miolo:BOCA DE LOBO|chuva:miolo:GALERIA DE CHUVA|esgoto:miolo:ESGOTO|agua:miolo:CANO DE ÁGUA|cabos:miolo:CABOS DE INTERNET',(P,mov)=>{
  // Terra: fundo com camadas e o chão do corte; a frente fica aberta para os canos.
  const T=P.terra.t;b(T,0x6d4c3d,0,0,-.41,1.8,.2,.18);b(T,0x8a6450,0,.2,-.41,1.8,.22,.18);b(T,0x9c7658,0,.42,-.41,1.8,.2,.18);b(T,0x6d4c3d,0,0,.09,1.8,.06,.82)
  for(let i=0;i<60;i++)T.caixa(i%2?0x5a3f33:0xb08a68,-.86+sorteio(i)*1.72,.04+sorteio(i,2)*.55,-.318,.02+sorteio(i,3)*.025,.016,.012,.005,0,0,sorteio(i,4)*3)
  const B=P.brita.t;b(B,0x8f8f8c,-.25,.62,-.25,1.3,.16,.5)
  for(let i=0;i<90;i++){const x=-.87+sorteio(i,5)*1.24,y=.635+sorteio(i,6)*.125,r=.016+sorteio(i,7)*.012;B.caixa([0x6a6a68,0xb6b4ae,0x85827c][i%3],x,y,.004,r*1.6,r*1.2,r,r*.35,sorteio(i)*2,0,sorteio(i,2)*3)}
  const A=P.asfalto.t;b(A,0x3b4349,-.25,.78,-.25,1.3,.08,.5);b(A,0x3b4349,.31,.78,.19,.18,.065,.38)
  for(let x=-.75;x<.3;x+=.3)b(A,0xf4d65a,x,.858,-.06,.16,.006,.035,.001);b(A,branco,-.25,.858,-.44,1.3,.006,.02,.001)
  const C=P.calcada.t;b(C,0x9c7658,.65,.62,-.34,.5,.24,.32);b(C,0xbdbab2,.65,.86,0,.5,.06,1,.008)
  for(let i=0;i<4;i++)for(let j=0;j<8;j++)b(C,(i+j)%2?0xcfccc4:0xb3b0a8,.49+i*.115,.918,-.44+j*.125,.108,.008,.118,.002)
  for(let j=0;j<5;j++)b(C,0xdedbd3,.425,.84,-.4+j*.2,.05,.09,.192,.01)
  // Cano de água azul com flanges e um registro.
  const W=P.agua.t,azul=tinta(0x1e7fd6,.35,.3);W.em(0,.48,.25,()=>casca(W,azul,[[-.9,.046],[.9,.046]],.012,pi*.62,pi*2.12,{n:14}))
  for(const x of [-.88,-.3,.3,.88]){cil(W,0x14558f,x,.48,.25,.062,.035,'x',14);for(let i=0;i<6;i++)cil(W,cromo,x,.48+sn(i*pi/3)*.053,.25+cs(i*pi/3)*.053,.006,.046,'x',6)}
  cil(W,0x14558f,-.55,.53,.25,.022,.06);W.em(-.55,.57,.25,()=>W.anel(0xd8382e,.05,.009));for(const a of [0,pi/2])W.caixa(0xd8382e,-.55,.57,.25,.1,.008,.012,.002,0,a)
  const E=P.esgoto.t,lar=tinta(0xd8621c,.55);E.em(0,.2,-.22,()=>casca(E,lar,[[-.9,.092],[.9,.092]],.016,pi*.5,pi*1.9,{forro:0x6b4a22}));for(const x of [-.86,-.29,.29,.86])E.em(0,.2,-.22,()=>casca(E,tom(lar.color,.75),[[x-.03,.105],[x+.03,.105]],.015,pi*.5,pi*1.9))
  b(E,0x6b5a2a,0,.116,-.22,1.8,.026,.09)
  const G=P.chuva.t,conc=0xaab4b8;G.em(0,.22,.2,()=>casca(G,conc,[[-.9,.132],[.9,.132]],.022,pi*.5,pi*1.85,{forro:0x6d777c}));for(const x of [-.6,0,.6])G.em(0,.22,.2,()=>casca(G,0x8d979c,[[x-.022,.15],[x+.022,.15]],.022,pi*.5,pi*1.85))
  b(G,vidro(0x3d8fc9,.75),0,.1,.2,1.8,.04,.13,0)
  // Cabos: três dutos corrugados sob a calçada, com as fibras saindo na ponta.
  const K=P.cabos.t;for(const [dx,dy,c,f] of [[-.035,0,0xf08a1a,0x35d0ff],[.035,0,0xe0b020,0x7dff6a],[0,.055,0x3a3f45,0xff5ad0]]){const x=.65+dx,y=.475+dy;cil(K,c,x,y,0,.026,1,'z',10);for(let z=-.45;z<.5;z+=.07)cil(K,tom(c,.7),x,y,z,.031,.012,'z',10);for(let i=0;i<4;i++)cano(K,brilho(f,.7),.004,[x+(i%2-.5)*.012,y+(i>>1)*.012-.006,.5],[x+(i%2-.5)*.04,y+(i>>1)*.035-.018,.55])}
  // Boca de lobo: grelha de ferro, caixa de concreto aberta na frente e o tubo até a galeria.
  const U=P.bueiro.t;b(U,0x87919a,.3,.56,.09,.2,.29,.02);for(const s of [-1,1])b(U,0x87919a,.3+s*.095,.56,.2,.018,.29,.2);b(U,0x87919a,.3,.56,.2,.2,.02,.2)
  for(const s of [-1,1])b(U,grafite,.3+s*.092,.846,.2,.02,.018,.27);for(let i=0;i<5;i++)b(U,preto,.3,.846,.09+i*.055,.17,.016,.022,.002)
  for(let i=0;i<7;i++)U.caixa(i%2?0x8a6a2a:0x5f7a2c,.24+sorteio(i)*.12,.59+sorteio(i,2)*.02,.15+sorteio(i,3)*.12,.04,.006,.025,.002,0,sorteio(i,4)*3)
  cil(U,0x737d83,.3,.455,.2,.05,.23,'y',14)
  // Carro fora das partes: fica inteiro quando a rua vira fantasma.
  const car=mov(null,0,.86,-.2),c=car.t,v=tinta(0xd93a32,.3,.3)
  c.placa(v,[[-.165,.025],[.165,.025],[.165,.07],[.1,.085],[-.15,.085],[-.165,.07]],.16);c.placa(v,[[-.1,.085],[-.065,.145],[.035,.145],[.09,.085]],.142)
  c.placa(vidro(0x9fd8f0,1),[[-.085,.09],[-.058,.135],[-.018,.135],[-.018,.09]],.146);c.placa(vidro(0x9fd8f0,1),[[-.005,.09],[-.005,.135],[.03,.135],[.072,.09]],.146)
  for(const s of [-1,1]){c.caixa(brilho(0xfff2b0,1),.166,.06,s*.05,.008,.018,.03,.002);c.caixa(brilho(0xff3020,.8),-.166,.06,s*.05,.008,.018,.03,.002)}
  for(const x of [-.095,.095])for(const z of [-.08,.08]){cil(c,borracha,x,.036,z,.036,.028,'z',14);cil(c,cromo,x,.036,z*1.12,.017,.014,'z',10)}
  return tc=>{const q=(tc%6)/6;car.g.position.x=-.75+.95*q;car.g.scale.setScalar(Math.max(.001,Math.min(1,q*10,(1-q)*10)))}
}),

semaforo_por_dentro:porDentro('caixa:casca:CAIXA|poste:estrutura:POSTE|fios:miolo:FIOS|placa:miolo:CONTROLADOR|vermelho:miolo:LED VERMELHO|amarelo:miolo:LED AMARELO|verde:miolo:LED VERDE',(P,mov)=>{
  const O=P.poste.t,aco2=tinta(0x6b808a,.35,.5);cil(O,0x9a9a94,0,.015,0,.16,.03,'y',18);cil(O,aco2,0,.045,0,.09,.035);for(let i=0;i<4;i++)cil(O,cromo,cs(i*pi/2+pi/4)*.12,.04,sn(i*pi/2+pi/4)*.12,.012,.025,'y',6)
  O.em(0,.72,0,()=>casca(O,aco2,[[-.7,.052],[.7,.052]],.012,pi*.3,pi*1.7,{n:14}),0,pi/2,pi/2);cil(O,aco2,0,1.405,0,.066,.035);b(O,grafite,.0,.35,.052,.05,.16,.008)
  const C=P.caixa.t,preta=tinta(0x22292e,.5,.2),am=tinta(0xf2b21c,.4,.2)
  b(C,preta,0,1.42,-.14,.36,.9,.02);for(const s of [-1,1]){b(C,preta,s*.17,1.42,0,.02,.9,.3);b(C,am,s*.17,1.42,.152,.022,.9,.006,0)}for(const y of [1.42,2.3])b(C,preta,0,y,0,.36,.02,.3);b(C,am,0,2.32,0,.38,.015,.32)
  // Porta aberta para a esquerda, com as três lentes coloridas.
  C.em(-.18,0,.155,()=>{b(C,preta,-.18,1.42,0,.34,.9,.022,.008);for(const [y,c] of [[2.1,0xc62828],[1.85,0xd9a400],[1.6,0x1b9e5a]]){cil(C,grafite,-.18,y,.016,.112,.014,'z',20);cil(C,vidro(c,1),-.18,y,.022,.095,.014,'z',20);C.em(-.18,y,.012,()=>{for(let i=0;i<10;i++){const a0=-.15*pi+i*.13*pi,a1=a0+.13*pi,p=(a,z)=>[cs(a)*.118,sn(a)*.118-(z&&.012),z];quad(C,preta,p(a0,0),p(a1,0),p(a1,.11),p(a0,.11))}})}for(const y of [1.55,2.15])cil(C,cromo,0,y,0,.014,.09)},0,-1.2,0)
  const leds={}
  for(const [n,y,c,forte] of [['vermelho',2.1,0x5a1a1e,0xff1744],['amarelo',1.85,0x5c4a12,0xffc400],['verde',1.6,0x14503a,0x00e676]]){
    const t=P[n].t,pts=[[0,0],...Array.from({length:6},(_,i)=>[.036*cs(i*pi/3),.036*sn(i*pi/3)]),...Array.from({length:12},(_,i)=>[.07*cs(i*pi/6),.07*sn(i*pi/6)])]
    cil(t,0x37474f,0,y,.095,.105,.014,'z',22);t.em(0,y,.102,()=>t.anel(cromo,.096,.006,{n:22}),pi/2);for(const [x,dy] of pts)cil(t,c,x,y+dy,.108,.013,.012,'z',8)
    const on=mov(P[n]);for(const [x,dy] of pts)cil(on.t,brilho(forte,1.7),x,y+dy,.113,.015,.012,'z',8);leds[n]=on.g
  }
  const Q=P.placa.t;b(Q,0x2e7d32,0,1.47,-.11,.25,.28,.014);for(const [x,y,w,h] of [[-.055,1.63,.075,.075],[.055,1.56,.06,.04],[.06,1.66,.05,.05]]){Q.caixa(preto,x,y,-.096,w,h,.016,.003);for(let i=0;i<5;i++)for(const s of [-1,1])Q.caixa(cromo,x-w/2+.008+i*(w-.016)/4,y+s*(h/2+.006),-.1,.006,.012,.004,0)}
  for(let i=0;i<6;i++)cil(Q,i%2?0x1565c0:latao,-.09+i*.034,1.5,-.088,.01,.03,'z',8);for(let i=0;i<8;i++)Q.caixa(latao,-.09+i*.026,1.74,-.101,.014,.018,.006,.001)
  const led=mov(P.placa);cil(led.t,brilho(0x76ff03,1.6),-.08,1.55,-.095,.012,.012,'z',8)
  const F=P.fios.t;cano(F,0xd8332e,.011,[0,.04,0],[0,1.42,0],[0,1.5,-.09]);cano(F,0x1e66c9,.008,[.018,.04,.008],[.018,1.42,.008],[.05,1.5,-.095])
  for(const [y,c] of [[2.1,0xd8332e],[1.85,0xffb300],[1.6,0x2eae5a]])cano(F,c,.008,[.08,1.7,-.09],[.125,y,0],[.08,y,.09])
  return tc=>{const c=tc%10,vez=c<4.5?'verde':c<6?'amarelo':'vermelho';for(const n in leds)leds[n].visible=n===vez;led.g.visible=Math.floor(tc*2)%2===1}
}),

metro_por_dentro:porDentro('terra:casca:TERRA|rua:casca:RUA|tunel:estrutura:TÚNEL|trilhos:estrutura:TRILHOS|terceiro:miolo:TERCEIRO TRILHO|trem:miolo:TREM|plataforma:miolo:PLATAFORMA|escada:miolo:ESCADA ROLANTE',(P,mov)=>{
  const E=P.terra.t;for(const [y,h,c] of [[0,.45,0x6d4c3d],[.45,.45,0x8a6450],[.9,.4,0x9c7658]])b(E,c,0,y,-.585,2.4,h,.03)
  for(let i=0;i<70;i++)E.caixa(i%2?0x5a3f33:0xb08a68,-1.17+sorteio(i)*2.34,.68+sorteio(i,2)*.6,-.566,.025+sorteio(i,3)*.04,.02,.012,.006,0,0,sorteio(i,4)*3)
  for(const s of [-1,1])b(E,0x8a6450,s*1.175,.66,-.3,.05,.64,.54);b(E,0x6d4c3d,0,0,0,2.4,.035,1.2)
  const R=P.rua.t;b(R,0x455a64,0,1.3,-.35,2.4,.06,.5);b(R,0xbdbab2,-.8,1.3,.25,.8,.05,.7);for(let x=-1;x<1.1;x+=.4)b(R,0xf4d65a,x,1.358,-.35,.2,.006,.035,.001)
  for(const x of [-.95,-.4]){cil(R,grafite,x,1.55,.3,.012,.42);R.caixa(brilho(0xfff0c0,1),x+.04,1.76,.3,.09,.03,.05,.008)}
  b(R,0x1565c0,.33,1.36,.5,.14,.14,.02);R.em(0,0,.512,()=>R.placa(branco,[[.29,1.39],[.305,1.47],[.33,1.425],[.355,1.47],[.37,1.39],[.355,1.39],[.348,1.435],[.33,1.4],[.312,1.435],[.305,1.39]],.004))
  // Abóbada de concreto em anéis, só a metade de trás.
  const U=P.tunel.t;U.em(0,.1,0,()=>{for(let i=0;i<8;i++){const x=-1.2+i*.3;casca(U,i%2?0xb7c0c4:0xa6b0b5,[[x+.004,.56],[x+.296,.56]],.04,pi*.5,pi,{n:10})}})
  b(U,0x9a9c98,0,.035,-.2,2.4,.05,.74);for(let x=-1.05;x<1.2;x+=.42){U.caixa(grafite,x,.52,-.39,.08,.035,.05,.006);U.caixa(brilho(0xfff3cc,1.4),x,.5,-.37,.07,.015,.03,.003)}
  const T=P.trilhos.t;for(let x=-1.1;x<=1.11;x+=.11)b(T,0x6d4c41,x,.084,-.15,.05,.018,.36,.002);for(const z of [-.27,-.03]){b(T,tinta(0x6f7d85,.4,.6),0,.1,z,2.4,.008,.034,.001);b(T,0x54616a,0,.106,z,2.4,.016,.01,.001);b(T,cromo,0,.12,z,2.4,.012,.022,.003)}
  const K=P.terceiro.t;b(K,tinta(0xfdd835,.35,.4),0,.11,-.44,2.4,.03,.045);b(K,0xc9a200,0,.155,-.455,2.4,.012,.075);for(let x=-1.15;x<1.2;x+=.23){b(K,branco,x,.084,-.44,.035,.028,.035);b(K,grafite,x,.084,-.485,.016,.075,.012)}
  const tr=mov(P.trem,0,.13,-.15),t=tr.t,inox=tinta(0xe6ebee,.3,.45),jan=brilho(0x9fe0ff,.45)
  t.placa(inox,[[-.5,.065],[.5,.065],[.5,.25],[.455,.35],[.4,.37],[-.4,.37],[-.455,.35],[-.5,.25]],.42);b(t,0x8a969e,0,.368,0,.74,.022,.3,.008);b(t,0x1e88e5,0,.115,0,1.006,.04,.426)
  for(const x of [-.4,-.08,.08,.4])b(t,jan,x,.2,0,.1,.11,.428,.006)
  for(const s of [-1,1]){t.caixa(jan,s*.497,.24,0,.012,.11,.3,.004);for(const z of [-.13,.13])t.caixa(brilho(s>0?0xfff6c0:0xff4030,1.4),s*.503,.13,z,.008,.03,.05,.003)}
  for(const x of [-.32,.32]){b(t,grafite,x,.025,0,.26,.04,.3);for(const d of [-.075,.075])for(const z of [-.12,.12]){cil(t,0x2c3236,x+d,.04,z,.042,.022,'z',14);cil(t,cromo,x+d,.04,z,.016,.03,'z',8)}}
  b(t,grafite,0,.02,0,.2,.045,.32)
  const portas=[];for(const x of [-.24,.24]){t.caixa(0x25313a,x,.18,.212,.14,.26,.004,0);for(const s of [-1,1]){const q=mov(tr,x+s*.035,0,0);q.t.caixa(tinta(0x9fabb2,.3,.5),0,.18,.218,.068,.26,.008,.002);q.t.caixa(jan,0,.23,.223,.04,.1,.004,.002);portas.push([q.g,x+s*.035,s])}}
  const L=P.plataforma.t;b(L,0x9d9a94,.5,.035,.3,1.2,.19,.36);for(let i=0;i<12;i++)b(L,i%2?0xd4d1c9:0xbab7af,-.05+i*.1,.225,.3,.096,.015,.36,.002);b(L,0xfdd835,.5,.238,.14,1.2,.006,.035,.001)
  for(const x of [.05,.45]){b(L,0x2b6ca3,x,.25,.42,.2,.025,.07);b(L,0x2b6ca3,x,.29,.455,.2,.07,.015);for(const s of [-1,1])b(L,grafite,x+s*.08,.24,.42,.012,.02,.05,.001)}
  const A=new Vector3(.95,.24,.35),B=new Vector3(.55,1.3,.35),D=B.clone().sub(A),S=P.escada.t
  for(const s of [-1,1]){const z=.35+s*.125,o=[A.x,A.y,z],f=[B.x,B.y,z];cano(S,0x5d7480,.028,o,f);cano(S,borracha,.014,[o[0],o[1]+.13,z],[f[0],f[1]+.13,z]);for(let i=0;i<=5;i++){const x=A.x+D.x*i/5,y=A.y+D.y*i/5;cano(S,cromo,.007,[x,y,z],[x,y+.13,z])}}
  const deg=Array.from({length:12},()=>{const q=mov(P.escada);q.t.caixa(0xcfd8dc,0,0,0,.075,.022,.22,.003);q.t.caixa(0xfdd835,-.036,.012,0,.006,.004,.22,0);return q.g})
  return tc=>{const c=tc%10,x=c<3?-.65+.65*suave(c/3):c<6?0:.65*suave((c-6)/3);tr.g.position.x=x;tr.g.scale.setScalar(Math.max(.001,Math.min(1,(c+.01)*4,(10-c)*4)))
    const ab=suave((c-3.3)/.5)*(1-suave((c-5.3)/.5))*.06;for(const [g,x0,s] of portas)g.position.x=x0+s*ab
    deg.forEach((g,i)=>{g.position.copy(A).addScaledVector(D,(tc*.12+i/12)%1);g.position.x-=.02})}
}),

tratamento_agua:porDentro('paredes:casca:TANQUES|canos:estrutura:CANOS|captacao:miolo:CAPTAÇÃO|floculacao:miolo:FLOCULAÇÃO|decantacao:miolo:DECANTAÇÃO|filtro:miolo:FILTRO|cloro:miolo:CLORO|reservatorio:miolo:RESERVATÓRIO',(P,mov)=>{
  const X=[-.65,-.15,.35,.85],W=P.paredes.t;for(const x of X)tanque(W,x,.44,.6,.7);guarda(W,-.87,1.07,.614,-.34)
  const C=P.captacao.t,verde=tinta(0x3c9a46,.4,.3);b(C,0x9a9a94,-1,0,.2,.22,.03,.22);cil(C,verde,-1,.09,.2,.065,.1,'z',16);cil(C,verde,-1.02,.09,.08,.05,.13,'z',12);for(let i=0;i<6;i++)cil(C,tom(verde.color,.7),-1.02,.09,.035+i*.02,.058,.006,'z',12);cil(C,grafite,-1,.09,.26,.04,.03,'z',12)
  b(C,vidro(0x7a6a48,.8),-1.0,0,-.15,.22,.05,.4,0);for(let i=0;i<5;i++)C.caixa(0x8a8a84,-1.09+sorteio(i)*.16,.04,-.33+sorteio(i,2)*.36,.05,.04,.045,.014,0,sorteio(i,3)*3)
  cano(C,0x78909c,.028,[-1,.14,.2],[-.95,.66,.2],[-.72,.66,.2],[-.72,.5,.2]);for(const y of [.2,.45])cil(C,0x546e7a,-1+(y-.14)*.096,y,.2,.042,.022)
  const F=P.floculacao.t;b(F,vidro(0xa1887f,.4),X[0],.025,-.005,.39,.475,.65,0)
  b(F,0x78909c,X[0],.6,-.28,.1,.07,.12,.012);cil(F,cromo,X[0],.64,-.1,.012,.26,'z',8);cil(F,cromo,X[0],.3,0,.018,.56,'z',10);cano(F,cromo,.012,[X[0],.64,.02],[X[0],.3,.02])
  const pas=mov(P.floculacao,X[0],.3,0),q=pas.t;for(let k=0;k<4;k++){const a=k*pi/2;for(const z of [-.2,.2])cano(q,0xd99a00,.008,[0,0,z],[cs(a)*.15,sn(a)*.15,z]);q.caixa(tinta(0xffb300,.4,.2),cs(a)*.15,sn(a)*.15,0,.045,.012,.48,.003,0,0,a+pi/2)}
  for(let i=0;i<22;i++)q.caixa(0x6d4c41,(sorteio(i)-.5)*.26,(sorteio(i,2)-.5)*.26,(sorteio(i,3)-.5)*.56,.024+sorteio(i,4)*.022,.022,.024,.008,i,i*2)
  const D=P.decantacao.t;b(D,vidro(0xbcaaa4,.3),X[1],.025,-.005,.39,.475,.65,0);b(D,0x5d4037,X[1],.022,0,.39,.035,.65);for(let i=0;i<30;i++)D.caixa(0x6d4c41,X[1]+(sorteio(i,5)-.5)*.34,.06+sorteio(i,6)*.02,(sorteio(i,7)-.5)*.6,.035,.022,.035,.01,0,i)
  for(let i=0;i<5;i++)D.caixa(0xcfd8dc,X[1]-.14+i*.07,.3,-.02,.008,.14,.6,.002,0,0,.5)
  const flocos=Array.from({length:12},(_,i)=>{const g=mov(P.decantacao,X[1]+(sorteio(i,8)-.5)*.3,.4,.24+(sorteio(i,9)-.5)*.14);g.t.caixa(0x6d4c41,0,0,0,.035,.03,.033,.012,i,i);return g.g})
  const L=P.filtro.t,x=X[2];b(L,0x8f8f8c,x,.022,0,.39,.1,.65);for(let i=0;i<36;i++)L.caixa([0x6a6a68,0xc4c2bc,0x85827c][i%3],x-.175+(i%12)*.032,.042+(i/12|0)*.03,.328,.028,.024,.014,.008,0,0,i)
  b(L,0xe8c98e,x,.122,0,.39,.14,.65);for(let i=0;i<40;i++)L.caixa(i%2?0xc9a666:0xf7e2b4,x-.18+sorteio(i)*.36,.135+sorteio(i,2)*.115,.326,.012,.01,.006,.002)
  b(L,0x2f2f30,x,.262,0,.39,.08,.65);for(let i=0;i<16;i++)L.caixa(0x555558,x-.17+i*.022,.285+(i%3)*.018,.328,.018,.016,.01,.005,0,0,i);b(L,vidro(0x80deea,.4),x,.343,-.005,.39,.2,.64,0)
  const K=P.cloro.t;b(K,0x90a4ae,X[3],.6,-.28,.2,.02,.14);K.torno(tinta(0xc0ca33,.45),[[0,.62],[.07,.62],[.075,.64],[.075,.76],[.04,.79],[0,.79]],{n:16,x:X[3],z:-.28});cil(K,grafite,X[3],.8,-.28,.02,.025);for(const y of [.66,.74])cil(K,0x7d8a20,X[3],y,-.28,.079,.01);cano(K,0x9e9d24,.01,[X[3]+.07,.68,-.28],[X[3]+.12,.68,-.2],[X[3]+.12,.52,-.15])
  const nivel=mov(P.reservatorio,X[3],.025,0);b(nivel.t,vidro(0x29b6f6,.5),0,0,-.005,.39,.46,.64,0);b(nivel.t,vidro(0xbfeaff,.8),0,.458,-.005,.39,.006,.64,0)
  const N=P.canos.t,c=0x78909c;for(let i=1;i<3;i++)cano(N,c,.022,[X[i]+.15,.5,.25],[X[i]+.15,.66,.25],[X[i+1]-.15,.66,.25],[X[i+1]-.15,.5,.25]);cano(N,c,.022,[X[0]+.15,.45,.25],[X[1]-.15,.45,.25]);cano(N,0x1976d2,.028,[X[3],.06,.25],[1.2,.06,.25]);cil(N,0x14558f,1.14,.06,.25,.042,.03,'x');N.em(1.11,.11,.25,()=>N.anel(0xd8382e,.035,.007));cil(N,cromo,1.11,.085,.25,.007,.06)
  return tc=>{pas.g.rotation.z=tc*1.2;flocos.forEach((g,i)=>{g.position.y=.48-((tc*.12+i/12)%1)*.4});nivel.g.scale.y=.92+.08*sn(tc*.8)}
}),

tratamento_esgoto:porDentro('paredes:casca:TANQUES|grade:miolo:GRADE|areia:miolo:CAIXA DE AREIA|reator:miolo:REATOR|bacterias:miolo:BACTÉRIAS|ar:miolo:SOPRADOR DE AR|decantador:miolo:DECANTADOR|rio:miolo:RIO',(P,mov)=>{
  const W=P.paredes.t;tanque(W,-.85,.3,.5,.5);tanque(W,-.5,.34,.5,.6);tanque(W,0,.56,.6,.7);guarda(W,-.28,.28,.614,-.34)
  W.em(.6,.25,0,()=>casca(W,0xb9c2c6,[[-.25,.272],[.25,.272]],.022,pi*.38,pi*1.62,{n:22}),0,0,pi/2)
  const G=P.grade.t,x=-.85;for(let i=0;i<8;i++)cano(G,tinta(0x4a5a63,.35,.6),.007,[x-.04,.02,-.2+i*.057],[x+.05,.48,-.2+i*.057]);for(const [dx,y] of [[-.025,.1],[.04,.44]])cano(G,grafite,.012,[x+dx,y,-.22],[x+dx,y,.22])
  for(let i=0;i<9;i++)G.caixa([0xe91e63,0xffeb3b,0x8bc34a,0x03a9f4,0xff5722][i%5],x-.075+sorteio(i)*.04,.08+sorteio(i,2)*.3,-.18+sorteio(i,3)*.36,.045,.03,.05,.01,i,i*2,i)
  cil(G,0x2e9e62,x-.09,.3,.18,.02,.09);cil(G,branco,x-.09,.352,.18,.009,.016,'y',8)
  const A=P.areia.t;b(A,vidro(0x8d6e63,.4),-.5,.025,-.005,.29,.37,.55,0);A.em(-.5,0,0,()=>A.placa(0xe0c08a,[[-.145,.022],[.145,.022],[.145,.07],[.06,.11],[-.03,.085],[-.145,.1]],.55));for(let i=0;i<40;i++)A.caixa(i%2?0xb89460:0xf4dcae,-.63+sorteio(i,4)*.26,.035+sorteio(i,5)*.05,.278,.013,.01,.006,.002)
  const R=P.reator.t;b(R,vidro(0x8d6e63,.38),0,.025,-.005,.51,.49,.65,0);b(R,vidro(0xc8b8a0,.7),0,.515,-.005,.51,.006,.65,0)
  const bs=Array.from({length:14},(_,i)=>{const q=mov(P.bacterias,(sorteio(i)-.5)*.42,.1,.1+sorteio(i,2)*.2),t=q.t,c=i%3?0x7cb342:0xaed581
    t.torno(c,[[0,-.038],[.014,-.033],[.018,-.02],[.018,.02],[.014,.033],[0,.038]],{n:8});cano(t,c,.003,[0,-.036,0],[.012,-.055,0],[-.006,-.072,0]);for(const s of [-1,1])t.caixa(preto,s*.007,.014,.018,.006,.008,.003,.001);return q.g})
  const S=P.ar.t,az=tinta(0x1565c0,.4,.3);b(S,0x78909c,0,.6,-.42,.24,.02,.18);for(const s of [-1,1])cano(S,0x78909c,.01,[s*.09,.6,-.45],[s*.09,.45,-.36]);cil(S,az,-.03,.69,-.42,.065,.11,'x',16);for(let i=0;i<6;i++)cil(S,tom(az.color,.7),-.08+i*.02,.69,-.42,.072,.006,'x',16);cil(S,grafite,.07,.69,-.42,.045,.07,'x',12)
  cano(S,0x90a4ae,.017,[0,.7,-.35],[0,.7,-.25],[0,.04,-.25],[0,.04,.25]);for(const z of [-.15,.05,.22]){cano(S,0x90a4ae,.01,[-.19,.04,z],[.19,.04,z]);for(let i=-2;i<=2;i++){cil(S,grafite,i*.085,.052,z,.028,.014);cil(S,0xcfd8dc,i*.085,.062,z,.022,.008)}}
  const D=P.decantador.t;D.torno(vidro(0x81d4fa,.35),[[0,.11],[.245,.11],[.245,.43],[0,.43]],{n:22,x:.6});D.torno(0x5d4037,[[0,.005],[.05,.005],[.248,.11],[0,.11]],{n:22,x:.6})
  b(D,0xf2b21c,.6,.52,0,.6,.022,.08);guarda(D,.33,.87,.54,-.035);b(D,0x546e7a,.6,.54,0,.09,.07,.08,.012);cil(D,0xcfd8dc,.6,.4,0,.06,.16)
  const rasp=mov(P.decantador,.6,.1,0),q=rasp.t;cil(q,cromo,0,.21,0,.012,.44,'y',8);for(const s of [-1,1]){cano(q,0xffb300,.011,[0,.04,0],[s*.23,.03,0]);for(let i=1;i<5;i++)q.caixa(0xffb300,s*i*.048,.022,0,.045,.028,.008,.002,0,.6)}
  const V=P.rio.t;for(const s of [-1,1])b(V,0x6f9e3c,1+s*.15,0,0,.04,.07,.8,.014);b(V,0xb89460,1,0,0,.26,.012,.8);b(V,vidro(0x29b6f6,.75),1,.012,0,.26,.03,.8,0)
  for(let i=0;i<9;i++)V.caixa(0x9a9a94,.9+sorteio(i)*.2,.035,-.38+i*.095,.035,.03,.035,.01,0,i);for(let i=0;i<14;i++)cano(V,0x4f8a2e,.004,[1.14+sorteio(i,3)*.03,.06,-.36+i*.055],[1.13+sorteio(i,4)*.05,.13+sorteio(i,5)*.05,-.36+i*.055])
  const peixe=mov(P.rio,1,.05,-.1),f=peixe.t;f.em(0,0,0,()=>f.placa(0xff8a3d,[[0,.07],[.025,.02],[.02,-.03],[0,-.05],[.03,-.085],[-.03,-.085],[0,-.05],[-.02,-.03],[-.025,.02]],.008),pi/2)
  cano(V,0x78909c,.024,[.82,.4,.1],[.95,.4,.1],[.98,.1,.1])
  return tc=>{rasp.g.rotation.y=tc*.6;peixe.g.position.z=-.1+.22*sn(tc*TAU/6);peixe.g.rotation.y=cs(tc*TAU/6)>0?0:pi;bs.forEach((g,i)=>{g.position.y=.12+((i*.031+.02*sn(tc*2+i*1.7))%.36);g.rotation.z=tc+i})}
}),

// Poço de prédio com pisos de 3 m, casa de máquinas, contrapeso e cabine aberta na frente. progress 0..1.
elevador(m,p){
  const t=m.t,A=3,H=p.andares*A,reboco=0xd5d0c4,conc=0x9aa0a2,inox=tinta(0xc6cdd1,.3,.5),am=tinta(0xf2b21c,.42,.15),cabo=tinta(0x4a5258,.35,.6),polia=tinta(0x45525a,.4,.5)
  t.caixa(reboco,0,(H+1)/2,-1.3,3,H+1,.2,.01);for(const s of [-1,1]){t.caixa(reboco,s*1.5,(H+1)/2,0,.2,H+1,2.6,.01);t.caixa(CORTE,s*1.5,(H+1)/2,1.303,.2,H+1,.006,0)}
  for(let i=0;i<=p.andares;i++){t.caixa(conc,0,i*A+.06,1.2,3,.12,.3,.01);t.caixa(cromo,0,i*A+.125,1.19,2.2,.012,.08,.002);t.caixa(conc,0,i*A+.06,-1.19,2.8,.12,.03,.004)
    if(i<p.andares){for(const s of [-1,1]){t.caixa(inox,s*1.29,i*A+1.32,1.25,.16,2.4,.06,.01);t.caixa(grafite,s*1.385,i*A+1.3,1.32,.07,.2,.02,.006);t.caixa(brilho(0xffc93a,1.5),s*1.385,i*A+1.33,1.333,.03,.03,.008,.002)}t.caixa(brilho(0xff5a3a,1.4),-1.29,i*A+2.35,1.284,.1,.1,.008,.002)}}
  for(const x of [-1.25,1.25]){t.caixa(0x6f7d85,x,H/2+.5,-.2,.07,H+1,.03,.004);t.caixa(cromo,x,H/2+.5,-.16,.022,H+1,.09,.002);for(let y=.6;y<H+.8;y+=1.5)t.caixa(grafite,x*1.09,y,-.2,.14,.08,.1,.01)}
  for(const x of [-.45,.45]){t.torno(am,[[0,0],[.16,0],[.16,.04],[.08,.06],[.08,.1],[0,.1]],{n:14,x});for(let i=0;i<3;i++)t.em(x,.05+i*.022,.0,()=>t.anel(0xd8322a,.1,.014,{n:14}))}
  // Casa de máquinas: laje, motor, redutor, freio e quadro de comando.
  t.caixa(0x607d8b,0,H+.9,-.95,3.2,.6,.9,.02);for(const z of [-.55,.45])t.caixa(grafite,0,H+.85,z,3,.14,.12,.012)
  t.caixa(0x2f7d4f,.75,H+1.4,-.1,.7,.5,.5,.1);for(let i=0;i<7;i++)t.caixa(0x25643f,.52+i*.08,H+1.4,-.1,.025,.56,.54,.008);cil(t,grafite,1.17,H+1.4,-.1,.2,.14,'x');cil(t,cromo,.3,H+1.4,-.1,.07,.5,'x')
  t.caixa(0xe0e3e4,-1.0,H+1.5,-.7,.6,.9,.22,.02);for(let i=0;i<6;i++)t.caixa(brilho([0x4dff6a,0xffc93a,0xff4a3a][i%3],1.3),-1.18+(i%3)*.18,H+1.7-(i/3|0)*.16,-.585,.06,.06,.01,.004)
  const roda=m.parte(0,H+1.4,0),r=roda.t,perf=[[.09,-.1],[.5,-.1],[.5,-.065],[.44,-.04],[.5,-.015],[.5,.015],[.44,.04],[.5,.065],[.5,.1],[.09,.1]]
  r.em(0,0,0,()=>{r.torno(polia,[[.4,-.09],[.5,-.09],[.5,-.05],[.45,-.025],[.5,0],[.45,.025],[.5,.05],[.5,.09],[.4,.09],[.4,-.09]],{n:28});cil(r,cromo,0,0,0,.09,.24);for(let i=0;i<6;i++)r.em(0,0,0,()=>r.caixa(am,.24,0,0,.34,.09,.09,.02),0,i*pi/3)},0,0,pi/2)
  for(const s of [-1,1])t.caixa(grafite,s*.18,H+1.12,0,.08,.48,.22,.014)
  // Cabine: piso, paredes de inox, espelho, corrimão, botoeira, luz e as portas recolhidas.
  const cab=m.parte(0,0,0),c=cab.t
  c.caixa(grafite,0,.06,0,2.2,.12,2.2,.012);for(let i=0;i<6;i++)for(let j=0;j<6;j++)c.caixa((i+j)%2?0x6b5a4a:0x8a7560,-.875+i*.35,.124,-.875+j*.35,.34,.012,.34,.002)
  c.caixa(am,0,2.34,0,2.2,.12,2.2,.012);c.caixa(brilho(0xfff4d6,1.5),0,2.276,0,1.3,.012,1.1,.004);c.caixa(0xfff1d6,0,1.2,-1.07,2.14,2.2,.05,.006);c.caixa(tinta(0xa8c6d2,.05,.55),0,1.5,-1.04,1.7,1.0,.012,.003)
  for(const s of [-1,1]){c.caixa(inox,s*1.075,1.2,0,.05,2.2,2.14,.006);for(let i=1;i<5;i++)c.caixa(0x8f999e,s*1.048,1.2,-1.07+i*.43,.008,2.18,.014,0);c.caixa(am,s*1.075,1.2,1.08,.08,2.3,.05,.008);c.caixa(tinta(0xb3bcc2,.3,.55),s*.9,1.18,1.06,.3,2.14,.03,.004);c.caixa(vidro(0x9fd8f0,1),s*.9,1.45,1.078,.08,.9,.006,.002)}
  cano(c,cromo,.035,[-.98,.95,-.94],[.98,.95,-.94]);c.caixa(0x2a3137,1.035,1.25,.35,.03,.8,.3,.008);for(let i=0;i<8;i++)cil(c,brilho(i===5?0xffc93a:0xf6f1e2,i===5?1.6:.6),1.015,1.52-(i>>1)*.14,.29+(i%2)*.12,.038,.012,'x',10)
  c.caixa(grafite,0,2.44,0,.5,.08,.3,.012);for(const x of [-1.17,1.17])for(const y of [.2,2.3])c.caixa(borracha,x,y,-.18,.09,.18,.18,.02)
  // Contrapeso: quadro com blocos de ferro empilhados.
  const cont=m.parte(0,0,-1),k=cont.t;for(const s of [-1,1])k.caixa(am,s*.29,.6,0,.06,1.2,.14,.008);for(const y of [.03,1.17])k.caixa(am,0,y,0,.64,.07,.16,.01);for(let i=0;i<8;i++)k.caixa(i%2?0x4a555c:0x3a4248,0,.13+i*.125,0,.52,.112,.4,.012)
  const fios=(z,xs)=>{const q=m.parte(0,0,z);for(const x of xs)cano(q.t,cabo,.016,[x,0,0],[x,-1,0]);return q.g},fc=fios(0,[-.065,0,.065]),fp=fios(-.5,[-.065,0,.065])
  // Do topo da polia até o contrapeso, por cima.
  for(const x of [-.065,0,.065])cano(t,cabo,.016,[x,H+1.4,.0],[x,H+1.9,-.1],[x,H+1.93,-.5],[x,H+1.78,-.5])
  cil(t,polia,0,H+1.7,-.62,.16,.2,'x');for(const s of [-1,1])t.caixa(grafite,s*.14,H+1.5,-.72,.05,.5,.1,.01)
  const estica=(g,de,ate)=>{g.position.y=ate;g.scale.y=Math.max(.01,ate-de)}
  const set=q=>{const y=lim(q)*(H-A)+.12,yc=Math.max(.1,H-y-1.2);cab.g.position.y=y;cont.g.position.y=yc;estica(fc,y+2.48,H+1.4);estica(fp,yc+1.2,H+1.7);roda.g.rotation.x=lim(q)*8}
  set(p.progress)
  return {setProgress:set}
},
}

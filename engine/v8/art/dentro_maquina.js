import {Box3,Vector3} from 'three'
import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {aco,acoE,grafite,borracha,branco} from './objects.js'
import {sn,cs,preto,latao,cromo,cano,sorteio} from './cenario.js'
import {cobre,rubro,ambar,anil,helice} from './pecas.js'

// Máquinas em corte. Mesmas medidas, partes (etiquetas), ciclo e coordenadas dos fluxos dos modelos antigos.
const TAU=2*pi,CORTE=0xd8473a,lim=x=>Math.min(1,Math.max(0,x))
const vidro=(c,a)=>tinta(c,.12,0,a)
const EIXO={x:[0,0,-pi/2],y:[0,0,0],z:[pi/2,0,0]}
const cil=(t,c,x,y,z,r,h,e='y',n=16)=>{const k=Math.min(r,h)*.12;t.em(x,y,z,()=>t.torno(c,[[0,-h/2],[r-k,-h/2],[r,-h/2+k],[r,h/2-k],[r-k,h/2],[0,h/2]],{n}),...EIXO[e])}
const quad=(t,c,a,b,d,e)=>{t.tri(c,a,b,d,1);t.tri(c,a,d,e,1)}
// Casca em volta do eixo X, com parede e corte: perfil [x,raio]; ângulo 0 aponta para a frente (+Z), pi/2 para cima.
const casca=(t,c,perfil,e,a0=0,a1=TAU,{n=28,forro=c,corte=CORTE}={})=>{
  const P=(x,r,i)=>{const a=a0+(a1-a0)*i/n;return [x,r*sn(a),r*cs(a)]}
  for(let j=1;j<perfil.length;j++){const [x0,r0]=perfil[j-1],[x1,r1]=perfil[j]
    for(let i=0;i<n;i++){quad(t,c,P(x0,r0,i),P(x0,r0,i+1),P(x1,r1,i+1),P(x1,r1,i));quad(t,forro,P(x0,r0-e,i),P(x0,r0-e,i+1),P(x1,r1-e,i+1),P(x1,r1-e,i))}
    if(a1-a0<TAU-.01)for(const i of [0,n])quad(t,corte,P(x0,r0,i),P(x1,r1,i),P(x1,r1-e,i),P(x0,r0-e,i))}
  for(const [x,r] of [perfil[0],perfil.at(-1)])for(let i=0;i<n;i++)quad(t,forro,P(x,r,i),P(x,r,i+1),P(x,r-e,i+1),P(x,r-e,i))
}
const de_pe=(t,x,y,z,fn)=>t.em(x,y,z,fn,0,0,pi/2) // o eixo X da casca vira o eixo Y
// Pá torcida ao longo de +Y: corda no plano XZ, girando de a0 (raiz) a a1 (ponta).
const pa=(t,c,r0,r1,w0,w1,a0,a1,n=4)=>{const P=(i,s)=>{const u=i/n,w=(w0+(w1-w0)*u)/2*s,a=a0+(a1-a0)*u;return [w*cs(a),r0+(r1-r0)*u,w*sn(a)]};for(let i=0;i<n;i++)quad(t,c,P(i,-1),P(i,1),P(i+1,1),P(i+1,-1))}
const volta=(t,n,fn,f=0)=>{for(let i=0;i<n;i++)t.em(0,0,0,()=>fn(i),f+i*TAU/n)} // repete em volta do eixo X
// Parede serrada: segue o contorno no plano XY, de z0 a z1, com a face do corte pintada.
const parede=(t,c,P,e,z0,z1,corte=CORTE)=>{for(let i=1;i<P.length;i++){const [a,b]=[P[i-1],P[i]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)+e*.6,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=Math.atan2(dy,dx);t.caixa(c,x,y,(z0+z1)/2,l,e,z1-z0,.002,0,0,r);if(corte!==null)t.caixa(corte,x,y,z1+.002,l,e*.9,.004,0,0,0,r)}}
const estrela=(t,c,r,r2,n,e)=>t.placa(c,Array.from({length:n*2},(_,i)=>{const a=i*pi/n,q=i%2?r:r2;return [q*cs(a),q*sn(a)]}),e)

// Contrato "por dentro": cada parte é um grupo que o motor esmaece e afasta; o ciclo só mexe nos filhos.
const porDentro=(lista,construir)=>m=>{
  const P={},partes={}
  for(const s of lista.split('|')){const [nome,camada,rotulo]=s.split(':'),q=m.parte(0,0,0);q.g.name='parte:'+nome;P[nome]=q;partes[nome]={nome,camada,rotulo,obj:q.g,centro:new Vector3()}}
  const mov=(pai,x=0,y=0,z=0)=>m.parte(x,y,z,pai.g??pai),ciclo=construir(P,mov,m)
  return {partes,ciclo,inicio(){
    ciclo(0);const g=m.r.parent;g.updateMatrixWorld(true)
    const caixa=new Box3(),usados=[],perto=v=>usados.reduce((n,u)=>Math.min(n,u.distanceTo(v)),Infinity),tam=caixa.setFromObject(g).getSize(new Vector3()).length()
    for(const p of Object.values(partes)){ // âncora da etiqueta: centro da parte, longe das outras
      let c=caixa.setFromObject(p.obj).isEmpty()?new Vector3():caixa.getCenter(new Vector3()),d=perto(c)
      if(d<.12*tam)p.obj.traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})
      usados.push(c);p.centro.copy(c)}
  }}
}

export const DENTRO_MAQUINA={
// Ciclo de 4 s = 2 voltas do virabrequim: admissão, compressão, explosão e escape.
motor_4_tempos:porDentro('bloco:casca:BLOCO|cilindro:estrutura:CILINDRO|pistao:miolo:PISTÃO|biela:miolo:BIELA|virabrequim:miolo:VIRABREQUIM|admissao:miolo:VÁLVULA DE ADMISSÃO|escape:miolo:VÁLVULA DE ESCAPE|vela:miolo:VELA|explosao:miolo:CÂMARA',(P,mov,m)=>{
  const R=.12,L=.42,C=.35,cinza=tinta(0x5d7482,.45,.35),prata=tinta(0xc9d2d8,.3,.5),aluminio=tinta(0xe8ecee,.28,.45),escuro=tinta(0x3d474e,.4,.55)
  m.t.caixa(grafite,0,.02,0,.6,.04,.42,.008);for(const x of [-.25,.25])for(const z of [-.16,.16])cil(m.t,cromo,x,.047,z,.018,.014,'y',6)
  // Cárter e bloco serrados ao meio: fundo inteiro, paredes até a metade, corte vermelho.
  const fora=[[-.19,.64],[-.19,.56],[-.27,.43],[-.27,.22],[-.19,.08],[-.11,.055],[.11,.055],[.19,.08],[.27,.22],[.27,.43],[.19,.56],[.19,.64]]
  const b=P.bloco.t;b.placa(tom(cinza.color,.72),fora,.025);b.em(0,0,-.15,()=>b.placa(cinza.color,fora,.025));parede(b,cinza,fora,.03,-.16,.025)
  for(const s of [-1,1])b.caixa(cinza,s*.175,.62,-.06,.05,.05,.18,.006);for(const [x,y] of [[-.25,.24],[.25,.24],[-.25,.42],[.25,.42]])cil(b,cromo,x,y,.035,.012,.012,'z',6)
  b.caixa(tinta(0xd99a21,.2,0,.8),0,.09,-.04,.24,.045,.14,.012) // óleo no cárter
  // Camisa do cilindro pela metade, aletas de refrigeração e cabeçote.
  const c=P.cilindro.t;de_pe(c,0,0,0,()=>{casca(c,prata,[[.6,.142],[1.11,.142]],.022,pi/2+.0,pi*1.5,{forro:tom(prata.color,.85)});for(let y=.68;y<1.1;y+=.07)casca(c,escuro,[[y,.215],[y+.018,.215]],.07,pi*.62,pi*1.38)})
  for(const s of [-1,1]){c.caixa(cinza,s*.152,1.165,-.05,.1,.11,.14,.006);c.caixa(CORTE,s*.152,1.165,.023,.095,.105,.004,0)}c.caixa(cinza,0,1.165,-.1,.22,.11,.05,.006);c.caixa(escuro,0,1.225,-.11,.4,.014,.04,.003)
  const pis=mov(P.pistao,0,.89,0),p=pis.t;p.torno(aluminio,[[0,.11],[.118,.11],[.118,-.05],[.095,-.05],[.095,.03],[0,.03]].reverse(),{n:24})
  for(const [y,h] of [[.082,.008],[.062,.008],[.04,.012]])p.torno(escuro,[[.117,y],[.122,y],[.122,y+h],[.117,y+h]],{n:24});cil(p,cromo,0,0,0,.022,.246,'z',12)
  const bi=mov(P.biela),q=bi.t,aco2=tinta(0xe08a2e,.35,.5);q.caixa(aco2,0,0,0,.026,L-.08,.022,.005);for(const s of [-1,1])q.caixa(aco2,s*.019,0,0,.008,L-.09,.036,.002)
  for(const [y,r] of [[L/2,.034],[-L/2,.045]]){q.em(0,y,0,()=>q.torno(aco2,[[r*.62,-.022],[r,-.022],[r,.022],[r*.62,.022],[r*.62,-.022]],{n:18}),pi/2);cil(q,latao,0,y,0,r*.62,.03,'z',14)}for(const s of [-1,1])cil(q,cromo,s*.036,-L/2-.02,0,.008,.05,'y',6)
  const v=P.virabrequim.t,eix=tinta(0x97a4ad,.3,.7);for(const s of [-1,1])cil(v,eix,0,C,s*.125,.032,.13,'z',14);cil(v,cromo,0,C,-.19,.05,.012,'z',18)
  const vb=mov(P.virabrequim,0,C,0),w=vb.t;for(const z of [-.05,.05]){w.em(0,0,z,()=>w.placa(escuro,[[-.035,-.02],[.035,-.02],[.028,R+.025],[-.028,R+.025]],.022));w.em(0,0,z,()=>w.placa(tinta(ambar,.4,.3),Array.from({length:11},(_,i)=>{const a=pi+i*pi/10;return [.14*cs(a),.14*sn(a)*1.05]}),z<0?.04:.022))}
  cil(w,cromo,0,R,0,.028,.12,'z',14);cil(w,cromo,0,0,.0,.02,.075,'z',10)
  // Comando de válvulas: o ressalto gira à metade do virabrequim e empurra a válvula na hora certa.
  const valvula=(parte,s,cor,pts)=>{const t=parte.t,x=s*.055
    cano(t,vidro(cor,.42),.036,...pts);for(const k of [0,1]){const a=pts[k],z=pts[k+1];t.talo(tinta(tom(cor,.7),.4,.3),[a,a.map((u,i)=>u+(z[i]-u)*.12)],.046,.046,10)}
    cil(t,latao,x,1.115,0,.043,.008,'y',18);const v=mov(parte,x,1.12,0);v.t.torno(cromo,[[0,-.012],[.036,-.012],[.036,-.004],[.011,.008],[.008,.02],[.008,.15],[0,.15]],{n:14});cil(v.t,tinta(cor,.35,.4),0,.156,0,.028,.016,'y',14)
    const mola=mov(parte,x,1.19,0);mola.t.talo(tinta(0x3b454c,.35,.6),helice(.019,.072,4,{n:8}),.0042,.0042,4)
    const came=mov(parte,x,1.314,0);came.t.placa(tinta(cor,.3,.55),Array.from({length:36},(_,i)=>{const a=i*TAU/36,d=Math.atan2(sn(a),cs(a)),r=.03+(Math.abs(d)<pi/4?.04*cs(d*2)**2:0);return [r*sn(a),-r*cs(a)]}),.03);cil(came.t,cromo,0,0,0,.012,.06,'z',10);cil(came.t,branco,0,.017,.017,.005,.004,'z',8)
    return (tc,c4)=>{const a=((c4-(s<0?.5:3.5))*pi/2+pi*5)%TAU-pi,sobe=Math.abs(a)<pi/4?.04*cs(a*2)**2:0;v.g.position.y=1.12-sobe;mola.g.scale.y=(.072-sobe)/.072;came.g.rotation.z=-a}}
  const va=valvula(P.admissao,-1,0x3f8fd8,[[-.45,1.32,0],[-.2,1.3,0],[-.066,1.16,0]]),ve=valvula(P.escape,1,0xc4603a,[[.066,1.16,0],[.2,1.3,0],[.45,1.32,0]])
  const ve_=P.vela.t;cil(ve_,branco,0,1.235,.07,.02,.09,'y',12);for(let i=0;i<3;i++)cil(ve_,branco,0,1.215+i*.022,.07,.025,.008,'y',12);cil(ve_,cromo,0,1.175,.07,.032,.03,'y',6);cil(ve_,acoE,0,1.135,.07,.022,.055,'y',12);cil(ve_,latao,0,1.29,.07,.009,.022,'y',8);cano(ve_,cromo,.004,[.018,1.11,.07],[.018,1.094,.07],[0,1.092,.07]);cano(ve_,preto,.009,[0,1.3,.07],[0,1.37,.07],[.09,1.4,.02],[.2,1.39,-.1])
  const fa=mov(P.vela,0,1.09,.07);for(let i=0;i<7;i++)fa.t.talo(brilho(i%2?0xfff59d:0xbfe4ff,3),[[0,0,0],[sn(i*.9)*.025,-.012+.01*(i%3),cs(i*.9)*.025],[sn(i*.9+.3)*.055,-.03+.015*(i%2),cs(i*.9+.3)*.055]],.005,.001,4)
  const gas=cor=>{const g=mov(P.explosao);g.t.torno(cor,[[0,0],[.116,0],[.116,1],[0,1]],{n:20});return g.g}
  const mistura=gas(vidro(0x6fc7f0,.3)),apertada=gas(vidro(0x58d68a,.5)),fogo=gas(brilho(0xff7b30,1.5,.72)),fumaca=gas(vidro(0x8a8a8a,.55))
  return tc=>{const th=tc*pi,c4=((tc%4)+4)%4,px=R*sn(th),py=C+R*cs(th),yp=py+Math.sqrt(L*L-px*px)
    pis.g.position.y=yp;vb.g.rotation.z=-th;bi.g.position.set(px/2,(py+yp)/2,0);bi.g.rotation.z=Math.atan2(px,yp-py);va(tc,c4);ve(tc,c4)
    fa.g.visible=c4>1.92&&c4<2.15
    const topo=yp+.11,h=Math.max(.01,1.11-topo);for(const g of [mistura,apertada,fogo,fumaca]){g.position.y=topo;g.scale.y=h}
    mistura.visible=c4<1;apertada.visible=c4>=1&&c4<2;fogo.visible=c4>=2&&c4<2.7;fumaca.visible=c4>=2.7}
}),

// Turbofan: o ar entra por -X. Eixo de fora (rápido) liga compressor e 1ª turbina; o de dentro, ventilador e turbina traseira.
turbina_aviao:porDentro('carenagem:casca:CARENAGEM|nucleo:estrutura:NÚCLEO|fan:miolo:VENTILADOR|compressor:miolo:COMPRESSOR|combustao:miolo:CÂMARA DE COMBUSTÃO|turbina:miolo:TURBINA|eixo:miolo:EIXO|bocal:estrutura:BOCAL',(P,mov,m)=>{
  const Y=.62,casco=tinta(0xeef1f3,.28,.2),titanio=tinta(0xaeb9c2,.3,.6),frio=tinta(0x5f95c4,.32,.55),quente=tinta(0xd6a23c,.3,.65),eix=tinta(0x56636d,.35,.6)
  m.t.caixa(grafite,0,.02,0,.34,.04,.42,.008);for(const x of [-.55,.02]){m.t.caixa(aco,x,.14,-.06,.07,.23,.07,.008);m.t.caixa(grafite,x,.02,0,.16,.04,.36,.006)}m.t.caixa(grafite,-.27,.03,-.06,.56,.025,.06,.004)
  const em=(t,fn)=>t.em(0,Y,0,fn),parado=(t,x,r0,r1,n,cor)=>volta(t,n,()=>pa(t,cor,r0,r1,.04,.045,-.5,-.6,2),x)
  const c=P.carenagem.t;em(c,()=>{casca(c,casco,[[-.86,.405],[-.8,.425],[-.55,.43],[-.2,.41],[.16,.365]],.04,1.25,TAU-.45,{forro:titanio,n:36});casca(c,cromo,[[-.9,.39],[-.875,.425],[-.845,.42]],.035,1.25,TAU-.45,{n:36});casca(c,tinta(anil,.35),[[-.62,.433],[-.5,.431]],.006,1.25,TAU-.45,{n:36})
    c.em(-.69,0,0,()=>volta(c,9,()=>parado(c,0,0,0,0,titanio)));for(let i=0;i<9;i++){const a=1.35+i*.52;cil(c,cromo,-.79,.428*sn(a),.428*cs(a),.008,.006,'z',6)}
    c.em(-.54,0,0,()=>volta(c,11,()=>pa(c,acoE,.24,.385,.07,.07,-.45,-.75,3)))})
  const n=P.nucleo.t;em(n,()=>{casca(n,titanio,[[-.5,.235],[-.32,.215],[0,.205],[.1,.235],[.3,.225],[.62,.24]],.016,1.75,TAU-1.05,{forro:tom(titanio.color,.8)});for(const x of [-.47,-.05,.3,.6])casca(n,eix,[[x,.25],[x+.02,.25]],.02,1.75,TAU-1.05)})
  const gira=(parte,x)=>mov(parte,x,Y,0),rot=[]
  const f=gira(P.fan,-.72);volta(f.t,18,i=>pa(f.t,i?titanio:tinta(0xd9dee2,.3,.4),.09,.375,.085,.12,.35,1.05,6));cil(f.t,eix,0,0,0,.1,.09,'x',24);f.t.em(-.045,0,0,()=>{f.t.torno(tinta(0xf4f6f8,.3,.2),[[.1,0],[.085,.05],[.052,.1],[0,.14]],{n:24});f.t.talo(preto,Array.from({length:25},(_,i)=>{const a=i*.3,u=i/24,r=.1*(1-u*.85);return [r*cs(a),.14*u,r*sn(a)]}),.006,.003,4)},0,0,pi/2)
  volta(f.t,18,i=>f.t.em(.0,.372,0,()=>f.t.caixa(cromo,0,0,0,.02,.008,.02,.002)));rot.push([f.g,5])
  const cp=gira(P.compressor,0),k=cp.t
  for(let i=0;i<5;i++){const x=-.46+i*.085,r=.19-i*.013;cil(k,frio,x,0,0,.07+i*.006,.05,'x',20);k.em(x,0,0,()=>volta(k,18,()=>pa(k,frio,.07+i*.006,r,.032,.028,.55,.85,2)))}rot.push([cp.g,9])
  P.compressor.t.em(0,Y,0,()=>{for(let i=0;i<4;i++)P.compressor.t.em(-.417+i*.085,0,0,()=>volta(P.compressor.t,13,()=>pa(P.compressor.t,aco,.12,.188-i*.012,.022,.022,-.5,-.7,2)))})
  const q=P.combustao.t;em(q,()=>{casca(q,tinta(0xc97b4a,.4,.55),[[.0,.115],[.03,.175],[.2,.185],[.25,.15]],.012,1.85,TAU-1.2);casca(q,tinta(0x8d5434,.4,.5),[[.0,.08],[.25,.085]],.012,1.85,TAU-1.2);for(let i=0;i<7;i++){const a=1.95+i*.53;cano(q,latao,.008,[-.03,.2*sn(a),.2*cs(a)],[.02,.14*sn(a),.14*cs(a)],[.04,.125*sn(a),.125*cs(a)])}
    for(const x of [.07,.13,.19])for(let i=0;i<9;i++){const a=1.95+i*.4;cil(q,preto,x,.183*sn(a),.183*cs(a),.006,.01,'z',6)}})
  const chamas=[0,1,2,3,4,5].map(i=>{const a=1.2+i*.78,g=mov(P.combustao,.04,Y+.128*sn(a),.128*cs(a));g.t.em(0,0,0,()=>g.t.torno(brilho(0xff6a21,1.7,.85),[[0,0],[.035,.05],[.022,.12],[0,.2]],{n:8}),0,0,-pi/2);g.t.em(0,0,0,()=>g.t.torno(brilho(0xffd75a,2.2),[[0,.005],[.018,.04],[0,.1]],{n:8}),0,0,-pi/2);return g.g})
  const alta=gira(P.turbina,0),baixa=gira(P.turbina,0),estagio=(g,x,r,cor)=>{cil(g.t,cor,x,0,0,.09,.035,'x',20);g.t.em(x,0,0,()=>volta(g.t,24,()=>pa(g.t,cor,.085,r,.04,.035,-.7,-.9,2)));g.t.em(x,0,0,()=>casca(g.t,tom(cor.color,.75),[[-.012,r+.007],[.012,r+.007]],.007))}
  estagio(alta,.31,.18,quente);estagio(baixa,.42,.195,tinta(0xb8782f,.3,.65));estagio(baixa,.52,.21,tinta(0xb8782f,.3,.65));rot.push([alta.g,9],[baixa.g,5])
  const ef=gira(P.eixo,0),ed=gira(P.eixo,0);casca(ef.t,quente,[[-.46,.052],[.31,.052]],.012);for(const x of [-.3,0,.2]){cil(ef.t,eix,x,0,0,.062,.02,'x',16)}volta(ef.t,3,()=>ef.t.caixa(preto,.12,.053,0,.14,.006,.012,.001))
  cil(ed.t,eix,-.1,0,0,.032,1.3,'x',12);for(const x of [-.6,.62])volta(ed.t,4,()=>ed.t.caixa(branco,x,.034,0,.09,.008,.012,.001));rot.push([ef.g,9],[ed.g,5])
  const o=P.bocal.t;em(o,()=>{casca(o,tinta(0x8f979d,.35,.7),[[.6,.245],[.74,.215],[.95,.17]],.016,1.75,TAU-1.05,{forro:tinta(0x5b5f63,.5,.5)});o.em(.6,0,0,()=>o.torno(tinta(0x77706a,.4,.65),[[.095,0],[.1,.08],[.06,.26],[.0,.45]],{n:24}),0,0,-pi/2);o.em(.6,0,0,()=>volta(o,5,()=>o.caixa(acoE,0,.16,0,.03,.13,.014,.002)))})
  return tc=>{for(const [g,w] of rot)g.rotation.x=tc*w;chamas.forEach((g,i)=>g.scale.set(1+.22*sn(tc*31+i*2),1+.15*sn(tc*23+i),1+.15*sn(tc*23+i)))}
}),

// Vento gira as pás; o eixo lento entra na caixa, a engrenagem grande move a pequena 5x mais rápido e o gerador faz a energia.
eolica_por_dentro:porDentro('nacele:casca:NACELE|torre:estrutura:TORRE|pas:miolo:PÁS|eixo:miolo:EIXO|caixa:miolo:CAIXA DE ENGRENAGENS|gerador:miolo:GERADOR|cabos:miolo:CABOS',(P,mov,m)=>{
  const Y=1.99,H=Y+.102,branca=tinta(0xf3f5f6,.3,.1),eix=tinta(0x8a98a2,.3,.75),verde=0x3f9a54
  const b=m.t;b.caixa(0x7ca84e,0,.02,0,1.5,.04,.8,.012);cil(b,0xa9a69e,0,.055,0,.22,.05,'y',32);for(let i=0;i<14;i++){const a=i*TAU/14;cil(b,cromo,.16*cs(a),.087,.16*sn(a),.011,.02,'y',6)}
  for(let i=0;i<60;i++){const x=(sorteio(i,1)-.5)*1.42,z=(sorteio(i,2)-.5)*.74;if(Math.hypot(x,z)>.25)b.talo(i%2?0x5f9140:0x8fba58,[[x,.04,z],[x+.008,.065+.02*sorteio(i,3),z]],.006,.001,3)}
  const to=P.torre.t;de_pe(to,0,0,0,()=>casca(to,branca,[[.08,.105],[.7,.09],[1.3,.076],[1.84,.062]],.012,pi/2+.75-pi/2,TAU-.75,{forro:tom(branca.color,.82)}))
  for(const [y,r] of [[.09,.112],[.7,.095],[1.3,.081],[1.84,.072]])de_pe(to,0,y,0,()=>casca(to,aco,[[0,r],[.022,r]],.02,.75,TAU-.75))
  for(const x of [-.028,.028])cano(to,acoE,.004,[x,.1,-.05],[x*.8,1.82,-.03]);for(let y=.15;y<1.82;y+=.07)cano(to,acoE,.003,[-.028,y,-.05+y*.011],[.028,y,-.05+y*.011]);cil(to,grafite,0,1.855,0,.1,.03,'y',28)
  const na=P.nacele.t;na.em(0,Y,0,()=>casca(na,branca,[[-.34,.105],[-.29,.168],[.2,.172],[.34,.13],[.38,.08]],.014,1.85,TAU-1.0,{forro:tom(branca.color,.8),n:30}));na.caixa(grafite,.02,Y-.13,-.02,.6,.02,.18,.004);na.em(0,Y,0,()=>casca(na,rubro,[[.12,.175],[.17,.174]],.004,1.85,TAU-1.0));cil(na,cromo,.26,Y+.19,-.08,.006,.09,'y',6)
  const an=mov(P.nacele,.26,Y+.24,-.08);for(let i=0;i<3;i++){const a=i*TAU/3;cano(an.t,grafite,.004,[0,0,0],[.04*cs(a),0,.04*sn(a)]);an.t.bola(rubro,.04*cs(a),0,.04*sn(a),.012)}
  const pas=mov(P.pas,-.42,Y,0),pt=pas.t;volta(pt,3,()=>{pa(pt,branca,.05,.13,.05,.14,1.35,1.0,2);pa(pt,branca,.13,.68,.14,.05,1.0,.3,6);pa(pt,rubro,.68,.8,.05,.014,.3,.2,2);cil(pt,aco,0,.055,0,.028,.04,'y',12);cano(pt,tom(branca.color,.85),.008,[0,.08,0],[0,.6,0])})
  cil(pt,aco,.0,0,0,.062,.1,'x',20);pt.em(-.05,0,0,()=>pt.torno(branca,[[.066,0],[.055,.05],[.03,.09],[0,.11]],{n:24}),0,0,pi/2)
  const le=mov(P.eixo,-.42,Y,0);cil(le.t,eix,.19,0,0,.028,.34,'x',18);volta(le.t,4,()=>le.t.caixa(ambar,.2,.029,0,.11,.008,.012,.002));for(const x of [.09,.3]){P.eixo.t.caixa(grafite,x-.42+0,Y-.085,0,.05,.09,.09,.008);P.eixo.t.em(x-.42,Y,0,()=>casca(P.eixo.t,anil,[[-.025,.052],[.025,.052]],.022,pi*.7,TAU-.5))}
  const cx=P.caixa.t;parede(cx,anil,[[-.09,Y+.15],[-.09,Y-.11],[.05,Y-.11],[.05,Y+.15]],.018,-.1,.0);cx.caixa(tom(anil,.7),-.02,Y+.02,-.095,.14,.26,.012,.003);cx.caixa(vidro(0xe8a93a,.55),-.02,Y-.08,-.02,.12,.03,.11,.004)
  const dente=(g,r,n,cor)=>{cil(g.t,cor,0,0,0,r-.005,.05,'x',n*2);volta(g.t,n,()=>g.t.caixa(cor,0,r,0,.05,.011,TAU*r/n*.55,.002));volta(g.t,3,()=>g.t.caixa(preto,.027,r*.5,0,.003,r*.55,.007,0))}
  const g1=mov(P.caixa,-.02,Y,0),g2=mov(P.caixa,-.02,H,0);dente(g1,.082,22,tinta(ambar,.35,.6));dente(g2,.02,6,tinta(0xf0702a,.35,.6))
  const r=mov(P.gerador,0,H,0);cil(r.t,eix,.1,0,0,.012,.18,'x',10);cil(r.t,cromo,.12,0,0,.045,.012,'x',24);volta(r.t,6,()=>r.t.caixa(preto,.12,.025,0,.014,.025,.008,0))
  volta(r.t,8,i=>r.t.caixa(i%2?0x2f6fd0:0xe0402f,.245,.028,0,.13,.018,.018,.003));cil(r.t,acoE,.245,0,0,.022,.14,'x',12)
  P.gerador.t.em(0,H,0,()=>{casca(P.gerador.t,rubro,[[.165,.066],[.33,.066]],.012,1.6,TAU-1.3,{corte:0xf6b7ae});for(let i=0;i<7;i++){const a=1.75+i*.52;P.gerador.t.caixa(cobre,.248,.047*sn(a),.047*cs(a),.15,.012,.012,.003,-a)}});cil(P.gerador.t,grafite,.25,Y+.0,-.02,.03,.06,'y',10)
  P.caixa.t.caixa(grafite,.11,H-.075,-.03,.02,.02,.05,.003)
  const ca=P.cabos.t;cano(ca,preto,.011,[.24,H-.065,0],[.24,1.91,0],[.05,1.86,0],[0,1.6,0],[0,.14,0],[.12,.09,.08],[.45,.12,.15]);for(const y of [1.5,1.1,.7,.35])cil(ca,ambar,0,y,0,.018,.022,'y',8)
  ca.caixa(verde,.55,.18,.15,.2,.2,.16,.012);for(let i=0;i<6;i++)ca.caixa(tom(verde,.75),.487+i*.025,.17,.238,.008,.15,.022,.002);for(const x of [.5,.55,.6]){cil(ca,branco,x,.305,.13,.011,.05,'y',8);cil(ca,cobre,x,.335,.13,.006,.014,'y',6)}ca.caixa(ambar,.6,.14,.232,.045,.04,.004,.001)
  return tc=>{const a=-tc*1.2;pas.g.rotation.x=a;le.g.rotation.x=a;g1.g.rotation.x=a;g2.g.rotation.x=-a*5;r.g.rotation.x=-a*5;an.g.rotation.y=tc*5}
}),

// Carro em corte, motor longitudinal de 4 cilindros (ordem 1-3-4-2), câmbio, cardã e diferencial. Anda para +X.
carro_por_dentro:porDentro('lataria:casca:LATARIA|bancos:estrutura:BANCOS|rodas:estrutura:RODAS|motor:miolo:MOTOR|cambio:miolo:CÂMBIO|tanque:miolo:TANQUE|escapamento:miolo:ESCAPAMENTO|bateria:miolo:BATERIA|freios:miolo:FREIOS',(P,mov,m)=>{
  const verm=tinta(0xe53935,.22,.3),escuro=tinta(0x37424a,.4,.5),prata=tinta(0xd4dbe0,.28,.55),eix=tinta(0x8f9da7,.3,.7)
  const arco=(cx,a0,a1)=>Array.from({length:9},(_,i)=>{const a=a0+(a1-a0)*i/8;return [cx+.19*cs(a),.15+.19*sn(a)]})
  const perfil=[[-.95,.19],[-.95,.43],[-.86,.48],[-.56,.5],[-.38,.74],[.18,.75],[.42,.5],[.88,.45],[.95,.37],[.95,.19],...arco(.62,0,pi),...arco(-.62,0,pi),[-.95,.19]]
  const l=P.lataria.t,oco=[[-.34,.52],[-.33,.7],[.15,.7],[.35,.52]]
  l.em(0,0,-.39,()=>l.placa(verm,perfil,.025));l.em(0,0,-.376,()=>l.placa(vidro(0x9fd4ee,.6),oco,.004));parede(l,verm,[...perfil,perfil[0]],.022,.375,.4,null)
  for(const p of [[[-.56,.5],[-.38,.74],[.18,.75],[.42,.5]],[[-.04,.75],[-.03,.2]],[[-.56,.5],[-.95,.43]],[[.42,.5],[.88,.45]]])parede(l,verm,p,.03,.37,.395)
  l.caixa(verm,-.1,.75,-.02,.56,.025,.76,.01);l.caixa(verm,.66,.465,-.2,.48,.022,.36,.008,0,0,-.105);l.caixa(verm,-.75,.49,-.2,.38,.022,.36,.008)
  l.caixa(vidro(0x9fd4ee,.28),.3,.625,0,.34,.012,.74,.002,0,0,-.81);l.caixa(vidro(0x9fd4ee,.28),-.47,.62,0,.3,.012,.74,.002,0,0,.93)
  for(const s of [-1,1]){l.caixa(preto,s*.95,.22,0,.06,.09,.8,.02);l.caixa(brilho(0xfff59d,.9),.945,.36,s*.29,.03,.06,.13,.01);l.caixa(brilho(0xff3b30,.7),-.945,.37,s*.29,.025,.07,.11,.008)}
  l.caixa(verm,.2,.5,.42,.07,.035,.05,.012);l.caixa(cromo,-.1,.46,.405,.07,.018,.008,.003);l.caixa(cromo,-.4,.46,.405,.07,.018,.008,.003)
  const ba=P.bancos.t,couro=tinta(0x7a4a32,.6)
  for(const z of [-.18,.18]){ba.caixa(couro,.03,.33,z,.23,.07,.25,.025);ba.caixa(couro,-.1,.47,z,.07,.27,.25,.025,0,0,.14);ba.caixa(couro,-.135,.66,z,.055,.09,.13,.02);for(const q of [-.03,.03])cil(ba,cromo,-.13,.61,z+q,.007,.06,'y',6);ba.caixa(grafite,.03,.275,z,.18,.04,.16,.006)}
  ba.caixa(couro,-.42,.33,0,.22,.08,.66,.025);ba.caixa(couro,-.53,.47,0,.07,.24,.66,.025,0,0,.16);ba.caixa(grafite,.31,.46,0,.09,.08,.74,.02);ba.em(.23,.47,.18,()=>ba.anel(preto,.075,.012,{n:22}),0,0,pi/2-.45);cano(ba,grafite,.012,[.23,.47,.18],[.31,.44,.18])
  const rodas=[],discos=[]
  for(const x of [-.62,.62])for(const s of [-1,1]){const r=mov(P.rodas,x,.15,s*.415),t=r.t;t.em(0,0,0,()=>{t.torno(borracha,[[.1,-.05],[.135,-.052],[.15,-.035],[.15,.035],[.135,.052],[.1,.05],[.1,-.05]],{n:30});for(const y of [-.02,.02])t.torno(preto,[[.151,y-.005],[.151,y+.005]],{n:30})},pi/2)
    t.em(0,0,s*.035,()=>t.anel(cromo,.095,.011,{n:28}),pi/2);for(let i=0;i<5;i++)t.em(0,0,s*.035,()=>t.caixa(cromo,0,.05,0,.022,.095,.012,.004),0,0,i*TAU/5);cil(t,cromo,0,0,s*.04,.03,.022,'z',18);for(let i=0;i<5;i++)cil(t,grafite,.019*cs(i*TAU/5),.019*sn(i*TAU/5),s*.052,.005,.008,'z',6);rodas.push(r.g)
    const d=mov(P.freios,x,.15,s*.345);cil(d.t,acoE,0,0,0,.085,.016,'z',28);cil(d.t,grafite,0,0,0,.038,.022,'z',18);for(let i=0;i<10;i++)cil(d.t,preto,.062*cs(i*TAU/10),.062*sn(i*TAU/10),s*.009,.007,.004,'z',8);discos.push(d.g)
    P.freios.t.em(x+.066,.185,s*.345,()=>P.freios.t.caixa(tinta(ambar,.35,.3),0,0,0,.045,.075,.045,.016),0,0,.45);cano(P.freios.t,latao,.005,[x+.07,.19,s*.32],[x+.05,.25,s*.2],[x-.02,.2,s*.1])}
  const C=.22,R=.028,L=.095,X=[.545,.63,.715,.8],fase=[0,pi,pi,0],fogo=[0,3*pi,pi,2*pi]
  const mt=P.motor.t;mt.caixa(escuro,.672,.27,-.075,.36,.25,.03,.006);for(const x of [.502,.587,.672,.757,.843]){mt.caixa(prata,x,.335,-.012,.012,.11,.1,.002);mt.caixa(CORTE,x,.335,.04,.012,.11,.004,0)}
  mt.caixa(escuro,.672,.405,-.035,.36,.04,.09,.006);mt.caixa(CORTE,.672,.405,.012,.36,.036,.004,0);mt.caixa(tinta(0xb8892f,.3,.4),.672,.135,-.02,.34,.04,.12,.014);mt.caixa(escuro,.672,.17,-.04,.36,.025,.07,.004)
  mt.caixa(tinta(0x5b7f99,.4,.5),.91,.29,0,.035,.24,.4,.006);for(let i=0;i<13;i++)mt.caixa(acoE,.91,.29,-.18+i*.03,.04,.22,.006,.001);for(const y of [.17,.41])mt.caixa(preto,.91,y,0,.045,.03,.42,.006);cano(mt,borracha,.016,[.91,.41,-.12],[.87,.43,-.1],[.84,.4,-.07])
  const vent=mov(P.motor,.875,.29,0);cil(vent.t,grafite,0,0,0,.022,.025,'x',12);volta(vent.t,6,()=>vent.t.caixa(preto,0,.055,0,.006,.085,.04,.002,0,.5))
  const came=mov(P.motor,0,.443,-.005);cil(came.t,cromo,.672,0,0,.007,.34,'x',8);X.forEach((x,i)=>came.t.em(x,0,0,()=>came.t.caixa(latao,0,.009,0,.022,.034,.018,.008),[0,3,1,2][i]*pi/2))
  const vb=mov(P.motor,0,C,0);cil(vb.t,eix,.66,0,0,.01,.37,'x',10);X.forEach((x,i)=>vb.t.em(0,0,0,()=>{for(const dx of [-.022,.022])vb.t.caixa(escuro,x+dx,R*.35,0,.012,R*2.3,.028,.004);cil(vb.t,cromo,x,R,0,.009,.05,'x',8)},fase[i]))
  cil(vb.t,cromo,.866,0,0,.035,.016,'x',18);vb.t.caixa(branco,.876,.022,0,.004,.016,.008,0)
  const cils=X.map((x,i)=>{const p=mov(P.motor,x,.34,0),b=mov(P.motor,x,.28,0),f=mov(P.motor,x,.377,.01);p.t.torno(prata,[[0,-.025],[.034,-.025],[.034,.025],[0,.025]],{n:18});for(const y of [.006,.015])p.t.torno(preto,[[.0352,y],[.0352,y+.004]],{n:18});cil(p.t,grafite,0,0,0,.008,.072,'z',8);b.t.caixa(tinta(0xe08a2e,.35,.5),0,0,0,.016,L,.012,.003)
    f.t.bola(brilho(0xff8a30,2,.8),0,0,0,.032,.012,.03);f.t.bola(brilho(0xfff2a0,2.6),0,.006,0,.011);cil(P.motor.t,branco,x,.434,.012,.009,.03,'y',8);return {p:p.g,b:b.g,f:f.g}})
  const cb=P.cambio.t;cb.em(.4,.2,0,()=>cb.torno(prata,[[0,-.09],[.05,-.09],[.065,-.04],[.085,.08],[.092,.1],[0,.1]],{n:20}),0,0,-pi/2);cb.caixa(escuro,.37,.26,0,.1,.05,.1,.012);cano(cb,cromo,.009,[.36,.27,0],[.29,.4,0]);cb.bola(preto,.29,.41,0,.024)
  const car=mov(P.cambio,0,.17,0);cil(car.t,eix,-.14,0,0,.017,.9,'x',12);for(const x of [.29,-.56])cil(car.t,acoE,x,0,0,.03,.04,'x',8);volta(car.t,3,()=>car.t.caixa(ambar,-.14,.018,0,.5,.004,.008,0))
  cb.bola(tinta(0x6c7a84,.4,.5),-.62,.155,0,.07,.065,.075,{q:2});const semi=mov(P.cambio,-.62,.152,0);cil(semi.t,eix,0,0,0,.015,.74,'z',10);for(const z of [-.2,.2]){cil(semi.t,acoE,0,0,z,.026,.03,'z',6)}
  const tq=P.tanque.t;tq.caixa(tinta(0xfbc02d,.35,.2),-.72,.262,0,.24,.11,.46,.035);for(const z of [-.12,.12])tq.caixa(grafite,-.72,.262,z,.25,.118,.022,.004);cano(tq,grafite,.018,[-.78,.31,.18],[-.82,.4,.33],[-.83,.43,.395]);cil(tq,cromo,-.83,.43,.405,.03,.012,'z',14);cano(tq,cobre,.007,[-.6,.22,.15],[-.2,.1,.2],[.4,.1,.2],[.56,.28,.07])
  const es=P.escapamento.t,ferr=tinta(0x8a7a6c,.45,.6);X.forEach(x=>cano(es,tinta(0xb06a44,.4,.6),.012,[x,.375,-.08],[x-.02,.34,-.16],[.57,.22,-.22]));cano(es,ferr,.025,[.57,.22,-.22],[.55,.17,-.23],[.3,.1,-.25],[-.85,.1,-.25],[-.98,.12,-.25]);cil(es,tinta(0x9da6ac,.35,.7),.05,.1,-.25,.048,.16,'x',16);es.em(-.7,.1,-.25,()=>es.torno(ferr,[[0,-.13],[.045,-.13],[.065,-.1],[.065,.1],[.045,.13],[0,.13]],{n:18}),0,0,-pi/2);cil(es,cromo,-.97,.12,-.25,.032,.05,'x',14)
  const bt=P.bateria.t;bt.caixa(tinta(0x263238,.45),.82,.36,.27,.14,.13,.11,.012);bt.caixa(0x455a64,.82,.428,.27,.142,.012,.112,.003);bt.caixa(ambar,.82,.36,.328,.09,.045,.004,.001);for(const [dx,c] of [[-.035,0xe53935],[.035,0x2f6fb5]]){cil(bt,cromo,.82+dx,.443,.27,.012,.022,'y',8);cil(bt,c,.82+dx,.458,.27,.017,.014,'y',10)}cano(bt,rubro,.008,[.785,.455,.27],[.72,.49,.15],[.64,.45,.02])
  return tc=>{const th=tc*18;for(const g of rodas)g.rotation.z=-tc*8;for(const g of discos)g.rotation.z=-tc*8;car.g.rotation.x=-tc*24;semi.g.rotation.z=-tc*8;vb.g.rotation.x=th;came.g.rotation.x=th/2;vent.g.rotation.x=th
    cils.forEach((c,i)=>{const a=th+fase[i],py=C+R*cs(a),pz=R*sn(a),yp=py+Math.sqrt(L*L-pz*pz);c.p.position.y=yp;c.b.position.set(X[i],(py+yp)/2,pz/2);c.b.rotation.x=-Math.atan2(pz,yp-py);c.f.visible=(((th-fogo[i])%(4*pi))+4*pi)%(4*pi)<1.3})}
}),

// Água da represa desce pelo duto, gira a turbina Francis; o eixo em pé gira o gerador e a energia sobe para a linha.
hidreletrica_por_dentro:porDentro('barragem:casca:BARRAGEM|represa:estrutura:REPRESA|grade:miolo:GRADE|duto:miolo:DUTO FORÇADO|turbina:miolo:TURBINA|gerador:miolo:GERADOR|rio:miolo:RIO|linha:miolo:LINHA DE TRANSMISSÃO',(P,mov,m)=>{
  const conc=0xb9b4a8,serrado=0x8f8b83,aco3=tinta(0x6b8494,.35,.55),eix=tinta(0xaab6be,.3,.75)
  const b=P.barragem.t,dam=[[-.35,0],[.3,0],[-.12,1.45],[-.35,1.45]]
  b.em(0,0,-.275,()=>b.placa(conc,dam,.35,tom(conc,.88)))
  for(const P2 of [[[-.35,.99],[-.21,.885],[.17,.455],[-.12,1.45],[-.35,1.45]],[[-.35,0],[.3,0],[.242,.2],[-.2,.67],[-.35,.78]]]){b.em(0,0,-.05,()=>b.placa(serrado,P2,.1));for(let i=0;i<34;i++){const u=sorteio(i,4),v=sorteio(i,9),x=-.33+u*.3,y=P2[0][1]>.5?1.02+v*.4:.04+v*.55;b.bola(i%2?tom(serrado,1.2):tom(serrado,.8),x,y,.003,.012,.01,.004,{q:0})}}
  b.caixa(0x54585c,-.235,1.462,-.22,.25,.025,.44,.003);for(let z=-.42;z<0;z+=.07){cil(b,cromo,-.135,1.5,z,.005,.06,'y',6)}cano(b,cromo,.005,[-.135,1.53,-.42],[-.135,1.53,-.01])
  parede(b,tinta(0xe9ebe6,.6),[[.3,.7],[.8,.7],[.8,0]],.03,-.3,0);b.caixa(0xdfe3de,.55,.36,-.29,.5,.7,.025,.003);for(const x of [.4,.53,.66])b.caixa(vidro(0x8fd0ee,.8),x,.55,-.274,.08,.1,.006,.001);b.caixa(serrado,.55,.012,-.05,.5,.024,.5,.003);b.caixa(serrado,.55,.335,-.2,.5,.022,.18,.003);b.caixa(rubro,.55,.73,-.15,.54,.03,.32,.006)
  const re=P.represa.t;re.caixa(vidro(0x1e88e5,.34),-.68,.66,0,.65,1.28,.9,.004);re.caixa(0x6d5a45,-.68,.03,0,.65,.06,.9,.006);for(let i=0;i<26;i++)re.bola(i%2?0x8a8378:0x5d5348,-.98+sorteio(i,1)*.55,.07,-.4+sorteio(i,2)*.8,.03+.03*sorteio(i,3),.025,.035,{q:0,rugas:.2,semente:i});for(let i=0;i<7;i++)re.talo(0x3f8a45,[[-.9+i*.06,.06,.3-.09*i],[-.92+i*.063,.22+.1*sorteio(i,5),.31-.09*i]],.009,.002,4)
  const ondas=[0,1,2,3].map(i=>{const o=mov(P.represa,-.9,1.303,-.3+i*.2);o.t.caixa(vidro(0xd8f2ff,.7),0,0,0,.14,.006,.025,.002);return o.g})
  const gr=P.grade.t;for(let i=0;i<9;i++)gr.caixa(grafite,-.375,.9,-.14+i*.035,.014,.28,.01,.002);for(const y of [.76,.9,1.04])gr.caixa(grafite,-.378,y,0,.02,.016,.31,.003);gr.caixa(tinta(ambar,.4,.3),-.362,1.18,0,.025,.2,.3,.005);for(const z of [-.12,.12]){cano(gr,cromo,.008,[-.36,1.28,z],[-.36,1.47,z])}cil(gr,rubro,-.34,1.5,0,.03,.3,'z',10)
  const du=P.duto.t,cam=[[-.36,.9,0],[-.2,.78,0],[.25,.28,0],[.41,.19,0]];cano(du,vidro(0x9fc6da,.34),.078,...cam);for(let i=1;i<cam.length;i++){const a=cam[i-1],c=cam[i];for(const u of [.12,.62]){const q=a.map((v,j)=>v+(c[j]-v)*u),d=a.map((v,j)=>v+(c[j]-v)*(u+.022/Math.hypot(c[0]-a[0],c[1]-a[1])));du.talo(aco3,[q,d],.09,.09,14)}}
  const tu=P.turbina.t;tu.em(.55,.16,0,()=>tu.anel(aco3,.145,.05,{n:30,m:10,arco:TAU-1.5,de:pi*.5+1.5}));tu.em(.55,.16,0,()=>tu.anel(aco3,.135,.038,{n:10,m:8,arco:1.5,de:pi*.5}));for(let i=0;i<12;i++){const a=i*TAU/12;tu.caixa(latao,.55+.115*cs(a),.16,.115*sn(a),.035,.055,.008,.002,0,-a-.55)}
  cano(tu,vidro(0x9fc6da,.3),.07,[.55,.13,0],[.57,.06,0],[.66,.055,0],[.8,.065,0])
  const rot=mov(P.turbina,.55,.16,0),q=rot.t;cil(q,tinta(ambar,.3,.65),0,.028,0,.095,.012,'y',24);q.torno(tinta(0xf0902a,.3,.65),[[.01,-.05],[.03,-.02],[.04,.025]],{n:14});for(let i=0;i<11;i++){const a=i*TAU/11,p=(r,d,y)=>[r*cs(a+d),y,r*sn(a+d)];quad(q,tinta(ambar,.3,.65),p(.035,0,.025),p(.095,0,.025),p(.082,.55,-.035),p(.03,.45,-.035))}
  const ei=mov(P.gerador,.55,0,0);cil(ei.t,eix,0,.33,0,.022,.3,'y',12);for(const y of [.24,.38])cil(ei.t,acoE,0,y,0,.038,.022,'y',6)
  const ge=P.gerador.t;ge.em(.55,0,0,()=>de_pe(ge,0,0,0,()=>{casca(ge,rubro,[[.41,.165],[.62,.165]],.022,pi*.55,pi*1.45,{corte:0xf6b7ae});for(let i=0;i<9;i++){const a=pi*.6+i*.235;ge.caixa(cobre,.515,.13*sn(a),.13*cs(a),.19,.022,.022,.004,-a)}}));cil(ge,grafite,.55,.405,0,.17,.02,'y',28);cil(ge,aco3,.55,.67,-.0,.05,.06,'y',16);cil(ge,grafite,.55,.632,0,.12,.016,'y',24)
  const im=mov(P.gerador,.55,.515,0);cil(im.t,eix,0,0,0,.065,.17,'y',20);for(let i=0;i<8;i++){const a=i*TAU/8;im.t.caixa(i%2?0x1565c0:0xe53935,.08*cs(a),0,.08*sn(a),.03,.165,.045,.006,0,-a)}cil(im.t,eix,0,.13,0,.015,.1,'y',8);im.t.caixa(ambar,0,.182,0,.07,.012,.016,.002)
  const ri=P.rio.t;ri.caixa(vidro(0x29b6f6,.55),1.0,.07,0,.4,.1,.9,.006);ri.caixa(0x6d5a45,1.0,.012,0,.4,.024,.9,.003);for(let i=0;i<22;i++)ri.bola(i%2?0x8a8378:0x6c665c,.84+sorteio(i,6)*.34,.035,-.42+sorteio(i,7)*.84,.022+.022*sorteio(i,8),.02,.028,{q:0,rugas:.2,semente:i})
  const cor=[0,1,2,3,4].map(i=>{const o=mov(P.rio,.83,.123,-.34+i*.17);o.t.caixa(vidro(0xe8f8ff,.75),0,0,0,.07,.005,.022,.002);return o.g})
  const li=P.linha.t;for(const s of [-1,1])for(const z of [-1,1])cano(li,aco,.008,[.95+s*.09,0,-.35+z*.07],[.95+s*.025,1.18,-.35+z*.02]);for(let k=0;k<6;k++){const y=.08+k*.18,w=.09-.065*y/1.18,w2=.09-.065*(y+.18)/1.18;for(const s of [-1,1])cano(li,acoE,.004,[.95-s*w,y,-.29+y*-.04],[.95+s*w2,y+.18,-.29-(y+.18)*.04])}
  li.caixa(aco,.95,1.18,-.35,.34,.025,.03,.004);for(const x of [.82,1.08]){for(let i=0;i<3;i++)cil(li,branco,x,1.21+i*.018,-.35,.016,.01,'y',10)}cano(li,preto,.006,[.55,.66,0],[.7,.95,-.2],[.82,1.25,-.35],[1.15,1.21,-.35]);cano(li,preto,.005,[.62,.64,-.1],[1.08,1.25,-.35],[1.18,1.22,-.35])
  return tc=>{rot.g.rotation.y=-tc*5;ei.g.rotation.y=-tc*5;im.g.rotation.y=-tc*5;ondas.forEach((o,i)=>o.position.x=-.9+((tc*.07+i*.27)%1)*.45);cor.forEach((o,i)=>o.position.x=.84+((tc*.45+i*.21)%1)*.31)}
}),

// Gabinete aberto pelo lado de vidro (+Z); frente do gabinete em +X.
computador_por_dentro:porDentro('gabinete:casca:GABINETE|placa:estrutura:PLACA-MÃE|processador:miolo:PROCESSADOR|memoria:miolo:MEMÓRIA RAM|video:miolo:PLACA DE VÍDEO|disco:miolo:HD|fonte:miolo:FONTE|ventoinhas:miolo:VENTOINHAS|cabos:miolo:CABOS',(P,mov,m)=>{
  const chapa=tinta(0x2a343b,.35,.55),pcb=tinta(0x1f6b34,.55,.1),al=tinta(0xc3ccd2,.3,.7),ouro=tinta(0xe2b33c,.3,.75),giros=[]
  for(const x of [-.2,.2])for(const z of [-.16,.16])cil(m.t,borracha,x,.015,z,.028,.03,'y',12)
  const vent=(pai,x,y,z,e,r,v,cor=0x8fa3ae,luz=0x37c8ff)=>{const s=mov(pai,x,y,z);s.g.rotation.set(...EIXO[e]);s.t.anel(grafite,r*1.1,r*.09,{n:26});s.t.em(0,.008,0,()=>s.t.anel(brilho(luz,1),r*.98,r*.035,{n:30,m:4}));for(const q of [pi/4,-pi/4])s.t.caixa(grafite,0,-r*.22,0,r*2.1,r*.06,r*.08,.001,0,q)
    const h=mov(s,0,0,0);cil(h.t,grafite,0,0,0,r*.28,r*.28,'y',14);for(let i=0;i<7;i++)h.t.em(0,0,0,()=>h.t.caixa(cor,r*.58,0,0,r*.66,.005,r*.42,.001,.45),0,i*TAU/7);giros.push([h.g,v])}
  const g=P.gabinete.t;g.caixa(chapa,0,.0375,0,.5,.015,.42,.004);g.caixa(chapa,0,.972,0,.5,.016,.42,.004);g.caixa(chapa,0,.505,-.205,.5,.95,.012,.003)
  g.caixa(chapa,-.243,.22,0,.014,.36,.42,.003);g.caixa(chapa,-.243,.9,0,.014,.13,.42,.003);for(const z of [-.19,.19])g.caixa(chapa,-.243,.615,z,.014,.44,.04,.003);for(let i=0;i<6;i++)g.caixa(acoE,-.248,.3+i*.022,-.1,.006,.01,.16,.001)
  g.caixa(chapa,.243,.88,0,.014,.19,.42,.003);g.caixa(chapa,.243,.17,0,.014,.27,.42,.003);for(const z of [-.19,.19])g.caixa(chapa,.243,.54,z,.014,.5,.04,.003);for(let i=0;i<11;i++)g.caixa(chapa,.246,.34+i*.04,0,.006,.008,.36,.001);cil(g,brilho(0x37c8ff,1.2),.251,.9,.12,.018,.01,'x',16)
  for(const x of [-.238,.238])g.caixa(chapa,x,.505,.205,.022,.95,.012,.003);for(const y of [.045,.965])g.caixa(chapa,0,y,.205,.5,.022,.012,.003);for(const x of [-.225,.225])for(const y of [.06,.95])cil(g,cromo,x,y,.214,.009,.008,'z',8)
  const pl=P.placa.t;pl.caixa(pcb,0,.61,-.19,.42,.62,.01,.003);for(let i=0;i<14;i++){const x=-.18+sorteio(i,1)*.3,y=.33+sorteio(i,2)*.5;cano(pl,0x5fbf6f,.0022,[x,y,-.184],[x+.05,y,-.184],[x+.08,y+.035,-.184])}
  for(let i=0;i<3;i++){pl.caixa(preto,-.02,.5-i*.075,-.178,.3,.018,.016,.002);pl.caixa(ouro,-.02,.5-i*.075,-.169,.28,.004,.003,0)}for(let i=0;i<10;i++)cil(pl,i%2?al:anil,-.14+(i%5)*.026,.8+(i>4)*.028,-.172,.01,.026,'z',10)
  pl.caixa(tinta(0x596a75,.35,.6),.1,.38,-.175,.08,.08,.022,.006);for(let i=0;i<5;i++)pl.caixa(al,.07+i*.015,.38,-.16,.006,.07,.012,.001);pl.caixa(al,-.19,.75,-.165,.045,.17,.045,.004);pl.caixa(branco,.19,.55,-.175,.025,.11,.022,.003);for(const [x,y] of [[-.195,.315],[.195,.315],[-.195,.905],[.195,.905]])cil(pl,ouro,x,y,-.183,.01,.006,'z',8)
  const pr=P.processador.t;pr.caixa(al,-.02,.725,-.181,.09,.09,.008,.002);pr.caixa(preto,-.02,.725,-.177,.072,.072,.004,0)
  const cpu=mov(P.processador,-.02,.725,-.172);cpu.t.caixa(brilho(0xff7043,.8),0,0,0,.048,.048,.008,.002)
  for(let i=0;i<10;i++)pr.caixa(al,-.02,.725,-.158+i*.0095,.14,.135,.0035,.001);for(const x of [-.06,-.035,.0,.025])cano(pr,cobre,.007,[x,.66,-.162],[x,.66,-.062],[x,.79,-.062],[x,.805,-.162])
  vent(P.processador,-.02,.725,-.045,'z',.066,14)
  const me=P.memoria.t;for(let i=0;i<3;i++){const x=.11+i*.032;me.caixa(preto,x,.69,-.18,.014,.22,.01,.001);me.caixa(tinta(0x1565c0,.4,.3),x,.69,-.155,.01,.2,.045,.002);for(let k=0;k<5;k++)me.caixa(grafite,x,.62+k*.035,-.132,.011,.024,.004,0);me.caixa(brilho([0xff4fa3,0x8f6bff,0x37c8ff][i],1.1),x,.69,-.128,.011,.2,.006,.001)}
  const vd=P.video.t;vd.caixa(pcb,-.02,.432,-.095,.33,.008,.17,.002);vd.caixa(al,-.02,.41,-.095,.31,.03,.14,.004);vd.caixa(tinta(0x3d4b55,.35,.5),-.02,.385,-.095,.32,.022,.155,.008);vd.caixa(tinta(0x39d0a0,.4),-.02,.4,-.014,.3,.014,.006,.002);vd.caixa(al,-.2,.42,-.095,.01,.075,.17,.002);vd.caixa(ouro,-.05,.432,-.184,.12,.008,.008,0)
  for(const x of [-.1,.06])vent(P.video,x,.37,-.095,'y',.055,14,0x55666f,0xff4fa3)
  const di=P.disco.t;di.caixa(al,.14,.052,.07,.17,.02,.22,.006);for(const x of [.06,.22])di.caixa(al,x,.072,.07,.01,.022,.22,.002);for(const z of [-.035,.175])di.caixa(al,.14,.072,z,.17,.022,.01,.002);for(const x of [.065,.215])for(const z of [-.028,.168])cil(di,grafite,x,.085,z,.006,.006,'y',6)
  const prato=mov(P.disco,.13,.072,.045);prato.t.torno(tinta(0xf0f4f6,.08,.9),[[0,0],[.068,0],[.068,.006],[0,.006]],{n:36});cil(prato.t,grafite,0,.01,0,.016,.012,'y',14);prato.t.caixa(anil,.042,.0068,0,.028,.001,.008,0);for(let i=0;i<3;i++)cil(prato.t,cromo,.01*cs(i*2.1),.017,.01*sn(i*2.1),.0035,.004,'y',6)
  const br=mov(P.disco,.19,.09,.145);cil(br.t,grafite,0,0,0,.018,.016,'y',14);br.t.em(0,0,0,()=>br.t.caixa(ouro,0,.004,-.043,.014,.006,.086,.002),0,.5);br.t.bola(preto,-.042,.002,-.076,.007)
  const fo=P.fonte.t;fo.caixa(tinta(0x41484e,.4,.45),-.12,.115,0,.22,.14,.3,.012);fo.caixa(ambar,-.12,.12,.152,.12,.07,.003,.001);for(let i=0;i<3;i++)fo.caixa(grafite,-.12,.135-i*.018,.155,.09,.006,.002,0);fo.caixa(rubro,-.232,.14,.08,.008,.04,.026,.003);fo.caixa(preto,-.232,.09,.08,.008,.05,.045,.003)
  vent(P.fonte,-.12,.192,0,'y',.062,14,0x9aa6ad,0x39d353)
  vent(P.ventoinhas,-.222,.615,0,'x',.092,10);vent(P.ventoinhas,.222,.66,0,'x',.092,-10);vent(P.ventoinhas,.222,.46,0,'x',.092,-10)
  const ca=P.cabos.t;for(const [c,dz] of [[0xe53935,0],[0xfdd835,.018],[0x212121,.036]])cano(ca,c,.007,[-.05,.19,.05+dz],[.05,.3,.0+dz],[.15,.4,-.15+dz*.3],[.18,.52,-.18+dz*.3]);for(const [c,dx] of [[0x37c8ff,0],[0x2b3238,.016]])cano(ca,c,.006,[.14+dx,.09,-.04],[.15+dx,.2,-.1],[.17,.33,-.175+dx*.3]);for(let i=0;i<4;i++)cano(ca,i%2?ambar:preto,.005,[-.1+i*.012,.18,-.08],[-.15+i*.01,.4,-.17],[-.14+i*.01,.66,-.175],[-.1,.82+i*.006,-.176]);ca.caixa(branco,.19,.55,-.162,.024,.06,.012,.002)
  return tc=>{for(const [h,v] of giros)h.rotation.y=tc*v;prato.g.rotation.y=tc*30;br.g.rotation.y=.28*sn(tc*3);cpu.g.scale.setScalar(1+.12*sn(tc*4))}
}),

// Celular em pé num suporte. A tela está cortada na diagonal para as peças aparecerem.
celular_por_dentro:porDentro('tela:casca:TELA|carcaca:estrutura:CARCAÇA|bateria:miolo:BATERIA|placa:miolo:PLACA|processador:miolo:PROCESSADOR|camera:miolo:CÂMERA|antena:miolo:ANTENA|alto_falante:miolo:ALTO-FALANTE|vibra:miolo:MOTOR DE VIBRAR',(P,mov,m)=>{
  const al=tinta(0x8d9ca6,.28,.75),pcb=tinta(0x1f7a3a,.5,.15),ouro=tinta(0xe2b33c,.3,.75),lata=tinta(0xb9c2c8,.35,.8)
  m.t.caixa(0x90a4ae,0,.02,-.02,.55,.04,.3,.012);cano(m.t,aco,.02,[-.07,.04,-.17],[-.07,.6,-.105]);cano(m.t,aco,.02,[.07,.04,-.17],[.07,.6,-.105]);m.t.caixa(borracha,0,.052,.05,.4,.026,.03,.008)
  const S={};for(const n of ['tela','carcaca','bateria','placa','processador','camera','antena','alto_falante','vibra']){S[n]=mov(P[n],0,.04,0);S[n].g.rotation.x=-.12}
  const c=S.carcaca.t;c.caixa(tinta(0x39464f,.35,.5),0,.48,-.029,.48,.96,.012,.004);for(const x of [-.234,.234])c.caixa(al,x,.48,0,.014,.96,.068,.006);for(const y of [.007,.953])c.caixa(al,0,y,0,.47,.014,.068,.006);for(const y of [.62,.72])c.caixa(al,.247,y,0,.012,.07,.024,.004);c.caixa(al,-.247,.7,0,.012,.11,.024,.004)
  for(const x of [-.215,.215])for(const y of [.03,.46,.93])cil(c,cromo,x,y,-.018,.007,.008,'z',8);for(const x of [-.14,-.11,-.08])cil(c,preto,x,.004,0,.007,.012,'y',8);c.caixa(preto,0,.004,0,.07,.012,.022,.003)
  const t=S.tela.t,corte=[[-.228,.012],[-.228,.948],[.11,.948],[-.15,.012]];t.em(0,0,.033,()=>t.placa(tinta(0x0d47a1,.1,.3),corte,.008,preto));cano(t,CORTE,.006,[.11,.948,.039],[-.15,.012,.039]);t.caixa(preto,-.08,.925,.039,.09,.022,.004,.001)
  const apps=[];for(let i=0;i<3;i++)for(let j=0;j<6;j++){const x=-.18+i*.085,y=.81-j*.12;if(x+.04>-.15+(y-.04)*.278)continue;const a=mov(S.tela,x,y,.04);a.t.caixa(brilho([0xff7043,0x66bb6a,0x29b6f6,0xffca28][(i+j)%4],.6),0,0,0,.06,.06,.005,.014);a.t.caixa(branco,0,0,.004,.022,.022,.002,.005);apps.push(a.g)}
  const b=S.bateria.t;b.caixa(tinta(0x2b343a,.4,.3),0,.27,-.008,.34,.4,.028,.014);b.caixa(ambar,0,.41,.008,.3,.05,.004,.001);b.caixa(branco,-.02,.27,.008,.2,.11,.004,.001);for(let i=0;i<4;i++)b.caixa(grafite,-.04,.3-i*.022,.011,.12,.006,.002,0);b.caixa(brilho(0x39d353,.8),.11,.15,.009,.05,.028,.004,.001);cano(b,ouro,.008,[.08,.47,0],[.08,.51,.002],[.04,.55,0])
  const p=S.placa.t;p.em(0,0,-.014,()=>p.placa(pcb,[[-.21,.5],[.15,.5],[.15,.47],[.21,.47],[.21,.9],[-.06,.9],[-.06,.8],[-.21,.8]],.01));for(const [x,y,w,h] of [[-.13,.58,.1,.09],[.12,.79,.11,.08],[.13,.58,.09,.11],[-.12,.74,.08,.06]]){p.caixa(lata,x,y,-.004,w,h,.012,.003);for(let k=0;k<3;k++)cil(p,grafite,x-w*.3+k*w*.3,y,.003,.005,.004,'z',6)}
  for(let i=0;i<26;i++){const x=-.19+sorteio(i,1)*.37,y=.515+sorteio(i,2)*.05;p.caixa(i%3?grafite:ouro,x,y,-.006,.014,.008,.008,.001)}for(let i=0;i<8;i++)cano(p,0x6fd07f,.0025,[-.1+i*.028,.53,-.008],[-.04+i*.012,.6,-.008])
  const pr=S.processador.t;pr.caixa(preto,0,.685,-.002,.1,.1,.012,.004);for(let i=0;i<7;i++)for(const s of [-1,1]){pr.caixa(ouro,-.036+i*.012,.685+s*.056,-.006,.005,.012,.004,0);pr.caixa(ouro,s*.056,.649+i*.012,-.006,.012,.005,.004,0)}
  const chip=mov(S.processador,0,.685,.008);chip.t.caixa(brilho(0x40c4ff,1),0,0,0,.052,.052,.006,.002)
  const ca=S.camera.t;ca.caixa(grafite,-.14,.855,-.006,.11,.12,.024,.014);for(const [y,r] of [[.882,.028],[.828,.019]]){cil(ca,cromo,-.14,y,.012,r,.014,'z',20);cil(ca,preto,-.14,y,.018,r*.72,.012,'z',20);cil(ca,tinta(0x3a6fd0,.05,.6),-.14,y,.024,r*.4,.004,'z',14);ca.bola(branco,-.14+r*.15,y+r*.15,.027,.004)}
  const an=S.antena.t;for(const [y,d] of [[.93,-1],[.035,1]]){cano(an,tinta(ambar,.3,.7),.006,[-.215,y+d*.05,-.014],[-.215,y,-.014],[-.06,y,-.014],[-.06,y+d*.018,-.014],[.06,y+d*.018,-.014],[.06,y,-.014],[.215,y,-.014],[.215,y+d*.05,-.014])}
  const af=S.alto_falante.t;af.caixa(grafite,.11,.085,-.008,.15,.075,.026,.008);cil(af,lata,.11,.085,.008,.03,.008,'z',20);for(let i=0;i<6;i++)cil(af,preto,.165,.065+(i%3)*.02,.006+(i>2)*.001,.005,.004,'z',6)
  const memb=mov(S.alto_falante,.11,.085,.016);memb.t.anel(preto,.02,.004,{n:18});cil(memb.t,al,0,0,0,.016,.006,'z',18);
  const ondas=[0,1,2].map(i=>{const o=mov(S.alto_falante,.11,.085,.04);o.t.em(0,0,0,()=>o.t.anel(brilho(0x7fe0ff,1.2,.6),.032,.003,{n:24,m:4}),pi/2);return o.g})
  const vi=S.vibra.t;vi.caixa(pcb,.175,.37,-.014,.055,.1,.008,.002);cil(vi,lata,.175,.375,.004,.024,.075,'y',18);cil(vi,cromo,.175,.425,.004,.006,.035,'y',8);cano(vi,rubro,.004,[.165,.34,.004],[.14,.36,0],[.14,.47,-.004])
  const peso=mov(S.vibra,.175,.452,.004);peso.t.em(0,0,0,()=>peso.t.placa(tinta(ambar,.35,.6),Array.from({length:11},(_,i)=>{const a=i*pi/10;return [.028*cs(a),.028*sn(a)]}),.022),pi/2);cil(peso.t,cromo,0,0,0,.008,.028,'y',8)
  return tc=>{chip.g.scale.setScalar(1+.1*sn(tc*6));peso.g.rotation.y=tc*20;memb.g.position.z=.016+.005*sn(tc*40);ondas.forEach((o,i)=>{const u=(tc*1.3+i/3)%1;o.scale.setScalar(.4+u*1.2);o.position.z=.03+u*.05});apps.forEach((a,i)=>a.scale.setScalar(Math.floor(tc*2+i*.37)%2?1:.86))}
}),

// Placa inclinada: sol nas células, elétrons pelos contatos até o inversor e a lâmpada. A nuvem passa entre 4 s e 5,5 s.
painel_solar_por_dentro:porDentro('vidro:casca:VIDRO|moldura:estrutura:MOLDURA|celulas:miolo:CÉLULAS DE SILÍCIO|contatos:miolo:CONTATOS|fios:miolo:FIOS|inversor:miolo:INVERSOR|lampada:miolo:LÂMPADA',(P,mov,m)=>{
  const al=tinta(0xaab8c0,.28,.75),ang=.55,placa=pai=>{const s=mov(pai,0,.75,0);s.g.rotation.x=ang;return s.t}
  const mo=placa(P.moldura)
  for(const z of [-.46,.46])mo.caixa(al,0,-.012,z,1.44,.07,.04,.008);for(const x of [-.7,.7])mo.caixa(al,x,-.012,0,.04,.07,.96,.008);for(const x of [-.7,.7])for(const z of [-.46,.46])cil(mo,grafite,x,.026,z,.011,.008,'y',6);mo.caixa(tinta(0xeef1f3,.6),0,-.032,0,1.36,.012,.88,.002);mo.caixa(preto,.3,-.07,-.2,.18,.05,.13,.012)
  const f=P.moldura.t;for(const x of [-.5,.5]){f.caixa(al,x,.46,-.3,.04,.92,.045,.008);f.caixa(al,x,.27,.3,.04,.54,.045,.008);cano(f,al,.012,[x,.12,.3],[x,.6,-.3]);for(const z of [-.3,.3]){f.caixa(grafite,x,.012,z,.12,.024,.12,.006);for(const d of [-.035,.035])cil(f,cromo,x+d,.03,z+d,.01,.014,'y',6)}f.em(x,.75,0,()=>f.caixa(al,0,-.072,0,.05,.03,.86,.006),ang)}
  const ce=placa(P.celulas),oct=[[-.075,-.095],[.075,-.095],[.1,-.07],[.1,.07],[.075,.095],[-.075,.095],[-.1,.07],[-.1,-.07]]
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)ce.em(-.55+i*.22,-.018,-.33+j*.22,()=>ce.placa(tinta((i*3+j*5)%4?0x1a2a80:0x25398f,.2,.45),oct,.012),pi/2)
  const co=placa(P.contatos)
  for(let j=0;j<4;j++){for(const dz of [-.045,.045])co.caixa(cromo,0,-.01,-.33+j*.22+dz,1.32,.004,.008,.001);for(let i=0;i<30;i++)co.caixa(tinta(0xbfc8ce,.35,.7),-.64+i*.044,-.011,-.33+j*.22,.0025,.002,.17,0)}co.caixa(cromo,.664,-.008,0,.018,.005,.8,.001);co.caixa(cromo,-.664,-.008,0,.018,.005,.8,.001)
  const vi=placa(P.vidro);vi.caixa(vidro(0xe1f5fe,.16),0,.022,0,1.38,.014,.9,.004);for(const [x,w] of [[-.42,.05],[-.32,.02]])vi.caixa(vidro(0xffffff,.28),x,.031,0,w,.002,.86,0,0,.45)
  const iv=P.inversor.t;iv.caixa(tinta(0xeceff1,.35,.15),.85,.16,-.3,.24,.3,.12,.025);for(let i=0;i<7;i++)iv.caixa(acoE,.978,.16,-.345+i*.015,.018,.24,.006,.001);iv.caixa(tinta(0x1c262d,.2,.3),.86,.2,-.237,.13,.07,.008,.004);iv.caixa(grafite,.85,.012,-.3,.2,.024,.1,.004);for(let i=0;i<3;i++)cil(iv,grafite,.81+i*.04,.09,-.236,.012,.01,'z',10)
  const barras=[0,1,2,3].map(i=>{const s=mov(P.inversor,.825+i*.024,.175,-.231);s.t.caixa(brilho(0x00e676,1.3),0,.024,0,.016,.048,.003,.001);return s.g}),led=mov(P.inversor,.77,.275,-.237);led.t.bola(brilho(0x00e676,1.4),0,0,0,.014)
  const fi=P.fios.t;cano(fi,rubro,.011,[.66,.81,-.15],[.66,.72,-.12],[.78,.5,-.3],[.85,.3,-.3]);cano(fi,preto,.011,[.32,.8,-.21],[.6,.4,-.34],[.8,.31,-.3]);cano(fi,preto,.011,[.85,.02,-.24],[.85,.02,.4],[-.85,.02,.4],[-.85,.6,.4]);for(const x of [-.4,0,.4])fi.caixa(ambar,x,.025,.4,.035,.035,.035,.006);for(const [x,y,z] of [[.66,.81,-.15],[.85,.31,-.3],[.85,.02,-.24]])cil(fi,grafite,x,y,z,.022,.035,'y',8)
  const la=P.lampada.t;cil(la,0x546e7a,-.85,.015,.4,.1,.03,'y',24);cil(la,aco,-.85,.3,.4,.012,.54,'y',10);cil(la,preto,-.85,.565,.4,.032,.03,'y',16);for(let i=0;i<4;i++)cil(la,latao,-.85,.585+i*.011,.4,.03,.007,'y',16);la.em(-.85,.6,.4,()=>la.torno(vidro(0xfff8d0,.3),[[.028,0],[.035,.03],[.068,.075],[.074,.11],[.055,.15],[0,.165]],{n:24}));for(const s of [-1,1])cano(la,acoE,.003,[-.85+s*.01,.6,.4],[-.85+s*.022,.69,.4])
  const brasa=mov(P.lampada,-.85,.7,.4);brasa.t.talo(brilho(0xfff2a0,2.6),Array.from({length:25},(_,i)=>[-.022+i*.044/24,.008*sn(i*pi/2),.008*cs(i*pi/2)]),.004,.004,4);const halo=mov(P.lampada,-.85,.7,.4);halo.t.bola(brilho(0xffe27a,1.6,.35),0,0,0,.05,.055,.05,{q:2})
  const nuvem=mov(m.r,0,1.24,.22);for(const [x,y,r] of [[-.12,0,.07],[0,.035,.1],[.12,0,.075],[.03,-.015,.085]])nuvem.t.bola(0xb9c6d0,x,y,0,r,r*.66,r*.7,{q:2,rugas:.08,semente:r*100})
  const raios=[0,1,2,3,4].map(i=>{const r=mov(m.r,-.4+i*.2,.76,0);cano(r.t,brilho(0xffd54f,1.4,.7),.006,[-.09,.31,.19],[0,.06,.04]);r.t.em(0,.06,.04,()=>r.t.torno(brilho(0xffd54f,1.4,.8),[[0,-.045],[.022,0],[0,0]],{n:8}),-.55,0,-.3);return r.g})
  return tc=>{const c6=((tc%6)+6)%6,entra=lim((c6-4)/.4)*(1-lim((c6-5.1)/.4)),sol=1-.85*entra
    nuvem.g.visible=c6>3.4;nuvem.g.position.x=c6>3.4?-.75+(c6-3.4)*.58:-.5;brasa.g.scale.setScalar(.7+.3*sol);halo.g.scale.setScalar(.25+.95*sol);led.g.scale.setScalar(.6+.4*sol)
    barras.forEach((b,i)=>b.scale.y=Math.max(.08,sol*(.45+.18*i)));raios.forEach((r,i)=>{r.visible=sol>.6;r.scale.setScalar(.94+.06*sn(tc*6+i*1.7))})}
}),

// Pedalando: coroa e catraca puxadas pela mesma corrente; o pedal fica sempre na horizontal.
bicicleta_por_dentro:porDentro('pneus:casca:PNEUS|quadro:estrutura:QUADRO|camara:miolo:CÂMARA DE AR|coroa:miolo:COROA E PEDAL|corrente:miolo:CORRENTE|catraca:miolo:CATRACA|rolamentos:miolo:ROLAMENTOS|freio:miolo:FREIO',(P,mov)=>{
  const RY=.345,azul=tinta(0x1e88e5,.25,.4),raios=[],de=-pi/4+.45
  const q=P.quadro.t
  for(const x of [-.5,.5]){
    const p=P.pneus.t;p.em(x,RY,0,()=>p.anel(borracha,.31,.036,{n:52,m:10,arco:TAU-.9,de}),pi/2);p.em(x,RY,0,()=>{p.anel(preto,.345,.004,{n:52,m:4,arco:TAU-.9,de});for(let i=0;i<30;i++){const a=de+i*(TAU-.9)/30;p.caixa(preto,.344*cs(a),0,.344*sn(a),.006,.05,.012,.001,0,-a)}},pi/2);for(const a of [de,de+TAU-.9])p.em(x+.31*cs(a),RY-.31*sn(a),0,()=>p.anel(CORTE,.03,.007,{n:14}),0,0,-a)
    const c=P.camara.t;c.em(x,RY,0,()=>c.anel(tinta(0xe53935,.5),.31,.023,{n:52,m:9}),pi/2);cano(c,latao,.006,[x,RY-.29,0],[x,RY-.25,0]);cil(c,preto,x,RY-.248,0,.009,.012,'y',8)
    q.em(x,RY,0,()=>q.anel(cromo,.28,.011,{n:52}),pi/2)
    const r=mov(P.quadro,x,RY,0);for(let i=0;i<16;i++){const a=i*TAU/16,s=i%2?1:-1;cano(r.t,acoE,.0025,[.03*cs(a+.6*s),.03*sn(a+.6*s),.028*s],[.275*cs(a),.275*sn(a),0])}r.t.caixa(ambar,0,.19,.008,.035,.05,.008,.002);raios.push(r.g)
    cil(q,cromo,x,RY,0,.022,.11,'z',14);for(const z of [-.045,.045])cil(q,aco,x,RY,z,.034,.008,'z',20)}
  const Rr=[-.5,RY],BB=[-.05,.3],S=[-.17,.78],H1=[.33,.8],H2=[.37,.68],F=[.5,RY]
  for(const [a,b,z] of [[BB,S,0],[S,H1,0],[BB,H2,0],[S,Rr,.04],[S,Rr,-.04],[BB,Rr,.04],[BB,Rr,-.04],[H2,F,.04],[H2,F,-.04]])cano(q,azul,z?.011:.019,[a[0],a[1],z?0:0],[(a[0]+b[0])/2,(a[1]+b[1])/2,z],[b[0],b[1],z])
  cano(q,azul,.028,[H1[0]-.008,H1[1]+.025,0],[H2[0]+.008,H2[1]-.025,0]);cil(q,azul,...BB,0,.035,.09,'z',16);cano(q,cromo,.014,[...S,0],[-.205,.88,0]);q.em(-.21,.9,0,()=>q.placa(tinta(0x26211e,.6),[[-.13,0],[-.09,.022],[0,.014],[.11,.006],[.12,-.008],[-.11,-.022]],.075))
  cano(q,cromo,.013,[...H1,0],[.31,.93,0]);cano(q,cromo,.011,[.33,.93,-.25],[.31,.94,-.1],[.31,.93,0],[.31,.94,.1],[.33,.93,.25]);for(const z of [-.23,.23])cil(q,borracha,.325,.932,z,.018,.085,'z',12);q.bola(tinta(ambar,.3,.6),.29,.965,.1,.028,.02,.028,{q:2})
  const coroa=mov(P.coroa,...BB,.06);estrela(coroa.t,tinta(0x9aa4aa,.3,.8),.098,.112,24,.009);for(let i=0;i<5;i++)coroa.t.em(0,0,.006,()=>coroa.t.caixa(preto,0,.055,0,.022,.05,.003,0),0,0,i*TAU/5);cil(coroa.t,grafite,0,0,.008,.032,.016,'z',18)
  const pedais=[]
  for(const [s,z] of [[1,.02],[-1,-.14]]){coroa.t.caixa(tinta(0x5d666c,.3,.8),0,s*.085,z,.026,.17,.014,.006);cil(coroa.t,cromo,0,s*.17,z+s*.025,.008,.05,'z',8);const p=mov(coroa,0,s*.17,z+s*.055);p.t.caixa(preto,0,0,0,.095,.026,.062,.006);for(const x of [-.035,.035])p.t.caixa(ambar,x,0,s*.032,.02,.014,.004,.001);pedais.push(p.g)}
  cil(P.coroa.t,cromo,...BB,-.02,.014,.17,'z',10)
  const cat=mov(P.catraca,-.5,RY,.06);estrela(cat.t,tinta(0xc9a44a,.3,.8),.042,.054,11,.01);cil(cat.t,grafite,0,0,.009,.018,.012,'z',12);for(let i=0;i<3;i++)cil(cat.t,preto,.028*cs(i*TAU/3),.028*sn(i*TAU/3),.007,.006,.004,'z',8)
  const volta_=[],arco=(cx,cy,r,a0,a1)=>{for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10;volta_.push([cx+r*cs(a),cy+r*sn(a)])}};arco(-.05,.3,.105,pi/2,-pi/2);arco(-.5,RY,.05,-pi/2,-pi*1.5);volta_.push(volta_[0])
  const ac=[0];for(let i=1;i<volta_.length;i++)ac.push(ac[i-1]+Math.hypot(volta_[i][0]-volta_[i-1][0],volta_[i][1]-volta_[i-1][1]))
  const total=ac.at(-1),N=Math.round(total/.022),elos=Array.from({length:N},(_,i)=>{const e=mov(P.corrente),t=e.t;for(const z of [-.008,.008])t.caixa(i%2?tinta(0x3c4348,.35,.8):tinta(0x8b959b,.3,.85),0,0,i%2?z:z*.7,.026,.012,.003,.002);cil(t,cromo,-.01,0,0,.0055,.022,'z',8);return e.g})
  const ro=P.rolamentos.t;ro.em(.5,RY,.052,()=>ro.anel(cromo,.04,.006,{n:28}),pi/2);ro.em(.5,RY,.052,()=>ro.anel(cromo,.015,.005,{n:20}),pi/2)
  const rol=mov(P.rolamentos,.5,RY,.056);for(let i=0;i<8;i++)rol.t.bola(tinta(0xf4f7f9,.1,.8),.027*cs(i*TAU/8),.027*sn(i*TAU/8),0,.0095,.0095,.0095,{q:2});rol.t.bola(ambar,.027,0,.007,.005)
  const fr=P.freio.t;for(const z of [-.033,.033]){fr.caixa(preto,-.5,RY+.28,z,.055,.022,.014,.004);cano(fr,aco,.006,[-.5,RY+.28,z*1.3],[-.485,RY+.33,z*1.6],[-.5,RY+.355,0])}cil(fr,cromo,-.5,RY+.355,0,.012,.02,'z',10);cano(fr,grafite,.006,[.34,.93,.17],[.36,.86,.05],[.05,.82,.035],[-.35,.74,.03],[-.5,.7,0]);cano(fr,cromo,.008,[.34,.93,.19],[.385,.91,.2],[.4,.87,.17])
  return tc=>{const w=2,v=w*.105/.05;coroa.g.rotation.z=-tc*w;cat.g.rotation.z=-tc*v;for(const g of raios)g.rotation.z=-tc*v;rol.g.rotation.z=-tc*v*.4;for(const p of pedais)p.rotation.z=tc*w
    elos.forEach((e,i)=>{const s=(((i*total/N+tc*w*.105)%total)+total)%total;let k=1;while(ac[k]<s&&k<ac.length-1)k++;const a=volta_[k-1],b=volta_[k],u=(s-ac[k-1])/(ac[k]-ac[k-1]||1);e.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,.06);e.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])})}
}),
}

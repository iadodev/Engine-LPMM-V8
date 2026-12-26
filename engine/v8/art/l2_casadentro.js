// V8: "por dentro" da casa. Partes, ciclo e coordenadas seguem os modelos v5, porque os fluxos do catálogo passam por elas.
import {Box3,Vector3,CatmullRomCurve3} from 'three'
import {SCENERY} from '../../../assets/scenery/kit.js'
import {pi} from '../mesh.js'
import {tinta,brilho} from './garden.js'
import {sn,cs,suave,latao,cromo,cano} from './cenario.js'
import {cobre} from './pecas.js'

const TAU=2*pi
const fase=(x,a,b,c,d)=>x<a||x>d?0:x<b?suave((x-a)/(b-a)):x<=c?1:1-suave((x-c)/(d-c))
const aco=tinta(0xb8c0c6,.35,.6),escuro=tinta(0x30363b,.5,.3),preto=tinta(0x1c1e20,.6),branco=tinta(0xf4f6f8,.22),borracha=tinta(0x26282b,.85),louca=tinta(0xf6f7f4,.14),madeira=tinta(0xa9743f,.7),vidro=tinta(0xcfeaf5,.05,0,.28),agua=tinta(0x29b6f6,.08,0,.55)
// y na base.
const bx=(t,c,w,h,d,x,y,z,r=.004)=>t.caixa(c,x,y+h/2,z,w,h,d,r)
const mangueira=(t,c,r,pts)=>t.talo(c,new CatmullRomCurve3(pts.map(p=>new Vector3(...p))).getPoints(pts.length*7).map(v=>v.toArray()),r,r,8)
const linha=(t,c,r,pts)=>{for(let i=1;i<pts.length;i++)cano(t,c,r,pts[i-1],pts[i]);for(const p of pts)t.bola(c,...p,r,r,r)}
const moldura=(t,c,w,h,x,y,z,b,e)=>{for(const k of [0,1])bx(t,c,w,b,e,x,y+k*(h-b),z);for(const s of [-1,1])bx(t,c,b,h-2*b,e,x+s*(w/2-b/2),y+b,z)}

// Partes com nome do catálogo: cada uma é um grupo que o motor esmaece; o ciclo só mexe nos filhos.
const porDentro=(id,fazer)=>m=>{
  const P={},G={},partes={},luzes=[]
  for(const s of SCENERY[id].partes){const q=m.parte(0,0,0);q.g.name='parte:'+s.nome;G[s.nome]=q;P[s.nome]=q.t}
  const mov=(pai,x=0,y=0,z=0)=>m.parte(x,y,z,G[pai]?.g??pai.g??pai)
  const acende=(pai)=>{const o=mov(pai);luzes.push(o);o.k=v=>o.g.traverse(x=>{if(x.isMesh)x.material.emissiveIntensity=v});return o}
  const ciclo=fazer(P,mov,m,acende)
  return {partes,ciclo,inicio(){
    for(const o of luzes)o.g.traverse(x=>{if(x.isMesh)x.material=x.material.clone()})
    ciclo(0);const g=m.r.parent;g.updateMatrixWorld(true)
    const caixa=new Box3(),usados=[],perto=v=>usados.reduce((n,u)=>Math.min(n,u.distanceTo(v)),Infinity),tam=caixa.setFromObject(g).getSize(new Vector3()).length()
    for(const s of SCENERY[id].partes){const obj=G[s.nome].g
      let c=caixa.setFromObject(obj).isEmpty()?new Vector3():caixa.getCenter(new Vector3()),d=perto(c)
      if(d<.12*tam)obj.traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})
      usados.push(c);partes[s.nome]={...s,obj,centro:c}}
  }}
}

export const L2_CASADENTRO={
parede_por_dentro:porDentro('parede_por_dentro',(P,mov,m,acende)=>{
  bx(P.argamassa,tinta(0xaaa397,.95),1.57,1.39,.11,0,.01,0)
  const cores=[0xc0603a,0xb5552f,0xcc6b44].map(c=>tinta(c,.85)),furo=tinta(0x5a2616,.95)
  for(let r=0;r<7;r++)for(let i=-1;i<4;i++){
    const off=r%2?.2:0,x0=Math.max(-.8+i*.4+off,-.79),x1=Math.min(-.8+i*.4+off+.38,.79),y=.01+r*.2,c=cores[(r+i+3)%3]
    if(x1-x0<=.05)continue
    bx(P.tijolo,c,x1-x0,.18,.138,(x0+x1)/2,y,0,.008)
    for(const k of [.05,.1,.15])bx(P.tijolo,tinta(0x9c4626,.9),x1-x0-.02,.008,.004,(x0+x1)/2,y+k-.004,.069,0)
    for(const [x,s] of [[x0,-1],[x1,1]])if(Math.abs(x)>.78)for(const z of [-.032,.032])for(const dy of [.03,.1])bx(P.tijolo,furo,.004,.05,.044,x+s*.001,y+dy,z,0)
  }
  const reb=tinta(0xefe2c6,.95),massa=tinta(0xd9cbaa,.95)
  bx(P.reboco,reb,1.6,1.4,.024,0,0,-.083)
  // Frente em degraus: o reboco foi quebrado no alto à esquerda para mostrar tijolo e cano.
  for(const [x0,x1,h] of [[-.8,-.55,.4],[-.55,-.2,.34],[-.2,.05,.62],[.05,.3,.8],[.3,.55,.72],[.55,.8,1.02]]){bx(P.reboco,reb,x1-x0,h,.014,(x0+x1)/2,0,.09,0);bx(P.reboco,massa,x1-x0,h+.035,.01,(x0+x1)/2,0,.076,0)}
  bx(P.reboco,tinta(0xd7ccc0,.8),1.6,.06,.014,0,0,.104)
  const T=P.tomada;bx(T,branco,.13,.13,.012,.4,.285,.104,.008);bx(T,tinta(0xe3e6e8,.3),.085,.085,.006,.4,.307,.112,.012)
  for(const [dx,dy] of [[-.02,0],[0,-.012],[.02,0]])cano(T,preto,.007,[.4+dx,.35+dy,.11],[.4+dx,.35+dy,.117])
  for(const dy of [.296,.404])cano(T,cromo,.005,[.4,dy,.108],[.4,dy,.113])
  const lar=tinta(0xff9800,.6);moldura(P.caixinha,lar,.11,.11,.4,.295,.06,.012,.05);bx(P.caixinha,tinta(0xe65100,.8),.09,.09,.006,.4,.305,.038,0)
  const cond=tinta(0xff9800,.5,0,.38);cano(P.conduite,cond,.022,[.4,1.4,.075],[.4,.4,.075]);for(let y=.45;y<1.4;y+=.045)P.conduite.anel(cond,0,0),P.conduite.em(.4,y,.075,()=>P.conduite.anel(cond,.023,.003,{n:12,m:4}))
  const fios=acende('fio');[0xe53935,0x1e88e5,0x43a047].forEach((c,i)=>{const x=.392+i*.008;linha(fios.t,brilho(c,.25),.004,[[x,1.43,.075],[x,.4,.075],[x,.36,.09]])})
  const pvc=tinta(0xa1673a,.5),luva=tinta(0x8a552e,.5),rota=[[-.8,1,.07],[-.35,1,.07],[-.3,.95,.07],[-.3,.55,.07],[-.3,.5,.11]]
  linha(P.cano,pvc,.022,rota);for(const [a,b] of [[[-.74,1,.07],[-.69,1,.07]],[[-.39,1,.07],[-.35,1,.07]],[[-.3,.95,.07],[-.3,.91,.07]],[[-.3,.59,.07],[-.3,.55,.07]]])cano(P.cano,luva,.028,a,b)
  // Torneira: canopla, corpo, bica curva e volante em cruz.
  cano(P.cano,cromo,.04,[-.3,.5,.1],[-.3,.5,.115]);linha(P.cano,cromo,.018,[[-.3,.5,.11],[-.3,.5,.16],[-.3,.47,.18],[-.3,.43,.18]]);cano(P.cano,cromo,.009,[-.3,.5,.14],[-.3,.55,.14]);for(const [dx,dz] of [[.035,0],[0,.035]])cano(P.cano,cromo,.006,[-.3-dx,.555,.14-dz],[-.3+dx,.555,.14+dz])
  return tc=>fios.k(.2+.6*(.5+.5*Math.sin(tc/2*TAU)))
}),

tijolo_por_dentro:porDentro('tijolo_por_dentro',(P,mov,m,acende)=>{
  const argila=tinta(0xc8683f,.9),face=tinta(0xd27448,.85),risco=tinta(0xa84f2c,.9),D=.4
  const A=P.paredes
  for(const [y,h] of [[0,.08],[.28,.04],[.52,.08]])bx(A,argila,.9,h,D,0,y,0,.006)
  for(const y of [.08,.32])for(const [x,w] of [[-.43,.04],[-.22,.06],[0,.06],[.22,.06],[.43,.04]])bx(A,argila,w,.2,D,x,y,0,.003)
  for(const s of [-1,1]){
    for(let x=-.39;x<.4;x+=.078)bx(A,risco,.022,.008,D-.02,x,s>0?.598:-.006,0,0)
    for(let y=.06;y<.55;y+=.078)bx(A,risco,.008,.022,D-.02,s*.45,y,0,0)
    // Na frente só sobra uma tira da face: os 8 furos ficam à mostra.
    const w=s>0?.22:.9,x=s>0?-.34:0
    bx(P.face,face,w,.6,.01,x,0,s*.205)
    for(let y=.06;y<.56;y+=.08)bx(P.face,risco,w-.04,.016,.006,x,y,s*.213,0)
  }
  for(const y of [.08,.32])for(let i=0;i<4;i++)bx(A,tinta(0x5a2616,.95),.16,.2,.006,-.33+i*.22,y,-.196,0)
  const ar=[];for(const y of [.18,.42])for(let i=0;i<4;i++){const q=mov('ar',-.33+i*.22,y,0);q.t.caixa(tinta(0xbfe3ff,.1,0,.18),0,0,0,.152,.192,D-.05,.02);for(let k=0;k<5;k++)q.t.bola(tinta(0xffffff,.2,0,.8),cs(k*2.3+i)*.045,sn(k*1.7)*.06,.1-k*.06,.008,.008,.008);ar.push(q.g)}
  const sol=acende('calor'),raios=mov(sol),c=brilho(0xff7043,.6)
  for(const x of [-.25,0,.25])raios.t.em(x,.3,.33,()=>{raios.t.caixa(c,0,-.035,0,.028,.07,.012,.003);raios.t.placa(c,[[-.04,0],[.04,0],[0,.07]],.012)},-pi/2)
  return tc=>{raios.g.position.z=-.08*suave(tc%4/2);sol.k(.5+.4*Math.sin(tc*4));ar.forEach((a,i)=>a.scale.y=1+.03*Math.sin(tc*3+i))}
}),

ar_condicionado_por_dentro:porDentro('ar_condicionado_por_dentro',(P,mov,m,acende)=>{
  bx(m.t,tinta(0xf3ead2,.95),1.2,2.2,.06,0,0,-.205);bx(m.t,tinta(0xbcae90,.9),1.2,.09,.015,0,0,-.168)
  const K=P.carcaca,cz=tinta(0xd5dbe0,.4)
  const perfil=[[.17,1.7],[.17,2],[.02,2],[-.035,1.975],[-.055,1.9],[-.05,1.78],[-.02,1.72],[.04,1.7]]
  for(const s of [-1,1])K.em(s*.445,0,0,()=>K.placa(branco,perfil,.02),0,pi/2)
  bx(K,cz,.9,.3,.008,0,1.7,-.168);bx(K,branco,.9,.012,.14,0,1.7,-.1)
  for(let x=-.42;x<.43;x+=.035)bx(K,branco,.008,.01,.19,x,1.99,-.07,0);for(const z of [-.165,-.02])bx(K,branco,.9,.016,.02,0,1.984,z)
  // Tampa frontal cortada: só o terço esquerdo, com o visor.
  bx(K,branco,.26,.2,.012,-.31,1.76,.052,.01);bx(K,branco,.26,.04,.012,-.31,1.956,.035);bx(K,preto,.07,.025,.004,-.25,1.79,.059);bx(K,brilho(0x76ff03,1),.008,.008,.003,-.23,1.799,.062,0)
  const F=P.filtro,fc=tinta(0x90a4ae,.6)
  moldura(F,fc,.84,.012,0,1.955,-.07,.006,.17);for(let x=-.4;x<.41;x+=.04)bx(F,fc,.004,.004,.16,x,1.959,-.07,0);for(let z=-.14;z<.01;z+=.025)bx(F,fc,.83,.004,.004,0,1.962,z,0)
  const S=P.serpentina
  for(let x=-.39;x<=.391;x+=.026)bx(S,aco,.004,.16,.07,x,1.79,-.115,0)
  for(const y of [1.82,1.86,1.9,1.935]){cano(S,cobre,.008,[-.42,y,-.1],[.42,y,-.1])}for(const [x,y] of [[-.42,1.82],[.42,1.86],[-.42,1.9]])mangueira(S,cobre,.008,[[x,y,-.1],[x*1.035,y+.02,-.1],[x,y+.04,-.1]])
  const ven=mov('ventilador',0,1.77,0),V=ven.t,pa=tinta(0x546e7a,.5)
  for(let i=0;i<12;i++){const a=i*TAU/12;V.em(0,0,0,()=>V.caixa(pa,0,0,.043,.74,.004,.02,.001),a)}
  for(const x of [-.375,-.19,0,.19,.375])cano(V,tinta(0x78909c,.5),.053,[x-.004,0,0],[x+.004,0,0])
  cano(P.ventilador,escuro,.04,[.38,1.77,0],[.43,1.77,0]);cano(P.ventilador,cromo,.008,[-.43,1.77,0],[.38,1.77,0])
  const al=mov('aleta',0,1.72,.05);al.t.caixa(tinta(0xeeeeee,.3),0,0,.035,.8,.008,.07,.003);for(const x of [-.3,0,.3])al.t.caixa(cz,x,-.008,.035,.01,.014,.06,.002)
  for(const x of [-.41,.41])cano(P.aleta,cz,.01,[x-.012,1.72,.05],[x+.012,1.72,.05])
  const D=P.dreno,br=tinta(0xeeeeee,.5);bx(D,br,.85,.008,.09,0,1.758,-.125);bx(D,br,.85,.022,.008,0,1.758,-.082)
  mangueira(D,br,.012,[[.38,1.755,-.12],[.38,1.71,-.12],[.42,1.65,-.15],[.45,1.45,-.15],[.45,1,-.15],[.45,.1,-.15]]);for(const y of [1.4,.8,.3])bx(D,cz,.045,.02,.015,.45,y,-.165)
  const gota=mov('dreno');gota.t.bola(agua,0,0,0,.012,.018,.012)
  return tc=>{ven.g.rotation.x=tc*12;al.g.rotation.x=.5+.35*Math.sin(tc*.8);const k=tc%2/2;gota.g.position.set(.45,.1-.08*k*k,-.15)}
}),

predio_por_dentro:porDentro('predio_por_dentro',(P,mov)=>{
  const conc=tinta(0xc2c2bd,.95),parede=tinta(0xffcc80,.9),friso=tinta(0xe0a458,.85),azul=tinta(0x1976d2,.4)
  for(let i=0;i<=4;i++){bx(P.laje,conc,1.2,.055,.9,0,i*.6,0);bx(P.laje,tinta(0x8d8d88,.9),1.2,.012,.008,0,i*.6+.022,.452,0)}
  for(const x of [-.56,.56])for(const z of [-.41,.41])bx(P.pilar,tinta(0x9e9e9a,.9),.075,2.4,.075,x,0,z)
  const F=P.fachada
  // Fachada em corte: laterais com janelas, frente só com a moldura da esquerda e peitoris.
  for(let a=0;a<4;a++){const y=a*.6+.06
    for(const s of [-1,1]){const x=s*.615,[d,zc]=s<0?[.94,0]:[.25,-.345];bx(F,parede,.02,.16,d,x,y,zc);bx(F,parede,.02,.12,d,x,y+.42,zc);for(const z of s<0?[-.4,0,.4]:[-.4,-.27])bx(F,parede,.02,.26,s<0?.14:.1,x,y+.16,z,0);for(const z of s<0?[-.2,.2]:[]){bx(F,vidro,.008,.26,.26,x,y+.16,z,0);bx(F,branco,.026,.014,.29,x,y+.15,z);bx(F,branco,.012,.26,.01,x,y+.16,z,0)}}
    bx(F,parede,.2,.54,.02,-.52,y,.47);bx(F,vidro,.12,.24,.008,-.5,y+.18,.482);moldura(F,branco,.14,.26,-.5,y+.17,.487,.012,.008)
    bx(F,friso,1.26,.03,.03,0,a*.6+.57,.472)}
  for(const s of [-1,1])bx(F,friso,.03,.06,s<0?.94:.25,s*.61,2.4,s<0?0:-.345);bx(F,friso,1.25,.06,.03,0,2.4,-.46)
  const E=P.elevador,trilho=tinta(0x757575,.5,.4)
  for(const x of [.24,.52])bx(E,trilho,.016,2.4,.022,x,.06,-.15,0);bx(E,trilho,.016,2.4,.016,.31,.06,-.34,0);bx(E,trilho,.016,2.4,.016,.45,.06,-.34,0)
  const cab=mov('elevador',.38,.06,-.15),C=cab.t,am=tinta(0xffd54f,.5)
  bx(C,am,.25,.025,.28,0,0,0);bx(C,am,.25,.025,.28,0,.375,0);bx(C,am,.25,.4,.012,0,0,-.134);for(const s of [-1,1]){bx(C,am,.012,.4,.28,s*.119,0,0);bx(C,aco,.055,.32,.008,s*.088,.025,.136);cano(C,cromo,.006,[s*.11,.16,.02],[s*.11,.16,-.11])}
  // Passageiro.
  bx(C,tinta(0x3949ab,.8),.05,.1,.03,0,.025,-.03);bx(C,tinta(0xe53935,.8),.075,.1,.04,0,.125,-.03,.012);C.bola(tinta(0xd9a066,.8),0,.26,-.03,.028,.032,.028)
  const cabo=mov('elevador',.38,.46,-.15);bx(cabo.t,preto,.009,1,.009,0,0,0,0)
  const cp=mov('elevador',.38,1.5,-.34);for(let i=0;i<6;i++)bx(cp.t,escuro,.11,.032,.03,0,i*.035,0,.002)
  const M=P.motor;bx(M,tinta(0x546e7a,.45,.3),.2,.13,.16,.33,2.46,-.27,.02);for(let x=.25;x<.42;x+=.025)bx(M,escuro,.006,.14,.17,x,2.458,-.27,0);bx(M,escuro,.34,.02,.34,.38,2.442,-.2);for(const x of [.3,.46])bx(M,trilho,.015,.26,.04,x,2.46,-.14)
  const polia=mov('motor',.38,2.7,-.15),Q=polia.t;Q.em(0,0,0,()=>{Q.anel(aco,.08,.012,{n:24,m:6})},pi/2);for(let i=0;i<5;i++){const a=i*TAU/5;cano(Q,aco,.008,[0,0,0],[cs(a)*.078,sn(a)*.078,0])}cano(Q,escuro,.02,[0,0,-.03],[0,0,.03])
  const X=P.caixa;X.torno(tinta(0x1e88e5,.4),[[0,2.46],[.205,2.46],[.232,2.75],[.245,2.755],[.245,2.775],[.235,2.78],[.2,2.8],[.06,2.825],[.055,2.845],[0,2.845]],{n:24,x:-.3})
  for(const [r,y] of [[.214,2.54],[.222,2.62],[.229,2.7]]){X.em(-.3,y,0,()=>X.anel(tinta(0x1565c0,.4),r,.006,{n:24,m:4}))}
  const B=P.bomba,vd=tinta(0x43a047,.45);bx(B,escuro,.22,.02,.16,-.4,.055,.2);cano(B,vd,.055,[-.49,.14,.2],[-.39,.14,.2]);for(let x=-.475;x<-.39;x+=.022)cano(B,tinta(0x2e7d32,.5),.064,[x,.14,.2],[x+.007,.14,.2]);cano(B,vd,.075,[-.4,.14,.23],[-.4,.14,.27]);cano(B,aco,.018,[-.4,.14,.2],[-.4,.14,.23])
  const rotor=mov('bomba',-.4,.14,.278);for(let i=0;i<5;i++)rotor.t.em(0,0,0,()=>rotor.t.caixa(tinta(0xe8f5e9,.4),.032,0,0,.05,.014,.008,.002),0,0,i*TAU/5);cano(rotor.t,cromo,.014,[0,0,-.008],[0,0,.008])
  const K=P.canos,sobe=[[-.4,.14,.2],[-.48,.2,.2],[-.48,2.5,.2],[-.32,2.62,.1]]
  linha(K,azul,.022,sobe);linha(K,azul,.022,[[-.2,2.47,-.1],[-.2,2.4,-.3],[-.2,.36,-.3]])
  for(let a=0;a<4;a++){const y=a*.6+.36;linha(K,azul,.016,[[-.2,y,-.3],[.05,y,-.3]]);cano(K,aco,.024,[-.08,y,-.3],[-.05,y,-.3]);linha(K,cromo,.009,[[.05,y,-.3],[.05,y-.04,-.27]]);cano(K,aco,.029,[-.48,y+.2,.2],[-.48,y+.24,.2])}
  const W=P.fios,am2=tinta(0xfdd835,.4);linha(W,am2,.012,[[.55,.08,.35],[.55,2.3,.35]]);bx(W,tinta(0x78909c,.4,.4),.12,.17,.04,.5,.2,.37);for(const x of [.47,.5,.53])bx(W,preto,.018,.05,.012,x,.26,.395)
  for(let a=0;a<4;a++){const y=a*.6+.5;linha(W,am2,.008,[[.55,y,.35],[.2,y,.35]]);bx(W,branco,.04,.025,.04,.2,y-.013,.35)}
  return tc=>{const y=.06+1.8*fase(tc%10,1,4.5,6,9.5);cab.g.position.y=y;cabo.g.position.y=y+.4;cabo.g.scale.y=Math.max(.01,2.7-y-.4);cp.g.position.y=1.98-y;polia.g.rotation.z=(y-.06)/.08;rotor.g.rotation.z=tc*8}
}),

micro_ondas_por_dentro:porDentro('micro_ondas_por_dentro',(P,mov,m,acende)=>{
  for(const x of [-.38,.38])for(const z of [-.24,.24])cano(m.t,borracha,.025,[x,0,z],[x,.032,z])
  const K=P.carcaca,c=tinta(0xd9dee2,.3,.35)
  bx(K,c,.9,.015,.6,0,.03,0);bx(K,c,.9,.015,.6,0,.535,0);bx(K,c,.9,.49,.015,0,.045,-.292);for(const s of [-1,1])bx(K,c,.015,.49,.6,s*.442,.045,0)
  for(let i=0;i<9;i++)for(const y of [.1,.16])bx(K,preto,.004,.035,.012,.451,y,-.2+i*.03,0)
  const D=P.porta,pt=tinta(0x263238,.25,.2)
  moldura(D,pt,.62,.48,-.13,.05,.3,.07,.022);bx(D,tinta(0x90a4ae,.05,0,.18),.49,.35,.006,-.13,.115,.302,0)
  for(let x=-.355;x<.11;x+=.07)bx(D,escuro,.002,.34,.002,x,.12,.296,0);for(let y=.14;y<.45;y+=.07)bx(D,escuro,.48,.002,.002,-.13,y,.296,0)
  cano(D,cromo,.014,[.14,.12,.345],[.14,.46,.345]);for(const y of [.14,.44])cano(D,cromo,.009,[.14,y,.31],[.14,y,.345])
  bx(D,tinta(0x37474f,.35),.24,.48,.02,.32,.05,.3);bx(D,brilho(0x76ff03,.8),.15,.045,.004,.32,.445,.312,0)
  for(let i=0;i<12;i++)bx(D,branco,.045,.03,.006,.265+(i%3)*.055,.36-Math.floor(i/3)*.045,.312,.004);cano(D,cromo,.038,[.32,.13,.31],[.32,.13,.332]);bx(D,escuro,.006,.03,.004,.32,.14,.335,0)
  const V=P.cavidade,br=tinta(0xfafafa,.3)
  bx(V,br,.58,.01,.5,-.13,.06,-.02);bx(V,br,.58,.01,.5,-.13,.47,-.02);bx(V,br,.58,.4,.01,-.13,.07,-.265);for(const x of [-.415,.155])bx(V,br,.01,.4,.5,x,.07,-.02);moldura(V,aco,.58,.42,-.13,.06,.23,.018,.008)
  const prato=mov('prato',-.13,.085,-.02),R=prato.t
  R.torno(tinta(0xe0f7fa,.05,0,.45),[[0,-.006],[.2,-.006],[.215,.012],[.205,.012],[.195,.004],[0,.004]],{n:32});R.em(0,-.01,0,()=>R.anel(escuro,.13,.006,{n:24,m:4}))
  R.torno(tinta(0xffb74d,.35),[[0,.006],[.05,.006],[.066,.13],[.07,.13],[.072,.136],[.062,.136],[.047,.014],[0,.014]],{n:20,x:.08});mangueira(R,tinta(0xffb74d,.35),.009,[[.14,.11,0],[.185,.09,0],[.135,.045,0]]);R.torno(tinta(0x8d6e63,.2,0,.8),[[0,.016],[.047,.016],[.059,.105],[0,.105]],{n:20,x:.08})
  const mol=Array.from({length:6},(_,i)=>{const q=mov(prato);q.t.bola(brilho(0x29b6f6,.5),0,0,0,.012,.012,.012);for(const s of [-1,1])q.t.bola(branco,s*.011,.008,0,.007,.007,.007);return q.g})
  const G=P.magnetron,luz=acende('magnetron')
  cano(G,cobre,.038,[.32,.24,-.1],[.32,.37,-.1]);for(let i=0;i<6;i++)bx(G,aco,.14,.005,.14,.32,.262+i*.019,-.1,0);for(const y of [.235,.37])bx(G,escuro,.11,.026,.11,.32,y,-.1);for(const s of [-1,1])bx(G,aco,.008,.17,.15,.32+s*.074,.235,-.1,0)
  cano(luz.t,brilho(0xff7043,.6),.018,[.32,.396,-.1],[.32,.425,-.1]);luz.t.disco(brilho(0xff7043,.6),.32,.43,-.1,.024,.01,12)
  moldura(P.guia,aco,.24,.06,.17,.395,-.155,.008,.01);bx(P.guia,aco,.24,.008,.12,.17,.452,-.1);bx(P.guia,aco,.24,.008,.12,.17,.395,-.1);bx(P.guia,aco,.008,.06,.12,.29,.398,-.1)
  const T=P.transformador;for(let i=0;i<8;i++)bx(T,tinta(0x6d5a50,.45,.5),.015,.12,.12,.267+i*.0152,.045,.08,.001);for(const z of [.01,.15])bx(T,tinta(0xe65100,.4,.4),.09,.075,.025,.32,.067,z,.008);bx(T,escuro,.16,.008,.14,.32,.04,.08);for(const x of [.29,.35])mangueira(T,tinta(0xd32f2f,.5),.006,[[x,.15,.08],[x,.2,.02],[x,.245,-.06]])
  const W=P.ventilador;moldura(W,escuro,.16,.16,.32,.08,-.21,.012,.035);for(const k of [-1,1])bx(W,escuro,.15,.006,.006,.32,.157+k*0,-.228,0)
  const fan=mov('ventilador',.32,.16,-.2);for(let i=0;i<5;i++)fan.t.em(0,0,0,()=>fan.t.em(.038,0,0,()=>fan.t.caixa(tinta(0x78909c,.4),0,0,0,.052,.03,.004,.002),.5),0,0,i*TAU/5);cano(fan.t,preto,.018,[0,0,-.012],[0,0,.012])
  return tc=>{prato.g.rotation.y=tc*.8;fan.g.rotation.z=tc*12;luz.k(.6+.8*(.5+.5*Math.sin(tc*10)));mol.forEach((q,i)=>q.position.set(.08+Math.cos(i)*.03+.008*Math.cos(tc*27+i),.112+.012*Math.sin(tc*30+i*2),Math.sin(i*2)*.03))}
}),

controle_remoto:porDentro('controle_remoto',(P,mov,m,acende)=>{
  const sup=tinta(0x90a4ae,.45,.3);bx(m.t,sup,.4,.04,.7,0,0,-.15,.012);cano(m.t,sup,.04,[0,.04,-.5],[0,.58,-.27]);bx(m.t,sup,.2,.06,.08,0,.04,.01,.012)
  const inc=n=>{const q=mov(n,0,.05,0);q.g.rotation.x=-.35;return q}
  const [K,B,C,L,H,I]=['carcaca','botoes','contatos','placa','chip','pilhas'].map(n=>inc(n).t)
  const ca=tinta(0x263238,.4)
  bx(K,ca,.26,1,.012,0,0,-.046,.006);for(const s of [-1,1])bx(K,ca,.014,1,.09,s*.125,0,0,.007);for(const y of [0,.986])bx(K,ca,.25,.014,.09,0,y,0,.006)
  // Frente vazada: uma grade entre os furos dos botões.
  for(const x of [-.11,-.035,.035,.11])bx(K,ca,x*x>.01?.03:.018,.5,.012,x,.15,.042,.002);for(let j=0;j<=5;j++)bx(K,ca,.24,.035,.012,0,.133+j*.1,.042,.002);bx(K,ca,.25,.14,.012,0,.005,.042);bx(K,ca,.25,.31,.012,0,.67,.042);bx(K,tinta(0x546e7a,.4),.12,.05,.004,0,.86,.05)
  let alvo
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    const x=-.07+i*.07,y=.2+j*.1,q=mov(B.q??inc('botoes'),x,y,.048),power=j===4&&i===1
    const cor=tinta(power?0xe53935:0x90a4ae,.75);cano(q.t,cor,.023,[0,0,-.012],[0,0,.012]);cano(q.t,cor,.018,[0,0,.012],[0,0,.018]);bx(q.t,branco,.018,.004,.002,0,-.002,.019,0);if(power)bx(q.t,branco,.004,.018,.002,0,-.009,.019,0);cano(q.t,preto,.011,[0,0,-.02],[0,0,-.012])
    if(j===3&&i===1)alvo=q.g
    cano(C,latao,.018,[x,y,.009],[x,y,.012]);for(const d of [-.008,0,.008])bx(C,preto,.003,.028,.002,x+d,y-.014,.013,0)
  }
  bx(L,tinta(0x2e7d32,.5),.22,.9,.008,0,.05,.005);for(const x of [-.095,-.035,.035,.095])bx(L,cobre,.004,.62,.001,x,.14,.0095,0)
  for(const [x,y] of [[-.09,.08],[.09,.08],[-.09,.91],[.09,.91]])cano(L,cromo,.008,[x,y,.008],[x,y,.012]);for(const x of [-.06,.06]){cano(L,tinta(0x1565c0,.4),.016,[x,.8,.008],[x,.8,.035]);bx(L,tinta(0xd7a86e,.6),.04,.014,.01,x,.85,.012)}
  bx(H,preto,.07,.07,.014,0,.715,.012);for(let i=0;i<6;i++){const d=-.025+i*.01;for(const s of [-1,1]){bx(H,cromo,.014,.004,.003,s*.042,.75+d,.011,0);bx(H,cromo,.004,.014,.003,d,.75+s*.042-.007,.011,0)}}cano(H,branco,.005,[-.022,.77,.019],[-.022,.77,.021])
  for(const x of [-.05,.05]){cano(I,tinta(0xffb300,.35,.3),.033,[x,.08,-.022],[x,.32,-.022]);cano(I,preto,.0335,[x,.07,-.022],[x,.13,-.022]);cano(I,cromo,.012,[x,.32,-.022],[x,.335,-.022]);mangueira(I,aco,.004,Array.from({length:22},(_,k)=>[x+cs(k*pi/3)*.018,.045+k*.0012,-.022+sn(k*pi/3)*.018]))}
  const W=inc('led').t,lz=acende(inc('led'))
  lz.t.torno(brilho(0xff5252,1),[[0,.985],[.026,.985],[.026,.992],[.022,1],[.021,1.015],[.015,1.028],[0,1.033]],{n:16});for(const x of [-.01,.01])cano(W,aco,.003,[x,.92,0],[x,.99,0])
  return tc=>{const k=fase(tc%3,.5,.6,1.1,1.2);alvo.position.z=.048-.016*k;lz.k(k>.5&&Math.floor(tc*14)%2?2.5:.1)}
}),

quadro_luz(m,p){
  const A=p.altura,{t}=m,cx=tinta(0xaab4ba,.45,.35),miolo=tinta(0xdde2e5,.5)
  bx(t,cx,.5,.6,.012,0,A-.3,-.054);for(const s of [-1,1]){bx(t,cx,.014,.6,.12,s*.243,A-.3,0);bx(t,cx,.472,.014,.12,0,s>0?A+.286:A-.3,0)}
  bx(t,miolo,.44,.54,.012,0,A-.27,.008)
  for(const x of [-.212,.212])for(const y of [-.25,.25]){cano(t,cromo,.009,[x,A+y,.014],[x,A+y,.02]);bx(t,escuro,.012,.002,.002,x,A+y-.001,.021,0)}
  // Trilhos, disjuntores com etiqueta, geral, fios e eletroduto.
  for(const y of [.08,-.12])bx(t,aco,.42,.034,.01,0,A+y-.017,.019)
  for(const [s,c] of [[-1,0xd32f2f],[0,0x212121],[1,0x1e88e5]]){mangueira(t,tinta(c,.5),.008,[[s*.03,A+.42,0],[s*.03,A+.29,.01],[s*.035,A+.22,.03]])}
  cano(t,tinta(0x9e9e9e,.6),.05,[0,A+.3,-.01],[0,A+.44,-.01])
  bx(t,branco,.11,.075,.045,0,A+.17,.035,.008);bx(t,tinta(0xd32f2f,.4),.075,.028,.02,0,A+.19,.065)
  for(let i=0;i<8;i++){const x=-.15+(i%4)*.1,y=A+(i<4?.08:-.12)
    bx(t,branco,.066,.13,.044,x,y-.065,.035,.006);bx(t,tinta(0xeceff1,.3),.05,.07,.014,x,y-.035,.062);bx(t,tinta(0xfdd835,.6),.05,.016,.002,x,y-.095,.058,0)
    for(const dy of [-.05,.05])cano(t,cromo,.007,[x,y+dy,.055],[x,y+dy,.059])
    mangueira(t,tinta([0xd32f2f,0x212121,0x8d5a3b,0x1e88e5][i%4],.5),.006,[[x,y-.065,.03],[x,y-.09,.022],[x*.9+(i%4<2?-.03:.03),y-.11,.018]])}
  bx(t,latao,.3,.02,.02,0,A-.262,.02);for(let x=-.12;x<.13;x+=.03)cano(t,cromo,.005,[x,A-.252,.03],[x,A-.252,.034])
  const teclas=Array.from({length:8},(_,i)=>{const x=-.15+(i%4)*.1,y=A+(i<4?.08:-.12),a=m.parte(x,y,.066),v=m.parte(x,y-.052,.062),r=m.parte(x,y-.052,.062)
    bx(a.t,preto,.028,.022,.035,0,-.011,.014,.004);bx(v.t,brilho(0x43a047,.5),.03,.012,.004,0,-.006,0,0);bx(r.t,brilho(0xe53935,.5),.03,.012,.004,0,-.006,0,0);return [a.g,v.g,r.g]})
  const set=q=>teclas.forEach(([a,v,r],i)=>{const on=i/8<Math.max(0,Math.min(1,q));a.rotation.x=on?-.55:.55;v.visible=on;r.visible=!on})
  return {mexem:teclas.flat(),setProgress:set,inicio:()=>set(p.progress)}
},

casa_corte(m,p){
  const {t}=m,W=8,D=5,H=3,par=tinta(0xf1e6d0,.95),laje=tinta(0xc9bfb8,.9),conc=tinta(0xb4b4b0,.95),bege=tinta(0xd7ccc8,.8),F=-D/2+.1
  bx(t,conc,W,.2,D,0,0,0,.02);bx(t,par,W,H*2,.2,0,.2,-D/2,.02);for(const s of [-1,1])bx(t,par,.2,H*2,D,s*W/2,.2,0,.02)
  bx(t,laje,W,.2,D,0,H+.2,0,.02);for(const y of [.2,H+.4])bx(t,par,.15,H-(y>1?.2:0),D,0,y,0,.01)
  // Pisos: tábuas na sala e no quarto, ladrilhos na cozinha e no banheiro.
  for(const [s,y,c1,c2,lad] of [[-1,.2,0xb98a56,0xa87a48],[1,.2,0xcfe8ec,0xb7d8de,1],[-1,H+.4,0x9c7fb0,0x8e72a2],[1,H+.4,0xa9d6e5,0x8fc4d6,1]]){
    const cores=[tinta(c1,.7),tinta(c2,.7)],x0=s*2,nz=lad?8:12
    for(let i=0;i<(lad?6:1);i++)for(let j=0;j<nz;j++){const w=lad?3.7/6:3.7;bx(t,cores[(i+j)%2],w-.012,.02,4.7/nz-.012,x0-1.85+w*(i+.5),y,-2.35+4.7/nz*(j+.5),0)}}
  const janela=(x,y)=>{bx(t,tinta(0x9fd3f2,.1),1.1,.9,.02,x,y,F+.01);moldura(t,branco,1.2,1,x,y-.05,F+.04,.07,.04);bx(t,branco,.05,.9,.04,x,y,F+.04);bx(t,branco,1.3,.06,.12,x,y-.1,F+.06)}
  janela(-3,1.5);janela(2,2.1);janela(-.9,H+1.5);janela(1,H+1.7)
  // Sala: sofá, TV no rack e luminária.
  const sofa=tinta(0x5c6bc0,.9),alm=tinta(0x7986cb,.9)
  bx(t,sofa,1.9,.25,.8,-2,.3,-1.2,.06);bx(t,sofa,1.9,.6,.22,-2,.45,-1.55,.08);for(const s of [-1,1]){bx(t,sofa,.22,.45,.82,-2+s*.95,.35,-1.2,.08);bx(t,alm,.8,.16,.6,-2+s*.42,.55,-1.12,.07);for(const z of [-.3,.3])cano(t,madeira,.035,[-2+s*.85,.22,-1.2+z],[-2+s*.85,.32,-1.2+z])}
  bx(t,madeira,1.4,.4,.4,-2,.22,F+.22,.02);bx(t,preto,1.25,.72,.05,-2,.95,F+.04,.015);bx(t,tinta(0x37474f,.1),1.15,.62,.008,-2,1,F+.07,0);bx(t,preto,.16,.34,.04,-2,.62,F+.05)
  bx(t,tinta(0xc62828,.95),1.7,.012,1.1,-2,.22,.1,.004);bx(t,madeira,.8,.05,.45,-2,.55,.05,.02);for(const x of [-2.33,-1.67])for(const z of [-.12,.22])cano(t,escuro,.022,[x,.22,z],[x,.55,z])
  // Cozinha: geladeira, balcão com pia e fogão.
  const inox=tinta(0xeceff1,.25,.25),gx=3.2
  bx(t,inox,.8,1.75,.65,gx,.22,-1.7,.05);bx(t,escuro,.79,.012,.01,gx,1.35,-1.372,0);for(const y of [.75,1.45])cano(t,cromo,.018,[gx-.3,y,-1.34],[gx-.3,y+.35,-1.34])
  bx(t,madeira,1.6,.8,.6,1.6,.22,-1.8,.01);bx(t,tinta(0x546e7a,.3,.2),1.66,.06,.66,1.6,1.02,-1.8,.01);for(const x of [1.07,1.6,2.13]){bx(t,tinta(0xbd8a52,.6),.48,.68,.02,x,.28,-1.49);bx(t,cromo,.16,.025,.025,x,.84,-1.465)}
  bx(t,aco,.45,.02,.36,1.2,1.075,-1.8);bx(t,escuro,.36,.006,.28,1.2,1.095,-1.8,0);linha(t,cromo,.022,[[1.2,1.08,-2.03],[1.2,1.38,-2.03],[1.2,1.38,-1.86],[1.2,1.3,-1.86]])
  for(const x of [1.82,2.18])for(const z of [-1.95,-1.65])t.em(x,1.09,z,()=>t.anel(preto,.09,.016,{n:16,m:5}));t.torno(tinta(0xc62828,.3,.3),[[0,1.1],[.14,1.1],[.15,1.26],[.13,1.27],[0,1.3]],{n:18,x:1.82,z:-1.65})
  bx(t,branco,1.6,.6,.33,1.6,2.0,F+.17,.02);bx(t,escuro,.012,.56,.004,1.6,2.02,F+.34,0)
  // Quarto: cama, criado-mudo e guarda-roupa.
  const q=H+.42
  bx(t,madeira,1.7,.3,2.1,-2,q,-1.25,.03);bx(t,madeira,1.75,1,.12,-2,q,F+.08,.04);bx(t,branco,1.6,.2,2,-2,q+.3,-1.22,.07);bx(t,tinta(0x42a5f5,.9),1.64,.06,1.3,-2,q+.48,-.88,.03);for(const x of [-2.4,-1.6])bx(t,branco,.6,.14,.4,x,q+.5,-2,.07)
  bx(t,madeira,.45,.5,.4,-.8,q,-2.1,.02);bx(t,cromo,.12,.025,.02,-.8,q+.35,-1.89);t.torno(brilho(0xffe082,.6),[[.14,q+.72],[.09,q+.95],[.08,q+.95],[.13,q+.72]],{n:14,x:-.8,z:-2.1});cano(t,latao,.015,[-.8,q+.5,-2.1],[-.8,q+.82,-2.1])
  bx(t,madeira,.6,2,1,-3.6,q,-.6,.02);for(const z of [-.85,-.35]){bx(t,tinta(0xbd8a52,.6),.02,1.9,.47,-3.29,q+.05,z);bx(t,cromo,.02,.3,.025,-3.27,q+.9,z+(z<-.6?.18:-.18))}
  // Banheiro: vaso, pia com espelho e box com chuveiro.
  t.torno(louca,[[0,q],[.13,q],[.11,q+.15],[.21,q+.38],[.22,q+.42],[.17,q+.42],[.1,q+.28],[0,q+.26]],{n:22,x:1.2,z:-1.6});t.em(1.2,q+.43,-1.6,()=>t.anel(branco,.19,.035,{n:22,m:6}));bx(t,louca,.44,.45,.18,1.2,q+.35,-1.96,.04);bx(t,cromo,.07,.025,.07,1.2,q+.8,-1.96)
  bx(t,louca,.7,.14,.46,2.2,q+.7,-2.05,.06);bx(t,escuro,.4,.006,.24,2.2,q+.84,-2.03,0);cano(t,louca,.08,[2.2,q,-2.12],[2.2,q+.7,-2.12]);linha(t,cromo,.02,[[2.2,q+.84,-2.22],[2.2,q+1,-2.22],[2.2,q+1,-2.1]]);bx(t,tinta(0xcfe8ff,.03,.6),.6,.75,.02,2.2,q+1.15,F+.03);moldura(t,madeira,.66,.81,2.2,q+1.12,F+.045,.035,.02)
  bx(t,louca,1,.09,1,3.35,q,-1.85,.02);bx(t,vidro,.02,1.9,1,2.85,q+.09,-1.85,0);for(const z of [-2.33,-1.35])bx(t,cromo,.035,1.95,.035,2.85,q+.09,z);linha(t,cromo,.02,[[3.5,q+1.95,F],[3.5,q+1.95,-1.95]]);t.disco(cromo,3.5,q+1.93,-1.92,.1,.035,16)
  // Escada com corrimão.
  for(let i=0;i<8;i++){const y=.2+i*(H/8),z=D/2-.4-i*.35;bx(t,tinta(0x8d6e63,.7),1,.07,.38,.6,y+.3,z,.01);bx(t,bege,1,.3,.03,.6,y,z+.16);cano(t,escuro,.015,[1.07,y+.37,z],[1.07,y+1.2,z])}
  cano(t,madeira,.035,[1.07,1.4,D/2-.4],[1.07,.2+7*(H/8)+1.2,D/2-.4-7*.35])
  // Telhado em duas águas aberto na frente, com fileiras de telhas.
  const telha=[tinta(0xc8593a,.8),tinta(0xb24a30,.8)],Y=H*2+.2,a=Math.atan2(2.2,W/2+.3),L=Math.hypot(2.2,W/2+.3)
  t.em(0,Y,-D/2,()=>t.placa(par,[[-W/2,0],[W/2,0],[0,2.05]],.16))
  for(const s of [-1,1])t.em(s*(W/2+.3)/2,Y+1.1,0,()=>{t.caixa(telha[1],0,0,0,L,.08,D+.4,.01);for(let i=0;i<9;i++)for(let j=0;j<18;j++)t.caixa(telha[(i+j)%2],-L/2+L/9*(i+.5),.055,-D/2-.2+(D+.4)/18*(j+.5),L/9-.02,.04,(D+.4)/18-.07,.012)},0,0,-s*a)
  cano(t,telha[1],.11,[0,Y+2.25,-D/2-.25],[0,Y+2.25,D/2+.25]);for(const z of [D/2,0]){bx(t,madeira,W,.14,.14,0,Y,z);cano(t,madeira,.06,[0,Y,z],[0,Y+2.1,z])}
  // canoReal: cano contínuo com curvas; sem ele, trechos retos.
  const perto=(a,b)=>{const d=Math.hypot(...a.map((v,i)=>b[i]-v)),k=Math.min(.18,d/3)/d;return a.map((v,i)=>v+(b[i]-v)*k)}
  const tubo=(c,r,pts)=>{if(!p.canoReal)return linha(t,c,r,pts);const q=[pts[0]];for(let i=1;i<pts.length-1;i++){const e=perto(pts[i],pts[i-1]),s=perto(pts[i],pts[i+1]);for(let k=0;k<=5;k++){const u=k/5;q.push(e.map((v,j)=>(1-u)**2*v+2*u*(1-u)*pts[i][j]+u*u*s[j]))}}q.push(pts.at(-1));t.talo(c,q,r,r,8)}
  if(p.canos){const az=tinta(0x1e88e5,.4),z=-D/2+.2
    for(const r of [[[W/2-.3,H*2+.6,z],[W/2-.3,.4,z],[W/4-.4,.4,z],[W/4-.4,1,z]],[[W/2-.3,H+.6,z],[W/4+.9,H+.6,z]]]){tubo(az,.05,r);for(const v of r)t.bola(tinta(0x1565c0,.4),...v,.068,.068,.068)}}
  if(p.fios){const am=tinta(0xfdd835,.4),z=-D/2+.15
    for(const r of [[[-W/2+.3,H*2+.1,z],[-W/2+.3,1.2,z],[-W/4,1.2,z]],[[-W/2+.3,H*2,z],[W/4,H*2,z]]]){tubo(am,.025,r);const [x,y]=r.at(-1);bx(t,branco,.14,.14,.05,x,y-.07,z,.01)}
    bx(t,escuro,.3,.4,.08,-W/2+.3,H-.6,z-.01)}
}
}

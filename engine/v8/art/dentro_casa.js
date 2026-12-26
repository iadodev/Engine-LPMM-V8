// V8: objetos da casa "por dentro". Partes, ciclo e medidas seguem assets/scenery/v5_por_dentro.js, porque os fluxos
// do catálogo (água, corrente, gás) passam pelas mesmas coordenadas.
import {Box3,Vector3,CatmullRomCurve3} from 'three'
import {SCENERY} from '../../../assets/scenery/kit.js'
import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {sn,cs,suave,preto,latao,cromo,cano,sorteio} from './cenario.js'
import {cobre} from './pecas.js'

const TAU=2*pi
const fase=(x,a,b,c,d)=>x<a||x>d?0:x<b?suave((x-a)/(b-a)):x<=c?1:1-suave((x-c)/(d-c))
const aco=tinta(0xb8c0c6,.35,.6),escuro=tinta(0x30363b,.5,.3),branco=tinta(0xf4f6f8,.22),louca=tinta(0xf6f7f4,.14),borracha=tinta(0x26282b,.85),pvc=tinta(0xa1673a,.55),agua=tinta(0x29b6f6,.08,0,.5),vidraca=tinta(0xcfeaf5,.05,0,.3)
// y na base, como no modelo antigo (t.caixa centraliza).
const bx=(t,c,w,h,d,x,y,z,r)=>t.caixa(c,x,y+h/2,z,w,h,d,r)
const curva=(pts,n=pts.length*6)=>new CatmullRomCurve3(pts.map(p=>new Vector3(...p))).getPoints(n).map(v=>v.toArray())
const mangueira=(t,c,r,pts,n)=>t.talo(c,curva(pts,n),r,r,8)
// Anéis ao longo de um cano: luvas, braçadeiras e a sanfona das mangueiras.
const luvas=(t,c,r,pts)=>{for(const [p,q] of pts)t.talo(c,[p,p.map((v,i)=>v+(q[i]-v)*.035)],r,r,10)}
const parafuso=(t,x,y,z,r=.008)=>{cano(t,cromo,r,[x,y,z],[x,y,z+r*.7]);t.caixa(escuro,x,y,z+r*.75,r*1.3,r*.25,r*.15,0)}
// Parede curva com espessura, por anéis [y, rx, rz, z]; a0 e a1 abrem o corte e q<1 deixa a planta quadrada de canto redondo.
function casco(t,c,corte,aneis,e,{x=0,z=0,a0=0,a1=TAU,n=28,q=1}={}){
  const P=(i,j,d)=>{const a=a0+(a1-a0)*i/n,[y,rx,rz,dz=0]=aneis[j],C=cs(a),S=sn(a);return [x+Math.sign(C)*Math.abs(C)**q*(rx-d),y,z+dz+Math.sign(S)*Math.abs(S)**q*(rz-d)]}
  const face=(k,a,b,d,f)=>{t.tri(k,a,b,d,1);t.tri(k,a,d,f,1)}
  for(let i=0;i<n;i++){
    for(let j=0;j<aneis.length-1;j++)for(const d of [0,e])face(c,P(i,j,d),P(i+1,j,d),P(i+1,j+1,d),P(i,j+1,d))
    for(const j of [0,aneis.length-1])face(corte,P(i,j,0),P(i+1,j,0),P(i+1,j,e),P(i,j,e))
  }
  if(a1-a0<TAU-.01)for(let j=0;j<aneis.length-1;j++)for(const i of [0,n])face(corte,P(i,j,0),P(i,j+1,0),P(i,j+1,e),P(i,j,e))
}
// Serpentina em vaivém (a mesma ordem de pontos dos fluxos), trecho a trecho para cada um ter a sua cor.
const serpentina=(t,cor,r,x0,x1,y0,y1,n,z)=>{
  let ant=null
  for(let i=0;i<=n;i++){
    const y=y0+(y1-y0)*i/n,a=[i%2?x1:x0,y,z],b=[i%2?x0:x1,y,z],c=cor(i/n)
    if(ant)t.talo(c,Array.from({length:7},(_,k)=>{const u=k/6,s=Math.sign(a[0]);return [a[0]+s*sn(u*pi)*.025,ant[1]+(y-ant[1])*u,z]}),r,r,7)
    cano(t,c,r,a,b);ant=b
  }
}

// Monta as partes com nome do catálogo. fazer(P, novo, m) devolve ciclo(tc); P.nome é o tecelão da parte,
// novo(pai,x,y,z) abre um pivô móvel (o grupo da parte pertence ao verbo "camadas") e novo.acende separa o material.
const dentro=(id,fazer)=>(m)=>{
  const lista=SCENERY[id].partes,G={},P={},partes={},luzes=[]
  for(const q of lista){const o=m.parte(0,0,0);o.g.name='parte:'+q.nome;G[q.nome]=o.g;P[q.nome]=o.t}
  const novo=(pai,x=0,y=0,z=0)=>m.parte(x,y,z,G[pai]??pai)
  novo.acende=(o,prep)=>luzes.push([o,prep])
  const ciclo=fazer(P,novo,m)
  return {partes,ciclo,inicio(){
    // Depois da fusão: quem muda de brilho ganha material próprio.
    for(const [o,prep] of luzes)o.g.traverse(x=>{if(x.isMesh){x.material=x.material.clone();prep?.(x.material)}})
    ciclo(0)
    const g=m.r.parent,caixa=new Box3(),usados=[]
    g.updateMatrixWorld(true)
    const tam=caixa.setFromObject(g).getSize(new Vector3()).length(),perto=v=>usados.reduce((n,u)=>Math.min(n,u.distanceTo(v)),Infinity)
    for(const q of lista){
      caixa.setFromObject(G[q.nome])
      let c=caixa.isEmpty()?new Vector3():caixa.getCenter(new Vector3())
      if(perto(c)<.12*tam){let d=perto(c);G[q.nome].traverse(o=>{if(!o.isMesh)return;const v=caixa.setFromObject(o).getCenter(new Vector3());if(perto(v)>d){d=perto(v);c=v}})}
      usados.push(c);partes[q.nome]={...q,obj:G[q.nome],centro:c}
    }
  }}
}
const acesos=o=>{const l=[];o.g.traverse(x=>{if(x.isMesh)l.push(x.material)});return l}
const acender=(o,k)=>{for(const mat of acesos(o))mat.emissiveIntensity=k}

export const DENTRO_CASA={
  // Vaso com caixa acoplada: o botão levanta a comporta, a água desce pelo aro e pelo sifão; a boia abre a entrada.
  descarga:dentro('descarga',(P,novo)=>{
    const corte=tinta(0xd5dad8,.5)
    // Caixa de louça em corte na frente: boia, comporta e válvula à vista.
    casco(P.caixa,louca,corte,[[.42,.222,.108],[.46,.232,.116],[.82,.235,.118]],.022,{z:-.245,q:.28,n:40,a0:2.04,a1:TAU+.2})
    bx(P.caixa,louca,.44,.025,.21,0,.42,-.245,.008);bx(P.caixa,louca,.5,.045,.25,0,.82,-.245,.014)
    for(const s of [-1,1]){cano(P.caixa,latao,.012,[s*.12,.4,-.245],[s*.12,.45,-.245]);P.caixa.disco(borracha,s*.12,.445,-.245,.024,.008,10)}
    const botao=novo('botao',0,.862,-.245);P.botao.disco(cromo,0,.862,-.245,.055,.012,20);botao.t.disco(cromo,0,0,0,.038,.018,20);botao.t.disco(tinta(0x9aa4ab,.3,.6),0,.018,0,.02,.004,14)
    const corrente=novo('botao',0,.845,-.245);for(let i=0;i<14;i++)corrente.t.anel(aco,.006,.0022,{n:8,m:4}),corrente.t.em(0,-i*.027-.01,0,()=>corrente.t.anel(aco,.008,.0025,{n:8,m:4}),i%2?pi/2:0,0,i%2?0:pi/2)
    // Vaso em corte: a fatia da frente à direita mostra o sifão e o selo d'água.
    const A={z:.06,a0:1.7,a1:TAU+.15}
    casco(P.vaso,louca,corte,[[.1,.12,.14,-.04],[.2,.155,.19,-.02],[.3,.185,.23,0],[.425,.212,.262,0]],.028,A)
    casco(P.vaso,louca,corte,[[0,.135,.19,-.08],[.04,.12,.175,-.08],[.1,.11,.15,-.08]],.03,{...A,z:.06})
    casco(P.vaso,branco,corte,[[.425,.222,.272],[.448,.222,.272]],.06,{z:.06})
    for(let i=0;i<9;i++){const a=2+i*.48;P.vaso.bola(escuro,cs(a)*.175,.398,.06+sn(a)*.218,.008,.006,.008)}
    bx(P.vaso,louca,.3,.045,.13,0,.378,-.19,.012);bx(P.vaso,louca,.12,.14,.07,-.09,.24,-.19,.02)
    for(const s of [-1,1]){P.vaso.bola(cromo,s*.11,.03,-.02,.014,.018,.014);bx(P.vaso,branco,.07,.012,.05,s*.07,.452,-.17,.004);cano(P.vaso,branco,.01,[s*.1,.462,-.17],[s*.045,.462,-.17])}
    // Água da caixa.
    const nivel=novo('agua',0,.45,-.245);bx(nivel.t,agua,.4,.3,.17,0,0,0,.004)
    // Saída: assento, tubo ladrão e a comporta vermelha na dobradiça.
    const V=P.vedante;V.torno(tinta(0x455a64,.5),[[.035,.435],[.062,.438],[.062,.462],[.045,.466],[.035,.45],[.035,.435]],{n:18,z:-.245})
    V.torno(tinta(0x8fa0aa,.5),[[.018,.445],[.022,.445],[.022,.735],[.028,.745],[.016,.745],[.016,.445]],{n:12,x:.09,z:-.245});cano(V,tinta(0x8fa0aa,.5),.02,[.09,.45,-.245],[.04,.445,-.245])
    for(const s of [-1,1])cano(V,escuro,.006,[s*.035,.465,-.31],[s*.02,.465,-.295])
    const comporta=novo('vedante',0,.465,-.3);comporta.t.disco(tinta(0xe53935,.6),0,0,.055,.056,.014,18);comporta.t.disco(tinta(0xb71c1c,.6),0,.014,.055,.03,.012,14);bx(comporta.t,tinta(0xb71c1c,.6),.04,.01,.045,0,.002,.012,.002)
    // Válvula de entrada: torre, cabeçote, registro de parede e mangueira trançada.
    const E=P.valvula,verde=tinta(0x2e9e4f,.4);cano(E,verde,.022,[-.15,.45,-.245],[-.15,.75,-.245]);for(const y of [.47,.62])E.disco(tom(0x2e9e4f,.75),-.15,y,-.245,.032,.025,12)
    bx(E,tinta(0x1f7a3a,.4),.075,.055,.065,-.15,.73,-.245,.014);cano(E,verde,.01,[-.12,.74,-.215],[-.1,.7,-.22]);E.disco(branco,-.15,.405,-.245,.03,.02,8)
    const rota=[[-.15,.45,-.245],[-.15,.3,-.248],[-.15,.2,-.26],[-.15,.155,-.34],[-.15,.15,-.44]];mangueira(E,aco,.014,rota,28)
    for(const p of curva(rota,22).slice(1,-1))E.bola(cromo,...p,.0165,.006,.0165)
    cano(E,cromo,.024,[-.15,.15,-.39],[-.15,.15,-.42]);E.disco(cromo,-.15,.15,-.405,.01,.05,8);bx(E,tinta(0x1565c0,.4),.05,.014,.016,-.15,.2,-.405,.003);cano(E,cromo,.045,[-.15,.15,-.438],[-.15,.15,-.45])
    // Boia no braço de latão.
    const braco=novo('boia',-.15,.76,-.245);cano(braco.t,latao,.007,[0,0,0],[.21,-.008,0]);braco.t.bola(tinta(0xff8f00,.35),.22,-.01,0,.046,.046,.046,{q:2});braco.t.anel(tom(0xff8f00,.7),.046,.003,{n:20,m:4});P.boia.disco(latao,-.15,.752,-.245,.014,.02,8)
    // Sifão vitrificado e selo d'água.
    const S=[[0,.2,.08],[0,.1,0],[0,.16,-.08],[0,.27,-.11],[0,.17,-.15],[0,.02,-.15]];mangueira(P.sifao,tinta(0x8fb4c9,.2,0,.72),.036,S,36);luvas(P.sifao,louca,.046,[[[0,.02,-.15],[0,.2,-.15]]])
    const selo=novo('selo',0,.24,.06);selo.t.bola(tinta(0x4fc3f7,.08,0,.75),0,0,0,.148,.012,.18,{q:2});const onda=novo(selo.g);onda.t.anel(tinta(0xd8f4ff,.2,0,.8),.07,.004,{n:24,m:4})
    return tc=>{const c=tc%6
      botao.g.position.y=.862-.012*fase(c,0,.15,.3,.5)
      const abre=fase(c,.3,.6,2.2,2.5);comporta.g.rotation.x=-1.1*abre;corrente.g.scale.y=1-.13*abre
      const k=c<.5?1:c<2.3?1-.85*suave((c-.5)/1.8):c<2.6?.15:Math.min(1,.15+.85*(c-2.6)/3.1)
      nivel.g.scale.y=Math.max(.03,k);braco.g.rotation.z=-(1-k)*.75
      const sobe=fase(c,.6,1,2,2.6);selo.g.position.y=.24+.04*sobe;onda.g.position.y=.013;onda.g.scale.setScalar(.6+.9*((tc*.8)%1)*(.3+sobe))}
  }),

  // Chuveiro elétrico: a água empurra o diafragma, os contatos fecham e a resistência esquenta a câmara de baixo.
  chuveiro_eletrico:dentro('chuveiro_eletrico',(P,novo,m)=>{
    // Parede azulejada (fica fora das partes: é o fundo).
    bx(m.t,tinta(0xd8dcd8,.9),.7,1.05,.035,0,0,-.323,.004)
    for(let i=0;i<5;i++)for(let j=0;j<7;j++)bx(m.t,tinta((i+j)%3?0xb3e5fc:0xa6dcf5,.18),.134,.144,.008,-.28+i*.14,.003+j*.15,-.302,.003)
    const C=P.cano,braco=[[0,.88,-.3],[0,.88,-.14],[0,.865,-.05],[0,.83,-.005],[0,.73,0]];mangueira(C,cromo,.022,braco,32)
    cano(C,cromo,.06,[0,.88,-.3],[0,.88,-.282]);cano(C,cromo,.042,[0,.88,-.282],[0,.88,-.268]);luvas(C,aco,.03,[[[0,.775,0],[0,.73,0]],[[0,.88,-.23],[0,.88,-.1]]])
    const K=P.carcaca,abs=branco,corte=tinta(0xcfd6da,.5)
    casco(K,abs,corte,[[.606,.162,.162],[.675,.162,.162],[.712,.135,.135],[.738,.055,.055]],.016)
    K.torno(tinta(0x1e88e5,.3),[[.164,.626],[.168,.632],[.164,.646]],{n:28});K.disco(cromo,0,.734,0,.042,.022,8)
    bx(K,tinta(0x9aa4ab,.35,.5),.07,.026,.04,0,.64,.163,.006);bx(K,tinta(0xe53935,.4),.022,.03,.02,.016,.638,.186,.004)
    for(const s of [-1,1])parafuso(K,s*.11,.625,.114,.008)
    // Câmara de baixo e espalhador furado.
    const E=P.crivo,cz=tinta(0xdfe3e6,.3,.25)
    casco(E,cz,corte,[[.53,.172,.172],[.606,.166,.166]],.014)
    E.torno(cz,[[0,.482],[.183,.482],[.2,.497],[.174,.534],[.158,.534],[.178,.5],[0,.502]],{n:32})
    for(let k=1;k<4;k++)for(let i=0;i<k*8;i++){const a=i*TAU/(k*8)+k;E.disco(escuro,cs(a)*k*.046,.478,sn(a)*k*.046,.0085,.004,8)}
    // Resistência de níquel-cromo em suportes de cerâmica.
    const res=novo('resistencia'),mola=(y0,y1,r)=>Array.from({length:97},(_,i)=>{const a=i/96*4*TAU,w=1+.09*sn(i*2.4);return [r*w*cs(a),y0+(y1-y0)*i/96,r*w*sn(a)]})
    res.t.talo(tinta(0x9a8f86,.35,.7),mola(.56,.66,.07),.0085,.0085,6);res.t.talo(tinta(0x9a8f86,.35,.7),mola(.525,.575,.115),.006,.006,6)
    for(let i=0;i<3;i++){const a=i*TAU/3+.5;cano(P.resistencia,tinta(0xefe6d2,.6),.01,[cs(a)*.092,.515,sn(a)*.092],[cs(a)*.092,.668,sn(a)*.092])}
    for(const s of [-1,1])cano(P.resistencia,latao,.007,[s*.07,.66,0],[s*.05,.705,0])
    novo.acende(res,mat=>mat.emissive.set(0xff5a14))
    // Diafragma de borracha com as duas lâminas de cobre; a mola o devolve quando a água para.
    const dia=novo('diafragma',0,.68,0),D=dia.t
    D.torno(borracha,[[0,-.008],[.085,-.008],[.104,-.002],[.112,.006],[.088,.004],[0,.006]],{n:26});D.disco(tinta(0x546e7a,.4),0,.006,0,.042,.006,18)
    for(const s of [-1,1]){bx(D,cobre,.028,.011,.03,s*.05,.008,0,.002);D.bola(latao,s*.05,.02,0,.008,.004,.008)}
    cano(D,cobre,.004,[-.05,.012,.014],[.05,.012,.014])
    const molaD=novo('diafragma',0,.62,0);molaD.t.talo(aco,Array.from({length:49},(_,i)=>[.022*cs(i*pi/6),i*.0011,.022*sn(i*pi/6)]),.0028,.0028,5)
    for(const s of [-1,1]){bx(P.contato,cobre,.026,.012,.028,s*.05,.705,0,.002);bx(P.contato,escuro,.03,.014,.035,s*.052,.717,-.004,.003);P.contato.bola(cromo,s*.052,.734,-.004,.008,.005,.008)}
    // Fios que saem da parede: fase (vermelho), neutro (preto) e terra (verde).
    for(const [s,c] of [[-1,0xd32f2f],[1,0x212121]]){const r=[[s*.04,.98,-.3],[s*.047,.94,-.22],[s*.05,.9,-.15],[s*.05,.75,0],[s*.05,.722,0]];mangueira(P.fio,tinta(c,.5),.008,r,24);cano(P.fio,cromo,.011,[s*.05,.75,0],[s*.05,.728,0])}
    mangueira(P.fio,tinta(0x43a047,.5),.006,[[.1,.99,-.3],[.11,.9,-.17],[.1,.76,-.06],[.075,.725,-.05]]);bx(P.fio,branco,.06,.022,.028,0,.975,-.29,.005)
    return tc=>{const c=tc%6,f=fase(c,.4,.7,4.9,5.2);dia.g.position.y=.68+.013*f;molaD.g.scale.y=1+.24*f
      acender(res,2.2*fase(c,.8,1.3,4.8,5.2))}
  }),

  // Quadro de luz: geral, barramento de fases, um disjuntor por circuito, neutro e terra. O 3º desarma no curto.
  quadro_de_luz:dentro('quadro_de_luz',(P,novo,m)=>{
    bx(m.t,tinta(0xeceff1,.95),1,1.9,.05,0,0,-.1,.004)
    for(let i=0;i<14;i++)m.t.bola(tinta(0xdde2e4,.95),(sorteio(i)-.5)*.94,.05+sorteio(i,3)*1.8,-.076,.02,.012,.003)
    const chapa=tinta(0xcfd8dc,.45,.35),K=P.caixa
    bx(K,chapa,.6,.6,.012,0,1,-.064,.003);for(const s of [-1,1]){bx(K,chapa,.016,.6,.11,s*.292,1,-.015,.003);bx(K,chapa,.6,.016,.11,0,s>0?1.584:1,-.015,.003);for(const y of [1.035,1.565])parafuso(K,s*.265,y,-.056,.009)}
    for(const y of [1.18,1.46]){bx(K,aco,.52,.032,.012,0,y-.016,-.052,.002);for(let i=0;i<11;i++)bx(K,escuro,.02,.008,.002,-.23+i*.046,y-.004,-.045,0)}
    const porta=P.porta,tampa=tinta(0xe4e6e6,.4)
    // Porta fumê: os disjuntores aparecem com ela fechada.
    for(const s of [-1,1]){bx(porta,tampa,.62,.05,.014,0,s>0?1.56:.99,.058,.006);bx(porta,tampa,.05,.62,.014,s*.285,.99,.058,.006)}bx(porta,tinta(0x90a4ae,.05,0,.14),.53,.53,.004,0,1.035,.06,.001);bx(porta,tinta(0x546e7a,.4),.028,.09,.02,.262,1.255,.078,.006);bx(porta,tinta(0xf9a825,.5),.08,.045,.004,.2,.993,.067,.001)
    for(const y of [1.08,1.53])cano(porta,aco,.011,[-.31,y-.04,.055],[-.31,y+.04,.055])
    // Disjuntor geral bipolar.
    const G=P.geral;for(const s of [-1,1]){bx(G,branco,.05,.13,.066,-.18+s*.026,1.39,-.008,.006);for(const y of [1.405,1.505])parafuso(G,-.18+s*.026,y,.025,.008)}
    bx(G,branco,.1,.06,.02,-.18,1.425,.032,.006);bx(G,tinta(0xd32f2f,.4),.075,.022,.04,-.18,1.46,.052,.005);bx(G,tinta(0x2e7d32,.4),.02,.012,.002,-.18,1.43,.043,0)
    // Pente de fases em cobre.
    const B=P.barramento;bx(B,cobre,.46,.022,.014,.04,1.31,.012,.003);for(let i=0;i<6;i++){const x=-.19+i*.075;bx(B,cobre,.016,.075,.008,x,1.235,.012,.001);parafuso(B,x,1.321,.02,.007)}
    const alavancas=[];for(let i=0;i<6;i++){const x=-.19+i*.075,D=P.disjuntores
      bx(D,branco,.064,.12,.058,x,1.12,-.012,.005);bx(D,branco,.06,.06,.018,x,1.15,.02,.004);bx(D,tinta(0x2a6fb5,.5),.03,.01,.002,x,1.155,.03,0)
      for(const y of [1.133,1.227]){bx(D,escuro,.028,.014,.003,x,y-.007,.018,0);parafuso(D,x,y,.019,.006)}
      const a=novo('disjuntores',x,1.18,.03);bx(a.t,escuro,.026,.018,.042,0,-.009,.018,.004);bx(a.t,tinta(0x455a64,.4),.03,.022,.012,0,-.011,.044,.003);a.g.rotation.x=-.45;alavancas.push(a)}
    const curto=novo('disjuntores',.035,1.1,.055);for(let i=0;i<9;i++){const a=i*TAU/9,r=i%2?.045:.075;curto.t.tri(brilho(0xffeb3b,3),[0,0,0],[cs(a-.13)*.02,sn(a-.13)*.02,.004],[cs(a)*r,sn(a)*r,.004],1)}curto.t.bola(brilho(0xffffff,3),0,0,.006,.014,.014,.008)
    const F=P.fios,fio=(c,r,pts)=>mangueira(F,tinta(c,.45),r,pts,pts.length*5)
    fio(0xd32f2f,.011,[[-.2,1.95,-.02],[-.2,1.7,-.02],[-.2,1.6,-.015],[-.19,1.52,.005]]);fio(0x212121,.011,[[-.15,1.95,-.02],[-.15,1.65,-.02],[-.155,1.52,.005]])
    fio(0xd32f2f,.009,[[-.18,1.4,.028],[-.182,1.355,.025],[-.16,1.325,.022]])
    const fases=[0xd32f2f,0x212121,0x8d5a3b];for(let i=0;i<6;i++){const x=-.19+i*.075;fio(fases[i%3],.0075,[[x,1.128,.004],[x,1.08,-.004],[x,1.04,-.02],[x+.004*(i%2?1:-1),.95,-.042],[x,.6,-.055]]);bx(F,escuro,.026,.02,.03,x,.99,-.05,.004)}
    for(const [x,y] of [[0,.86],[0,.68]])bx(F,branco,.5,.03,.036,x,y,-.055,.006)
    // Neutro (azul) e terra (verde), cada um no seu barramento.
    const T=P.terra,azul=tinta(0x1e88e5,.45),verde=tinta(0x43a047,.45)
    for(const [x,c] of [[-.14,azul],[.12,verde]]){bx(T,c,.2,.012,.03,x,1.052,-.028,.002);bx(T,latao,.19,.026,.024,x,1.062,-.02,.003);for(let k=0;k<6;k++)parafuso(T,x-.075+k*.03,1.076,-.006,.006)}
    mangueira(T,verde,.008,[[.22,1.95,-.02],[.24,1.6,-.02],[.25,1.3,-.02],[.21,1.09,-.015]],20);mangueira(T,azul,.008,[[-.25,1.95,-.02],[-.26,1.5,-.02],[-.25,1.2,-.025],[-.22,1.085,-.015]],20)
    for(let k=0;k<4;k++){mangueira(T,verde,.005,[[.07+k*.033,1.06,-.02],[.075+k*.033,.9,-.052],[.075+k*.033,.6,-.058]]);mangueira(T,azul,.005,[[-.2+k*.033,1.06,-.02],[-.205+k*.033,.9,-.052],[-.205+k*.033,.6,-.058]])}
    const lampadas=Array.from({length:6},(_,i)=>{const x=-.19+i*.075,acesa=novo('fios',x,.57,-.045),apagada=novo('fios',x,.57,-.045)
      for(const [o,c] of [[acesa,brilho(0xffd54f,1.6)],[apagada,tinta(0x607d8b,.3)]]){o.t.bola(c,0,-.012,0,.027,.032,.027,{q:2});o.t.disco(latao,0,.016,0,.015,.022,10)}apagada.g.visible=false;return [acesa.g,apagada.g]})
    return tc=>{const c=tc%8,caiu=c>2.05&&c<6;lampadas[3][0].visible=!caiu;lampadas[3][1].visible=caiu;alavancas[3].g.rotation.x=-.45+.95*fase(c,2,2.15,5.8,6.1)
      const f=fase(c,1.9,2,2.05,2.4);curto.g.visible=f>.02;curto.g.scale.setScalar(Math.max(.01,f));curto.g.rotation.z=tc*23}
  }),

  // Geladeira: compressor, condensador quente atrás, filtro secador, capilar e evaporador no congelador.
  geladeira_por_dentro:dentro('geladeira_por_dentro',(P,novo)=>{
    const W=.7,H=1.75,D=.65,casco_=tinta(0xeceff1,.28,.15),porta=tinta(0xf5f6f7,.22,.15)
    // Corte: fundo vazado (só a moldura) e portas de vidro, para o circuito aparecer pela frente.
    const moldura=(t,c,w,h,x,y,z,b,e)=>{for(const k of [0,1])bx(t,c,w,b,e,x,y+k*(h-b),z,.004);for(const s of [-1,1])bx(t,c,b,h,e,x+s*(w/2-b/2),y,z,.004)}
    const aberta=(t,c,w,h,d,x,y,z,e)=>{bx(t,c,w,e,d,x,y,z,.006);bx(t,c,w,e,d,x,y+h-e,z,.006);moldura(t,c,w,h,x,y,z-d/2+e/2,.04,e);bx(t,c,e,h,d,x-w/2+e/2,y,z,.006);const xd=x+w/2-e/2,v=.46;bx(t,c,e,h-v,d,xd,y+v,z,.006);bx(t,c,e,.04,d,xd,y,z,.006);for(const k of [-1,1])bx(t,c,e,v,.04,xd,y,z+k*(d/2-.02),.006)}
    aberta(P.gabinete,casco_,W,H,D,0,0,0,.022)
    for(const x of [-.29,.29])for(const z of [-.26,.26])P.gabinete.disco(borracha,x,-.012,z,.025,.015,10)
    for(const [y,h] of [[1.27,.48],[.06,1.18]]){
      moldura(P.porta,porta,W,h,0,y,D/2+.022,.055,.045);bx(P.porta,tinta(0xcfeaf5,.05,0,.12),W-.09,h-.09,.008,0,y+.045,D/2+.022,.002);for(const s of [-1,1]){bx(P.porta,tinta(0x9aa4ab,.8),W-.06,.02,.008,0,s>0?y+h-.035:y+.015,D/2-.002,.002);bx(P.porta,tinta(0x9aa4ab,.8),.02,h-.04,.008,s*(W/2-.03),y+.02,D/2-.002,.002)}
    }
    for(const [y,h] of [[1.33,.18],[.8,.28]]){cano(P.porta,cromo,.014,[.29,y,D/2+.075],[.29,y+h,D/2+.075]);for(const d of [.02,h-.02])cano(P.porta,cromo,.01,[.29,y+d,D/2+.04],[.29,y+d,D/2+.075])}
    bx(P.porta,tinta(0x455a64,.3),.1,.03,.004,-.2,1.72,D/2+.047,.001)
    // Espuma amarela entre as chapas, prateleiras e gaveta.
    const I=P.isolamento,espuma=tinta(0xffd54f,.95)
    aberta(I,espuma,W-.046,H-.07,D-.05,0,.028,-.006,.034);bx(I,espuma,W-.1,.045,D-.08,0,1.2,-.012,.006)
    for(let i=0;i<34;i++){const s=i%2?1:-1;I.bola(tinta(0xf9c22e,.95),s*(.308-.026),(s>0?.52:.08)+sorteio(i)*(s>0?1.15:1.6),(sorteio(i,4)-.5)*.5,.004,.016,.016)}
    for(const y of [.45,.8]){bx(I,vidraca,W-.12,.012,D-.14,0,y-.006,-.005,.002);cano(I,aco,.008,[-.29,y,.255],[.29,y,.255])}
    bx(I,tinta(0xb3e5fc,.1,0,.3),.28,.17,.42,-.14,.09,0,.014)
    const Fd=P.alimentos;for(const [x,c] of [[-.15,0xe53935],[-.07,0xc62828],[-.11,0xfb8c00]]){const y=x===-.11?.575:.51;Fd.bola(tinta(c,.35),x,y,.06,.048,.045,.048,{q:2});cano(Fd,tinta(0x5d4037,.8),.004,[x,y+.04,.06],[x+.008,y+.065,.06])}
    Fd.torno(tinta(0x2e7d32,.15,0,.9),[[0,.457],[.038,.457],[.04,.6],[.018,.65],[.015,.7],[0,.7]],{n:14,x:.12});Fd.disco(tinta(0xd32f2f,.4),.12,.7,0,.018,.02,10)
    bx(Fd,branco,.085,.17,.085,-.08,.81,-.05,.006);Fd.caixa(tinta(0x1e88e5,.5),-.08,.89,-.006,.085,.06,.004,0);bx(Fd,branco,.05,.035,.085,-.08,.98,-.05,.016)
    Fd.tri(tinta(0xffca28,.5),[.05,.87,.11],[.2,.87,.11],[.2,.87,-.01],1);bx(Fd,tinta(0xffb300,.5),.15,.06,.02,.125,.81,.05,.004);bx(Fd,tinta(0xbcaaa4,.9),.2,.03,.11,.08,.81,-.12,.008)
    for(let i=0;i<8;i++)Fd.bola(tinta(0xf3dcc0,.6),.015+(i%4)*.043,.86,-.14+(i>3)*.045,.018,.024,.018,{q:1})
    bx(Fd,tinta(0xc2453b,.6),.16,.05,.14,-.14,1.245,.04,.018);bx(Fd,tinta(0x81c784,.6),.12,.07,.1,.14,1.245,.05,.012)
    for(let i=0;i<3;i++)Fd.bola(tinta([0x7cb342,0xe53935,0xfdd835][i],.5),-.22+i*.08,.14,.04+(i%2)*.08,.058,i?.042:.055,.052,{q:2,rugas:i?0:.2,semente:4})
    // Compressor hermético nos fundos.
    bx(P.compressor,escuro,.27,.02,.2,.15,.015,-.44,.004);const comp=novo('compressor',.15,.04,-.44),C=comp.t,lata=tinta(0x1c1f22,.3,.5)
    C.torno(lata,[[0,0],[.07,.005],[.11,.04],[.115,.11],[.098,.18],[.055,.22],[0,.23]],{n:20});C.torno(tinta(0x3a4046,.3,.5),[[.116,.095],[.122,.1],[.122,.115],[.115,.12]],{n:20})
    bx(C,branco,.05,.07,.05,.11,.05,.0,.008);cano(C,cobre,.012,[-.08,.14,0],[-.14,.16,0])
    for(const s of [-1,1])for(const z of [-.06,.06])P.compressor.disco(borracha,.15+s*.1,.035,-.44+z,.02,.02,10)
    // Condensador: tubo preto-quente em vaivém com a grade de arames; vermelho em cima, laranja embaixo.
    const Q=P.condensador,quente=u=>tinta([0xd32f2f,0xe0452a,0xe95a24,0xf0701f,0xf4861c][Math.min(4,u*5|0)],.4,.3)
    serpentina(Q,quente,.011,.28,-.28,1.6,.3,8,-.36)
    for(let x=-.25;x<=.26;x+=.05)cano(Q,preto,.0035,[x,.3,-.374],[x,1.6,-.374])
    for(const s of [-1,1])for(const y of [.34,1.56]){bx(Q,aco,.03,.05,.05,s*.24,y,-.347,.004)}
    mangueira(Q,quente(0),.011,[[.15,.2,-.44],[.27,.24,-.43],[.3,.34,-.42],[.31,1,-.4],[.31,1.55,-.39],[.28,1.6,-.36]],40)
    // Filtro secador e capilar fino de cobre, enrolado para baixar a pressão.
    const L=P.capilar;cano(L,cobre,.022,[-.28,.3,-.36],[-.31,.4,-.34]);for(const u of [0,1])L.bola(latao,-.28-.03*u,.3+.1*u,-.36+.02*u,.018,.018,.018)
    mangueira(L,cobre,.0055,[[-.31,.4,-.34],[-.31,.9,-.32],[-.31,1.28,-.3],[-.24,1.3,-.26]],30);L.talo(cobre,Array.from({length:97},(_,i)=>[-.31+.022*cs(i*pi/8),.66+i*.0022,-.318+.022*sn(i*pi/8)]),.0045,.0045,5)
    // Evaporador: placa de alumínio no congelador, tubo gelado e a volta do gás (azul) para o compressor.
    const V=P.evaporador;bx(V,tinta(0xd6e4ec,.25,.55),.54,.38,.008,0,1.27,-.277,.003)
    for(let i=0;i<70;i++)V.bola(tinta(0xf4fbff,.6),(sorteio(i)-.5)*.5,1.29+sorteio(i,2)*.34,-.27,.009+.008*sorteio(i,3),.007,.004)
    const gelo=novo('evaporador');serpentina(gelo.t,()=>tinta(0x4fc3f7,.3,.3),.012,-.24,.24,1.3,1.62,4,-.262);novo.acende(gelo,mat=>mat.emissive.set(0x4fc3f7))
    mangueira(V,tinta(0x1e88e5,.35,.3),.012,[[.24,1.62,-.26],[.27,1.52,-.3],[.272,1,-.36],[.27,.4,-.42],[.22,.24,-.44],[.15,.2,-.44]],40)
    // Sem legenda: o calor sobe atrás e o frio cai no congelador.
    const calor=Array.from({length:8},(_,i)=>{const o=novo('condensador',-.21+i*.06,.4,-.39);o.t.talo(tinta(0xff7043,.5,0,.8),Array.from({length:9},(_,k)=>[.018*sn(k*pi/2),k*.014,0]),.011,.004,5);return o.g})
    const frio=Array.from({length:9},(_,i)=>{const o=novo('evaporador',-.22+i*.055,1.6,-.2+(i%3)*.05);for(let k=0;k<3;k++)o.t.caixa(brilho(0xe1f5fe,.8),0,0,0,.034,.006,.004,0,0,0,k*pi/3);return o.g})
    return tc=>{calor.forEach((g,i)=>{const u=(tc*.35+sorteio(i,2))%1;g.position.y=.35+1.25*u;g.scale.setScalar(.6+.8*sn(u*pi))})
      frio.forEach((g,i)=>{const u=(tc*.3+sorteio(i,5))%1;g.position.y=1.63-.34*u;g.rotation.z=tc*2+i});comp.g.position.x=.15+.004*sn(tc*50);comp.g.position.y=.04+.002*sn(tc*63);acender(gelo,.3+.25*sn(tc*2))}
  }),

  // Caixa d'água: a casa gasta, o nível desce, a boia abre a entrada; o ladrão evita o transbordo.
  caixa_dagua_por_dentro:dentro('caixa_dagua_por_dentro',(P,novo)=>{
    bx(P.base,tinta(0xa9a9a4,.95),1.6,.085,1.6,0,0,0,.012);for(const x of [-.5,0,.5])bx(P.base,tinta(0x8d8d88,.95),.16,.016,1.5,x,.084,0,.004)
    const pe=tinta(0x1e88e5,.45),claro=tinta(0x42a5f5,.45)
    // Janela de corte virada para a câmera, no tanque e na tampa.
    const vao={a0:2.4,a1:TAU+.4,n:40},anel=([y,r])=>[y,r,r]
    casco(P.tanque,pe,claro,[[.1,.62],[.24,.632],[.25,.652],[.28,.637],[.44,.66],[.46,.682],[.49,.668],[.66,.692],[.68,.714],[.71,.7],[.82,.718],[.86,.745],[.9,.745]].map(anel),.03,vao)
    P.tanque.disco(pe,0,.1,0,.62,.022,32)
    const T=P.tampa,azul=tinta(0x1565c0,.45)
    casco(T,azul,claro,[[.9,.765],[.935,.77],[1.022,.3],[1.055,.262],[1.075,.03]].map(anel),.022,vao)
    for(let i=0;i<12;i++){const a=i*TAU/12;if(a>.4&&a<2.4)continue;cano(T,pe,.016,[cs(a)*.3,1.022,sn(a)*.3],[cs(a)*.71,.948,sn(a)*.71])}
    const nivel=novo('agua',0,.11,0);nivel.t.torno(agua,[[0,.016],[.6,.016],[.685,.7],[0,.7]],{n:32})
    const espelho=novo(nivel.g,0,.701,0);for(const r of [.18,.38])espelho.t.anel(tinta(0xd8f4ff,.2,0,.7),r,.006,{n:32,m:4})
    const E=P.entrada;cano(E,pvc,.028,[-1,.12,.2],[-.85,.12,.2]);cano(E,pvc,.028,[-.85,.12,.2],[-.85,.82,.2]);cano(E,pvc,.028,[-.85,.82,.2],[-.6,.82,.2])
    for(const p of [[-.85,.12,.2],[-.85,.82,.2]])E.bola(tom(0xa1673a,.8),...p,.04,.04,.04,{q:1})
    luvas(E,tinta(0x7a4a28,.6),.04,[[[-.99,.12,.2],[-.3,.12,.2]],[[-.77,.82,.2],[0,.82,.2]]])
    bx(E,latao,.085,.065,.06,-.56,.79,.2,.012);cano(E,latao,.022,[-.54,.79,.2],[-.515,.73,.2]);cano(E,latao,.033,[-.68,.82,.2],[-.65,.82,.2])
    const braco=novo('boia',-.54,.78,.2);cano(braco.t,latao,.01,[0,0,0],[.26,0,0]);braco.t.bola(tinta(0xfafafa,.25),.3,0,0,.072,.06,.072,{q:2});braco.t.anel(tinta(0xff8f00,.4),.07,.007,{n:24,m:5})
    bx(braco.t,borracha,.03,.03,.03,.004,.008,0,.006);P.boia.bola(cromo,-.54,.78,.2,.018,.018,.035)
    const S=P.saida;cano(S,pvc,.028,[.56,.16,-.2],[.75,.16,-.2]);cano(S,pvc,.028,[.75,.16,-.2],[.95,.14,-.2]);cano(S,pvc,.028,[.95,.14,-.2],[.95,0,-.2])
    cano(S,pvc,.026,[.3,.16,-.2],[.57,.16,-.2]);cano(S,tinta(0x7a4a28,.6),.056,[.625,.16,-.2],[.66,.16,-.2]);bx(S,latao,.07,.07,.07,.8,.118,-.2,.012);cano(S,latao,.012,[.8,.18,-.2],[.8,.235,-.2]);S.em(.8,.24,-.2,()=>{S.anel(tinta(0xe53935,.4),.05,.012,{n:16,m:5});for(const a of [0,pi/2])bx(S,tinta(0xe53935,.4),.1,.008,.012,0,-.004,0,0)},0,.3)
    S.bola(tom(0xa1673a,.8),.95,.14,-.2,.04,.04,.04,{q:1})
    const L=P.ladrao,cz=tinta(0xeceff1,.45);mangueira(L,cz,.022,[[.2,.84,.5],[.28,.84,.72],[.31,.83,.8],[.35,.74,.85],[.35,.6,.85],[.35,.02,.85]],30)
    luvas(L,aco,.033,[[[.35,.45,.85],[.35,-.6,.85]]]);cano(L,tinta(0x0d47a1,.5),.038,[.265,.84,.682],[.28,.84,.72])
    const jato=novo('entrada',-.515,.73,.2);jato.t.talo(tinta(0xe1f5fe,.1,0,.95),[[0,0,0],[.03,-.5,0],[.04,-1,0]],.03,.05,8)
    return tc=>{const c=tc%8,k=c<1?1:c<4?1-.4*suave((c-1)/3):.6+.4*suave((c-4)/3.6)
      nivel.g.scale.y=k;jato.g.visible=c>4&&c<7.6;jato.g.scale.y=.73-.11-.7*k;espelho.g.scale.setScalar(1+.04*sn(tc*5));braco.g.rotation.z=Math.asin(Math.max(-1,Math.min(1,(.11+.7*k-.03-.78)/.3)))}
  }),

  // Telhado: telha capa e canal, manta, ripas, caibros e três tesouras; a chuva desce para a calha.
  telhado_por_dentro:dentro('telhado_por_dentro',(P,novo)=>{
    const A=Math.atan2(.5,.85),L=Math.hypot(.5,.85)
    for(const z of [-.7,.7]){bx(P.parede,tinta(0xd9d2c4,.95),1.6,.56,.1,0,0,z,.004)
      for(let j=0;j<5;j++)for(let i=0;i<7;i++){const x0=Math.max(-.8,-.92+i*.28+(j%2)*.14),x1=Math.min(.8,-.92+i*.28+(j%2)*.14+.265);if(x1-x0>.03)bx(P.parede,tinta([0xc0603a,0xb5552f,0xcc6b44][(i+j)%3],.85),x1-x0,.097,.124,(x0+x1)/2,.01+j*.11,z,.008)}
      bx(P.parede,tinta(0xbab8af,.9),1.6,.04,.14,0,.56,z,.006)}
    const viga=(t,c,a,b,s)=>t.talo(c,[a,b],s*.71,s*.71,4),madeira=tinta(0xa0714f,.75)
    for(const x of [-.7,0,.7]){const T=P.tesoura
      bx(T,madeira,.05,.05,1.72,x,.597,0,.006)
      for(const s of [-1,1]){viga(T,madeira,[x,.625,s*.85],[x,1.115,0],.05);viga(T,tom(0xa0714f,.82),[x,.625,s*.32],[x,.99,0],.035)}
      bx(T,tom(0xa0714f,.9),.045,.5,.045,x,.62,0,.005)
      for(const [y,z] of [[.625,.82],[.625,-.82],[.625,0],[1.09,0]])for(const d of [-1,1]){bx(T,aco,.006,.07,.09,x+d*.027,y-.035,z,.001);T.bola(escuro,x+d*.032,y,z,.006,.008,.008)}}
    for(const s of [-1,1]){
      for(let x=-.75;x<=.76;x+=.3)viga(P.caibros,tinta(0x8d6248,.75),[x,.665,s*.85],[x,1.165,0],.034)
      for(let k=.12;k<1;k+=.2){const y=1.195-.5*k,z=s*.85*k;bx(P.ripas,tinta(0xd0ac7c,.8),1.62,.024,.028,0,y-.012,z,.003);for(let x=-.75;x<=.76;x+=.3)P.ripas.bola(escuro,x,y+.014,z,.006,.003,.006)}
      P.manta.em(0,.95,s*.425,()=>{P.manta.caixa(tinta(0xcfd8dc,.25,.65),0,.015,0,1.62,.004,L,0);for(let z=-.4;z<L/2;z+=.22)P.manta.caixa(tinta(0x9aa4ab,.4,.5),0,.018,z,1.62,.002,.012,0)},s*A)
      // Telhas: canal (côncava) e capa (convexa) alternadas, cada fiada cobrindo a de baixo.
      const t=P.telhas,barro=[0xc8553d,0xd2694f,0xb94a34,0xd97b55]
      t.em(0,.97,s*.43,()=>{for(let f=0;f<6;f++){const z0=-L/2-.015+f*L/6,z1=z0+L/6+.02
        for(let i=0;i<34;i++){const x=-.8+i*.0485,capa=i%2,c=tinta(barro[(sorteio(i,f+s*3)*4)|0],.8),alto=s>0?[0,.012]:[.012,0]
          const p=(k,z,h)=>{const a=k*pi/4;return [x+cs(a)*.028,(capa?.03+sn(a)*.022:.032-sn(a)*.018)+h,z]}
          for(let k=0;k<4;k++){t.tri(c,p(k,z0,alto[0]),p(k+1,z0,alto[0]),p(k+1,z1,alto[1]),1);t.tri(c,p(k,z0,alto[0]),p(k+1,z1,alto[1]),p(k,z1,alto[1]),1)}}}},s*A)
      const C=P.calha,zinco=tinta(0xb0bec5,.3,.6);bx(C,zinco,1.7,.012,.11,0,.608,s*.925,.003);for(const d of [-.052,.052])bx(C,zinco,1.7,.07,.009,0,.615,s*.925+d,.002)
      for(const x of [-.85,.85])bx(C,zinco,.01,.082,.113,x,.608,s*.925,.002);for(let x=-.7;x<=.71;x+=.35)bx(C,escuro,.016,.008,.125,x,.684,s*.92,.001)}
    for(let i=0;i<9;i++)cano(P.telhas,tinta([0xb94a34,0xc8553d][i%2],.8),.04+.004*(i%2),[-.83+i*.185,1.195,0],[-.83+(i+1)*.185+.01,1.195,0])
    const C=P.calha,zinco=tinta(0x90a4ae,.3,.6);mangueira(C,zinco,.028,[[.8,.625,.92],[.84,.59,.925],[.85,.52,.92],[.85,.3,.92],[.85,.02,.92]],24);luvas(C,escuro,.037,[[[.85,.4,.92],[.85,-.4,.92]],[[.85,.12,.92],[.85,-.6,.92]]])
    const lamina=novo('calha',0,.622,.92);bx(lamina.t,tinta(0x4fc3f7,.08,0,.65),1.67,.03,.09,0,0,0,.004)
    const gotas=Array.from({length:8},(_,i)=>{const g=novo(lamina.g,0,.033,0);g.t.anel(tinta(0xd8f4ff,.2,0,.8),.022,.004,{n:12,m:4});return g.g})
    return tc=>{lamina.g.scale.y=.6+.4*Math.abs(sn(tc*1.5));gotas.forEach((g,i)=>{const u=(tc*.45+i/8)%1;g.position.x=-.78+u*1.56;g.scale.setScalar(.5+.6*Math.abs(sn(tc*4+i*2)))})}
  }),

  // Fundação em corte: a frente fica aberta para ver o solo em camadas, as sapatas na rocha firme e o aço.
  alicerce:dentro('alicerce',(P,novo)=>{
    const S=P.solo,camadas=[[0,.05,0x6d665f],[.05,.3,0xb5714a],[.35,.25,0x8d5a3b],[.6,.08,0x54392a]]
    for(const [y,h,c] of camadas){bx(S,tinta(c,.98),1.6,h,.2,0,y,-.3,.006);for(const s of [-1,1])bx(S,tinta(tom(c,.9),.98),.035,h,.6,s*.782,y,.1,.004)}
    bx(S,tinta(0x6d665f,.98),1.53,.05,.6,0,0,.1,.006)
    for(let i=0;i<46;i++){const y=.07+sorteio(i)*.5;S.bola(tinta([0x9b8a78,0xc99a74,0x6b4a38][i%3],.95),(sorteio(i,3)-.5)*1.5,y,-.197,.012+.02*sorteio(i,5),.01+.012*sorteio(i,7),.01,{q:1,rugas:.2,semente:i})}
    for(let i=0;i<10;i++)S.bola(tinta(0x857d74,.9),-.7+i*.155,.048,.3-(i%3)*.08,.07,.022,.06,{q:1,rugas:.25,semente:i})
    bx(S,tinta(0x7cb342,.95),1.6,.03,.21,0,.68,-.295,.006);for(const s of [-1,1])bx(S,tinta(0x7cb342,.95),.04,.03,.59,s*.78,.68,.105,.006)
    for(let i=0;i<60;i++){const s=i%2?1:-1,l=i%3,x=l?s*.78+(sorteio(i)-.5)*.04:(sorteio(i)-.5)*1.56,z=l?-.18+sorteio(i,2)*.56:-.3+(sorteio(i,2)-.5)*.18;S.folha(i%2?0x689f38:0x8bc34a,{x,y:.705,z,giro:i*2.4,l:.05,w:.012,sobe:1.25,cai:.7,n:2,forma:'lamina'})}
    const concreto=tinta(0xb4b2ac,.95),ferro=tinta(0x8a4b2f,.55,.5),estribo=tinta(0x5a3424,.55,.5)
    for(const x of [-.5,.5]){
      const Z=P.sapata;bx(Z,tinta(0x8f8c85,.98),.44,.025,.44,x,.04,0,.004);bx(Z,concreto,.38,.085,.38,x,.065,0,.008)
      casco(Z,concreto,concreto,[[.15,.19,.19],[.27,.07,.07]],.02,{x,n:4,a0:pi/4,a1:TAU+pi/4,q:1})
      // Pilar com a metade da frente cortada: o aço aparece.
      bx(P.pilar,concreto,.11,1.25,.055,x,.27,-.028,.004);for(let i=0;i<14;i++)P.pilar.bola(tinta(0x8f8c85,.98),x+(sorteio(i,x*9)-.5)*.08,.3+i*.087,0,.008,.006,.004)
      const F=P.ferragem;for(const dx of [-.036,.036])for(const dz of [-.022,.034]){cano(F,ferro,.0075,[x+dx,.11,dz],[x+dx,1.4,dz]);cano(F,ferro,.0075,[x+dx,.11,dz],[x+dx*3,.11,dz])}
      for(let y=.32;y<1.38;y+=.13)F.talo(estribo,[[x-.043,y,-.03],[x+.043,y,-.03],[x+.043,y,.042],[x-.043,y,.042],[x-.043,y,-.03]],.0045,.0045,5)
      for(let k=0;k<4;k++){const u=-.13+k*.087;cano(F,ferro,.006,[x-.16,.09,u],[x+.16,.09,u]);cano(F,ferro,.006,[x+u,.102,-.16],[x+u,.102,.16])}
    }
    const V=P.viga;bx(V,concreto,1.34,.14,.065,0,.6,-.033,.004);bx(V,tinta(0x1d1f22,.6),1.34,.012,.13,0,.738,0,.002)
    for(const y of [.625,.715])for(const z of [-.012,.038])cano(P.ferragem,ferro,.0075,[-.65,y,z],[.65,y,z])
    for(let x=-.6;x<=.61;x+=.15)if(Math.abs(Math.abs(x)-.5)>.07)P.ferragem.talo(estribo,[[x,.615,-.02],[x,.725,-.02],[x,.725,.048],[x,.615,.048],[x,.615,-.02]],.0045,.0045,5)
    const W=P.parede;bx(W,tinta(0xd9d2c4,.95),.9,.78,.09,0,.74,0,.004)
    for(let j=0;j<6;j++)for(let i=0;i<5;i++){const a=-.57+i*.23+(j%2)*.115,x0=Math.max(-.45,a),x1=Math.min(.45,a+.215);if(x1-x0>.03)bx(W,tinta([0xd07a4e,0xc0603a,0xcf8a5c][(i+j)%3],.85),x1-x0,.112,.122,(x0+x1)/2,.748+j*.128,0,.01)}
    bx(W,tinta(0xefe2c6,.9),.3,.79,.022,.3,.74,.07,.004)
    const carga=novo('carga');for(const x of [-.5,0,.5]){bx(carga.t,tinta(0xff5722,.4),.04,.17,.04,x,1.65,0,.006);carga.t.torno(tinta(0xff5722,.4),[[0,1.57],[.07,1.66],[0,1.66]],{n:4,x})}
    const ondas=[-.5,.5].map(x=>{const g=novo('carga',x,.045,.05);g.t.anel(brilho(0xffb74d,.9),.2,.008,{n:28,m:4});return g.g})
    return tc=>{const u=suave((tc%2)/1.2);carga.g.position.y=-.06*u;ondas.forEach(g=>{g.position.y=.052+.06*u;g.scale.set(.5+.7*u,1,.35+.35*u);g.visible=u>.02&&u<.98})}
  }),

  // Máquina de lavar de abertura em cima: enche, agita (motor e correia), a bomba esvazia e o cesto centrifuga.
  maquina_lavar_por_dentro:dentro('maquina_lavar_por_dentro',(P,novo)=>{
    const chapa=tinta(0xf1f3f4,.25,.2),G=P.gabinete
    bx(G,chapa,.6,.025,.62,0,0,0,.008);bx(G,chapa,.6,.9,.02,0,0,-.3,.008);bx(G,chapa,.02,.9,.62,-.29,0,0,.008)
    // Corte: frente e lado direito só com a moldura.
    for(const z of [-.29,.29])bx(G,chapa,.04,.9,.04,.28,0,z,.006);bx(G,chapa,.04,.9,.04,-.28,0,.29,.006);bx(G,chapa,.6,.05,.02,0,0,.3,.006);bx(G,chapa,.02,.05,.62,.29,0,0,.006);bx(G,chapa,.02,.03,.62,.29,.87,0,.004)
    for(const s of [-1,1]){bx(G,chapa,.05,.02,.62,s*.275,.882,0,.004);for(const z of [-.26,.26])G.disco(borracha,s*.25,-.012,z,.024,.015,10)}
    bx(G,chapa,.6,.02,.05,0,.882,.285,.004);bx(G,tinta(0xeceff1,.3),.6,.125,.11,0,.9,-.255,.016)
    cano(G,cromo,.04,[.17,.965,-.2],[.17,.965,-.175]);bx(G,escuro,.008,.035,.004,.17,.967,-.172,0);for(let i=0;i<4;i++)cano(G,tinta([0x1e88e5,0x90a4ae,0x90a4ae,0x43a047][i],.4),.016,[-.2+i*.06,.96,-.2],[-.2+i*.06,.96,-.188]);bx(G,tinta(0x102a43,.2),.09,.035,.004,.04,.975,-.198,.001)
    const Tp=P.tampa;for(const z of [-.18,.28])bx(Tp,branco,.56,.022,.045,0,.9,z,.006);for(const s of [-1,1])bx(Tp,branco,.06,.022,.43,s*.25,.9,.05,.006)
    bx(Tp,vidraca,.45,.008,.43,0,.906,.05,.002);bx(Tp,aco,.16,.018,.018,0,.922,.28,.005);for(const s of [-1,1])cano(Tp,escuro,.014,[s*.22,.912,-.2],[s*.14,.912,-.2])
    // Tanque fixo, pendurado por quatro varões com mola, e o cesto furado que gira.
    const C=P.cesto,cuba=tinta(0x78909c,.5,.2)
    casco(C,cuba,tom(0x78909c,.75),[[.15,.255,.255],[.2,.265,.265],[.775,.272,.272],[.8,.262,.262]],.01,{a0:2.5,a1:TAU+.5})
    for(const x of [-.265,.265])for(const z of [-.27,.27]){cano(C,aco,.006,[x,.88,z],[x*.78,.24,z*.78]);C.talo(escuro,Array.from({length:49},(_,i)=>{const u=i/48,y=.25+u*.13,k=.78+(y-.24)/.64*.22;return [x*k+.016*cs(i*pi/3),y,z*k+.016*sn(i*pi/3)]}),.0035,.0035,4);C.bola(borracha,x,.875,z,.02,.016,.02)}
    const cesto=novo('cesto'),inox=tinta(0xd5dde1,.22,.4,.3),K=cesto.t
    K.torno(inox,[[0,.17],[.225,.17],[.236,.2],[.244,.775],[.234,.775],[.226,.21],[0,.19]],{n:28})
    K.em(0,.785,0,()=>K.anel(tinta(0x1e88e5,.35),.246,.018,{n:32,m:6}))
    for(let j=0;j<6;j++)for(let i=0;i<20;i++){const a=(i+(j%2)*.5)*TAU/20,r=.236+.008*(.1+j*.09)/.56;K.bola(escuro,cs(a)*r,.27+j*.09,sn(a)*r,.009,.012,.009,{q:0})}
    for(let i=0;i<4;i++){const a=i*pi/2;cano(K,aco,.012,[cs(a)*.236,.22,sn(a)*.236],[cs(a)*.243,.74,sn(a)*.243])}
    const agit=novo('agitador',0,.19,0),Ag=agit.t,pa=tinta(0xeceff1,.35)
    Ag.torno(pa,[[0,0],[.15,.005],[.14,.035],[.07,.06],[.045,.2],[.035,.42],[.05,.43],[.045,.47],[0,.475]],{n:18});Ag.disco(tinta(0x1e88e5,.35),0,.475,0,.035,.018,14)
    for(let i=0;i<3;i++){const a=i*TAU/3;Ag.em(0,0,0,()=>Ag.placa(tinta(0x4fa3e3,.35),[[.04,.035],[.155,.035],[.13,.085],[.06,.17],[.045,.34]],.018),0,a)}
    const roupas=novo('roupas'),tecidos=[0xe53935,0x1e88e5,0xfdd835,0x43a047,0xab47bc,0xf5f5f5]
    const trouxas=tecidos.map((c,i)=>{const o=novo(roupas.g,0,0,0),q=o.t,cor=tinta(c,.95);q.bola(cor,0,0,0,.078,.042,.062,{q:2,rugas:.28,semente:i+2});mangueira(q,tinta(tom(c,.82),.95),.018,[[-.06,.02,0],[-.01,.045,.03],[.05,.02,.02],[.085,-.01,-.02]],9);return o.g})
    const nivel=novo('agua',0,.19,0);nivel.t.torno(tinta(0x1e88e5,.08,0,.55),[[0,.012],[.224,.012],[.232,.55],[0,.55]],{n:28});const espelho=novo(nivel.g,0,.552,0);for(const r of [.11,.228])espelho.t.anel(tinta(0xe1f5fe,.2),r,.006,{n:32,m:4})
    // Motor, correia, polia do eixo (transmissão) e bomba de esvaziamento.
    const Mt=P.motor;Mt.torno(escuro,[[0,.035],[.072,.035],[.072,.045],[0,.045]],{n:18,x:.17,z:.08});Mt.disco(tinta(0x455a64,.4,.5),.17,.045,.08,.062,.055,18);for(let i=0;i<14;i++){const a=i*TAU/14;Mt.caixa(tinta(0x607d8b,.4,.5),.17+cs(a)*.064,.072,.08+sn(a)*.064,.01,.05,.01,.002)}
    cano(Mt,aco,.009,[.17,.095,.08],[.17,.135,.08]);cano(Mt,aco,.016,[0,.09,0],[0,.17,0]);Mt.disco(tinta(0x90a4ae,.35,.5),0,.135,0,.045,.03,14)
    const polia=(x,z,R)=>{const o=novo('motor',x,.122,z);o.t.disco(aco,0,0,0,R,.014,22);o.t.anel(tom(0xb8c0c6,.7),R,.005,{n:24,m:5});for(let i=0;i<3;i++)o.t.caixa(escuro,0,.016,0,R*1.6,.005,.012,0,0,i*pi/3);return o.g}
    const grande=polia(0,0,.095),pequena=polia(.17,.08,.035)
    const d=Math.hypot(.17,.08),a=Math.atan2(.08,.17),al=Math.acos((.095-.035)/d),volta=[]
    for(let i=0;i<=14;i++){const q=a+al+i/14*(TAU-2*al);volta.push([cs(q)*.095,.129,sn(q)*.095])}
    for(let i=0;i<=8;i++){const q=a-al+i/8*2*al;volta.push([.17+cs(q)*.035,.129,.08+sn(q)*.035])}
    Mt.talo(borracha,[...volta,volta[0]],.007,.007,5)
    const Bb=P.bomba,corpo=tinta(0x607d8b,.45);cano(Bb,corpo,.052,[-.18,.075,.12],[-.18,.075,.18]);cano(Bb,escuro,.032,[-.18,.075,.075],[-.18,.075,.12]);bx(Bb,escuro,.09,.02,.08,-.18,.02,.14,.004)
    cano(Bb,vidraca,.04,[-.18,.075,.18],[-.18,.075,.188]);const rotor=novo('bomba',-.18,.075,.193);for(let i=0;i<5;i++)rotor.t.caixa(tinta(0xffb300,.4),cs(i*TAU/5)*.019,sn(i*TAU/5)*.019,0,.03,.008,.006,0,0,0,i*TAU/5);rotor.t.bola(latao,0,0,0,.008,.008,.008)
    mangueira(Bb,tinta(0x9aa0a4,.6),.012,[[0,.17,.1],[-.08,.11,.15],[-.15,.08,.15]],14)
    const dreno=[[-.18,.1,.15],[-.22,.13,.08],[-.25,.12,-.1],[-.25,.4,-.24],[-.25,.7,-.32],[-.25,.77,-.4],[-.25,.75,-.45]],cz=tinta(0xb0b6ba,.6);mangueira(Bb,cz,.02,dreno,36);for(const p of curva(dreno,30).slice(2,-1))Bb.bola(tom(0xb0b6ba,.72),...p,.0235,.0235,.0235,{q:0})
    const jato=novo('agua',0,.9,-.17);jato.t.talo(tinta(0x81d4fa,.1,0,.9),[[0,0,0],[.02,-.5,.04],[.03,-1,.05]],.016,.024,8)
    return tc=>{const c=tc%12,k=c<3?suave(c/3):c<7?1:c<9?1-suave((c-7)/2):0
      nivel.g.scale.y=Math.max(.01,k);jato.g.visible=c<3;jato.g.scale.y=.9-.2-.54*k
      const agitar=fase(c,3,3.3,6.7,7)*.9*sn((c-3)*7),giro=c>=9?(c-9)**2*6:0
      agit.g.rotation.y=agitar;cesto.g.rotation.y=giro;roupas.g.rotation.y=agitar*.6+giro
      const fora=c>=9?1+.3*suave((c-9)/1.5):1
      trouxas.forEach((g,i)=>{g.position.set(cs(i*1.05)*.14*fora,.3+(i%3)*.11+.02*sn(agitar*3+i),sn(i*1.05)*.14*fora);g.rotation.set(sn(i*2.1)*.7,i*1.9,cs(i*1.7)*.5)})
      grande.rotation.y=c>=3&&c<7?agitar*2.4:giro*1.5;pequena.rotation.y=c>=3?tc*15:0;rotor.g.rotation.z=c>=7&&c<9.5?tc*18:0}
  }),

  // Botijão P13 e fogão: o gás líquido ferve, o regulador baixa a pressão, a mangueira leva até o queimador.
  botijao_fogao:dentro('botijao_fogao',(P,novo)=>{
    const x=-.55,casca_=tinta(0x78909c,.4,.35),friso=tinta(0x546e7a,.4,.35),K=P.botijao
    K.torno(casca_,[[0,.07],[.09,.075],[.15,.095],[.178,.13],[.182,.16],[.182,.45],[.172,.5],[.135,.545],[.07,.575],[0,.578]],{n:28,x})
    K.torno(friso,[[.13,0],[.172,0],[.168,.014],[.158,.02],[.158,.105],[.146,.105],[.146,.018],[.13,.012],[.13,0]],{n:28,x})
    for(const y of [.2,.4])K.torno(friso,[[.182,y],[.188,y+.008],[.182,y+.016]],{n:28,x})
    K.torno(tinta(0xf4f4ef,.6),[[.1835,.25],[.1835,.35]],{n:28,x});K.torno(tinta(0x1565c0,.6),[[.1845,.285],[.1845,.315]],{n:28,x})
    for(let i=0;i<3;i++)casco(K,friso,tom(0x546e7a,.8),[[.55,.125,.125],[.64,.125,.125],[.66,.132,.132]],.012,{x,a0:i*TAU/3+.95,a1:(i+1)*TAU/3+.45,n:10})
    K.disco(latao,x,.572,0,.035,.016,8)
    const Lq=P.liquido;Lq.torno(tinta(0xffb74d,.1,0,.62),[[0,.085],[.14,.1],[.17,.14],[.172,.31],[0,.31]],{n:28,x})
    const espelho=novo('liquido',x,.312,0);for(const r of [.06,.12])espelho.t.anel(tinta(0xfff3e0,.2,0,.8),r,.004,{n:24,m:4})
    const bolhas=Array.from({length:12},(_,i)=>{const b=novo('liquido',x+cs(i*2.4)*.11*Math.sqrt((i+.5)/12),.12,sn(i*2.4)*.11*Math.sqrt((i+.5)/12));b.t.bola(tinta(0xfff8ec,.1,0,.9),0,0,0,.008+.008*sorteio(i),undefined,undefined,{q:1});return b.g})
    const R=P.regulador,zinco=tinta(0xc3c9cc,.3,.65);R.disco(latao,x,.585,0,.018,.018,8);R.torno(zinco,[[0,.598],[.035,.598],[.058,.61],[.058,.628],[.035,.642],[0,.645]],{n:22,x});R.disco(tinta(0xe53935,.4),x,.645,0,.024,.014,12);cano(R,latao,.014,[x+.04,.615,0],[x+.085,.605,0])
    const via=[[x+.05,.6,0],[-.45,.6,0],[-.4,.55,0],[-.355,.2,-.05],[-.2,.15,-.2],[-.08,.15,-.25]],M=P.mangueira;mangueira(M,tinta(0xfdd835,.3,0,.85),.015,via,44);mangueira(M,tinta(0xb28704,.5),.0045,via.map(([a,b,c])=>[a,b+.015,c]),44)
    for(const [p,q] of [[[x+.07,.6,0],[x+.1,.6,0]],[[-.11,.15,-.243],[-.08,.15,-.25]]]){cano(M,cromo,.02,p,q);bx(M,cromo,.012,.014,.012,p[0],p[1]+.016,p[2],.002)}
    const F=P.fogao,esm=tinta(0xfafafa,.2),X=.15
    bx(F,esm,.5,.79,.02,X,.03,-.265,.006);for(const s of [-1,1])bx(F,esm,.02,.79,.55,X+s*.24,.03,0,.006);bx(F,esm,.5,.02,.55,X,.03,0,.006);for(const a of [-1,1])for(const b of [-1,1])F.disco(escuro,X+a*.215,0,b*.24,.018,.032,10)
    bx(F,esm,.46,.11,.02,X,.645,.265,.006);bx(F,esm,.46,.05,.02,X,.05,.265,.006);bx(F,esm,.46,.53,.022,X,.105,.268,.008);bx(F,tinta(0x1c2833,.08,.2),.34,.26,.006,X,.22,.282,.004);cano(F,cromo,.012,[X-.17,.585,.31],[X+.17,.585,.31]);for(const s of [-1,1])cano(F,cromo,.008,[X+s*.15,.585,.28],[X+s*.15,.585,.31])
    bx(F,tinta(0x1f262b,.15,.45),.52,.03,.57,X,.82,0,.008)
    for(let i=0;i<5;i++){const a=X-.17+i*.085;cano(F,aco,.022,[a,.7,.275],[a,.7,.29]);cano(F,i===2?tinta(0xe53935,.4):escuro,.018,[a,.7,.29],[a,.7,.312]);bx(F,branco,.004,.018,.002,a,.7,.313,0)}
    const C=P.cano,gas=tinta(0xff8f00,.35,.4);mangueira(C,gas,.013,[[-.08,.15,-.25],[.05,.15,-.235],[.15,.16,-.22],[.15,.4,-.19],[.15,.7,-.15]],30);mangueira(C,gas,.013,[[.15,.7,-.15],[.15,.8,-.09],[.15,.83,0],[.15,.85,0]],14)
    cano(C,gas,.012,[.15,.7,-.15],[.15,.7,.2]);cano(C,gas,.012,[X-.18,.7,.22],[X+.18,.7,.22]);cano(C,gas,.012,[.15,.7,.2],[.15,.7,.22]);for(let i=0;i<5;i++)cano(C,latao,.014,[X-.17+i*.085,.7,.22],[X-.17+i*.085,.7,.265])
    const Qm=P.queimador,fosco=tinta(0x2b2b2b,.8,.3)
    for(const [dx,dz,r] of [[0,0,.075],[-.17,-.17,.04],[.17,-.17,.04],[-.17,.17,.04],[.17,.17,.04]]){
      Qm.disco(aco,X+dx,.85,dz,r*.9,.022,22);Qm.disco(fosco,X+dx,.872,dz,r*.72,.014,22);Qm.disco(latao,X+dx,.886,dz,r*.34,.006,14)
      if(r>.05)for(let i=0;i<20;i++){const a=i*TAU/20;Qm.bola(preto,X+cs(a)*r*.86,.866,sn(a)*r*.86,.005,.004,.005,{q:0})}
      for(let i=0;i<4;i++){const a=i*pi/2+pi/4;cano(Qm,fosco,.007,[X+dx+cs(a)*r*1.5,.851,dz+sn(a)*r*1.5],[X+dx+cs(a)*r*1.4,.925,dz+sn(a)*r*1.4]);cano(Qm,fosco,.007,[X+dx+cs(a)*r*1.4,.925,dz+sn(a)*r*1.4],[X+dx+cs(a)*r*.8,.925,dz+sn(a)*r*.8])}
    }
    const chamas=Array.from({length:14},(_,i)=>{const a=i*TAU/14,c=novo('chama',X+cs(a)*.07,.874,sn(a)*.07);c.g.rotation.order='YXZ';c.g.rotation.set(.45,pi/2-a,0);c.t.torno(brilho(0x2f7de1,1.5,.85),[[0,0],[.011,.012],[.007,.038],[0,.062]],{n:7});c.t.torno(brilho(0xb3e5fc,2),[[0,.004],[.005,.012],[0,.03]],{n:5});return c.g})
    return tc=>{chamas.forEach((g,i)=>g.scale.y=.85+.3*Math.abs(sn(tc*9+i*1.7)));bolhas.forEach((b,i)=>{const u=(tc*.6+sorteio(i,3))%1;b.position.y=.1+.205*u;b.scale.setScalar(.6+.6*u)});espelho.g.scale.setScalar(1+.05*sn(tc*7))}
  })
}

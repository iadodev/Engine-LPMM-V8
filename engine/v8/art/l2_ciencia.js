import {Box3,Vector3} from 'three'
import {SCENERY} from '../../../assets/scenery/kit.js'
import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'

// Ciência e energia. Medidas, pivôs, parâmetros e ciclos seguem os modelos antigos (os fluxos passam pelos mesmos pontos).
const sn=Math.sin,cs=Math.cos,lim=q=>Math.max(0,Math.min(1,q)),TAU=2*pi
const aco=tinta(0x9aaab4,.35,.6),latao=tinta(0xc9a24a,.34,.7),cobre=tinta(0xc9773f,.35,.7),escuro=tinta(0x263038,.45,.3),branco=tinta(0xf2f4f5,.3),ouro=tinta(0xe0b23c,.3,.75)
const linha=(t,c,a,b,r,n=8)=>t.talo(c,[a,b],r,r,n)
// Bola facetada com cor por face: lat de -pi/2 a pi/2, lon de 0 a 2pi.
const globo=(t,r,cor,n=32,m=20)=>t.torno(cor(0,0,0,0),Array.from({length:m+1},(_,j)=>{const a=-pi/2+pi*j/m;return [j===0||j===m?0:r*cs(a),r*sn(a)]}),{n,cores:(i,j)=>cor(-pi/2+pi*(j+.5)/m,(i+.5)*TAU/n,i,j)})
const manchas=(la,lo,s)=>sn(3*lo+s)*cs(2.3*la+s*2)+.6*sn(5*lo-4*la+s*3)+.35*cs(9*lo+7*la)

const ATOMO={H:0xf4f6f8,O:0xe53935,C:0x3c4248,N:0x1e88e5,Na:0xab47bc,Cl:0x43a047}
const MOL={H2O:[['O',[0,0,0]],['H',[-.75,-.55,0]],['H',[.75,-.55,0]]],CO2:[['C',[0,0,0]],['O',[-1,0,0]],['O',[1,0,0]]],
 O2:[['O',[-.5,0,0]],['O',[.5,0,0]]],N2:[['N',[-.5,0,0]],['N',[.5,0,0]]],H2:[['H',[-.35,0,0]],['H',[.35,0,0]]],
 CH4:[['C',[0,0,0]],['H',[0,.95,0]],['H',[.9,-.32,0]],['H',[-.45,-.32,.78]],['H',[-.45,-.32,-.78]]],
 NH3:[['N',[0,.1,0]],['H',[.85,-.35,0]],['H',[-.42,-.35,.74]],['H',[-.42,-.35,-.74]]],NaCl:[['Na',[-.55,0,0]],['Cl',[.55,0,0]]]}

export const L2_CIENCIA={
 circuito(m,p){const {t}=m,madeira=0xa9743f
  t.caixa(madeira,0,.03,0,2,.06,1.2,.02);for(let i=0;i<5;i++)t.caixa(tom(madeira,.84),0,.0605,-.48+i*.24,1.96,.001,.012,0)
  for(const x of [-.94,.94])for(const z of [-.54,.54]){t.disco(latao,x,.06,z,.028,.008,10);t.caixa(escuro,x,.069,z,.036,.003,.007,0)}
  // Pilha deitada: corpo, faixas, polos e berço.
  const pil=(c,x0,x1,r)=>linha(t,c,[x0,.16,.2],[x1,.16,.2],r,20)
  pil(0x263238,-.81,-.55,.1);pil(tinta(0xd8892f,.35,.4),-.55,-.39,.1);pil(aco,-.82,-.808,.092);pil(aco,-.392,-.378,.092);pil(aco,-.378,-.35,.034)
  t.caixa(branco,-.47,.262,.2,.07,.006,.018,0);t.caixa(branco,-.47,.262,.2,.018,.006,.07,0);t.caixa(branco,-.73,.262,.2,.07,.006,.018,0)
  for(const x of [-.74,-.46]){t.caixa(escuro,x,.085,.2,.07,.05,.22,.008);for(const s of [-1,1])t.caixa(escuro,x,.13,.2+s*.108,.07,.09,.018,.004)}
  const fio=(c,pts)=>{t.talo(c,pts,.016,.016,8);for(const q of pts)t.bola(c,...q,.017,.017,.017,{q:1})}
  fio(0xe53935,[[-.35,.16,.2],[-.22,.12,.2],[.54,.12,.2]]);fio(0xe53935,[[.66,.12,.2],[.78,.12,.12],[.78,.12,-.22],[.6,.12,-.3],[.17,.12,-.3]])
  fio(0x1c242b,[[-.17,.12,-.3],[-.7,.12,-.3],[-.88,.12,-.18],[-.88,.13,.1],[-.82,.16,.2]])
  // Interruptor de faca: base de louça, dois bornes de cobre e a lâmina que baixa.
  t.caixa(branco,0,.072,-.3,.44,.03,.16,.012)
  for(const x of [-.14,.15]){t.disco(latao,x,.085,-.3,.028,.018,12);for(const s of [-1,1])t.caixa(cobre,x,.12,-.3+s*.022,.03,.05,.008,.002)}
  const alav=m.parte(-.13,.12,-.3),L=alav.t
  L.caixa(cobre,.15,0,0,.3,.016,.026,.004);linha(L,aco,[0,0,-.04],[0,0,.04],.011);linha(L,escuro,[.29,0,0],[.33,.06,0],.014);L.bola(0xd33b30,.34,.075,0,.034,.034,.034,{q:2})
  // Lâmpada: soquete, rosca de latão, bulbo, hastes e filamento.
  t.disco(branco,.6,.06,.2,.095,.035,18);t.disco(latao,.6,.095,.2,.056,.055,18)
  for(let i=0;i<4;i++)t.em(.6,.1+i*.014,.2,()=>t.anel(tom(0xc9a24a,.75),.057,.005,{n:18,m:5}))
  const bulbo=m.parte(.6,.23,.2),B=bulbo.t,vidro=brilho(0xfff0b0,1,.42)
  globo(B,.11,()=>vidro,20,14);B.torno(vidro,[[.048,-.085],[.066,-.06]],{n:20})
  const fil=m.parte(.6,.23,.2),F=fil.t,fc=brilho(0xffb020,1)
  F.talo(fc,[[-.035,.01,0],[-.022,.035,0],[-.01,.012,0],[0,.035,0],[.01,.012,0],[.022,.035,0],[.035,.01,0]],.006,.006,5)
  for(const s of [-1,1])linha(t,aco,[.6+s*.014,.15,.2],[.6+s*.035,.24,.2],.004,5)
  const mats=[]
  const set=q=>{const k=lim(q);alav.g.rotation.z=(1-k)*.6;for(const [x,f] of mats)x.emissiveIntensity=f*k;if(m.luz.ref)m.luz.ref.intensity=3*k}
  return {setProgress:set,mexem:[alav.g,bulbo.g,fil.g],solto:[],luz:[0xffe066,3,5,1.5,[.6,.23,.2]],
   inicio:()=>{for(const [o,f] of [[bulbo,.8],[fil,2.4]])o.g.traverse(x=>{if(x.isMesh){x.material=x.material.clone();mats.push([x.material,f])}});set(p.progress);queueMicrotask(()=>set(p.progress))}}},

 prisma(m,p){const {t}=m,T=p.tamanho,r=T*.5,P=[0,1,2].map(i=>[sn(i*TAU/3)*r,cs(i*TAU/3)*r])
  const vidro=tinta(0xbfe9fb,.04,0,.34),topo=tinta(0xe6f8ff,.1,0,.6),quina=tinta(0xf4fdff,.08,.2),y0=T*.06,y1=T
  for(let i=0;i<3;i++){const [a,b]=P[i],[c,d]=P[(i+1)%3];t.tri(vidro,[a,y0,b],[c,y0,d],[c,y1,d]);t.tri(vidro,[a,y0,b],[c,y1,d],[a,y1,b])
   linha(t,quina,[a,y0,b],[a,y1,b],T*.012,6);for(const y of [y0,y1])linha(t,quina,[a,y,b],[c,y,d],T*.012,6)}
  for(const y of [y0,y1])t.tri(topo,...[0,1,2].map(i=>[P[i][0],y,P[i][1]]),1)
  // Franja de dispersão junto de uma quina, e o berço preto.
  const [a,b]=P[0],[c,d]=P[1];[0xe53935,0xfb8c00,0xfdd835,0x43a047,0x1e88e5,0x7e57c2].forEach((k,i)=>{const u=.12+i*.045,x=a+(c-a)*u,z=b+(d-b)*u;linha(t,brilho(k,.5,.75),[x+.004,y0+T*.05,z+.004],[x+.004,y1-T*.05,z+.004],T*.009,5)})
  t.disco(escuro,0,0,0,r*1.12,T*.04,24);t.disco(tinta(0x3b4750,.4,.4),0,T*.04,0,r*1.02,T*.02,24)},

 atomo(m,p){const R=p.tamanho/2,y=Math.max(p.altura,R*1.12),N=m.parte(0,y,0)
  for(let i=0;i<14;i++){const h=1-2*(i+.5)/14,a=i*2.39996,q=Math.sqrt(1-h*h),d=R*(i<3?.04:.15),k=R*.11
   N.t.bola(tinta(i%2?0xe53935:0x90a4ae,.3),cs(a)*q*d,h*d,sn(a)*q*d,k,k,k,{q:2})}
  const orbs=[]
  for(let i=0;i<p.eletrons;i++){const o=m.parte(0,0,0,N.g);o.g.rotation.set(i*pi/p.eletrons,0,i*.8)
   o.t.em(0,0,0,()=>o.t.anel(brilho(0x90caf9,.6,.75),R,Math.max(.006,R*.012),{n:64,m:5}),pi/2)
   const e=m.parte(R,0,0,o.g),k=R*.075;e.t.bola(brilho(0x42a5f5,.9),0,0,0,k,k,k,{q:3});e.t.bola(brilho(0x90caf9,.6,.3),0,0,0,k*1.6,k*1.6,k*1.6,{q:2})
   orbs.push({g:e.g,f:i*1.3,v:2+i*.3})}
  const update=tt=>{for(const {g,f,v} of orbs)g.position.set(cs(tt*v+f)*R,sn(tt*v+f)*R,0)}
  return {mexem:orbs.map(o=>o.g),update,inicio:()=>update(0)}},

 molecula(m,p){const k=p.tamanho,c=m.parte(0,p.altura,0),t=c.t,L=MOL[p.formula]||[['O',[0,0,0]]]
  const raio=e=>(e==='H'?.28:e==='Cl'||e==='Na'?.5:.42)*k,pos=q=>q.map(v=>v*k),mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
  for(const [e,q] of L){const r=raio(e);t.bola(tinta(ATOMO[e],.25),...pos(q),r,r,r,{q:4})}
  const n=p.formula==='N2'?3:p.formula==='CO2'||p.formula==='O2'?2:1,rb=(n>1?.048:.075)*k
  for(let i=1;i<L.length;i++){const a=pos(L[0][1]),b=pos(L[i][1])
   // Ligação meio a meio, na cor de cada átomo; dupla e tripla lado a lado.
   for(let j=0;j<n;j++){const dy=(j-(n-1)/2)*.15*k,A=[a[0],a[1]+dy,a[2]],B=[b[0],b[1]+dy,b[2]],M=mix(A,B,.5)
    linha(t,tom(ATOMO[L[0][0]],.82),A,M,rb,12);linha(t,tom(ATOMO[L[i][0]],.82),M,B,rb,12)}}
  return {mexem:[c.g],update:tt=>{c.g.rotation.y=tt*.6}}},

 molecula_agua(m){const lista=SCENERY.molecula_agua.partes,G={},P={},partes={},Y=.62,ang=104.5/2*pi/180
  for(const q of lista){const o=m.parte(0,0,0);o.g.name='parte:'+q.nome;G[q.nome]=o.g;P[q.nome]=o.t}
  const S=P.suporte
  S.torno(0x455a64,[[0,0],[.18,0],[.18,.018],[.16,.032],[.05,.04],[.022,.065],[0,.065]],{n:32});S.em(0,.033,0,()=>S.anel(latao,.145,.006,{n:32,m:5}))
  linha(S,aco,[0,.05,0],[0,Y-.19,0],.012,12);S.torno(0x455a64,[[0,-.035],[.02,-.035],[.055,.012],[.045,.016],[0,-.004]],{n:20,y:Y-.19})
  const O=m.parte(0,Y,0,G.oxigenio);O.t.bola(tinta(0xe53935,.22),0,0,0,.2,.2,.2,{q:4})
  const bracos=[]
  for(const s of [-1,1]){const h=m.parte(0,Y,0,G.hidrogenio),l=m.parte(0,Y,0,G.ligacao)
   h.t.bola(tinta(0xf4f6f8,.22),0,-.32,0,.12,.12,.12,{q:4})
   linha(l.t,0xb0bec5,[0,-.18,0],[0,-.22,0],.04,14);linha(l.t,branco,[0,-.2,0],[0,-.23,0],.028,14)
   bracos.push([h.g,l.g,s])}
  P.nuvem.bola(tinta(0x64b5f6,.1,0,.18),0,Y-.08,0,.5,.42,.3,{q:4})
  const orb=[]
  for(let i=0;i<4;i++){const o=m.parte(0,Y,0,G.eletrons);o.g.rotation.set(i*.8,i*1.3,0);const g=m.parte(0,0,0,o.g);g.t.bola(brilho(0x29b6f6,.8),.28,0,0,.025,.025,.025,{q:2});orb.push(g.g)}
  const ciclo=tc=>{const a=ang+.1*sn(tc*5);for(const [h,l,s] of bracos)h.rotation.z=l.rotation.z=s*a;orb.forEach((g,i)=>{g.rotation.y=tc*(2+i*.3)})}
  return {partes,ciclo,inicio(){ciclo(0);m.r.parent.updateMatrixWorld(true)
   for(const q of lista){const c=new Box3().setFromObject(G[q.nome]).getCenter(new Vector3());partes[q.nome]={...q,obj:G[q.nome],centro:c}}}}},

 dna(m,p){const c=m.parte(0,.2,0),t=c.t,H=p.altura,n=Math.round(H*7),R=.45,fase=pi*.83
  const P=(u,s)=>{const a=u*.5+s;return [cs(a)*R,u/n*H,sn(a)*R]}
  const fita=[tinta(0x26c6da,.3),tinta(0x7e57c2,.3)],par=[[0xe53935,0x43a047],[0x1e88e5,0xfdd835],[0x43a047,0xe53935],[0xfdd835,0x1e88e5]]
  for(const [j,s] of [0,fase].entries())t.talo(fita[j],Array.from({length:(n-1)*4+1},(_,i)=>P(i/4,s)),.04,.04,8)
  for(let i=0;i<n;i++){const a=P(i,0),b=P(i,fase),u=q=>a.map((v,k)=>v+(b[k]-v)*q),[x,y]=par[(i*7+(i>>2))%4]
   for(const [j,q] of [a,b].entries())t.bola(tom(j?0x7e57c2:0x26c6da,1.18),...q,.068,.068,.068,{q:2})
   linha(t,x,u(0),u(.47),.027);linha(t,y,u(.53),u(1),.027)
   for(const q of [.485,.515])t.bola(branco,...u(q),.011,.011,.011,{q:1})}
  return {mexem:[c.g],update:tt=>{c.g.rotation.y=tt*.8}}},

 placa_eletronica(m,p){const k=p.tamanho/.4,{t}=m,verde=tinta(0x1f7a3a,.45),trilha=tinta(0x4fb35f,.4,.3),chip=tinta(0x1b1f23,.35),y=.016
  t.em(0,0,0,()=>{
   t.caixa(verde,0,.008,0,.4,.016,.28,.004)
   for(const x of [-.185,.185])for(const z of [-.125,.125]){t.disco(ouro,x,y,z,.009,.0008,12);t.disco(chip,x,y+.0008,z,.0045,.0004,10)}
   const via=pts=>{for(let i=1;i<pts.length;i++)linha(t,trilha,[pts[i-1][0],y,pts[i-1][1]],[pts[i][0],y,pts[i][1]],.0016,4);for(const [x,z] of [pts[0],pts.at(-1)])t.disco(ouro,x,y,z,.0034,.0012,8)}
   for(let i=0;i<6;i++){via([[-.02,-.04+i*.008],[.02+i*.006,-.04+i*.008],[.04+i*.006,.02+i*.008],[.1,.02+i*.008]]);via([[-.1,-.04+i*.008],[-.13-i*.004,-.04+i*.008],[-.155-i*.004,.03+i*.009]])}
   // Processador com pinos nos quatro lados.
   t.caixa(chip,-.06,y+.006,-.02,.08,.012,.08,.002);t.caixa(tinta(0x8b959c,.3,.7),-.06,y+.013,-.02,.05,.002,.05,.001);t.disco(branco,-.09,y+.012,-.05,.004,.0006,10)
   for(let i=0;i<9;i++)for(const s of [-1,1]){const d=-.032+i*.008;t.caixa(aco,-.06+d,y+.002,-.02+s*.044,.0035,.003,.01,0);t.caixa(aco,-.06+s*.044,y+.002,-.02+d,.01,.003,.0035,0)}
   // Memórias, capacitores eletrolíticos, resistores, barra de pinos, porta metálica e conector dourado.
   for(const x of [.06,.12]){t.caixa(chip,x,y+.005,.075,.045,.01,.03,.001);for(let i=0;i<6;i++)for(const s of [-1,1])t.caixa(aco,x-.017+i*.0068,y+.0015,.075+s*.018,.003,.002,.006,0)}
   for(const [x,z,c] of [[.05,-.035,0x1e88e5],[.085,-.035,0x1e88e5],[.12,-.035,0x35404a]]){t.disco(c,x,y,z,.012,.03,16);t.disco(aco,x,y+.03,z,.011,.002,16);t.caixa(chip,x,y+.0322,z,.016,.0006,.002,0);t.caixa(branco,x,y+.015,z+.0118,.005,.028,.001,0)}
   for(let i=0;i<5;i++){const x=-.11+i*.03,z=.06;linha(t,aco,[x,y+.003,z-.022],[x,y+.003,z+.022],.0012,4);linha(t,0xd9b98a,[x,y+.006,z-.012],[x,y+.006,z+.012],.0052,8);[0x8d4a22,0xc62828,[0xfbc02d,0x2e7d32,0x6d4c41][i%3]].forEach((c,j)=>linha(t,c,[x,y+.006,z-.008+j*.006],[x,y+.006,z-.005+j*.006],.0057,8))}
   t.caixa(chip,-.03,y+.005,-.115,.14,.01,.016,.001);for(let i=0;i<14;i++)t.caixa(ouro,-.093+i*.0097,y+.015,-.115,.0028,.012,.0028,0)
   t.caixa(aco,.172,y+.018,-.065,.062,.036,.055,.003);t.caixa(chip,.204,y+.018,-.065,.001,.022,.04,0)
   for(let i=0;i<16;i++)t.caixa(ouro,-.01+i*.009,y+.0005,.128,.0055,.001,.022,0)
  },0,0,0,k)
  const leds=[0xff1744,0x00e676,0x2979ff].map((c,i)=>{const l=m.parte((-.16+i*.024)*k,.016*k,.11*k);l.t.caixa(branco,0,.002*k,0,.014*k,.004*k,.011*k,.001*k);l.t.bola(brilho(c,2),0,.006*k,0,.007*k,.006*k,.007*k,{q:2});return l.g})
  return {mexem:leds,update:tt=>leds.forEach((l,i)=>{l.visible=sn(tt*(3+i*1.7)+i)>-.2})}},

 painel_solar(m,p){const {t}=m,a=p.inclinacao*pi/180,cel=tinta(0x16306e,.18,.4),prata=tinta(0xc3ccd4,.3,.7),n=p.linhas
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*2.3
   t.em(x,.9,0,()=>{
    t.caixa(tinta(0xe8ecef,.5),0,.025,0,2.04,.012,1.34,0)
    for(const s of [-1,1]){t.caixa(prata,0,.035,s*.685,2.12,.06,.035,.006);t.caixa(prata,s*1.0425,.035,0,.035,.06,1.34,.006)}
    for(let c=0;c<6;c++)for(let l=0;l<4;l++){const cx=-.84+c*.336,cz=-.495+l*.33
     t.caixa((c*3+l)%5?cel:tinta(0x1d3d88,.18,.4),cx,.035,cz,.322,.01,.316,.004)
     for(const d of [-.075,.075])t.caixa(prata,cx+d,.041,cz,.006,.002,.316,0)}
    for(const s of [-1,1])t.caixa(aco,0,-.01,s*.42,2.02,.045,.06,.006)
    t.caixa(escuro,0,-.012,-.1,.24,.05,.18,.01)
   },a)
   for(const s of [-1,1]){const zz=s*.42*cs(a),alto=.9-s*.42*sn(a)-.035
    for(const q of [-.7,.7]){t.caixa(0xa9adb0,x+q,.04,zz,.2,.08,.2,.015);linha(t,aco,[x+q,.07,zz],[x+q,alto,zz],.035,10);t.disco(escuro,x+q,.08,zz,.055,.012,10)}}
   for(const q of [-.7,.7])linha(t,aco,[x+q,.14,.42*cs(a)],[x+q,.9+.42*sn(a)-.1,-.42*cs(a)],.018,6)
   t.talo(0x20262c,[[x,.9+.1*sn(a)-.04,-.1*cs(a)],[x+.1,.55,-.3],[x+.6,.14,-.38],[x+.7,.08,-.38]],.012,.012,6)}},

 torre_energia(m,p){const {t}=m,H=p.altura,aco2=tinta(0x90a4ae,.4,.55),w=y=>.8-(y-H/2)*.05
  const C=[[-1,-1],[1,-1],[1,1],[-1,1]],q=(i,y)=>[C[i%4][0]*w(y),y,C[i%4][1]*w(y)]
  for(let i=0;i<4;i++){const [x,y,z]=q(i,0);t.caixa(0xb4b2aa,x,.12,z,.42,.24,.42,.04);linha(t,aco2,[x,.2,z],q(i,H),.065,6);t.disco(aco,x,.24,z,.13,.04,8)}
  const N=Math.max(4,Math.round(H/2)),Y=j=>.3+(H-.3)*j/N
  for(let j=0;j<N;j++)for(let i=0;i<4;i++){const a=Y(j),b=Y(j+1);linha(t,aco2,q(i,a),q(i+1,b),.022,4);linha(t,aco2,q(i+1,a),q(i,b),.022,4);linha(t,aco2,q(i,b),q(i+1,b),.03,4)}
  for(const y of [H*.75,H*.9]){const o=w(y)
   for(const s of [-1,1]){const ponta=[s*2.5,y,0]
    for(const z of [-1,1]){linha(t,aco2,[s*o,y,z*o],ponta,.05,5);linha(t,aco2,[s*o,y+.7,z*o],ponta,.035,5)
     for(const u of [.33,.66]){const x=s*(o+(2.5-o)*u);linha(t,aco2,[x,y,z*o*(1-u)],[x,y+.7*(1-u),z*o*(1-u)],.018,4)}}
    for(const u of [.33,.66]){const x=s*(o+(2.5-o)*u);linha(t,aco2,[x,y,-o*(1-u)],[x,y,o*(1-u)],.02,4)}
    linha(t,aco,[s*2.3,y,0],[s*2.3,y-.5,0],.018,6)
    for(let i=0;i<5;i++)t.disco(tinta(0x4fc3f7,.15),s*2.3,y-.44+i*.078,0,.11,.04,14,.045)
    t.bola(escuro,s*2.3,y-.5,0,.055,.04,.09,{q:1})}
   linha(t,aco2,[-2.5,y,0],[2.5,y,0],.03,4)}
  for(let i=0;i<4;i++)linha(t,aco2,q(i,H),[0,H+1,0],.035,5)
  t.bola(brilho(0xe53935,1),0,H+1.03,0,.08,.08,.08,{q:2})
  const z=w(2)+.06;t.caixa(0xf6c21c,0,2,z,.5,.4,.03,.01);t.placa(0x1b1b1b,[[.03,2.15],[-.1,1.98],[0,1.99],[-.04,1.85],[.11,2.04],[.01,2.03]].map(([x,y])=>[x,y]),.002+2*.016)},

 sistema_solar(m,p){const sol=m.parte(0,p.altura,0),cores=[0xffd54f,0xffb300,0xffe27a,0xff9416]
  globo(sol.t,1.6,(la,lo,i,j)=>brilho(cores[(i*7+j*5+i*j)%4],1.25),44,28)
  globo(sol.t,1.78,()=>brilho(0xffb300,.9,.16),32,20)
  const c=m.parte(0,p.altura,0),orb=[]
  const faixa=(la,cs_)=>cs_[Math.floor((la/pi+.5)*cs_.length)%cs_.length]
  const P=[
   ['mercurio',.4,(la,lo)=>manchas(la*2,lo*2,1)>.6?0x777472:manchas(la*3,lo*3,4)>.7?0xb9b5b0:0x9b9794],
   ['venus',.95,(la,lo)=>[0xe6b36a,0xf0c886,0xd99c55][Math.floor((la*3+sn(lo*2+la*4)*.8+6))%3]],
   ['terra',1,(la,lo)=>Math.abs(la)>1.22?0xf4f8fb:manchas(la,lo,2)>.45?(manchas(la*2,lo*2,5)>.5?0xc2a465:0x4f9a45):manchas(la*2,lo*2,8)>1?0xe9f3fa:0x2f7fd8],
   ['marte',.55,(la,lo)=>Math.abs(la)>1.25?0xf4ece6:manchas(la,lo,6)>.5?0x8a2f0a:0xc1440e],
   ['jupiter',2.5,(la,lo)=>((la+.35)/.17)**2+((lo-1.3)/.34)**2<1?0xc24a2c:faixa(la+.04*sn(lo*5+la*9),[0x9c7356,0xd8b08c,0xb07a50,0xefd9c0,0xc18c63,0xf3e3cb,0xa9704a,0xe2c29d,0xb98560,0xefd9c0,0x9c7356])],
   ['saturno',2.1,(la)=>faixa(la,[0xb89a5e,0xe3c78f,0xc9a86a,0xf0dba8,0xd9bb7e,0xf3e2b6,0xc9a86a,0xe3c78f,0xb89a5e])],
   ['urano',1.5,(la)=>Math.abs(la)>1.1?0xb9eef0:Math.abs(la-.4)<.1?0x7ed0da:0x8fe0e6],
   ['netuno',1.45,(la,lo)=>((la+.4)/.2)**2+((lo-1.5)/.4)**2<1?0x23388f:Math.abs(la-.35)<.09&&sn(lo*3)>0?0xbfd2ff:manchas(la*2,lo,3)>.8?0x5a7bea:0x3f5fe0]]
  P.forEach(([nome,rr,cor],i)=>{const R=3+i/7*(p.raio-3),r=Math.max(.25,rr*.35)
   c.t.anel(brilho(0xffffff,.4,.3),R,.018,{n:128,m:4})
   const pg=m.parte(R,0,0,c.g),pl=m.parte(0,0,0,pg.g);globo(pl.t,r,cor,36,22)
   // Anéis de Saturno em faixas, com a divisão de Cassini vazia.
   if(nome==='saturno')pg.t.em(0,0,0,()=>{for(const [a,b,k] of [[1.3,1.55,0xa8926a],[1.55,1.82,0xe6d2a4],[1.9,2.1,0xd9c08f]])for(let j=0;j<64;j++){const v=(d,h)=>[cs(h*TAU/64)*d*r,0,sn(h*TAU/64)*d*r];pg.t.tri(k,v(a,j),v(b,j+1),v(b,j),1);pg.t.tri(k,v(a,j),v(a,j+1),v(b,j+1),1)}},.42)
   orb.push({pg:pg.g,pl:pl.g,R,v:1.2/Math.sqrt(R),f:i*1.3})})
  const update=tt=>{sol.g.rotation.y=tt*.15;for(const {pg,pl,R,v,f} of orb){const a=f+tt*v*p.velocidade;pg.position.set(cs(a)*R,0,sn(a)*R);pl.rotation.y=tt}}
  return {mexem:[sol.g,...orb.flatMap(o=>[o.pg,o.pl])],update,inicio:()=>update(0),luz:[0xfff1c4,8,p.raio*3,1,[0,p.altura,0]]}}
}

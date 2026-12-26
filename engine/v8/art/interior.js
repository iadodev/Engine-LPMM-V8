import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {giraZ} from './household.js'
import {display} from '../../../assets/scenery/telas74.js'
import {sn,cs,suave,preto,creme,cromo,latao,sorteio} from './cenario.js'

// Móveis e aparelhos. Medidas, pivôs, assentos, portas e userData dos modelos antigos (V7).
const vidro=tinta(0xcfe9f2,.06,.05,.22),inox=tinta(0xb9c3c9,.3,.5),ferro=tinta(0x22262a,.45,.35),borracha=0x23272b,grau=pi/180
const roupa=[0xd8402f,0x2f6fae,0xe3a93b,0x43a06a,0xf2efe6,0x7a4fa3,0xd9743a,0x2f8f96]
// Cordão de pontos de costura entre dois cantos.
const costura=(t,c,a,b,n)=>{for(let i=0;i<n;i++){const u=(i+.18)/n,v=(i+.72)/n;t.talo(c,[u,v].map(k=>a.map((q,j)=>q+(b[j]-q)*k)),.0016,.0016,4)}}
const contorno=(t,c,w,d,y,z=0,n=14)=>{for(const s of [-1,1]){costura(t,c,[-w/2,y,z+s*d/2],[w/2,y,z+s*d/2],n);costura(t,c,[s*w/2,y,z-d/2],[s*w/2,y,z+d/2],n)}}
const botao=(t,x,y,z,r,c)=>giraZ(t,x,y,z,()=>t.torno(c,[[0,0],[r,0],[r*.92,r*.9],[r*.55,r*1.1],[0,r*1.15]],{n:16}))
const alca=(t,x,y,z,h,c=cromo,deitada)=>{const [dx,dy]=deitada?[h/2,0]:[0,h/2];t.talo(c,[[x-dx,y-dy,z],[x-dx,y-dy,z+.022],[x+dx,y+dy,z+.022],[x+dx,y+dy,z]],.007,.007,8);for(const s of [-1,1])botao(t,x+s*dx,y+s*dy,z,.009,c)}
// Casca de chapas: oca de verdade, para o corte mostrar o miolo. aberta: 'frente' ou 'cima'.
const casca=(t,fora,dentro,x0,y0,z0,x1,y1,z1,e,aberta)=>{const w=x1-x0,h=y1-y0,d=z1-z0,xm=(x0+x1)/2,ym=(y0+y1)/2,zm=(z0+z1)/2
  for(const [x,s] of [[x0+e/2,1],[x1-e/2,-1]]){t.caixa(fora,x,ym,zm,e,h,d,e*.2);t.caixa(dentro,x+s*(e/2+.001),ym,zm,.002,h-e*2,d-e*2,0)}
  t.caixa(fora,xm,y0+e/2,zm,w-e*2,e,d,e*.15);t.caixa(dentro,xm,y0+e+.001,zm,w-e*2,.002,d-e*2,0)
  t.caixa(fora,xm,ym,z0+e/2,w-e*2,h,e,e*.15);t.caixa(dentro,xm,ym,z0+e+.001,w-e*2,h-e*2,.002,0)
  if(aberta!=='cima'){t.caixa(fora,xm,y1-e/2,zm,w-e*2,e,d,e*.15);t.caixa(dentro,xm,y1-e-.001,zm,w-e*2,.002,d-e*2,0)}
  if(aberta!=='frente')t.caixa(fora,xm,ym,z1-e/2,w-e*2,h,e,e*.15)}
// Peças de roupa dobradas, com o vinco da dobra na frente.
const pilha=(t,x,y,z,w,d,n,i=0)=>{for(let k=0;k<n;k++){const c=roupa[(i+k*3)%8],q=w*(.9+.1*sorteio(i,k));t.caixa(c,x,y+.018+k*.036,z,q,.034,d,.014);t.caixa(tom(c,.72),x,y+.018+k*.036,z+d/2+.001,q*.86,.004,.002,0)}}

// Guarda-roupa de duas portas: a mesma peça nas três cores.
function armario(m,p){
  const {t}=m,c=tinta(p.cor,.55),e=tinta(tom(p.cor,.82),.6),f=tinta(0xd9c7a8,.8),W=1.2,H=2,zF=.255
  for(const s of [-1,1])for(const z of [-.22,.19]){t.caixa(e,s*.54,.03,z,.07,.06,.07,.008)}
  t.caixa(e,0,.035,.19,1.02,.045,.02,.003)
  casca(t,c,f,-W/2,.06,-.275,W/2,H-.03,zF,.018,'frente')
  t.caixa(c,0,H-.018,-.005,W+.0,.036,.55,.01);t.caixa(e,0,H-.042,.262,W-.02,.012,.012,.003)
  // Prateleiras com roupa à esquerda; cabides à direita; sapatos embaixo.
  t.caixa(f,0,1.03,-.02,.018,1.86,.49,0)
  for(const [k,y] of [.5,.92,1.34,1.68].entries()){t.caixa(f,-.296,y,-.02,.57,.018,.49,.002);pilha(t,-.43,y+.009,-.02,.24,.32,2+k%3,k);pilha(t,-.16,y+.009,-.02,.24,.32,4-k%3,k+4)}
  pilha(t,-.3,.078,-.02,.36,.34,3,6)
  t.talo(cromo,[[.012,1.72,-.02],[.582,1.72,-.02]],.011,.011,8);t.caixa(f,.296,1.8,-.02,.57,.018,.49,.002);t.caixa(0x8a6a4a,.27,1.87,-.04,.36,.12,.3,.012);t.caixa(creme,.27,1.87,.112,.12,.05,.004,0)
  for(let k=0;k<6;k++)t.em(.085+k*.088,1.72,-.02,()=>{const q=roupa[(k*3+1)%8],h=.62+.18*(k%3);t.talo(cromo,[[0,.02,0],[0,.035,.012],[0,.012,.018],[0,-.04,0]],.003,.003,5);t.talo(0x8a5a35,[[-.17,-.11,0],[0,-.04,0],[.17,-.11,0]],.007,.007,6);t.placa(q,[[-.14,-h],[.14,-h],[.13,-.3],[.19,-.32],[.21,-.13],[.07,-.05],[0,-.09],[-.07,-.05],[-.21,-.13],[-.19,-.32],[-.13,-.3]],.03);t.caixa(tom(q,.75),0,-(h+.1)/2,.017,.006,h-.14,.004,0)},0,pi/2)
  for(const [x,q] of [[.14,0x2b2f33],[.34,0xb5402f]])for(const d of [-.05,.05]){t.caixa(q,x+d,.11,.02,.075,.05,.18,.022);t.caixa(creme,x+d,.083,.02,.082,.012,.19,.004)}
  const portas=[-1,1].map((s,k)=>{const g=m.parte(s*.6,.064,zF),q=g.t,x=-s*.3,h=1.92;g.g.name='porta_'+k
    q.caixa(c,x,h/2,.006,.594,h,.014,.003);for(const a of [-1,1]){q.caixa(c,x+a*.262,h/2,.018,.07,h,.012,.003);for(const y of [.035,h*.52,h-.035])q.caixa(c,x,y,.018,.454,.07,.012,.003)}
    for(const [y,a] of [[h*.275,h*.52-.19],[h*.75,h*.48-.19]])q.caixa(e,x,y,.015,.39,a,.008,.003)
    alca(q,x-s*.245,h*.5,.024,.24);for(const y of [.22,h*.5,h-.22]){q.disco(inox,-s*.008,y-.035,.01,.008,.07,8);q.caixa(inox,-s*.035,y,-.001,.05,.05,.004,0)}
    return g.g})
  const set=q=>portas.forEach((g,k)=>{g.rotation.y=(k?1:-1)*suave(q*1.15-k*.05)*100*grau})
  return {setProgress:set,mexem:portas,ocoV72:true,inicio:()=>set(p.progress??0)}
}
// Cômoda de três gavetas: a mesma peça nas três cores.
function comoda(m,p){
  const {t}=m,c=tinta(p.cor,.55),e=tinta(tom(p.cor,.8),.6),frente=tinta(tom(p.cor,1.12),.5),f=tinta(0xd9c7a8,.8),H=.85,zF=.205,n=3,pe=.06,esp=.02
  for(const x of [-1,1])for(const z of [-1,1]){t.torno(e,[[.016,0],[.028,pe]],{n:10,x:x*.45,z:z*.165});t.torno(latao,[[.017,0],[.019,.014]],{n:10,x:x*.45,z:z*.165})}
  casca(t,c,f,-.5,pe,-.225,.5,H-.028,zF,esp,'frente');t.caixa(c,0,H-.014,-.004,1,.028,.442,.008);t.caixa(e,0,H-.033,zF+.004,.98,.01,.008,.002)
  const vao=(H-pe-2*esp)/n
  for(let k=1;k<n;k++)t.caixa(f,0,pe+esp+k*vao-.004,0,.956,.008,.39,0)
  const gavetas=Array.from({length:n},(_,k)=>{const g=m.parte(0,0,0),q=g.t,y0=pe+esp+k*vao+.003,h=vao-.012,za=-.185,zb=zF-.004;g.g.name='gaveta_'+k
    q.caixa(f,0,y0+.006,(za+zb)/2,.93,.012,zb-za,0);for(const s of [-1,1])q.caixa(f,s*.459,y0+h*.42,(za+zb)/2,.012,h*.8,zb-za,.002);q.caixa(f,0,y0+h*.42,za,.93,h*.8,.012,.002)
    q.caixa(frente,0,y0+h/2,zF+.007,.97,h+.008,.022,.005);q.caixa(c,0,y0+h/2,zF+.0185,.9,h-.05,.002,0);q.caixa(frente,0,y0+h/2,zF+.0195,.86,h-.08,.002,0)
    for(const x of [-.25,.25])alca(q,x,y0+h/2,zF+.018,.11,latao,true);botao(q,0,y0+h*.76,zF+.02,.009,latao);q.caixa(preto,0,y0+h*.76,zF+.031,.002,.008,.002,0)
    for(let j=0;j<4;j++)if((j+k)%3===2)for(const x of [-.06,.02])for(const z of [-.08,.06])q.bola(roupa[(j+k+(z>0))%8],-.345+j*.23+x,y0+.045,z,.04,.03,.04,{q:1});else pilha(q,-.345+j*.23,y0+.012,0,.2,.27,2+(j+k)%3,j+k*2)
    return g.g})
  const set=q=>gavetas.forEach((g,k)=>{g.position.z=suave(q*1.4-(n-1-k)*.12)*.279})
  return {setProgress:set,mexem:gavetas,ocoV72:true,inicio:()=>set(p.progress??0)}
}

// Sofá de três lugares: a mesma peça nas três cores de tecido. Assento a 0,41.
const sofa=(tecido,detalhe)=>(m,p)=>{const {t}=m,mad=tinta(p.cor,.6),mad2=tinta(tom(p.cor,.78),.65),pano=tinta(p.tecido??tecido,.95),vivo=tom(p.tecido??tecido,1.45),al=tinta(detalhe,.95)
  for(const s of [-1,1])for(const z of [-1,1]){t.talo(mad,[[s*.94,.012,z*.374],[s*.91,.16,z*.35]],.018,.03,10);t.disco(latao,s*.94,0,z*.374,.022,.03,10)}
  t.caixa(mad,0,.17,0,1.984,.105,.808,.022);t.caixa(latao,0,.17,.405,1.9,.008,.004,0);for(const x of [-.93,.93])botao(t,x,.17,.404,.012,latao)
  t.caixa(pano,0,.5725,-.351,1.98,.455,.153,.049)
  // Braços estofados com tampo de madeira.
  for(const s of [-1,1]){t.caixa(pano,s*.937,.392,.012,.146,.422,.83,.049);t.caixa(mad,s*.951,.61,.012,.118,.034,.8,.012);costura(t,vivo,[s*.877,.56,.4275],[s*.997,.56,.4275],6);costura(t,vivo,[s*.937,.22,.4275],[s*.937,.56,.4275],14)}
  for(let i=0;i<3;i++){const x=(i-1)*.5733
    t.caixa(pano,x,.315,.065,.565,.19,.685,.053);contorno(t,vivo,.48,.6,.4103,.065,18);t.em(x,0,0,()=>costura(t,vivo,[-.23,.315,.4085],[.23,.315,.4085],18))
    t.em(x,.59,-.224,()=>{t.caixa(pano,0,0,0,.566,.387,.148,.052);for(const y of [-.15,.15])costura(t,vivo,[-.23,y,.0748],[.23,y,.0748],18);for(const s of [-1,1]){costura(t,vivo,[s*.23,-.15,.0748],[s*.23,.15,.0748],13);botao(t,s*.1,.02,.073,.016,al)}},-.149)}
  for(const s of [-1,1])t.em(s*.74,.565,-.07,()=>{t.caixa(al,0,0,0,.28,.28,.1,.048);for(const y of [-.105,.105]){costura(t,creme,[-.105,y,.0502],[.105,y,.0502],10);costura(t,creme,[y,-.105,.0502],[y,.105,.0502],10)}botao(t,0,0,.049,.014,creme)},-.24,0,-s*.23)
  return {}}
// Estante aberta com livros, caixas e enfeites: a mesma peça nas três cores.
function estante(m,p){
  const {t}=m,c=tinta(p.cor,.6),e=tinta(tom(p.cor,.8),.65),f=tinta(tom(p.cor,1.18),.75),H=1.9,passo=(H-.104)/4
  for(const x of [-.45,.45])for(const z of [-.13,.13]){t.torno(e,[[.016,0],[.028,.06]],{n:10,x,z});t.torno(latao,[[.017,0],[.019,.014]],{n:10,x,z})}
  casca(t,c,f,-.5,.06,-.18,.5,H-.03,.18,.024,'frente');t.caixa(c,0,H-.018,0,1,.036,.36,.008)
  for(const x of [-.488,.488])t.caixa(e,x,.96,.179,.022,1.76,.002,0)
  for(let k=0;k<4;k++){const y=.084+k*passo
    if(k){t.caixa(c,0,y-.012,.002,.95,.024,.34,.004);t.caixa(e,0,y-.012,.174,.95,.012,.004,0)}
    for(const x of [-.468,.468])for(const z of [-.12,.12])t.disco(inox,x,y-.03,z,.006,.008,8)
    // Fileira de livros em pé; do outro lado um enfeite diferente por prateleira.
    const lado=k%2?1:-1;let x=lado<0?-.47:-.05
    for(let i=0;i<10;i++){const q=n=>sorteio(i+k*13,n),w=.032+.018*q(1),h=.25+.09*q(2),cor=roupa[Math.floor(q(3)*8)],fim=i===9;if(x+w>(lado<0?.05:.47))break
      t.em(x+w/2+(fim?.02:0),y,.02,()=>{t.caixa(cor,0,h/2,0,w,h,.22,.004);t.caixa(creme,0,h+.001,-.004,w*.74,.002,.21,0);for(const [a,b] of [[.8,.04],[.72,.012],[.16,.03]])t.caixa(tom(cor,q(4)>.5?1.5:.6),0,h*a,.1106,w*.96,h*b,.0014,0);t.caixa(creme,0,h*.5,.1108,w*.6,h*.18,.0014,0)},0,0,fim?.14:0);x+=w+.003}
    const ex=-lado*.27
    if(k===0){t.caixa(0x8a6a4a,ex,y+.1,0,.34,.2,.27,.012);t.caixa(0x6f5339,ex,y+.205,0,.355,.025,.285,.008);alca(t,ex,y+.11,.138,.1,latao,true);t.caixa(creme,ex,y+.06,.1365,.09,.035,.002,0)}
    else if(k===1){t.torno(0xd9694a,[[.05,0],[.075,.11],[.085,.11],[.085,.13],[.066,.13],[0,.12]],{n:16,x:ex,y});for(let i=0;i<14;i++){const a=i*2.4,r=.02+.07*sorteio(i,2);t.talo(0x3f8f4a,[[ex,y+.12,0],[ex+cs(a)*r*.6,y+.21,sn(a)*r*.6],[ex+cs(a)*r,y+.23-.03*(i%3),sn(a)*r]],.004,.002,4);t.bola(i%2?0x4fae5b:0x3a9047,ex+cs(a)*r,y+.23-.03*(i%3),sn(a)*r,.032,.012,.022,{q:1})}}
    else if(k===2){for(let i=0;i<3;i++){t.caixa(roupa[i+1],ex+.012*(i-1),y+.022+i*.043,0,.3-i*.035,.04,.22,.005,0,(i-1)*.08);t.caixa(creme,ex+.012*(i-1),y+.022+i*.043,.002,.29-i*.035,.026,.223,0,0,(i-1)*.08)}t.bola(tinta(0x2f8f96,.2),ex,y+.18,0,.052,.052,.052,{q:2});t.disco(latao,ex,y+.127,0,.03,.008,14)}
    else {t.em(ex,y+.14,-.04,()=>{t.caixa(latao,0,0,0,.22,.27,.02,.004);t.caixa(0x9fd0e8,0,0,.0112,.18,.23,.002,0);t.placa(0x4f8f4a,[[-.09,-.115],[.09,-.115],[.09,-.05],[.03,.02],[-.02,-.04],[-.05,-.01],[-.09,-.06]],.0245);t.disco(0xffd54f,.045,.06,.012,.022,.004,16)},-.12)}}
  return {ocoV72:true}
}
// TV no rack: a tela continua sendo a animada de telas74.
function tv(m,p){
  const {t}=m,W=p.tamanho,h=W*.57,L=W*1.2,mad=tinta(0x74462f,.6),frente=tinta(0xaa7953,.6),escuro=tinta(0x1c2530,.35,.2)
  for(const s of [-1,1])for(const z of [-.17,.17]){t.talo(escuro,[[s*(L/2-.03),.012,z*1.05],[s*(L/2-.08),.1,z]],.014,.024,8);t.disco(latao,s*(L/2-.03),0,z*1.05,.017,.022,8)}
  casca(t,mad,tinta(0x5a3626,.7),-L/2,.092,-.225,L/2,.478,.215,.022,'frente');t.caixa(mad,0,.489,0,L,.022,.45,.006)
  // Portas ripadas com puxador e dobradiça; nicho do meio com videogame e decodificador.
  for(const s of [-1,1]){const x=s*W*.39,w=W*.37;t.caixa(mad,s*W*.19,.285,0,.018,.342,.42,.003);t.caixa(frente,x,.285,.22,w,.342,.018,.004);for(let i=0;i<9;i++)t.caixa(mad,x-w*.42+i*w*.105,.285,.232,w*.045,.3,.008,.003);alca(t,x-s*w*.4,.3,.234,.13,latao);for(const y of [.17,.4])t.disco(inox,x+s*w*.505,y-.02,.226,.006,.04,8)}
  t.caixa(mad,0,.27,0,W*.36,.016,.41,.003)
  t.caixa(escuro,-W*.04,.315,.1,W*.22,.065,.2,.012);t.caixa(brilho(0x4be5c6,1.2),W*.045,.32,.201,.018,.008,.002,0);for(let i=0;i<6;i++)t.caixa(preto,-W*.11+i*.022,.315,.201,.01,.026,.002,0)
  t.caixa(0xe8e8e4,-.05,.15,.11,.13,.03,.075,.014);for(const s of [-1,1]){t.disco(preto,-.05+s*.035,.165,.1,.012,.012,10);t.disco(roupa[s>0?0:1],-.05+s*.035,.165,.13,.008,.006,8)}
  t.caixa(escuro,.14,.13,.09,.12,.045,.11,.008)
  // Barra de som, pé e moldura da tela.
  t.caixa(escuro,0,.533,.16,W*.62,.06,.07,.022);for(let i=0;i<25;i++)t.caixa(0x56636b,-W*.29+i*W*.0242,.533,.196,.006,.036,.002,0)
  t.caixa(inox,0,.506,-.02,W*.34,.012,.2,.004);t.caixa(inox,0,.555,-.05,.075,.1,.03,.008)
  t.talo(preto,[[W*.2,.66,-.02],[W*.21,.55,-.19],[W*.22,.48,-.232],[W*.23,.04,-.235],[W*.3,.014,-.2]],.007,.007,6);t.caixa(creme,W*.33,.022,-.19,.09,.035,.05,.008);botao(t,W*.355,.022,-.165,.007,brilho(0xff5a3c,1))
  const tampa=m.parte(0,.59,0),q=tampa.t
  q.caixa(escuro,0,h/2+.02,0,W+.03,h+.04,.026,.01);q.caixa(inox,0,.008,.0135,W+.02,.006,.002,0);q.caixa(brilho(0xff5a3c,1.3),W*.38,.011,.0142,.012,.005,.003,0);q.caixa(creme,0,.011,.0142,.07,.006,.002,0)
  for(let i=0;i<12;i++)q.caixa(preto,-W*.2+i*W*.036,h*.7,-.0135,.012,h*.16,.002,0)
  const painel=m.parte(0,h/2+.022,0,tampa.g),{animar,m:tela}=display(painel.g,p,W,h,.015,'tv',p.leve)
  return {solto:[painel.g],som:'toque',...(p.leve?{}:{update:animar,mexem:[tampa.g,tela]})}
}

export const INTERIOR={
 cadeira(m,p){const {t}=m,c=tinta(p.cor,.6),e=tinta(tom(p.cor,.82),.65),pano=tinta(0xd8c49c,.9),linha=0x8a6f45
  // Pés da frente torneados; os de trás sobem e viram o encosto. Assento a 0,49.
  for(const s of [-1,1]){t.torno(c,[[0,.012],[.016,.012],[.024,.06],[.019,.1],[.024,.15],[.022,.43],[0,.43]],{n:12,x:s*.19,z:.19});t.talo(c,[[s*.19,.012,-.202],[s*.19,.45,-.188],[s*.19,.72,-.194],[s*.19,.915,-.206]],.021,.021,8);t.bola(e,s*.19,.918,-.206,.022,.022,.022,{q:1});for(const z of [.19,-.202])t.disco(borracha,s*.19,0,z,.019,.014,10)}
  for(const s of [-1,1]){t.caixa(e,0,.415,s*.182,.36,.058,.022,.004);t.caixa(e,s*.19,.415,0,.022,.058,.36,.004);t.talo(e,[[s*.19,.17,-.197],[s*.19,.17,.19]],.011,.011,8);}
  t.talo(e,[[-.19,.17,.0],[.19,.17,0]],.011,.011,8);t.talo(e,[[-.19,.27,.19],[.19,.27,.19]],.012,.012,8)
  t.caixa(c,0,.451,0,.456,.028,.45,.01)
  t.caixa(pano,0,.4775,.022,.39,.025,.38,.012);contorno(t,linha,.356,.346,.4906,.022,13);contorno(t,tom(0xd8c49c,.7),.392,.382,.4775,.022,15)
  for(const x of [-.085,0,.085]){t.caixa(e,x,.665,-.194,.046,.36,.016,.005)}t.caixa(c,0,.5,-.192,.36,.035,.026,.006)
  t.caixa(c,0,.882,-.202,.4,.095,.026,.012);t.caixa(c,0,.93,-.204,.3,.02,.026,.008);for(const s of [-1,1]){botao(t,s*.165,.882,-.189,.008,latao);botao(t,s*.19,.415,.215,.007,latao)}
  return {}},
 porta(m,p){const {t}=m,c=tinta(p.cor,.55),e=tinta(tom(p.cor,.78),.6),alizar=tinta(0xeceff1,.6),sombra=tinta(0xc8ced2,.7)
  for(const s of [-1,1]){t.caixa(alizar,s*.49,1.075,0,.08,2.15,.12,.008);for(const z of [-.066,.066])t.caixa(alizar,s*.497,1.085,z,.072,2.17,.02,.008);t.caixa(sombra,s*.455,1.05,-.032,.014,2.09,.018,.002)}
  t.caixa(alizar,0,2.14,0,.9,.08,.12,.006);for(const z of [-.066,.066])t.caixa(alizar,0,2.144,z,1.066,.072,.02,.008);t.caixa(sombra,0,2.095,-.032,.9,.014,.018,.002)
  t.caixa(sombra,0,.006,0,.9,.012,.12,.002);t.caixa(cromo,.455,1.0,.0,.012,.16,.03,.002)
  for(const y of [.25,1.05,1.86])t.caixa(latao,-.452,y,.012,.01,.11,.03,.001)
  const g=m.parte(-.45,0,0),q=g.t;g.g.name='porta'
  q.caixa(c,.45,1.052,0,.894,2.064,.038,.004)
  for(const s of [-1,1]){for(const [y,h] of [[.45,.62],[1.46,.98]])for(const x of [.26,.64]){q.caixa(e,x,y,s*.0195,.27,h,.004,.001);q.caixa(c,x,y,s*.0225,.2,h-.08,.008,.003)}
    // Maçaneta de alavanca, roseta e fechadura.
    q.caixa(latao,.81,.99,s*.022,.05,.17,.006,.002);giraZ(q,.81,1.025,s*.024,()=>q.disco(latao,0,s<0?-.022:0,0,.014,.022,12));q.talo(latao,[[.81,1.025,s*.046],[.8,1.025,s*.066],[.7,1.022,s*.07]],.011,.009,8);q.caixa(preto,.81,.945,s*.0255,.008,.026,.002,0);giraZ(q,.81,.958,s*.0255,()=>q.disco(preto,0,-.001,0,.007,.002,10))}
  q.caixa(cromo,.897,1.0,0,.002,.19,.026,0);q.caixa(cromo,.9,1.025,0,.008,.028,.018,.002)
  for(const y of [.25,1.05,1.86]){q.disco(latao,.0,y-.055,.024,.01,.11,10);q.disco(latao,0,y+.055,.024,.006,.012,8);q.caixa(latao,.025,y,.0205,.042,.1,.003,0);for(const d of [-.03,.03])botao(q,.03,y+d,.022,.005,cromo)}
  const set=k=>{g.g.rotation.y=-suave(k)*1.7}
  return {setProgress:set,mexem:[g.g],som:'porta',inicio:()=>set(p.progress??0)}},
 cama(m,p){const {t}=m,L=p.largura,X=L/2+.05,c=tinta(0x8d6e63,.6),e=tinta(0x6f5349,.65),branco=tinta(0xf6f4ee,.9),cob=tinta(p.cor,.85),vinco=tinta(tom(p.cor,.78),.9),pano=tinta(0x9a7a6c,.95)
  for(const s of [-1,1])for(const z of [-1,1]){t.torno(e,[[.024,0],[.04,.13]],{n:10,x:s*(X-.06),z:z*.98});t.torno(latao,[[.025,0],[.028,.022]],{n:10,x:s*(X-.06),z:z*.98})}
  for(const s of [-1,1]){t.caixa(c,s*(X-.028),.25,0,.056,.26,2.1,.012);for(const z of [-.98,.98])t.em(s*X,.25,z,()=>t.disco(cromo,0,-.004,0,.012,.008,8),0,0,pi/2)}
  t.caixa(c,0,.25,1.02,L+.02,.3,.06,.012);t.caixa(e,0,.25,-.99,L+.02,.22,.04,.006);t.caixa(e,0,.32,.01,L+.02,.04,1.98,.004)
  // Cabeceira com gomos estofados e botões.
  t.caixa(c,0,.515,-1.06,L+.06,.79,.05,.012);t.caixa(e,0,.915,-1.06,L+.1,.046,.06,.014)
  const n=L>1.2?5:3,v=(L-.02)/n
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*v;t.caixa(pano,x,.7,-1.022,v-.014,.36,.05,.022);botao(t,x,.73,-.999,.016,e);costura(t,e,[x-v/2+.03,.85,-.996],[x+v/2-.03,.85,-.996],5)}
  // Colchão com vivo e costura; coberta que cai nas laterais, a 0,58.
  t.caixa(branco,0,.435,0,L+.004,.19,2,.03);for(const y of [.385,.5]){for(const s of [-1,1])t.talo(0xb9b4a8,[[s*(L/2+.001),y,-.96],[s*(L/2+.001),y,.96]],.005,.005,5);t.talo(0xb9b4a8,[[-L/2+.04,y,1.001],[L/2-.04,y,1.001]],.005,.005,5)}
  t.caixa(cob,0,.551,.33,L+.04,.058,1.34,.022);for(const s of [-1,1]){t.caixa(cob,s*(L/2+.012),.47,.33,.016,.15,1.34,.007);costura(t,creme,[s*(L/2+.0205),.415,-.32],[s*(L/2+.0205),.415,.98],24)}
  t.caixa(cob,0,.47,1.005,L+.04,.15,.016,.007)
  for(let i=1;i<5;i++)costura(t,vinco,[-L/2,.5805,-.34+i*.27],[L/2,.5805,-.34+i*.27],Math.round(L*14));for(let i=1;i<4;i++)costura(t,vinco,[-L/2+i*L/4,.5805,-.14],[-L/2+i*L/4,.5805,.98],17)
  t.caixa(branco,0,.565,-.255,L+.046,.045,.19,.018);costura(t,vinco,[-L/2,.5885,-.19],[L/2,.5885,-.19],Math.round(L*16))
  for(const s of L>1.2?[-1,1]:[0]){const x=s*L*.25;t.caixa(branco,x,.59,-.75,.55,.14,.35,.065);contorno(t,0xaeb6bd,.545,.345,.59,-.75,16);t.em(x,.66,-.75,()=>t.bola(tinta(0xdfe3e6,.9),0,0,0,.11,.004,.06,{q:1,rugas:.3,semente:s+4}))}
  return {}},
 fogao(m,p){const {t}=m,c=tinta(0xeceff1,.35,.1),e=tinta(0xd3d8db,.4,.15),forro=tinta(0x3d474e,.6,.2),W=.75,zT=-.325,zF=.29,acesas=p.acesas??2
  for(const x of [-.32,.32])for(const z of [-.27,.23]){t.disco(borracha,x,0,z,.024,.02,10);t.disco(inox,x,.02,z,.011,.03,8)}
  // Gaveta, forno oco com lã entre as chapas, painel e mesa.
  t.caixa(c,0,.062,zF-.012,.73,.066,.024,.004);t.caixa(forro,0,.062,-.02,.71,.05,.56,.002);alca(t,0,.064,zF,.22,inox,true)
  casca(t,c,forro,-W/2,.098,zT,W/2,.66,zF,.035,'frente')
  for(const s of [-1,1])for(const [y,d] of [[.26,0],[.43,1]]){t.caixa(inox,s*.336,y-.012,-.02,.01,.006,.55,0);if(s>0){for(const z of [-.27,.24])t.talo(inox,[[-.33,y,z],[.33,y,z]],.006,.006,6);for(let k=0;k<11;k++)t.talo(inox,[[-.31+k*.062,y,-.27],[-.31+k*.062,y,.24]],.003,.003,5)}}
  // Assadeira na grade de baixo.
  t.caixa(ferro,0,.27,-.02,.34,.012,.24,.003);for(const s of [-1,1]){t.caixa(ferro,s*.173,.29,-.02,.008,.044,.246,.002);t.caixa(ferro,0,.29,-.02+s*.122,.34,.044,.008,.002)}
  if(p.comida==='pizza'){t.disco(0xe9b26b,0,.276,-.02,.11,.018,18);t.disco(0xd8402f,0,.294,-.02,.096,.006,18);for(let i=0;i<8;i++)t.disco(i%2?0xfff0a0:0xa52a1f,cs(i*.8)*.06,.3,-.02+sn(i*2.1)*.06,.018,.006,8)}
  else if(p.comida==='bolo'){t.torno(inox,[[0,.276],[.1,.276],[.11,.33],[0,.33]],{n:18,z:-.02});t.bola(0xd99a4e,0,.335,-.02,.1,.05,.1,{q:2,rugas:.06})}
  else{t.bola(0xc77c2e,0,.33,-.02,.1,.062,.082,{q:2,rugas:.08});for(const s of [-1,1]){t.talo(0xb86b22,[[.06,.31,-.02+s*.05],[.12,.325,-.02+s*.065]],.03,.014,7);t.bola(0xf2e8d5,.135,.332,-.02+s*.07,.014,.014,.014,{q:1})}for(let i=0;i<6;i++)t.bola(i%2?0xe8b04a:0x6fae4a,-.13+i*.052,.295,-.02+(i%2?.085:-.085),.022,.018,.022,{q:1})}
  t.bola(brilho(0xffd9a0,.7),-.3,.6,-.24,.022,.016,.022)
  casca(t,c,e,-W/2,.66,zT,W/2,.84,zF,.018,'cima')
  t.caixa(e,0,.75,zF+.016,W,.176,.034,.006);t.caixa(inox,0,.666,zF+.034,W,.008,.004,0)
  for(let i=0;i<4;i++){const x=-.24+i*.16;botao(t,x,.738,zF+.032,.025,ferro);t.caixa(creme,x,.755,zF+.062,.005,.022,.002,0);giraZ(t,x,.738,zF+.033,()=>t.anel(inox,.033,.0025,{n:20}));for(let k=0;k<5;k++){const a=(-.2+k*.35)*pi;t.caixa(preto,x+cs(a)*.042,.738+sn(a)*.042,zF+.0335,.004,.004,.002,0)}
    // Desenho de qual boca o botão acende.
    for(let j=0;j<4;j++){t.caixa(j===i?0x1976d2:0x9aa4aa,x-.008+(j%2)*.016,.798+(j<2?.012:0),zF+.0338,.01,.008,.002,0)}}
  t.caixa(tinta(0x17191c,.15,.3),0,.842,-.0,W,.016,.65,.004);t.caixa(c,0,.915,zT+.015,W,.155,.03,.008);for(let i=0;i<9;i++)t.caixa(forro,-.2+i*.05,.95,zT+.0305,.03,.008,.002,0)
  t.talo(tinta(0xd9a52b,.35,.5),Array.from({length:25},(_,i)=>[.25+.03*sn(i*.5)*(i<22),.55-i*.018,zT-.012+.004*(i%2)]),.011,.011,8);t.disco(inox,.25,.55,zT-.012,.018,.03,8)
  const chamas=[];for(const [i,[x,z]] of [[-.18,-.15],[.18,-.15],[-.18,.13],[.18,.13]].entries()){
    t.disco(inox,x,.85,z,.082,.006,22);t.disco(ferro,x,.856,z,.062,.018,18);t.disco(forro,x,.874,z,.042,.012,16)
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){t.talo(ferro,[[x+dx*.11,.852,z+dz*.11],[x+dx*.11,.895,z+dz*.11],[x+dx*.035,.895,z+dz*.035]],.007,.007,6)}
    if(i<acesas)for(const q of [0,1]){const g=m.parte(x,.88,z);for(let k=q;k<12;k+=2){const a=k*pi/6;g.t.torno(brilho(q?0x42a5f5:0x6cc4ff,1.5),[[.007,0],[.01,.012],[0,.04]],{n:6,x:cs(a)*.052,z:sn(a)*.052})}chamas.push(g.g)}}
  const d=m.parte(0,.1,zF),q=d.t;d.g.name='porta_forno'
  for(const s of [-1,1])q.caixa(c,s*.335,.28,.018,.08,.558,.035,.006);q.caixa(c,0,.052,.018,.59,.1,.035,.006);q.caixa(c,0,.497,.018,.59,.125,.035,.006)
  q.caixa(vidro,0,.268,.018,.59,.332,.014,.002);for(const y of [.105,.435])q.caixa(preto,0,y,.0365,.6,.016,.003,0);for(const s of [-1,1])q.caixa(preto,s*.3,.27,.0365,.016,.33,.003,0)
  q.talo(inox,[[-.27,.5,.078],[.27,.5,.078]],.012,.012,10);for(const s of [-1,1]){q.talo(inox,[[s*.24,.5,.034],[s*.24,.5,.078]],.009,.009,8);q.disco(inox,s*.33,-.006,.012,.012,.02,8)}
  const set=k=>{d.g.rotation.x=suave(k)*85*grau;if(m.luz.ref)m.luz.ref.intensity=.8*Math.max(0,Math.min(1,k*3))},up=s=>chamas.forEach((g,i)=>{g.scale.y=1+.3*sn(s*25+i*1.9)})
  return {luz:[0xffb74d,0,2.2,1.5,[-.28,.55,-.15]],setProgress:set,update:up,mexem:[d.g,...chamas],ocoV72:true,inicio:()=>set(p.progress??0)}},
 maquina_lavar(m,p){const corpo=m.parte(0,0,0),{t}=corpo,r=corpo.g,c=tinta(0xeceff1,.3,.12),e=tinta(0xd3dadd,.35,.15),forro=tinta(0xdfe5e8,.5),zF=.28,yC=.42,R=.2;r.name='corpo'
  for(const x of [-.275,.275])for(const z of [-.24,.22]){t.disco(borracha,x,0,z,.028,.014,10);t.disco(inox,x,.012,z,.012,.012,8)}
  casca(t,c,forro,-.325,.022,-.3,.325,.85,zF-.02,.02,'frente')
  // Painel da frente em duas metades, cada uma com meia boca redonda.
  for(const s of [-1,1])t.em(0,0,zF-.01,()=>t.placa(c,[[s*.325,.022],[0,.022],...Array.from({length:17},(_,i)=>{const a=-pi/2+i*pi/16;return [s*cs(a)*.222,yC+sn(a)*.222]}),[0,.72],[s*.325,.72]],.022))
  giraZ(t,0,yC,zF-.05,()=>t.torno(tinta(0x4a565e,.8),[[R-.004,0],[R+.024,0],[R+.024,.062],[R+.008,.074],[R-.004,.062],[R-.004,0]],{n:32}))
  // Painel de comando: gaveta de sabão, visor, botão giratório e teclas.
  t.caixa(e,0,.785,zF-.006,.65,.13,.03,.006);t.caixa(c,-.19,.787,zF+.012,.22,.095,.012,.006);t.caixa(forro,-.19,.77,zF+.0188,.13,.022,.003,.001)
  t.caixa(preto,.035,.803,zF+.0105,.13,.05,.004,.002);for(let i=0;i<4;i++){const x=-.002+i*.024+(i>1?.008:0);for(const y of [.79,.803,.816])t.caixa(brilho(0x7fe0ff,1.2),x,y,zF+.0128,.012,.0035,.001,0);t.caixa(brilho(0x7fe0ff,1.2),x+.006,.803,zF+.0128,.0035,.028,.001,0)}
  for(let i=0;i<4;i++)botao(t,-.003+i*.027,.75,zF+.009,.008,inox)
  botao(t,.21,.785,zF+.008,.038,inox);t.caixa(preto,.21,.808,zF+.052,.006,.028,.002,0);for(let i=0;i<11;i++){const a=(-.17+i*.134)*pi;t.caixa(preto,.21+cs(a)*.052,.785+sn(a)*.052,zF+.01,.004,.004,.002,0)}
  t.caixa(e,.22,.1,zF+.003,.12,.09,.006,.003);t.caixa(preto,.22,.135,zF+.0065,.04,.006,.002,0);for(let i=0;i<3;i++)t.caixa(0x90a4ae,0,.05+i*.016,zF+.002,.3,.005,.003,0)
  // Atrás: mangueiras, cabo e plugue.
  t.talo(0x9aa4aa,[[-.2,.75,-.3],[-.22,.72,-.33],[-.25,.3,-.325],[-.24,.03,-.33]],.016,.016,8);t.talo(preto,[[.2,.6,-.3],[.22,.5,-.32],[.25,.06,-.32],[.29,.018,-.3],[.34,.018,-.2]],.008,.008,6);t.caixa(preto,.345,.025,-.17,.035,.035,.06,.008);for(const s of [-1,1])t.talo(latao,[[.345+s*.009,.025,-.14],[.345+s*.009,.025,-.115]],.003,.003,6)
  t.caixa(0x455a64,0,.12,-.19,.36,.1,.14,.012);for(const x of [-.26,.26])t.talo(inox,[[x,.05,0],[x*.7,.24,.0]],.016,.016,8)
  const tam=m.parte(0,yC,zF-.06,r),u=tam.t;tam.g.name='tambor'
  giraZ(u,0,0,-.42,()=>u.torno(inox,[[0,0],[R,0],[R,.42],[R-.012,.42],[R-.012,.012],[0,.012]],{n:28}))
  for(let i=0;i<40;i++){const a=i*2.39996,q=.02+.16*Math.sqrt(i/40);u.caixa(0x56636b,cs(a)*q,sn(a)*q,-.406,.009,.009,.003,0)}
  for(let i=0;i<3;i++)u.em(0,0,0,()=>u.caixa(e,0,R-.028,-.2,.038,.034,.34,.012),0,0,i*2*pi/3)
  for(let i=0;i<9;i++){const a=-pi*.9+sorteio(i)*pi*.8,q=.06+sorteio(i,3)*.05;u.bola(roupa[i%8],cs(a)*q,sn(a)*q,-.33+sorteio(i,5)*.24,.07,.042,.055,{q:2,rugas:.3,semente:i})}
  // Porta redonda com vidro abaulado, dobradiça à esquerda e pega.
  const pt=m.parte(-.24,yC,zF+.02,r),v=pt.t;pt.g.name='porta'
  giraZ(v,.24,0,-.012,()=>{v.torno(inox,[[R-.03,0],[R+.04,0],[R+.036,.035],[R+.015,.05],[R-.012,.042],[R-.03,.02],[R-.03,0]],{n:36});v.torno(vidro,[[0,-.045],[.1,-.032],[R-.029,0]],{n:28});v.torno(vidro,[[R-.029,.022],[.09,.036],[0,.04]],{n:28})})
  v.caixa(e,.45,0,.038,.036,.11,.016,.008);for(const y of [-.07,.07]){v.disco(inox,.0,y-.02,0,.011,.04,8);v.caixa(inox,.018,y,0,.04,.022,.01,.002)}
  const set=k=>{pt.g.rotation.y=-suave(k)*1.6},ligada=p.ligada!==false
  return {setProgress:set,...(ligada?{update:s=>{tam.g.rotation.z=s*6;r.position.x=sn(s*40)*.004}}:{}),mexem:[r,tam.g,pt.g],ocoV72:true,inicio:()=>set(p.progress??0)}},
 escorredor_louca(m,p){const {t}=m,c=tinta(p.principal,.28,.55),bandeja=tinta(tom(p.principal,.7),.4,.2),louca=tinta(0xfafafa,.2)
  for(const x of [-.19,.19])for(const z of [-.13,.13])t.disco(borracha,x,0,z,.013,.01,8)
  t.caixa(bandeja,0,.014,0,.42,.008,.3,.003);for(const s of [-1,1]){t.caixa(bandeja,s*.206,.026,0,.008,.028,.3,.003);t.caixa(bandeja,0,.026,s*.146,.42,.028,.008,.003)}t.caixa(bandeja,.16,.013,.16,.05,.006,.03,.002)
  for(const s of [-1,1]){t.talo(c,[[-.19,.04,s*.13],[.19,.04,s*.13]],.005,.005,8);t.talo(c,[[-.19,.04,s*.13],[-.19,.11,s*.13],[.19,.11,s*.13],[.19,.04,s*.13]],.006,.006,8)}
  for(let k=0;k<6;k++){const x=-.17+k*.05;t.talo(c,[[x,.04,-.13],[x,.04,.13]],.003,.003,6);for(const z of [-.075,.075])t.talo(c,[[x,.04,z-.012],[x,.125,z],[x,.04,z+.012]],.003,.003,6)}
  // Pratos em pé, apoiados entre os arcos.
  for(let k=0;k<4;k++)t.em(-.145+k*.05,.145,0,()=>{t.torno(louca,[[0,0],[.065,0],[.11,.012],[.108,.016],[.063,.006],[0,.006]],{n:28});t.torno(tinta(k%2?0x2f6fae:0xd8402f,.3),[[.095,.0118],[.104,.0142]],{n:28})},0,0,pi/2)
  t.torno(vidro,[[.034,.035],[.027,.135],[0,.135]],{n:20,x:.14,z:.07});t.torno(vidro,[[.036,.035],[.036,.045]],{n:20,x:.14,z:.07})
  // Porta-talheres com garfo, faca e colher.
  t.torno(tinta(tom(p.principal,.85),.35,.4),[[0,.045],[.034,.045],[.038,.13],[.033,.13],[.03,.052],[0,.052]],{n:18,x:.14,z:-.07});for(let i=0;i<8;i++){const a=i*pi/4;t.caixa(preto,.14+cs(a)*.036,.09,-.07+sn(a)*.036,.005,.04,.005,0)}
  for(const [i,x] of [.125,.142,.158].entries()){t.talo(inox,[[.14,.055,-.07],[x,.2,-.07+(i-1)*.012]],.0035,.0035,6);const z=-.07+(i-1)*.012;if(i===0)for(const d of [-.008,0,.008])t.talo(inox,[[x,.2,z],[x+d,.22,z],[x+d,.245,z]],.002,.0012,5);else if(i===1)t.placa(inox,[[x-.005,.2],[x+.006,.2],[x+.008,.24],[x,.255],[x-.005,.245]],.002);else t.bola(inox,x,.228,z,.014,.024,.004,{q:1})}
  return {}},
 freezer_horizontal(m,p){const {t}=m,cor=p.principal||'#eceff1',c=tinta(cor,.3,.12),forro=tinta(0xe8eef1,.4,.1),azul=tinta(0x1e88e5,.35),W=1.5,H=.8,D=.72
  for(const x of [-.66,.66])for(const z of [-.27,.27]){t.caixa(inox,x,.056,z,.06,.012,.05,.002);t.em(x,.028,z,()=>t.disco(borracha,0,-.015,0,.028,.03,14),0,0,pi/2)}
  t.caixa(0x37474f,0,.065,0,W-.08,.03,D-.08,.008)
  casca(t,c,forro,-W/2,.075,-D/2,W/2,H,D/2,.055,'cima')
  for(const s of [-1,1]){t.caixa(azul,0,.55,s*(D/2+.0012),W-.01,.1,.0024,0);t.caixa(azul,s*(W/2+.0012),.55,0,.0024,.1,D-.01,0);t.caixa(borracha,0,H-.004,s*(D/2-.027),W-.11,.008,.02,0);t.caixa(inox,0,H+.011,s*(D/2-.02),W,.022,.008,.002)}
  for(const x of [-.749,.749])for(const z of [-.36,.36])t.caixa(inox,x,.44,z,.008,.73,.008,.002)
  t.caixa(creme,-.12,.55,D/2+.004,.34,.07,.004,.002);for(let i=0;i<6;i++)t.caixa(i%2?0xd8402f:0x2f6fae,-.24+i*.048,.55,D/2+.0066,.03,.038,.001,0)
  // Painel do motor: grade, botão de temperatura e luzes.
  t.caixa(forro,.54,.22,D/2+.003,.34,.18,.006,.003);for(let i=0;i<7;i++)t.caixa(preto,.48,.16+i*.02,D/2+.0065,.17,.008,.002,0);botao(t,.65,.19,D/2+.004,.022,ferro);t.caixa(creme,.65,.205,D/2+.03,.004,.018,.002,0);for(const [x,k] of [[.625,0x43e05a],[.675,0xff5a3c]])botao(t,x,.265,D/2+.004,.009,brilho(k,1.1))
  t.disco(ferro,-.62,.12,D/2-.002,.018,.008,10);botao(t,-.62,.13,D/2,.016,ferro)
  t.talo(preto,[[.6,.14,-D/2],[.64,.1,-D/2-.008],[.7,.02,-D/2-.006],[.76,.012,-.3]],.008,.008,6);t.caixa(preto,.763,.018,-.275,.028,.028,.05,.006)
  // Cestos aramados, potes, picolés e caixas.
  for(const [x0,x1] of [[-.68,-.04],[.04,.68]]){for(const y of [.46,.62])for(const s of [-1,1]){t.talo(inox,[[x0,y,s*.29],[x1,y,s*.29]],.005,.005,6);t.talo(inox,[[s<0?x0:x1,y,-.29],[s<0?x0:x1,y,.29]],.005,.005,6)}for(let i=0;i<=8;i++){const x=x0+(x1-x0)*i/8;t.talo(inox,[[x,.62,-.29],[x,.46,-.29],[x,.46,.29],[x,.62,.29]],.003,.003,5)}}
  for(let i=0;i<4;i++)for(let k=0;k<2;k++){const x=-.6+i*.165,z=-.13+k*.26,q=[0xf48fb1,0x8d6e63,0xfff59d,0xa5d6a7][(i+k)%4];t.torno(q,[[0,.466],[.058,.466],[.07,.585],[0,.585]],{n:18,x,z});t.disco(creme,x,.585,z,.075,.018,18);t.disco(q,x,.603,z,.03,.004,12)}
  for(let i=0;i<10;i++){const x=.12+(i%5)*.12,z=-.16+Math.floor(i/5)*.3,q=roupa[i%8];t.em(x,.49+.012*(i%3),z,()=>{t.caixa(q,0,0,0,.09,.045,.2,.008);t.caixa(creme,0,.0235,.02,.06,.002,.07,0)},0,.2*(sorteio(i)-.5))}
  for(let i=0;i<9;i++)t.caixa([0xe3f2fd,0x90caf9,0xffcc80][i%3],-.55+(i%5)*.27,.19+.03*(i%2),-.14+Math.floor(i/5)*.3,.2,.12+.04*(i%2),.17,.02,0,sorteio(i,2)*.3-.15)
  const tampas=[[-W/2,H],[0,H+.022]].map(([x0,y],i)=>{const g=m.parte(x0,y,0),q=g.t,w=W/2;g.g.name='tampa_'+i
    for(const z of [-1,1])q.caixa(c,w/2,.011,z*(D/2-.045),w,.022,.04,.006);for(const x of [.02,w-.02])q.caixa(c,x,.011,0,.04,.022,D-.13,.006);q.caixa(vidro,w/2,.011,0,w-.078,.006,D-.128,0)
    const x=i?.06:w-.06;q.caixa(ferro,x,.03,0,.036,.018,.2,.008);return g.g})
  const set=k=>{tampas[1].position.x=-suave(k)*(W/2-.06)}
  return {setProgress:set,mexem:tampas,ocoV72:true,inicio:()=>set(p.progress??0)}},
 armario_madeira:armario,armario_branco:armario,armario_preto:armario,
 comoda_madeira:comoda,comoda_branco:comoda,comoda_preto:comoda,
 tv,estante_madeira:estante,estante_branco:estante,estante_preto:estante,
 sofa_madeira:sofa(0x166e70,0xeda941),sofa_branco:sofa(0xd85539,0x73314e),sofa_preto:sofa(0x2e5084,0x166e70)
}

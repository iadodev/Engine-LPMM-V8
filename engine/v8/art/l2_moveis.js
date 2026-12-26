import {pi} from '../mesh.js'
import {tom,tinta} from './garden.js'
import {giraZ} from './household.js'
import {cromo,latao,creme,preto,sorteio} from './cenario.js'
import {INTERIOR} from './interior.js'

// Móveis em três tons (p.cor é a madeira). Medidas e alturas de tampo e assento dos modelos antigos.
const borracha=0x23272b
const costura=(t,c,a,b,n)=>{for(let i=0;i<n;i++)t.talo(c,[(i+.18)/n,(i+.72)/n].map(k=>a.map((q,j)=>q+(b[j]-q)*k)),.0018,.0018,4)}
const contorno=(t,c,w,d,y,z=0,n=14)=>{for(const s of [-1,1]){costura(t,c,[-w/2,y,z+s*d/2],[w/2,y,z+s*d/2],n);costura(t,c,[s*w/2,y,z-d/2],[s*w/2,y,z+d/2],n)}}
const botao=(t,x,y,z,r,c)=>giraZ(t,x,y,z,()=>t.torno(c,[[0,0],[r,0],[r*.92,r*.9],[r*.55,r*1.1],[0,r*1.15]],{n:14}))
const tons=p=>({c:tinta(p.cor,.55),e:tinta(tom(p.cor,.8),.62),v:tom(p.cor,.66),l:tinta(tom(p.cor,1.14),.5)})
// Pé torneado com ponteira de latão.
const pe=(t,c,x,z,h,r=.026)=>{t.disco(borracha,x,0,z,r*.7,.008,10);t.torno(latao,[[0,.008],[r*.72,.008],[r*.78,.035],[0,.035]],{n:12,x,z});t.torno(c,[[0,.035],[r*.7,.035],[r,h*.8],[r*1.08,h],[0,h]],{n:12,x,z})}
const veios=(t,c,w,d,y,z=0,n=7)=>{for(let i=0;i<n;i++){const u=sorteio(i,1),q=w*(.18+.3*sorteio(i,2));t.caixa(c,(u-.5)*(w-q),y,z-d/2+(i+.5)*d/n,q,.0012,.0035,0)}}

// Mesa de jantar: tampo de tábuas com cabeceiras, saia com gaveta, pés torneados e travessa. Tampo a 0,77.
function mesa(m,p){const {t}=m,{c,e,v,l}=tons(p),W=1.5,D=.9
  for(let i=0;i<5;i++){const z=-D/2+D/5*(i+.5);t.caixa(i%2?c:l,0,.75,z,W-.18,.04,D/5-.003,.005)}
  for(const s of [-1,1]){t.caixa(e,s*(W/2-.044),.75,0,.088,.042,D,.008);for(const z of [-.27,0,.27])t.disco(v,s*(W/2-.044),.77,z,.009,.002,10)}
  veios(t,v,W-.24,D-.04,.7705,0,11)
  for(const s of [-1,1]){t.caixa(c,0,.685,s*(D/2-.075),W-.2,.09,.024,.004);t.caixa(c,s*(W/2-.09),.685,0,.024,.09,D-.2,.004)}
  t.caixa(l,0,.684,D/2-.06,.42,.07,.008,.003);for(const s of [-1,1])botao(t,s*.1,.684,D/2-.056,.012,latao)
  for(const x of [-1,1])for(const z of [-1,1]){const px=x*(W/2-.085),pz=z*(D/2-.08);t.caixa(c,px,.685,pz,.066,.092,.066,.006);t.disco(borracha,px,0,pz,.022,.008,12)
    t.torno(latao,[[0,.008],[.022,.008],[.025,.045],[0,.045]],{n:14,x:px,z:pz});t.torno(c,[[0,.045],[.022,.045],[.034,.14],[.024,.165],[.032,.19],[.025,.22],[.036,.56],[.028,.6],[.036,.64],[0,.645]],{n:14,x:px,z:pz})}
  for(const s of [-1,1])t.caixa(e,s*(W/2-.085),.17,0,.032,.042,D-.18,.006);t.caixa(e,0,.17,0,W-.18,.045,.05,.008);return {}}

// Banco comprido: três ripas, pés abertos, travessas com cavilhas. Assento a 0,47.
function banco(m,p){const {t}=m,{c,e,v,l}=tons(p),W=1.3,D=.35
  for(let i=0;i<3;i++){const z=(i-1)*(D/3);t.caixa(i===1?l:c,0,.45,z,W,.04,D/3-.008,.012);for(const s of [-1,1])t.disco(v,s*(W/2-.1),.47,z,.01,.002,10)}
  veios(t,v,W-.1,D-.05,.4705,0,6)
  for(const s of [-1,1]){const x=s*(W/2-.1);t.caixa(e,x,.41,0,.07,.04,D-.03,.006)
    for(const z of [-1,1]){t.talo(c,[[x+s*.045,.014,z*.155],[x,.415,z*.11]],.022,.03,8);t.disco(borracha,x+s*.045,0,z*.155,.024,.016,10)}
    t.talo(e,[[x+s*.028,.17,-.138],[x+s*.028,.17,.138]],.014,.014,8)}
  t.caixa(e,0,.17,0,W-.15,.05,.028,.006);for(const s of [-1,1]){t.caixa(v,s*(W/2-.04),.17,0,.014,.075,.012,.002);t.caixa(c,0,.385,s*.11,W-.27,.05,.022,.004)}return {}}

// Criado-mudo: caixa com tampo saliente, duas gavetas com puxador e fechadura, pés torneados. Tampo a 0,50.
function criado(m,p){const {t}=m,{c,e,v,l}=tons(p)
  for(const x of [-.175,.175])for(const z of [-.14,.14])pe(t,e,x,z,.11)
  t.caixa(c,0,.29,-.005,.43,.365,.38,.01);t.caixa(e,0,.11,-.005,.445,.022,.395,.004);t.caixa(l,0,.486,0,.47,.028,.42,.008);veios(t,v,.4,.34,.5006,0,6)
  for(const y of [.2,.378]){t.caixa(preto,0,y,.1855,.394,.166,.002,0);t.caixa(l,0,y,.193,.382,.154,.015,.004);t.caixa(c,0,y,.2015,.32,.1,.003,.001)
    for(const s of [-1,1])botao(t,s*.055,y,.202,.008,latao);t.talo(latao,[[-.055,y,.205],[-.04,y,.228],[.04,y,.228],[.055,y,.205]],.0065,.0065,8)}
  giraZ(t,0,.437,.201,()=>t.disco(latao,0,0,0,.011,.004,12));t.caixa(preto,0,.437,.206,.003,.01,.002,0)
  for(const s of [-1,1])t.caixa(e,s*.2155,.29,-.005,.002,.29,.3,0);return {}}

// Rack de sala: portas ripadas, nicho com videogame e decodificador, fios atrás. Tampo a 0,50.
function rack(m,p){const {t}=m,{c,e,v,l}=tons(p)
  for(const s of [-1,1])for(const z of [-.15,.15]){t.talo(e,[[s*.86,.012,z*1.1],[s*.81,.12,z]],.016,.028,8);t.disco(latao,s*.86,0,z*1.1,.019,.024,10)}
  t.caixa(c,0,.127,0,1.8,.025,.42,.005);t.caixa(l,0,.487,0,1.82,.026,.43,.007);veios(t,v,1.7,.36,.5005,0,8);t.caixa(e,0,.307,-.195,1.77,.335,.016,0)
  for(const x of [-.89,-.3,.3,.89])t.caixa(c,x,.307,0,.02,.335,.41,.003);t.caixa(c,0,.29,-.01,.58,.018,.39,.003)
  for(const s of [-1,1]){const x=s*.595;t.caixa(preto,x,.307,.19,.57,.335,.004,0);t.caixa(l,x,.307,.2,.556,.322,.018,.004)
    for(let i=0;i<11;i++)t.caixa(c,x-.25+i*.05,.307,.213,.024,.29,.008,.003)
    const a=x-s*.21;for(const d of [-.06,.06])botao(t,a,.307+d,.216,.009,latao);t.talo(latao,[[a,.247,.218],[a,.247,.24],[a,.367,.24],[a,.367,.218]],.007,.007,8)}
  t.caixa(borracha,-.04,.335,.04,.34,.07,.24,.014);t.caixa(cromo,-.04,.335,.161,.28,.006,.002,0);botao(t,.09,.352,.161,.008,0x4be5c6)
  t.caixa(0xe8e8e4,-.08,.165,.06,.2,.045,.2,.014);t.caixa(preto,-.08,.175,.161,.1,.006,.002,0);botao(t,0,.165,.161,.007,0xff5a3c)
  for(const s of [-1,1]){const x=.14+s*.05;t.caixa(borracha,x,.152,.09,.075,.026,.11,.012);for(const d of [-.016,.016])t.disco(s>0?0xd8402f:0x2f6fae,x+d,.165,.09+d,.01,.006,8)}
  t.talo(preto,[[.1,.34,-.21],[.14,.2,-.23],[.2,.02,-.24],[.45,.012,-.22]],.006,.006,6);return {}}

// Poltrona: base de madeira, braços com tampo, almofadas com costura e uma almofada solta. Assento a 0,41.
const poltrona=(tecido,detalhe)=>(m,p)=>{const {t}=m,{c,e}=tons(p),pano=tinta(p.tecido??tecido,.95),vivo=tom(p.tecido??tecido,1.45),al=tinta(detalhe,.95)
  for(const s of [-1,1])for(const z of [-1,1]){t.talo(e,[[s*.385,.012,z*.36],[s*.35,.16,z*.33]],.018,.03,10);t.disco(latao,s*.385,0,z*.36,.022,.03,10)}
  t.caixa(c,0,.17,0,.83,.105,.76,.022);t.caixa(latao,0,.17,.381,.74,.008,.004,0)
  t.caixa(pano,0,.575,-.325,.82,.46,.15,.049)
  for(const s of [-1,1]){t.caixa(pano,s*.355,.392,.01,.146,.422,.78,.049);t.caixa(c,s*.369,.612,.01,.122,.034,.76,.012);costura(t,vivo,[s*.295,.56,.401],[s*.415,.56,.401],6);costura(t,vivo,[s*.355,.22,.401],[s*.355,.56,.401],14)}
  t.caixa(pano,0,.315,.06,.555,.19,.65,.053);contorno(t,vivo,.47,.56,.4103,.06,18);costura(t,vivo,[-.23,.315,.386],[.23,.315,.386],18)
  t.em(0,.635,-.205,()=>{t.caixa(pano,0,0,0,.555,.43,.15,.06);for(const y of [-.16,.16])costura(t,vivo,[-.22,y,.076],[.22,y,.076],18);for(const s of [-1,1]){costura(t,vivo,[s*.22,-.16,.076],[s*.22,.16,.076],13);botao(t,s*.1,.07,.074,.016,al)}},-.149)
  t.em(-.13,.54,-.07,()=>{t.caixa(al,0,0,0,.27,.25,.09,.045);contorno(t,creme,.2,.001,.09,.047,9);for(const y of [-.09,.09])costura(t,creme,[-.1,y,.047],[.1,y,.047],10);botao(t,0,0,.044,.014,creme)},-.25,0,.2)
  return {}}

// Cama de casal: estrado, cabeceira de gomos, colchão com vivo, coberta caída e dois travesseiros. Coberta a 0,58.
const cama=(tecido,detalhe)=>(m,p)=>{const {t}=m,{c,e,v,l}=tons(p),L=1.4,X=.75,pano=p.tecido??tecido,cob=tinta(pano,.85),vinco=tom(pano,1.4),branco=tinta(0xf6f4ee,.9)
  for(const s of [-1,1])for(const z of [-.94,.94])pe(t,e,s*(X-.06),z,.13,.04)
  for(const s of [-1,1]){t.caixa(c,s*(X-.028),.25,0,.056,.26,2,.012);t.caixa(v,s*(X+.0005),.25,0,.002,.008,1.9,0);for(const z of [-.93,.93])t.em(s*X,.25,z,()=>t.disco(cromo,0,-.004,0,.012,.008,8),0,0,pi/2)}
  t.caixa(c,0,.25,.975,L+.02,.3,.055,.012);t.caixa(e,0,.32,0,L+.02,.04,1.92,.004)
  t.caixa(c,0,.5,-1,1.54,.78,.05,.012);t.caixa(l,0,.905,-1,1.58,.046,.066,.014)
  for(let i=0;i<5;i++){const w=(L-.02)/5,x=(i-2)*w;t.caixa(cob,x,.7,-.96,w-.014,.36,.045,.022);botao(t,x,.73,-.938,.016,latao);costura(t,vinco,[x-w/2+.03,.85,-.936],[x+w/2-.03,.85,-.936],5)}
  t.caixa(branco,0,.435,0,L+.004,.19,1.9,.03);for(const y of [.385,.5]){for(const s of [-1,1])t.talo(0xb9b4a8,[[s*(L/2+.001),y,-.91],[s*(L/2+.001),y,.91]],.005,.005,5);t.talo(0xb9b4a8,[[-L/2+.04,y,.951],[L/2-.04,y,.951]],.005,.005,5)}
  t.caixa(cob,0,.551,.31,L+.04,.058,1.28,.022);for(const s of [-1,1]){t.caixa(cob,s*(L/2+.012),.47,.31,.016,.15,1.28,.007);costura(t,creme,[s*(L/2+.021),.415,-.3],[s*(L/2+.021),.415,.92],24)}
  t.caixa(cob,0,.47,.955,L+.04,.15,.016,.007)
  t.caixa(tinta(detalhe,.9),0,.583,.62,L+.052,.012,.34,.004);for(const z of [.47,.77])costura(t,creme,[-L/2,.5905,z],[L/2,.5905,z],26)
  for(let i=1;i<4;i++)costura(t,vinco,[-L/2+i*L/4,.5805,-.14],[-L/2+i*L/4,.5805,.42],10)
  t.caixa(branco,0,.565,-.255,L+.046,.045,.19,.018);costura(t,vinco,[-L/2,.5885,-.19],[L/2,.5885,-.19],22)
  for(const s of [-1,1]){const x=s*.35;t.caixa(branco,x,.59,-.68,.55,.14,.35,.065);contorno(t,0xaeb6bd,.545,.345,.59,-.68,16)}
  return {}}

const tres=(n,f)=>Object.fromEntries(['madeira','branco','preto'].map((k,i)=>[n+'_'+k,typeof f==='function'?f:f[i]]))
const cores=[[0x166e70,0xeda941],[0xd85539,0x73314e],[0x2e5084,0x166e70]]
// A cadeira é a mesma de interior.js (já boa), só no tom da variante.
export const L2_MOVEIS={...tres('mesa',mesa),...tres('cadeira',(m,p)=>INTERIOR.cadeira(m,p)),...tres('banco',banco),...tres('criado_mudo',criado),...tres('rack',rack),
  ...tres('poltrona',cores.map(a=>poltrona(...a))),...tres('cama',cores.map(a=>cama(...a)))}

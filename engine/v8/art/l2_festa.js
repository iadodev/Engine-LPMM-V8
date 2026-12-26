import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {sn,cs,sorteio} from './cenario.js'

// Festa, quintal e jogo. Mesmas medidas, pivôs e parâmetros dos antigos.
const num=c=>typeof c==='string'?parseInt(c.slice(1),16):c
const tau=2*pi,branco=0xf6f4ee,madeira=0x7a5236,madeiraE=0x4e342e,ferro=tinta(0x8a9aa6,.3,.7),preto=0x1b1f26
const volta=(n,fn,f=0)=>{for(let i=0;i<n;i++)fn(f+i*tau/n,i)}
// Barra com as pontas arredondadas (inflável, estofado).
const rolo=(t,c,pts,r,n=10)=>{t.talo(c,pts,r,r,n);for(const q of [pts[0],pts.at(-1)])t.bola(c,...q,r,r,r,{q:1})}
const balao=(t,c,r)=>{const m=tinta(c,.18);t.torno(m,[[0,-r*1.16],[r*.22,-r*1.06],[r*.66,-r*.74],[r*.95,-r*.18],[r,r*.22],[r*.82,r*.7],[r*.46,r*.98],[0,r*1.08]],{n:12});t.torno(tinta(tom(c,.8),.4),[[0,-r*1.36],[r*.15,-r*1.3],[0,-r*1.13]],{n:6});t.bola(tinta(tom(c,1.25),.1),-r*.4,r*.45,r*.76,r*.1,r*.18,r*.05,{q:0})}

export const L2_FESTA={
 // Arco: pesos no chão, armação de tubo e balões amarrados de quatro em quatro.
 arco_baloes(m,p){const {t}=m,cores=[num(p.principal),branco,0xffd54f]
  const via=s=>{const L=1.08,A=pi*1.3;if(s<L)return [-1.3,.12+s,pi/2];if(s<L+A){const a=pi-(s-L)/1.3;return [1.3*cs(a),1.2+1.3*sn(a),a-pi/2]}return [1.3,1.2-(s-L-A),-pi/2]}
  for(const s of [-1,1]){t.caixa(0xdfe4e8,s*1.3,.05,0,.4,.1,.4,.025);t.disco(ferro,s*1.3,.1,0,.05,.06,12);for(const x of [-1,1])for(const z of [-1,1])t.disco(ferro,s*1.3+x*.15,.1,z*.15,.018,.012,8)}
  t.talo(ferro,Array.from({length:49},(_,i)=>{const [x,y]=via(i/48*(2.16+pi*1.3));return [x,y,0]}),.018,.018,6)
  const N=28
  for(let i=0;i<N;i++){const [x,y,g]=via(.16+i/(N-1)*(1.84+pi*1.3))
   t.em(x,y,0,()=>volta(4,(a,k)=>{const r=.122+.022*sorteio(i*4+k,3);t.em(0,cs(a)*.1,sn(a)*.1,()=>balao(t,cores[(i+k)%3],r),a,0,0)},i*.78),0,0,g)}},

 // Bandeja com alças, forminhas plissadas, brigadeiros granulados e beijinhos com cravo.
 bandeja_docinhos(m,p){const {t}=m,c=num(p.principal),inox=tinta(0xd7dee3,.22,.75)
  t.caixa(inox,0,.008,0,.39,.016,.27,.006)
  for(const s of [-1,1]){t.caixa(inox,0,.022,s*.136,.4,.018,.01,.004);t.caixa(inox,s*.196,.022,0,.01,.018,.28,.004);t.talo(inox,[[s*.198,.026,-.05],[s*.228,.034,-.035],[s*.228,.034,.035],[s*.198,.026,.05]],.006,.006,7)}
  for(let l=0;l<3;l++)for(let k=0;k<5;k++){const x=-.14+k*.07,z=-.08+l*.08,choco=l<2,i=l*5+k
   t.torno(tinta(l===1?branco:c,.7),[[0,.016],[.02,.016],[.031,.04],[.028,.04],[.019,.022],[0,.022]],{n:28,gomos:14,amp:.09,x,z})
   const y=.046,r=.023,base=choco?0x4a2c22:0xfbf3dc
   t.bola(tinta(base,.6),x,y,z,r,r,r,{q:2})
   for(let q=0;q<26;q++){const v=1-1.5*(q+.5)/26,h=Math.sqrt(1-v*v),a=q*2.39996+i;const d=[h*sn(a),v,h*cs(a)]
    if(choco)t.caixa(q%3?0x2b1812:0x6b3f2c,x+d[0]*r,y+d[1]*r,z+d[2]*r,.008,.0028,.0028,0,q,a,q*.7)
    else t.caixa(0xffffff,x+d[0]*r,y+d[1]*r,z+d[2]*r,.0045,.0018,.0045,0,q,a,q*.4)}
   if(!choco){t.talo(0x5a3420,[[x,y+r*.8,z],[x,y+r+.008,z]],.002,.002,5);volta(4,a=>t.bola(0x4a2a1a,x+sn(a)*.003,y+r+.009,z+cs(a)*.003,.0022,.0022,.0022,{q:0}))}}},

 // Cama elástica: pés em U, molas, lona, proteção, mastros acolchoados, rede em losangos e escada.
 cama_elastica(m,p){const {t}=m,c=num(p.principal),cor=tinta(c,.5),aco=tinta(0x93a4ae,.3,.75),rede=tinta(0x262c33,.8),P=(a,r,y)=>[sn(a)*r,y,cs(a)*r]
  volta(3,a=>t.talo(aco,[P(a-.42,1.18,.75),P(a-.42,1.2,.1),P(a-.36,1.22,.03),P(a,1.24,.03),P(a+.36,1.22,.03),P(a+.42,1.2,.1),P(a+.42,1.18,.75)],.028,.028,8),pi/6)
  t.em(0,.75,0,()=>t.anel(aco,1.17,.028,{n:48,m:8}))
  t.disco(tinta(0x20242b,.85),0,.735,0,.98,.018,48)
  t.em(0,.755,0,()=>t.anel(tinta(0x3a424d,.8),.95,.008,{n:48,m:4}))
  volta(60,a=>{const pts=[];for(let i=0;i<=12;i++)pts.push(P(a+(i%2?.012:-.012),.975+i*.015,.744));t.talo(aco,pts,.004,.004,3)})
  volta(16,a=>t.em(0,.792,0,()=>t.caixa(cor,0,0,1.165,.452,.05,.19,.02),0,a))
  volta(6,a=>{t.talo(aco,[P(a,1.22,.75),P(a,1.24,1.2),P(a,1.24,2.33)],.022,.022,8);rolo(t,cor,[P(a,1.24,.9),P(a,1.24,2.22)],.046);t.bola(tinta(preto,.4),...P(a,1.24,2.36),.038,.038,.038,{q:1})},0)
  for(const y of [.83,2.3])t.em(0,y,0,()=>t.anel(rede,1.215,y>1?.022:.008,{n:48,m:6}))
  volta(36,a=>{for(const s of [-1,1])t.talo(rede,Array.from({length:7},(_,i)=>P(a+s*i*.085,1.215,.83+i*1.47/6)),.0045,.0045,3)})
  for(const x of [-.22,.22]){t.talo(aco,[[x,.02,1.5],[x,.74,1.25],[x,.79,1.19]],.022,.022,8);t.bola(tinta(preto,.6),x,.02,1.5,.035,.02,.035,{q:1})}
  for(const [y,z] of [[.25,1.42],[.5,1.335]]){t.caixa(aco,0,y,z,.47,.03,.13,.008);for(const d of [-.035,0,.035])t.caixa(tinta(preto,.7),0,y+.017,z+d,.4,.005,.012,0)}},

 // Castelo inflável: tubos gomados, colchão costurado, torres com telhado e entrada com degrau.
 pula_pula(m,p){const {t}=m,c=num(p.principal),v=tinta(c,.32),am=tinta(0xfdd835,.32),az=tinta(0x1e88e5,.32),vd=tinta(0x43a047,.32)
  t.caixa(tinta(tom(c,.72),.45),0,.1,0,2.8,.2,2.8,.08)
  for(const s of [-1,1]){rolo(t,v,[[-1.35,.22,s*1.34],[1.35,.22,s*1.34]],.22,14);rolo(t,v,[[s*1.34,.22,-1.35],[s*1.34,.22,1.35]],.22,14)}
  for(let i=0;i<7;i++)rolo(t,am,[[-1.1,.33,-1.03+i*.35],[1.1,.33,-1.03+i*.35]],.175)
  for(let i=0;i<9;i++)rolo(t,az,[[-1.12+i*.28,.48,-1.36],[-1.12+i*.28,1.45,-1.36]],.135)
  rolo(t,am,[[-1.35,1.62,-1.36],[1.35,1.62,-1.36]],.15,14)
  for(let i=0;i<3;i++){const x=-.75+i*.75;t.bola(am,x,1.83,-1.36,.2,.16,.12,{q:2})}
  for(const s of [-1,1]){rolo(t,az,[[s*1.36,.55,-1.2],[s*1.36,.55,1.2]],.13);rolo(t,az,[[s*1.36,1.4,-1.25],[s*1.36,1.4,1.25]],.13);for(let i=0;i<4;i++)rolo(t,am,[[s*1.36,.6,-.75+i*.5],[s*1.36,1.38,-.75+i*.5]],.085)}
  for(const x of [-1.35,1.35])for(const z of [-1.35,1.35]){
   const perfil=[[0,.02],[.26,.02]];for(let i=0;i<4;i++){const y=.06+i*.46;perfil.push([.285,y],[.32,y+.08],[.33,y+.23],[.32,y+.38],[.285,y+.45])}perfil.push([0,1.92])
   t.torno(vd,perfil,{n:20,x,z});t.disco(am,x,1.9,z,.31,.08,20)
   t.torno(v,[[0,1.98],[.34,1.98],[.3,2.08],[.17,2.3],[.035,2.56],[0,2.57]],{n:16,gomos:8,amp:.06,x,z});t.bola(am,x,2.58,z,.05,.05,.05,{q:1})}
  for(const s of [-1,1]){rolo(t,v,[[s*.95,.3,1.45],[s*.95,.2,1.9]],.17,12);rolo(t,am,[[s*.95,.5,1.36],[s*.95,1.25,1.36]],.14)}
  for(const [y,z] of [[.3,1.62],[.18,1.84]])rolo(t,am,[[-.78,y,z],[.78,y,z]],.14,12)},

 // Mesa de aniversário: toalha com caimento, bolo de dois andares, velas, docinhos, copos, pratos e presente.
 mesa_festa(m,p){const {t}=m,c=num(p.principal),pano=tinta(c,.85),louca=tinta(branco,.25)
  for(const x of [-.74,.74])for(const z of [-.34,.34]){t.talo(tinta(0x8d6e63,.5),[[x,0,z],[x,.72,z]],.022,.032,10);t.disco(preto,x,0,z,.026,.014,10)}
  t.caixa(pano,0,.73,0,1.64,.045,.84,.012)
  for(const s of [-1,1]){for(let i=0;i<26;i++){const x=-.78+i*.0624;t.talo(pano,[[x,.74,s*.41],[x,.46,s*(i%2?.43:.405)]],.036,.04,8)}
   for(let i=0;i<12;i++){const z=-.37+i*.067;t.talo(pano,[[s*.805,.74,z],[s*(i%2?.83:.805),.46,z]],.036,.042,8)}
   for(let i=0;i<13;i++)t.bola(louca,-.72+i*.12,.64,s*.462,.018,.018,.006,{q:1})}
  t.disco(louca,0,.752,0,.05,.012,20);t.talo(louca,[[0,.76,0],[0,.825,0]],.028,.022,12);t.disco(louca,0,.822,0,.18,.014,32)
  for(const [r,y,h] of [[.14,.836,.11],[.092,.946,.085]]){t.disco(tinta(0xf8bbd0,.55),0,y,0,r,h,32);t.disco(branco,0,y+h-.006,0,r+.004,.012,32)
   volta(18,(a,i)=>{const q=r+.001;rolo(t,branco,[[sn(a)*q,y+h,cs(a)*q],[sn(a)*q,y+h-.018-.022*sorteio(i,y),cs(a)*q]],.008,6)})
   t.em(0,y+.008,0,()=>t.anel(tinta(0xec407a,.4),r+.002,.008,{n:36,m:6}))}
  volta(7,a=>{t.bola(0xd32f2f,sn(a)*.068,1.047,cs(a)*.068,.016,.015,.016,{q:1});t.talo(0x558b2f,[[sn(a)*.068,1.06,cs(a)*.068],[sn(a)*.074,1.082,cs(a)*.074]],.0018,.0012,4)})
  volta(3,(a,i)=>{const x=sn(a)*.032,z=cs(a)*.032;t.talo(tinta([0x42a5f5,0xffb300,0x66bb6a][i],.4),[[x,1.03,z],[x,1.11,z]],.006,.006,8);t.torno(brilho(0xffb300,1.5),[[0,1.114],[.009,1.126],[.006,1.14],[0,1.158]],{n:8,x,z})})
  t.caixa(tinta(0xcfd8dc,.25,.6),-.55,.762,.1,.3,.014,.2,.004)
  for(let l=0;l<3;l++)for(let k=0;k<4;k++){const x=-.64+k*.06,z=.04+l*.06;t.torno(tinta(0xec407a,.7),[[0,.769],[.018,.769],[.027,.788],[0,.778]],{n:20,gomos:10,amp:.1,x,z});t.bola(l<2?0x4a2c22:0xfbf3dc,x,.793,z,.019,.019,.019,{q:2})}
  ;[[.45,.25,0x42a5f5],[.65,.25,0x42a5f5],[.55,.25,0xfdd835]].forEach(([x,z,k])=>{t.torno(tinta(k,.3),[[0,.752],[.028,.752],[.038,.855],[.033,.855],[.025,.762],[0,.762]],{n:18,x,z});t.em(x,.853,z,()=>t.anel(tinta(k,.3),.036,.003,{n:18,m:4}))})
  for(let i=0;i<4;i++)t.torno(louca,[[0,.753+i*.011],[.055,.753+i*.011],[.085,.763+i*.011],[.08,.765+i*.011],[0,.759+i*.011]],{n:28,x:.5,z:-.2})
  t.caixa(tinta(0x7e57c2,.55),-.55,.812,-.2,.15,.115,.15,.008);t.caixa(tinta(0x7e57c2,.55),-.55,.875,-.2,.165,.026,.165,.006)
  const fita=tinta(0xfdd835,.35);t.caixa(fita,-.55,.83,-.2,.028,.125,.172,.002);t.caixa(fita,-.55,.83,-.2,.172,.125,.028,.002);for(const s of [-1,1])t.talo(fita,[[-.55,.89,-.2],[-.55+s*.04,.93,-.2],[-.55+s*.062,.905,-.2],[-.55,.892,-.2]],.008,.008,6)},

 // Sinuca: pés torneados, caixa de madeira, tabelas, seis caçapas com aro, marcas, bolas, taco e giz.
 mesa_sinuca(m,p){const {t}=m,c=num(p.principal),mad=tinta(0x6d4c41,.3),esc=tinta(madeiraE,.35),feltro=tinta(c,.95),latao=tinta(0xc9a23f,.3,.75)
  for(const x of [-1.08,1.08])for(const z of [-.55,.55]){t.torno(esc,[[0,0],[.075,0],[.085,.03],[.05,.07],[.062,.2],[.095,.36],[.06,.5],[.085,.56],[0,.57]],{n:16,x,z});t.caixa(esc,x,.62,z,.17,.13,.17,.012)}
  t.caixa(mad,0,.74,0,2.36,.13,1.26,.01)
  for(const s of [-1,1]){t.caixa(esc,0,.68,s*.615,1.99,.07,.035,.008);t.caixa(esc,s*1.155,.68,0,.035,.07,.94,.008)}
  t.caixa(feltro,0,.822,0,2.3,.04,1.2,.004)
  for(const s of [-1,1]){for(const x of [-.565,.565]){t.caixa(mad,x,.853,s*.66,1,.075,.11,.02);t.caixa(feltro,x,.862,s*.585,.99,.04,.042,.014)}
   t.caixa(mad,s*1.21,.853,0,.11,.075,1.08,.02);t.caixa(feltro,s*1.135,.862,0,.042,.04,1.05,.014)
   for(let i=1;i<8;i++)if(i!==4)t.bola(branco,-1.13+i*.2825,.892,s*.675,.011,.004,.011,{q:0})
   for(let i=1;i<4;i++)t.bola(branco,s*1.22,.892,-.55+i*.275,.011,.004,.011,{q:0})}
  for(const x of [-1.15,0,1.15])for(const z of [-.6,.6]){const q=x?1:1.06;t.disco(tinta(0x050505,1),x*q,.838,z*q,.062,.008,20);t.em(x*q,.884,z*q,()=>t.anel(latao,.07,.012,{n:20,m:6}));t.disco(tinta(0x050505,1),x*q,.846,z*q,.06,.035,20);t.torno(tinta(preto,.8),[[0,.55],[.03,.56],[.05,.66],[0,.67]],{n:10,x:x*q,z:z*q})}
  const cores=[0xfdd835,0x1e88e5,0xe53935,0x8e24aa,0xfb8c00,0x43a047,0x8d1c1c,0x1b1b1b];let n=0
  for(let l=0;l<5;l++)for(let k=0;k<=l;k++){const x=.55+l*.05,z=(k-l/2)*.057,q=n===4?7:n===10?4:n%7,r=.028,y=.87;n++
   t.bola(tinta(n>8&&q!==7?branco:cores[q],.12),x,y,z,r,r,r,{q:2});if(n>8&&q!==7)t.disco(tinta(cores[q],.12),x,y-.013,z,.0272,.026,16);t.disco(branco,x,y+r*.93,z,.009,.003,10)}
  t.bola(tinta(0xfafafa,.12),-.6,.87,0,.028,.028,.028,{q:2})
  t.em(-.3,.858,.25,()=>{t.talo(tinta(0xd7a86e,.3),[[-.7,0,0],[.7,0,0]],.015,.007,10);t.talo(esc,[[-.71,0,0],[-.28,0,0]],.0165,.0145,10);t.talo(branco,[[.69,0,0],[.71,0,0]],.0078,.0078,8);t.talo(0x2f6fd0,[[.71,0,0],[.718,0,0]],.0078,.006,8);t.talo(preto,[[-.73,0,0],[-.71,0,0]],.016,.016,10)},0,pi/9)
  t.caixa(0x2f6fd0,-.9,.905,-.66,.035,.03,.035,.003);t.disco(0x1c4a94,-.9,.918,-.66,.012,.004,10)},

 // Fogueira de lenha verde: anel de pedras, cinza, galhos em cone com casca, nós e folhas.
 fogueira_verde(m,p){const {t}=m,c=num(p.principal)
  volta(11,(a,i)=>{const r=.11+.05*sorteio(i,2);t.em(sn(a)*.6,r*.55,cs(a)*.6,()=>t.bola(tinta(i%2?0x75726d:0x928e87,.95),0,0,0,r*1.15,r*.72,r*.9,{q:1,rugas:.22,semente:i+1}),0,a,0)})
  t.disco(tinta(0x4a4642,1),0,-.004,0,.5,.018,24);for(let i=0;i<30;i++){const a=i*2.39996,q=.45*Math.sqrt((i+.5)/30);t.bola(i%4?0x34302d:0x8e8a84,sn(a)*q,.018,cs(a)*q,.022,.01,.018,{q:0})}
  volta(9,(a,i)=>{const P=u=>[sn(a+u*.25)*(.5-u*.56),.04+u*.55+.02*sn(u*pi)*(i%3),cs(a+u*.25)*(.5-u*.56)],casca=i%2?c:tom(c,.8)
   t.talo(tinta(casca,.8),[P(0),P(.35),P(.7),P(1)],.038,.024,8);t.bola(0xd9c58f,...P(0),.034,.034,.034,{q:1});t.bola(tom(casca,.7),...P(.42),.035,.025,.035,{q:0})
   for(let k=0;k<5;k++){const q=P(.3+k*.16);t.folha(k%2?0x66bb6a:0x43a047,{x:q[0],y:q[1],z:q[2],giro:a+(k%2?1.1:-1.1)+k*.3,l:.17,w:.085,sobe:.5,cai:.8,n:4})}})},

 // Espreguiçadeira de madeira: longarinas, ripas, rodas, colchonete, encosto inclinado, almofada e toalha.
 espreguicadeira(m,p){const {t}=m,c=num(p.principal),mad=tinta(0x8a5a3b,.45),esc=tinta(0x5d4037,.5),pano=tinta(c,.9)
  for(const s of [-1,1]){t.caixa(mad,s*.33,.25,0,.05,.085,1.92,.012);t.caixa(esc,s*.3,.11,.85,.06,.22,.06,.008);t.caixa(esc,s*.3,.15,-.8,.055,.14,.055,.008)
   t.em(s*.355,.085,-.82,()=>{t.anel(tinta(preto,.8),.066,.019,{n:20,m:8});t.disco(esc,0,-.016,0,.05,.032,14);volta(5,a=>t.disco(mad,sn(a)*.03,-.02,cs(a)*.03,.01,.04,8))},0,0,pi/2)}
  t.talo(esc,[[-.33,.085,-.82],[.33,.085,-.82]],.014,.014,8);t.talo(esc,[[-.3,.1,.85],[.3,.1,.85]],.016,.016,8)
  for(let i=0;i<17;i++)t.caixa(mad,0,.285,-.9+i*.1125,.62,.022,.075,.006)
  t.caixa(pano,0,.342,.32,.63,.085,1.2,.035);for(let i=1;i<5;i++)t.caixa(tinta(tom(c,.82),.9),0,.383,-.28+i*.24,.6,.008,.01,.002)
  t.em(0,.33,-.28,()=>{t.caixa(mad,0,.4,-.045,.66,.82,.025,.008);t.caixa(pano,0,.4,.005,.63,.8,.075,.033);for(let i=1;i<3;i++)t.caixa(tinta(tom(c,.82),.9),0,i*.22,.044,.6,.01,.006,.002);t.bola(tinta(branco,.9),0,.63,.085,.25,.095,.06,{q:2})},-38*pi/180)
  for(const s of [-1,1])t.talo(esc,[[s*.27,.24,-.78],[s*.27,.745,-.655]],.016,.016,8)
  const toalha=tinta(0xff7043,.95);t.caixa(toalha,0,.394,.55,.52,.02,.5,.006);for(const x of [-.275,.275])t.caixa(toalha,x+(x>0?.045:-.045),.33,.55,.012,.14,.5,.004);for(const x of [-.29,.29])t.caixa(toalha,x,.389,.55,.11,.016,.5,.004)
  for(const z of [.36,.4,.7,.74])t.caixa(branco,0,.406,z,.52,.004,.018,0)},

 // Campo: gramado listrado, todas as marcações, traves redondas com rede e bandeirinhas.
 campo_futebol(m,p){const {t}=m,L=p.length,W=p.width,cal=tinta(0xf4f4f1,.8),trave=tinta(0xffffff,.3),rede=tinta(0xdfe5ea,.7)
  t.caixa(tinta(0x5d9a40,1),0,-.155,0,W+4,.29,L+4,.02)
  for(let i=0;i<10;i++)t.caixa(tinta(i%2?0x6fb34c:0x80c45a,1),0,0,-L/2+(i+.5)*L/10,W,.02,L/10,0)
  const linha=(w,d,x,z)=>t.caixa(cal,x,.018,z,w,.02,d,0),curva=(x,z,R,de,a)=>t.em(x,.012,z,()=>t.anel(cal,R,.07,{n:Math.max(8,Math.ceil(a*10)),m:6,de,arco:a})),R=Math.min(3.2,W*.14)
  for(const s of [-1,1]){linha(W,.18,0,s*L/2);linha(.18,L,s*W/2,0)}linha(W,.18,0,0);curva(0,0,R,0,tau);t.disco(cal,0,.01,0,.22,.021,16)
  for(const s of [-1,1]){const z=s*L/2
   for(const [a,d] of [[W*.45,5],[W*.27,2]]){linha(a,.18,0,z-s*d);for(const k of [-1,1])linha(.18,d,k*a/2,z-s*d/2)}
   t.disco(cal,0,.01,z-s*3.5,.16,.021,14);const h=Math.acos(Math.min(1,1.5/(R*.8)));curva(0,z-s*3.5,R*.8,(s>0?-pi/2:pi/2)-h,2*h)
   for(const k of [-1,1]){curva(k*W/2,z,.7,Math.atan2(-s,-k)-pi/4,pi/2);t.talo(trave,[[k*W/2,0,z],[k*W/2,1.5,z]],.035,.035,6);t.em(k*W/2,0,z,()=>t.placa(tinta(0xffca28,.7),[[0,1.5],[-k*.45,1.34],[0,1.18]],.02))}
   const fundo=z+s*1.2
   for(const k of [-1,1]){t.talo(trave,[[k*3.6,0,z],[k*3.6,2.4,z]],.075,.075,12);t.talo(trave,[[k*3.6,2.4,z],[k*3.6,2.3,fundo],[k*3.6,.03,fundo]],.03,.03,6);t.talo(trave,[[k*3.6,.03,z],[k*3.6,.03,fundo]],.03,.03,6)}
   t.talo(trave,[[-3.68,2.4,z],[3.68,2.4,z]],.075,.075,12);t.talo(trave,[[-3.6,2.3,fundo],[3.6,2.3,fundo]],.03,.03,6)
   for(let i=0;i<=24;i++){const x=-3.6+i*.3;t.talo(rede,[[x,2.4,z],[x,2.3,fundo],[x,.03,fundo]],.01,.01,3)}
   for(let i=1;i<8;i++){const y=i*.29;t.talo(rede,[[-3.6,y,z],[-3.6,y,fundo],[3.6,y,fundo],[3.6,y,z]],.01,.01,3)}
   for(const k of [-1,1])for(let i=1;i<4;i++)t.talo(rede,[[k*3.6,2.4-i*.025,z+s*i*.3],[k*3.6,.03,z+s*i*.3]],.01,.01,3)}
 },
}

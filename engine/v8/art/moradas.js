import {Color,Group} from 'three'
import {fundirEstatico} from '../../lotes.js'
import {studio,pi,seed} from '../mesh.js'
import {tecelao,tom,tinta,brilho} from './garden.js'
import {SCENERY} from '../../../assets/scenery/kit.js'
import {placaTexto} from '../../../assets/scenery/texto.js'

// Nos vídeos, casa, prédio, loja e galpão são os de assets/scenery/v72_casas.js (vão, vidro, interior, colisor).
// Aqui ficam só as peças de casa de verdade que faltam neles; v72_casas chama acabamento() na versão 8.
// Cor pura de propósito: cada metal ou brilho diferente vira mais uma malha em cada casa da cidade.
const inox=0xc7cfd4,zinco=0xaab4bb,latao=0xd8b45a,branco=0xeceae4,escuro=0x2b3036,cinza=0x8c949b
const vidroVisor=0x9fc4d8,luz=brilho(0xffe0a8,1.3)

// Medidas das casas, iguais às de MODELOS_V72 (yTop = topo da parede; b = piso acima do chão).
const CASAS={
  casa_simples:{L:6,P:7,andares:1,telhado:'duas'},
  sobrado:{L:6.6,P:8,andares:2,telhado:'duas',garagem:true},
  casa_moderna:{L:9,P:7,andares:2,telhado:'laje',garagem:true},
  casa_tijolo:{L:7,P:6.4,andares:1,telhado:'quatro'}
}
const PREDIOS={predio_apartamentos:{L:14,P:10,n:'floors',ac:true},predio_residencial:{L:14,P:12,n:'andares'},hotel:{L:20,P:14,n:'andares',ac:true,hotel:true}}

// Peça na face de fora de uma parede: x local corre na parede, z local sai dela.
const naParede=(t,{L,P},lado,u,y,fn)=>lado==='frente'?t.em(u,y,P/2,fn):lado==='fundo'?t.em(u,y,-P/2,fn,0,pi):lado==='leste'?t.em(L/2,y,u,fn,0,pi/2):t.em(-L/2,y,u,fn,0,-pi/2)
// Primeiro trecho livre de janela e porta na parede, o mais perto de "alvo"; null se não couber.
function vaga(ud,{L,P},lado,alvo,meia,y0,y1){
  const x=lado==='frente'||lado==='fundo',A=(x?L:P)/2-meia-.06
  const usados=[...(ud.janelas??[]).filter(j=>j.lado===lado).map(j=>[j.pos[x?0:2],j.largura/2+.14,j.pos[1]-j.altura/2-.12,j.pos[1]+j.altura/2+.12]),
    ...(ud.portas??[]).filter(q=>q.lado===lado).map(q=>[q.pos[x?0:2],q.largura/2+.14,0,q.pos[1]+2.45])]
  for(let d=0;d<=2*A;d+=.1)for(const u of [alvo+d,alvo-d])
    if(Math.abs(u)<=A&&usados.every(([c,h,a,b])=>Math.abs(u-c)>=h+meia||y1<=a||y0>=b))return u
  return null
}

// ---------------- peças ----------------
// Calha em U: fundo, costas e aba, com testeiras; corre em x local.
const calha=(t,x,y,z,comp,ry=0)=>t.em(x,y,z,()=>{
  t.caixa(zinco,0,-.055,0,comp,.012,.11,0).caixa(zinco,0,0,.055,comp,.12,.012,0).caixa(zinco,0,-.005,-.055,comp,.11,.012,0).caixa(tom(0xaab4bb,1.15),0,.064,.058,comp,.014,.022,0)
  for(const s of [-1,1])t.caixa(zinco,s*comp/2,0,0,.014,.12,.12,0)
},0,ry)
// Condutor: sai da calha, volta à parede, desce e despeja no chão; abraçadeiras a cada metro.
function condutor(t,de,parede,fora){
  const [x,y,z]=de,[px,pz]=parede,[dx,dz]=fora
  t.talo(zinco,[[x,y,z],[x,y-.14,z],[px,y-.42,pz],[px,.22,pz],[px+dx*.18,.07,pz+dz*.18]],.042,.042,7)
  for(let h=.55;h<y-.6;h+=1.1)t.disco(cinza,px,h,pz,.056,.035,8)
}
// Padrão de luz: caixa, visor redondo, tampa e eletroduto subindo até "topo".
const medidor=(t,topo)=>{
  t.caixa(0xb9bfc4,0,0,.075,.34,.46,.15,.025).caixa(0x9aa1a7,0,.245,.085,.38,.035,.18,.008).caixa(vidroVisor,0,.06,.153,.2,.2,.012,0).caixa(branco,0,.05,.162,.14,.045,.006,0).caixa(escuro,.035,.05,.167,.03,.03,.004,0)
  t.caixa(escuro,0,-.13,.153,.09,.03,.012,0).talo(cinza,[[0,.24,.06],[0,topo,.06]],.022,.022,6)
  for(const h of [.6,1.3])if(h<topo)t.caixa(zinco,0,h,.05,.09,.03,.1,0)
}
// Condensadora de ar-condicionado: caixa, grade da ventoinha, pés em mão-francesa e os tubos entrando na parede.
const condensadora=t=>{
  t.caixa(branco,0,0,.19,.82,.56,.28,.035).disco(tom(0x2b3036,.8),0,0,0,0,0,3)
  t.em(-.11,0,.335,()=>{t.disco(escuro,0,-.008,0,.23,.012,16);for(const r of [.11,.22])t.anel(0x8c949b,r,.008,{n:10,m:3});for(let i=0;i<4;i++)t.caixa(cinza,0,.012,0,.45,.008,.012,0,0,i*pi/4)},pi/2)
  for(let i=0;i<7;i++)t.caixa(cinza,.29,-.18+i*.06,.335,.17,.018,.012,0)
  for(const s of [-.32,.32]){t.caixa(escuro,s,-.3,.17,.035,.035,.34,0).talo(escuro,[[s,-.52,.01],[s,-.31,.3]],.012,.012,4)}
  t.talo(0x23262b,[[.41,-.14,.14],[.5,-.18,.14],[.52,-.34,.08],[.52,-.36,-.02]],.022,.022,5).talo(0xb87333,[[.41,-.08,.12],[.55,-.1,.1],[.56,-.1,-.02]],.01,.01,4)
}
// Antena espinha de peixe no mastro, com cabo descendo.
const antena=(t,h=1.5)=>{
  t.talo(zinco,[[0,0,0],[0,h,0]],.025,.018,6).talo(zinco,[[-.42,h*.96,0],[.42,h*.96,0]],.014,.014,4)
  for(let i=0;i<6;i++)t.talo(inox,[[-.36+i*.14,h*.96,-.3+i*.025],[-.36+i*.14,h*.96,.3-i*.025]],.008,.008,4)
  t.talo(escuro,[[.03,h*.9,0],[.06,h*.5,0],[.03,.05,.02]],.007,.007,4).disco(cinza,0,0,0,.07,.05,8)
}
const parabolica=t=>{
  t.talo(zinco,[[0,0,0],[0,.55,0]],.03,.03,6).em(0,.66,.06,()=>t.torno(0xd5d9dc,[[0,0],[.18,.02],[.33,.075],[.34,.09],[.31,.085],[.17,.032],[0,.015]],{n:16}),pi*.3)
  t.talo(cinza,[[0,.45,.1],[0,.72,.42]],.009,.009,4).bola(escuro,0,.73,.43,.035)
}
const arandela=t=>t.caixa(escuro,0,0,.015,.1,.16,.03,.01).caixa(escuro,0,.05,.07,.03,.025,.1,0).caixa(luz,0,-.02,.12,.09,.13,.09,.012).caixa(escuro,0,.055,.12,.13,.025,.13,.006)

// ---------------- conjuntos ----------------
function casaDetalhes(t,g,s,d){
  const {L,P}=d,ud=g.userData,b=.3,yTop=b+2.8+(d.andares-1)*3
  if(d.telhado==='duas'){
    const h=Math.min(1.9,P*.28),ov=.45,y=yTop-ov*h/(P/2)-.03,z=P/2+ov+.05
    for(const f of [-1,1])calha(t,0,y,f*z,L+2*ov,f<0?pi:0)
    for(const [sx,f] of [[-1,1],[1,-1]])condutor(t,[sx*(L/2-.1),y-.05,f*z],[sx*(L/2-.1),f*(P/2+.06)],[0,f])
    t.em(-L*.22,yTop+h+.12,0,()=>antena(t),0,.5)
  }else if(d.telhado==='quatro'){
    const h=Math.min(2.2,P*.3),ov=.45,y=yTop-ov*h/(P/2)-.03,x=L/2+ov+.05,z=P/2+ov+.05
    for(const f of [-1,1]){calha(t,0,y,f*z,2*x,f<0?pi:0);calha(t,f*x,y,0,2*z-.12,f*pi/2)}
    for(const [sx,f] of [[-1,1],[1,-1]])condutor(t,[sx*(L/2-.1),y-.05,f*z],[sx*(L/2-.1),f*(P/2+.06)],[0,f])
    t.em(0,yTop+h+.02,0,()=>antena(t,1.3),0,.5)
  }else{
    // Laje: buzinote com cano, parabólica e antena atrás da platibanda.
    for(const [sx,f] of [[-1,1],[-1,-1]])condutor(t,[sx*(L/2-.12),yTop+.22,f*(P/2+.14)],[sx*(L/2-.12),f*(P/2+.06)],[0,f])
    t.em(-L*.3,yTop+.25,-P*.2,()=>antena(t,1.7)).em(L*.2,yTop+.25,P*.1,()=>parabolica(t))
  }
  // padrão de luz na frente, perto do canto
  const um=vaga(ud,d,'frente',-L/2+.3,.22,1.15,1.75)
  if(um!==null)naParede(t,d,'frente',um,1.45,()=>medidor(t,yTop-1.75))
  for(const lado of ['oeste','fundo','leste']){
    if(d.garagem&&lado==='leste')continue
    const u=vaga(ud,d,lado,0,.62,1.55,2.75);if(u===null)continue
    naParede(t,d,lado,u,2.15,()=>condensadora(t));break
  }
  const q=ud.portas?.[0];if(!q)return
  const x=q.pos[0],xm=x+q.largura/2-.17,y=q.pos[1]+1
  if(!q.aberta){
    if(d.telhado==='laje')t.caixa(inox,xm,y+.1,P/2,.035,.9,.035,.01).caixa(inox,xm,y+.45,P/2-.04,.03,.03,.06,0).caixa(inox,xm,y-.25,P/2-.04,.03,.03,.06,0)
    else t.caixa(latao,xm,y-.03,P/2-.048,.06,.2,.016,.006).talo(latao,[[xm,y+.02,P/2-.05],[xm,y+.02,P/2+.005],[xm-.13,y+.02,P/2+.01]],.017,.017,7).disco(escuro,xm,y-.1,P/2-.04,.014,.012,8)
  }
  const ua=vaga(ud,d,'frente',x-q.largura/2-.28,.09,y+.75,y+1.1)
  if(ua!==null)naParede(t,d,'frente',ua,y+.9,()=>arandela(t))
  const un=vaga(ud,d,'frente',x+q.largura/2+.28,.14,y+.55,y+.8)
  if(un!==null){naParede(t,d,'frente',un,y+.67,()=>t.caixa(0x22407a,0,0,.012,.26,.18,.02,.006));placaTexto(g,String(12+g.userData.janelas.length*3),.2,.13,{cor:'#ffffff',pos:[un,y+.67,P/2+.026]})}
}

function predioDetalhes(t,g,s,d,p){
  const {L,P}=d,ud=g.userData,n=p[d.n],yb=.15+3*n,r=seed(n*31+L)
  if(d.ac)for(const j of ud.janelas){
    if(!j.andar||(j.lado!=='leste'&&j.lado!=='oeste')&&!(d.hotel&&j.lado==='frente')||r()>(d.hotel?.25:.4))continue
    const x=j.lado==='frente',u=j.pos[x?0:2]+(j.largura>1.2?.25:0)
    naParede(t,d,j.lado,u,j.pos[1]-j.altura/2-.42,()=>condensadora(t))
  }
  for(const [sx,sz] of [[-1,-1],[1,-1]])condutor(t,[sx*(L/2-.2),yb-.3,sz*(P/2+.14)],[sx*(L/2-.2),sz*(P/2+.1)],[0,sz])
  // cobertura: antenas, parabólicas e exaustores
  t.em(-L*.33,yb,P*.28,()=>antena(t,2.6),0,.3).em(-L*.36,yb,-P*.28,()=>antena(t,1.9),0,-.6)
  for(const [x,z] of [[L*.33,P*.3],[L*.37,-P*.1]])t.em(x,yb,z,()=>parabolica(t),0,x>0?.4:-.4,0,1.5)
  // medidores dos apartamentos na lateral do térreo
  const um=vaga(ud,d,'oeste',P/2-1,.62,.6,1.9)
  if(um!==null)naParede(t,d,'oeste',um,1.25,()=>{
    t.caixa(0x9aa1a7,0,0,.06,1.2,1.1,.12,.02).caixa(cinza,0,.6,.09,1.3,.05,.2,.01)
    for(let i=0;i<3;i++)for(let k=0;k<2;k++){const x=-.38+i*.38,y=-.26+k*.52;t.caixa(vidroVisor,x,y,.125,.24,.3,.012,0).caixa(branco,x,y+.03,.134,.16,.05,.006,0).caixa(escuro,x,y-.08,.134,.1,.025,.006,0)}
  })
  // porta de vidro: puxadores e interfone
  const q=ud.portas?.[0]
  if(q&&!q.aberta)for(const sx of [-.14,.14])t.caixa(inox,q.pos[0]+sx,1.2,P/2+.005,.04,.8,.04,.012).caixa(inox,q.pos[0]+sx,1.52,P/2-.03,.03,.03,.07,0).caixa(inox,q.pos[0]+sx,.88,P/2-.03,.03,.03,.07,0)
  if(q){const ui=vaga(ud,d,'frente',q.pos[0]+q.largura/2+.3,.12,1.1,1.7);if(ui!==null)naParede(t,d,'frente',ui,1.4,()=>{t.caixa(inox,0,0,.02,.2,.42,.04,.012).caixa(escuro,0,.11,.043,.13,.1,.008,0);for(let i=0;i<12;i++)t.caixa(escuro,-.05+i%3*.05,-.01-Math.floor(i/3)*.05,.045,.03,.03,.01,0)})}
  if(d.hotel){
    // letreiro na marquise e no alto
    t.caixa(0x3a2a22,0,2.99,P/2+2.17,3.2,.62,.09,.02)
    placaTexto(g,'HOTEL',2.8,.5,{cor:'#ffe2a0',pos:[0,2.99,P/2+2.222]})
    for(const x of [-2.6,0,2.6])t.caixa(escuro,x,yb+1.2,P/2-.5,.1,1.1,.1,0)
    t.caixa(0x3a2a22,0,yb+2.3,P/2-.5,7.2,1.5,.14,.03)
    placaTexto(g,'HOTEL',6.6,1.2,{cor:'#ffd76a',pos:[0,yb+2.3,P/2-.42]})
    for(let i=0;i<19;i++)for(const y of [1.57,3.03])t.bola(luz,-3.42+i*.38,yb+y,P/2-.42,.035)
  }
}

function lojaDetalhes(t,g){
  const d={L:8,P:8},{L,P}=d,H=4.2
  calha(t,0,H+.06,-P/2-.07,L+.1,pi)
  condutor(t,[-L/2+.15,H,-P/2-.07],[-L/2+.15,-P/2-.06],[0,-1])
  naParede(t,d,'oeste',P/2-.5,1.5,()=>medidor(t,H-1.8))
  naParede(t,d,'leste',-2.2,2.6,()=>condensadora(t));naParede(t,d,'oeste',-1.2,2.6,()=>condensadora(t))
  // casa de máquinas e exaustor no teto
  t.em(1.8,H+.15,-1.8,()=>{t.caixa(cinza,0,.25,0,1.3,.5,.9,.04);for(const x of [-.3,.3])t.disco(escuro,x,.5,0,.24,.02,14).anel(zinco,.2,.01,{n:14,m:3});for(let i=0;i<6;i++)t.caixa(escuro,-.5+i*.2,.24,.455,.06,.34,.012,0)})
  t.em(-2.4,H+.15,-2,()=>antena(t,1.2),0,.4)
  const q=g.userData.portas?.[0]
  if(q&&!q.aberta)t.caixa(inox,q.pos[0]+.3,1.3,P/2+.005,.035,.7,.035,.01).caixa(inox,q.pos[0]+.3,1.6,P/2-.04,.03,.03,.09,0).caixa(inox,q.pos[0]+.3,1,P/2-.04,.03,.03,.09,0)
  for(const x of [-3.2,-.2])naParede(t,d,'frente',x,3.27,()=>arandela(t))
}

function galpaoDetalhes(t,g){
  const d={L:24,P:14},{L,P}=d,H=6,h=2.2,ov=.5,y=H-ov*h/(P/2)-.03,z=P/2+ov+.05,ud=g.userData
  for(const f of [-1,1]){
    calha(t,0,y,f*z,L+2*ov,f<0?pi:0)
    for(const sx of [-1,1])condutor(t,[sx*(L/2-.2),y-.05,f*z],[sx*(L/2-.2),f*(P/2+.08)],[0,f])
  }
  // exaustores eólicos na cumeeira: a cara de galpão visto de longe
  for(const x of [-8,-2.7,2.7,8])t.em(x,H+h+.05,0,()=>{
    t.disco(zinco,0,0,0,.28,.22,12).torno(zinco,[[.28,.2],[.46,.34],[.46,.52],[.24,.7],[0,.74]],{n:20,gomos:20,amp:.14})
    t.disco(cinza,0,.72,0,.1,.06,10)
  })
  const um=vaga(ud,d,'frente',8.9,.22,1.15,1.75)
  if(um!==null)naParede(t,d,'frente',um,1.45,()=>medidor(t,3.6))
  for(const x of [-3.4,3.4])t.em(x,4.9,P/2,()=>{t.caixa(escuro,0,0,.04,.3,.16,.08,.02).caixa(escuro,0,.02,.2,.05,.04,.3,0).caixa(cinza,0,-.04,.38,.34,.12,.24,.04).caixa(luz,0,-.11,.38,.28,.03,.18,0)})
  // hidrante de parede
  const uh=vaga(ud,d,'frente',-4.2,.3,.7,1.5)
  if(uh!==null)naParede(t,d,'frente',uh,1.1,()=>t.caixa(0xc0392b,0,0,.1,.55,.75,.18,.025).caixa(vidroVisor,0,0,.195,.4,.6,.012,0).anel(0xece6d8,.13,.03,{n:16,m:5}))
}

// Na versão 8, chamado por v72_casas.js depois de montar o modelo.
export function acabamento(g,id,p){
  const casa=CASAS[id],predio=PREDIOS[id]
  if(!casa&&!predio&&id!=='loja'&&id!=='galpao')return
  // Grupo próprio: poucas malhas (cor no vértice) e some de longe junto com o interior (ligarLodV72).
  const a=new Group();a.name='acabamento';a.userData={portas:g.userData.portas,janelas:g.userData.janelas}
  const s=studio(a,false),t=tecelao(s,a,'acabamento_'+id)
  // Caixa de 12 triângulos: a boleada gasta 108, e o bisel não se vê numa peça deste tamanho.
  t.caixa=(c,x,y,z,w,h,d,ch,rx=0,ry=0,rz=0)=>t.em(x,y,z,()=>t.placa(c,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d),rx,ry,rz)
  if(casa)casaDetalhes(t,a,s,casa);else if(predio)predioDetalhes(t,a,s,predio,p);else if(id==='loja')lojaDetalhes(t,a);else galpaoDetalhes(t,a)
  t.fim();fundirEstatico(a,{liso:true})
  g.add(a);g.userData.acabamento=a
}

// Fora da cena (atlas, catálogo), o mesmo modelo dos vídeos.
// A garagem sai pela direita: aqui o pivô volta ao meio do conjunto, como no modelo anterior.
const comoNaCena=id=>(m,p)=>{const c=m.parte(CASAS[id]?.garagem?-1.6:0,0,0);SCENERY[id].make(c.g,{...p,v72:true});return {solto:[c.g]}}

function piscina({t},p){
  const agua=new Color(p.principal),az=agua.getHex(),r=seed(41),pedra=[0xe9e3d8,0xdfd7c8,0xf1ece2,0xd6cfc0]
  const quad=(c,a,b,d,e)=>t.tri(c,a,b,d).tri(c,a,d,e)
  // pastilhas: uma face por peça sobre o rejunte
  const pano=(o,u,v,nu,nv,cor)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=(a,b)=>o.map((x,k)=>x+u[k]*(i+a)/nu+v[k]*(j+b)/nv);quad(cor(i,j),q(.05,.05),q(.95,.05),q(.95,.95),q(.05,.95))}}
  const azulejo=()=>tom(az,.95+r()*.3)
  quad(0xdcecf0,[-4.5,.012,2.25],[4.5,.012,2.25],[4.5,.012,-2.25],[-4.5,.012,-2.25])
  pano([-4.5,.015,2.25],[9,0,0],[0,0,-4.5],36,18,(i,j)=>(j===4||j===9||j===14)&&i>3&&i<32||(j>2&&j<6||j>7&&j<11||j>12&&j<16)&&(i===3||i===32)?0x123f8c:azulejo())
  // quatro paredes por dentro, com faixa escura na linha d'água
  const faixa=(i,j)=>j===1?tom(0x1565c0,.9+r()*.25):azulejo()
  pano([-4.5,.012,-2.249],[9,0,0],[0,.29,0],36,2,faixa);pano([4.5,.012,2.249],[-9,0,0],[0,.29,0],36,2,faixa)
  pano([-4.499,.012,2.25],[0,0,-4.5],[0,.29,0],18,2,faixa);pano([4.499,.012,-2.25],[0,0,4.5],[0,.29,0],18,2,faixa)
  // deck: placas de pedra com junta; borda boleada avançando sobre a água
  t.caixa(0xa89f8f,0,.13,2.75,11,.26,1,0).caixa(0xa89f8f,0,.13,-2.75,11,.26,1,0).caixa(0xa89f8f,5,.13,0,1,.26,4.5,0).caixa(0xa89f8f,-5,.13,0,1,.26,4.5,0)
  for(const sz of [-1,1])for(let i=0;i<14;i++)for(let k=0;k<2;k++)t.caixa(pedra[(i*3+k*2+(sz>0))%4],-5.5+(i+.5)*11/14,.28,sz*(2.5+k*.5),11/14-.025,.04,.47,.012)
  for(const sx of [-1,1])for(let i=0;i<6;i++)for(let k=0;k<2;k++)t.caixa(pedra[(i+k*3+(sx>0))%4],sx*(4.74+k*.5),.28,-2.25+(i+.5)*.75,.47,.04,.725,.012)
  for(const s of [-1,1]){
    for(let i=0;i<15;i++)t.caixa(i%2?0xffffff:0xf4f1ea,-4.65+(i+.5)*.62,.32,s*2.31,.6,.07,.24,.025)
    for(let i=0;i<7;i++)t.caixa(i%2?0xffffff:0xf4f1ea,s*4.56,.32,-2.17+(i+.5)*.62,.24,.07,.6,.025)
  }
  // prainha em dois degraus
  for(const [h,z] of [[.16,-2],[.08,-1.5]])t.caixa(tom(az,1.35),-3.4,.012+h/2,z,2.2,h,.5,.015).caixa(0xffffff,-3.4,.012+h,z+.23,2.2,.012,.04,0)
  // ralo, bocal de retorno e skimmer
  t.disco(branco,1.6,.018,.6,.16,.012,14);for(let i=-2;i<=2;i++)t.caixa(cinza,1.6+i*.05,.033,.6,.018,.006,.24,0)
  t.caixa(branco,-4.485,.23,.9,.02,.1,.34,0).caixa(escuro,-4.473,.22,.9,.008,.055,.27,0)
  // luzes na parede da frente
  for(const x of [-3,0,3])t.em(x,.14,2.24,()=>{t.disco(inox,0,0,0,.11,.02,14).disco(brilho(0xe0f7ff,1.6),0,.018,0,.078,.012,14)},-pi/2)
  // água: superfície ondulada translúcida
  const nx=30,nz=15,alt=(i,j)=>.245+(i%nx&&j%nz?.012*Math.sin(i*1.7+j*.9)*Math.cos(j*2.1-i*.6):0),v=(i,j)=>[-4.49+i*8.98/nx,alt(i,j),-2.24+j*4.48/nz]
  const lamina=[tinta(az,.08,.1,.45),tinta(tom(az,1.18),.08,.1,.45)]
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=lamina[Math.sin(i*.8+j*1.9)+Math.sin(i*2.3-j*.7)>1?1:0];quad(c,v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j))}
  // escada de inox: dois corrimãos em arco e degraus antiderrapantes
  for(const x of [3.5,4.05])t.talo(inox,[[x,.32,-2.75],[x,.92,-2.75],[x,1.03,-2.68],[x,1.05,-2.55],[x,1.02,-2.4],[x,.9,-2.3],[x,.55,-2.14],[x,.05,-2.12]],.025,.025,8).disco(inox,x,.3,-2.75,.06,.03,10)
  for(const y of [.06,.19])t.caixa(inox,3.775,y,-2.11,.55,.028,.12,.008).caixa(escuro,3.775,y+.016,-2.11,.46,.005,.05,0)
  // cascata: muro de pedra em fiadas, bica de inox e o véu d'água
  t.caixa(0x6f675c,0,.7,-3.08,2.96,.8,.26,0)
  for(let j=0;j<5;j++)for(let x=-1.5;x<1.45;){const w=Math.min(.28+r()*.3,1.5-x);t.caixa(tom(0x8d8478,.85+r()*.35),x+w/2,.38+j*.16,-3.05,w-.02,.145,.31+r()*.04,.035);x+=w}
  t.caixa(0xe9e3d8,0,1.13,-3.05,3.1,.06,.4,.018).caixa(inox,0,.86,-2.85,1.2,.05,.16,.01).caixa(escuro,0,.855,-2.766,1.12,.016,.006,0)
  const veu=tinta(tom(az,1.5),.05,0,.5),curva=[[-2.77,.855],[-2.62,.83],[-2.45,.72],[-2.32,.54],[-2.23,.25]]
  for(let i=1;i<curva.length;i++){const [a,ya]=curva[i-1],[b,yb]=curva[i],A=.55,B=.55;quad(veu,[-A,ya,a],[-B,yb,b],[B,yb,b],[A,ya,a]);quad(veu,[A,ya,a],[B,yb,b],[-B,yb,b],[-A,ya,a])}
  for(let i=0;i<22;i++)t.bola(tinta(0xf2fdff,.3,0,.85),-.55+r()*1.1,.25,-2.23+r()*.16-.05,.025+r()*.035,.018,.025+r()*.03,{q:0})
}

const na=id=>[id,comoNaCena(id)]
export const MORADAS={
  ...Object.fromEntries([...Object.keys(CASAS),...Object.keys(PREDIOS),'loja','galpao'].map(na)),
  piscina
}

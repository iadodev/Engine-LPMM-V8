import {pi} from '../mesh.js'
import {tom,tinta,brilho} from './garden.js'
import {roda,aco,acoE,grafite,borracha,branco} from './objects.js'
import {giraZ} from './household.js'
import {sn,cs,lim,suave,preto,creme,latao,cromo,cano,sorteio} from './cenario.js'
import {perfil} from './canteiro.js'

// Elevador em corte e a demonstração de 1854, em medida real. Frente em +Z; base do poço em y = 0.
// rota: [[t, altura, jeito]] em segundos do plano. jeito do trecho que chega ali: 'cai' acelera, 'freia' desacelera, 'reto'; sem nada, suave.
export function rotaElevador(rota){
  if(!Array.isArray(rota)||!rota.length||rota.some((k,i)=>!Number.isFinite(k[0])||!Number.isFinite(k[1])||(i&&k[0]<=rota[i-1][0])))throw Error('Rota do elevador: use [[t, altura]] com t crescente')
  return t=>{
    let i=0;while(i<rota.length&&rota[i][0]<=t)i++
    if(!i)return rota[0][1];if(i===rota.length)return rota[i-1][1]
    const [a,ya]=rota[i-1],[b,yb,jeito]=rota[i],u=(t-a)/(b-a)
    return ya+(yb-ya)*(jeito==='cai'?u*u:jeito==='freia'?u*(2-u):jeito==='reto'?u:u*u*(3-2*u))
  }
}
export const PISO=.9,ANDAR=3,TETO=2.62 // piso do térreo, pé-direito e ponto dos cabos na cabine
const amarelo=tinta(0xf2b21c,.42,.15),inox=tinta(0xc6cdd1,.3,.5),inoxE=tinta(0x9ba5ab,.34,.5),corte=0xd9cdb8,cimento=0xa9a79f,trilhoC=tinta(0x8f9aa1,.3,.6),caboC=tinta(0x59626a,.38,.55),caboB=tinta(0x7d878e,.32,.6)
// Cabo torcido de 1 m para baixo: a altura estica, o desenho do fio continua.
const fio=(t,r)=>{t.talo(caboC,[[0,0,0],[0,-1,0]],r,r,8);for(let k=0;k<2;k++)t.talo(caboB,Array.from({length:61},(_,i)=>{const a=i*.62+k*pi;return [cs(a)*r*.62,-i/60,sn(a)*r*.62]}),r*.55,r*.55,4)}
const garfo=(t,y)=>{t.torno(latao,[[.02,y+.0],[.03,y+.03],[.022,y+.16],[.014,y+.19]],{n:10});t.torno(cromo,[[.011,y-.16],[.011,y]],{n:8});for(let i=0;i<5;i++)t.torno(tinta(0x3f474d,.4,.4),[[.018,y-.14+i*.026],[.031,y-.128+i*.026],[.018,y-.116+i*.026]],{n:12})}

function cabineArte(t,p){
  // Piso com ladrilho e soleira; fundo de madeira e espelho; laterais de inox; teto com luz.
  t.caixa(grafite,0,-.05,0,1.96,.1,1.56,.008);for(let i=0;i<6;i++)for(let j=0;j<5;j++)t.caixa((i+j)%2?0x6b5a4a:0x7d6a57,-.8+i*.32,.004,-.6+j*.3,.312,.012,.292,.002)
  t.caixa(inoxE,0,.008,.765,1.96,.03,.05,.004)
  for(let i=0;i<6;i++)t.caixa(tom(0xb0733f,i%2?.96:1.05),-.8+i*.32,.52,-.755,.31,.96,.03,.006)
  t.caixa(inox,0,1.03,-.752,1.92,.05,.035,.006);t.caixa(tinta(0xa8c6d2,.05,.55),0,1.55,-.76,1.86,.94,.014,.003);t.caixa(inox,0,2.06,-.752,1.92,.06,.035,.006);t.caixa(inox,0,2.18,-.76,1.92,.2,.02,.004)
  cano(t,cromo,.02,[-.84,.92,-.68],[.84,.92,-.68]);for(const x of [-.8,0,.8])cano(t,cromo,.012,[x,.92,-.68],[x,.92,-.75])
  for(const s of [-1,1]){for(let i=0;i<4;i++)t.caixa(i%2?inox:tinta(0xb8c1c6,.32,.5),s*.955,1.13,-.57+i*.375,.03,2.24,.365,.004);t.caixa(inoxE,s*.955,1.13,.755,.06,2.28,.05,.008);t.caixa(0x3a4147,s*.94,.07,0,.012,.12,1.5,.002)}
  t.caixa(inoxE,0,2.23,.755,1.96,.09,.05,.008);t.caixa(branco,0,2.27,0,1.92,.04,1.5,.004);for(const s of [-1,1])t.caixa(brilho(0xfff4d6,1.7),s*.45,2.246,0,.62,.014,1.0,.004)
  // Botoeira iluminada na lateral.
  t.caixa(tinta(0x2a3137,.3,.3),.932,1.2,.36,.02,.62,.24,.006);t.caixa(brilho(0xff5a3a,1.6),.92,1.44,.36,.008,.08,.14,.002);for(let i=0;i<8;i++)t.em(.92,1.32-Math.floor(i/2)*.09,.31+(i%2)*.1,()=>t.torno(brilho(i===5?0xffc93a:0xf6f1e2,i===5?1.8:.7),[[0,0],[.026,0],[.026,.008],[0,.008]],{n:12}),0,0,pi/2)
  // Estrutura: longarinas, travessa com molas dos cabos em cima, viga do freio embaixo.
  for(const s of [-1,1]){t.caixa(amarelo,s*1.0,1.16,-.25,.045,2.86,.16,.006);for(const y of [-.12,2.46]){if(y<0)continue;t.caixa(grafite,s*1.06,y,-.12,.12,.14,.1,.01);for(const d of [-.05,.05])t.em(s*1.16+d,y,-.1,()=>t.torno(borracha,[[0,-.03],[.034,-.03],[.034,.03],[0,.03]],{n:12}),pi/2)}}
  t.caixa(tinta(0x7d8890,.4,.4),0,2.32,0,1.94,.05,1.52,.006);t.caixa(amarelo,0,2.48,-.33,2.02,.17,.05,.006);t.caixa(amarelo,0,2.48,-.17,2.02,.17,.05,.006);t.caixa(grafite,0,2.44,-.25,.62,.05,.2,.006);for(const x of [-.7,.7])for(const z of [-.33,-.17])t.em(x,2.48,z+Math.sign(z+.25)*.027,()=>t.torno(cromo,[[0,-.008],[.02,-.008],[.02,.008],[0,.008]],{n:6}),pi/2)
  t.caixa(inoxE,.62,2.4,.35,.4,.12,.3,.01);for(let i=0;i<5;i++)t.caixa(preto,.48+i*.07,2.462,.35,.03,.006,.22,0);cano(t,amarelo,.014,[-.9,2.35,.68],[-.9,2.78,.68],[.9,2.78,.68],[.9,2.35,.68]);cano(t,amarelo,.012,[-.9,2.56,.68],[.9,2.56,.68])
  t.caixa(amarelo,0,-.17,-.33,2.0,.13,.05,.006);t.caixa(amarelo,0,-.17,-.17,2.0,.13,.05,.006);cano(t,ferroC,.014,[-1.0,-.17,-.25],[1.0,-.17,-.25]);t.caixa(grafite,0,-.36,.76,1.9,.5,.012,.003)
}
const ferroC=tinta(0x4b555c,.4,.45)
// Bloco do freio de segurança: duas cunhas dentadas sobem pela rampa das bochechas e mordem o trilho. Visto de frente.
const laranja=tinta(0xf27a1a,.5),vermelho=tinta(0xd8322a,.4,.2)
function blocoFreio(m,pai,s){
  const b=m.parte(s*1.16,-.17,-.1,pai),e=q=>P=>q<0?P:P.map(([x,y])=>[-x,y]).reverse()
  for(const q of [-1,1]){b.t.placa(vermelho,e(q)([[-.18,-.19],[-.125,-.19],[-.075,.19],[-.18,.19]]),.15);for(const y of [-.12,.12])b.t.em(q*.152,y,.078,()=>b.t.torno(cromo,[[0,-.004],[.014,-.004],[.014,.01],[0,.01]],{n:6}),pi/2)}
  b.t.caixa(amarelo,0,.21,.075,.36,.04,.02,.004);b.t.caixa(amarelo,0,-.21,.075,.36,.04,.02,.004);b.t.caixa(vermelho,-s*.19,0,-.09,.06,.3,.06,.006)
  const L=[-1,1].map(q=>{const c=m.parte(0,0,0,b.g);c.t.placa(tinta(0xe9eef0,.25,.6),e(q)([[-.092,-.11],[-.02,-.11],[-.02,.11],[-.063,.11]]),.13);for(let i=0;i<8;i++)c.t.placa(tinta(0x707c84,.3,.6),e(q)([[-.03,-.1+i*.026],[-.015,-.09+i*.026],[-.03,-.08+i*.026]]),.134);c.t.caixa(ferroC,q*.055,-.22,.03,.018,.26,.018,.002);return [c.g,q]})
  return {mexem:L.map(x=>x[0]),vai:k=>L.forEach(([g,q])=>g.position.set(q*.018*(1-k),-.1*(1-k),0))}
}
function faiscas(m,pai,n,cor){
  const L=Array.from({length:n},(_,i)=>{const f=m.parte(0,0,0,pai);f.t.caixa(brilho(i%3?cor:0xffffff,2.6),0,0,0,.011,.07+.08*sorteio(i),.011,0);return f.g})
  return {mexem:L,vai(t,forca,x,y,z){L.forEach((g,i)=>{const u=(t*3.1+sorteio(i,3))%1,a=(sorteio(i,4)-.5)*2.6;g.visible=forca>.02&&sorteio(i,6)<forca;g.position.set(x*(i%2?1:-1)+(i%2?-1:1)*Math.abs(sn(a))*.5*u,y+.75*u-1.1*u*u*.3,z+.1+cs(a)*.6*u);g.rotation.z=(i%2?1:-1)*(.3+a*.3)})}}
}

export const ELEVADORES={
  // Poço de prédio em corte, com hall à esquerda, contrapeso à direita e casa de máquinas em cima.
  // cabos: quantos; rompe: [t,...] quando cada um arrebenta; trava: t em que o freio morde; contrapeso:false tira o peso; esquenta: t em que o motor fumega.
  poco:{padrao:{andares:4,rota:[[0,0]],cabos:5,rompe:[],trava:null,contrapeso:true,esquenta:null},faz(m,p){
    const {t}=m,H=p.andares*ANDAR,LX=1.32,LZ=.12,rc=p.cabos===1?.022:.0145,lajeM=PISO+H+.55,S=lajeM+.95,R=.42,alt=rotaElevador(p.rota),zc=i=>-.25+(i-(p.cabos-1)/2)*Math.min(.09,.4/Math.max(1,p.cabos-1))
    if(!(Number.isInteger(p.andares)&&p.andares>=2&&p.andares<=8&&Number.isInteger(p.cabos)&&p.cabos>=1&&p.cabos<=8&&p.rompe.length<=p.cabos))throw Error('Poço: andares de 2 a 8, cabos de 1 a 8 e no máximo uma ruptura por cabo')
    if(p.rota.some(k=>k[1]<-.45||k[1]>H-ANDAR+.35))throw Error('A cabine sai do poço: altura de -0,45 a '+(H-ANDAR+.35).toFixed(2))
    const pared=[0xf0c35a,0x6fc0ae,0xf09a78,0x86b4e6,0xd59bd0,0xb7d267,0xf0c35a,0x6fc0ae]
    // Fundo do poço, amortecedores e parede com marcas de fôrma e números dos andares.
    t.caixa(cimento,0,.05,-.15,7.4,.1,2.4,.01);t.caixa(0xefe7d4,.3,lajeM/2,-1.28,3.3,lajeM,.2,.01);for(let y=.6;y<lajeM-.1;y+=1.2){t.caixa(0xd2c8b2,.3,y,-1.176,3.26,.016,.012,0);for(let i=0;i<5;i++)t.em(-1.0+i*.65,y+.6,-1.176,()=>t.torno(0xc7bca4,[[0,-.004],[.018,-.004],[.018,.004],[0,.004]],{n:8}),pi/2)}for(let k=0;k<p.andares;k++){const y=PISO+k*ANDAR;t.caixa(pared[k],.3,y+.55,-1.171,3.26,.9,.012,.002);t.caixa(tom(pared[k],.72),.3,y+1.03,-1.168,3.26,.06,.018,.002);t.em(.72,y+2.35,-1.12,()=>{t.caixa(grafite,0,0,-.02,.34,.16,.06,.02);t.caixa(brilho(0xfff1c9,1.7),0,0,.015,.28,.1,.03,.012);for(const d of [-.09,0,.09])t.caixa(grafite,d,0,.035,.012,.16,.012,.002)})}
    for(const x of [-.45,.45]){t.torno(amarelo,[[.0,.1],[.13,.1],[.13,.16],[.07,.18],[.07,.42]],{n:16,x,z:-.1});for(let i=0;i<7;i++)t.torno(tinta(0xd8322a,.4,.3),[[.085,.2+i*.05],[.118,.22+i*.05],[.085,.24+i*.05]],{n:18,x,z:-.1});t.torno(borracha,[[0,.55],[.13,.55],[.13,.6],[0,.61]],{n:16,x,z:-.1})}
    // Trilhos em T com suportes; são eles que o freio morde.
    for(const x of [-1.16,1.16]){t.caixa(trilhoC,x,lajeM/2,-.27,.15,lajeM,.018,.002);t.caixa(cromo,x,lajeM/2,-.15,.03,lajeM,.22,.002);for(let y=.9;y<lajeM;y+=1){t.caixa(grafite,x,y,-.73,.09,.09,.9,.006);t.caixa(ferroC,x,y,-.29,.24,.14,.03,.004);for(const d of [-.095,.095])t.em(x+d,y,-.273,()=>t.torno(cromo,[[0,0],[.014,0],[.014,.014],[0,.014]],{n:6}),pi/2)}}
    if(p.contrapeso)for(const x of [1.4,1.96])t.caixa(trilhoC,x,lajeM/2,-.25,.03,lajeM,.06,.002)
    // Parede direita em corte, de tijolo, e os andares do hall à esquerda.
    t.caixa(0xb5623f,2.14,lajeM/2,-.2,.22,lajeM,2.2,.01);for(let y=.12;y<lajeM;y+=.14)t.caixa(0xd9b79a,2.14,y,.902,.222,.014,.006,0);t.caixa(creme,2.27,lajeM/2,-.2,.05,lajeM,2.22,.004)
    for(let k=0;k<p.andares;k++){
      const y=PISO+k*ANDAR,c=pared[k];t.caixa(corte,-2.6,y-.13,-.2,2.5,.26,2.2,.008);for(let i=0;i<9;i++)t.em(-3.7+i*.27,y-.13,.902,()=>t.torno(0x6b4a38,[[0,-.004],[.024,-.004],[.024,.004],[0,.004]],{n:8}),pi/2)
      for(let i=0;i<8;i++)for(let j=0;j<5;j++)t.caixa((i+j)%2?0xe9e4d8:0xcfc8b8,-3.68+i*.31,y+.006,-1.0+j*.42,.302,.014,.412,.002)
      t.caixa(c,-2.6,y+1.37,-1.24,2.5,2.74,.12,.006);t.caixa(tom(c,.78),-2.6,y+.5,-1.172,2.48,.9,.02,.004);t.caixa(0xf6f1e4,-2.6,y+.97,-1.168,2.48,.05,.035,.006);t.caixa(0xf6f1e4,-2.6,y+.08,-1.165,2.48,.13,.035,.006)
      t.em(-3.05,y,-1.16,()=>{t.caixa(0x7a4a2c,0,1.05,0,.92,2.1,.05,.008);t.caixa(0x9a623c,0,1.04,.02,.78,2.0,.04,.008);for(const q of [.55,1.45])t.caixa(0x7f4e2f,0,q,.044,.56,.62,.012,.006);t.bola(latao,.3,1.0,.07,.03);t.caixa(latao,0,1.7,.046,.16,.09,.008,.002)})
      t.em(-1.86,y,-.95,()=>{t.torno(0xe6e0d2,[[0,0],[.12,0],[.17,.34],[.15,.34],[0,.3]],{n:14});for(let i=0;i<11;i++)t.folha(i%2?0x3f8f4a:0x5bab52,{l:.5+.16*sorteio(i+k*7),w:.13,sobe:1.25-.3*(i%3),cai:.95,n:4,y:.3,giro:i*2.4})})
      t.caixa(0xf6f1e4,-2.4,y+2.7,-.2,.5,.05,.5,.01);t.caixa(brilho(0xfff0c4,1.5),-2.4,y+2.67,-.2,.4,.02,.4,.004)
      // Porta do andar em corte e botão de chamada aceso.
      t.caixa(corte,-1.36,y+2.42,-.2,.2,.56,2.2,.008);t.caixa(inoxE,-1.36,y+2.12,-.05,.24,.07,1.3,.006);for(const z of [-.38,.24])t.caixa(inox,-1.32+(z>0?.03:0),y+1.05,z,.03,2.08,.62,.004);t.caixa(corte,-1.36,y+1.07,-.98,.2,2.14,.6,.008)
    }
    // Casa de máquinas: laje furada, máquina de tração, desvio, limitador e painel.
    t.caixa(corte,-.75,lajeM+.1,-.2,6.1,.2,2.2,.01);t.caixa(0xe9e2d2,-.75,lajeM+1.35,-1.24,6.1,2.4,.12,.008);t.caixa(corte,-.75,lajeM+2.62,-.2,6.4,.2,2.5,.02);t.caixa(0xb5623f,2.14,lajeM+1.35,-.2,.22,2.4,2.2,.01);t.caixa(0xb5623f,-3.72,lajeM+1.35,-.2,.22,2.4,2.2,.01)
    t.caixa(brilho(0xfff0c4,1.4),-.2,lajeM+2.5,-.2,1.2,.05,.2,.01);t.caixa(0x6fc0ae,-.75,lajeM+.65,-1.176,5.7,.9,.012,.002);t.caixa(0x4c9585,-.75,lajeM+1.12,-1.172,5.7,.05,.018,.002);t.em(-1.05,lajeM+1.78,-1.16,()=>{t.caixa(0xf6f1e4,0,0,0,1.2,.84,.05,.008);t.caixa(tinta(0x9fd4ea,.08,.1),0,0,.02,1.08,.72,.03,.002);for(const x of [-.27,.27,0])t.caixa(0xf6f1e4,x,0,.04,.035,.74,.014,.002)});t.caixa(tinta(0xb7c0c5,.4,.4),-.75,lajeM+2.36,-1.1,5.6,.09,.14,.004);for(const x of [-2.7,.42])t.caixa(tinta(0xb7c0c5,.4,.4),x,lajeM+(x<0?2.1:1.75),-1.12,.07,x<0?.5:1.2,.06,.004);t.em(1.62,lajeM+.95,-1.08,()=>{t.torno(tinta(0xd8322a,.3),[[0,0],[.075,0],[.075,.4],[.03,.46],[.03,.5],[0,.5]],{n:16});t.caixa(preto,.02,.53,.03,.14,.03,.04,.006);t.talo(preto,[[-.02,.5,.03],[-.11,.4,.05],[-.1,.12,.07]],.013,.018,6);t.caixa(0xf6f1e4,0,.22,.076,.08,.12,.004,0)});t.em(1.2,lajeM+1.85,-1.165,()=>{t.placa(0xf2c230,[[-.2,-.16],[.2,-.16],[0,.2]],.02);t.placa(preto,[[.02,.1],[-.05,-.04],[-.005,-.04],[-.03,-.13],[.05,.0],[.005,.0]],.026)});t.em(-2.7,lajeM+.2,-.98,()=>{t.caixa(tinta(0x8b979f,.45,.2),0,.85,0,.9,1.7,.36,.02);t.caixa(tinta(0x77848c,.45,.2),0,.85,.185,.82,1.6,.012,.006);for(let i=0;i<4;i++)t.bola(brilho([0x43e08a,0xffb23e,0xff4a3a,0x5ac8ff][i],1.7),-.24+i*.16,1.45,.2,.03);for(let i=0;i<7;i++)t.caixa(preto,0,.35+i*.06,.194,.5,.024,.006,0);t.caixa(0xf2c230,.0,1.1,.194,.2,.18,.006,.002)})
    t.em(R,S,-.25,()=>{t.caixa(grafite,0,-.72,0,1.5,.08,.8,.01);for(const z of [-.36,.36])t.placa(grafite,[[-.45,-.68],[.45,-.68],[.12,.08],[-.12,.08]],.05)});for(const z of [-.62,.12])t.em(R,S,z,()=>t.placa(tinta(0x3b5c86,.4,.2),[[-.42,-.68],[.42,-.68],[.14,.1],[-.14,.1]],.06))
    t.em(R,S,-.95,()=>giraZ(t,0,0,-.26,()=>{t.torno(tinta(0x2f6fb5,.4,.2),[[0,0],[.3,0],[.34,.04],[.34,.44],[.3,.5],[0,.5]],{n:26});roda(16,a=>t.caixa(tinta(0x26598f,.4,.2),cs(a)*.35,.25,sn(a)*.35,.03,.38,.03,.004,0,-a))}))
    const pol=m.parte(R,S,-.25);giraZ(pol.t,0,0,-.24,()=>{const sulcos=[[.36,0],[R+.03,0],[R+.03,.03]];for(let i=0;i<6;i++)sulcos.push([R-.012,.05+i*.07],[R+.012,.085+i*.07]);pol.t.torno(aco,[...sulcos,[R+.03,.45],[R+.03,.48],[.36,.48]],{n:36});pol.t.torno(acoE,[[0,.02],[.1,.02],[.1,.5],[0,.5]],{n:18})});for(let i=0;i<5;i++)pol.t.em(0,0,.2,()=>pol.t.caixa(i?acoE:rubro,.23,0,0,.28,.075,.06,.008),0,0,i*2*pi/5)
    const desv=m.parte(1.36,S-.58,-.25);if(p.contrapeso){giraZ(desv.t,0,0,-.22,()=>desv.t.torno(aco,[[.05,0],[.24,0],[.24,.03],[.2,.05],[.2,.39],[.24,.41],[.24,.44],[.05,.44]],{n:24}));for(let i=0;i<4;i++)desv.t.em(0,0,.2,()=>desv.t.caixa(acoE,.12,0,0,.18,.05,.05,.006),0,0,i*pi/2)}
    // Limitador de velocidade e o cabinho fino que corre com a cabine.
    t.em(LX+.19,lajeM+.2,LZ,()=>{t.caixa(grafite,0,.05,0,.4,.1,.3,.01);t.em(0,0,-.09,()=>t.placa(grafite,[[-.12,.1],[.12,.1],[.04,.5],[-.04,.5]],.03))});const lim8=m.parte(LX+.19,lajeM+.62,LZ);giraZ(lim8.t,0,0,-.03,()=>lim8.t.torno(amarelo,[[.0,0],[.2,0],[.17,.03],[.2,.06],[0,.06]],{n:26}));for(let i=0;i<3;i++)lim8.t.em(0,0,.04,()=>lim8.t.caixa(rubro,.09,0,0,.1,.05,.02,.006),0,0,i*2*pi/3)
    for(const s of [-1,1])cano(t,laranja,.011,[LX+.19+s*.19,.3,LZ],[LX+.19+s*.19,lajeM+.62,LZ]);t.em(LX+.19,.3,LZ,()=>giraZ(t,0,0,-.02,()=>t.torno(acoE,[[0,0],[.19,0],[.17,.02],[.19,.04],[0,.04]],{n:22})))

    const cab=m.parte(0,PISO,0);cab.g.name='cabine';cabineArte(cab.t,p);for(let i=0;i<p.cabos;i++)cab.t.em(0,0,zc(i),()=>garfo(cab.t,2.6));const alav=m.parte(1.08,-.47,.02,cab.g);alav.t.placa(vermelho,[[-.07,-.03],[LX-1.08,-.02],[LX-1.08,.02],[-.07,.03]],.026);for(const x of [.025,.135])alav.t.em(x,.0,.016,()=>alav.t.torno(cromo,[[0,-.0],[.016,0],[.016,.012],[0,.012]],{n:8}),pi/2);const presa=m.parte(LX,-.47,LZ,cab.g);presa.t.caixa(vermelho,0,0,0,.05,.085,.05,.008);presa.t.caixa(vermelho,0,0,-.05,.022,.022,.09,.004)
    const morde=[-1,1].map(s=>blocoFreio(m,cab.g,s)),fa=faiscas(m,cab.g,p.trava==null?0:46,0xffb02e)
    const cw=m.parte(1.68,0,-.25),topoCW=PISO+H-ANDAR;cw.g.name='contrapeso';if(p.contrapeso){for(const x of [-.25,.25])cw.t.caixa(amarelo,x,1.05,0,.05,2.1,.2,.006);for(const y of [.05,2.05])cw.t.caixa(amarelo,0,y,0,.55,.12,.22,.01);for(let i=0;i<11;i++){cw.t.caixa(i%2?0x35a866:0x2b9157,0,.2+i*.145,0,.44,.138,.26,.012);cw.t.caixa(0x1f6b40,0,.2+i*.145,.132,.16,.05,.006,.002)}cw.t.caixa(amarelo,-.06,2.14,0,.2,.06,.48,.008);for(let i=0;i<p.cabos;i++)cw.t.em(-.06,0,zc(i)+.25,()=>garfo(cw.t,2.16))}
    const cima=Array.from({length:p.cabos},(_,i)=>{const g=m.parte(0,S,zc(i));fio(g.t,rc);return g.g}),ponta=Array.from({length:p.rompe.length},(_,i)=>{const g=m.parte(0,TETO+.14,zc(i),cab.g);g.t.talo(caboC,[[0,0,0],[.012,.2,0],[-.012,.42,0],[.02,.62,0]],rc,rc,7);for(let k=0;k<6;k++)g.t.talo(caboB,[[.02,.6,0],[.02+cs(k)*.03,.68,sn(k)*.03],[.02+cs(k)*.085,.74+.02*(k%3),sn(k)*.085]],.0045,.002,4);return g.g})
    const lado=m.parte(1.62,S-.58,-.25);if(p.contrapeso)for(let i=0;i<p.cabos;i++)lado.t.em(0,0,zc(i)+.25,()=>fio(lado.t,rc));if(p.contrapeso)for(let i=0;i<p.cabos;i++)t.talo(caboC,[[R*1.0+R*cs(.5),S+R*sn(.5),zc(i)],[R+R*cs(-.1),S+R*sn(-.1),zc(i)],[1.18,S-.44,zc(i)],[1.3,S-.36,zc(i)],[1.48,S-.37,zc(i)],[1.62,S-.58,zc(i)]],.0125,.0125,6)
    const fum=Array.from({length:p.esquenta==null?0:16},(_,i)=>{const g=m.parte(R,S,-.7);g.t.bola(tinta(i%2?0xd3d8da:0xe9ecec,1,0,.46),0,0,0,.2,.185,.2,{q:2});return g.g}),brasa=m.parte(R,S,-.95);if(p.esquenta!=null)giraZ(brasa.t,0,0,-.02,()=>brasa.t.torno(brilho(0xff5a1e,1.8),[[.2,0],[.345,0],[.345,.27],[.2,.27]],{n:26}))
    return {rotulos:Array.from({length:p.andares},(_,k)=>[String(k+1),0xffffff,-.62,PISO+k*ANDAR+1.95,-1.172,.62,1.1]),mexem:[cab.g,pol.g,desv.g,lim8.g,cw.g,lado.g,...cima,...ponta,...fa.mexem,...fum,brasa.g,alav.g,presa.g,...morde.flatMap(f=>f.mexem)],
      pontos:{cabos:[0,PISO+p.rota[0][1]+3.2,-.05],contrapeso:[1.68,topoCW-p.rota[0][1]+1.1,-.1],cabine:[0,PISO+p.rota[0][1]+1.5,.9],motor:[R,S+.1,-.4],limitador:[LX+.19,lajeM+.8,LZ],cabinho:[LX,PISO+p.rota[0][1]+.3,LZ],trilho:[1.16,PISO+p.rota[0][1]+1.2,-.2]},
      anima(k){
        const y=alt(k),v=(alt(k+.02)-alt(k-.02))/.04,tr=p.trava==null?0:suave(lim((k-p.trava)/.12)),tremeu=p.rompe.reduce((a,q)=>k>=q?a+Math.exp(-(k-q)*7)*sn((k-q)*60):a,0)
        cab.g.position.y=PISO+y+.012*tremeu;cab.g.rotation.z=.006*tremeu+(p.trava!=null&&k>p.trava?.008*Math.exp(-(k-p.trava)*4)*sn((k-p.trava)*38):0)
        const ultima=p.rompe.length===p.cabos?Math.max(...p.rompe):Infinity,yp=alt(Math.min(k,ultima));pol.g.rotation.z=yp/R;desv.g.rotation.z=yp/.2;lim8.g.rotation.z=y/.19*(tr?0:1)+(tr?alt(p.trava)/.19:0)
        const cy=Math.max(.35,topoCW-yp-(k>ultima?4.9*(k-ultima)**2:0));cw.g.position.y=cy;lado.g.scale.y=Math.max(.05,S-.58-cy-2.28);lado.g.position.z=-.25
        cima.forEach((g,i)=>{const q=p.rompe[i],L=S-PISO-y-TETO-.14;if(q==null||k<q){g.scale.y=L;g.rotation.z=0;g.rotation.x=0}else{const e=k-q,l0=S-PISO-alt(q)-TETO-.85;g.scale.y=Math.max(.5,l0*(1-.75*suave(e/.5)));g.rotation.z=.16*Math.exp(-e*2.2)*sn(e*15+i);g.rotation.x=.1*Math.exp(-e*2)*sn(e*12+i*2)}})
        ponta.forEach((g,i)=>{const q=p.rompe[i];g.visible=q!=null&&k>=q;if(g.visible){const e=k-q,s=i%2?1:-1;g.rotation.z=s*(1.45*suave(e/.45)+.3*Math.exp(-e*4)*sn(e*22));g.rotation.y=i*.5}})
        morde.forEach(f=>f.vai(tr));alav.g.rotation.z=.36*tr;presa.g.position.y=-.47+.095*tr;fa.vai(k,tr&&Math.abs(v)>.1?Math.min(1,.45+Math.abs(v)*.3):0,1.16,.02,-.06)
        const qf=p.esquenta==null?0:lim((k-p.esquenta)/1.2);brasa.g.visible=qf>.05;fum.forEach((g,i)=>{const u=(k*.42+i/fum.length)%1;g.visible=qf>0&&u<qf*1.2;g.position.set(R+.5*sn(i*2.1)*u+.15*sn(k*2+i),S+.25+1.5*u,-.7+.4*cs(i*1.7)*u);g.scale.setScalar((.35+1.35*u)*Math.min(1,(1-u)/.3)+.001)})
      }}}},
  // Crystal Palace, Nova York, 1854: a plataforma de Otis, a corda cortada e as catracas que seguram.
  otis:{padrao:{altura:3.2,corta:1.6,publico:true},faz(m,p){
    const {t}=m,mad=0x9a6a3c,madE=0x7a4f2b,fe=tinta(0x3b4248,.5,.4),vd=tinta(0x2f7f74,.45,.2),vidro=tinta(0xbfe3ee,.08,.05,.38),T=7.2
    if(!(p.altura>=1&&p.altura<=4))throw Error('Plataforma de Otis: altura de 1 a 4 m')
    // Tablado, montantes com cremalheira e travessa.
    for(let i=0;i<22;i++)t.caixa(tom(mad,.88+.2*sorteio(i)),-4.4+i*.42,.09,0,.41,.18,5,.008);t.caixa(madE,0,.09,2.52,9.3,.2,.06,.01);for(let i=0;i<9;i++)t.em(-4+i*1.0,.12,2.56,()=>{for(let k=0;k<6;k++)t.tri(k%2?0xc62f2b:0xf4efe2,[-.5+k*.166,.06,0],[-.5+(k+1)*.166,.06,0],[-.5+(k+.5)*.166,-.1,.01],1)})
    for(const s of [-1,1]){t.caixa(mad,s*1.42,T/2+.18,0,.26,T,.3,.02);t.caixa(tom(mad,1.15),s*1.42,T/2+.18,.156,.18,T-.1,.02,.004);for(let i=0;i<34;i++)t.placa(fe,s>0?[[1.19,.5+i*.19],[1.29,.5+i*.19],[1.29,.69+i*.19]]:[[-1.29,.5+i*.19],[-1.19,.5+i*.19],[-1.29,.69+i*.19]],.12);t.caixa(fe,s*1.285,T/2+.18,0,.02,T-.4,.13,.002);cano(t,madE,.07,[s*1.42,.2,-1.7],[s*1.42,4.2,-.1]);cano(t,madE,.07,[s*3.0,.2,0],[s*1.5,3.6,0]);for(let i=0;i<4;i++)t.caixa(fe,s*1.42,.9+i*1.9,0,.29,.09,.33,.006)}
    t.caixa(mad,0,T+.3,0,3.5,.32,.42,.02);t.caixa(tom(mad,1.15),0,T+.3,.215,3.3,.2,.02,.004);t.caixa(fe,0,T+.02,0,.12,.4,.18,.01);const rol=m.parte(0,T-.18,0);giraZ(rol.t,0,0,-.05,()=>rol.t.torno(tinta(0xb8892f,.4,.5),[[0,0],[.26,0],[.21,.05],[.26,.1],[0,.1]],{n:24}));for(let i=0;i<5;i++)rol.t.em(0,0,.056,()=>rol.t.caixa(madE,.12,0,0,.15,.05,.012,.004),0,0,i*2*pi/5)
    // Tablado alto do ajudante, atrás da corda, com escada.
    for(let i=0;i<5;i++)t.caixa(tom(mad,.95+.15*sorteio(i,7)),.3+i*.25,4.95,-.62,.243,.07,.8,.006);for(const z of [-.95,-.3])t.caixa(madE,.85,4.86,z,1.4,.12,.09,.01);cano(t,madE,.045,[1.42,4.1,-.12],[.75,4.85,-.3]);cano(t,madE,.045,[1.42,4.1,-.12],[1.0,4.85,-.95]);for(const x of [1.62,2.06])cano(t,mad,.035,[x,.18,-2.1],[x,5.9,-.75]);for(let i=0;i<16;i++)cano(t,madE,.022,[1.62,.55+i*.33,-2.1+(.37+i*.33)*.236],[2.06,.55+i*.33,-2.1+(.37+i*.33)*.236])
    // Pavilhão de ferro e vidro atrás, com bandeiras.
    for(let i=-3;i<=3;i++){t.torno(vd,[[.16,0],[.16,.3],[.09,.36],[.07,5.4],[.14,5.6],[.14,5.75]],{n:12,x:i*2.6,z:-4.2});if(i<3)for(const [r,e] of [[1.24,.08],[.86,.05]]){t.talo(vd,Array.from({length:13},(_,k)=>[i*2.6+1.3+cs(k*pi/12)*r,5.6+sn(k*pi/12)*r,-4.2]),e,e,6)}if(i<3){for(let k=1;k<6;k++)cano(t,vd,.03,[i*2.6+1.3,5.6,-4.2],[i*2.6+1.3+cs(k*pi/6)*1.24,5.6+sn(k*pi/6)*1.24,-4.2]);for(let a=0;a<3;a++)for(let b=0;b<4;b++)t.caixa(vidro,i*2.6+.55+a*.75,.95+b*1.2,-4.3,.7,1.13,.02,0);for(let b=0;b<=4;b++)t.caixa(vd,i*2.6+1.3,.36+b*1.2,-4.26,2.45,.06,.06,.006);for(let a=1;a<3;a++)t.caixa(vd,i*2.6+.17+a*.75,2.8,-4.26,.05,4.9,.05,.004)}}
    t.caixa(vd,0,6.95,-4.2,16.2,.16,.22,.02);t.caixa(0xe8e0cc,0,.02,-1.5,17,.05,7.5,.01);for(let i=-3;i<3;i++)t.em(i*2.6+1.3,7.05,-4.05,()=>{const c=[0xc62f2b,0x2f6fb5,0xe0a526][(i+3)%3];t.placa(c,[[-.42,0],[.42,0],[.42,-.9],[0,-1.25],[-.42,-.9]],.02);t.placa(0xf4efe2,[[-.18,-.25],[.18,-.25],[.18,-.6],[0,-.76],[-.18,-.6]],.03)})
    // Plataforma com barris e caixa, feixe de molas em cima e garras de ferro.
    const g=m.parte(0,p.altura,0),q=g.t;g.g.name='plataforma';for(let i=0;i<9;i++)q.caixa(tom(mad,.92+.2*sorteio(i,2)),-1.0+i*.25,-.05,0,.243,.09,1.7,.006);for(const z of [-.7,.7])q.caixa(madE,0,-.17,z,2.3,.15,.13,.01);for(const s of [-1,1]){q.caixa(mad,s*1.06,1.35,0,.12,2.7,.16,.012);for(const z of [-1,1])cano(q,fe,.02,[s*1.04,1.2,z*.06],[s*1.0,-.02,z*.78])}q.caixa(mad,0,2.72,0,2.3,.17,.2,.014);q.caixa(fe,0,2.62,0,.4,.05,.24,.006)
    q.em(-.72,0,-.4,()=>{q.torno(0x8c5a30,[[0,0],[.21,0],[.26,.2],[.27,.34],[.26,.48],[.21,.68],[.18,.67],[0,.66]],{n:16,cores:(i,j)=>tom(0x8c5a30,i%2?.9:1.1)});for(const y of [.1,.24,.44,.58])q.torno(fe,[[.24+(y>.2&&y<.5?.028:0),y-.02],[.25+(y>.2&&y<.5?.028:0),y],[.24+(y>.2&&y<.5?.028:0),y+.02]],{n:16})});q.em(.7,0,-.42,()=>{q.caixa(0xb98a52,0,.25,0,.5,.5,.5,.01);for(const y of [.05,.45])for(const z of [-1,1])q.caixa(0x8c6337,0,y,z*.255,.52,.08,.02,.004);for(const x of [-.2,.2])q.caixa(0x8c6337,x,.25,.255,.07,.4,.018,.003)})
    const mola=[-1,1].map(s=>{const f=m.parte(0,2.86,0,g.g);for(let i=0;i<4;i++)f.t.talo(tinta(0x59626a,.4,.5),[[0,i*.028,0],[s*(.45-.09*i),.03+i*.028,0],[s*(.92-.2*i),.0+i*.03,0]],.02,.016,5);return [f.g,s]}),garra=[-1,1].map(s=>{const f=m.parte(s*.98,2.9,0,g.g);f.t.caixa(tinta(0xd8322a,.4,.3),s*.05,0,0,.24,.07,.1,.01);f.t.placa(tinta(0xd8322a,.4,.3),s>0?[[.15,-.035],[.27,-.035],[.15,.05]]:[[-.27,-.035],[-.15,-.035],[-.15,.05]],.1);return [f.g,s]})
    const corda=0xc9a86a,ca=m.parte(0,T-.2,0);ca.t.talo(corda,[[0,0,0],[0,-1,0]],.03,.03,8);for(let i=0;i<40;i++)ca.t.em(0,-i/40-.012,0,()=>ca.t.torno(tom(corda,.8),[[.029,-.003],[.034,0],[.029,.003]],{n:8}));const toco=m.parte(0,2.98,0,g.g);toco.t.talo(corda,[[0,0,0],[.02,.24,0],[-.02,.5,0]],.03,.03,8);for(let i=0;i<7;i++)toco.t.talo(corda,[[-.02,.48,0],[cs(i)*.04-.02,.56,sn(i)*.04],[cs(i)*.11-.02,.6,sn(i)*.11]],.008,.004,4)
    cano(t,corda,.03,[.24,T-.18,0],[2.7,.75,-.9]);t.em(2.7,.2,-.9,()=>{for(const s of [-1,1])t.em(0,0,s*.3,()=>t.placa(madE,[[-.3,0],[.3,0],[.08,.75],[-.08,.75]],.06));t.em(0,.6,-.28,()=>t.torno(mad,[[0,0],[.15,0],[.15,.56],[0,.56]],{n:14}),pi/2);for(let i=0;i<8;i++)t.em(0,.6,-.2+i*.055,()=>t.anel(corda,.165,.028,{n:16,m:5}))})
    return {mexem:[g.g,rol.g,ca.g,toco.g,...mola.map(x=>x[0]),...garra.map(x=>x[0])],pontos:{corda:[0,p.altura+3.5,0],garra:[1.2,p.altura+2.8,.1]},anima(k){
      const e=k-p.corta,solto=e>=0,d=solto?.14*lim(e/.13)**2+.02*Math.exp(-Math.max(0,e-.13)*9)*sn(Math.max(0,e-.13)*55):0
      g.g.position.y=p.altura-d;const L=T-.2-p.altura-2.98,s=lim(e/.09);ca.g.scale.y=solto?Math.max(.35,(L-.5)*(1-.6*suave(e/.6))):L;ca.g.rotation.z=solto?.35*Math.exp(-e*1.8)*sn(e*11):0;toco.g.visible=solto;toco.g.rotation.z=solto?1.35*suave(e/.5)+.2*Math.exp(-e*4)*sn(e*20):0
      rol.g.rotation.z=solto?2*(1-Math.exp(-e*2)):0;mola.forEach(([f,q])=>f.rotation.z=q*(.12-.24*s));garra.forEach(([f,q])=>f.position.x=q*(.9+.1*s))
    }}}}
}
const rubro=0xd23b2e

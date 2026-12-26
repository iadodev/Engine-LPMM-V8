import {group,seed,pi} from '../mesh.js'
import {product} from './pantry.js'
import {printMark} from './signage.js'
import {tinta as liso,brilho} from './garden.js'
// O que toda loja tem na vida real: rodapé, relógio, câmera, extintor, ar-condicionado, cartaz, mercadoria atrás do caixa.
const creme=0xf2eee0,tinta=0x253447,ferro=0x6b757c,vermelho=0xc8322b
const CORES=[0xb94030,0xeca932,0x277f94,0x4c8a45,0x7b4f9c]

function relogio(s,g,x,y,z){
 s.cyl(g,tinta,x,y,z,.24,.05,20).rotation.x=pi/2
 s.cyl(g,creme,x,y,z+.02,.205,.03,20).rotation.x=pi/2
 for(let i=0;i<12;i+=3)s.box(g,tinta,x+Math.sin(i*pi/6)*.165,y+Math.cos(i*pi/6)*.165,z+.04,.025,.025,.01)
 s.bar(g,tinta,[x,y,z+.045],[x+.07,y+.08,z+.045],.012);s.bar(g,vermelho,[x,y,z+.05],[x-.03,y+.15,z+.05],.008)
}
function cartaz(s,g,r,x,y,z,w=.62,h=.84){
 const c=CORES[Math.floor(r()*5)],a=CORES[Math.floor(r()*5)]
 s.box(g,creme,x,y,z,w,h,.02);s.box(g,c,x,y+h*.24,z+.012,w*.88,h*.4,.01)
 s.orb(g,a===c?creme:a,x,y+h*.24,z+.02,w*.2,h*.15,.012,1)
 for(let i=0;i<3;i++)s.box(g,tinta,x-(i===2?w*.12:0),y-h*(.08+i*.11),z+.012,w*(i===2?.5:.74),h*.045,.01)
}
export function condensador(s,g,x,y,z,giro){
 const q=group(g,x,y,z);q.rotation.y=giro
 s.box(q,0xd9dcd8,0,0,.2,.86,.6,.34);s.cyl(q,tinta,-.12,0,.376,.23,.012,18).rotation.x=pi/2
 for(let i=0;i<4;i++){const b=s.box(q,ferro,-.12,0,.386,.44,.018,.01);b.rotation.z=i*pi/4}
 for(const a of [-.3,.3])s.box(q,ferro,a,-.34,.18,.05,.06,.36)
 s.bar(q,creme,[.36,-.28,.06],[.36,-1.5,.03],.022)
}
// Placa de corredor pendurada, lida dos dois lados, e faixa com o nome sobre o caixa.
const SETORES={MERCADO:['FRUTAS','BEBIDAS','OFERTAS'],FARMACIA:['HIGIENE','VITAMINAS','RECEITAS'],BISTRO:['MESAS','BEBIDAS','MENU'],CAFE:['MESAS','DOCES','MENU'],BANCO:['CAIXAS','GERENTE','SENHA'],HOSPITAL:['EXAMES','CONSULTAS','TRIAGEM']}
function sinalizar(s,g,name,color,h){
 const [e,d,caixa]=SETORES[name]??['SETOR A','SETOR B','CAIXA'],fundo=liso(color,.45),y=2.84+(h-.24-2.84)/2,alt=h-.24-2.84
 // Lambri liso acima da prateleira: painéis com junta, moldura e letreiro.
 for(let i=0;i<9;i++)s.box(g,liso(i%2?0xf5ead2:0xefe0c2,.46),(i-4)*1.2,y,-3.86,1.18,alt,.05)
 s.box(g,fundo,0,2.83,-3.83,10.8,.07,.1);s.box(g,fundo,0,h-.2,-3.83,10.8,.08,.1)
 s.box(g,fundo,0,y,-3.82,3.1,Math.min(.5,alt*.72),.05);printMark(s,g,caixa,0xfffaf0,0,y,-3.79,2.5,Math.min(.3,alt*.45))
 if(name!=='MERCADO')for(const [a,t] of [[-1,e],[1,d]]){ // o mercado já tem lousas penduradas
   const q=group(g,a*3.196,2.62,-.4)
   s.box(q,fundo,0,0,0,1.7,.4,.05);for(const k of [-1,1]){s.bar(q,ferro,[k*.7,.2,0],[k*.7,h-.18-2.62,0],.01);s.box(q,liso(0xfffaf0,.5),0,k*.188,0,1.712,.03,.06)}
   for(const k of [0,pi]){const f=group(q);f.rotation.y=k;printMark(s,f,t,0xfffaf0,0,0,.028,1.4,.21)}
 }
 // Pendentes sobre o balcão.
 for(const x of [-1.25,0,1.25]){s.bar(g,tinta,[x,h-.18,-2.2],[x,2.72,-2.2],.009);s.cyl(g,fundo,x,2.63,-2.2,.17,.17,14,.35);s.cyl(g,brilho(0xffe2a6,1.5),x,2.545,-2.2,.13,.012,14)}
}
export function porDentro(s,g,name,color,h){
 const r=seed(name.length*31+7)
 for(const a of [-1,1])s.box(g,tinta,a*5.36,.07,0,.03,.14,7.8)
 s.box(g,tinta,0,.07,-3.77,10.8,.14,.03)
 // atrás do caixa
 const mercadoria=name==='MERCADO'||name==='BISTRO'?['garrafa_suco','caixa_leite','geleiaAmora','caixa_cereal']:null
 if(mercadoria||name==='FARMACIA'){
   for(const y of [1.42,1.9,2.38]){
     s.box(g,0xa9794c,0,y,-3.62,4.3,.05,.34)
     for(const x of [-2.05,0,2.05])s.box(g,ferro,x,y-.07,-3.66,.04,.12,.26)
     for(let i=0;i<13;i++){
       const x=-1.95+i*.325
       if(mercadoria){const p=group(g,x,y+.025,-3.6);p.rotation.y=(r()-.5)*.3;product(s,p,mercadoria[Math.floor(i/3.3)%4],{scale:1.25})}
       else{const a=.2+r()*.12;s.box(g,creme,x,y+.025+a/2,-3.6,.24,a,.18);s.box(g,CORES[Math.floor(r()*5)],x,y+.025+a*.6,-3.505,.24,a*.28,.012)}
     }
   }
 }else{
   for(const x of [-1.6,-.75])cartaz(s,g,r,x,2.05,-3.76)
   s.box(g,0x7c573a,1.25,2.05,-3.76,1.5,.98,.04);s.box(g,0xc89b62,1.25,2.05,-3.735,1.38,.86,.02) // quadro de avisos
   for(let i=0;i<7;i++)s.box(g,i%3?creme:CORES[i%5],.75+(i%4)*.33,2.27-Math.floor(i/4)*.42,-3.72,.24,.3,.008).rotation.z=(r()-.5)*.16
 }
 sinalizar(s,g,name,color,h)
 relogio(s,g,3.15,2.5,-3.76)
 s.box(g,creme,-3.3,h-1.05,-3.68,1.1,.34,.24);s.box(g,ferro,-3.3,h-1.18,-3.555,.98,.03,.01) // ar-condicionado
 for(const a of [-1,1])for(const z of [-2.7,-1.75]){const q=group(g,a*5.355,1.95,z);q.rotation.y=-a*pi/2;cartaz(s,q,r,0,0,0,.6,.8)}
 // extintor com placa
 const e=group(g,-5.24,0,-3.2);e.rotation.y=pi/2
 s.cyl(e,vermelho,0,.98,0,.085,.44,12);s.orb(e,vermelho,0,1.2,0,.085,.06,.085,1);s.cyl(e,tinta,0,1.27,0,.03,.1,8);s.bar(e,tinta,[.02,1.27,.02],[.13,.98,.06],.014)
 s.box(e,vermelho,0,1.66,-.07,.3,.3,.015);s.box(e,creme,0,1.66,-.06,.1,.18,.01)
 // câmera de segurança
 s.bar(g,creme,[5.2,h-.35,-3.7],[5.02,h-.45,-3.5],.03);s.box(g,creme,4.95,h-.49,-3.4,.13,.12,.28).rotation.y=-.7
 // balcão: impressora, cestinho de balas, caneta e aviso
 s.box(g,tinta,1.55,1.13,-2.3,.24,.18,.26);s.box(g,creme,1.55,1.25,-2.24,.15,.09,.01)
 s.cyl(g,0xb98a4e,-1.45,1.1,-2.18,.15,.13,10,1.15)
 for(let i=0;i<9;i++)s.orb(g,CORES[i%5],-1.45+Math.cos(i*2.4)*.08*(i%3),1.18+(i%2)*.03,-2.18+Math.sin(i*2.4)*.08*(i%3),.032+i*.0006)
 s.box(g,creme,-.2,1.16,-1.93,.3,.22,.02).rotation.x=-.22;s.box(g,color,-.2,1.2,-1.918,.24,.05,.01).rotation.x=-.22
 // lixeira e tapete da porta
 s.cyl(g,ferro,2.45,.27,-2,.17,.54,12,.85);s.cyl(g,tinta,2.45,.55,-2,.18,.04,12)
 s.box(g,0x3b4a44,0,.016,3.35,1.9,.02,.95);for(let i=-4;i<=4;i++)s.box(g,0x55675f,i*.2,.028,3.35,.05,.01,.85)
}
export function porFora(s,g,name,color,h){
 const r=seed(name.length*53+3)
 for(const a of [-1,1]){
   s.box(g,0x8d8a80,a*5.505,.27,0,.05,.53,7.92) // barrado
   condensador(s,g,a*5.5,3.25,-1.9,a*pi/2)
   s.box(g,ferro,a*5.56,1.35,3.5,.12,.5,.36);s.box(g,0xbfe3ee,a*5.625,1.44,3.5,.01,.16,.2) // medidor
   s.bar(g,ferro,[a*5.55,1.6,3.5],[a*5.55,h-.1,3.5],.025)
 }
 for(let i=0;i<3;i++){const q=group(g,-3.9+i*.74,1.62,-4.09);q.rotation.y=pi;cartaz(s,q,r,0,0,0,.6,.82)}
 // capacho e placa de aberto
 s.box(g,0x3b4a44,0,.012,4.78,1.7,.02,.7)
 s.box(g,0x2f7d4f,1.75,1.72,4.13,.52,.24,.02);s.box(g,creme,1.75,1.72,4.142,.38,.06,.01)
}

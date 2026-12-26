import {group,seed,pi} from '../mesh.js'
import {tecelao,tom,tinta,brilho} from './garden.js'
import {printMark} from './signage.js'
// Comércio de perto: canteiro das vitrines, balcão com painéis e posto de combustível.
const verdes=[0x3f8a45,0x5fa03f,0x2c6b46],petalas=[0xf06292,0xf6c52e,0xffffff,0xf2804a]
const aco=tinta(0xc6cdd0,.3,.35),preto=0x23282d,creme=0xf3ead6

// Canteiro cheio, com w metros em x. As plantas nascem em y e sobem uns 55 cm.
export function canteiro(s,g,nome,x,y,z,w,fundo=.8){
 const t=tecelao(s,group(g,x,y,z),nome),r=seed(nome.length*31+Math.round(w*10)),n=Math.round(w/.3)
 t.caixa(0x4a3527,0,-.02,0,w-.12,.06,fundo-.1,.01)
 for(let i=0;i<n;i++){
   const u=-w/2+(i+.5)*w/n,v=(i%2?.14:-.12)*fundo,k=.85+r()*.35,c=verdes[i%3]
   for(let a=0;a<11;a++)t.folha(a%3?c:tom(c,1.25),{x:u,z:v,y:.01+.02*(a%4),giro:a*2.4+r(),l:.26+.12*(a%4)*k,w:.13,sobe:.5+.22*(a%5),cai:.8,n:3})
   for(let q=0;q<3;q++){
     const a=q*2.1+i,R=.06+.1*r(),h=(.32+.16*r())*k,p=[u+Math.sin(a)*R,h,v+Math.cos(a)*R]
     t.talo(0x5e8a3c,[[u,.02,v],[p[0],h*.7,p[2]],p],.007,.005,4)
     t.em(...p,()=>t.flor(petalas[(i+q)%4],{n:7,r:.075,w:.05,abre:.4,miolo:0xe39a2b,m:.02}),.35,a)
   }
 }
 t.fim()
}

// Frente do balcão: rodapé recuado, painéis com moldura e faixa clara. A frente é z=0, olhando para +z.
export function frenteBalcao(s,g,nome,w,h,cor){
 const t=tecelao(s,g,nome),n=Math.round(w/.62),L=(w-.1)/n
 t.caixa(preto,0,.06,.004,w-.04,.12,.012,.002)
 for(let i=0;i<n;i++){
   const x=-w/2+.05+(i+.5)*L
   t.caixa(tom(cor,1.18),x,h*.5+.02,.014,L-.07,h-.34,.03,.01);t.caixa(tom(cor,.78),x,h*.5+.02,.03,L-.2,h-.48,.012,.004)
 }
 t.caixa(creme,0,h-.1,.012,w-.02,.045,.026,.006);t.fim()
}

function bomba(s,g,nome){
 const t=tecelao(s,g,nome),verm=tinta(0xd8362c,.35),azul=tinta(0x1f6fb8,.35)
 t.caixa(0xb9b4a6,0,.07,0,1.25,.14,.86,.03)
 t.caixa(creme,0,.88,0,.92,1.48,.5,.05);t.caixa(azul,0,1.72,0,1,.3,.56,.04);t.caixa(verm,0,1.55,0,.96,.05,.54,.01)
 for(const f of [1,-1])t.em(0,0,0,()=>{
   t.caixa(preto,0,1.27,.252,.62,.36,.02,.01)
   for(const [k,y] of [[0,1.36],[1,1.25],[2,1.16]])t.caixa(brilho(k?0xa9e8a0:0xf7e08a,.8),0,y,.264,.5,k?.06:.085,.004,.001)
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)t.caixa(0xdfe4e6,.13+i*.055,.93-j*.052,.254,.042,.038,.014,.004)
   t.caixa(preto,-.15,.86,.253,.24,.2,.012,.004);t.caixa(0xf6c52e,-.15,.62,.253,.24,.1,.008,.002)
   t.caixa(tom(creme,.86),0,.34,.252,.76,.34,.01,.004);for(let i=0;i<5;i++)t.caixa(0x9aa3a5,0,.24+i*.05,.258,.5,.012,.006,0)
 },0,f>0?0:pi)
 // Bicos nas laterais, com mangueira que desce e volta ao topo.
 for(const a of [-1,1])for(const [z,c] of [[-.13,0x2f9a4c],[.13,0xd8362c]])t.em(a*.47,0,z,()=>{
   t.caixa(preto,a*.03,1.0,0,.07,.34,.15,.015);t.caixa(c,a*.09,1.1,0,.075,.2,.075,.02)
   t.talo(aco,[[a*.09,1.02,0],[a*.1,.93,.01],[a*.075,.84,.03]],.014,.011,7);t.talo(preto,[[a*.12,1.12,0],[a*.155,1.04,0],[a*.12,.96,0]],.01,.01,5)
   t.talo(preto,[[a*.09,1.2,0],[a*.17,1.12,0],[a*.24,.75,0],[a*.22,.38,0],[a*.17,.3,0],[a*.13,.42,0],[a*.1,.9,-.05],[a*.05,1.5,-.05],[a*.02,1.66,-.05]],.017,.017,7)
 })
 for(const a of [-1,1]){t.torno(0xf2b632,[[.05,0],[.05,.62],[.035,.68],[0,.69]],{n:12,x:a*.78,z:.5});for(const y of [.2,.42])t.torno(preto,[[.0512,y],[.052,y+.01],[.052,y+.08],[.0512,y+.09]],{n:12,x:a*.78,z:.5})}
 t.fim()
 for(const [f,y] of [[1,0],[-1,pi]]){const q=group(g,0,0,0);q.rotation.y=y;printMark(s,q,String(1+(nome.length+(f>0?0:1))%6),0xffffff,0,1.72,.292,.2,.2);printMark(s,q,'52,40',0x20301c,0,1.36,.268,.3,.06)}
}

// Posto: cobertura com faixa e luminárias, três ilhas, totem de preços, calibrador e balde.
export function posto(s,g,{ilhas=[-3,0,3]}={}){
 const t=tecelao(s,g,'posto'),verm=tinta(0xd8362c,.4)
 t.caixa(0xe9e6dc,0,3.62,0,8.9,.3,5.9,.05);t.caixa(verm,0,3.78,0,9.1,.5,6.1,.06);for(const z of [-3.06,3.06])t.caixa(creme,0,3.7,z,9.12,.1,.03,.008);for(const x of [-4.56,4.56])t.caixa(creme,x,3.7,0,.03,.1,6.1,.008)
 t.caixa(0xdad5c8,0,4.05,0,8.6,.05,5.6,.02)
 for(const x of ilhas){
   t.caixa(0xcfcabd,x,.05,.4,1.5,.1,3,.04);for(let i=0;i<6;i++)t.caixa(i%2?preto:0xf2b632,x-.625+i*.25,.05,1.905,.24,.09,.012,.002)
   t.torno(0xf4f3ee,[[.3,.1],[.3,.14],[.2,.18],[.2,3.3],[.3,3.45],[.3,3.5]],{n:22,x});t.torno(verm,[[.205,.9],[.21,.92],[.21,1.5],[.205,1.52]],{n:22,x})
   for(const z of [-1.7,1.7]){t.caixa(aco,x,3.46,z,1.1,.05,.42,.015);t.caixa(brilho(0xfff1cf,1.6),x,3.43,z,.98,.015,.32,.003)}
   t.torno(0x3f7fb5,[[.09,0],[.13,.24],[.125,.24],[.09,.02],[0,.02]],{n:16,x:x+.52,y:.1,z:-.6});t.talo(0x9aa3a5,arcoAlca(x+.52,.34,-.6),.006,.006,5)
 }
 // Totem de preços.
 t.caixa(0xb9b4a6,-4.7,.06,-3.9,.9,.12,.5,.02);for(const x of [-5,-4.4])t.torno(aco,[[.05,.1],[.05,3.4]],{n:12,x,z:-3.9});t.caixa(verm,-4.7,3.5,-3.9,1.1,.55,.2,.03);t.caixa(preto,-4.7,2.55,-3.9,1,1.25,.16,.02)
 t.fim()
 for(const [f,ry] of [[1,0],[-1,pi]]){const q=group(g,-4.7,0,-3.9);q.rotation.y=ry;printMark(s,q,'POSTO',creme,0,3.5,.105,.86,.26);for(const [i,p] of ['5,89','4,19','6,05'].entries())printMark(s,q,p,[0xf6c52e,0x7fe08a,0xff8a65][i],0,2.98-i*.42,.085,.72,.3)}
 for(const x of ilhas)bomba(s,group(g,x,.1,1),'bomba'+x)
 printMark(s,g,'COMBUSTÍVEL',creme,0,3.87,3.07,4.2,.24)
}
const arcoAlca=(x,y,z)=>Array.from({length:7},(_,i)=>[x+Math.cos(i*pi/6)*.125,y+Math.sin(i*pi/6)*.12,z])

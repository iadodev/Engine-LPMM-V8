import {Box3,Vector3} from 'three'
import {group,seed,pi} from '../mesh.js'
import {roadY,lotY} from './roads.js'
// Miudezas da cidade: remendo, trinca, bueiro, boca de lobo, seta, meio-fio, lixeira, hidrante, banco e floreira.
// Tudo é estático e entra nos lotes da cidade, então quase não cria chamada de desenho nova.
const escuro=0x2b3038,fenda=0x343a44,ferro=0x565d64,tinta=0xe8e5d5
const plano=(a,b)=>Math.abs(roadY(a)-roadY(b))<1e-6

function bueiro(s,g,x,y,z){
 s.cyl(g,escuro,x,y+.008,z,.41,.016,18)
 s.cyl(g,ferro,x,y+.014,z,.35,.018,18)
 for(let i=-2;i<=2;i++)s.box(g,escuro,x+i*.12,y+.025,z,.035,.006,.52-Math.abs(i)*.1)
}
function remendo(s,g,r,x,y,z){
 const w=.9+r()*1.3,d=.6+r()*.7,q=group(g,x,y,z)
 q.rotation.y=(r()-.5)*.16
 s.box(q,escuro,0,.003,0,w+.09,.006,d+.09)
 s.box(q,[0x393f49,0x4b525e,0x3f4550][Math.floor(r()*3)],0,.007,0,w,.008,d)
}
function trinca(s,g,r,x,y,z){
 let a=r()*2*pi
 for(let i=0;i<7;i++){
   a+=(r()-.5)*1.3
   const l=.22+r()*.3,q=group(g,x+Math.cos(a)*l/2,y+.0065,z-Math.sin(a)*l/2)
   q.rotation.y=a
   s.box(q,fenda,0,0,0,l+.012,.005,.01+r()*.012)
   x+=Math.cos(a)*l;z-=Math.sin(a)*l
 }
}
function bocaDeLobo(s,g,x,y,z,giro){
 const q=group(g,x,y,z);q.rotation.y=giro
 s.box(q,escuro,0,.006,0,.9,.012,.2)
 for(let i=-4;i<=4;i++)s.box(q,ferro,i*.1,.014,0,.035,.014,.2)
}
function seta(s,g,x,y,z,giro){
 const q=group(g,x,y,z);q.rotation.y=giro
 s.box(q,tinta,-.35,.012,0,1.2,.018,.13)
 s.surface(q,'seta',tinta,[.25,.021,.3,.95,.021,0,.25,.021,-.3])
}
const MOVEIS={
 lixeira(s,g,r){
   const c=[0x2f7d4f,0x2f6fa3,0xc4532d][Math.floor(r()*3)]
   s.cyl(g,ferro,0,.03,0,.17,.06,12);s.cyl(g,c,0,.42,0,.21,.72,12,.82);s.cyl(g,ferro,0,.8,0,.225,.06,12);s.box(g,escuro,0,.66,.2,.2,.08,.05)
 },
 hidrante(s,g){
   const c=0xc8322b
   s.cyl(g,ferro,0,.03,0,.17,.06,12);s.cyl(g,c,0,.32,0,.11,.54,12);s.orb(g,c,0,.6,0,.125,.1,.125,1);s.cyl(g,0xe6b53a,0,.71,0,.035,.06,6)
   s.bar(g,c,[-.2,.42,0],[.2,.42,0],.055,10);s.bar(g,c,[0,.42,0],[0,.42,.19],.07,10)
 },
 banco(s,g){
   for(const x of [-.55,.55]){s.box(g,ferro,x,.2,0,.07,.4,.34);s.box(g,ferro,x,.6,-.17,.06,.44,.05)}
   for(const z of [-.12,0,.12])s.box(g,0x9a6237,0,.42,z,1.4,.045,.1)
   for(const y of [.6,.74])s.box(g,0x9a6237,0,y,-.14,1.4,.1,.04)
 },
 floreira(s,g,r){
   s.box(g,0xa39a8b,0,.19,0,.9,.38,.36);s.box(g,0x5a3c28,0,.385,0,.8,.02,.28)
   for(let i=0;i<6;i++){const x=-.33+i*.13;s.orb(g,i%2?0x4c8a45:0x3a7440,x,.48+r()*.05,(r()-.5)*.1,.12,.13,.13);s.orb(g,[0xf4ac46,0xe4657c,0xfff1cc][i%3],x,.6+r()*.05,(r()-.5)*.16,.035)}
 },
 parquimetro(s,g){
   s.cyl(g,ferro,0,.5,0,.03,1,8);s.rounded(g,0x3b5870,0,1.1,0,.2,.28,.14,.04);s.box(g,0xbfe3ee,0,1.15,.073,.13,.09,.01);s.box(g,0xe6b53a,0,1.03,.073,.09,.03,.01)
 }
}
// palco: pontos [x,y,z] do que o vídeo pôs na rua. Miudeza a menos de 90 cm deles sai; o resto da rua não muda.
export function rua(s,g,{seed:n=158,palco=[]}={}){
 const r=seed(n+77),q=group(g)
 q.name='Miudezas da rua'
 // Pistas: x corre nas avenidas, z nas transversais. Nada de bueiro ou remendo em rampa.
 for(let j=-2;j<=3;j++){
   const eixo=j*16-8
   for(let k=-3;k<=2;k++)for(const [transversal,centro] of [[false,k*16],[true,k*16]]){
     if(transversal&&(eixo<-43||eixo>41||k<-2))continue
     const nivel=(u)=>roadY(transversal?eixo:u),pose=(u,v)=>transversal?[eixo+v,nivel(u),u]:[u,nivel(u),eixo+v]
     const livre=(u,m)=>Math.abs(u-centro)<=4.6&&(transversal||u>-42&&u<40&&plano(u-m,u+m))
     const poe=(fn,m,v,ponta)=>{const u=centro+(ponta?ponta*(1.3+r()*2.4):(r()-.5)*7.4);if(livre(u,m))fn(s,group(q),...(fn===bueiro?[]:[r]),...pose(u,v??(u>centro?-1:1)*(1.05+r()*.25)))} // sem v: a mão que não tem seta naquele trecho
     poe(bueiro,.5);for(const ponta of [-1,1])poe(remendo,1.2,undefined,ponta) // um em cada ponta: dois sobrepostos piscariam
     poe(trinca,1.6,(r()-.5)*2.6);poe(trinca,1.6,(r()-.5)*2.6)
     for(const lado of [-1,1])if(livre(centro+lado*4.2,.5)){const [x,y,z]=pose(centro+lado*4.2,lado*2.5);bocaDeLobo(s,q,x,y,z,transversal?pi/2:0)}
     // Mão de direção igual à do tráfego: +x anda em z+1.224.
     if(!transversal)for(const mao of [-1,1])if(livre(centro+mao*2.6,1))seta(s,q,centro+mao*2.6,nivel(centro+mao*2.6),eixo+mao*1.224,mao>0?0:pi)
   }
 }
 // Calçadas: meio-fio claro em volta do lote e móveis na beirada, fora das faixas (|x| > 3.9) e do passo dos pedestres.
 const nomes=Object.keys(MOVEIS)
 for(let x=-32;x<=32;x+=16)for(let z=-32;z<=32;z+=16){
   if(z===-32&&x<=0)continue
   const y=lotY(x,z)-.012,portao=x<0&&z===0
   for(const lado of [-1,1]){
     if(!portao){s.box(q,0xd9d4c6,x,y+.004,z+lado*5.28,10.7,.016,.15);s.box(q,0xd9d4c6,x+lado*5.28,y+.004,z,.15,.016,10.4)} // a mansão tem beiral próprio
     // rampa da garagem, posto, estacionamento e o lado em que os pedestres de life.js passam rente ao meio-fio
     if(portao||z===32&&(x===-32||x===16)||lado<0&&z===16)continue
     for(const dx of [-3.1,-1.5,1.5,3.1]){
       const nome=nomes[Math.floor(r()*nomes.length)]
       if(r()<.45||nome==='banco'&&Math.abs(dx)<2)continue
       const m=group(q,x+dx,y,z+lado*5.02);m.rotation.y=lado>0?0:pi
       m.name='rua/'+nome;MOVEIS[nome](s,m,r)
     }
   }
   for(let i=0;i<16;i++){ // folhas secas junto do meio-fio
     const f=group(q,x+(r()-.5)*9.6,y+.006,z+(r()<.5?-1:1)*(4.7+r()*.4));f.rotation.y=r()*6
     if(!portao)s.box(f,[0xb5763a,0x8a9a45,0xd0a34a][i%3],0,(i%6)*.003,0,.1,.006,.055)
   }
 }
 if(!palco.length)return
 g.updateWorldMatrix(true,true)
 const caixa=new Box3(),ponto=new Vector3()
 for(const o of [...q.children])if(o.children.length){
   caixa.setFromObject(o)
   if(palco.some(([x,,z])=>caixa.distanceToPoint(ponto.set(x,caixa.min.y,z))<.9))q.remove(o)
 }
}

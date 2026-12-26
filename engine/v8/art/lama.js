import {pi} from '../mesh.js'
import {tom,tinta,brilho,compor} from './garden.js'
import {sn,cs,lim,suave,sorteio,madeira} from './cenario.js'
import {aco} from './objects.js'
// Lamaçal que afunda: a malha é cortada nas faixas por onde a máquina passa, e cada trecho troca de liso para marcado na hora certa.
// Medidas em metros e tempos em segundos da cena. O chão firme fica em y=0; a lama, a ALTO metros dele.
export const ALTO=.16
const barro=[0x6b4a32,0x60422c,0x755238,0x573b27].map(c=>tinta(c,.46)),fundo=[0x46301f,0x3d2a1c,0x4e3624].map(c=>tinta(c,.32)),seco=[0x7d5a3b,0x876242,0x74523a],poca=[tinta(0x6f97a5,.05,.1)],brilhoAgua=[tinta(0xb7d6dd,.08)],mato=[0x6ea650,0x5c8f45,0x7ab258]
const DESENHOS={esteira:.21,pneu:.13}
const cortes=(a,b,passo,extras)=>{const q=[...extras.filter(v=>v>a+.02&&v<b-.02),a,b].sort((x,y)=>x-y),r=[];for(let i=0;i<q.length-1;i++){if(q[i+1]-q[i]<1e-6)continue;const n=Math.max(1,Math.round((q[i+1]-q[i])/passo));for(let k=0;k<n;k++)r.push(q[i]+(q[i+1]-q[i])*k/n)}return [...r,b]}
/* marcas: [{x:[faixas], larg, z0, z1, de, ate, tipo:'esteira'|'pneu', fundura}] · pegadas: [{x,z,t,r,giro}] · atolos: [{x,z,r,de,ate}]
   respingos: [{x,z,t,n,forca,para:[dx,dz]}] · apoios: [{x,z,w,l,cor,de}] mostra a área que encosta no chão. */
export function lamacal(s,g,{tamanho=[6,9],marcas=[],pegadas=[],atolos=[],respingos=[],apoios=[],pocas=5}={}){
 const [W,L]=tamanho
 if(!(W>1&&L>1))throw Error('Tamanho do lamaçal em metros, maior que 1')
 for(const m of marcas)if(!DESENHOS[m.tipo??'esteira']||!(m.ate>m.de)||m.z0===m.z1||!m.x?.length)throw Error('Marca na lama: tipo esteira ou pneu, x em lista, ate maior que de e z0 diferente de z1')
 const mexe=[],mostra=(m,t0,t1=1/0)=>mexe.push([m.g,(o,t)=>{o.visible=t>=t0&&t<t1}])
 compor(s,g,'lamacal',m=>{
   const {t}=m,TRECHO=.63,faixas=marcas.flatMap(k=>{const {tipo='esteira',larg=tipo==='esteira'?.8:.24,fundura=.09}=k,a=Math.min(k.z0,k.z1),b=Math.max(k.z0,k.z1),n=Math.max(1,Math.round((b-a)/TRECHO))
     const trechos=Array.from({length:n},(_,i)=>{const z=a+(i+.5)*(b-a)/n,quando=k.de+(k.ate-k.de)*(z-k.z0)/(k.z1-k.z0),lisa=m.parte(0,0,0),marcada=m.parte(0,0,0);mostra(lisa,-1/0,quando);mostra(marcada,quando);return {a:a+i*(b-a)/n,b:a+(i+1)*(b-a)/n,lisa:lisa.t,marcada:marcada.t}})
     return k.x.map(x=>({x0:x-larg/2,x1:x+larg/2,a,b,tipo,fundura,trechos}))})
   const xs=cortes(-W/2,W/2,.34,faixas.flatMap(f=>[f.x0,f.x1])),zs=cortes(-L/2,L/2,.34,faixas.flatMap(f=>[f.a,f.b,...f.trechos.map(q=>q.b)]))
   // Altura: sobe da borda irregular até o meio, com ondas curtas. A borda morre abaixo do chão.
   const beira=(x,z)=>{const u=Math.atan2(z,x);return (1-Math.pow((2*x/W)**4+(2*z/L)**4,.25))*Math.min(W,L)/2-.09*(2+sn(u*5)+sn(u*8+1))},alt=(x,z)=>{const d=beira(x,z);return -.05+(ALTO+.05)*suave((d+.05)/.55)+(d>.4?.016*(sn(x*5.1+z*2.3)+sn(z*4.7-x*3.1)):0)}
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
     const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1],x=(x0+x1)/2,z=(z0+z1)/2,f=faixas.find(q=>x>q.x0&&x<q.x1&&z>q.a&&z<q.b),q=f?.trechos.find(k=>z>k.a&&z<k.b)
     const malha=(alvo,cores,h)=>{const A=[x0,h(x0,z0),z0],B=[x0,h(x0,z1),z1],C=[x1,h(x1,z1),z1],D=[x1,h(x1,z0),z0],c=k=>cores[Math.floor(sorteio(i*7+k,j*3+1)*cores.length)];if((i+j)%2)alvo.tri(c(0),A,B,C).tri(c(1),A,C,D);else alvo.tri(c(0),A,B,D).tri(c(1),B,C,D)}
     const borda=beira(x,z)<.2;if([x0,x1].every(a=>[z0,z1].every(b=>alt(a,b)<-.02)))continue
     malha(q?.lisa??t,borda?seco:barro,alt)
     if(!q)continue
     const baixo=(a,b)=>alt(a,b)-f.fundura,k=q.marcada;malha(k,fundo,baixo)
     // Paredes do sulco e barro empurrado para os lados.
     for(const [lado,e] of [[f.x0,1],[f.x1,-1]])if(Math.abs((e>0?x0:x1)-lado)<1e-6){const a=[lado,alt(lado,z0),z0],b=[lado,alt(lado,z1),z1],c=[lado,baixo(lado,z1),z1],d=[lado,baixo(lado,z0),z0];k.tri(fundo[0],a,b,c,1).tri(fundo[1],a,c,d,1);const n=alt(lado,z)<.06?0:Math.max(1,Math.round((z1-z0)/.2));for(let r=0;r<n;r++)k.bola(barro[(r+j)%4],lado-e*.05,alt(lado,z)+.012,z0+(r+.5)*(z1-z0)/n,.075,.035+.02*sorteio(r+j,i),.12,{q:1,rugas:.25,semente:r+j*5+i})}
   }
   // Desenho da sola: ripas da esteira ou garras em V do pneu, no fundo do sulco.
   for(const f of faixas)for(const q of f.trechos){const p=DESENHOS[f.tipo],w=f.x1-f.x0,x=(f.x0+f.x1)/2;for(let z=Math.ceil(q.a/p)*p;z<q.b;z+=p){const y=alt(x,z)-f.fundura+.016;if(y<.03)continue;if(f.tipo==='esteira')q.marcada.caixa(barro[0],x,y,z,w*.94,.05,.05,.01);else for(const e of [-1,1])q.marcada.caixa(barro[2],x+e*w*.23,y,z,w*.44,.04,.04,.008,0,e*.5)}}
   // Poças longe das faixas, pedras e tufos na borda.
   for(let i=0,n=0;i<90&&n<pocas;i++){const x=(sorteio(i,3)-.5)*(W-1.7),z=(sorteio(i,8)-.5)*(L-1.7),r=.15+.16*sorteio(i,5);if(beira(x,z)<r*1.6+.2||[...pegadas,...atolos,...apoios].some(k=>Math.hypot(k.x-x,k.z-z)<r*1.5+(k.r??Math.max(k.w??0,(k.l??0)/2))+.1)||faixas.some(f=>x+r>f.x0-.1&&x-r<f.x1+.1&&z+r>f.a&&z-r<f.b))continue;n++;const P=k=>Array.from({length:13},(_,a)=>{const u=a*2*pi/13,q=r*k*(1+.2*sn(u*2+i)+.1*sn(u*3));return [x+cs(u)*q*1.35-(k<.5?r*.35:0),z+sn(u)*q*(k<.5?.45:1)-(k<.5?r*.3:0)]});for(const [k,y,c] of [[1.22,ALTO+.036,[fundo[1]]],[1,ALTO+.042,poca],[.42,ALTO+.047,brilhoAgua]]){const q=P(k);q.forEach(([a,b],e)=>{const [c1,d]=q[(e+1)%13];t.tri(c[e%c.length],[x,y,z],[c1,y,d],[a,y,b],1)})}}
   for(let i=0;i<46;i++){const u=i*2.39996,fora=.02+.3*sorteio(i,2);let k=1.2;while(k>.3&&beira(cs(u)*W/2*k,sn(u)*L/2*k)<-fora)k-=.02;const x=cs(u)*W/2*k,z=sn(u)*L/2*k;if(faixas.some(f=>x>f.x0-.2&&x<f.x1+.2))continue;if(i%3)for(let b=0;b<6;b++)t.folha(mato[(i+b)%3],{l:.2+.12*sorteio(i,b),w:.03,sobe:1.35,cai:.7,n:2,forma:'lamina',giro:b*1.1+i,x,z});else t.bola([0x9c9a92,0x88867e][i%2],x,.03,z,.07+.05*sorteio(i,4),.05,.07,{q:1,rugas:.2,semente:i})}
   for(const [i,{x,z,t:quando=0,r=.13,giro=0}] of pegadas.entries()){const q=m.parte(x,ALTO,z,undefined,giro*pi/180);q.t.torno(fundo[1],[[0,.022],[r*.8,.024],[r*.95,.03]],{n:12});for(let k=0;k<9;k++){const a=k*2*pi/9;q.t.bola(barro[(k+i)%4],cs(a)*r,.03,sn(a)*r*1.35,r*.36,.05,r*.42,{q:1,rugas:.25,semente:k+i*9})}mostra(q,quando)}
   for(const [i,{x,z,r=.4,de=0,ate=de+.4}] of atolos.entries()){const q=m.parte(x,ALTO*.4,z);for(let k=0;k<15;k++){const a=k*2*pi/15+i,w=1+.22*sorteio(k,i);q.t.bola(barro[(k+i)%4],cs(a)*r*w,.07,sn(a)*r*w,r*.3,.13+.09*sorteio(i,k),r*.33,{q:1,rugas:.25,semente:k+i*15})}mexe.push([q.g,(o,h)=>{const u=suave((h-de)/(ate-de));o.visible=u>0;o.scale.set(.75+.25*u,Math.max(.01,u),.75+.25*u)}])}
   for(const [i,{x,z,t:quando=0,n=14,forca=1,para=[0,0]}] of respingos.entries())for(let k=0;k<n;k++){const a=k*2.39996+i,q=m.parte(x,0,z),v=[(cs(a)*(.5+.7*sorteio(k,i))+para[0])*forca,(2.1+1.7*sorteio(i,k))*Math.sqrt(forca),(sn(a)*(.5+.7*sorteio(k,i+5))+para[1])*forca],t0=quando+.12*sorteio(k,9);q.t.bola(barro[k%4],0,0,0,.035+.045*sorteio(k,7),.04+.03*sorteio(k,6),.04,{q:1,rugas:.2,semente:k})
     mexe.push([q.g,(o,h)=>{const u=h-t0,y=ALTO+v[1]*u-4.9*u*u;o.visible=u>0&&y>ALTO*.6;o.position.set(x+v[0]*u,y,z+v[2]*u)}])}
   for(const {x,z,w,l,cor=0xe5392f,de=0} of apoios){const q=m.parte(x,ALTO+.06,z),c=brilho(cor,.75),v=Math.min(.035,Math.min(w,l)*.16),f=v*.57;q.t.caixa(c,0,0,0,w,.02,l,.004);for(const e of [-1,1]){q.t.caixa(0xffffff,e*(w/2+f),.004,0,v,.03,l+2*(v+f)-v,.004);q.t.caixa(0xffffff,0,.004,e*(l/2+f),w+2*(v+f)-v,.03,v,.004)}mexe.push([q.g,(o,h)=>{const u=lim((h-de)/.35);o.visible=u>0;o.scale.setScalar(Math.max(.01,u*(1+.05*sn((h-de)*6))))}])}
 },{})
 for(const [o,fn] of mexe)s.move(o,fn)
 return {alto:ALTO}
}
// Passarela de tábuas com travessas e pregos. passos: [{t,p:[x,y,z],giro,tomba}], em segundos da cena.
export function pranchao(s,g,{comp=3.6,larg=.62,passos=[{t:0}]}={}){
 if(!passos.length||passos.some((k,i)=>i&&!(k.t>passos[i-1].t)))throw Error('Passos do pranchão com tempo crescente')
 const base=s.group(g);base.rotation.order='YXZ'
 compor(s,base,'pranchao',({t})=>{const n=3,w=larg/n;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w,c=tom(madeira,1+.13*(i%2)+.05*i);t.caixa(c,x,.04,.03*(i%2?1:-1),w-.014,.045,comp,.008);for(let k=0;k<5;k++)t.caixa(tom(madeira,.8),x+(sorteio(i,k)-.5)*w*.6,.0632,(sorteio(k,i+2)-.5)*comp*.8,.006,.0015,comp*.12,0)}
   for(const e of [-1,0,1]){t.caixa(tom(madeira,.74),0,.004,e*comp*.4,larg*.98,.03,.1,.006);for(let i=0;i<n;i++)t.disco(aco,(i-1)*w,.0628,e*comp*.4,.012,.004,8)}},{})
 const c=passos.map(({t,p=[0,0,0],giro=0,tomba=0})=>({t,v:[...p,giro*pi/180,tomba*pi/180]}))
 s.move(base,(o,h)=>{let i=c.findIndex(k=>k.t>h);if(i<0)i=c.length;const a=c[Math.max(0,i-1)],b=c[Math.min(i,c.length-1)],u=b.t>a.t?suave((h-a.t)/(b.t-a.t)):0,q=a.v.map((v,k)=>v+(b.v[k]-v)*u);o.position.set(q[0],q[1],q[2]);o.rotation.set(q[4],q[3],0)})
}

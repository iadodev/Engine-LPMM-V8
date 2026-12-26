import {group,seed,pi} from '../mesh.js'
import {roadY,lotY} from './roads.js'
import {tinta} from './garden.js'
// Muro de arrimo dos lotes na ladeira: pedra assentada em fiadas, dreno, hera que desce do topo e capim no pé.
// Cada face vira poucas malhas; só existe onde a rua fica mais baixa que o lote.
const pedras=[0xa89b86,0x968a77,0xb7ab95],folhas=[0x4f8a3f,0x6aa84c]
const quad=(l,a,b,c,d)=>l.push(...a,...b,...c,...a,...c,...d)

// Um cacho de hera que desce de topo. verde guarda os triângulos dos dois tons.
function cacho(verde,r,u,topo,desce){
 for(let i=0,n=Math.round(46*desce);i<n;i++){
   const v=r()*r(),x=u+(.62-.42*v)*(r()*2-1),y=topo+.03-v*desce,z=.08+r()*.07,k=.1+r()*.07,cai=.03+r()*.05
   const l=verde[Math.floor(r()*2)],g=(r()-.5)*1.6,a=k*Math.cos(g),b=k*Math.sin(g)
   quad(l,[x,y,z],[x-a*.6-b*.5,y+b*.6-a*.5,z+cai],[x-b,y-a,z+cai*.6],[x+a*.6-b*.5,y-b*.6-a*.5,z+cai])
 }
}
const poeHera=(s,g,nome,verde)=>{for(const [i,l] of verde.entries())if(l.length)s.surface(g,nome+'/hera'+i,folhas[i],l)}
// pontos: [u,topo,quanto desce], na face que olha para +z.
export function trepadeira(s,g,nome,r,pontos){
 const verde=folhas.map(()=>[])
 for(const p of pontos)cacho(verde,r,...p)
 poeHera(s,g,nome,verde)
}

// Local: a face olha para +z, y é a altura do mundo e u corre em +x. chao(u) diz onde a rua encosta.
function face(s,g,r,nome,{w,topo,chao,pula}){
 const altura=u=>topo-chao(u),alto=Math.max(altura(-w/2),altura(0),altura(w/2))
 if(alto<.5)return
 const malhas=pedras.map(()=>[]),verde=folhas.map(()=>[])
 const fora=(u,m=0)=>pula&&u>pula[0]-m&&u<pula[1]+m
 for(let y=topo-.1,k=0;topo-y<alto;k++){
   const h=.3+r()*.13
   for(let u=-w/2-(k%2)*.3;u<w/2;){
     const largo=.5+r()*.62,a=Math.max(u,-w/2)+.018,b=Math.min(u+largo,w/2)-.018,c=(a+b)/2
     u+=largo
     if(b-a<.12||y<chao(c)-.02||fora(c,.3))continue
     const p=.03+r()*.045,q=.03,t=y-.018,e=y-h+.018,L=malhas[Math.floor(r()*pedras.length)]
     const f=[[a+q,e+q,p],[b-q,e+q,p],[b-q,t-q,p],[a+q,t-q,p]],o=[[a,e,0],[b,e,0],[b,t,0],[a,t,0]]
     quad(L,...f);for(let i=0;i<4;i++){const j=(i+1)%4;quad(L,o[i],o[j],f[j],f[i])}
   }
   y-=h
 }
 for(const [i,l] of malhas.entries())if(l.length)s.surface(g,nome+'/pedra'+i,pedras[i],l)
 for(let u=-w/2+1.3;u<w/2;u+=2.6)if(altura(u)>1.15&&!fora(u,.2)){
   const y=chao(u)+.55;s.cyl(g,0x5f6468,u,y,.09,.055,.16,10).rotation.x=pi/2;s.cyl(g,0x24292d,u,y,.172,.038,.01,10).rotation.x=pi/2
   s.orb(g,0x55703f,u,y-.13,.055,.09,.15,.035,1)
 }
 for(let u=-w/2+.7+r();u<w/2-.5;u+=1.5+r()*2.4){
   const desce=Math.min(altura(u)*.75,.5+r()*1.7);if(desce<.4||fora(u,.7))continue
   cacho(verde,r,u,topo,desce)
 }
 for(let u=-w/2+.2;u<w/2;u+=.22+r()*.5)if(altura(u)>.5&&!fora(u,.2))for(let i=0;i<5;i++){
   const x=u+(r()-.5)*.16,y=chao(x),h=.12+r()*.2,m=(r()-.5)*.14,z=.05+r()*.05,l=verde[i%2]
   l.push(x-.014,y,z,x+.014,y,z,x+m,y+h,z+.03,x+.014,y,z,x-.014,y,z,x+m,y+h,z+.03)
 }
 poeHera(s,g,nome,verde)
}

export function arrimos(s,g,{seed:n=158}={}){
 const r=seed(n+311)
 for(let x=-32;x<0;x+=16)for(let z=-32;z<=32;z+=16){
   if(z===-32)continue
   const topo=lotY(x,z)-.012,portao=z===0,dx=portao?5.477:5.358,dz=portao?5.389:5.358
   for(const lado of [-1,1]){
     const nome=['arrimo',n,x,z,lado].join('/')
     const f=group(g,x,0,z+lado*dz);f.rotation.y=lado>0?0:pi
     face(s,f,r,nome+'/z',{w:10.7,topo,chao:u=>roadY(x+lado*u),pula:portao&&lado>0?[-5.1,-1.8]:null})
     const l=group(g,x+lado*dx,0,z);l.rotation.y=lado*pi/2
     face(s,l,r,nome+'/x',{w:10.7,topo,chao:()=>roadY(x+lado*8)})
   }
 }
}

// Guarda-corpo do viaduto: pilaretes, tubo de aço, junta de dilatação e olho de gato.
export function guardaCorpo(s,g,x,len){
 s.cyl(g,0x8e979c,x,.86,0,.04,len,8).rotation.x=pi/2
 s.box(g,0xc9bfa9,x,.495,0,.25,.05,len)
 for(let j=1;j<len-.4;j+=2){
   const z=j-len/2
   s.cyl(g,0x8e979c,x,.68,z,.03,.34,8);s.box(g,0x6b7378,x,.527,z,.13,.016,.13)
   s.box(g,0xbdb4a0,x,.2,z+1,.222,.5,.05);s.box(g,0xe6b53a,x-Math.sign(x)*.1,.34,z,.02,.06,.1)
 }
}
// Lance da escadaria do morro: espelho de azulejo, faixa pintada na quina e mureta que acompanha os degraus.
// y e z são os do primeiro degrau (topo e centro); n degraus descem para +z.
const azulejos=[[0x2c6ca6,0xf4f0e2,0xe3a42b],[0xc8452f,0xf4f0e2,0x2f8f7a],[0xe3a42b,0x2c6ca6,0xf4f0e2]]
export function lance(s,g,y,z,j,{n=9,altura=.161,passo=.445,largura=2.14}={}){
 const cor=azulejos[j%3].map(c=>tinta(c,.4)),face=cor.map(()=>[]),faixa=[],lados=[],m=12,L=largura/m,x0=-largura/2
 const plano=(l,a,b,c,d)=>l.push(...a,...b,...c,...a,...c,...d)
 for(let k=0;k<n;k++){
   const t=y-k*altura,f=z+k*passo+.2325
   for(let i=0;i<m;i++){
     const a=x0+i*L+.004,b=x0+(i+1)*L-.004,q=(k%2?i+k:Math.abs(i-(m-1)/2)+.5|0)%3
     plano(face[q],[a,t-altura+.006,f],[b,t-altura+.006,f],[b,t-.012,f],[a,t-.012,f])
   }
   plano(faixa,[x0,t+.003,f],[-x0,t+.003,f],[-x0,t+.003,f-.055],[x0,t+.003,f-.055])
   for(const e of [-1,1])lados.push([e*(largura/2+.07),t+.03,z+k*passo+.01])
 }
 cor.forEach((c,i)=>s.surface(g,'azulejo/'+[j,n,i],c,face[i]))
 s.surface(g,'quina/'+[j,n],tinta(0xf1c232,.5),faixa)
 for(const [x,h,w] of lados){s.box(g,0xd9cdb4,x,h-.12,w,.14,.42,passo+.02);s.box(g,0xf3ecdb,x,h+.105,w,.18,.03,passo+.02)}
}
// Mirante no fim da escadaria: calçadão em ondas, mureta, guarda-corpo, banco, vasos e poste. y é o piso; z0 é a borda junto ao último degrau.
export function mirante(s,g,y,z0,{w=9,d=6.4,base=-4.1}={}){
 const z=z0-d/2,claro=tinta(0xeee6d3,.5),escuro=tinta(0x3f4650,.5),ferro=tinta(0x2b3a42,.45,.3),faixas=[[],[]]
 s.box(g,pedras[1],0,(y-.05+base)/2,z,w,y-.05-base,d)
 for(let k=0;k<9;k++)s.box(g,pedras[k%3],0,y-.75-k*1.55,z,w+.1,.09,d+.1)
 s.box(g,0xd9cdb4,0,y-.12,z,w+.24,.18,d+.24)
 const n=36,m=14,p=d/m,borda=(k,u)=>k===0?z0:k===m?z0-d:z0-k*p-.13*Math.sin(u*2.4+(k%2?0:.5))
 for(let k=0;k<m;k++)for(let i=0;i<n;i++){
   const a=-w/2+i*w/n,b=a+w/n
   quad(faixas[k%2],[a,y,borda(k,a)],[b,y,borda(k,b)],[b,y,borda(k+1,b)],[a,y,borda(k+1,a)])
 }
 s.surface(g,'mirante/claro',claro,faixas[0]);s.surface(g,'mirante/escuro',escuro,faixas[1])
 // Mureta e grade em três lados; a frente abre só na largura da escada.
 const grade=(x,zz,c,giro)=>{
   const q=group(g,x,y,zz);q.rotation.y=giro
   s.box(q,0xd9cdb4,0,.19,0,c,.38,.2);s.box(q,0xf3ecdb,0,.4,0,c+.04,.05,.26)
   for(const h of [.72,1.04])s.bar(q,ferro,[-c/2,h,0],[c/2,h,0],.022)
   for(let i=0,k=Math.round(c/.2);i<=k;i++)s.bar(q,ferro,[-c/2+i*c/k,.42,0],[-c/2+i*c/k,1.04,0],i%5?.009:.022)
 }
 grade(0,z0-d+.06,w,0)
 for(const a of [-1,1]){grade(a*(w/2-.06),z,d-.1,pi/2);grade(a*(w/4+.62),z0-.06,w/2-1.3,0)}
 // Banco de ripas voltado para a cidade.
 for(const a of [-1,1]){
   const q=group(g,a*2.9,y,z0-d+1.15)
   for(const x of [-.62,.62]){s.box(q,ferro,x,.21,0,.06,.42,.4);s.box(q,ferro,x,.62,-.2,.05,.5,.05)}
   for(let i=0;i<4;i++)s.box(q,tinta(0xb3733d,.5),0,.44,-.15+i*.105,1.5,.035,.09)
   for(let i=0;i<3;i++)s.box(q,tinta(0xb3733d,.5),0,.58+i*.13,-.235,1.5,.1,.03)
   // Vaso de barro com folhagem e flor.
   const v=group(g,a*(w/2-.62),y,z0-.85),r=seed(31+a)
   s.cyl(v,tinta(0xb7633d,.6),0,.24,0,.27,.48,14,.72);s.cyl(v,tinta(0xc97449,.6),0,.49,0,.3,.07,14)
   for(let i=0;i<13;i++){const t=i*2.4,k=.08+.2*r();s.orb(v,folhas[i%2],Math.cos(t)*k,.62+.3*r(),Math.sin(t)*k,.13,.15,.13,1)}
   for(let i=0;i<7;i++){const t=i*.9;s.orb(v,[0xe5483b,0xf3bf35,0xf0efe6][i%3],Math.cos(t)*.24,.82+.12*r(),Math.sin(t)*.24,.045,.04,.045,0)}
 }
 const l=group(g,-w/2+.42,y,z0-d+.45)
 s.cyl(l,ferro,0,.12,0,.12,.24,12);s.cyl(l,ferro,0,1.5,0,.04,2.7,10,.75);s.bar(l,ferro,[0,2.8,0],[.42,2.95,.2],.025)
 s.cyl(l,ferro,.42,2.93,.2,.13,.07,12,.5);s.orb(l,s.night?{finish8:true,color:0xffcf8a,glow:2.6}:0xfff3d2,.42,2.84,.2,.09)
}

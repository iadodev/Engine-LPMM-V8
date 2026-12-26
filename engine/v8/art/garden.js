import {Color,Matrix4,Vector3,Vector2,Euler,Quaternion,IcosahedronGeometry,ShapeUtils} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {fundirEstatico} from '../../lotes.js'
import {pi,seed} from '../mesh.js'

export const tom=(c,k)=>new Color(c).multiplyScalar(k).getHex()
// Tinta com brilho, metal ou vidro. O alfa separa a superfície transparente das opacas.
export const tinta=(color,roughness=.4,metalness=0,alpha=1)=>({finish8:true,color,roughness,metalness,alpha})
export const brilho=(color,glow=1,alpha=1)=>({finish8:true,color,roughness:.6,metalness:0,glow,alpha})
const cantos=new Map()
const ico=new Map(),bolha=q=>{if(!ico.has(q))ico.set(q,Array.from(new IcosahedronGeometry(1,q).attributes.position.array));return ico.get(q)}
// Tecelão: junta folhas, pétalas, caules e frutos em uma superfície por cor. Folhas têm duas faces e nervura dobrada.
export function tecelao(s,g,nome){
 const cores=new Map(),pilha=[new Matrix4()],v=new Vector3()
 const cor=c=>{const k=c?.finish8?JSON.stringify(c):c;if(!cores.has(k))cores.set(k,Object.assign([],{tinta:c}));return cores.get(k)}
 const topo=()=>pilha.at(-1)
 const tri=(c,a,b,d,dupla)=>{
   const p=[a,b,d].map(q=>v.set(...q).applyMatrix4(topo()).toArray()),l=cor(c)
   l.push(...p[0],...p[1],...p[2]);if(dupla)l.push(...p[0],...p[2],...p[1])
 }
 const t={
   em(x,y,z,fn,rx=0,ry=0,rz=0,k=1){
     pilha.push(topo().clone().multiply(new Matrix4().compose(new Vector3(x,y,z),new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ')),new Vector3(k,k,k))))
     fn();pilha.pop();return t
   },
   tri(...q){tri(...q);return t},
   // Sai da origem em +Z. sobe: inclinação inicial; cai: quanto a ponta dobra para baixo; forma: folha, lamina, larga, coracao, petala.
   folha(c,{l=1,w=.2,sobe=.8,cai=1,n=4,dobra=.3,forma='folha',giro=0,x=0,y=0,z=0,claro}={}){
     const perfil={folha:u=>Math.sin(pi*Math.pow(u,.72)),lamina:u=>u<.08?.62:1-Math.pow(u,1.7),larga:u=>Math.pow(Math.sin(pi*Math.pow(u,.62)),.6),coracao:u=>u<.12?.75:Math.sin(pi*Math.pow(u,.5)),petala:u=>.32+.95*Math.sin(pi*Math.min(.86,u*.88+.02))}[forma]
     return t.em(x,y,z,()=>{
       let py=0,pz=0;const eixo=[],a=[],b=[]
       for(let i=0;i<=n;i++){
         const u=i/n,e=sobe-cai*u,h=(i===n&&forma!=='petala'?0:perfil(u))*w/2
         eixo.push([0,py,pz]);const k=h*dobra
         a.push([-h,py+k*Math.cos(e),pz-k*Math.sin(e)]);b.push([h,py+k*Math.cos(e),pz-k*Math.sin(e)])
         py+=Math.sin(e)*l/n;pz+=Math.cos(e)*l/n
       }
       for(let i=0;i<n;i++){
         tri(c,eixo[i],a[i],a[i+1],1);tri(c,eixo[i],a[i+1],eixo[i+1],1)
         tri(claro??tom(c,1.14),eixo[i],b[i+1],b[i],1);tri(claro??tom(c,1.14),eixo[i],eixo[i+1],b[i+1],1)
       }
     },0,giro)
   },
   talo(c,pts,r0,r1=r0,n=5){
     const p=pts.map(q=>new Vector3(...q)),aneis=p.map((q,i)=>{
       const d=(p[i+1]??q).clone().sub(p[i-1]??q).normalize(),e=Math.abs(d.y)<.9?new Vector3(0,1,0):new Vector3(1,0,0)
       const x=e.cross(d).normalize(),y=d.clone().cross(x),r=r0+(r1-r0)*i/(p.length-1)
       return Array.from({length:n},(_,k)=>{const a=k*2*pi/n;return q.clone().addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r).toArray()})
     })
     for(let i=1;i<aneis.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n;tri(c,aneis[i-1][k],aneis[i-1][j],aneis[i][k]);tri(c,aneis[i-1][j],aneis[i][j],aneis[i][k])}
     const f=aneis.at(-1),o=aneis[0];for(let k=1;k<n-1;k++){tri(c,f[0],f[k],f[k+1]);tri(c,o[0],o[k+1],o[k])}
     return t
   },
   bola(c,x,y,z,w,h=w,d=w,{q=1,rugas=0,semente=1}={}){
     const src=bolha(q),f=(a,b,e)=>rugas?1+rugas*Math.sin(a*7.1+semente)*Math.cos(b*6.3+e*5.7+semente*2):1
     for(let i=0;i<src.length;i+=9){
       const p=[0,3,6].map(k=>{const [a,b,e]=[src[i+k],src[i+k+1],src[i+k+2]],r=f(a,b,e);return [x+a*w*r,y+b*h*r,z+e*d*r]})
       tri(c,...p)
     }
     return t
   },
   flor(c,{n=5,r=.1,w=.09,abre=.5,miolo=0xf2c230,m=.028,camadas=1,cai=.5}={}){
     for(let k=0;k<camadas;k++)for(let i=0;i<n;i++)t.folha(k%2?tom(c,.86):c,{l:r*(1-.24*k),w,sobe:abre+.38*k,cai,n:2,dobra:.22,forma:'petala',giro:(i+k*.5)*2*pi/n,y:k*.008})
     if(m)t.bola(miolo,0,m*.5,0,m,m*.7,m,{q:1})
     return t
   },
   // Massa de copa: núcleo irregular e folhas soltas na borda.
   copa(c,x,y,z,w,h=w,d=w,{folhas=10,l=.4,semente=1,q=2}={}){
     const r=seed(semente*97+13);t.bola(c,x,y,z,w,h,d,{q,rugas:.16,semente})
     for(let i=0;i<folhas;i++){const a=r()*2*pi,e=r()*1.7-.45,cx=Math.cos(e);t.folha(i%3?tom(c,1.12):tom(c,.86),{x:x+Math.sin(a)*cx*w*.86,y:y+Math.sin(e)*h*.86,z:z+Math.cos(a)*cx*d*.86,giro:a,l:l*(.7+.6*r()),w:l*.42,sobe:e+.35,cai:.9,n:2})}
     return t
   },
   // Sólido de revolução: perfil [raio,altura] de baixo para cima. gomos ondula o raio; cores(i,j) pinta cada faixa.
   torno(c,perfil,{n=20,gomos=0,amp=.08,cores,x=0,y=0,z=0}={}){
     const at=(i,j)=>{const a=i*2*pi/n,r=perfil[j][0]*(gomos?1-amp*Math.pow(Math.abs(Math.cos(a*gomos/2)),3):1);return [x+r*Math.cos(a),y+perfil[j][1],z+r*Math.sin(a)]}
     for(let i=0;i<n;i++)for(let j=0;j<perfil.length-1;j++){
       const k=cores?.(i,j)??c,a=at(i,j),b=at(i+1,j),d=at(i,j+1),e=at(i+1,j+1)
       if(perfil[j][0]>1e-6)tri(k,a,d,b);if(perfil[j+1][0]>1e-6)tri(k,b,d,e)
     }
     return t
   },
   caixa(c,x,y,z,w,h,d,ch=Math.min(w,h,d)*.12,rx=0,ry=0,rz=0){
     const k=[w,h,d,ch].join();if(!cantos.has(k))cantos.set(k,Array.from((ch?new RoundedBoxGeometry(w,h,d,1,ch):new RoundedBoxGeometry(w,h,d,1,1e-4)).attributes.position.array))
     const q=cantos.get(k)
     return t.em(x,y,z,()=>{for(let i=0;i<q.length;i+=9)tri(c,q.slice(i,i+3),q.slice(i+3,i+6),q.slice(i+6,i+9))},rx,ry,rz)
   },
   // Contorno [x,y] extrudado em Z, centrado. Aceita côncavo, em qualquer sentido.
   placa(c,pontos,e,lado=c){
     const pts=pontos.map(q=>new Vector2(...q)),q=ShapeUtils.isClockWise(pts)?pts.reverse():pts,h=e/2
     for(const f of ShapeUtils.triangulateShape(q,[])){tri(c,...f.map(i=>[q[i].x,q[i].y,h]));tri(c,...f.map(i=>[q[i].x,q[i].y,-h]).reverse())}
     q.forEach((a,i)=>{const b=q[(i+1)%q.length];tri(lado,[a.x,a.y,h],[a.x,a.y,-h],[b.x,b.y,h]);tri(lado,[b.x,b.y,h],[a.x,a.y,-h],[b.x,b.y,-h])})
     return t
   },
   anel(c,R,r,{n=20,m=6,arco=2*pi,de=0}={}){return t.talo(c,Array.from({length:n+1},(_,i)=>{const a=de+arco*i/n;return [Math.cos(a)*R,0,Math.sin(a)*R]}),r,r,m)},
   disco(c,x,y,z,r,h,n=20,r2=r){return t.torno(c,[[0,0],[r,0],[r2,h],[0,h]],{n,x,y,z})},
   fim(){for(const p of cores.values())if(p.length){const c=p.tinta,k=c?.finish8?JSON.stringify(c):c;s.surface(g,'planta:'+nome+':'+k,c,p,c?.alpha??1)}}
 }
 return t
}
const V1=0x3f8a45,V2=0x67a63d,V3=0x2c6b46,V4=0x9dbb4c,caule=0x5e8a3c,lenho=0x7a5236,terra=0x5b4030,barro=0xb8643c,palha=0xcfae62
const vaso=(t,r,h,c=barro)=>{t.talo(c,[[0,0,0],[0,h*.86,0]],r*.72,r,12).talo(tom(c,1.12),[[0,h*.8,0],[0,h,0]],r*1.12,r*1.12,12).bola(terra,0,h*.97,0,r*.95,.03,r*.95)}
const roda=(n,fn,f=0)=>{for(let i=0;i<n;i++)fn(f+i*2*pi/n,i)}
const tufo=(t,r,n,raio,fn)=>{for(let i=0;i<n;i++){const a=i*2.39996,q=raio*Math.sqrt((i+.5)/n);fn(Math.sin(a)*q,Math.cos(a)*q,a,i,r())}}
const raquete=(t,c,x,y,z,w,h,rz,ry,espinhos=true)=>t.em(x,y,z,()=>{t.bola(c,0,h*.5,0,w,h*.52,w*.24,{q:2});if(espinhos)for(let i=0;i<14;i++){const a=i*2.4,q=.8*Math.sqrt(i/14);for(const f of [-1,1])t.talo(0xf3ecc8,[[Math.cos(a)*q*w,h*.5+Math.sin(a)*q*h*.46,f*w*.2],[Math.cos(a)*q*w*1.04,h*.5+Math.sin(a)*q*h*.47,f*w*.34]],.006,.001,3)}},0,ry,rz)
// Coluna de cacto com gomos em estrela e aréolas claras.
const coluna=(t,c,pts,r,{g=8,espinho=0xf3ecc8,ponta=true}={})=>{
 const p=pts.map(q=>new Vector3(...q)),n=g*2,aneis=[]
 const corte=(q,d,k)=>{const e=Math.abs(d.y)<.9?new Vector3(0,1,0):new Vector3(1,0,0),x=e.cross(d).normalize(),y=d.clone().cross(x);return Array.from({length:n},(_,i)=>{const a=i*2*pi/n,rr=r*k*(i%2?.78:1.08);return q.clone().addScaledVector(x,Math.cos(a)*rr).addScaledVector(y,Math.sin(a)*rr).toArray()})}
 p.forEach((q,i)=>aneis.push(corte(q,(p[i+1]??q).clone().sub(p[i-1]??q).normalize(),1)))
 if(ponta){const d=p.at(-1).clone().sub(p.at(-2)).normalize();for(const [a,k] of [[.55,.82],[.92,.45],[1.05,.06]])aneis.push(corte(p.at(-1).clone().addScaledVector(d,r*a),d,k))}
 for(let i=1;i<aneis.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n,cc=k%2?c:tom(c,.84);t.tri(cc,aneis[i-1][k],aneis[i-1][j],aneis[i][k]);t.tri(cc,aneis[i-1][j],aneis[i][j],aneis[i][k])}
 for(let i=1;i<aneis.length-1;i++)for(let k=0;k<n;k+=2){const q=aneis[i][k];t.bola(espinho,q[0],q[1],q[2],r*.07,r*.07,r*.07,{q:0})}
}
const arvore=(t,r,{h,copa,folha,tronco=lenho,raio=.2,galhos=6,abre=1.1,folhas=9})=>{
 t.talo(tronco,[[0,0,0],[.05,h*.28,.03],[-.04,h*.62,0]],raio,raio*.6,8);roda(5,a=>t.talo(tronco,[[Math.sin(a)*raio*1.9,0,Math.cos(a)*raio*1.9],[Math.sin(a)*raio*.5,h*.1,Math.cos(a)*raio*.5]],raio*.34,raio*.2,5))
 roda(galhos,(a,i)=>{const q=copa*abre*(.55+.16*(i%3)),y=h*(.62+.09*(i%3));t.talo(tronco,[[0,h*.42+.05*i,0],[Math.sin(a)*q*.6,y-.18*copa,Math.cos(a)*q*.6],[Math.sin(a)*q,y,Math.cos(a)*q]],raio*.42,raio*.16,5);t.copa([folha,tom(folha,.84),tom(folha,1.16)][i%3],Math.sin(a)*q,y+copa*.12,Math.cos(a)*q,copa*(.62+.08*(i%2)),copa*.46,copa*.6,{folhas,l:copa*.26,semente:i+3})})
 t.copa(tom(folha,1.08),0,h*.84,0,copa*.8,copa*.5,copa*.8,{folhas:folhas+4,l:copa*.26,semente:9})
}
const arbusto=(t,c,L,H,n=7,opt={})=>{for(let i=0;i<4;i++)t.talo(lenho,[[0,0,0],[Math.sin(i*1.7)*L*.18,H*.45,Math.cos(i*1.7)*L*.18]],.03,.015,5);tufo(t,seed(n),n,L*.36,(x,z,a,i)=>t.copa([c,tom(c,.85),tom(c,1.14)][i%3],x,H*(.5+.16*(i%2))-.1*Math.hypot(x,z)/L,z,L*.24,H*.3,L*.24,{folhas:opt.folhas??9,l:opt.l??L*.13,semente:i+n,q:1}))}
const florada=(t,cores,L,H,n,o={})=>tufo(t,seed(n+5),n,L*.5,(x,z,a,i)=>{const d=Math.hypot(x,z)/(L*.5),y=H*(1.0-.46*d*d);t.em(x,y,z,()=>t.flor(cores[i%cores.length],o),.55*d+.12,a)})
// Cada espécie recebe o tecelão do corpo, o dos frutos/flores e o sorteio da variação.
export const PLANTAS={
 bambu(t,f,r){tufo(t,r,11,.55,(x,z,a,i)=>{const h=4.3+1.7*r(),dx=x*.55+(r()-.5)*.5,dz=z*.55+(r()-.5)*.5,p=u=>[x+dx*u*u,h*u,z+dz*u*u];for(let k=0;k<8;k++){const u=k/8;t.talo(k%2?0x7fa445:0x94b352,[p(u),p(u+.12)],.052-.022*u,.05-.022*u,6);const q=p(u);t.bola(0xc7cf85,q[0],q[1],q[2],.062-.022*u,.02,.062-.022*u,{q:0});if(k>2)for(let j=0;j<3;j++)t.folha(j%2?V2:V1,{x:q[0],y:q[1],z:q[2],giro:a+j*2.1+k,l:.36,w:.07,sobe:.5,cai:1.3,n:3})}})},
 planta_arbusto(t){arbusto(t,V1,1.75,1.25,9)},
 arbusto_florido(t,f){arbusto(t,V3,1.7,1.2,9);florada(f,[0xe45b8f,0xf6a3c0,0xf4d14b],1.55,1.18,24,{r:.1,w:.1,n:5})},
 samambaia(t,f,r){tufo(t,r,15,.08,(x,z,a,i)=>{const l=.75+.3*r(),sb=1.15-.05*i,p=[];let y=.06,q=0;for(let k=0;k<=8;k++){p.push([Math.sin(a)*q,y,Math.cos(a)*q]);const e=sb-1.75*k/8;y+=Math.sin(e)*l/8;q+=Math.cos(e)*l/8}t.talo(0x5f7d35,p,.012,.004,4);for(let k=1;k<8;k++)for(const m of [-1,1])t.folha(i%2?V1:V2,{x:p[k][0],y:p[k][1],z:p[k][2],giro:a+m*1.25,l:.2*(1-Math.abs(k-3)/7),w:.055,sobe:.15,cai:.5,n:2})});for(let i=0;i<3;i++)t.talo(V4,[[.04*i-.04,.05,0],[.05*i-.05,.32,.03],[.05*i-.02,.36,.07],[.05*i,.31,.08]],.014,.01,5)},
 cacto(t,f){coluna(t,0x4f9355,[[0,0,0],[0,.8,0],[0,1.6,0],[0,2.3,0]],.21);coluna(t,0x4f9355,[[.14,.95,0],[.46,.98,0],[.58,1.18,0],[.58,1.75,0]],.13,{g:7});coluna(t,0x4f9355,[[-.14,1.2,0],[-.44,1.23,0],[-.55,1.4,0],[-.55,1.85,0]],.12,{g:7});for(const [x,y] of [[0,2.52],[.58,1.9],[-.55,1.99]])f.em(x,y,0,()=>f.flor(0xe85d9a,{r:.13,w:.08,n:8,abre:.9,camadas:2}))},
 cacto_redondo(t,f){const n=22;const a=[];for(let i=0;i<=7;i++){const u=i/7*pi*.93+.12;a.push(Array.from({length:n},(_,k)=>{const q=k*2*pi/n,rr=.39*Math.sin(u)*(k%2?.84:1.04);return [Math.cos(q)*rr,.36-.37*Math.cos(u),Math.sin(q)*rr]}))}for(let i=1;i<a.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n,c=k%2?0x5b9a55:0x477f4c;t.tri(c,a[i-1][k],a[i][k],a[i-1][j]);t.tri(c,a[i-1][j],a[i][k],a[i][j]);if(!(k%2)&&i<7){const p=a[i][k],m=1.24;for(const d of [-.05,.05])t.talo(0xf5e6a8,[p,[p[0]*m,p[1]+d+.02,p[2]*m]],.006,.001,3)}}roda(7,(q,i)=>f.em(Math.sin(q)*.1,.71,Math.cos(q)*.1,()=>f.flor(i%2?0xf2b632:0xe85d6a,{r:.07,w:.045,n:6,abre:.9}),.3,q))},
 flores(t,f,r){tufo(t,r,9,.14,(x,z,a,i)=>{const h=.34+.2*r();t.talo(caule,[[x*.5,0,z*.5],[x,h*.6,z],[x*1.2,h,z*1.2]],.007,.005,4);t.folha(V1,{x:x*.6,z:z*.6,y:.02,giro:a,l:.2,w:.05,sobe:1.1,cai:.9,n:3});t.folha(V2,{x:x*.6,z:z*.6,y:h*.35,giro:a+2,l:.12,w:.04,sobe:.8,cai:.8,n:2});f.em(x*1.2,h,z*1.2,()=>f.flor([0xe5484d,0xf2b632,0xb067c9,0xf6f1e4][i%4],{r:.06,w:.05,n:6,m:.02}),.35,a)})},
 capim(t,f,r){tufo(t,r,34,.12,(x,z,a,i)=>t.folha([V2,V1,V4][i%3],{x:x*.7,z:z*.7,giro:a+r(),l:.6+.42*r(),w:.024,sobe:1.52-.06*r(),cai:.12+.3*r(),n:4,forma:'lamina',dobra:.5}))},
 cogumelos(t,f,r){[[0,0,.27,.13],[.14,.05,.17,.085],[-.12,.08,.2,.095],[.03,-.14,.12,.065],[-.1,-.09,.09,.05]].forEach(([x,z,h,R],i)=>{t.talo(0xf0e4cd,[[x,0,z],[x+.01,h*.5,z],[x,h,z]],R*.32,R*.22,8);t.em(x,h-R*.1,z,()=>{const c=i%2?0xc98a4a:0xc8402f,n=14;let ant=null;for(let k=0;k<=4;k++){const u=k/4*pi/2,an=Array.from({length:n},(_,j)=>[Math.cos(j*2*pi/n)*R*Math.cos(u),R*.72*Math.sin(u),Math.sin(j*2*pi/n)*R*Math.cos(u)]);if(ant)for(let j=0;j<n;j++){const m=(j+1)%n;t.tri(c,ant[j],an[j],ant[m]);t.tri(c,ant[m],an[j],an[m])}else for(let j=0;j<n;j++)t.tri(j%2?0xe9d9bd:0xd6c19f,[0,.004,0],an[j],an[(j+1)%n]);ant=an}if(!(i%2))for(let k=0;k<8;k++){const a=k*2.4,u=.25+.14*k;t.bola(0xfff6e4,Math.cos(a)*R*Math.cos(u),R*.73*Math.sin(u),Math.sin(a)*R*Math.cos(u),R*.13,R*.07,R*.13,{q:1})}},.12*Math.sin(i*3),0,.12*Math.cos(i*2))})},
 bananeira(t,f,r){t.talo(0x8aa04c,[[0,0,0],[.03,.9,0],[0,1.75,0]],.19,.12,9);for(let i=0;i<5;i++)t.talo(i%2?0x7b8f42:0x9a8a4c,[[Math.sin(i*1.3)*.15,.05+i*.1,Math.cos(i*1.3)*.15],[Math.sin(i*1.3)*.1,.8+i*.18,Math.cos(i*1.3)*.1]],.05,.02,4);roda(8,(a,i)=>{const l=1.9+.35*(i%3),sb=1.25-.08*i;t.folha(i%2?V2:V1,{y:1.68,giro:a*1.0+i*.3,l,w:.62,sobe:sb,cai:1.85,n:7,forma:'larga',dobra:.38,claro:i%2?0x86bb4a:V2})});f.talo(0x6f8a3c,[[0,1.7,0],[.2,1.95,.12],[.42,1.72,.24],[.46,1.2,.27]],.05,.03,6);for(let k=0;k<4;k++)roda(8,(a)=>f.talo(k>2?0xa9bb4e:0xf2c833,[[.45+Math.sin(a)*.06,1.62-k*.14,.26+Math.cos(a)*.06],[.45+Math.sin(a)*.17,1.62-k*.14,.26+Math.cos(a)*.17],[.45+Math.sin(a)*.19,1.74-k*.14,.26+Math.cos(a)*.19]],.026,.014,5),k*.4);f.bola(0x7a2f52,.465,1.08,.275,.075,.14,.075,{q:1})},
 jaqueira(t,f,r){arvore(t,r,{h:7.2,copa:2.6,folha:V3,tronco:0x7d634b,raio:.34,galhos:7});for(const [y,a,k] of [[1.3,.3,1],[1.9,2.4,.8],[2.6,4.2,.95],[3.1,1.2,.7]]){const x=Math.sin(a)*.42,z=Math.cos(a)*.42;f.talo(lenho,[[x*.6,y+.42,z*.6],[x,y+.3,z]],.03,.03,5);f.bola(0xa9a83c,x,y,z,.23*k,.36*k,.23*k,{q:3,rugas:.05});for(let i=0;i<46;i++){const u=1-2*(i+.5)/46,q=Math.sqrt(1-u*u),b=i*2.4;f.bola(0xc3bb4c,x+Math.cos(b)*q*.23*k,y+u*.36*k,z+Math.sin(b)*q*.23*k,.026,.026,.026,{q:0})}}},
 cajueiro(t,f,r){arvore(t,r,{h:4.5,copa:2.5,folha:0x5c9440,tronco:0x8a6a4d,raio:.26,galhos:7,abre:1.25});for(let i=0;i<16;i++){const a=i*2.4,q=1.5+1.4*((i*.37)%1),y=2.35+.7*((i*.61)%1),x=Math.sin(a)*q,z=Math.cos(a)*q;f.talo(caule,[[x,y+.3,z],[x,y+.12,z]],.012,.012,4);f.bola(i%3?0xe8502f:0xf2b632,x,y,z,.095,.135,.095,{q:2});f.talo(0x6f6a4e,[[x-.03,y-.13,z],[x+.02,y-.18,z],[x+.055,y-.13,z]],.032,.024,6)}},
 jabuticabeira(t,f,r){arvore(t,r,{h:4.1,copa:1.75,folha:V3,tronco:0xb59b82,raio:.17,galhos:7,folhas:12});for(let i=0;i<70;i++){const y=.35+1.9*((i*.618)%1),a=i*2.4,q=.175-.03*y;f.bola(i%5?0x2b1a33:0x4a2a52,Math.sin(a)*(q+.03),y,Math.cos(a)*(q+.03),.045,.045,.045,{q:1})}},
 mangue(t,f,r){roda(9,(a,i)=>{const q=.95+.35*(i%3)*.5;t.talo(0x8b6a50,[[Math.sin(a)*q,0,Math.cos(a)*q],[Math.sin(a)*q*.72,.72+.12*(i%2),Math.cos(a)*q*.72],[Math.sin(a)*.1,1.35+.09*i,Math.cos(a)*.1]],.05,.065,6)});for(let i=0;i<12;i++){const a=i*2.4+.4,q=.75+.6*((i*.37)%1);t.talo(0x9a7a5e,[[Math.sin(a)*q,0,Math.cos(a)*q],[Math.sin(a)*q,.16+.1*(i%3),Math.cos(a)*q]],.02,.008,4)}t.talo(0x8b6a50,[[0,1.2,0],[.06,2.1,0],[-.05,3,0]],.15,.09,7);roda(6,(a,i)=>{const q=.95+.2*(i%2),y=3.1+.25*(i%3);t.talo(0x8b6a50,[[0,2.2+.1*i,0],[Math.sin(a)*q,y,Math.cos(a)*q]],.07,.03,5);t.copa([V1,V3,V2][i%3],Math.sin(a)*q,y+.2,Math.cos(a)*q,.95,.6,.9,{folhas:12,l:.36,semente:i+2})});t.copa(V1,0,3.95,0,1,.58,1,{folhas:12,l:.36,semente:11});for(let i=0;i<9;i++){const a=i*2.4;f.talo(0x7d8a3c,[[Math.sin(a)*1.2,2.75,Math.cos(a)*1.2],[Math.sin(a)*1.2,2.36,Math.cos(a)*1.2]],.022,.01,5)}},
 buriti(t,f,r){t.talo(0x9b8468,[[0,0,0],[.04,3,0],[-.03,6.2,0],[0,8.4,0]],.25,.17,9);for(let i=0;i<16;i++)t.talo(0x7f6a50,[[0,.4+i*.5,0],[0,.45+i*.5,0]],.262-.004*i,.262-.004*i,9);roda(15,(a,i)=>{const e=1.35-.17*(i%8),l=1.45,x=Math.sin(a)*Math.cos(e)*l,z=Math.cos(a)*Math.cos(e)*l,y=8.35+Math.sin(e)*l;t.talo(0x86963f,[[0,8.35,0],[x,y,z]],.035,.02,5);t.em(x,y,z,()=>{for(let k=0;k<13;k++)t.folha(k%2?V1:V2,{giro:(k-6)*.27,l:1.05-.03*Math.abs(k-6),w:.13,sobe:e*.55,cai:1.05,n:3,forma:'lamina'})},0,a)});roda(3,a=>{f.talo(0x8a7a3a,[[0,8.2,0],[Math.sin(a)*.55,8.05,Math.cos(a)*.55],[Math.sin(a)*.72,7.1,Math.cos(a)*.72]],.04,.02,5);for(let i=0;i<20;i++)f.bola(0xa8482f,Math.sin(a)*.72+.12*Math.sin(i*2.4),7.95-.05*i,Math.cos(a)*.72+.12*Math.cos(i*2.4),.062,.075,.062,{q:1})})},
 mandacaru(t,f){coluna(t,0x4f8a5a,[[0,0,0],[0,1.1,0],[.02,2.4,0],[0,3.75,0]],.16,{g:6});[[1.1,.55,3.3,0],[1.5,-.6,3.6,.9],[1.9,.35,3.95,2.2],[1.3,.5,2.8,4.1],[2.1,-.38,3.4,5]].forEach(([y,q,top,a])=>{const x=Math.sin(a+1)*Math.abs(q),z=Math.cos(a+1)*Math.abs(q);coluna(t,0x5a9762,[[x*.2,y,z*.2],[x*.75,y+.12,z*.75],[x,y+.42,z],[x*1.05,top,z*1.05]],.105,{g:6});f.em(x*1.05,top+.12,z*1.05,()=>f.flor(0xfaf3e2,{r:.17,w:.075,n:9,abre:.8,camadas:2}))});for(let i=0;i<5;i++)f.bola(0xc33d55,Math.sin(i*2)*.17,2.2+i*.28,Math.cos(i*2)*.17,.07,.09,.07,{q:1})},
 saguaro(t,f){coluna(t,0x5f8f56,[[0,0,0],[0,1.7,0],[0,3.4,0],[0,4.85,0]],.28,{g:11});for(const [m,y,q,top] of [[1,1.9,.92,3.6],[-1,2.5,.85,4.05],[1,3.1,.6,4.3]])coluna(t,0x6a9a60,[[m*.2,y,0],[m*q*.75,y+.03,.02],[m*q,y+.3,.03],[m*q,top,.03]],.19-.02*(q<.7),{g:9});for(const [x,y] of [[0,5.12],[.92,3.78],[-.85,4.22],[.6,4.46]])roda(5,a=>f.em(x+Math.sin(a)*.11,y-.03,Math.cos(a)*.11+.02,()=>f.flor(0xfdf6e3,{r:.1,w:.07,n:6,abre:.8}),.5,a))},
 palma_cacto(t,f){raquete(t,0x5c9a57,0,0,0,.23,.62,0,0);raquete(t,0x68a660,.1,.55,0,.2,.52,-.55,.15);raquete(t,0x68a660,-.11,.54,.02,.21,.55,.5,-.2);raquete(t,0x74b06a,0,.58,-.02,.17,.45,.03,.9);raquete(t,0x74b06a,.36,.95,.02,.15,.42,-.12,.3);raquete(t,0x74b06a,-.34,.98,.02,.15,.42,.15,-.3);raquete(t,0x82ba74,-.08,.97,0,.13,.38,.2,.6);for(const [x,y] of [[.4,1.38],[.5,1.3],[-.4,1.41],[-.3,1.4],[-.15,1.36]]){f.bola(0xc33d55,x,y,.01,.045,.07,.045,{q:1});f.em(x,y+.06,.01,()=>f.flor(0xf2b632,{r:.055,w:.045,n:6,abre:.9}))}},
 suculenta(t){for(let k=0;k<5;k++)roda(8-k,(a,i)=>t.folha([0x6fa487,0x83b596,0x9cc6a2,0xb4d3ab,0xd0dfb4][k],{y:.015+k*.024,giro:a,l:.2-.032*k,w:.1-.012*k,sobe:.18+.27*k,cai:-.45,n:3,dobra:.55,claro:[0x7fb193,0x94c2a3,0xaed1ae,0xc4dcb6,0xe9c8bb][k]}),k*.42);t.bola(0xdfe7bd,0,.14,0,.018,.03,.018)},
 babosa(t,f){for(let k=0;k<3;k++)roda(6-k,(a,i)=>{const l=.62+.08*k,sb=.8+.27*k;t.folha(i%2?0x6d9f77:0x5f9270,{y:.02,giro:a,l,w:.13,sobe:sb,cai:.25,n:5,forma:'lamina',dobra:.75,claro:0x86b48a});for(let j=1;j<7;j++)for(const m of [-1,1]){const u=j/7,q=Math.cos(sb-.1)*l*u,y=.03+Math.sin(sb-.1)*l*u,w=.062*(1-Math.pow(u,1.7));t.bola(0xf0e6bb,Math.sin(a)*q+Math.cos(a)*m*w,y+.04*(1-u),Math.cos(a)*q-Math.sin(a)*m*w,.008,.008,.008,{q:0})}},k*.5);f.talo(caule,[[0,.2,0],[.02,.75,0]],.014,.01,5);for(let i=0;i<14;i++)f.talo(i>8?0xf2b632:0xe8643a,[[.02,.55+.018*i,0],[.02+Math.sin(i*2.4)*.05,.53+.018*i,Math.cos(i*2.4)*.05]],.012,.009,4)},
 topiaria(t){t.talo(lenho,[[0,0,0],[.02,.55,0]],.055,.045,7);t.bola(0x3a7f44,0,.86,0,.5,.5,.5,{q:4,rugas:.025});const r=seed(4);for(let i=0;i<130;i++){const u=1-2*(i+.5)/130,q=Math.sqrt(1-u*u),a=i*2.4;t.folha(i%3?0x4b9150:0x5fa353,{x:Math.sin(a)*q*.48,y:.86+u*.48,z:Math.cos(a)*q*.48,giro:a,l:.09,w:.05,sobe:Math.asin(u)+.25,cai:.4,n:2})}},
 hortensia(t,f){arbusto(t,V1,1.35,.75,8,{l:.24});tufo(f,seed(3),9,.6,(x,z,a,i)=>{const y=.76-.35*(x*x+z*z);f.bola([0x6f8fd6,0x86a4e4,0xa08fd8][i%3],x,y,z,.15,.12,.15,{q:1});for(let k=0;k<11;k++){const u=1-(k+.5)/10,q=Math.sqrt(Math.max(0,1-u*u)),b=k*2.4;f.em(x+Math.sin(b)*q*.155,y+u*.125,z+Math.cos(b)*q*.155,()=>f.flor([0x86a4e4,0x9db8ef,0xb8a9ea][i%3],{r:.05,w:.045,n:4,abre:.2,m:.008,miolo:0xf6f2dd}),1.3*q,b)}})},
 azaleia(t,f){arbusto(t,V3,1.5,.82,9,{l:.17});florada(f,[0xe45b8f,0xf08ab2,0xd9447a],1.5,.86,34,{r:.095,w:.085,n:5,abre:.6})},
 roseira(t,f,r){for(let i=0;i<9;i++){const a=i*2.4,q=.42+.38*((i*.61)%1),h=.55+.3*r(),x=Math.sin(a)*q,z=Math.cos(a)*q;t.talo(0x587a3a,[[x*.15,0,z*.15],[x*.7,h*.55,z*.7],[x,h,z]],.017,.01,5);for(let k=1;k<6;k++){const u=k/6;for(const m of [-1,1])t.folha(k%2?V3:V1,{x:x*u,y:h*u,z:z*u,giro:a+m*1.3+k,l:.17,w:.095,sobe:.5,cai:.7,n:3});t.talo(0x9a5a3a,[[x*u,h*u+.03,z*u],[x*u+.03,h*u+.05,z*u]],.006,.001,3)}f.em(x,h,z,()=>{const c=i%4===3?0xf3a6b4:0xc8263a;f.flor(c,{r:.1,w:.1,n:5,abre:.55,m:0});f.flor(tom(c,.86),{r:.085,w:.085,n:5,abre:1.0,m:0});f.flor(c,{r:.07,w:.065,n:4,abre:1.35,m:.02,miolo:tom(c,.75)})},.25*Math.sin(i),a)}},
 tulipas(t,f,r){tufo(t,r,13,.38,(x,z,a,i)=>{const h=.36+.1*r();t.talo(0x74a04b,[[x,0,z],[x+.01,h,z]],.009,.008,5);for(let k=0;k<2;k++)t.folha(0x5f9a5c,{x,z,giro:a+k*2.8,l:.3,w:.06,sobe:1.35,cai:.55,n:4,dobra:.6});f.em(x+.01,h,z,()=>{for(let k=0;k<6;k++)f.folha([0xe5484d,0xf2b632,0xe07bb0,0xf6f1e4][i%4],{giro:k*pi/3,l:.12,w:.07,sobe:.75+.12*(k%2),cai:-.95,n:3,dobra:.35,forma:'petala'})})})},
 lirios(t,f,r){for(let i=0;i<4;i++){const x=(i-1.5)*.15,z=.05*Math.sin(i*2),h=.52+.13*(i%2);t.talo(caule,[[x,0,z],[x,h,z]],.011,.008,5);for(let k=0;k<7;k++)t.folha(k%2?V1:V2,{x,y:.05+k*.06,z,giro:k*2.4+i,l:.17,w:.032,sobe:.75,cai:.6,n:3});f.em(x,h,z,()=>{f.flor(0xfaf6ea,{r:.13,w:.055,n:6,abre:.9,cai:1.2,m:0});for(let k=0;k<5;k++){f.talo(0xcfe0a4,[[0,.01,0],[Math.sin(k*1.26)*.03,.09,Math.cos(k*1.26)*.03]],.003,.002,3);f.bola(0xd9822b,Math.sin(k*1.26)*.03,.093,Math.cos(k*1.26)*.03,.008,.005,.008,{q:0})}},.6,i*1.7)}},
 margaridas(t,f,r){tufo(t,r,18,.38,(x,z,a,i)=>{const h=.24+.14*r();t.talo(caule,[[x*.8,0,z*.8],[x,h,z]],.006,.005,4);for(let k=0;k<3;k++)t.folha(k%2?V2:V1,{x:x*.8,z:z*.8,giro:a+k*2.1,l:.13,w:.04,sobe:.6,cai:.6,n:2});f.em(x,h,z,()=>f.flor(0xfbf8ee,{r:.062,w:.024,n:12,abre:.12,cai:.2,m:.02}),.35*Math.sin(i),a)})},
 lavanda(t,f,r){tufo(t,r,28,.24,(x,z,a,i)=>{const h=.4+.17*r(),dx=x*1.25,dz=z*1.25;t.talo(0x7f9a70,[[x*.5,0,z*.5],[dx,h,dz]],.005,.004,4);t.folha(0x8dab86,{x:x*.5,z:z*.5,giro:a,l:.24,w:.018,sobe:1.2,cai:.3,n:2,forma:'lamina'});for(let k=0;k<6;k++)f.bola(k%2?0x7d5fc0:0x9b80d8,dx*(1+.05*k),h+k*.022,dz*(1+.05*k),.017-.0015*k,.014,.017-.0015*k,{q:0})})},
 canteiro_girassol(t,f){[[-.42,.05,1.55],[0,-.1,1.82],[.42,.08,1.42]].forEach(([x,z,h],i)=>{t.talo(0x6e9440,[[x,0,z],[x+.03,h*.6,z],[x,h-.05,z],[x,h,z+.07]],.026,.018,6);for(let k=0;k<6;k++)t.folha(k%2?V1:V2,{x:x+.02,y:.25+k*h*.12,z,giro:k*2.5+i,l:.34,w:.25,sobe:.45,cai:1.2,n:4,forma:'coracao'});f.em(x,h,z+.1,()=>{f.flor(0xf5b91f,{r:.2,w:.07,n:16,abre:.14,cai:.25,m:0});f.flor(0xf08f1e,{r:.17,w:.06,n:14,abre:.3,cai:.25,m:0});f.bola(0x5a3620,0,.012,0,.105,.03,.105,{q:2});roda(10,a=>f.bola(0x8a5a2c,Math.sin(a)*.075,.036,Math.cos(a)*.075,.012,.01,.012,{q:0}))},1.25,0)})},
 touceira(t,f,r){tufo(t,r,46,.2,(x,z,a,i)=>t.folha([V4,V2,0xb5b05a][i%3],{x:x*.8,z:z*.8,giro:a+.5*r(),l:.8+.4*r(),w:.032,sobe:1.5-.1*r(),cai:.2+.6*r(),n:5,forma:'lamina',dobra:.5}));for(let i=0;i<5;i++){const a=i*1.3,x=Math.sin(a)*.14,z=Math.cos(a)*.14;f.talo(palha,[[x,.4,z],[x*1.6,1.18,z*1.6]],.007,.005,4);for(let k=0;k<7;k++)f.bola(0xd9bf78,x*1.6,1.02+k*.03,z*1.6,.018,.022,.018,{q:0})}},
 samambaia_xaxim(t,f,r){t.talo(0x4b3526,[[0,0,0],[.04,.8,0],[0,1.65,0]],.17,.13,9);for(let i=0;i<40;i++){const y=.05+i*.04,a=i*2.4;t.bola(i%2?0x5d4330:0x3d2a1e,Math.sin(a)*.15,y,Math.cos(a)*.15,.045,.03,.045,{q:0})}roda(13,(a,i)=>{const l=1.75,p=[],sb=1.05-.06*(i%4);let y=1.6,q=0;for(let k=0;k<=11;k++){p.push([Math.sin(a)*q,y,Math.cos(a)*q]);const e=sb-1.75*k/11;y+=Math.sin(e)*l/11;q+=Math.cos(e)*l/11}t.talo(0x6b5a34,p,.02,.006,4);for(let k=1;k<11;k++)for(const m of [-1,1])t.folha(i%2?V1:V2,{x:p[k][0],y:p[k][1],z:p[k][2],giro:a+m*1.3,l:.42*(1-Math.abs(k-4)/9),w:.12,sobe:.05,cai:.65,n:3})});for(let i=0;i<3;i++)t.talo(V4,[[.05*i,1.6,0],[.05*i,1.95,.05],[.05*i,2.02,.15],[.05*i,1.93,.18]],.03,.018,6)},
 vitoria_regia(t,f){const folha=(x,z,R,ry)=>t.em(x,.03,z,()=>{const n=26,b=Array.from({length:n+1},(_,i)=>{const a=.12+i*(2*pi-.24)/n;return [Math.sin(a)*R,0,Math.cos(a)*R]});for(let i=0;i<n;i++){t.tri(i%2?0x5f9f4a:0x74ae52,[0,.012,0],b[i],b[i+1]);const u=b[i].map((v,k)=>k===1?.1*R:v*1.05),w=b[i+1].map((v,k)=>k===1?.1*R:v*1.05);t.tri(0x8a5a55,b[i],b[i+1],u,1);t.tri(0x8a5a55,b[i+1],w,u,1);if(i%2)t.talo(0x9cc36c,[[0,.014,0],b[i].map((v,k)=>k===1?.008:v*.96)],.012,.004,3)}},0,ry);folha(0,.35,1,0);folha(-.75,-.95,.72,2);folha(.85,-.85,.62,4.2);f.em(.12,.1,-.6,()=>{f.flor(0xfbeef2,{r:.24,w:.1,n:12,abre:.45,cai:-.3,m:0});f.flor(0xf4bccd,{r:.19,w:.09,n:10,abre:.8,cai:-.3,m:0});f.flor(0xe98aa8,{r:.14,w:.07,n:8,abre:1.1,cai:-.2,m:.04})})},
 taboa(t,f,r){tufo(t,r,16,.17,(x,z,a,i)=>t.folha(i%2?V1:0x7da355,{x,z,giro:a,l:1.2+.4*r(),w:.04,sobe:1.53,cai:.08+.28*r(),n:4,forma:'lamina',dobra:.5}));for(let i=0;i<5;i++){const a=i*2.4,x=Math.sin(a)*.12,z=Math.cos(a)*.12,h=1.25+.09*i;f.talo(0x8aa35a,[[x,0,z],[x*1.3,h,z*1.3]],.009,.007,5);f.talo(0x6b3f22,[[x*1.3,h,z*1.3],[x*1.32,h+.02,z*1.32],[x*1.35,h+.21,z*1.35],[x*1.36,h+.23,z*1.36]],.027,.026,9);f.talo(0xc0a05a,[[x*1.36,h+.23,z*1.36],[x*1.4,h+.36,z*1.4]],.006,.003,4)}},
 aguape(t,f){roda(8,(a,i)=>{const q=.11+.05*(i%2),x=Math.sin(a)*q,z=Math.cos(a)*q;t.bola(0x8fbb5c,x*.6,.05,z*.6,.03,.055,.03,{q:1});t.talo(V2,[[x*.6,.08,z*.6],[x,.17,z]],.014,.008,5);t.folha(i%2?V1:0x58a04f,{x,y:.17,z,giro:a,l:.17,w:.15,sobe:.7,cai:.7,n:4,forma:'coracao'})});for(let i=0;i<9;i++)t.talo(0x4b4a55,[[Math.sin(i*2.4)*.05,.03,Math.cos(i*2.4)*.05],[Math.sin(i*2.4)*.09,0,Math.cos(i*2.4)*.09]],.005,.002,3);f.talo(caule,[[0,.05,0],[0,.27,0]],.012,.01,5);for(let i=0;i<9;i++)f.em(Math.sin(i*2.4)*.025,.25+i*.024,Math.cos(i*2.4)*.025,()=>f.flor(i%3?0xb39be0:0x9a7bd2,{r:.055,w:.04,n:6,abre:.5,m:.01}),1,i*2.4)},
 alga_marinha(t,f,r){for(let i=0;i<9;i++){const x=(i-4)*.085,z=.08*Math.sin(i*2),h=1.6+.95*r();const p=k=>[x+.1*Math.sin(k*1.1+i),h*k/9,z+.05*Math.cos(k*1.3+i)];for(let k=0;k<9;k++){const a=p(k),b=p(k+1),w=(k===8?0:.055*(1-k*.05)),v=.055*(1-(k-1)*.05),c=[0x4a7a3a,0x6d8f3a,0x3c6a48][i%3];t.tri(c,[a[0]-v,a[1],a[2]],[a[0]+v,a[1],a[2]],[b[0]+w,b[1],b[2]],1);if(w)t.tri(tom(c,1.15),[a[0]-v,a[1],a[2]],[b[0]+w,b[1],b[2]],[b[0]-w,b[1],b[2]],1);if(k%3===1)t.bola(0xa3a44c,a[0]+v,a[1],a[2],.028,.04,.028,{q:1})}}for(let i=0;i<5;i++)t.talo(0x59482f,[[Math.sin(i*1.3)*.3,0,Math.cos(i*1.3)*.13],[0,.09,0]],.022,.016,5)},
 espada_sao_jorge(t){vaso(t,.19,.32);roda(9,(a,i)=>{const h=.62+.33*((i*.61)%1),q=.05+.05*(i%2);for(let k=0;k<2;k++)t.folha(k?0x3f7a4e:0xd9c65a,{x:Math.sin(a)*q,y:.3-.002*k,z:Math.cos(a)*q,giro:a,l:h-(k?.02:0),w:k?.056:.082,sobe:1.47,cai:.14,n:5,forma:'lamina',dobra:k?.2:.34,claro:k?0x5b9464:0xe6d77a})})},
 costela_adao(t){vaso(t,.2,.32,0xe9e2d2);roda(8,(a,i)=>{const q=.24+.09*(i%3),y=.5+.09*(i%3);t.talo(0x5f8a3e,[[0,.3,0],[Math.sin(a)*q*.6,y,Math.cos(a)*q*.6],[Math.sin(a)*q,y+.06,Math.cos(a)*q]],.012,.009,5);t.em(Math.sin(a)*q,y+.06,Math.cos(a)*q,()=>{const c=i%2?V3:V1;for(let k=0;k<5;k++)for(const m of [-1,1])t.folha(c,{x:0,y:-.035*k*k*.3,z:.02+k*.062,giro:m*(1.45-.27*k),l:.2-.018*k,w:.088,sobe:.1,cai:.5,n:3,claro:tom(c,1.2)});t.folha(c,{l:.34,w:.09,sobe:.12,cai:.55,n:3})},.1,a)})},
 bonsai(t,f){t.talo(0x3f4c5a,[[0,0,0],[0,.1,0]],.24,.27,4).bola(terra,0,.1,0,.2,.02,.2);for(const a of [.8,2.4,3.9,5.5])t.bola(0x3f4c5a,Math.sin(a)*.17,.015,Math.cos(a)*.17,.03,.02,.03,{q:0});t.talo(lenho,[[0,.1,0],[.07,.19,.02],[-.02,.29,0],[.06,.4,-.02]],.045,.02,7);t.talo(lenho,[[-.01,.27,0],[-.14,.33,.05]],.02,.01,5);t.talo(lenho,[[.05,.22,.02],[.19,.27,-.03]],.018,.01,5);for(const [x,y,z,w] of [[.06,.46,-.02,.15],[-.16,.36,.05,.11],[.21,.3,-.03,.1],[-.02,.4,.09,.09]])t.copa(0x4c8b4c,x,y,z,w,w*.42,w*.9,{folhas:16,l:.05,semente:Math.round(w*90),q:2});t.bola(0x9aa0a0,-.12,.115,.1,.04,.03,.03,{q:1});t.bola(0x6fa352,.09,.115,.11,.06,.015,.05,{q:1})},
 pe_milho(t,f){t.talo(0x7a9c44,[[0,0,0],[.02,1.1,0],[0,2,0]],.038,.02,7);for(let k=0;k<9;k++)t.folha(k%2?V2:V1,{y:.18+k*.2,giro:.78+(k%2)*pi+.35*Math.sin(k*2),l:.95-.03*k,w:.1,sobe:1.1,cai:1.9,n:6,forma:'lamina',dobra:.5});for(const [y,m] of [[.95,1],[1.25,-1]])f.em(m*.05,y,0,()=>{f.talo(0xf2c233,[[0,0,0],[0,.12,0],[0,.29,0]],.045,.025,9);for(let i=0;i<50;i++){const a=i*2.4;f.bola(i%4?0xf6cf4b:0xeab42c,Math.sin(a)*.044*(1-.0085*i),.05+i*.0047,Math.cos(a)*.044*(1-.0085*i),.012,.01,.012,{q:0})}for(let i=0;i<4;i++)f.folha(0x9dbb63,{giro:i*pi/2,l:.27,w:.1,sobe:1.42,cai:.4,n:3,y:-.01});for(let i=0;i<7;i++)f.talo(0xb5672f,[[0,.29,0],[Math.sin(i)*.03,.36,Math.cos(i)*.03],[Math.sin(i)*.06,.33,Math.cos(i)*.06]],.003,.002,3)},0,0,-m*.5);for(let i=0;i<8;i++)f.talo(0xd9bf6a,[[0,1.98,0],[Math.sin(i*.8)*.1,2.18,Math.cos(i*.8)*.1],[Math.sin(i*.8)*.18,2.26,Math.cos(i*.8)*.18]],.009,.005,4)},
 pe_trigo(t,f,r){tufo(t,r,26,.09,(x,z,a,i)=>{const h=.78+.14*r(),q=1.3;t.talo(palha,[[x,0,z],[x*1.1,h*.6,z*1.1],[x*q,h,z*q]],.006,.005,4);if(i%2)t.folha(0xc6b35e,{x,y:.15+.2*r(),z,giro:a,l:.24,w:.02,sobe:1.25,cai:.9,n:3,forma:'lamina'});for(let k=0;k<6;k++)for(const m of [-1,1]){const u=[x*q+m*.011*Math.cos(a),h+k*.021,z*q-m*.011*Math.sin(a)];f.bola(0xe3b94f,...u,.01,.016,.01,{q:0});f.talo(0xefd589,[u,[u[0]+m*.018*Math.cos(a),u[1]+.09,u[2]-m*.018*Math.sin(a)]],.0018,.0008,3)}})},
 pe_cafe(t,f){t.talo(lenho,[[0,0,0],[0,.8,0],[0,1.5,0]],.035,.015,6);for(let k=0;k<7;k++)roda(6,(a)=>{const l=.8-.09*k,y=.3+k*.19,x=Math.sin(a)*l,z=Math.cos(a)*l;t.talo(0x7d6a3e,[[0,y,0],[x,y+.03,z]],.012,.006,4);for(let j=1;j<4;j++)for(const m of [-1,1])t.folha(j%2?V3:V1,{x:x*j/3.2,y:y+.02,z:z*j/3.2,giro:a+m*1.1,l:.24,w:.095,sobe:.3,cai:.9,n:3});for(let j=1;j<4;j++)for(let q=0;q<3;q++)f.bola(q%3?0xc4302b:0xe07b2a,x*j/3.6+Math.sin(q*2.1)*.028,y-.012,z*j/3.6+Math.cos(q*2.1)*.028,.024,.027,.024,{q:0})},k*.5)},
 cana(t,f,r){tufo(t,r,13,.35,(x,z,a,i)=>{const h=2.3+.6*r(),dx=x*.5,dz=z*.5,p=u=>[x+dx*u*u,h*u,z+dz*u*u];for(let k=0;k<11;k++){t.talo([0xa9a04c,0x9b6f7a,0xb7ae5c][(i+k)%3],[p(k/11),p((k+.94)/11)],.034,.032,7);const q=p(k/11);t.bola(0x7c6a3a,q[0],q[1],q[2],.038,.012,.038,{q:0})}for(let k=0;k<7;k++){const q=p(.62+.055*k);t.folha(k%2?V2:V1,{x:q[0],y:q[1],z:q[2],giro:a+k*2.4,l:1.25,w:.06,sobe:1.25,cai:1.75,n:5,forma:'lamina',dobra:.5})}});for(let i=0;i<4;i++){const x=Math.sin(i*1.6)*.3,z=Math.cos(i*1.6)*.3;f.talo(0xd9cdb4,[[x,2.6,z],[x*1.2,3.7,z*1.2]],.012,.006,4);for(let k=0;k<14;k++)f.folha(0xe6dcc6,{x:x*1.2,y:3.15+k*.04,z:z*1.2,giro:k*2.4,l:.2-.01*k,w:.04,sobe:.8,cai:.8,n:2})}},
 tomateiro(t,f){t.talo(0xb98a55,[[.09,0,0],[.09,1.4,0]],.014,.014,6);t.talo(caule,[[0,0,0],[.06,.5,.03],[.03,.95,-.03],[.07,1.32,0]],.022,.012,6);for(let k=0;k<11;k++){const y=.18+k*.1,a=k*2.4;t.talo(caule,[[.05,y,0],[.05+Math.sin(a)*.22,y+.05,Math.cos(a)*.22]],.008,.005,4);for(let j=0;j<5;j++)t.folha(j%2?V1:V2,{x:.05+Math.sin(a)*(.08+.05*j),y:y+.03+.01*j,z:Math.cos(a)*(.08+.05*j),giro:a+(j%2?1:-1)*(j===4?0:1.1),l:.16,w:.085,sobe:.35,cai:.9,n:2})}for(let k=0;k<11;k++){const a=k*2.4+1.2,y=.28+k*.09,x=.05+Math.sin(a)*.17,z=Math.cos(a)*.17;f.bola(k%4===3?0x9dbb4c:k%4===2?0xe98a2b:0xd9372b,x,y,z,.055,.05,.055,{q:2});for(let j=0;j<5;j++)f.folha(0x4f8a3c,{x,y:y+.045,z,giro:j*1.26,l:.045,w:.018,sobe:.1,cai:.7,n:2})}},
 morangueiro(t,f){roda(7,(a,i)=>{const q=.09+.03*(i%2),y=.08+.02*(i%3);t.talo(0x7fa352,[[0,0,0],[Math.sin(a)*q,y,Math.cos(a)*q]],.004,.003,4);for(const m of [-1,0,1])t.folha(i%2?V1:V2,{x:Math.sin(a)*q,y,z:Math.cos(a)*q,giro:a+m*1.15,l:.085,w:.065,sobe:.25,cai:.7,n:3})});for(let i=0;i<6;i++){const a=i*1.05+.4,x=Math.sin(a)*.15,z=Math.cos(a)*.15;f.talo(0x9dbb63,[[0,.05,0],[x*.7,.075,z*.7],[x,.055,z]],.003,.002,3);f.em(x,.032,z,()=>{f.bola(0xd92f38,0,.004,0,.022,.02,.022,{q:2});f.bola(0xd92f38,0,-.012,0,.014,.018,.014,{q:1});for(let k=0;k<9;k++){const b=k*2.4,u=.7-k*.17,q=Math.sqrt(Math.max(0,1-u*u));f.bola(0xf6d774,Math.sin(b)*q*.0215,.004+u*.019,Math.cos(b)*q*.0215,.002,.003,.002,{q:0})}for(let k=0;k<5;k++)f.folha(0x4f8a3c,{y:.022,giro:k*1.26,l:.02,w:.01,sobe:0,cai:.7,n:2})})}for(let i=0;i<3;i++)f.em(Math.sin(i*2+1)*.08,.115,Math.cos(i*2+1)*.08,()=>f.flor(0xfdfaf0,{r:.022,w:.02,n:5,abre:.2,m:.008}))},
 parreira(t,f){for(const x of [-1.5,0,1.5])t.talo(0x8a6a4d,[[x,0,0],[x,1.95,0]],.05,.045,6);for(const y of [1.2,1.85])t.talo(0x9aa0a4,[[-1.6,y,0],[1.6,y,0]],.008,.008,4);for(const x of [-.8,.75]){t.talo(lenho,[[x,0,.02],[x+.05,.6,0],[x-.03,1.2,.02],[x+.04,1.8,0]],.045,.025,6);for(const y of [1.2,1.85])t.talo(lenho,[[x-.72,y+.03,.02],[x,y,0],[x+.72,y+.03,.02]],.018,.012,5)}const r=seed(21);for(let i=0;i<64;i++){const x=-1.55+3.1*r(),y=(i%2?1.22:1.87)+.28*(r()-.4);t.folha([V1,V2,V3][i%3],{x,y,z:(i%4<2?.07:-.07),giro:(i%4<2?0:pi)+.9*(r()-.5),l:.25,w:.24,sobe:.35,cai:1.1,n:3,forma:'coracao'})}for(let i=0;i<9;i++){const x=-1.3+.33*i,y=i%2?1.05:1.62,z=.09*(i%3-1);f.talo(caule,[[x,y+.14,z],[x,y+.03,z]],.006,.006,4);for(let k=0;k<22;k++){const u=k/22,q=.075*(1-u*.85);f.bola(i%3===2?0x9dbb4c:k%3?0x5b2a66:0x743a80,x+Math.sin(k*2.4)*q,y-.25*u,z+Math.cos(k*2.4)*q,.029,.029,.029,{q:0})}}},
 algodoeiro(t,f){t.talo(lenho,[[0,0,0],[.02,.9,0]],.022,.01,6);for(let k=0;k<9;k++){const a=k*2.4,y=.2+k*.08,l=.42-.02*k,x=Math.sin(a)*l,z=Math.cos(a)*l;t.talo(0x7d6a3e,[[0,y,0],[x,y+.12,z]],.01,.006,4);for(let j=0;j<3;j++)t.folha(j%2?V1:V2,{x:x*(.45+.2*j),y:y+.07+.03*j,z:z*(.45+.2*j),giro:a+(j-1)*1.2,l:.19,w:.17,sobe:.3,cai:.8,n:3,forma:'coracao'});for(let j=0;j<4;j++)f.bola(0xfbfaf4,x+Math.sin(j*1.57)*.034,y+.155,z+Math.cos(j*1.57)*.034,.042,.044,.042,{q:1});for(let j=0;j<4;j++)f.folha(0x8a6a42,{x,y:y+.105,z,giro:j*1.57+.78,l:.08,w:.035,sobe:.35,cai:-.5,n:2})}},
 pe_alface(t){for(let k=0;k<5;k++)roda(7-k,(a,i)=>t.folha([0x5fa03f,0x74b04a,0x8cc257,0xa9d168,0xc6dd86][k],{y:.004+k*.008,giro:a,l:.135-.004*k,w:.105-.01*k,sobe:.6+.24*k,cai:-.15-.12*k,n:4,forma:'larga',dobra:.35+.12*(i%2)}),k*.5)},
 trevo(t,f,r){tufo(t,r,44,.44,(x,z,a,i)=>{const h=.05+.05*r();t.talo(0x74a34a,[[x,0,z],[x,h,z]],.0035,.003,3);const n=i===7?4:3;for(let k=0;k<n;k++)t.folha(i%2?0x4f9a48:0x63ab4c,{x,y:h,z,giro:a+k*2*pi/n,l:.052,w:.05,sobe:.15,cai:.2,n:2,forma:'coracao',claro:0x86c46a})});for(let i=0;i<5;i++)f.bola(0xf3e9f0,Math.sin(i*2.2)*.26,.135,Math.cos(i*2.2)*.26,.022,.02,.022,{q:1})},
 musgo(t,f,r){tufo(t,r,24,.42,(x,z,a,i)=>t.bola([0x5a8a3c,0x729f43,0x476f38,0x88ab4e][i%4],x,.008,z*1.2,.09+.06*r(),.045+.05*r(),.09+.06*r(),{q:2,rugas:.13,semente:i}));for(let i=0;i<12;i++){const x=Math.sin(i*2.4)*.3,z=Math.cos(i*2.4)*.36;f.talo(0xa8643a,[[x,.05,z],[x+.004,.125,z]],.002,.002,3);f.bola(0xc98a4a,x+.004,.13,z,.006,.01,.006,{q:0})}},
 folhagem(t,f,r){tufo(t,r,17,.2,(x,z,a,i)=>t.folha([V3,V1,0x7a3f5c][i%3],{x,z,y:.02,giro:a,l:.27,w:.15,sobe:1.1-.03*i,cai:.9,n:4,forma:'coracao',claro:i%3===2?0xb8607f:0x86bb74}))}
}
// Mantém o contrato da V4: estágio, frutos no fim, vento e variação.
export function planta(s,g,id,p){
 const pivo=s.group(g),corpo=s.group(pivo),frutos=s.group(pivo),v=Math.abs(Math.round(p.variacao??0))
 const t=tecelao(s,corpo,id+v),f=tecelao(s,frutos,id+v+'f')
 PLANTAS[id](t,f,seed(311+v*97+id.length*13));t.fim();f.fim()
 corpo.rotation.y=frutos.rotation.y=v*1.1
 const temFrutos=frutos.children.length>0
 if(!temFrutos)pivo.remove(frutos)
 const crescer=e=>{
   const size=p.escala??1,k=(.12+.88*e)*size
   pivo.scale.set(k,(.08+.92*e)*size,k)
   if(temFrutos)frutos.visible=e>=.85
 }
 return {pivo,crescer,vento:t=>{pivo.rotation.z=Math.sin(t*1.4+v*1.7)*.014;pivo.rotation.x=Math.cos(t*1.1+v)*.009}}
}
// Monta um modelo por partes móveis. construir({r,t,parte},p) devolve update, andar ou setProgress; inicio() roda com as malhas prontas.
export function compor(s,g,id,construir,p,{k=1,y=0}={}){
 const partes=[],nova=(pai,x=0,y=0,z=0,ry=0)=>{const o=s.group(pai,x,y,z);o.rotation.y=ry;const m={g:o,t:tecelao(s,o,id)};partes.push(m);return m}
 const raiz=nova(g);raiz.g.scale.setScalar(k);raiz.g.position.y=y
 const {inicio,...vida}=construir({r:raiz.g,t:raiz.t,parte:(x,y,z,pai=raiz.g,ry=0)=>nova(pai,x,y,z,ry)},p)??{}
 const grupos=new Set(partes.map(m=>m.g))
 for(const m of partes){m.t.fim();if(!vida.solto?.includes(m.g))fundirEstatico(m.g,{excluir:grupos,liso:true})}
 delete vida.solto;inicio?.();return vida
}

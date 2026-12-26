// Andares das torres: laje com vão, escada, corredor, porta e apartamento ou escritório.
// Coordenadas em metros, no eixo da torre (6,5 × 6,7). A mesma planta desenha, colide e guia quem anda.
import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
import {room} from './rooms.js'
import {assoalho,ladrilho,forro,rodapes} from './acabamento.js'

const trim=0xfff0d3,wood=0x88462e,iron=0x324452,brass=0xe8a445,ink=0x223846
const LOBBY=2.36,PE=2.8,PISO=.2,LAJE=.14
export const lance={x:-2.6,z:1,largura:1,passo:.2125,degraus:14}
const fimLance=lance.z-lance.passo*lance.degraus
const vao={x0:-3.118,x1:-2.08}
const divisa=-.35,porta={z:2,vao:.98,alto:2.07}

// Todo andar tem 2,8 m de piso a piso; a altura pedida vira um número inteiro de andares.
export const alturaTorre=h=>LOBBY+PE*Math.max(2,Math.round((h-LOBBY)/PE))
export function andares(h){
 if(!(h>=LOBBY+2*PE-1e-6))throw Error('Torre baixa demais para ter andares')
 const n=Math.round((h-LOBBY)/PE),rise=(h-LOBBY)/n
 return {n,rise,niveis:[0,...Array.from({length:n},(_,k)=>LOBBY+PISO+k*rise)]}
}
export const vidros=[5,2,3,3]
export const folga=style=>style===0?.967:.84

// Parede de fachada com aberturas reais atrás dos vidros desenhados por skyline.js.
function casca(s,p,solid,style,h,c){
 const {n,rise}=andares(h),m=vidros[style],step=5.94/m,meio=step*(1-folga(style))/2
 for(let side=0;side<4;side++){
   const a=group(p);a.rotation.y=side*pi/2
   const larga=side%2?6.436:6.5,face=group(a,0,0,(side%2?3.25:3.35)-.066)
   for(let j=0;j<=n;j++){
     const y0=j?LOBBY+(j-.1065)*rise:LOBBY-.02,y1=j<n?LOBBY+(j+.1125)*rise:h
     s.box(face,c,0,(y0+y1)/2,0,larga,y1-y0,.132)
   }
   for(let k=0;k<=m;k++){
     const x0=k?-2.97+k*step-meio:-larga/2,x1=k<m?-2.97+k*step+meio:larga/2
     s.box(face,c,(x0+x1)/2,(LOBBY+h)/2,0,x1-x0,h-LOBBY-.01,.126)
   }
   const w=side%2?.132:6.5,d=side%2?6.436:.132,sinal=side<2?1:-1
   solid('fachada'+side,c,side%2?sinal*3.184:0,(LOBBY+h)/2,side%2?0:sinal*3.284,w,h-LOBBY,d,false)
 }
}
// Forro da laje de cima, com o mesmo recorte do vão da escada.
function forrar(s,p,y){
 const x0=vao.x1+.02
 forro(s,p,(x0+3.13)/2,y,0,3.13-x0,6.44)
 for(const [z0,z1] of [[lance.z+.02,3.22],[-3.22,fimLance-.02]])forro(s,p,(vao.x0+x0)/2,y,(z0+z1)/2,x0-vao.x0,z1-z0)
}
function laje(solid,y){
 const meio=y-LAJE/2
 solid('laje',trim,(vao.x1+3.245)/2,meio,0,3.245-vao.x1,LAJE,6.69)
 for(const [id,z0,z1] of [['laje-frente',lance.z,3.345],['laje-patamar',-3.345,fimLance]])
   solid(id,trim,(vao.x1-3.245)/2,meio,(z0+z1)/2,vao.x1+3.245,LAJE,z1-z0)
}
function escada(s,p,solid,y,sobe,ultimo){
 const r=sobe/lance.degraus,x1=vao.x1-.03
 for(let i=0;i<lance.degraus;i++){
   const topo=y+(i+1)*r,z=lance.z-lance.passo*(i+.5)
   solid('degrau'+i,i%2?0x985739:0xa8623e,lance.x,topo-(r+.06)/2,z,lance.largura,r+.06,lance.passo)
   s.box(p,0xf5c18a,lance.x,topo+.003,z+lance.passo/2-.02,lance.largura-.02,.007,.036)
   if(i%2===0)s.bar(p,iron,[x1,topo,z],[x1,topo+.88,z],.016)
 }
 s.bar(p,wood,[x1,y+r+.88,lance.z-lance.passo/2],[x1,y+sobe+.88,fimLance+lance.passo/2],.036)
 // Guarda do vão no andar de cima; o último andar também fecha a cabeceira.
 const alto=y+sobe,meio=(lance.z+fimLance)/2,comprido=lance.z-fimLance
 solid('guarda',iron,vao.x1+.02,alto+.475,meio,.05,.95,comprido,false)
 s.box(p,wood,vao.x1+.02,alto+.95,meio,.075,.06,comprido)
 for(const u of [.24,.48,.72])s.box(p,iron,vao.x1+.02,alto+u,meio,.022,.022,comprido)
 for(let k=0;k<=5;k++)s.box(p,iron,vao.x1+.02,alto+.47,fimLance+k*comprido/5,.04,.94,.04)
 if(ultimo){
   solid('guarda-fim',iron,(vao.x0+vao.x1)/2,alto+.475,lance.z+.02,vao.x1-vao.x0,.95,.05,false)
   s.box(p,wood,(vao.x0+vao.x1)/2,alto+.95,lance.z+.02,vao.x1-vao.x0,.06,.075)
   for(let k=0;k<=4;k++)s.box(p,iron,vao.x0+.04+k*.24,alto+.47,lance.z+.02,.03,.94,.03)
 }
}
export function elevador(s,p,y,andar){
 const z=-3.218
 s.box(p,0x9b6743,-1.24,y+1.08,z+.03,1.5,2.16,.06)
 for(const a of [-1,1])s.box(p,0x8c9ca5,-1.24+a*.316,y+1,z+.075,.62,2,.04)
 s.box(p,ink,-1.24,y+2.09,z+.075,.42,.12,.04)
 lamp(s.box(p,0xffb347,-1.24+(andar%3-1)*.09,y+2.09,z+.1,.06,.06,.012),0xffb347,.9)
 s.box(p,brass,-.44,y+1.12,z+.02,.07,.19,.03)
}
function corredor(s,p,solid,y,alto,c,aberta,numero){
 const meia=porta.vao/2,fim=porta.z+meia,ini=porta.z-meia
 solid('divisa',trim,divisa,y+alto/2,(-3.218+ini)/2,.1,alto,ini+3.218)
 solid('divisa-frente',trim,divisa,y+alto/2,(fim+3.218)/2,.1,alto,3.218-fim)
 solid('divisa-verga',trim,divisa,y+(alto+porta.alto)/2,porta.z,.1,alto-porta.alto,porta.vao)
 for(const z of [ini,fim])s.box(p,wood,divisa,y+1.035,z,.15,porta.alto,.05)
 s.box(p,wood,divisa,y+porta.alto,porta.z,.15,.06,porta.vao+.05)
 // Dobradiça no batente da frente. Aberta, a folha encosta fora do caminho.
 const folha=group(p,divisa,y,fim-.03)
 folha.name='porta '+numero;folha.rotation.y=aberta?-pi/2:0
 s.box(folha,wood,0,1.02,-(porta.vao-.06)/2,.05,2.03,porta.vao-.06)
 for(const u of [.55,1.45])for(const a of [-1,1])s.box(folha,c,a*.027,u,-(porta.vao-.06)/2,.012,.74,.62)
 for(const a of [-1,1]){
   s.bar(folha,brass,[a*.075,1.02,-porta.vao+.16],[a*.075,1.02,-porta.vao+.29],.013)
   s.bar(folha,brass,[a*.02,1.02,-porta.vao+.16],[a*.075,1.02,-porta.vao+.16],.013)
 }
 if(aberta)solid('folha',wood,divisa+(porta.vao-.06)/2,y+1.02,fim-.03,porta.vao-.06,2.03,.05,false)
 else solid('folha',wood,divisa,y+1.02,porta.z,.05,2.03,porta.vao-.06,false)
 s.box(p,brass,divisa-.056,y+1.62,ini-.24,.012,.12,.2)
 s.box(p,c,-1.23,y+.004,-.5,1.05,.008,4.9)
 for(const x of [-1.72,-.74])s.box(p,brass,x,y+.007,-.5,.03,.01,4.9)
 for(const z of [-1.9,.9])lamp(s.cyl(p,trim,-1.22,y+alto-.02,z,.17,.035,12),0xffdda1,.8)
 s.cyl(p,0xab6644,-2.72,y+.17,2.82,.19,.34,10,1.2)
 for(let i=0;i<6;i++){
   const a=i*pi/3
   s.bar(p,0x398358,[-2.72,y+.32,2.82],[-2.72+.24*Math.cos(a),y+.86+.09*(i%3),2.82+.24*Math.sin(a)],.028,5)
 }
}
function cadeira(s,p,solid,id,c,x,y,z,giro){
 const g=group(p,x,y,z);g.rotation.y=giro
 for(const a of [-1,1])for(const b of [-1,1])s.box(g,wood,a*.18,.22,b*.18,.04,.44,.04)
 s.box(g,c,0,.45,0,.44,.05,.44);s.box(g,wood,0,.74,-.2,.42,.5,.04)
 solid(id,c,x,y+.24,z,.44,.48,.44,false)
}
function frente(s,p,solid,y,alto,style,k,c){
 const escritorio=style===0
 solid('mesa',wood,2.1,y+.37,1.36,1.2,.74,.72,false)
 s.box(p,escritorio?trim:wood,2.1,y+.73,1.36,1.24,.05,.76)
 for(const a of [-1,1])for(const b of [-1,1])s.box(p,escritorio?iron:wood,2.1+a*.55,y+.35,1.36+b*.31,.05,.71,.05)
 if(escritorio){
   for(const a of [-1,1]){
     s.box(p,ink,2.1+a*.29,y+1.03,1.25,.5,.31,.03);s.box(p,0x6fc3d8,2.1+a*.29,y+1.03,1.267,.46,.27,.006)
     s.box(p,ink,2.1+a*.29,y+.81,1.24,.05,.13,.05)
   }
   s.box(p,ink,2.1,y+.765,1.54,.46,.02,.15)
   cadeira(s,p,solid,'cadeira',c,2.1,y,2.02,pi)
 }else{
   cadeira(s,p,solid,'cadeira0',c,2.1,y,2.02,pi);cadeira(s,p,solid,'cadeira1',c,2.1,y,.72,0)
   s.cyl(p,trim,2.1,y+.78,1.36,.17,.05,12,1.25)
   for(let i=0;i<4;i++)s.orb(p,[0xd4472a,0xf5ab39,0x80a741][(k+i)%3],2.1+.09*Math.cos(i*1.6),y+.85,1.36+.09*Math.sin(i*1.6),.06,.06,.06,1)
 }
 // Estante encostada na divisa, com livros de alturas diferentes.
 solid('estante',wood,-.17,y+.9,.72,.26,1.8,1.1,false)
 for(const a of [-1,1])s.box(p,wood,-.17,y+.9,.72+a*.53,.26,1.8,.04)
 s.box(p,wood,-.285,y+.9,.72,.03,1.8,1.04)
 for(let j=0;j<5;j++){
   s.box(p,wood,-.17,y+.03+j*.435,.72,.26,.035,1.04)
   if(j<4)for(let i=0;i<9;i++)if((i+j+k)%5){
     const b=.2+.05*((i*2+j)%4)
     s.box(p,[c,trim,0xe39945,0xb4553d,0x2f7f86][(i+j*2+k)%5],-.15,y+.05+j*.435+b/2,.3+i*.105,.18,b,.075+.012*(i%3))
   }
 }
 lamp(s.cyl(p,trim,1.7,y+alto-.03,1.5,.2,.05,12),0xffe0a8,.85)
 // Cortinas recolhidas nas bordas dos vidros da frente.
 for(const a of [-1,1])for(let i=0;i<3;i++)s.box(p,i%2?trim:c,1.4+a*(1.5-i*.09),y+1.25,3.13+.02*(i%2),.085,2.3,.05)
}
export function pavimentos(s,p,wall,style,h,c,{aberta=()=>true}={}){
 const {n,rise,niveis}=andares(h)
 const por=id=>(part,cor,x,y,z,w,b,d,visivel=true)=>{
   wall(id+'/'+part,x,y-b/2,z,w,d,b)
   if(visivel)return s.box(p,cor,x,y,z,w,b,d)
 }
 casca(s,p,por('casca'),style,h,c)
 for(let k=1;k<=n;k++){
   // O teto do último andar é a cobertura desenhada por crown().
   const y=niveis[k],alto=k<n?rise-LAJE:h-.01-y,id='andar'+k,solid=por(id),tom=[0x247e79,0xc45335,0x41577c,0xc29138][(style+k)%4]
   laje(solid,y)
   if(k===1)forrar(s,p,y-LAJE)
   s.box(p,style===0?0x8d989b:0x7d5231,1.41,y+.002,0,3.4,.004,6.42)
   style===0?ladrilho(s,p,1.41,y+.007,0,3.4,6.42,'azul',.57):assoalho(s,p,1.41,y+.007,0,3.4,6.42,style===2?'clara':'madeira')
   rodapes(s,p,1.42,y,0,3.44,6.44,alto,'e')
   k<n?forrar(s,p,y+alto):forro(s,p,0,y+alto,0,6.26,6.46)
   escada(s,p,por('lance'+k),niveis[k-1],y-niveis[k-1],k===n)
   elevador(s,p,y,k)
   corredor(s,p,solid,y,alto,tom,aberta(id),k+'01')
   // Sofá-cama sob a janela e cozinha na divisa: a planta de rooms.js girada meia-volta.
   const g=group(p,1.409,y,-1.618);g.rotation.y=pi
   room(s,g,(part,cor,x,b,z,w,a,d,visivel=true)=>{
     wall(id+'/'+part,1.409-x,y+b-a/2,-1.618-z,w,d,a)
     if(visivel)return s.box(g,cor,x,b,z,w,a,d)
   },3.638,3.42,alto,style+k,false)
   frente(s,p,solid,y,alto,style,k,tom)
 }
 wall('cobertura',0,h,0,6.5,6.7,.2)
}
// Percurso do centro dos pés: calçada, saguão, lances, corredor e centro de cada apartamento.
export function percursoTorre(h,raio=.28){
 if(!(raio>0&&raio<=.3))throw Error('Raio incompatível com a escada da torre')
 const {n,niveis}=andares(h),pontos=[[0,0,4.1],[0,0,1.62],[-1.3,0,1.62],[lance.x,0,1.62]]
 for(let k=1;k<=n;k++){
   const y=niveis[k-1],r=(niveis[k]-y)/lance.degraus
   for(let i=0;i<lance.degraus;i++){
     const z=lance.z-i*lance.passo+raio+lance.passo*.45+.012
     pontos.push([lance.x,y+i*r,z],[lance.x,y+(i+1)*r,z-lance.passo*.45])
   }
   pontos.push([lance.x,niveis[k],-2.66],[-1.22,niveis[k],-2.66],[-1.22,niveis[k],porta.z],[1.2,niveis[k],porta.z],[1.2,niveis[k],-1.6],
     [1.2,niveis[k],porta.z],[-1.22,niveis[k],porta.z],[-1.22,niveis[k],1.62])
   if(k<n)pontos.push([lance.x,niveis[k],1.62])
 }
 return pontos
}

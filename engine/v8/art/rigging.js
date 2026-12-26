import {V,group,pi,seed} from '../mesh.js'
const suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const UP=V(0,1,0)
// Estica uma peça de altura unitária entre um ponto fixo do cenário e um ponto do corpo ao qual o modelo está preso (attach).
function ligar(o,g,mundo,local){
  g.updateWorldMatrix(true,false)
  const a=g.worldToLocal(V(...mundo)),b=V(...local),d=a.clone().sub(b),l=d.length()
  o.position.copy(b).addScaledVector(d,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(UP,d.normalize())
}
// Elástico de queda: use attach no personagem. topo é o ponto de ancoragem na cena.
export function elastico(s,g,{topo=[0,10,0],preso=[0,.62,-.16]}={}){
  s.cyl(g,0x24303c,0,preso[1],preso[2]+.02,.2,.09,12)
  for(const [r,c] of [[.045,0xf2b632],[.02,0xc4382c]])s.move(s.cyl(g,c,r===.02?.04:0,0,0,r,1,8),o=>ligar(o,g,topo,[r===.02?.04:0,...preso.slice(1)]))
}
// Linga de carga: attach no objeto içado. altura é o alto da carga; topo é a altura do guindaste na cena.
export function eslinga(s,g,{topo=12,altura=1,largura=.55,profundidade=.42}={}){
  const no=[0,altura+.75,0]
  for(const x of [-1,1])for(const z of [-1,1])s.bar(g,0xe0a32c,[x*largura,altura*.98,z*profundidade],no,.022,6)
  s.orb(g,0xd8352a,0,no[1]+.16,0,.13,.2,.13,1)
  s.arc(g,0x3a444e,[[0,no[1]+.02,0],[.09,no[1]-.03,0],[.07,no[1]-.12,0],[-.04,no[1]-.11,0]],.026)
  s.move(s.cyl(g,0x2b343d,0,0,0,.03,1,7),o=>{g.updateWorldMatrix(true,false);const p=g.localToWorld(V(...no));ligar(o,g,[p.x,topo,p.z],[0,no[1]+.3,0])})
}
// Velame de dez gomos com linhas até os ombros: attach no personagem. abre é o instante da abertura.
export function velame(s,g,{abre=.8,raio=2.1,altura=3.5,cores=[0xe94f37,0xfff1d6]}={}){
  const abrir=group(g,0,1.15,-.1),n=10,aneis=[[.12,1],[.5,.93],[.83,.7],[1,.38]]
  for(let i=0;i<n;i++){
    const p=(k,j)=>{const a=j*2*pi/n,[r,y]=aneis[k];return [Math.sin(a)*r*raio,altura-1.15+(y-.38)*raio*.72,Math.cos(a)*r*raio]}
    const v=[]
    for(let k=0;k<3;k++){const a=p(k,i),b=p(k,i+1),c=p(k+1,i),d=p(k+1,i+1);v.push(...a,...c,...d,...a,...d,...b)}
    for(const verso of [0,1])s.surface(abrir,'gomo-'+i+'-'+verso,cores[i%cores.length],verso?v.flatMap((_,q)=>q%9?[]:[...v.slice(q,q+3),...v.slice(q+6,q+9),...v.slice(q+3,q+6)]):v)
    const [x,y,z]=p(3,i);s.bar(abrir,0x4c5866,[x,y,z],[Math.sign(x||1)*.2,.02,0],.012,5)
  }
  s.move(abrir,(o,t)=>{const u=suave((t-abre)/.45),pulso=1+.12*Math.sin((t-abre)*9)*Math.exp(-3*Math.max(0,t-abre));o.visible=u>.01;o.scale.set(Math.max(.02,u*pulso),Math.max(.02,suave((t-abre)/.25)),Math.max(.02,u*pulso))})
}
// Descarga entre a nuvem e a origem do modelo. Cada instante acende por um décimo de segundo.
export function raioCeu(s,g,{instantes=[.5],altura=9,semente=5}={}){
  if(!instantes.length||!instantes.every(t=>Number.isFinite(t)&&t>=0))throw Error('Informe os instantes do raio')
  for(const [k,quando] of instantes.entries()){
    const flash=group(g),r=seed(semente+k),luz={finish8:true,color:0xd6ecff,glow:3.2}
    const pontos=[[0,0,0]];for(let i=1;i<=9;i++)pontos.push([(r()-.5)*1.1*Math.min(1,i/3),altura*i/9,(r()-.5)*.7])
    s.arc(flash,luz,pontos,.055,6)
    for(const i of [4,6,7]){const [x,y,z]=pontos[i],l=r()>.5?1:-1;s.arc(flash,luz,[[x,y,z],[x+l*.6,y-.7,z],[x+l*.85,y-1.5,z+.2]],.028,5)}
    s.orb(flash,{finish8:true,color:0xffffff,glow:4},0,.04,0,.17,.17,.17,1)
    s.move(flash,(o,t)=>{o.visible=t>=quando&&t<quando+.1})
  }
}
// Bola de futebol: esfera clara com os doze pentágonos escuros. Use attach em um objeto para movê-la pelo storyboard.
export function bolaFutebol(s,g,{raio=.13,centro=.13}={}){
  s.orb(g,0xf7f5ee,0,centro,0,raio,raio,raio,2)
  const f=(1+Math.sqrt(5))/2
  for(const a of [-1,1])for(const b of [-f,f])for(const p of [[0,a,b],[a,b,0],[b,0,a]]){
    const d=V(...p).normalize(),o=s.cyl(g,0x20262e,d.x*raio*.965,centro+d.y*raio*.965,d.z*raio*.965,raio*.36,raio*.07,5)
    o.quaternion.setFromUnitVectors(UP,d)
  }
}
// Penhasco em camadas irregulares, com beirada de grama. A origem é a base; o alto fica em `altura`, plano, para receber personagens.
export function penhasco(s,g,{largura=4,altura=6,profundidade=4,semente=3,cores=[0xa5714d,0xb98459,0x93613f,0xc2936a],grama=true}={}){
  if(![largura,altura,profundidade].every(v=>Number.isFinite(v)&&v>.4))throw Error('Penhasco sem medidas válidas')
  const r=seed(semente),n=Math.max(2,Math.round(altura/.85)),topo=grama?.24:0
  for(let i=0;i<n;i++){
    const h=(altura-topo)/n,larg=1.05-.05*i/n,o=s.cyl(g,cores[(i+(r()>.6?1:0))%cores.length],(r()-.5)*.12,h*(i+.5),(r()-.5)*.12,1,h*1.04,9+i%3,.93+r()*.1)
    // Cilindro facetado esticado: 0,707 do lado cobre o retângulo do tampo sem quina reta.
    o.scale.set(largura*.62*(larg+r()*.07),h*1.04,profundidade*.62*(larg+r()*.07));o.rotation.y=r()*.35
  }
  for(let i=0;i<Math.round((largura+profundidade)*1.3);i++){
    const a=r()*2*pi,y=r()*altura*.5,k=.16+r()*.26
    s.orb(g,cores[i%cores.length],Math.sin(a)*largura*.63,y,Math.cos(a)*profundidade*.63,k*1.3,k,k,0).rotation.set(r()*3,r()*3,0)
  }
  if(!grama)return
  const t=s.cyl(g,0x6fae52,0,altura-.12,0,1,.24,11,.97);t.scale.set(largura*.64,.24,profundidade*.64);t.rotation.y=.2
  for(let i=0;i<Math.round(largura*profundidade*1.4);i++){
    const a=r()*2*pi,q=Math.sqrt(r())*.55
    const f=s.cyl(g,i%3?0x5b9a43:0x82bd5d,Math.sin(a)*largura*q,altura+.06,Math.cos(a)*profundidade*q,.03,.16+r()*.1,4,.1);f.rotation.set((r()-.5)*.5,0,(r()-.5)*.5)
  }
}

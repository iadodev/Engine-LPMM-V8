import {guardaCorpo} from './art/arrimo.js'
import {ondas} from './art/mar.js'
import {tunnel as gallery} from './art/roads.js'
import {tree,home,group,seed,pi} from './mesh.js'
import {casa} from './art/dwellings.js'
import {canopy} from './art/forms.js'
// Continuação opcional dos eixos da cidade. O centro do túnel fica livre até a saída norte.
const ivory=0xfff2c8,asphalt=0x43505b,concrete=0xb3aca4,green=0x76a14c,sea=0x288eab
function tunnel(s,g,walls){
  const x=-47,z=-21
  s.box(g,asphalt,x,.081,-12,5.8,.106,87)
  for(let k=-17;k<10;k++)s.box(g,ivory,x,.139,k*3,.082,.016,1.36)
  for(const a of [-1,1]){
    const u=x+3.23*a
    s.box(g,0x68716b,u,2.47,z,.8,5,32)
    s.box(g,0x78634c,x+a*5.32,2.48,z,4.16,5,32)
    walls.push({id:'tunel-'+a,p:[u,2.47,z],size:[.8,5,32],fixed:true})
    s.box(g,ivory,x+2.82*a,1.35,z,.12,.26,32)
    for(let i=0;i<8;i++){
      const h=1.6+Math.sin(i*1.71)*.88
      tree(s,g,x+a*4.85,5.2,z-13+i*3.69,h+1.6)
      s.box(g,0xffc74e,x+2.72*a,.62,z-13+i*3.69,.16,.23,.77)
    }
  }
  s.box(g,concrete,x,4.91,z,14.5,1.16,32)
  s.box(g,green,x,5.56,z,14.6,.38,31.9)
  walls.push({id:'tunel-laje',p:[x,4.91,z],size:[14.5,1.16,32],fixed:true})
  for(let i=0;i<8;i++)s.box(g,ivory,x,4.27,z-14+i*4,2.11,.18,.37)
  for(const end of [-37,-5]){
    for(const sign of [-1,1]){
      s.box(g,concrete,x+sign*3.32,2.3,end,1.04,4.6,.69)
      for(let i=0;i<5;i++)s.box(g,i%2?0x414048:0xffbe16,x+sign*3.32,.42+i*.49,end,.78,.49,.71)
    }
    s.box(g,concrete,x,4.86,end,8.09,1.35,.84)
    s.box(g,0x16745d,x,4.96,end,3.27,.79,.89)
    for(const a of [-1,1])s.bar(g,ivory,[x,4.73,end+.46],[x+.34*a,5.13,end+.46],.073)
  }
}
function overpass(s,g,cinema){
  // Perfil da via transversal por cotas, da rua leste ao cais.
  const points=[[-48,.14],[-30,4.55],[4,4.55],[19,4.55],[35,.14]]
  const x=46
  for(let i=1;i<points.length;i++){
    const [z1,y1]=points[i-1],[z2,y2]=points[i]
    const segment=group(g,x,(y1+y2)/2,(z1+z2)/2)
    segment.rotation.x=-Math.atan2(y2-y1,z2-z1)
    const len=Math.hypot(y2-y1,z2-z1)
    s.box(segment,concrete,0,-.36,0,5.72,.62,len)
    s.box(segment,asphalt,0,-.03,0,5.28,.07,len+.012)
    for(const side of [-1,1]){
      s.box(segment,ivory,2.73*side,.2,0,.19,.55,len+.022)
      if(cinema)guardaCorpo(s,segment,2.73*side,len)
    }
    for(let j=1;j<len-1;j+=3)s.box(segment,ivory,0,.023,j-len/2,.09,.018,1.5)
  }
  for(const z of [-31,-20,-10,1,15,21]){
    s.cyl(g,concrete,x,1.93,z,.6,3.87,10)
    s.box(g,concrete,x,3.54,z,4.7,.55,1.5)
  }
}
// Bairro da outra margem: onze casas com frente para a rua, muros de arrimo no canal e arborização.
function ilha(s,g,walls){
  const chao=.06,cais=[-52.4,3.8,12.2,36.4]
  s.box(g,asphalt,92,.065,-17.2,4.8,.1,45.6)
  for(let k=0;k<14;k++)s.box(g,ivory,92,.121,-37.6+k*3,.09,.014,1.3)
  for(const a of [-1,1])s.box(g,0xc8c0ae,92+a*3.05,.1,-17.2,1.3,.16,45.6)
  s.box(g,0xc8c0ae,90,.1,11.05,29.98,.16,1.3)
  const lotes=[...[-35,-24,-13,-2].flatMap(z=>[[84.6,z,pi/2],[99.4,z,-pi/2]]),...[78,89,100].map(x=>[x,17.2,pi])]
  for(const [i,[x,z,giro]] of lotes.entries()){
    const lote=group(g,x,chao,z),col=[],c=Math.cos(giro),n=Math.sin(giro)
    lote.rotation.y=giro
    casa(s,lote,{estilo:['terrea','sobrado','varanda','garagem','laje','muro'][i*5%6],cor:[0xf2dfb8,0x69ada4,0xd89065,0xe7b955,0x8fb7cf,0xe9e4d8][i*7%6],indice:i%8},col)
    for(const [k,{p:[u,y,v],size}] of col.entries())
      walls.push({id:'cidade-ilha-'+i+'-'+k,p:[x+c*u+n*v,chao+y,z+c*v-n*u],size,yaw:giro,fixed:true})
    canopy(s,lote,-4.9,0,-3.6,3.4+i%3*.7,i%4)
    canopy(s,lote,4.6,0,-5.1,2.7+i%4*.5,(i+2)%4)
  }
  // Arrimo de pedra nas duas margens, interrompido onde a ponte passa.
  for(const [x,a] of [[51.45,1],[68.55,-1]])for(let t=0;t<2;t++){
    const z0=cais[t*2],z1=cais[t*2+1],n=Math.round((z1-z0)/1.6)
    s.box(g,0x9d9786,x-a*.18,-.02,(z0+z1)/2,.62,.62,z1-z0)
    s.box(g,0xd6cdb9,x-a*.18,.33,(z0+z1)/2,.8,.12,z1-z0+.1)
    for(let i=0;i<n;i++)s.orb(g,[0x8f8a7c,0xa7a08f,0x7f7b70][i%3],x+a*(.42+.16*(i%2)),-.02,z0+(i+.5)*(z1-z0)/n,.62+.12*(i%3),.3+.05*(i%2),.74)
  }
  for(let i=0;i<9;i++)canopy(s,g,71.4+(i%2)*1.7,.05,-48+i*5.6,3.2+i%3*.8,i%4)
}
export function coast(s,g,walls,number,cinema=false){
  const r=seed(number||314)
  s.box(g,green,-8,-.82,-31,121,1.5,146)
  s.box(g,sea,0,cinema?-1.161:-.81,52,310,1.44,170)
  s.box(g,sea,60,-.18,-8,17,.4,89)
  if(cinema){
    ondas(s,g,{nome:'rio',x0:51.6,x1:68.4,z0:-52,z1:36,y:.02,altura:.03,malha:1.7,cresce:0,espuma:26,corre:[.05,.3]})
  }
  s.box(g,green,86,-.35,-6,38,.8,88)
  for(let i=0;i<13;i++){
    const x=75+r()*22,z=-25+r()*52,h=2+r()*4
    if(cinema)continue
    home(s,g,x,.07,z,3.76,h,3.58,[ivory,0x69ada4,0xd89065][i%3])
    tree(s,g,x+2.43,.02,z,3.2)
  }
  if(cinema)ilha(s,g,walls)
  for(let i=0;i<46;i++){
    const x=-80+i*3.95,z=-69-r()*25,h=8+r()*19
    s.orb(g,[0x527e63,0x588674,0x649667][i%3],x,-1,z,14+r()*9,h,18,1)
  }
  if(!cinema){
  for(let i=0;i<92;i++){
    const x=r()*118-59,z=50+r()*32
    s.box(g,0x85dcd7,x,.136,z,1+r()*3,.022,.084)
  }
  for(let i=-5;i<=5;i++){
    const a=group(g,8*i,0,43.52)
    s.cyl(a,0x947448,0,1.95,0,.143,4,7,.68)
    for(let k=0;k<7;k++){
      const leaf=group(a,0,3.89,0)
      leaf.rotation.y=k*6.283/7
      s.orb(leaf,k%2?0x417d43:0x579a43,0,.04,.62,.31,.145,.98,1).rotation.x=.26
    }
  }
  for(const [x,z] of [[17,74],[-26,56],[-39,66]]){
    const boat=group(g,x,.21,z)
    s.orb(boat,ivory,0,0,0,2.63,.57,.99,1)
    s.cyl(boat,concrete,0,2,0,.059,4)
    s.surface(boat,'vela',ivory,[0,.46,.04,1.98,.46,.04,0,3.93,.04,0,3.93,.04,1.98,.46,.04,0,.46,.04])
    s.move(boat,(b,t)=>{b.rotation.x=.08*Math.sin(t*1.63+x);b.position.x=x+t*.58})
  }
  }
  for(const sign of [-1,1]){
    const ramp=group(g,60+19*sign,.52,8)
    ramp.rotation.z=-sign*Math.atan(1.02/8)
    s.box(ramp,asphalt,0,0,0,Math.hypot(8,1.02),.2,5)
    for(const dz of [-2.42,2.42])s.box(ramp,ivory,0,.24,dz,8.06,.36,.14)
    if(cinema){const q=group(ramp,0,-.055,0);q.rotation.y=pi/2;for(const lado of [-1,1])guardaCorpo(s,q,2.42*lado,8.06)}
    for(const dx of [-3,0,3])s.box(ramp,ivory,dx,.115,0,1.2,.016,.08)
  }
  s.box(g,asphalt,92,.065,8,18,.1,4.8)
  if(cinema)gallery(s,g,walls)
  else tunnel(s,g,walls)
  overpass(s,g,cinema)
}

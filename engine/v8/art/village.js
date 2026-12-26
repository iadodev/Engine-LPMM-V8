import {domestic} from './domestic.js'
import {loftDetails,loftStructure} from './loft.js'
import {group,pi,seed} from '../mesh.js'
import {loft,palm} from './forms.js'
import {section} from '../sets/geometry.js'
const linen=0xffedcd,stone=0x786f65,wood=0x814831,navy=0x203e50,slate=0x3d6166
const paint=[0xffda91,0xdb8172,0xffefce,0x68b8b6,0xe2ac6d,0xf4d4ae,0x99c7ce]
const tile=[0xab4732,0xb15e3e,0x594941,0xc9663f,0x994633]
const trim=[0x116b76,0x275675,0x98492e,0x327059]
const sides=[-1,1],level=3.05
// O caixilho ocupa um vão da parede. A folha, o vidro e a moldura não dividem faces.
function bay(s,g,x,y,width,door,c,accent,open,flush=false){
  const unit=group(g,x,y,2.36),w=door?1.08:1.16,h=door?2.21:1.34,b=door?0:.87
  const edge=(width-w)/2
  for(const a of sides)s.box(unit,c,a*(w+edge)/2,level/2,0,edge,level,.28)
  if(b)s.box(unit,c,0,b/2,0,w,b,.28)
  s.box(unit,c,0,(level+b+h)/2,0,w,level-b-h,.28)
  if(door){
    const pivot=group(unit,-.54,0,.001)
    pivot.rotation.y=open?1.43:0
    s.box(pivot,accent,.54,1.105,0,1.08,2.21,.11)
    for(const k of [.55,1.55])s.box(pivot,wood,.54,k,.087,.78,.75,.074)
    s.orb(pivot,0xf3b346,.92,1.11,.19,.067)
    if(!flush)s.box(unit,stone,0,.085,.361,1.52,.17,.49)
  }else{
    s.box(unit,navy,0,1.54,.001,w,h,.09)
    s.box(unit,0x51808c,0,1.79,.073,1.02,.69,.058)
    s.box(unit,linen,0,1.54,.116,.079,h,.067)
    s.box(unit,linen,0,.814,.21,w+.31,.14,.43)
    for(const a of sides)s.box(unit,accent,.77*a,1.54,.209,.36,1.38,.138)
  }
  s.box(unit,linen,0,b+h+.061,.143,w+.24,.138,.19)
}
function cap(s,g,height,w,c,kind){
  const roof=group(g,0,height,0)
  s.box(roof,linen,0,.076,0,w+.31,.152,5.26)
  const along=kind===1
  if(along)roof.rotation.y=pi/2
  const width=along?5:w,d=along?w:5
  if(kind===2){
    const ring=(x,z,y)=>[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]]
    loft(s,roof,'telhado de quatro águas',c,[ring(w/2+.35,2.81,.156),ring(.94,.047,1.62)])
    s.box(roof,c,0,1.627,0,2.013,.141,.16)
  }else{
    section(s,roof,[[-width/2,.152],[width/2,.152],[0,1.488]],d,linen)
    const slope=Math.atan2(1.336,width/2)
    for(const a of sides){
      const r=width/2+.344
      s.box(roof,c,a*r/2,1.533-Math.tan(slope)*r/2,0,r/Math.cos(slope),.178,d+.71).rotation.z=-a*slope
    }
    s.box(roof,c,0,1.612,0,.25,.15,d+.74)
  }
  s.box(roof,linen,-1.58,1.296,-1.13,.56,1.62,.62)
  s.box(roof,c,-1.58,2.188,-1.13,.716,.166,.784)
}
function veranda(s,g,w){
  s.box(g,wood,0,level,3.033,w-.34,.186,1.37)
  for(let k=-4;k<=4;k++)s.box(g,slate,k*(w-.54)/8,level+.535,3.611,.086,1.04,.099)
  for(const a of sides){
    s.box(g,slate,a*(w-.54)/2,level+1.04,3.066,.11,.122,1.235)
    s.box(g,wood,a*(w-.79)/2,level/2,3.485,.17,level,.17)
  }
  s.box(g,slate,0,level+1.04,3.63,w-.38,.122,.149)
}
function furnish(s,g,upper,variant){
  domestic(s,g,upper,variant)
  const sofa=upper?group(g,-.71,-.152,-1.406):group(g,0,-.152,0),table=upper?group(g,2.941,-.152,2.061):group(g,0,-.152,0)
  if(upper){
    sofa.rotation.y=table.rotation.y=pi/2
    loftDetails(s,g)
  }else s.box(g,0xc08858,0,-.076,0,5.44,.152,4.44)
  s.box(sofa,0xd78355,-1.83,.49,-1.39,1.75,.66,1.06)
  s.box(sofa,0xb3543e,-1.83,.939,-1.79,1.84,.78,.34)
  s.box(sofa,linen,-1.426,.971,-1.371,.586,.526,.275).rotation.z=.2
  s.box(table,wood,1.65,.891,-.877,1.85,.145,1.137)
  for(const a of sides)for(const b of sides)s.box(table,wood,1.65+a*.75,.483,-.877+b*.42,.11,.682,.11)
  s.cyl(table,slate,1.98,1.18,-.95,.17,.456,8,.68)
  s.box(g,0x429798,0,.015,.4,2.21,.03,1.77)
  if(upper)return
  s.box(g,wood,0,1.74,-2.16,1.61,1.23,.124)
  s.box(g,0x71b3bd,0,1.74,-2.076,1.38,1,.055)
  s.orb(g,0xffba54,.339,1.912,-2.023,.178,.178,.037,1)
}
export function coastHouse(s,g,{variant=0,floors=1,open=false,balconyOpen=false,interior=true}={}){
  if(![1,2].includes(floors)||!Number.isSafeInteger(variant)||variant<0)throw Error('Variante ou pavimentos inválidos')
  const c=paint[variant%7],accent=trim[variant%4],w=6,h=level*floors
  if(interior)s.box(g,stone,0,-.256,0,w+.14,.208,5.11)
  else s.box(g,stone,0,-.18,0,w+.14,.36,5.11)
  for(let i=0;i<floors;i++){
    const y=i*level
    for(let k=-1;k<=1;k++)bay(s,g,k*2,y,2,k===0,c,accent,i?balconyOpen:open,interior)
    s.box(g,c,0,y+level/2,-2.36,w,level,.28)
    for(const a of sides){
      const side=group(g,.5*a,y,0)
      side.rotation.y=a*pi/2
      bay(s,side,0,0,4.44,false,c,accent,false)
    }
    if(i&&!interior)s.box(g,linen,0,y-.091,0,w+.15,.18,5.139)
  }
  if(floors===2)veranda(s,g,w)
  if(variant%2===0){
    const canopy=group(g,0,2.639,3.066)
    canopy.rotation.x=.278
    for(let i=-3;i<=3;i++)s.box(canopy,i%2?accent:linen,i*.32,0,0,.32,.134,1.39)
  }
  cap(s,g,h,w,tile[variant%5],variant%3)
  if(interior)furnish(s,g,floors===2,variant)
}
function chapel(s,g){
  const white=0xffefd3
  s.box(g,white,0,2,0,5,4,6)
  section(s,g,[[-2.5,4],[2.5,4],[0,5.42]],6,white)
  for(const a of sides)s.box(g,0x9f503a,a*1.425,4.711,0,3.32,.231,6.4).rotation.z=-a*.516
  s.box(g,0x21465b,0,1.28,3.09,1.87,2.56,.194)
  s.cyl(g,0x21465b,0,2.561,3.092,.934,.194,16).rotation.x=pi/2
  const tower=group(g,-3.44,0,1.21)
  s.box(tower,white,0,3.234,0,2.68,6.468,2.72)
  for(const a of sides)for(const b of sides)s.box(tower,white,a*1.051,7.375,b*1.051,.55,1.85,.55)
  for(const h of [6.46,8.31])s.box(tower,0xeab96c,0,h,0,3.06,.36,3.06)
  s.cyl(tower,0xb67b33,0,7.46,0,.636,1.053,9,.58)
  s.cyl(tower,0x215665,0,9.71,0,2.285,2.541,4,.048).rotation.y=pi/4
  s.box(tower,wood,0,11.381,0,.152,1.263,.146)
  s.box(tower,wood,0,11.571,0,.861,.151,.143)
}

// Polígono convexo em sentido horário visto de cima. O topo é plano até a borda.
function shore(s,g,r){
  const outline=[[-23,5],[-20,9],[-14,10.5],[13,10.5],[20,9],[24,4],[24,-7],[18,-13],[1,-15],[-18,-13],[-24,-6]]
  const ring=(scale,y,noise=0)=>outline.map(([x,z])=>[x*scale+noise*(r()-.5),y,z*scale+noise*(r()-.5)])
  const sand=ring(1.06,.49),turf=ring(1,1.48)
  loft(s,g,'praia',0xe2bf81,[ring(1.21,-.3,2.7),sand],{cap:false})
  loft(s,g,'barranco',0x887159,[sand,turf],{cap:false})
  const top=[]
  for(let i=0;i<turf.length;i++)top.push(0,1.48,0,...turf[i],...turf[(i+1)%turf.length])
  s.surface(g,'gramado costeiro',0x749c4d,top)
  for(let i=0;i<28;i++){
    const a=pi*2*i/28
    if(Math.cos(a)>.55)continue
    s.orb(g,i%2?0x707575:0x84786b,25.78*Math.sin(a),-.23,13.931*Math.cos(a),1+r()*2,1+r()*2,1+r()*2)
  }
}
function promenade(s,g,stair){
  // Passeio contínuo entre a escada, os portões laterais e o cais.
  s.box(g,0xeacb96,0,1.462,8.157,35.45,.154,1.784)
  s.box(g,0xd5b88d,stair,1.466,4.54,2.46,.112,5.69)
  s.box(g,0xd5b88d,0,3.735,-3.201,27,.096,1.39)
  for(const a of sides){
    const x=stair+a*1.112
    for(let j=0;j<=12;j+=3){
      const top=1.48+2.262*(13-j)/13
      s.box(g,slate,x,top+.414,-2.371+j*.31,.108,.878,.109)
    }
    s.bar(g,wood,[x,4.61,-2.389],[x,2.465,1.439],.081)
    for(const k of [4.25,13.434]){
      const pole=group(g,k*a,1.54,9.192)
      s.cyl(pole,navy,0,1.32,0,.084,2.64,7,.8)
      s.cyl(pole,navy,0,.31,0,.176,.62,7,.71)
      s.cyl(pole,0xffdc85,0,2.89,0,.186,.559,4,1.48)
      s.cyl(pole,navy,0,3.281,0,.415,.265,4,.202)
    }
    for(let i=0;i<3;i++){
      const x=a*(.63+i*.706)-stair*.36
      s.box(g,wood,x,1.988,10.138,.668,.11,.666)
      s.box(g,wood,x,2.363,9.836,.668,.53,.11)
      s.box(g,navy,x,1.752,10.054,.175,.474,.217)
    }
  }
}
function garden(s,g,x){
  for(const a of sides){
    const hedge=group(g,x+a*2.269,1.48,6.393)
    s.box(hedge,0xceaa82,0,.162,0,2.47,.324,.697)
    for(let k=-2;k<=2;k++){
      const h=.36+.091*Math.cos(x*7+k)
      s.orb(hedge,k%2?0x578039:0x387147,k*.465,.441,0,.393,h,.387)
      s.orb(hedge,a===1?0xe66155:0xf4bd43,k*.465,.399+h,.143,.138,.136,.151)
    }
  }
}
function quay(s,g,x){
  s.box(g,stone,0,.548,10.37,28.96,1.785,1.16)
  s.box(g,0xeacb96,0,1.454,10.044,29,.17,1.99)
  for(let j=-7;j<=7;j++)s.box(g,j%2?0xaea391:0xbfb8a6,j*1.92,1.384,10.89,1.86,.281,.598)
  const dock=group(g,x,0,11.062)
  s.box(dock,wood,0,1.289,4,2.424,.321,8.34)
  for(let i=0;i<4;i++)for(const a of sides){
    s.cyl(dock,0x57382d,a*1.199,.89,.94+2.345*i,.167,2.62,7)
    s.cyl(dock,linen,a*1.199,2.07,.94+2.345*i,.18,.17,7)
  }
  const boat=group(dock,2.841,0,4.935)
  const waterline=(y,w,d)=>[[0,y,d],[w,y,d*.52],[w,y,-d*.74],[.68*w,y,-d],[-.68*w,y,-d],[-w,y,-d*.74],[-w,y,d*.52]]
  loft(s,boat,'bote',0x116287,[waterline(-.3,.65,2.43),waterline(.731,1.08,2.92)])
  loft(s,boat,'borda',linen,[waterline(.735,1.1,2.95),waterline(.91,1.114,2.974)])
  s.box(boat,navy,0,.928,-.209,1.672,.071,3.585)
  for(const z of [-1.18,.722])s.box(boat,wood,0,1.016,z,1.92,.116,.39)
}
// O gerador visual e a física compartilham a mesma lista de endereços.
function dwellings(s,g,variant,interior,open,balconyOpen){
  const houses=[]
  function place(node,address,style,floors){
    const active=value=>value===true||Array.isArray(value)&&value.includes(address)
    const opts={variant:style,floors,interior:active(interior),open:active(open),balconyOpen:active(balconyOpen)}
    if(opts.interior)node.position.y+=address.startsWith('mar')?.044:.042
    node.name=address
    coastHouse(s,node,opts)
    houses.push({address,position:node.position.toArray(),yaw:node.rotation.y,opts})
  }
  function finish(){
    for(const value of [interior,open,balconyOpen]){
      if(typeof value==='boolean')continue
      if(!Array.isArray(value)||value.some(id=>!houses.some(h=>h.address===id)))throw Error('Endereço inválido na vila '+value)
    }
    return {houses}
  }
  return {place,finish}
}
export function villageWalls(id,at,yaw,scale,houses){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const position=([x,y,z])=>[at[0]+scale*(x*c+z*s),at[1]+scale*y,at[2]+scale*(z*c-x*s)]
  const walls=houses.flatMap(h=>coastWalls(id+'/'+h.address,position(h.position),yaw+h.yaw,scale,h.opts))
  const add=(name,p,size)=>walls.push({id:id+'/'+name,p:position(p),size:size.map(n=>n*scale),yaw,fixed:true})
  add('cais',[0,1.374,4.75],[36,.3,11.5])
  add('alto',[0,3.634,-6.925],[36,.3,8.835])
  const stair=houses.some(h=>h.address==='mar1')?7.93:-7.93
  for(let i=0;i<13;i++){
    const rise=2.26*(13-i)/13
    add('escada'+i,[stair,1.524+rise/2,-2.371+i*.31],[2.45,rise,.31])
  }
  for(const h of houses)if(h.address.startsWith('mar')){
    for(const side of sides)add(h.address+'/canteiro'+side,[h.position[0]+side*2.269,1.88,6.393],[2.47,.8,.697])
  }
  if(!houses.some(h=>h.address==='alto2'))add('capela',[0,5.742,-7.031],[5,4,6])
  return walls
}
export function fishingVillage(s,g,{variant=0,interior=true,open=false,balconyOpen=false}={}){
  const homes=dwellings(s,g,variant,interior,open,balconyOpen)
  const r=seed(702+variant)
  shore(s,g,r)
  const jetty=variant%2?9:-8
  quay(s,g,jetty)
  promenade(s,g,variant%2?-7.93:7.93)
  // A frente das casas fica livre para o passeio. As encostas começam atrás da segunda rua.
  for(let i=-2;i<=2;i++){
    if(i===(variant%2?-1:1))continue
    const house=group(g,i*7.93,1.48,1.14+r()*.78)
    house.rotation.y=(r()-.5)*.175
    homes.place(house,'mar'+(i+2),5+variant*7+i,(variant+i+2)%3===1?2:1)
    garden(s,g,i*7.93)
    s.box(g,0xd5b88d,i*7.93,1.475,5.412,1.76,.11,3.783)
  }
  s.box(g,0x8b8070,0,2.55,-6.924,36,2.14,8.835)
  s.box(g,0x93a456,0,3.681,-6.924,36.087,.122,8.934)
  for(let i=-1;i<=1;i++){
    const p=group(g,i*10,3.742,-7.031)
    if(!i&&variant%2===0)chapel(s,p)
    else homes.place(p,'alto'+(i+2),11+variant*5+i,i===1?2:1)
  }
  for(let k=0;k<13;k++)s.box(g,0xd1bc9f,variant%2?-7.93:7.93,1.477+1.129*(13-k)/13,-2.371+k*.31,2.45,2.258*(13-k)/13,.31)
  for(const x of [-19.91,variant%2?11.82:-11.82,19.91])palm(s,g,x,1.48,4.779,6.21+r()*2.22)
  for(let i=0;i<5;i++){
    const x=-15+7.68*i
    s.orb(g,0x476e52,x,1.09,-15.633,6.2,3.02+r()*6.2,5.77,1)
    for(let j=0;j<5;j++)s.orb(g,j%2?0x31654b:0x60883e,x+1.43*(j-2),2.78+r()*1.91,-12.33+1.08*Math.sin(i+j),1.64,1.96+r()*1.91,1.224,1)
  }
  return homes.finish()
}
export function archipelago(s,g){
  for(const [index,x] of [-122,-52,15,82,149].entries()){
    const base=group(g,x,0,[-61,-55,-63,-56,-68][index])
    base.rotation.y=[.208,.098,-.154,.289,-.36][index]
    if(index===0||index===4){
      const r=seed(index+36)
      shore(s,base,r)
      for(let j=-3;j<=3;j++){
        s.orb(base,0x376f59,j*5,1,-4,6.67,2+r()*9,5.36,1)
        palm(s,base,j*5,1.48,4+r()*2,4+r()*4)
      }
    }else fishingVillage(s,base,{variant:index})
  }
}

// Colisores da casa no referencial da cena. A frente local é +Z.
export function coastWalls(id,at,yaw,scale,{floors=1,open=false,balconyOpen=false,interior=true}={}){
  const walls=[],h=floors*level,c=Math.cos(yaw),s=Math.sin(yaw)
  function add(name,x,y,z,w,height,d,angle=0){
    walls.push({id:id+'/'+name,fixed:true,yaw:yaw+angle,
      p:[at[0]+scale*(x*c+z*s),at[1]+scale*y,at[2]+scale*(z*c-x*s)],
      size:[w*scale,height*scale,d*scale]})
  }
  for(const a of sides){
    add('lateral'+a,2.86*a,h/2,0,.28,h,4.44)
    add('fachada'+a,1.77*a,h/2,2.36,2.46,h,.28)
    if(floors===2)add('pilar'+a,2.605*a,level/2,3.485,.17,level,.17)
  }
  add('fundos',0,h/2,-2.36,6,h,.28)
  add('verga',0,(level+2.21)/2,2.36,1.08,level-2.21,.28)
  const a=open?1.43:0
  add('porta',-.54+.54*Math.cos(a),1.105,2.361-.54*Math.sin(a),1.08,2.21,.166,a)
  add('teto',0,h+.076,0,6.31,.152,5.26)
  if(floors===2){
    const b=balconyOpen?1.43:0
    add('porta superior',-.54+.54*Math.cos(b),level+1.105,2.361-.54*Math.sin(b),1.08,2.21,.166,b)
    add('verga superior',0,level+(level+2.21)/2,2.36,1.08,level-2.21,.28)
    if(interior)loftStructure(add)
    else add('laje',0,level-.091,0,6.15,.18,5.139)
    add('guarda da varanda',0,level+.56,3.611,5.57,1.04,.149)
    for(const side of sides)add('guarda lateral'+side,side*2.73,level+.56,3.066,.11,1.04,1.235)
    add('sacada',0,level,3.033,5.66,.186,1.37)
  }
  if(interior&&floors===1){
    add('piso',0,-.076,0,5.44,.152,4.44)
    add('estante',2.564,1.55,-1.973,.273,1.34,.438)
    add('sofa',-1.83,.586,-1.47,1.84,1.172,1.19)
    add('mesa',1.65,.406,-.877,1.85,.812,1.137)
  }
  return walls
}

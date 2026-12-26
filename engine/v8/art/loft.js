// As peças maciças alimentam tanto o desenho quanto os colisores da casa.
const h=3.05, bottom=0, top=h+.093, steps=16, run=3.4, depth=run/steps, rise=(top-bottom)/steps
const cedar=0x975535, cream=0xffedcd, teal=0x126472, brass=0xf5b653, ink=0x273f52
export function loftStructure(add){
  // Vão no fundo, com patamar livre nas duas extremidades.
  add('piso',0,-.076,0,5.44,.152,4.44,0,0xbc855d)
  const slab=(name,x,z,w,d)=>add(name,x,top-.128,z,w,.256,d,0,cream)
  slab('laje',0,.574,6.15,3.548)
  for(const a of [-1,1])slab('patamar'+a,2.3875*a,-1.885,1.375,1.37)
  slab('fundo da laje',0,-2.412,3.4,.316)
  for(let i=0;i<steps;i++){
    const height=(i+1)*rise
    add('degrau'+i,-1.7+depth*(i+.5),bottom+height/2,-1.71,depth,height,1.018,0,i%2?0x985739:0xa8623e)
  }
  add('estante',.49,.404,-1.061,2.15,.808,.296,0,null)
  add('guarda superior',0,top+.475,-1.153,3.48,.95,.077,0,null)
  add('sofá',-2.10,.587,.424,1.12,1.174,1.85,0,null)
  add('mesa',2.064,.406,.411,1.151,.812,1.85,0,null)
  add('cama',-1.607,top+.251,.632,1.53,.502,2.066,0,cedar)
  add('cabeceira',-1.607,top+.556,-.432,1.588,1.112,.113,0,teal)
  add('criado',-.478,top+.333,-.123,.556,.666,.595,0,cedar)
  add('escrivaninha',2.214,top+.394,.42,.746,.788,1.868,0,null)
  add('banco',1.397,top+.23,.474,.533,.46,.53,0,null)
}
// Trajeto local, em metros, para centro dos pés. Antecipação pela meia largura do corpo.
export function stairRoute(radius=.28){
  if(!Number.isFinite(radius)||radius<0||radius>.395)throw Error('Raio incompatível com a escada')
  const points=[[-2.2,bottom,-1.71]]
  for(let i=0;i<steps;i++){
    const x=-1.7+i*depth-radius-depth*.45-.012
    points.push([x,bottom+i*rise,-1.71],[x+depth*.45,bottom+(i+1)*rise,-1.71])
  }
  points.push([2.2,top,-1.71],[2.2,top,-.819],[.48,top,-.819],[.48,top,1.51])
  return points
}
export function loftDetails(s,g){
  const box=(c,x,y,z,w,b,d)=>s.box(g,c,x,top+y,z,w,b,d)
  const soft=(c,x,y,z,w,b,d,r=.04)=>s.rounded(g,c,x,top+y,z,w,b,d,r)
  loftStructure((name,x,y,z,w,b,d,angle,color)=>{
    if(color!=null)s.box(g,color,x,y,z,w,b,d).name=name
  })
  for(let i=0;i<=steps;i++){
    const x=-1.7+i*depth,y=bottom+i*rise
    if(i%2===0){
      s.bar(g,ink,[x,y,-1.25],[x,y+.934,-1.25],.026)
      box(ink,x,.481,-1.153,.045,.962,.045)
    }
    if(i<steps)s.box(g,0xf5c18a,x+.019,y+rise+.003,-1.71,.038,.007,1.014)
  }
  s.bar(g,cedar,[-1.7,bottom+.934,-1.25],[1.7,top+.934,-1.25],.046)
  box(cedar,0,.961,-1.153,3.51,.079,.096)
  for(const y of [.24,.49,.74])box(ink,0,y,-1.153,3.4,.022,.024)
  // Nichos rasos com livros sob a escada e moldura no vão.
  for(let i=0;i<3;i++){
    const x=-.225+.714*i
    s.box(g,cedar,x,.403,-1.117,.691,.727,.146)
    s.box(g,ink,x,.42,-1.033,.598,.588,.033)
    for(let j=0;j<6;j++){
      const height=.29+.097*((i+2*j)%3)
      s.box(g,[cream,teal,0xe39945,0xb4553d][(i+j)%4],x-.239+.094*j,.142+height/2,-.983,.086,height,.131)
    }
    s.box(g,0xd59051,x,.768,-1.081,.715,.075,.312)
  }
  for(const a of [-1,1])s.box(g,cedar,a*1.713,top-.132,-1.709,.058,.261,1.022)
  // Gravura do litoral no alto do vão.
  box(cedar,-.39,1.274,-2.185,1.873,1.114,.065)
  box(cream,-.39,1.274,-2.144,1.772,1.012,.03)
  box(0x65aaba,-.39,1.284,-2.121,1.643,.887,.018)
  s.orb(g,brass,-.074,top+1.425,-2.101,.166,.166,.014,1)
  box(teal,-.39,1.016,-2.092,1.643,.35,.016)
  for(let j=0;j<4;j++)box(cream,-.421+j*.124,1.134-j*.067,-2.079,.23+j*.036,.015,.011)
  // Colcha com dobras, travesseiros, tapete de tear e luminária de leitura.
  soft(cream,-1.607,.594,.632,1.58,.194,2.07,.08)
  soft(0x25969b,-1.607,.718,.943,1.633,.092,1.473)
  soft(teal,-1.607,.784,.344,1.644,.07,.274,.03)
  for(const a of [-1,1])soft(cream,-1.607+a*.373,.783,-.085,.679,.193,.416,.09).rotation.x=-.21
  for(const z of [1.38,1.492])box(cream,-1.607,.767,z,1.537,.009,.037)
  box(0xd88350,-.478,.47,.181,.504,.25,.035)
  s.orb(g,brass,-.478,top+.47,.227,.045)
  s.cyl(g,ink,-.478,top+.71,-.123,.138,.082)
  s.cyl(g,brass,-.478,top+.88,-.123,.027,.32)
  s.cyl(g,0xffc563,-.478,top+1.101,-.123,.205,.262,10,.59)
  box(0xd47146,.29,.012,1.07,1.708,.024,1.671)
  for(const a of [-1,1])for(const v of [.637,.711])box(cream,.29,.026,1.07+a*v,1.61,.006,.026)
  box(cedar,2.214,.73,.42,.746,.116,1.868)
  for(const a of [-1,1]){
    box(cedar,2.214,.34,.42+a*.849,.692,.68,.087)
    for(const b of [-1,1])box(ink,1.397+a*.187,.201,.474+b*.184,.052,.402,.052)
  }
  soft(teal,1.397,.421,.474,.533,.097,.53)
  for(let j=0;j<4;j++)box([ink,teal,cream,0xb85538][j],2.24,.825+j*.074,1.04,.44,.073,.303).rotation.y=j*.086
  box(cream,2.19,.799,.328,.501,.021,.423)
  box(ink,2.19,.812,.328,.458,.008,.009)
  s.cyl(g,teal,2.28,top+.913,-.25,.108,.25,9,.85)
  for(let i=0;i<7;i++)s.orb(g,i%2?0x579349:0x326b52,2.28+.09*Math.cos(i*2.4),top+1.118,-.25+.09*Math.sin(i*2.4),.063,.178,.065).rotation.z=.49*Math.cos(i*2.4)
  for(const a of [-1,1]){
    // Cortinas e moldura interna da janela lateral.
    box(cedar,a*2.605,2.361,0,.074,.064,1.78)
    for(const b of [-1,1])for(let j=0;j<4;j++)box(j%2?0xf1b069:0xffd390,a*(2.59+.027*(j%2)),1.528,b*(.568+j*.079),.072,1.61,.079)
    box(cream,a*2.697,1.54,0,.044,1.33,.06)
    box(cream,a*2.697,1.54,0,.044,.053,1.11)
  }
}

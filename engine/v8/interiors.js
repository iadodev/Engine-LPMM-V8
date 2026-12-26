import {frenteBalcao} from './art/comercio.js'
import {forro,ladrilho} from './art/acabamento.js'
import {product} from './art/pantry.js'
import {groceries} from './art/market.js'
import {boutique,services} from './art/commerce.js'
import {porDentro} from './art/loja.js'
import {group,seed,pi} from './mesh.js'
const paint=0xe6e7de,ink=0x253447,frame=0x445668
// Um mesmo deslocamento com aceleração e frenagem governa a folha e o colisor.
export function opening(t,delay,duration){
  if(![t,delay,duration].every(Number.isFinite)||duration<=0)throw Error('Tempo de porta inválido')
  const u=Math.max(0,Math.min(1,(t-delay)/duration))
  return u*u*(3-2*u)
}
export function storefront(s,g,name,color,h,config){
  const {origin:[ox,oy,oz],walls,id,delay=.45,duration=.65}=config
  const {box,cyl,orb}=s,r=seed(370)
  const clinic=name==='FARMACIA',mall=name==='SHOPPING'
  function obstacle(label,x,y,z,w,a,d){
    walls.push({id:id+'-'+label,p:[ox+x,oy+y,oz+z],size:[w,a,d],fixed:true})
  }
  function solid(label,c,x,y,z,w,a,d){
    box(g,c,x,y,z,w,a,d)
    obstacle(label,x,y,z,w,a,d)
  }
  solid('fundo',paint,0,h/2,-3.94,11,h,.12)
  box(g,paint,0,h-.08,0,11,.16,8)
  if(config.cinema)forro(s,g,0,h-.16,0,10.74,7.8)
  box(g,0x969894,0,-.026,0,11,.045,8)
  if(config.cinema)ladrilho(s,g,0,.008,0,11,8,'cinza',1)
  else for(let j=-5;j<=5;j++)for(let k=0;k<8;k++)box(g,(j+k)%2?0xc5c8c6:0xd6d8d1,j,0,k-3.5,.974,.016,.974)
  for(const a of [-1,1]){
    solid('lateral'+a,paint,a*5.436,h/2,0,.128,h,8)
    obstacle('vitrine'+a,a*3.346,1.48,4.087,4.322,2.96,.189)
    if(!mall||!config.cinema)obstacle('jardim'+a,a*2.89,.51,4.73,2.7,1.023,1.15)
    box(g,0x80bfce,a*3.32,h*.45,4.073,4.19,.88*h,.061,config.cinema?.105:.29)
    for(let k=0;k<=3;k++)if(!mall||!config.cinema||k===0||k===3)box(g,frame,a*(1.229+k*1.277),h*.45,4.1,.068,.896*h,.15)
    for(let j=0;j<3;j++)box(g,0xffedbf,a*2.311,h-.204,j*2.53-2.56,2.13,.12,.32)
    const leaf=group(g)
    leaf.name=id+'-porta'+a
    box(leaf,0x70bcd4,0,1.3,0,1.189,2.554,.068,.42)
    for(const sign of [-1,1]){
      box(leaf,frame,sign*.578,1.299,0,.052,2.599,.115)
      box(leaf,frame,0,1.299+sign*1.252,0,1.189,.083,.118)
    }
    box(leaf,color,0,1.251,0,1.192,.129,.079)
    box(leaf,paint,-a*.437,1.144,.084,.04,.492,.046)
    const x=t=>a*(.606+1.209*opening(t,delay,duration))
    const path=t=>[ox+x(t),oy+1.3,oz+4.256]
    s.move(leaf,(o,t)=>o.position.set(x(t),0,4.256))
    walls.push({id:leaf.name,p:path(0),size:[1.208,2.6,.224],path,kinematic:true})
  }
  box(g,frame,0,2.658,4.226,4.837,.135,.216)
  box(g,ink,0,2.628,4.364,.367,.131,.125)
  box(g,0x2dd998,0,2.639,4.435,.198,.042,.023)
  box(g,0x8bb7ca,0,(h+2.669)*.5,4.074,2.423,h-2.669,.064,.32)
  obstacle('verga',0,(h+2.599)*.5,4.223,2.45,h-2.599,.26)
  box(g,color,0,2.047,-3.83,10.85,1.505,.093)
  for(const a of [-1,1]){
    const x=a*3.196
    const stand=group(g,x,0,-.414)
    obstacle('ilha'+a,x,.845,-.414,2.61,1.69,2.47)
    if(config.cinema&&name==='MERCADO')groceries(s,g,a,obstacle)
    if(mall&&config.cinema){
      boutique(s,g,a,obstacle)
    }else if(config.cinema&&!clinic&&name!=='MERCADO'){
      services(s,stand,name,a)
    }else if(mall){
      cyl(stand,0x675445,0,.396,0,1.22,.771,14)
      cyl(stand,0xefc777,0,.795,0,1.26,.077,14)
      for(let i=0;i<8;i++){
        const angle=pi*i*.25,u=Math.cos(angle)*.803,v=Math.sin(angle)*.803
        box(stand,[0xac452b,0xe8ab45,0x2e7474,0x73776a][i%4],u,1.106,v,.38,.484,.18).rotation.y=-angle
        cyl(stand,ink,u,1.392,v,.133,.05,9)
      }
    }else{
      for(let j=0;j<3;j++){
        const y=.228+.506*j
        box(stand,paint,0,y,0,2.586,.112,1.862)
        box(stand,color,0,y,.929,2.579,.099,.071)
        for(let k=-4;k<=4;k++)for(let m=0;m<2;m++){
          const px=k*.277,pz=.697-.434*m
          if(config.cinema&&name==='MERCADO'){
            const col=Math.floor((k+4)/3)
            const sku=[['granola','saco_arroz','caixa_cereal'],['geleiaAmora','garrafa_suco','caixa_leite'],['maca','pera','laranja']][j][col]
            const p=group(stand,px,y+.056,pz)
            p.rotation.y=.085*Math.sin(k*4+j*6)
            const size=[[1.51,1.07,1.23],[2.5,1.32,1.46],[2.37,2.23,2.59]][j][col]
            product(s,p,sku,{scale:size,detail:true})
          }else if(clinic){
            box(stand,j%2?0xbfdcd4:0xf4f0eb,px,y+.242,pz,.226,.37,.266)
            box(stand,k%3?0x169677:0xd86b5c,px,y+.277,pz+.138,.217,.069,.013)
          }else if(j===2){
            orb(stand,[0xdd4b33,0x89aa36,0xeea323][(k+4)%3],px,y+.209,pz,.135,.161,.132,1)
            cyl(stand,0x446735,px,y+.36,pz,.023,.047,6)
          }else{
            const h=.215+r()*.169
            cyl(stand,[0xb94030,0xeca932,0x277f94,0xf3e6be][(k+5+j)%4],px,y+.054+h/2,pz,.111,h,10)
            cyl(stand,paint,px,y+.055+h,pz,.112,.02,10)
          }
        }
      }
      for(const sign of [-1,1])box(stand,frame,sign*1.24,.728,-.735,.066,1.453,.124)
    }
  }
  if(mall&&config.cinema){
    box(g,paint,0,3.196,-.078,10.833,.177,8.074)
    for(let i=-4;i<=4;i++){
      box(g,i%2?0x326075:0x284858,i*1.18,4.621,3.833,1.171,2.672,.118)
      box(g,0xcca75e,i*1.18,4.689,3.933,.057,2.634,.069)
    }
    for(const k of [-1,1])for(let j=0;j<4;j++)box(g,0xffe8b6,k*2.893,3.023,2.162-j*1.57,2.358,.047,.219)
  }
  solid('caixa',color,0,.479,-2.356,3.858,.946,1.046)
  if(config.cinema)frenteBalcao(s,group(g,0,0,-1.833),'balcao/'+name,3.8,.94,color)
  box(g,paint,0,.98,-2.356,4.009,.113,1.119)
  box(g,ink,.88,1.255,-2.376,.693,.466,.136)
  box(g,0x5799aa,.88,1.255,-2.297,.635,.386,.015)
  box(g,ink,-.938,1.104,-2.037,.25,.166,.333)
  box(g,0xc3dc7c,-.938,1.197,-2.124,.19,.021,.118)
  if(config.cinema&&!mall)porDentro(s,g,name,color,h)
  if(clinic&&!config.cinema)for(const a of [0,1])box(g,paint,0,2.08,-3.762,a?1.07:.365,a?.365:1.07,.083)
}

import {courtyardHome} from './art/rooms.js'
import {crossingPlan} from './art/crosswalk.js'
import {climbTower,climbHill} from './gait.js'
import {printMark} from './art/signage.js'
import {tower,plaza,shopTrim} from './art/skyline.js'
import {alturaTorre} from './art/stories.js'
import {life} from './art/life.js'
import {sedan} from './art/cars.js'
import {factory} from './art/factory.js'
import {liberty} from './art/monuments.js'
import {lightSet} from './art/lighting.js'
import {hillside,laundry} from './art/decor.js'
import {canopy} from './art/forms.js'
import {residence} from './art/villa.js'
import {redeemer} from './art/corcovado.js'
import {streets,lotY,traffic} from './art/roads.js'
import {arrimos,lance,mirante} from './art/arrimo.js'
import {rua} from './art/rua.js'
import {canteiro,posto} from './art/comercio.js'
import {porFora} from './art/loja.js'
import {marina} from './art/marina.js'
import {summit} from './art/terrain.js'
import {seed,group,pi,tree as legacyTree,home} from './mesh.js'
import {facade,compact,deck,airliner} from './outdoors.js'
import {mansion,cristo,bigben,eiffel,liberdade} from './landmarks.js'
import {coast} from './coast.js'
import {storefront} from './interiors.js'
const white=0xfff8ea,steel=0x414852,road=0x404751,red=0xdd4037,blue=0x2884ba,grass=0x89b84d
function sign(s,g,text,y,z){
 const label=({FARMACIA:'FARMÁCIA',DELEGACIA:'DELEGACIA',BISTRO:'BISTRÔ',POLICIA:'POLÍCIA',POSTO:'POSTO'})[text]??text
 printMark(s,g,label,white,0,y,z,Math.min(6.36,.68*label.length),1.19)
}
export function shop(s,g,{name='MERCADO',color=0x129178,access}={}){
 const mall=name==='SHOPPING',h=mall?7.3:4.55
 if(access)storefront(s,g,name,color,h,access)
 else{
   s.box(g,white,0,h/2,0,11,h,8)
   s.box(g,0x385970,0,h*.47,4.02,10,h*.84,.24)
   for(let j=-5;j<=5;j++)s.box(g,0xcee1dc,j,h*.445,4.18,.085,h*.85,.11)
 }
 s.box(g,color,0,h-.53,4.38,11.36,1.86,.79)
 sign(s,g,name,h-.51,4.82)
 if(access?.cinema){shopTrim(s,g,name,h,color);if(!mall)porFora(s,g,name,color,h)}
 for(const a of [-1,1]){
   if(access?.cinema){
     for(let i=0;i<4;i++){
       const z=i*1.756-2.634
       s.box(g,0x415661,a*5.511,1.884,z,.081,1.292,1.243)
       s.box(g,white,a*5.582,1.241,z,.211,.086,1.329)
       s.box(g,white,a*5.573,1.908,z,.078,1.247,.057)
       for(let j=0;j<4;j++)s.box(g,steel,a*5.563,2.461-j*.135,z,.096,.057,1.231)
     }
     for(const z of [-3.761,3.766])s.cyl(g,steel,a*5.498,h*.495,z,.067,h)
     if(a===1)for(let k=0;k<12;k++){
       const x=-4.942+k*.887
       s.box(g,k%2?0xddd8c7:0xcabfab,x,1.354,-4.011,.818,2.709,.067)
       if(k%3===1)s.box(g,0x416270,x,1.84,-4.083,.67,1.097,.092)
     }
     s.box(g,0x898878,a*3.573,h+.382,-1.186,1.694,.758,2.068)
     for(let k=0;k<6;k++)s.box(g,steel,a*3.573,h+.776,-1.872+k*.274,1.524,.054,.114)
     if(a===1)s.box(g,color,0,h-.546,-4.092,10.918,.393,.122)
     if(a===1)for(const z of [-3.92,3.841])s.box(g,white,0,h+.098,z,11.112,.197,.17)
   }
   s.box(g,color,a*5.16,h*.46,4.08,.7,h*.92,.59)
   if(!access?.cinema||!mall){
   s.box(g,white,a*2.89,.28,4.73,2.7,.56,1.15)
   if(access?.cinema)canteiro(s,g,'canteiro/'+name+a,a*2.89,.58,4.73,2.6,1.05)
   else for(let i=0;i<5;i++)s.orb(g,0x358744,a*2.89+(i-2)*.48,.72,4.71,.51,.39,.48)
   }
   if(!access){
     s.box(g,0x8fbdcc,a*.66,1.33,4.24,1.26,2.59,.07)
     s.box(g,white,a*.16,1.3,4.34,.062,.56,.05)
   }
 }
 if(mall)s.box(g,white,0,3.08,4.26,10.5,.26,2.09)
 if(name==='FARMACIA'||name==='HOSPITAL'){
   s.box(g,0xe9f3f3,4.15,h+.6,4.07,1.72,1.72,.77)
   for(const a of [0,1])s.box(g,red,4.15,h+.6,4.49,a?1.41:.46,a?.46:1.41,.07)
 }
}
// Medidas de casa de verdade, em metros: pessoa de 1,75 m passa na porta e sobra parede em cima.
const LARGURA_CASA=3.4,FUNDO_CASA=3.2,PE_DIREITO=2.85
function hill(s,g,r,obstacle,cinema=false,settings={}){
 if(cinema){laundry(s,g);mirante(s,g,8.838,-12.03)}
 for(let j=0;j<6;j++){
   const y=1.45*(5-j),z=j*4-10
   if(cinema)s.box(g,0x8f7354,0,(y-4.16)/2,z,25.944,4.165+y,3.989)
   for(const a of [-1,1])s.box(g,0x9a7757,a*7,y/2-.1,z,12,y+.22,4.1)
   for(let i=-3;i<=3;i++){
     if(!i)continue
     const x=i*3.53,wall=[0xc4633d,0xe3a65d,0xa45a3a,0x72a798,0xe3966e][Math.floor(r()*5)]
     const b=group(g,x,y+.07,z)
     const h=2+r()*1.7
     const id='morro-'+j+'-'+i
     if(cinema&&settings.interiors!==false){
       const height=Math.max(h,PE_DIREITO),flat=(i+j)%2===0
       hillside(s,group(b,0,0,(FUNDO_CASA-2.87)/2),i,j,height,true)
       courtyardHome(s,b,{id,color:wall,variant:6*j+i+3,width:LARGURA_CASA,depth:FUNDO_CASA,height,flat,sobrado:!flat&&!(i<0&&j<3), // o alto à esquerda fica baixo: é a laje com vista para a cidade
         cego:[1,-1].filter(a=>Math.abs(i+a)<=3&&i+a),open:opened(settings,id),
         wall:(k,u,v,w,...args)=>obstacle(k,x-24+u,.22+y+v,z-32+w,...args)})
       if(flat)s.cyl(b,0x306fa6,.69,height+.61,0,.49,.97,12,1.07)
     }else{
       const alta=Math.max(h,PE_DIREITO)
       if(cinema)hillside(s,group(b,0,0,(FUNDO_CASA-2.87)/2),i,j,alta)
       home(s,b,0,0,0,LARGURA_CASA,alta,FUNDO_CASA,wall)
       obstacle(id,x-24,.15,z-32,LARGURA_CASA,FUNDO_CASA,alta+y+.07)
     }
     if((!cinema||settings.interiors===false)&&(i+j)%2===0){
       const alta=Math.max(h,PE_DIREITO)
       s.box(b,0xd5cac0,0,alta+.52,0,LARGURA_CASA+.49,.18,FUNDO_CASA+.51)
       s.cyl(b,0x306fa6,.69,alta+1,0,.49,.92,9,1.07)
     }
     if(j===5&&i===1)s.box(b,red,0,2.11,1.76,3,.125,.84)
   }
   for(let k=0;k<9;k++)s.box(g,cinema?0xb9b1a0:0xccccbb,0,y-k*.161+1.47,z-1.8+.445*k,2.14,.24,.46)
   if(cinema)lance(s,g,y+1.59,z-1.8,j)
   for(const a of [-1,1]){
     s.cyl(g,0x654638,a*1.36,y+2.4,z+1.6,.071,4.86)
     if(s.night)s.orb(g,{finish8:true,color:0xffcf8a,glow:2.6},a*1.2,y+4.55,z+1.6,.13)
     if(j<5)for(const off of [0,.34])s.arc(g,steel,[[a*1.36,y+4.7-off,z+1.6],[a*1.36,y+3.43-off,z+3.6],[a*1.36,y+3.25-off,z+5.6]],.026)
   }
 }
}
function opened(settings,id){
 const o=settings.openHomes??true
 return o===true||Array.isArray(o)&&o.includes(id)
}
export function district(s,parent,settings={},walls=[]){
 const cinema=settings.cinematic===true, tree=cinema?canopy:legacyTree
 const r=seed(settings.seed||158),g=group(parent),h=group(g,0,0,-41)
 const {box,cyl,orb}=s
 const wall=(id,x,y,z,w,d,t)=>walls.push({id:'cidade-'+id,p:[x,y+t/2,z],size:[w,t,d],fixed:true})
 box(g,grass,0,.025,-1,105,.05,88)
 if(cinema){streets(s,g);arrimos(s,g,settings);rua(s,g,settings);lightSet(g,settings.practicals)}
 else for(let j=-2;j<=3;j++){
  const x=16*j-8
  box(g,road,x,.067,0,5,.09,85)
  box(g,road,0,.074,x,94,.09,5)
  for(let k=-13;k<=13;k++){
   if(Math.abs(Math.abs(3*k)%16-8)<3)continue
   box(g,white,x,.126,3*k,.09,.014,1.12)
   box(g,0xffcd47,3*k,.137,x,1.12,.014,.09)
  }
 }
 for(let x=-32;x<=32;x+=16)for(let z=-32;z<=32;z+=16){
   if(z===-32&&x<=0)continue
   const base=cinema?lotY(x,z):.244
   if(!cinema)box(g,0xc5c2b4,x,.146,z,11.1,.196,11.1)
   const a=group(g,x,base,z)
   const id=x+'_'+z
   const names={'0_0':['SHOPPING',0x1b6786],'16_0':['MERCADO',0xdf5227],'32_0':['FARMACIA',0x00826e],
    '16_16':['ESCOLA',0xda8f20],'32_16':['HOSPITAL',0x29679b],'32_-16':['POLICIA',0x273648],
    '-32_16':['BISTRO',0x9d3d31],'-16_16':['BANCO',0x235db4]}
   if(names[id]){
     const [name,color]=names[id]
     if((settings.interiors??cinema)&&(cinema||['MERCADO','FARMACIA','SHOPPING'].includes(name))){
       const access={delay:settings.doorDelay,duration:settings.doorDuration,id:'cidade-'+id,origin:[x,base,z],walls,cinema}
       shop(s,a,{name,color,access})
     }else{
       shop(s,a,{name,color})
       wall(id,x,base,z,11,8.5,6)
     }
   }else if(z===0){
     if(cinema)residence(s,a,{...settings,site:{x,y:base,z,id:'cidade-'+id,walls}})
     else{mansion(s,a);wall(id,x,base,z,10.6,10.9,5.6)}
   }else if(z===-16||id==='16_-32'){
     const bruto=8+r()*14,h=cinema?alturaTorre(bruto):bruto
     if(cinema){r();tower(s,a,h,x,z,settings.interiors===false?null:(k,u,v,w,...args)=>wall(id+'/'+k,x-1+u,base+v,z+w,...args),{aberta:k=>opened(settings,id+'/'+k)})
       if(settings.towerClimb?.tower===id)settings.onWalker?.(climbTower(s,group(a,-1,0,0),h,settings.towerClimb))}
     else{
       facade(s,a,-1,.02,0,6.5,h,6.7,[0xa3c3cd,0xe7cba9,0xd1d7d8][Math.floor(r()*3)])
       if(settings.extended){
         for(let j=0;j<Math.floor(h/2);j++){
           const wy=1.05+j*2
           for(const k of [-1,0,1]){
             box(a,0x537b90,-1+1.88*k,wy,-3.36,1.43,1.04,.08)
             for(const sign of [-1,1])box(a,0x537b90,-1+3.26*sign,wy,k*2,.08,1.04,1.28)
           }
           box(a,white,-1,wy-.6,-3.41,6.63,.15,.33)
         }
         box(a,steel,-2.63,h+.58,-1.33,2.13,1.03,2.38)
       }
     }
     if(!cinema||settings.interiors===false)wall(id,x-1,base,z,6.5,6.7,h)
     for(let i=0;i<4;i++)tree(s,a,3.6,0,i*2.1-3,2.6)
   }else if(id==='0_16'){
     wall('fonte',x,base,z,4,4,.8)
     wall('relogio',x+3.85,base,z-3.8,2,2,7.1)
     box(a,grass,0,.04,0,10,.13,10)
     if(cinema)plaza(s,a)
     else{
     cyl(a,white,0,.4,0,2,.68,16)
     cyl(a,0x4ecce5,0,.75,0,1.83,.07,16)
     }
     for(let i=0;i<14;i++){
       const height=2+r()*2
       if(!cinema||![0,3,4,7,10,11].includes(i))tree(s,a,4.42*Math.sin(i*.45),0,4.42*Math.cos(i*.45),height)
     }
     bigben(s,group(a,3.85,.18,-3.8))
   }else if(id==='32_-32'){
     if(cinema&&settings.interiors!==false)factory(s,a,(k,u,v,w,...args)=>wall('fabrica/'+k,x+u,base+v,z+w,...args))
     else{
     wall('fabrica',x,base,z,9,7,3.63)
     box(a,0xc98c6b,0,1.82,0,9,3.61,7)
     for(let i=0;i<3;i++)cyl(a,red,i*2-2,4,0,.64,7.6,10,.77)
     }
   }else if(id==='-32_32'){
     if(cinema)posto(s,a);else box(a,red,0,3.7,0,9,.51,6)
     for(const x of [-3,0,3]){
       wall('posto-'+x,-32+x,base,33,1,.62,1.65)
       if(cinema)continue
       cyl(a,white,x,1.72,0,.22,3.5)
       box(a,blue,x,.82,1,1,1.65,.62)
     }
   }else if(id==='16_32'){
     box(a,road,0,.01,0,10.67,.06,10.66)
     for(let i=0;i<4;i++){
       box(a,white,i*2.5-5,.05,0,.089,.02,8)
       cinema?sedan(s,group(a,i*2.5-3.75,.04,1),[0x2b656c,0xbf432b,0xe2e2d9,0xc29442][i],i%3):compact(s,group(a,i*2.5-3.75,.06,1),i%2?red:blue)
       wall('estacionado-'+i,x+i*2.5-3.75,base,z+1,1.96,3.91,1.72)
     }
   }else if(x===0||x===32){
     const w=x===0?4.04:2.38
     wall('marco-'+x,x,base,z,w,w,9)
     ;(x===0?eiffel:cinema?liberty:liberdade)(s,a)
   }else for(const dx of [-2.43,2.43])for(const dz of [-2.42,2.42]){
     const key=id+'-'+dx+'-'+dz,height=2+r()*1.9,variant=Math.floor(r()*4),color=[0xf2c585,0x84bdb2,0xd4815e,white][variant]
     if(cinema&&settings.interiors!==false){
       courtyardHome(s,group(a,dx,0,dz),{id:key,width:3.85,depth:3.4,height:Math.max(PE_DIREITO,height),color,variant,sobrado:(variant+(dx>0)+(dz>0))%2===0,
         open:opened(settings,key),wall:(k,u,v,w,...args)=>wall(k,x+dx+u,base+v,z+dz+w,...args)})
     }else{
       wall(key,x+dx,base,z+dz,3.85,3.4,3.9)
       home(s,a,dx,0,dz,3.85,Math.max(PE_DIREITO,height),3.4,color)
     }
     tree(s,a,dx+1.93,0,dz+.7,2+r()*2)
   }
 }
 if(cinema){
   const morro=group(g,-24,3.65,-32)
   hill(s,morro,r,(id,x,y,...rest)=>wall(id,x,y+3.5,...rest),true,settings)
   if(settings.hillClimb)settings.onWalker?.(climbHill(s,morro,settings.hillClimb))
   summit(s,h,r);redeemer(s,group(h,0,15.7,0))
   marina(s,g,settings.duration);life(s,g)
 }else{
 hill(s,group(g,-24,.15,-32),r,wall)
 for(let i=0;i<7;i++)orb(h,i<4?0x4e8250:0x42864a,0,i*2,0,15-1.3*i,4,12-i,1)
 for(let i=0;i<114;i++){
   const a=i*2.399,rr=r()*7+5
   tree(s,h,Math.sin(a)*rr,14-rr*.86,Math.cos(a)*rr,1.8+r()*2)
 }
 cristo(s,group(h,0,15.7,0))
 }
 box(g,0xefd398,0,.08,46,125,.12,7)
 if(!cinema)box(g,0x2499b7,0,.055,67,145,.14,36)
 for(let i=-10;i<=10;i++){
   const x=4*i
   cyl(g,white,x,1.08,46,.036,2.1)
   cyl(g,i%2?red:goldColor,x,2.27,46,1.25,.67,10,.03)
 }
 const bridge=group(g,settings.extended?60:49,.95,8)
 bridge.scale.set(2,2,settings.extended?3.4:2)
 deck(s,bridge)
 if(settings.extended||cinema)coast(s,g,walls,settings.seed,cinema)
 else{
   box(g,stoneColor,-46,3,-10,8,6,12)
   box(g,0x15222b,-46,1.91,-3.95,5,3.82,.16)
 }
 s.night=false
 if(settings.traffic){
   if(cinema){
     const route={walls,duration:settings.duration}
     const plan=settings.crossing?crossingPlan(settings.duration??5,settings.trafficPhase,settings.crossing):null
     if(plan)settings.onCrossing?.(plan)
     traffic(s,g,{...route,phase:settings.trafficPhase,plan});traffic(s,g,{...route,tunnel:true})
   }
   else for(let i=0;i<12;i++){
     const x=-42+i*7,z=i%2?7:9,sign=i%2?1:-1
     const car=group(g,x,.14,z)
     car.rotation.y=sign*pi/2
     compact(s,car,[red,0xe7b132,0x177b8d,white][i%4])
     s.move(car,(o,t)=>{
       const dx=x+sign*t*3.4
       o.position.x=dx
       if(settings.extended){
         const slope=Math.min(1,Math.max(0,(15+8-Math.abs(dx-60))/8))
         o.position.y=.14+1.02*slope
         o.rotation.order='YXZ'
         o.rotation.x=slope>0&&slope<1?Math.sign(dx-60)*sign*Math.atan(1.02/8):0
       }
     })
   }
   const jet=group(g,0,22,-22)
   jet.scale.setScalar(1.7);airliner(s,jet)
   s.move(jet,(o,t)=>{const time=cinema?t%22:t;o.position.x=(cinema?76:18)-time*9;o.position.y=(settings.extended?31:23)+time*.88;o.rotation.z=-.1})
 }
}
const goldColor=0xffab23,stoneColor=0x757b76

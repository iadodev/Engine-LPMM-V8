import {trepadeira} from './arrimo.js'
import {vitro} from './fachada.js'
import {furnish} from './decor.js'
import {group,seed,pi} from '../mesh.js'
import {canopy,palm,lamp} from './forms.js'
import {opening} from '../interiors.js'
const limestone=0xe7ddc5,oak=0x995836,teak=0x6e3f2b,ink=0x253339,trim=0xf6f1df,water=0x249ebb
export const pool={left:-.36,right:4.31,back:1.39,front:4.49,bottom:-1.68,level:-.113}
function basin(s,g){
 const {left:l,right:r,back:b,front:f,bottom:y,level}=pool
 const {box,bar,orb}=s,w=r-l,d=f-b,x=(l+r)/2,z=(f+b)/2
 const patch=(x0,x1,z0,z1)=>box(g,limestone,(x0+x1)/2,-.098,(z0+z1)/2,x1-x0,.196,z1-z0)
 patch(-5.43,l,-5.43,5.43);patch(r,5.43,-5.43,5.43)
 patch(l,r,-5.43,b);patch(l,r,f,5.43)
 box(g,0x288ea7,x,y-.062,z,w,.124,d)
 for(const edge of [l,r]){
   box(g,0x409ab1,edge,y/2,z,.099,-y,d+.11)
   box(g,trim,edge,.037,z,.222,.074,d+.212)
 }
 for(const side of [b,f]){
   box(g,0x4faabd,x,y/2,side,w-.102,-y,.11)
   box(g,trim,x,.037,side,w-.22,.074,.216)
 }
 for(let i=0;i<4;i++)box(g,0x82c9ce,l+.306+i*.307,-.245-i*.27,z,.304,.21,d-.123)
 for(let j=0;j<14;j++)box(g,0x6bbccb,l+j*.337,y+.016,z,.012,.019,d-.143)
 for(let j=0;j<9;j++)box(g,0x67bcd1,x,y+.01,b+.173+j*.337,w-.111,.021,.018)
 const glass=box(g,water,x,level,z,w-.113,.018,d-.136,.325)
 glass.name='Lâmina da piscina'
 for(let j=0;j<18;j++){
   const sx=l+.513+(j*1.099)%3.52,sz=b+.286+(j*.799)%2.476
   const ripple=box(g,0xb3faf1,sx,level+.019,sz,.196+j%4*.071,.009,.02,.454)
   s.move(ripple,(o,t)=>{o.position.z=sz+.103*Math.sin(1.87*t+j);o.scale.x=.181+.134*Math.cos(j+1.9*t)})
 }
 for(const az of [2.34,2.91]){
   s.arc(g,0xa9bac2,[[4.61,.011,az],[4.61,.476,az],[4.546,.614,az],[4.427,.672,az],[4.179,.672,az],[4.015,.511,az],[4.015,-1.279,az]],.031,9)
 }
 for(let j=0;j<5;j++)bar(g,0xa9bac2,[4.015,-.054-.286*j,2.34],[4.015,-.054-.286*j,2.91],.034)
 const ring=group(g,2.46,-.064,3.22)
 for(let i=0;i<24;i++){
   const pt=k=>[Math.sin(k*pi/12)*.341,0,Math.cos(k*pi/12)*.341]
   bar(ring,i%6<2?trim:0xf47e45,pt(i),pt(i+1),.083,9)
 }
 s.move(ring,(o,t)=>{o.position.x=2.46+.14*Math.sin(t);o.rotation.z=.068*Math.sin(1.72*t);o.rotation.y=.27*t})
}
function rooms(s,g){
 const {box,orb,cyl}=s
 const sofa=0xcda16d
 // Living, ripado e aparador.
 s.rounded(g,sofa,.69,.294,-1.67,2.28,.39,.842)
 box(g,sofa,.69,.673,-1.987,2.27,.541,.17)
 for(const a of [-1,1]){
   s.rounded(g,0xe1c6a2,.69+a*.493,.517,-1.601,.972,.138,.636)
   s.rounded(g,a<0?0x287575:0xc66b37,.69+a*.759,.755,-1.803,.417,.397,.139).rotation.z=a*.18
   box(g,sofa,.69+a*1.101,.503,-1.652,.169,.548,.861)
 }
 box(g,0x658780,.691,.015,-.776,2.629,.027,1.768)
 for(let j=-4;j<=4;j++)box(g,0x9da698,.684+j*.268,.033,-.783,.031,.009,1.59)
 cyl(g,oak,.657,.416,-.722,.476,.064,24)
 cyl(g,teak,.657,.212,-.722,.153,.345,12)
 box(g,trim,.627,.475,-.667,.297,.043,.206).rotation.y=.376
 for(let j=0;j<15;j++)box(g,j%2?oak:teak,2.061+j*.18,1.331,-4.519,.14,2.657,.123)
 box(g,0x182433,3.33,1.552,-4.399,1.846,1.012,.082)
 box(g,0x385360,3.33,1.552,-4.353,1.748,.911,.016)
 box(g,teak,3.29,.441,-4.235,2.671,.417,.483)
 for(const a of [-1,1]){
   cyl(g,ink,1.976+a*.11,.714,-.766,.022,1.389)
   lamp(cyl(g,0xffdc9e,1.976+a*.11,1.438,-.766,.192,.287,10,.628),0xffb04e,.293)
 }
 // Bancada de cozinha, pia, metais e luminárias.
 for(let j=0;j<5;j++){
   box(g,j%2?0x54716b:0x516962,-.856+j*.551,.476,-4.2,.539,.926,.677)
   box(g,ink,-.856+j*.551,.81,-3.839,.151,.039,.054)
 }
 box(g,trim,.241,.956,-4.189,2.847,.073,.742)
 box(g,0x69888d,-.391,1,-4.187,.682,.023,.341)
 s.arc(g,ink,[[-.392,1,-4.431],[-.392,1.342,-4.431],[-.392,1.376,-4.222],[-.392,1.284,-4.222]],.023)
 for(let i=0;i<3;i++){
   const x=-.835+i*.742
   cyl(g,ink,x,2.394,-3.67,.018,.552)
   cyl(g,0xb66f35,x,2.123,-3.67,.172,.193,12,.29)
   lamp(orb(g,trim,x,2.011,-3.67,.071),0xffbf78)
 }
 // Dormitório, cabeceira, roupa de cama e um segundo ambiente de trabalho.
 box(g,oak,2.26,3.277,-2.568,2.01,.387,2.288)
 s.rounded(g,trim,2.26,3.543,-2.568,2.04,.222,2.313)
 s.rounded(g,0x216269,2.26,3.69,-2.16,2.078,.151,1.565,.073)
 box(g,teak,2.26,3.718,-3.766,2.32,1.307,.149)
 for(const a of [-1,1]){
   s.rounded(g,trim,2.26+a*.502,3.737,-3.31,.832,.187,.462)
   box(g,oak,2.26+a*1.434,3.326,-3.437,.604,.576,.58)
   lamp(cyl(g,0xffdc9e,2.26+a*1.434,3.874,-3.44,.177,.421,10,.714),0xffc78e,.42)
 }
 box(g,teak,-1.751,3.817,-1.86,2.362,.107,.74)
 for(const a of [-1,1])box(g,ink,-1.751+a*1.045,3.426,-1.862,.07,.746,.548)
 box(g,ink,-1.813,4.204,-1.989,.951,.556,.072)
 box(g,0x4a8597,-1.813,4.21,-1.942,.886,.499,.021)
 for(let i=0;i<14;i++)box(g,[0x9e3933,0x284649,0xd3a74a,trim][i%4],-3.511+i*.119,4.01,-4.308,.109,.58-.04*(i%4),.23)
 box(g,oak,-2.71,3.76,-4.307,2.009,.108,.401)
 for(const a of [-1,1]){
   for(let i=-2;i<=2;i++)s.orb(g,0xcd9a64,.69+a*.488+i*.135,.724,-1.895,.019,.019,.028)
   for(let j=0;j<3;j++)box(g,0xb78a51,.69+a*1.103,.398+j*.036,-1.209,.127,.011,.014)
   s.rounded(g,teak,2.26+a*.539,3.8,-3.693,1.028,1.025,.168,.062)
 }
 for(let j=0;j<9;j++)box(g,0x41817c,1.353+j*.227,3.768,-2.413,.012,.012,.718)
 for(let i=0;i<16;i++)box(g,oak,-3.584, .094+i*.19,-.44-i*.245,1.024,.187,.244)
}
function security(s,g,config){
 const {box,cyl,bar}=s
 for(const a of [-1,1]){
  box(g,limestone,a*5.375,.863,0,.184,1.726,10.998)
  // Pilastras, rodapé, pingadeira e hera por fora do muro lateral.
  box(g,0xb9ad93,a*5.472,.175,0,.03,.32,10.98);box(g,0xf4ecd9,a*5.39,1.74,0,.27,.05,10.98)
  for(let j=-2;j<=2;j++){box(g,0xd3c7ab,a*5.485,.86,2.5*j,.06,1.7,.3);box(g,0xf4ecd9,a*5.4,1.785,2.5*j,.3,.05,.38)}
  for(let j=-2;j<2;j++)box(g,0xd3c7ab,a*5.472,1.0,2.5*j+1.25,.02,1.02,1.7)
  const muro=group(g,a*5.48,0,0);muro.rotation.y=a*pi/2
  trepadeira(s,muro,'villa/muro'+a,seed(a+7),[[-3.6,1.78,1.1],[-3,1.78,.7],[1.4,1.78,.9],[4.1,1.78,1.3]])
  for(let j=-2;j<=2;j++)bar(g,ink,[a*5.375,1.72,2.5*j],[a*5.42,2.194,2.5*j],.023)
  for(let j=0;j<4;j++)bar(g,0x40505a,[a*(5.38+j*.013),1.811+j*.109,-5],[a*(5.38+j*.013),1.811+j*.109,5],.011,5)
 }
 box(g,limestone,0,.914,-5.371,10.613,1.828,.159)
 box(g,0x696963,1.799,.494,5.312,7.051,.989,.194)
 for(let j=0;j<37;j++)box(g,teak,-1.636+j*.192,1.326,5.343,.101,.783,.124)
 for(const x of [-5.191,-1.73,1.868,5.211]){
   box(g,0x616366,x,1.027,5.323,.331,2.074,.378)
   lamp(box(g,0xffdd99,x,1.878,5.541,.151,.227,.092),0xffbb66,.45)
   bar(g,ink,[x,2,5.32],[x,2.553,5.451],.025)
 }
 for(let i=0;i<4;i++)bar(g,ink,[-5.188,2.107+i*.134,5.343+i*.032],[5.214,2.107+i*.134,5.343+i*.032],.013,5)
 const gate=group(g)
 gate.name='Portão deslizante'
 // folha começa a y=.08: sobra o vão das roldanas sobre o trilho; o colisor não muda
 box(gate,ink,0,.026,0,3.199,1.749,.107)
 for(let i=-6;i<=6;i++)box(gate,i%2?teak:oak,0,i*.133,.069,3.103,.101,.051)
 for(const x of [-1.502,1.503])box(gate,ink,x,.026,.107,.074,1.73,.036)
 box(g,0x9aa3ab,-1.775,.011,5.115,6.65,.022,.07)
 const rodas=[-1.2,1.2].map(x=>{
   const roda=group(gate,x,.022+.085-.928,.08)
   cyl(roda,0x2b343b,0,0,0,.085,.04,16).rotation.x=pi/2
   box(roda,0xd5dbe0,0,0,.022,.14,.03,.008);box(roda,0xd5dbe0,0,0,.022,.03,.14,.008)
   return roda
 })
 box(g,ink,-1.731,1.378,5.543,.158,.364,.054)
 box(g,0xd2b170,-1.733,1.42,5.579,.095,.084,.023)
 const cam=group(g,-1.741,2.016,5.563)
 cam.rotation.set(.358,-.547,0)
 box(cam,trim,0,0,0,.196,.144,.348);cyl(cam,ink,0,0,.173,.06,.036).rotation.x=pi/2
 const pos=t=>-3.459+3.345*opening(t,config.gateDelay??.33,config.gateDuration??2.22)
 s.move(gate,(o,t)=>{o.position.set(pos(t),.928,5.115);for(const r of rodas)r.rotation.z=-(pos(t)-pos(0))/.085})
 if(config.site){
   const {x,y,z,walls,id}=config.site,path=t=>[x+pos(t),y+.928,z+5.115]
   walls.push({id:id+'-portao',p:path(0),path,kinematic:true,size:[3.202,1.81,.262]})
 }
}
export function residence(s,g,config={}){
 const {box,orb}=s
 basin(s,g);rooms(s,g);furnish(s,g)
 box(g,limestone,0,2.91,-4.732,9.777,5.82,.241)
 for(const a of [-1,1]){
   box(g,limestone,a*4.79,2.921,-2.177,.197,5.842,4.97)
   const lado=group(g,a*4.888,0,-2.177);lado.rotation.y=a*pi/2
   for(const y of [1.9,4.7])for(const u of [-1.2,1.1])vitro(s,lado,u,y,1.15,.62)
   box(lado,0xcfc3a6,0,3.02,.01,4.94,.09,.03);box(lado,0xcfc3a6,0,.2,.008,4.94,.4,.02)
   s.cyl(lado,0xc3cac8,2.2,2.95,.055,.042,5.7,8)
 }
 for(const y of [0,3.046]){
   const up=y>0,z=up?-.211:.244
   box(g,ink,0,y+.144,z,9.467,.082,.15)
   box(g,ink,0,y+2.621,z,9.467,.104,.168)
   for(let j=-4;j<=4;j++){
     box(g,ink,j*1.164,y+1.329,z,.078,2.652,.131)
     if(j!==4&&(up||j!==0&&j!==-1))box(g,0x7ec2c9,(j+.5)*1.164,y+1.378,z,1.078,2.388,.036,.181)
   }
   for(let i=0;i<11;i++)box(g,oak,-4.39+i*.202,y+1.359,z+.18,.091,2.76,.177)
 }
 // O recorte oeste da laje deixa a escada livre.
 box(g,trim,.919,2.89,-1.919,8.311,.311,5.777)
 box(g,trim,-4.169,2.89,.318,1.865,.311,1.303)
 box(g,trim,-4.173,2.89,-4.363,1.857,.311,1.059)
 box(g,trim,0,5.915,-2.05,10.134,.287,5.893)
 box(g,teak,0,5.731,-2.048,10.012,.073,5.841)
 for(let j=-3;j<=3;j++)box(g,ink,j*1.575,3.528,.851,.054,1.012,.067)
 box(g,0x87c7d5,0,3.518,.859,9.474,.921,.025,.273)
 box(g,ink,0,4.025,.847,9.552,.061,.082)
 for(let i=0;i<4;i++){
   box(g,trim,-3.474,.015,.832+i*1.119,2.857,.029,1.011)
   canopy(s,g,-4.91,0,.795+i*1.123,.68+.15*i,1)
 }
 palm(s,g,4.864,0,1.021,4.892)
 canopy(s,g,-4.852,0,4.492,1.24,2)
 // Placas com moldura, células e coletores, afastadas da platibanda.
 for(const a of [-1,1]){
   for(let j=0;j<4;j++){
     const pane=group(g,a*(1.023+j*.896),6.318,-2.748)
     pane.rotation.x=.193
     box(pane,ink,0,0,0,.886,.081,2.596)
     for(let k=0;k<6;k++)for(const sign of [-1,1])box(pane,0x28495d,.209*sign,.057,k*.418-1.042,.396,.033,.398)
     box(g,teak,a*(1.023+j*.896),6.271,-3.822,.082,.443,.086)
   }
 }
 for(let j=0;j<15;j++)orb(g,0x44804a,4.996,.285,1.724+j*.205,.284,.284,.274)
 security(s,g,config)
 if(config.site){
   const {x,y,z,id,walls}=config.site
   function wall(k,dx,dz,w,h,d,dy=0){walls.push({id:id+'-'+k,p:[x+dx,y+dy+h/2,z+dz],fixed:true,size:[w,h,d]})}
   for(const a of [-1,1]){
     wall('muro'+a,a*5.375,0,.19,1.74,11)
     wall('vidro'+a,a*2.94,.244,3.56,2.65,.231)
     wall('lateral'+a,a*4.79,-2.177,.197,5.842,4.97)
   }
   wall('pilar garagem 1',-5.034,3.718,.139,2.579,.156)
   wall('pilar garagem 2',-1.841,3.718,.139,2.579,.156)
   for(const dx of [-5.191,-1.73])wall('poste '+dx,dx,5.323,.331,2.058,.378)
   wall('bancada',.241,-4.189,2.847,.993,.742)
   wall('mesa',.657,-.722,.932,.447,.932)
   wall('jardim',1.799,5.312,7.051,1.715,.218)
   wall('fundo',0,-4.732,9.777,5.82,.241)
   wall('sofá',.69,-1.67,2.36,.95,.868)
   wall('piscina',1.975,2.94,4.67,.122,3.1,-1.802)
 }
}

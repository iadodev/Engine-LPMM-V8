import {product} from './pantry.js'
import {printMark} from './signage.js'
import {group,pi} from '../mesh.js'
import {lamp} from './forms.js'
const steel=0x58676a,ivory=0xf6f1de,wood=0xa47142,coal=0x232f34,label=0xffd450
const fruit=[0xc23424,0xf49631,0x719f33]
function trolley(s,g){
 const {bar,box,cyl}=s
 for(const k of [-1,1]){
   const x=k*.276
   for(const z of [-.311,.334]){
     cyl(g,coal,x,.109,z,.082,.046,12).rotation.z=pi/2
     box(g,steel,x,.176,z,.024,.112,.04)
   }
   s.arc(g,steel,[[x,.224,-.374],[x,.224,.362],[x,.421,.393],[x,.965,-.45],[x,1.034,-.526]],.019)
   for(const y of [.415,.548,.681,.814,.89])bar(g,steel,[x,y,-.352],[x,y,.415],.009)
   for(let j=-4;j<=4;j++)bar(g,steel,[x,.41,j*.094+.031],[x,.917,j*.094+.031],.011)
 }
 for(const z of [-.352,.412]){
   for(let j=-3;j<=3;j++)bar(g,steel,[j*.089,.412,z],[j*.089,.914,z],.01)
   for(const y of [.421,.648,.913])bar(g,steel,[-.276,y,z],[.276,y,z],.015)
 }
 box(g,steel,0,.404,.024,.562,.021,.773)
 box(g,0xb68252,0,.547,.071,.393,.278,.521)
 for(let k=0;k<3;k++)s.orb(g,fruit[k],(k-1)*.124,.722,k%2*.124,.093,.098,.091,1)
 bar(g,0xd84230,[-.31,1.049,-.538],[.31,1.049,-.538],.036)
}
function fridge(s,g){
 const {box,cyl}=s
 box(g,steel,0,1.301,0,3.67,2.588,.742)
 box(g,0x1c3642,0,1.316,.378,3.496,2.146,.035)
 lamp(box(g,ivory,0,2.289,.45,3.421,.058,.142),0xb6e7ff,.6)
 for(let j=0;j<4;j++){
   box(g,ivory,0,.317+j*.476,.585,3.415,.052,.411)
   for(let k=0;k<15;k++){
     const p=group(g,-1.547+.22*k,.347+j*.476,.589)
     const c=[0x297768,0xb2382b,0xe49a24,0x33599c][(j+Math.floor(k/5))%4]
     const sku=['garrafa_suco','caixa_leite','aguaComGas','lata_refri'][j]
     product(s,p,sku,{cor:c,detail:true,scale:[1.41,1.68,1.34,2.17][j]})
   }
 }
 for(let k=-1;k<=1;k++){
   box(g,0x8dc8db,k*1.14,1.316,.846,1.105,2.102,.031,.089)
   box(g,steel,k*1.14-.565,1.309,.848,.041,2.131,.078)
   box(g,coal,k*1.14+.444,1.288,.927,.041,.533,.073)
 }
 for(let j=0;j<16;j++)box(g,coal,-1.56+j*.206,.138,.382,.132,.034,.028)
}
function scale(s,p){
 const {box,cyl}=s
 box(p,ivory,0,.086,0,.782,.161,.483)
 box(p,coal,0,.086,.241,.639,.106,.016)
 for(let i=0;i<4;i++)box(p,0x73d39e,.184+i*.049,.077,.253,.028,.057,.01)
 cyl(p,steel,0,.186,0,.251,.05,20)
 cyl(p,steel,0,.24,0,.271,.066,20,1.26)
 for(let i=-1;i<=1;i++)s.orb(p,fruit[1],i*.113,.348,i%2*.079,.103,.103,.096,1)
}
export function groceries(s,g,side,obstacle){
 const {box,cyl}=s
 const p=group(g,side*3.196,0,-.414)
 for(let j=0;j<3;j++){
   const y=.227+j*.506
   for(let k=-4;k<=4;k++){
     const x=k*.277
     if(k%3===0){
       box(p,label,x,y,.994,.273,.137,.022)
       printMark(s,p,['3,90','6,50','4,20'][j],coal,x,y,1.008,.213)
     }
   }
 }
 for(const x of [-1.298,1.298])for(const z of [-.86,.818])box(p,wood,x,1.421,z,.068,.233,.061)
 for(const y of [1.324,1.429])box(p,wood,0,y,.883,2.571,.076,.044)
 for(const x of [-.961,.961]){
   cyl(p,steel,x,2.969,-.227,.019,2.789,8)
   box(p,wood,x,2.207,-.227,.784,.541,.107)
   box(p,0x294e3c,x,2.207,-.16,.717,.483,.037)
   s.orb(p,x<0?fruit[0]:fruit[1],x,2.197,-.124,.126,.128,.04,1)
   s.orb(p,0x73a955,x+.066,2.332,-.111,.079,.031,.024)
 }
 const cooler=group(g,side*4.948,0,-.963)
 cooler.rotation.y=-side*pi/2
 fridge(s,cooler)
 obstacle('geladeira'+side,side*4.714,1.3,-.963,1.154,2.6,3.67)
 const trolleyX=side*3.697
 const cart=group(g,trolleyX,0,2.671);cart.rotation.y=side*.622
 trolley(s,cart)
 obstacle('carrinho'+side,trolleyX,.534,2.671,.988,1.068,1.114)
 if(side<0)scale(s,group(g,-1.328,1.044,-2.444))
}

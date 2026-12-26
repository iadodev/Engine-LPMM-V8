import {group,pi} from '../mesh.js'
import {lamp,loft} from './forms.js'
import {fundirEstatico} from '../../lotes.js'

const rubber=0x1a2432,aluminium=0xbcc6cb,amber=0xe7a32c,glass=0x2e485b
function contour(y,w,back,front,cut){
 return [[-w+cut,y,front],[w-cut,y,front],[w,y,front-cut],[w,y,back+cut],
   [w-cut,y,back],[-w+cut,y,back],[-w,y,back+cut],[-w,y,front-cut]]
}

function wheel(s,axle,side){
 const tire=0x1d2228
 const hub=(x,c,r,w,n=16)=>s.cyl(axle,c,side*x,0,0,r,w,n).rotation.z=pi/2
 hub(.742,tire,.336,.233,18)
 hub(.864,aluminium,.233,.022)
 hub(.877,rubber,.202,.012)
 for(let j=0;j<5;j++){
   const a=j*pi*.4
   s.box(axle,aluminium,side*.89,.082*Math.cos(a),.082*Math.sin(a),.017,.23,.041).rotation.x=a+.174
 }
 hub(.9,0x536273,.081,.021,8)
 hub(.914,aluminium,.037,.017,6)
}
function fittings(s,body,kind,color,roof){
 const {box,bar}=s
 for(const a of [-1,1]){
   const x=a*.735
   bar(body,color,[x,.832,1.111],[a*.604,roof,.382],.04)
   bar(body,color,[x,.829,-1.567],[a*.607,roof,kind===1?-1.396:kind===2?-.557:-.803],.056)
   bar(body,rubber,[x,.85,-.159],[a*.605,roof,-.207],.045)
   bar(body,rubber,[x*.996,.88,.885],[x*1.143,1,.754],.029)
   box(body,color,x*1.188,1.013,.756,.171,.113,.196)
   box(body,aluminium,x*1.199,1.016,.647,.142,.084,.034)
   for(const z of [-.946,.028])box(body,aluminium,a*.806,.738,z,.047,.045,.199)
   box(body,rubber,0,.398,a*1.845,1.389,.133,.139)
   box(body,0xfff3da,0,.512,a*1.919,.391,.146,.023)
   for(let k=-2;k<=2;k++)box(body,rubber,k*.055,.516,a*1.936,.022,.072,.019)
   lamp(box(body,0xffefd0,.527*a,.639,1.87,.352,.116,.071),0xffdc96,.39)
   box(body,amber,.709*a,.622,1.817,.071,.115,.093)
   box(body,0xab2821,a*.512,.674,-1.85,.397,.143,.102)
   lamp(box(body,0xf1331d,.51*a,.698,-1.91,.336,.034,.021),0xf34328,.49)
   box(body,aluminium,a*.446,.333,-1.909,.153,.063,.041)
   box(body,rubber,a*.803,.581,-.147,.025,.432,.021)
   box(body,rubber,a*.806,.371,0,.036,.067,1.681)
   bar(body,rubber,[a*.644,.892,1.06],[a*.091,.955,.964],.014)
   if(kind===1){
     box(body,rubber,a*.476,roof+.101,-.496,.061,.056,1.47)
     for(const z of [-1.124,.136])box(body,aluminium,a*.475,roof+.061,z,.068,.073,.091)
     bar(body,color,[x,.86,-.89],[a*.6,roof,-.844],.035)
   }
   if(kind===2){
     box(body,rubber,a*.418,.909,-1.608,.059,.202,.094)
     box(body,rubber,a*.214,.815,1.466,.092,.025,.714).rotation.x=.169
   }
   for(const z of [-1.17,1.17]){
     const pt=j=>[a*.812,.337+.37*Math.sin(j*pi/9),z+.399*Math.cos(j*pi/9)]
     s.arc(body,kind===1?rubber:color,Array.from({length:10},(_,i)=>pt(i)),.034,6)
   }
 }
 if(kind===2)box(body,color,0,1.028,-1.619,1.436,.052,.194)
 box(body,rubber,0,.676,1.87,.643,.152,.111)
 for(const y of [.641,.699])box(body,aluminium,0,y,1.934,.532,.019,.021)
 box(body,aluminium,0,.766,-1.804,1.257,.023,.074)
 box(body,0xd04d30,0,roof-.027,kind===1?-1.464:kind===2?-.677:-.923,.392,.038,.113)
}

export function sedan(s,g,color,kind=0){
 const body=group(g)
 body.name=['Sedã','Perua','Esportivo'][kind]
 const roof=[1.362,1.384,1.215][kind],rear=[-.873,-1.443,-.665][kind]
 loft(s,body,'automovel'+kind,color,[
   contour(.32,.744,-1.776,1.806,.155),
   contour(.467,.794,-1.85,1.901,.134),
   contour(.679,.795,-1.846,1.855,.139),
   contour(.791,.776,-1.766,1.293,.141),
   contour(.868,.748,-1.621,1.109,.107)
 ])
 loft(s,body,'cabine'+kind,glass,[contour(.862,.742,-1.601,1.092,.114),contour(roof,.613,rear,.411,.078)])
 loft(s,body,'teto'+kind,kind===2?rubber:color,[contour(roof-.009,.635,rear-.01,.422,.091),contour(roof+.064,.589,rear+.068,.335,.087)])
 fittings(s,body,kind,color,roof)
 const wheels=[]
 for(const z of [-1.17,1.17]){
   const axle=group(g,0,.336,z)
   for(const side of [-1,1])wheel(s,axle,side)
   fundirEstatico(axle,{liso:true});wheels.push(axle)
 }
 fundirEstatico(body,{liso:true})
 return wheels
}

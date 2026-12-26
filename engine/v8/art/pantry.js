import {printMark} from './signage.js'
import {sculpture,loft} from './forms.js'
const pi=Math.PI,cream=0xfff4d4,ink=0x203449,green=0x367449,red=0xc43629,gold=0xffbd3a
const finish=(color,roughness=.34,metalness=.04)=>({finish8:true,color,roughness,metalness})
const tin=finish(0xbac6ca,.28,.65),brass=finish(0xc69744,.33,.5)
function label(s,g,{w,h,z,y,tone,word,detail=true}){
 const q=s.group(g,0,y,z)
 s.box(q,cream,0,0,0,w,h,w*.024)
 s.box(q,word==='CEREAL'?0x993419:word==='SUCO'?0xb44918:tone,0,h*.285,w*.027,w*1.016,h*.31,w*.025)
 if(detail)printMark(s,q,({CAFE:'CAFÉ',CHA:'CHÁ',GRAO:'GRÃO',POLPA:'POLPA'})[word]??word,cream,0,h*.285,w*.064,w*.934,h*.304)
 if(['CAFE','CACAU'].includes(word)){
   s.orb(q,0x72311f,0,-h*.121,w*.044,w*.183,w*.229,w*.026,1).rotation.z=-.39
   s.box(q,cream,0,-h*.121,w*.076,w*.024,w*.365,.012).rotation.z=-.39
 }else if(['LEITE','VIVA','RIO','FONTE'].includes(word)){
   s.orb(q,tone,0,-h*.159,w*.035,w*.148,w*.137,w*.038,1)
   s.cyl(q,tone,0,-h*.042,w*.035,w*.144,w*.281,10,0).scale.z=w*.042
 }else if(['CEREAL','GRAO','MILHO','ARROZ','MASSA'].includes(word)){
   s.box(q,0xb56a23,0,-h*.144,w*.04,w*.028,h*.343,w*.018)
   for(const a of [-1,1])for(let i=0;i<3;i++)s.orb(q,gold,a*w*.087,-h*(.223-.097*i),w*.048,w*.098,h*.044,w*.019,1).rotation.z=a*.51
 }else{
 s.orb(q,word==='AMORA'?0x913053:word==='POLPA'?red:gold,0,-h*.119,w*.021,w*.235,h*.186,w*.039,1)
 s.orb(q,green,w*.136,h*.014,w*.059,w*.116,h*.044,w*.011).rotation.z=.53
 s.box(q,tone,0,-h*.404,w*.032,w*.644,h*.047,w*.022)
 if(detail)for(let i=0;i<3;i++)s.box(q,cream,(i-1)*w*.086,-h*.114,w*.061,w*.013,h*.107,w*.01).rotation.z=(i-1)*.32
 }
}
function barcode(s,g,w,y,z){
 s.box(g,cream,0,y,z,w,w*.64,w*.026)
 for(let j=0;j<11;j++)s.box(g,ink,(j-5)*w*.078,y,-w*.02+z,w*(j%3?.032:.062),w*(j%4?.412:.534),w*.019)
}
const size={
 garrafa_agua:[.07,.24,.07],garrafa_suco:[.08,.275,.08],azeite:[.074,.298,.074],
 lata_refri:[.066,.13,.066],lata_conserva:[.08,.11,.08],cafeMoido:[.116,.217,.067],
 caixa_leite:[.07,.23,.07],caixa_suco:[.06,.15,.04],caixa_cereal:[.19,.28,.06],
 pacote_macarrao:[.10,.25,.04],saco_arroz:[.22,.32,.10],pote_iogurte:[.07,.084,.07],
 geleiaAmora:[.083,.118,.083],melFlorada:[.084,.157,.084],salMarinho:[.078,.16,.078],
 granola:[.129,.201,.076],chaVerde:[.11,.135,.065],farinhaMilho:[.129,.19,.071],
 molhoTomate:[.08,.195,.08],biscoitoCacau:[.158,.211,.064],aguaComGas:[.072,.276,.072],
 maca:[.09,.084,.09],maca_verde:[.09,.084,.09],pera:[.086,.129,.086],laranja:[.09,.09,.09],limao:[.073,.068,.08],tomate:[.09,.077,.09],manga:[.083,.113,.073]
}
const identities={
 garrafa_agua:[0x48a8cc,'RIO'],garrafa_suco:[0xd45423,'SOL'],azeite:[0x466238,'OLIVA'],
 lata_refri:[0xcd3427,'BRISA'],lata_conserva:[0x3a873c,'HORTA'],cafeMoido:[0x80472c,'CAFE'],
 caixa_leite:[0x286eb7,'LEITE'],caixa_suco:[0xd7571d,'SUCO'],caixa_cereal:[0xb54b22,'CEREAL'],
 pacote_macarrao:[0xa12d25,'MASSA'],saco_arroz:[0x337d64,'ARROZ'],pote_iogurte:[0xd34568,'VIVA'],
 geleiaAmora:[0x7c334e,'AMORA'],melFlorada:[0xbe6321,'MEL'],salMarinho:[0x398895,'SAL'],
 granola:[0x894f32,'GRAO'],chaVerde:[0x357459,'CHA'],farinhaMilho:[0xb57717,'MILHO'],
 molhoTomate:[0xb1332b,'POLPA'],biscoitoCacau:[0x653b2e,'CACAU'],aguaComGas:[0x1a7869,'FONTE']
}
const produce={maca:0xc93225,maca_verde:0x8eb238,pera:0xc6ca4b,laranja:0xfb8728,limao:0x93aa2b,tomate:0xe84729,manga:0xe3a429}
function fruit(s,g,id,color,detail){
 const p=id==='pera'?[.43,.5,.44,.31,.255,.151]:id==='manga'?[.26,.405,.5,.472,.369,.202]:[.33,.435,.5,.486,.418,.254]
 const y=[0,.087,.361,.679,.879,.98]
 const rings=p.map((r,j)=>[y[j],r,r,id==='manga'?.135*(j/5-.5):0])
 rings.push([.902,.084,.084])
 sculpture(s,g,'fruta-'+id+'-'+detail,color,rings,detail?16:9,id==='tomate'?.065:.017)
 s.bar(g,0x674128,[0,.899,0],[.068,1.126,.014],.023,6)
 for(let i=0;i<(id==='tomate'?5:2);i++){
   const a=s.group(g,.044,1.029,.008);a.rotation.y=i*2.4
   s.orb(a,i%2?0x3b702a:0x629c37,.146,0,0,.177,.036,.081).rotation.z=i%2?-.22:.22
 }
}
function beverage(s,g,id,tone,detail){
 const water=['garrafa_agua','aguaComGas'].includes(id),oil=id==='azeite'
 const c=oil?0x4c5826:water?0x8acfd8:tone
 const rings=[[0,.369],[.02,.441],[.06,.496],[.105,.5],[.142,.468],[.193,.492],[.646,.492],[.691,.465],[.73,.476],[.782,.419],[.836,.215],[.866,.177],[.932,.177]]
 sculpture(s,g,'garrafa-'+detail,finish(c,.23),rings.map(([h,r])=>[h,r,r]),detail?16:10)
 s.cyl(g,oil?brass:cream,0,.889,0,.217,.019,12)
 s.cyl(g,oil?brass:finish(tone),0,.956,0,.216,.088,12)
 s.cyl(g,cream,0,.911,0,.21,.009,12)
 s.cyl(g,cream,0,.425,0,.5,.344,detail?16:10)
 if(detail){
   for(let i=0;i<12;i++){
     const a=i*pi/6
     s.cyl(g,oil?brass:finish(tone),.212*Math.cos(a),.958,.212*Math.sin(a),.012,.068,5)
   }
   for(const y of [.071,.212,.621])s.cyl(g,finish(c,.18),0,y,0,.505,.013,16)
 }
}
function can(s,g,id,tone,detail){
 const yogurt=id==='pote_iogurte',drink=id==='lata_refri'
 const c=yogurt?cream:id==='melFlorada'?0xe48e21:tone
 s.cyl(g,finish(c,.35,drink?.24:.02),0,.485,0,yogurt?.41:.49,.874,detail?18:10,yogurt?1.18:1)
 s.cyl(g,yogurt?cream:tin,0,.035,0,yogurt?.402:.45,.07,14)
 s.cyl(g,yogurt?cream:tin,0,.912,0,.487,.077,14,.914)
 s.cyl(g,drink?tin:yogurt?finish(tone):brass,0,.963,0,drink?.442:.5,.074,16)
 if(detail&&drink){
   s.cyl(g,0x69747c,0,1.007,0,.412,.008,16)
   s.orb(g,0x303d44,0,1.008,.155,.112,.012,.104,1)
   s.orb(g,tin,0,1.016,-.063,.115,.017,.21,1)
   s.orb(g,ink,0,1.034,-.128,.065,.005,.086,1)
 }else if(detail){
   for(let i=0;i<14;i++){
     const a=i*pi/7
     s.cyl(g,yogurt?cream:brass,.49*Math.cos(a),.961,.49*Math.sin(a),.019,.049,5)
   }
 }
}
function pack(s,g,id,tone,detail){
 const milk=id==='caixa_leite',juice=id==='caixa_suco'
 if(milk||juice){
   const h=milk?.797:.676
   s.box(g,cream,0,h/2,0,1,h,1)
   s.box(g,tone,0,.109,0,1.034,.144,1.05)
   if(milk){
     for(const k of [-1,1])s.box(g,0xefe1bd,0,.872,k*.252,.997,.014,.526).rotation.x=k*.286
     s.box(g,tone,0,.969,0,1,.062,.061)
     s.cyl(g,cream,.235,.875,.304,.156,.059,12)
     s.cyl(g,finish(tone),.235,.906,.304,.137,.044,12)
   }else{
     s.cyl(g,cream,.286,.827,0,.04,.317,8)
     s.cyl(g,red,.286,.866,0,.041,.025,8)
   }
 }else if(id==='caixa_cereal'||id==='chaVerde'){
   s.box(g,id==='caixa_cereal'?gold:0x80ad63,0,.5,0,1,1,1)
   s.box(g,tone,0,.927,0,1.03,.11,1.034)
   s.box(g,cream,0,1.002,0,.981,.005,.04)
   if(detail)for(let i=0;i<6;i++)s.box(g,cream,.503,.61-i*.051,0,.01,.026,.71)
 }else{
   const seq=[[0,.433,.381],[.107,.497,.497],[.78,.476,.485],[.91,.456,.186],[.943,.492,.039]]
   loft(s,g,'pacote-v8',tone,seq.map(([y,w,d])=>[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]]))
   s.box(g,cream,0,.971,0,1,.058,.088)
   if(detail)for(let j=-7;j<=7;j++)s.box(g,tone,j*.065,.97,.049,.019,.038,.017)
   s.box(g,cream,0,.099,.5,.938,.043,.027)
 }
}
export function product(s,parent,id,{cor,detail=true,scale=1}={}){
 if(!Object.hasOwn(size,id))throw Error('Produto sem dimensões '+id)
 if(!(Number.isFinite(scale)&&scale>0))throw Error('Escala inválida de '+id)
 const p=s.group(parent)
 p.scale.set(...size[id].map(v=>v*scale))
 if(produce[id])fruit(s,p,id,cor??produce[id],detail)
 else{
   const [color,word]=identities[id],tone=cor??color
   const bottle=['garrafa_agua','garrafa_suco','azeite','molhoTomate','aguaComGas'].includes(id)
   const round=['lata_refri','lata_conserva','pote_iogurte','salMarinho','melFlorada','geleiaAmora'].includes(id)
   if(bottle)beverage(s,p,id,tone,detail)
   else if(round)can(s,p,id,tone,detail)
   else pack(s,p,id,tone,detail)
   const face=bottle||round
   const q=s.group(p,0,bottle?.424:id==='caixa_suco'?.371:.488,0)
   q.scale.y=size[id][0]/size[id][1]
   const maxHeight=(bottle?.318:id==='caixa_suco'?.49:.608)*size[id][1]/size[id][0]
   label(s,q,{w:face?.646:.831,h:Math.min(maxHeight,1.04),z:id==='pote_iogurte'?.475:.53,y:0,tone,word,detail})
   if(detail)barcode(s,q,.383,-.11,-.525)
 }
 return p
}
export const pantry=Object.fromEntries(Object.keys(size).map(id=>[id,(s,g,opts={})=>product(s,g,id,{cor:opts.cor,detail:opts.detail})]))
export const dimensions=Object.freeze(size)

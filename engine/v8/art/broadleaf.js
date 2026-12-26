import {offset,lerp,dye} from './grove.js'
const bloom={
 'ipê':0xffc118,ipe_amarelo:0xffbd0c,ipe_rosa:0xf273ac,ipe_roxo:0xa354cd,
 quaresmeira:0x944cb9,flamboyant:0xf44819,'manacá':0xe99eb8,cerejeira:0xffb7c9
}
const golden=2.399963
const habits={
 'ipê':[.955,.321,.566,.032],ipe_amarelo:[.955,.321,.566,.032],
 ipe_rosa:[1.106,.256,.512,.037],ipe_roxo:[.868,.29,.458,.04],
 quaresmeira:[.863,.174,.446,.032],'manacá':[.779,.147,.391,.03],
 'frutífera':[.969,.212,.466,.041],macieira:[1.035,.176,.462,.043],
 limoeiro:[.827,.141,.381,.03],abacateiro:[.847,.263,.485,.038],
 laranjeira:[.976,.19,.424,.035],sombra:[1.063,.264,.518,.038],
 // largura, altura da primeira pernada, copa mais baixa, diâmetro relativo do tronco
 acacia:[1.42,.36,.79,.034],flamboyant:[1.35,.285,.675,.046],
 salgueiro:[1.06,.22,.58,.048],cerejeira:[1.21,.23,.55,.042],
 mangueira:[1.24,.227,.51,.048],carvalho:[1.11,.25,.506,.054],
 betula:[.57,.36,.50,.021],eucalipto:[.63,.416,.62,.024],
 cipreste:[.265,.087,.232,.023],araucaria:[.82,.582,.76,.024],
 bordo:[.97,.26,.496,.04]
}
function clusterLeaves(m,p,a,w,h,color,dangling){
 const r=m.r
 for(let j=0;j<9;j++){
   const theta=a+j*golden,side=w*(.42+.43*r()),len=w*(.475+.381*r())
   const start=offset(p,theta,side,h*(r()*1.09-.33))
   const tip=offset(start,theta,len,dangling?-len*1.24:len*(.493-r()*1.02))
   const tint=dye(color,.81+r()*.49,0xbac744,r()*.15)
   m.blade(start,tip,theta,len*.38,len*.133,tint)
   if(j%3===0){
     const q=offset(lerp(start,tip,.43),theta+1.32,.008)
     m.blade(q,offset(q,theta+.884,len*.865,len*.27),theta+.884,len*.319,len*.101,tint)
   }
 }
}
// Corolas em relevo, com cinco pétalas convergindo no cálice.
function corolla(m,at,a,size,hue){
 const center=m.vertex(at,dye(hue,.74,0xffb226,.45))
 for(let i=0;i<5;i++){
   const theta=1.2566*i,dx=Math.cos(theta),dy=Math.sin(theta)
   const petals=offset(offset(at,a+1.571,size*dx,size*dy),a,size*(.409-dy*.392))
   const edge=offset(offset(petals,a+1.571,-size*dy*.465,size*dx*.465),a,-size*.177)
   const other=offset(offset(petals,a+1.571,size*dy*.489,-size*dx*.489),a,-size*.185)
   const l=m.vertex(edge,hue),b=m.vertex(other,hue,.93)
   const tip=m.vertex(offset(lerp(at,petals,1.239),a,.001),hue,1.16)
   m.indices.push(center,b,tip,center,tip,l)
 }
}
function blossom(m,p,a,w,h,color,species){
 const r=m.r
 const hue=species==='manacá'?[0xfdf1e7,0xde98b8,0xb569a8][Math.floor(r()*3)]:dye(color,.83+r()*.22,0xffe8ba,r()*.132)
 const top=offset(p,a,w*.16,h*.671)
 m.cluster(top,w*.955,Math.min(h*.867,w*.776),w*.888,hue,a,.187,8)
 for(let i=0;i<7;i++){
   const b=a+golden*i,sz=w*(.222+r()*.226)
   const center=offset(top,b,w*(.563+.363*r()),Math.min(h,w)*(r()*.759-.123))
   const tint=dye(hue,.91+r()*.29,0xffecd4,r()*.245)
   m.cluster(center,sz,sz*.923,sz*.919,tint,b,.22,4)
   corolla(m,offset(center,b,sz*.76,sz*.373),b,sz*.764,tint)
 }
}
// Ramos de borda sob a massa da copa. Cada par de folhas encontra um nó no pecíolo.
function fringe(m,p,a,w,h,tone,drop){
 const tip=offset(p,a,w*1.071,-h*(drop?1.42:.831))
 const neck=offset(lerp(p,tip,.66),a+.914,w*.143,-h*.125)
 m.limb([p,neck,tip],[.0031,.0021,.0009],0x71552e,4)
 for(let j=0;j<3;j++)for(const sign of [-1,1]){
   const origin=lerp(neck,tip,.412*j),angle=a+sign*(1.34-j*.237)
   const len=Math.min(.052,w*(.427+.072*j))
   const end=offset(origin,angle,len,len*((j===2?-.179:.236)-(drop?.886:0)))
   m.blade(origin,end,angle,len*.326,len*.157,dye(tone,.716+.161*j,0x8aa13e,.096))
 }
}
function harvest(m,p,a,w,h,color,species){
 const r=m.r,mango=species==='mangueira',pear=species==='abacateiro'
 const count=r()<.26?2:1
 for(let i=0;i<count;i++){
   const theta=a+i*.41+.1*r(),rad=(.009+r()*.0045)*(mango?1.12:1)
   const origin=offset(p,theta,w*.51,-h*.095)
   const end=offset(origin,theta,w*.299,-h*(.56+.194*r())-.005)
   m.limb([origin,end],[.0017,.001],0x61562d,4)
   const size=rad*(mango||pear?1.54:species==='limoeiro'?1.24:.98)
   const c=dye(color,.81+r()*.31,pear?0x728234:0xffb50f,r()*(mango?.4:.135))
   m.cluster(offset(end,theta,.003,-size*.83),rad,size,rad*.97,c,theta,.049,7)
   m.blade(end,offset(end,theta+.97,.028,.011),theta+.97,.008,.004,0x678332)
 }
}
function curtain(m,p,a,w){
 const r=m.r
 for(let i=0;i<4;i++){
   const b=a-.94+i*.62
   let start=offset(p,b,w*.76)
   const fall=Math.min(start[1]-.045,.21+.29*r())
   const dir=offset(start,b,w*.28,-fall)
   for(let k=1;k<=6;k++){
     const end=offset(lerp(p,dir,k/6),b,w*.7*(1-k/6))
     m.blade(start,end,b,.014,.006,dye(0x689c3a,.7+r()*.53))
     const side=b+(k%2?1.4:-1.4)
     m.blade(start,offset(start,side,.029,-.071),side,.012,.005,0x94af43)
     start=end
   }
 }
}
export function broadleaf(m,season,{species,leaf,trunk,fruit}){
 const r=m.r,[wide,fork,low,radius]=habits[species]||[1,.26,.533,.038]
 const spire=species==='cipreste',umbrella=species==='araucaria',weeping=species==='salgueiro'
 const blossomColor=bloom[species],light=species==='betula'||species==='eucalipto'
 const tilt=(r()-.5)*(spire||umbrella?.022:.159)
 const knee=[tilt*.57,fork*.42,0],split=[tilt,fork,.009],elbow=[tilt-.031,fork+(.81-fork)*.43,.027]
 const peak=[tilt+.014,.878,.004]
 const spine=[[0,0,0],[tilt*.15,.032,0],knee,split,elbow,peak]
 if(umbrella||spire)for(const p of spine){p[0]*=.19;p[2]*=.15}
 const radii=[1.32,1.17,1,.83,.54,.13].map(v=>v*radius)
 m.limb(spine,radii,trunk,10,true)
 // Ranhuras que seguem as curvas do tronco e marcas horizontais da bétula.
 for(let j=0;j<18;j++){
   const a=j*golden
   const segment=j%3,t=(j*13%19)/24
   const point=u=>lerp(spine[segment],spine[segment+1],u)
   const rad=u=>radii[segment]*(1-u)+radii[segment+1]*u
   const birch=species==='betula'
   const tint=dye(trunk,birch?.243:j%3===1?1.28:.672)
   const from=offset(point(t),a,rad(t)*.982)
   const q=birch?t+.027:Math.min(t+.417,1)
   const upper=offset(point(q),a+(birch?.653:.079),rad(q)*.969)
   const k=m.vertex(from,tint)
   m.vertex(offset(point((t+q)*.5),a+.157,rad((t+q)*.5)*1.021),tint)
   m.vertex(upper,tint)
   m.indices.push(k,k+1,k+2)
 }
 // Contrafortes rasos, modelados até o nível do solo.
 for(let i=0;i<5;i++){
   const a=i*golden+r()*.38,l=radius*(2.05+r()*1.385)
   const end=offset([0,0,0],a,l)
   const k=m.vertex(end,dye(trunk,.53))
   m.vertex(offset([0,0,0],a-.57,radius*1.16),dye(trunk,.66))
   m.vertex(offset([0,0,0],a+.57,radius*1.16),dye(trunk,.71))
   m.vertex(offset(lerp(spine[1],knee,.44),a,radius*.81),dye(trunk,1.08))
   m.indices.push(k,k+1,k+3,k,k+3,k+2,k+1,k+2,k+3)
 }
 const orchard=!!fruit||['sombra','carvalho','quaresmeira','manacá','bordo'].includes(species)
 const count=spire?19:umbrella?13:orchard?14:light?12:11
 const flat=umbrella||species==='acacia'||species==='flamboyant'
 const oval=species==='abacateiro'||species==='manacá'||species==='ipe_roxo'
 const phase=r()*6.28
 for(let i=0;i<count;i++){
   const t=i/(count-1),a=i*golden+phase+r()*.51
   const profile=flat?1-t**2.6*.873:oval?.69+.259*Math.sin(t*4.29)-t*t*.21:orchard?.884+Math.sin(3.951*t)*.249-.516*t*t:1-.828*t**1.676
   const reach=wide*(.241+r()*.102)*profile
   const y=low+(.88-low)*t+(r()-.5)*(flat?.072:.112)
   const root=t<.57?lerp(split,elbow,t/.57):lerp(elbow,peak,(t-.57)/.43*.76)
   const tip=offset([tilt*.7,y,.012],a,reach)
   const bend=offset(lerp(root,tip,.34+r()*.231),a-1.22,(r()-.53)*wide*.154,umbrella?-.076:(r()-.733)*.093)
   const joint=offset(lerp(bend,tip,.59),a+.92,.023*wide,.013)
   const size=radius*(.51-.23*t)
   m.limb([root,bend,joint,tip],[size,size*.79,size*.46,.003],trunk)
   const span=(.102+r()*.079)*(orchard?1.038:1)*(light?.78:1)*(umbrella?.78:1)*(spire?1-t*.48:1)
   const depth=span*(spire?Math.min(1.17,y*.486/span):umbrella?.384:species==='acacia'?.448:flat?.576:light?.755:blossomColor?.698:orchard?.829:.741)
   const green=dye(leaf,.57+t*.26+r()*.192,0x163d37,.129)
   m.cluster(tip,span*wide,depth*.939,span*wide*.93,green,a,.199,8)
   if(!spire&&i%2===0){
     const inner=offset(lerp(joint,tip,.26),a+1.576,.056*wide,depth*.27)
     m.cluster(inner,span*wide*.761,depth*.81,span*wide*.83,dye(green,1.117),a+1,.241)
   }
   for(let j=0;j<4;j++){
     const theta=a+(j-1.39)*1.399+r()*.4
     const p=offset(tip,theta,wide*span*(.685+r()*.34),depth*(j===3?.762:r()*1.023-.341))
     const w=span*wide*(.479+r()*.314),h=depth*(.477+r()*.448)
     m.limb([joint,offset(lerp(joint,p,.64),theta,.016,-.019),p],[size*.445,.004,.0019],trunk,4)
     const warm=species==='bordo'?0xff8b11:0xb7c941
     const tone=dye(leaf,.686+t*.236+r()*.32,warm,r()*(species==='bordo'?.44:.146))
     m.cluster(p,w,h,w*.875,tone,theta,.208,7)
     for(let l=0;l<3;l++){
       const dir=theta+(l-1)*1.89,sz=.252+r()*.302
       const edge=offset(p,dir,w*(.659+r()*.296),h*(r()*.938-.289))
       m.cluster(edge,w*sz,h*sz,w*sz*.854,dye(tone,.827+r()*.493),dir,.27,5)
     }
     clusterLeaves(m,p,theta,w,h,tone,light||weeping)
     if(!spire&&!umbrella){
       fringe(m,p,theta-.461,w,h,tone,light||weeping||species==='mangueira')
       if(j!==3)fringe(m,p,theta+.668,w,h,tone,light||weeping)
     }
     if(blossomColor&&(species!=='flamboyant'||r()>.34))blossom(season,p,theta,w,h,blossomColor,species)
     if(fruit&&j<3&&r()>.145)harvest(season,p,theta,w,h,fruit,species)
     if(weeping&&i<8&&j<3)curtain(m,p,theta,w)
   }
 }
}

import {ondas} from './mar.js'
import {sailTrack} from '../hydro.js'
import {harbor} from './harbor.js'
import {group,pi,seed} from '../mesh.js'
import {loft,palm,canopy} from './forms.js'
const white=0xf6efda,navy=0x193849,wood=0xb77642,rail=0xb4bcb6
function sail(s,g,side,bottom,top,reach,color,stripes){
 const root=group(g,.529,0,0)
 root.rotation.y=side*.203
 const div=14
 for(let i=0;i<div;i++){
   const vec=[],tone=stripes.includes(i)?color:white
   function point(k,j){
     const f=k/div,p=j/6
     return [side*(.091+reach*(1-f)*p),bottom+f*(top-bottom)+.18*(1-f)*p,.349*Math.sin(pi*p)*(1-f)+.056*f]
   }
   for(let j=0;j<6;j++){
     const a=point(i,j),b=point(i,j+1),c=point(i+1,j),d=point(i+1,j+1)
     for(const [p,q,r] of [[a,b,c],[c,b,d]])vec.push(...p,...q,...r,...p,...r,...q)
   }
   s.surface(root,'pano-'+side+'-'+i,tone,vec)
 }
}
export function yacht(s,g,{trim=0xd47a38,sailing,solid,collider,duration=12}={}){
 if(sailing||solid||collider){
   const hull=group(g)
   hull.name='Casco navegável'
   yacht(s,hull,{trim})
   const desired=sailTrack({...sailing,duration})
   let sample=desired
   s.move(hull,(o,t)=>{
     const a=sample(t)
     o.position.set(a.x,a.y,a.z)
     o.rotation.set(a.roll,a.yaw,a.pitch,'YXZ')
   })
   trail(s,g,0,0,0,t=>sample(t))
   return {vessel:true,desired,mass:sailing?.mass??2150,size:[7.61,8.13,2.79],offset:[.29,3.29,0],bind:fn=>{sample=fn}}
 }
 const {box,bar,cyl,orb}=s
 const outline=[[-3.14,.794,.11],[-2.73,1.028,.023],[-1.16,1.091,0],[.91,.989,.063],[2.23,.642,.224],[3.16,.266,.391],[3.791,.018,.527]]
 function ring(scale,y,run=1){
   return [...outline,...[...outline].reverse().map(([x,z,h])=>[x,-z,h])].map(([x,z,h])=>[x*run,y+h,z*scale])
 }
 loft(s,g,'quilla',navy,[ring(.38,-.47,.901),ring(.812,-.047,.963),ring(.918,.202,.984)])
 loft(s,g,'banda',trim,[ring(.918,.202,.984),ring(.942,.273,.987)],{cap:false})
 loft(s,g,'casco',white,[ring(.942,.273,.987),ring(1,.669)],{cap:false})
 loft(s,g,'regala',navy,[ring(1,.669),ring(1.035,.747)],{cap:false})
 loft(s,g,'cubierta',wood,[ring(.993,.747),ring(.991,.789)])
 for(const a of [-1,1]){
   const railPoints=outline.map(([x,z,y])=>[x,y+1.248,z*a])
   s.arc(g,rail,railPoints,.023)
   for(const [x,y,z] of railPoints)bar(g,white,[x,y-.538,z],[x,y,z],.024)
   for(let j=-1;j<3;j++)orb(g,navy,-.589+j*.693,.472,1.067*a,.128,.104,.058,1)
   for(const dx of [-2.55,-2.184,1.679])bar(g,navy,[dx,.801,a*.934],[dx,.256,a*1.116],.032)
   for(const x of [-2.565,1.651])cyl(g,white,x,.478,a*1.088,.091,.411,9)
   bar(g,rail,[.518,6.648,0],[-1.644,.803,a*.965],.016)
 }
 box(g,white,-.56,1.071,0,2.436,.573,1.522)
 box(g,navy,-.624,1.451,0,1.78,.491,1.415)
 box(g,white,-.68,1.733,0,2.168,.12,1.654)
 for(const a of [-1,1]){
   for(const x of [-1.45,-.85,-.174,.242])box(g,white,x,1.476,.716*a,.063,.483,.055)
   box(g,0x36647c,-.643,1.108,a*.779,1.515,.186,.041)
   box(g,white,-2.58,1.016,a*.62,.802,.426,.29)
 }
 cyl(g,rail,.515,3.874,0,.056,6.216,10,.714)
 bar(g,rail,[.51,6.847,0],[3.637,1.189,0],.016)
 bar(g,navy,[.504,1.967,0],[-2.87,2.166,-.661],.058)
 sail(s,g,-1,2.012,6.697,3.361,trim,[0,1,10])
 sail(s,g,1,1.517,6.363,2.786,navy,[1,2])
 box(g,trim,.214,6.889,0,.562,.286,.049)
}
// A esteira fica no plano do mar, independente da inclinação e da arfagem do casco.
function trail(s,g,x,z,sea,sample){
 const wake=group(g,x,sea,z)
 wake.rotation.y=.216
 for(const a of [-1,1])for(let j=0;j<26;j++){
   const spray=s.orb(wake,j%3?0x9bdfda:0xd8f1de,0,.027,0,.318,.029,.074)
   spray.rotation.y=a*.403
   s.move(spray,(o,t)=>{
     const u=((j/26+t*.226)%1)
     o.position.set(-1.951-6.04*u,.02+.009*Math.sin(j+t*6),a*(1.098+2.458*u+.104*Math.sin(j+t*3)))
     o.scale.x=.062+.476*Math.sin(u*Math.PI)
     o.scale.z=.041+.081*(1-u)
   })
 }
 s.move(wake,(o,t)=>{
   const a=sample(t)
   o.position.set(x+a.x,sea,z+a.z)
   o.rotation.y=a.yaw
   o.visible=a.speed>.045
   o.scale.x=Math.min(1.5,.44+Math.abs(a.speed)*.81)
 })
}
export function marina(s,g,duration=60){
 harbor(s,g)
 const r=seed(189),sea=.306
 s.box(g,0x207e91,0,sea-.151,92,410,.302,86)
 ondas(s,g,{nome:'mar',x0:-150,x1:150,z0:50,z1:132,y:sea-.004,altura:.06,malha:1.3,cresce:.022,espuma:80})
 for(let j=-45;j<46;j++){
   const band=group(g,j,sea,49.55)
   for(let i=0;i<3;i++){
     const crest=s.orb(band,[0xb6e5d4,0x69c5bf,0x399fa3][i],0,.008+.004*i,.34*i,.772,.036,.22+.084*i)
     crest.rotation.y=.15*Math.cos(.74*j+i)
   }
   s.move(band,(o,t)=>o.position.z=49.545+.189*Math.sin(j*.64+t*2.153)+.141*Math.cos(t*2.754))
 }
 for(let i=0;i<316;i++){
   const z=49.119+r()*44,x=r()*130-65
   const wave=s.orb(g,[0x3399a4,0x3d9fac,0x61b9bd][i%3],x,sea+.014,z,.391+1.27*r(),.026,.047+.061*r())
   wave.rotation.y=.17*(r()-.5)
 }
 for(const [index,x,z] of [[0,17,67],[1,-23,58],[2,-42,74]]){
   // O percurso existente tem velocidade mundial (+0,674, -0,148) m/s.
   // Resolver tração = arrasto mantém os enquadramentos antigos sem teletransporte.
   const speed=Math.hypot(.674,.148),heading=Math.atan2(.148,.674)
   const wind=speed+Math.sqrt((96*speed*speed+35*speed)/8)
   const sample=sailTrack({duration,heading,speed,wind,waves:.084,phase:index*2.17,controls:[{time:0,sheet:.5}]})
   trail(s,g,x,z,sea,sample)
   const boat=group(g)
   boat.name='Veleiro '+index
   yacht(s,boat,{trim:[0xc95132,0x395389,0xe1a12b][index]})
   boat.rotation.order='YXZ'
   s.move(boat,(o,t)=>{
     const a=sample(t)
     o.position.set(x+a.x,sea+.124+a.y,z+a.z)
     o.rotation.set(a.roll,a.yaw,a.pitch,'YXZ')
   })
 }
 for(let i=-9;i<=9;i++)palm(s,g,i*4.582,.162,43.797+r()*.576,4.115+r()*1.846)
 for(const a of [-1,1]){
   for(let i=0;i<14;i++){
     const z=48+i*1.785
     s.orb(g,i%2?0x686e66:0x798174,a*44+1.18*r(),.201,z,1.675+r(),.94+r(),1.98,1)
   }
   for(let i=0;i<22;i++){
     const z=52+r()*18
     canopy(s,g,a*(47+r()*8),.11,z,2.765+r()*3.46,i%3)
   }
 }
}

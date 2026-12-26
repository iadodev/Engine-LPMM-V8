import {group,pi,seed} from '../mesh.js'
import {loft} from './forms.js'
const steel=0xb0bfc5,shadow=0x435366,iron=0x273241,ivory=0xffebc6
function loop(y,r,n=24){
 return Array.from({length:n},(_,i)=>[Math.sin(i*2*pi/n)*r,y,Math.cos(i*2*pi/n)*r])
}
function pan(s,g){
 loft(s,g,'fundo',shadow,[loop(0,.102),loop(.005,.11),loop(.035,.13)],{cap:false})
 s.cyl(g,iron,0,.004,0,.108,.008,24)
 loft(s,g,'esmalte',iron,[loop(.036,.126),loop(.008,.106)],{cap:false})
 loft(s,g,'borda de inox',steel,[loop(.035,.13),loop(.038,.13),loop(.038,.126),loop(.036,.126)],{cap:false})
 s.box(g,steel,0,.028,-.147,.027,.012,.054)
 s.rounded(g,0x993b29,0,.038,-.225,.036,.023,.136,.008).rotation.x=.076
 for(const a of [-1,1])s.orb(g,steel,a*.014,.026,-.115,.0041)
 s.cyl(g,iron,0,.056,-.27,.008,.002,10)
}
function wrench(s,g){
 s.rounded(g,steel,0,.007,-.008,.035,.014,.202,.005)
 s.rounded(g,shadow,0,.015,-.015,.022,.003,.137,.001)
 const ring=group(g,0,.007,-.113)
 loft(s,ring,'olhal',steel,[loop(-.006,.017),loop(.006,.017),loop(.006,.009),loop(-.006,.009),loop(-.006,.017)],{cap:false})
 s.rounded(g,shadow,0,.009,.098,.079,.022,.049,.007)
 for(const a of [-1,1]){
   s.rounded(g,steel,a*.027,.009,.135,.021,.021,.055,.004)
   s.box(g,0x83949f,a*.015,.009,.143,.004,.018,.029)
 }
 for(let j=-3;j<=3;j++)s.cyl(g,j%2?steel:iron,j*.0045,.016,.098,.011,.0045,10).rotation.z=pi/2
}
function rack(s,g,p){
 const c=p.cor
 for(const a of [-1,1])s.box(g,c,a*.432,.5,0,.036,1,.458)
 s.box(g,0x564338,0,.502,-.217,.832,.965,.022)
 for(let i=0;i<=4;i++){
   const y=.03+i*.238
   s.box(g,c,0,y,0,.865,.032,.458)
   if(i===4)break
   for(let j=-1;j<=1;j++)for(const a of [-1,1]){
     const shoe=group(g,j*.27+(i===3?0:a*.062),y,i===3?a*.082:.007)
     if(i===3){
       const side=j===1?-1:1
       shoe.rotation.y=side*pi/2
       // Centraliza a extensão assimétrica do bico e do calcanhar na baia.
       shoe.position.x-=side*.027
     }
     const x=0
     const color=[0xb35c36,0xe5b847,0x237277,0xa7aba8,0x333d53][(2*i+j+1)%5]
     s.rounded(shoe,ivory,x,.034,.026,.107,.036,.252,.016)
     s.rounded(shoe,color,x,.078,.018,.105,.068,.224,.026)
     s.rounded(shoe,color,x,.123,-.042,.105,.097,.123,.023)
     s.orb(shoe,iron,x,.17,-.049,.038,.006,.047,1)
     for(let l=0;l<3;l++)s.box(shoe,ivory,x,.114,.038+l*.022,.079,.007,.009)
     s.orb(shoe,color,0,.073,.112,.05,.03,.042,1)
   }
 }
}
function dish(s,g){
 const rng=seed(4)
 s.cyl(g,0xc9e2e9,0,.001,0,.05,.002,32,1,.67)
 s.cyl(g,0x9ac7c8,0,.0048,0,.046,.0056,32)
 loft(s,g,'vidro',0xa8ceda,[loop(.002,.05),loop(.012,.05),loop(.012,.048),loop(.002,.048)],{cap:false,alpha:.45})
 loft(s,g,'anel',0xf7ffff,[loop(.0118,.0503),loop(.0126,.0503),loop(.0126,.0478),loop(.0118,.0478)],{cap:false})
 loft(s,g,'tampa',0xc3e8ed,[loop(.006,.052),loop(.015,.052),loop(.015,.05)],{cap:false,alpha:.44})
 s.cyl(g,0xd9fcff,0,.0154,0,.051,.0007,32,1,.18)
 s.arc(g,steel,loop(.0158,.0517,32).concat([[0,.0158,.0517]]),.00056,5)
 for(let i=0;i<31;i++){
   const a=i*2.4,d=.041*Math.sqrt(rng()),r=.00058+.00151*rng()
   s.orb(g,i%2?0xa05f77:0xfff5cb,Math.cos(a)*d,.0076,Math.sin(a)*d,r,.00081,r,1)
 }
}
export const fixtures={frigideira:pan,chave_inglesa_obj:wrench,placa_petri:dish,sapateira_madeira:rack,sapateira_preto:rack,sapateira_branco:rack}
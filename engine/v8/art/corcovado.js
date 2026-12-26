import {group,pi} from '../mesh.js'
import {sculpture,loft} from './forms.js'
const ivory=0xe1e0d6,shaded=0xb4bcb7,ridge=0xf3f1e6,hair=0x9ca8a2
export function redeemer(s,g){
 const {box,cyl,bar,orb}=s
 const base=group(g)
 for(let i=0;i<5;i++)cyl(base,i%2?0x92938c:0xa3a397,0,.085+i*.168,0,2.43-i*.147,.168,12)
 for(const [y,w,h,d,c] of [[.929,2.87,.178,2.33,0x807d75],[1.661,2.566,1.31,2.076,0x686b68],[2.315,2.84,.116,2.351,0x949387],[2.421,2.967,.105,2.452,0xb1b1a8]])box(base,c,0,y,0,w,h,d)
 for(let i=-4;i<=4;i++)box(base,0x828680,.277*i,1.653,1.047,.019,1.22,.028)
 box(base,0xa7905d,0,1.73,1.081,.867,.672,.044)
 box(base,0x4f534b,0,1.73,1.115,.774,.592,.043)
 for(let k=0;k<4;k++)box(base,0xb8a574,0,1.879-k*.096,1.141,k===0?.429:.551,.018,.013)
 const mantle=group(g)
 mantle.name='Cristo · manto'
 sculpture(s,mantle,'túnica',ivory,[[2.478,1.138,.865],[2.671,1.121,.838],[4.145,.998,.738],[5.92,.842,.592],[7.08,.764,.554],[7.87,.852,.594],[8.429,1,.618],[8.732,.949,.514],[8.932,.523,.387],[9,.295,.281]],36,.035)
 // Pregas em leque correm do peito à bainha, com diferentes comprimentos e profundidades.
 for(const sign of [-1,1]){
   for(let j=0;j<5;j++){
     const side=j*.182+.067
     const line=[[2.508,1.109,.859],[4.205,.983,.722],[5.91,.838,.585],[7.1,.752,.542],[7.982,.78,.59],[8.519,.804,.562]]
     const pleats=line.map(([y,w,d],i)=>{
       const f=side*(1-i*.092)+i*.011
       const x=sign*f*w,z=Math.sqrt(1-f*f)*d,r=.071-i*.006
       return [[x-r,y,z-.049],[x,y,z+r],[x+r,y,z-.049]]
     })
     loft(s,mantle,'prega'+j+'/'+sign,j%2?0xced2ca:ivory,pleats)
   }
   const arm=group(mantle)
   arm.name=sign===1?'Manga direita':'Manga esquerda'
   // Perfis fechados de tecido em torno do próprio braço, sem peças entre braços e tronco.
   const sections=[[.52,8.886,7.29,.522],[.94,8.719,7.446,.473],[1.61,8.7,7.862,.398],[2.31,8.692,8.104,.327],[3.06,8.726,8.219,.269],[3.278,8.721,8.232,.267]]
   const rings=sections.map(([x,high,low,d])=>Array.from({length:14},(_,i)=>{
     const a=i*pi/7
     return [x*sign,(high+low)*.5+Math.cos(a)*(high-low)*.5,Math.sin(a)*d*(i%2?1.082:.933)]
   }))
   loft(s,arm,'manga'+sign,ivory,rings,{flip:sign<0})
   const hand=group(arm,3.19*sign,8.558,0)
   const knuckles=[[0,.102,.144],[.173,.086,.105],[.371,.116,.087],[.486,.098,.074]]
   loft(s,hand,'palma'+sign,ridge,knuckles.map(([x,h,w])=>Array.from({length:10},(_,i)=>[x*sign,Math.cos(i*pi/5)*h,Math.sin(i*pi/5)*w])),{flip:sign<0})
   for(let i=0;i<4;i++){
     const dy=.074-.048*i
     bar(hand,ivory,[.416*sign,dy,.019],[sign*(.69-Math.abs(1-i)*.046),dy+.015,.038],.034,7)
   }
   bar(hand,ivory,[.284*sign,.067,.04],[.41*sign,.238,.094],.049,7)
   s.arc(mantle,ridge,[[.454*sign,8.876,.255],[.332*sign,8.746,.445],[.202*sign,8.581,.574],[0,8.522,.624]],.039)
   s.arc(mantle,shaded,[[.489*sign,8.854,.24],[.393*sign,8.68,.392],[.287*sign,8.392,.593],[0,8.24,.644]],.031)
 }
 orb(mantle,0xc3bba3,0,8.065,.652,.173,.223,.082,1)
 box(mantle,ridge,0,8.332,.659,.04,.152,.044)
 box(mantle,ridge,0,8.361,.664,.111,.037,.047)
 cyl(g,ivory,0,9.008,0,.249,.516,12)
 const face=group(g,0,9.111,.131)
 face.rotation.x=.127
 sculpture(s,face,'cabelo pedra',hair,[[-.18,.493,.268,-.203],[.187,.432,.316,-.193],[.691,.413,.354,-.118],[.913,.303,.293,-.076],[.989,.147,.141,-.074],[1,.02,.028,-.081]],20)
 sculpture(s,face,'face pedra',ivory,[[.089,.144,.112,.221],[.225,.26,.205,.134],[.434,.323,.28,.088],[.72,.324,.295,.075],[.872,.235,.192,.079],[.903,.119,.147,.039]],16)
 for(const sign of [-1,1]){
   const pt=(x,y,z)=>[x*sign,y,z]
   s.arc(face,hair,[pt(.022,.887,.198),pt(.263,.772,.259),pt(.341,.583,.114),pt(.358,.181,.113),pt(.449,-.106,.058)],.061)
   bar(face,shaded,pt(.041,.594,.366),pt(.229,.615,.288),.031)
   bar(face,0x7e8a82,pt(.066,.512,.348),pt(.206,.534,.29),.018)
   bar(face,ridge,pt(.071,.49,.346),pt(.2,.504,.299),.016)
   bar(face,0x949b90,pt(.032,.306,.399),pt(.162,.239,.322),.032)
 }
 sculpture(s,face,'nariz',ridge,[[.333,.069,.068,.394],[.392,.059,.062,.394],[.596,.034,.028,.345]],8)
 sculpture(s,face,'barba',shaded,[[.007,.099,.079,.257],[.119,.196,.13,.231],[.256,.246,.119,.195],[.335,.259,.054,.152]],12)
 box(face,0x747f76,0,.221,.355,.148,.018,.03)
}

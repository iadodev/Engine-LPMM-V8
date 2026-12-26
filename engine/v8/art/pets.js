import {group} from '../mesh.js'

// Felino deitado. A escala é dada pelo comprimento do tronco (0,48 m).
export function tabby(s,g,{coat=0xd6843b}={}){
 const {orb,bar,cyl}=s,white=0xfff1d7,black=0x331f22,stripe=0x773923
 const trunk=orb(g,coat,.058,.143,-.067,.248,.153,.174,1)
 s.move(trunk,(o,t)=>o.scale.y=.154+.006*Math.sin(3.576*t))
 orb(g,coat,.176,.093,.037,.123,.108,.113,1)
 for(const k of [-1,1]){
   orb(g,white,-.142+.061*k,.048,.091,.081,.052,.092,1)
 }
 for(let j=0;j<3;j++)orb(g,stripe,.035+j*.063,.213,-.05,.021,.093-j*.009,.123,1).rotation.z=-.221
 const head=group(g,-.127,.213,.045)
 s.move(head,(p,t)=>{
   const u=Math.max(0,Math.min(1,(t-.442)*1.146))
   const f=u*u*(3-2*u)
   p.position.y=.198+.086*f
   p.rotation.set(.269-.41*f,-.551*f,.042+.108*Math.sin(3*t))
 })
 orb(head,coat,0,0,0,.165,.154,.15,1)
 for(const k of [-1,1]){
   cyl(head,coat,k*.104,.137,.002,.078,.169,5,.048).rotation.z=-.373*k
   cyl(head,0xe5a28c,k*.109,.153,.035,.046,.096,5,.051).rotation.z=-.373*k
   const eye=orb(head,black,.071*k,.011,.132,.021,.031,.013,1)
   s.move(eye,(o,t)=>o.scale.y=.005+.026*Math.max(0,Math.min(1,(t-.779)*4)))
   orb(head,white,k*.036,-.052,.134,.059,.046,.036,1)
   for(let i=0;i<3;i++)bar(head,white,[k*.062,-.056,.144],[k*.201,-.083+.026*i,.148],.003,5)
 }
 for(let i=-1;i<=1;i++)orb(head,stripe,i*.035,.098,.097,.013,.042,.019,1)
 orb(head,black,0,-.03,.173,.024,.016,.01)
 const tail=group(g,.244,.079,.014)
 s.move(tail,(p,t)=>p.rotation.y=.115*Math.sin(t*4.216))
 const point=i=>[.128*Math.sin(i*.366)-.027*i,.064*Math.max(0,i-7)*.44,.091*(1-Math.cos(i*.366))]
 for(let i=0;i<10;i++)bar(tail,i%3===0?stripe:i===9?white:coat,point(i),point(i+1),.039,8)
}

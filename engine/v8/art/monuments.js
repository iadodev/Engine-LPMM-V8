// Dama da baía: estátua com pedestal em degraus, manto pregueado, rosto, coroa, tocha e livro.
import {group,pi} from '../mesh.js'
import {lamp,loft,sculpture} from './forms.js'
const cobre=0x6db9a0,claro=0x8fd0b8,sombra=0x4d9680,pedra=0xc9bfa8,escura=0xa3987f,ouro=0xffc130
export function liberty(s,g){
 const {box,cyl,bar,orb}=s
 for(const [y,w,h,c] of [[.12,3.6,.24,escura],[.34,3.1,.2,pedra],[.52,2.7,.16,escura]])box(g,c,0,y,0,w,h,w)
 box(g,pedra,0,1.27,0,2.1,1.34,2.1);box(g,escura,0,1.99,0,2.42,.14,2.42);box(g,pedra,0,2.12,0,2.24,.14,2.24)
 for(let k=0;k<4;k++){
   const f=group(g);f.rotation.y=k*pi/2
   for(const a of [-1,1])box(f,escura,a*.92,1.27,1.06,.16,1.34,.06)
   for(let i=-1;i<=1;i++)box(f,escura,i*.48,1.27,1.055,.3,.94,.04)
   if(k===0)box(f,0x4f5a50,0,1.27,1.085,.86,.44,.03)
 }
 const m=group(g,0,2.19,0)
 sculpture(s,m,'dama manto',cobre,[[0,.86,.74],[.25,.84,.72],[1.4,.7,.59],[2.35,.57,.45],[2.72,.6,.46],[3.05,.63,.42],[3.28,.45,.32],[3.36,.21,.19]],22,.035)
 for(let i=0;i<9;i++){
   const a=-1.2+i*.3,x=Math.sin(a),z=Math.cos(a)
   s.arc(m,i%2?claro:sombra,[[x*.86,.04,z*.74],[x*.72,1.4,z*.61],[x*.58,2.35,z*.47]],.045)
 }
 // Faixa do manto cruzando o peito até o ombro esquerdo.
 for(let i=0;i<4;i++)s.arc(m,i%2?claro:sombra,[[-.52,2.2-i*.09,.3],[-.1,2.52-i*.09,.5],[.36,2.92-i*.09,.4],[.52,3.12-i*.06,.12]],.05)
 cyl(m,cobre,0,3.45,0,.17,.26,12)
 const c=group(m,0,3.52,.02)
 sculpture(s,c,'dama rosto',claro,[[0,.12,.12,.06],[.08,.2,.2,.04],[.24,.26,.26,.01],[.42,.27,.27,0],[.56,.22,.23,-.02],[.64,.1,.12,-.03]],14)
 sculpture(s,c,'dama cabelo',sombra,[[.05,.2,.16,-.16],[.2,.3,.24,-.11],[.42,.32,.27,-.07],[.6,.25,.24,-.05],[.7,.1,.1,-.05]],14)
 for(const a of [-1,1]){
   bar(c,sombra,[a*.05,.4,.265],[a*.17,.41,.225],.018);orb(c,0x35705f,a*.1,.355,.243,.032,.017,.02)
   s.arc(c,sombra,[[a*.03,.6,.2],[a*.2,.5,.2],[a*.27,.3,.08],[a*.25,.1,-.02]],.05)
 }
 loft(s,c,'dama nariz',claro,[[[-.035,.25,.24],[.035,.25,.24],[0,.25,.315]],[[-.014,.39,.25],[.014,.39,.25],[0,.39,.278]]])
 bar(c,sombra,[-.06,.17,.247],[.06,.17,.247],.016)
 // Diadema com sete raios de comprimento crescente até o centro.
 cyl(c,cobre,0,.56,-.01,.31,.11,18,1.08);cyl(c,claro,0,.62,-.01,.345,.035,18)
 for(let i=0;i<9;i++)box(c,0x2f6b5c,Math.sin((i-4)*.28)*.325,.555,Math.cos((i-4)*.28)*.325-.01,.05,.055,.02).rotation.y=(i-4)*.28
 for(let i=0;i<7;i++){
   const a=(i-3)*.42,l=.62-.035*Math.abs(i-3)
   const raio=bar(c,claro,[Math.sin(a)*.3,.66,.05],[Math.sin(a)*(.3+l),.66+Math.cos(a)*l,.05],.045,4);raio.scale.x=.05;raio.scale.z=.03
 }
 // Braço direito erguido, manga solta, mão fechada e tocha com galeria.
 s.arc(m,cobre,[[-.5,3.02,0],[-.74,3.5,.04],[-.82,4.1,.06]],.17,10);orb(m,cobre,-.5,3.02,0,.23,.24,.24,1);orb(m,cobre,-.74,3.5,.04,.17,.17,.17,1)
 cyl(m,sombra,-.62,3.27,.02,.2,.3,10,.86).rotation.z=.45
 orb(m,claro,-.83,4.2,.07,.13,.15,.13,1);for(let i=0;i<4;i++)bar(m,claro,[-.92,4.13+i*.05,.16],[-.75,4.13+i*.05,.19],.03,6)
 cyl(m,sombra,-.83,4.42,.07,.06,.72,10,1.5);cyl(m,cobre,-.83,4.82,.07,.17,.12,14,1.5);cyl(m,claro,-.83,4.91,.07,.29,.05,16)
 for(let i=0;i<10;i++)bar(m,claro,[-.83+.27*Math.cos(i*pi/5),4.92,.07+.27*Math.sin(i*pi/5)],[-.83+.27*Math.cos(i*pi/5),5.06,.07+.27*Math.sin(i*pi/5)],.016,5)
 const chama=lamp(sculpture(s,m,'dama chama',ouro,[[4.93,.12,.12,.07],[5.1,.21,.2,.07],[5.32,.15,.16,.09],[5.52,.06,.07,.06],[5.66,.012,.012,.05]],9,.1),0xff9a1e,.55)
 chama.position.x=-.83
 // Braço esquerdo dobrado segura o livro contra o corpo.
 s.arc(m,cobre,[[.5,3,0],[.76,2.42,.14],[.52,2.2,.5]],.16,10);orb(m,cobre,.5,3.0,0,.22,.23,.23,1);orb(m,cobre,.76,2.42,.14,.17,.17,.17,1)
 const l=group(m,.5,2.5,.52);l.rotation.set(-.2,.42,-.16)
 box(l,sombra,0,0,0,.56,.86,.11);box(l,claro,0,0,.06,.48,.78,.02);for(let i=0;i<4;i++)box(l,sombra,0,.22-i*.13,.073,.34-(i%2)*.09,.03,.008)
 for(let i=0;i<4;i++)bar(m,claro,[.4+i*.055,2.12,.53],[.41+i*.055,2.18,.64],.032,6)
}

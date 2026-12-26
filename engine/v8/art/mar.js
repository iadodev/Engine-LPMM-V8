import {group,seed} from '../mesh.js'
import {tinta} from './garden.js'
// Mar e rio em facetas: malha irregular de ondas em quatro tons, com brilho, e cristas de espuma que passam.
// y é o nível da água lisa que fica por baixo; as ondas ocupam de y+.01 a y+.01+2*altura.
const tons=[0x1f7f9f,0x2589a7,0x2c97b3,0x43adc3]
export function ondas(s,g,{nome,x0,x1,z0,z1,y,altura=.07,malha=2.3,cresce=.05,espuma=60,corre=[.35,.12]}){
 const r=seed(nome.length*977+Math.round(z1*7)),agua=group(g),linhas=[]
 for(let z=z0,p=malha;z<z1+p;z+=p,p*=1+cresce){
   const n=Math.max(2,Math.round((x1-x0)/p)),l=[]
   for(let i=0;i<=n;i++){
     const x=x0+(x1-x0)*i/n+(i%n?(r()-.5)*p*.6:0),q=z+(r()-.5)*p*.5
     l.push([x,y+.01+altura*(1+.55*Math.sin(x*.62+z*.35)*Math.cos(z*.8-x*.21)+.45*(r()*2-1)),q])
   }
   linhas.push(l)
 }
 const lados=tons.map(()=>[])
 const tri=(a,b,c)=>{const h=((a[1]+b[1]+c[1])/3-y-.01-altura)/altura+(r()-.5)*.9,k=h>.5?3:h>.08?2:h>-.34?1:0;lados[k].push(...a,...b,...c)}
 // Costura duas fileiras com número de pontos diferente, andando sempre pela que está mais atrás em x.
 for(let j=0;j+1<linhas.length;j++){
   const a=linhas[j],b=linhas[j+1];let i=0,k=0
   while(i<a.length-1||k<b.length-1){
     if(k===b.length-1||i<a.length-1&&a[i+1][0]<=b[k+1][0]){tri(a[i],b[k],a[i+1]);i++}
     else{tri(a[i],b[k],b[k+1]);k++}
   }
 }
 lados.forEach((l,i)=>s.surface(agua,nome+'/onda'+i,tinta(tons[i],.24),l))
 // As cristas passam mais depressa que a malha e somem na borda sem salto: o vaivém é senoidal.
 const cristas=group(g),fio=[]
 for(let i=0;i<espuma;i++){
   const x=x0+3+r()*(x1-x0-6),z=z0+1+r()**1.6*(z1-z0-3),w=.5+r()*1.3,d=.035+r()*.05,h=y+.03+2*altura,cv=.12+r()*.2
   for(let k=0;k<4;k++){
     const a=k/4*2-1,b=(k+1)/4*2-1,f=u=>cv*u*u,e=u=>d*(1-u*u)+.006
     fio.push(x+a*w,h,z+f(a)-e(a),x+a*w,h,z+f(a)+e(a),x+b*w,h,z+f(b)+e(b),x+a*w,h,z+f(a)-e(a),x+b*w,h,z+f(b)+e(b),x+b*w,h,z+f(b)-e(b))
   }
 }
 s.surface(cristas,nome+'/crista',tinta(0xe9f7f4,.5),fio)
 s.move(agua,(o,t)=>{o.position.set(corre[0]*Math.sin(t*.7),altura*.25*Math.sin(t*1.3),corre[1]*Math.sin(t*.9+1))})
 s.move(cristas,(o,t)=>{o.position.set(corre[0]*2.4*Math.sin(t*.55+.6),altura*.25*Math.sin(t*1.3),corre[1]*5*Math.sin(t*.8))})
}

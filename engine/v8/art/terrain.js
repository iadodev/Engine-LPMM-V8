import {pi} from '../mesh.js'
import {canopy,loft} from './forms.js'
// Reutiliza as mesmas arestas na mata e nas faces de pedra do Corcovado.
export function summit(s,g,r){
 const levels=[[-.45,19],[3.12,15.71],[6.841,12.4],[10.63,8.49],[13,6.23],[14.985,4.13]]
 const rings=levels.map(([y,w])=>Array.from({length:31},(_,j)=>{
   const a=2*pi*j/31,rad=w*(.942+.134*r())
   return [Math.sin(a)*rad,y+.67*(r()-.5),Math.cos(a)*rad*.776]
 }))
 for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i]
   loft(s,g,'serra'+i,[0,0x527046,0x33604a,0x4a7059,0x746e60,0x848277][i],[a,b],{cap:false})
   for(let k=0;k<a.length;k++){
     if(i>3&&k%3)continue
     const q=.16+.69*r(),at=j=>a[k][j]*(1-q)+b[k][j]*q
     canopy(s,g,at(0),at(1)-.329,at(2),1.927+r()*2.203,k%3)
   }
 }
 s.cyl(g,0x867a6b,0,14.682,0,3.82,1.432,24,1.067)
 s.cyl(g,0xcabfaa,0,15.532,0,4.149,.336,24)
 for(let j=0;j<32;j++){
   const pt=(k,y)=>[3.963*Math.sin(k*pi/16),y,3.963*Math.cos(k*pi/16)]
   s.bar(g,0x394e4e,pt(j,15.68),pt(j,16.249),.033)
   for(const y of [15.917,16.236])s.bar(g,0x405453,pt(j,y),pt(j+1,y),.023)
 }
}

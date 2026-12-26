import {brilho,tinta} from './garden.js'
// Acabamento de interiores: assoalho de tábuas, ladrilho, forro claro, rodapé e estofado.
const tons={madeira:[0xb9814f,0xc58f5f,0xa9713f],clara:[0xd8b27e,0xcfa670,0xe0bd8c],ladrilho:[0xe9e2d2,0xd9cfba],azul:[0xe9e6da,0x8fb3bf],cinza:[0xd6d8d1,0xc5c8c6]}
const lona=brilho(0xf6efe0,.34)
const chapa=(l,x0,x1,y,z0,z1)=>l.push(x0,y,z0,x0,y,z1,x1,y,z1,x0,y,z0,x1,y,z1,x1,y,z0)
const poe=(s,g,nome,cores,l)=>cores.forEach((c,i)=>{if(l[i].length)s.surface(g,nome+'/'+i,c,l[i])})

// Tábuas ao longo de z, com emenda desencontrada e junta de 6 mm. y é o topo do piso pronto.
export function assoalho(s,g,x,y,z,w,d,tom='madeira'){
 const c=tons[tom].map(q=>tinta(q,.46)),l=c.map(()=>[]),n=Math.round(w/.17),L=w/n // verniz: liso, sem a textura de terra
 for(let i=0;i<n;i++)for(let k=0,a=-(i*.53%1.3);a<d;k++,a+=1.3){
   const u=Math.max(a,0),v=Math.min(a+1.3,d);if(v-u<.04)continue
   chapa(l[(i*2+k)%3],x-w/2+i*L+.003,x-w/2+(i+1)*L-.003,y,z-d/2+u+.003,z-d/2+v-.003)
 }
 poe(s,g,'assoalho/'+[x,y,z,w,d,tom],c,l)
}
export function ladrilho(s,g,x,y,z,w,d,tom='ladrilho',lado=.5){
 const c=tons[tom].map(q=>tinta(q,.42)),l=c.map(()=>[]),n=Math.round(w/lado),m=Math.round(d/lado)
 for(let i=0;i<n;i++)for(let k=0;k<m;k++)chapa(l[(i+k)%2],x-w/2+i*w/n+.005,x-w/2+(i+1)*w/n-.005,y,z-d/2+k*d/m+.005,z-d/2+(k+1)*d/m-.005)
 poe(s,g,'ladrilho/'+[x,y,z,w,d,tom],c,l)
}
// Forro fino que devolve um pouco de luz: sem ele o teto pega só o verde do chão de fora.
export const forro=(s,g,x,y,z,w,d)=>s.box(g,lona,x,y-.006,z,w,.012,d)
// Rodapé e roda-teto pelos lados pedidos: 'e' (-x), 'd' (+x), 'f' (+z), 't' (-z).
export function rodapes(s,g,x,y,z,w,d,h,lados='edt',c=0xf6efdf){
 for(const q of lados){
   const lado=q==='e'||q==='d',a=q==='e'||q==='t'?-1:1
   for(const [yy,hh,e] of [[y+.055,.11,.022],[y+h-.05,.07,.04]])s.box(g,c,lado?x+a*(w/2-e/2):x,yy,lado?z:z+a*(d/2-e/2),lado?e:w,hh,lado?d:e)
 }
}
export function estofado(s,g,c,x,y,z,l){
 const claro=[16,8,0].reduce((n,d)=>n|Math.min(255,Math.round((c>>d&255)*1.16))<<d,0)
 s.box(g,c,x,y-.05,z,.67,.09,l)
 for(const a of [-1,1]){
   s.rounded(g,claro,x+.045,y,z+a*l*.23,.57,.15,l*.44,.045)
   s.rounded(g,c,x-.235,y+.28,z+a*l*.23,.17,.42,l*.44,.06).rotation.z=.12
   s.rounded(g,c,x,y+.1,z+a*(l/2-.055),.67,.36,.12,.045)
 }
}

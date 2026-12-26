import * as T from 'three'
// Alfabeto vetorial da LPMM V8. Cada letra é uma lista de traços no quadro 0..1, com cantos [x,y,raio].
// O texto vira malha: sem textura, sem serrilhado de resolução, igual no navegador e no exportador.
const R=.3
const oval=[[0,0,R],[0,1,R],[1,1,R],[1,0,R]],fechado=p=>Object.assign([...p],{fechado:true})
const P=[[0,0],[0,1],[1,1,.26],[1,.45,.26],[0,.45]]
const LETRAS={
 A:[.74,[[0,0],[.39,1],[.61,1],[1,0]],[[.2,.3],[.8,.3]]],
 B:[.66,fechado([[0,0],[0,1],[.92,1,.24],[.92,.52,.24],[0,.52]]),fechado([[0,0],[0,.52],[1,.52,.26],[1,0,.26]])],
 C:[.66,[[1,.76],[1,1,R],[0,1,R],[0,0,R],[1,0,R],[1,.24]]],
 D:[.68,fechado([[0,0],[0,1],[1,1,.34],[1,0,.34]])],
 E:[.58,[[1,1],[0,1],[0,0],[1,0]],[[0,.52],[.84,.52]]],
 F:[.56,[[1,1],[0,1],[0,0]],[[0,.5],[.82,.5]]],
 G:[.68,[[1,.78],[1,1,R],[0,1,R],[0,0,R],[1,0,R],[1,.46],[.56,.46]]],
 H:[.68,[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]],
 I:[.18,[[.5,0],[.5,1]]],
 J:[.54,[[1,1],[1,0,R],[0,0,R],[0,.26]]],
 K:[.68,[[0,0],[0,1]],[[.98,1],[.12,.46]],[[.34,.6],[1,0]]],
 L:[.54,[[0,1],[0,0],[1,0]]],
 M:[.86,[[0,0],[0,1],[.5,.32],[1,1],[1,0]]],
 N:[.7,[[0,0],[0,1],[1,0],[1,1]]],
 O:[.72,fechado(oval)],
 P:[.64,P],
 Q:[.72,fechado(oval),[[.62,.28],[1.02,-.06]]],
 R:[.67,P,[[.5,.45],[1,0]]],
 S:[.62,[[1,.8],[1,1,.26],[0,1,.26],[0,.52,.24],[1,.52,.24],[1,0,.26],[0,0,.26],[0,.2]]],
 T:[.64,[[0,1],[1,1]],[[.5,1],[.5,0]]],
 U:[.68,[[0,1],[0,0,R],[1,0,R],[1,1]]],
 V:[.72,[[0,1],[.39,0],[.61,0],[1,1]]],
 W:[.98,[[0,1],[.2,0],[.3,0],[.5,.74],[.7,0],[.8,0],[1,1]]],
 X:[.7,[[0,0],[1,1]],[[0,1],[1,0]]],
 Y:[.7,[[0,1],[.5,.44],[1,1]],[[.5,.44],[.5,0]]],
 Z:[.64,[[0,1],[1,1],[0,0],[1,0]]],
 0:[.66,fechado(oval)],
 1:[.38,[[0,.78],[.62,1],[.62,0]]],
 2:[.62,[[0,.76],[0,1,.27],[1,1,.27],[1,.54,.2],[0,0],[1,0]]],
 3:[.62,[[0,.84],[0,1,.25],[1,1,.25],[1,.53,.22],[.4,.53]],[[.4,.53],[1,.53,.25],[1,0,.25],[0,0,.25],[0,.17]]],
 4:[.68,[[.74,0],[.74,1],[0,.28],[1,.28]]],
 5:[.62,[[.94,1],[.08,1],[.03,.56],[1,.58,.26],[1,0,.27],[0,0,.27],[0,.16]]],
 6:[.64,[[.94,.84],[.94,1,.26],[0,1,.3],[0,0,.27],[1,0,.27],[1,.57,.26],[0,.57,.2]]],
 7:[.6,[[0,1],[1,1],[.36,0]]],
 8:[.64,fechado([[.05,.53,.22],[.05,1,.24],[.95,1,.24],[.95,.53,.22]]),fechado([[0,0,.26],[0,.53,.24],[1,.53,.24],[1,0,.26]])],
 9:[.64,[[.06,.16],[.06,0,.26],[1,0,.3],[1,1,.27],[0,1,.27],[0,.43,.26],[1,.43,.2]]],
 '-':[.4,[[0,.46],[1,.46]]],'–':[.6,[[0,.46],[1,.46]]],'+':[.52,[[0,.46],[1,.46]],[[.5,.18],[.5,.74]]],'=':[.52,[[0,.3],[1,.3]],[[0,.64],[1,.64]]],
 '/':[.46,[[0,-.04],[1,1.04]]],'!':[.18,[[.5,.38],[.5,1]],[[.5,0],[.5,.01]]],'?':[.56,[[0,.8],[0,1,.25],[1,1,.25],[1,.56,.22],[.48,.5],[.48,.34]],[[.48,0],[.48,.01]]],
 '.':[.16,[[.5,0],[.5,.01]]],',':[.18,[[.6,.02],[.3,-.16]]],':':[.16,[[.5,.08],[.5,.09]],[[.5,.62],[.5,.63]]],
 '%':[.86,[[.16,0],[.84,1]],fechado([[0,.66,.14],[0,1,.14],[.3,1,.14],[.3,.66,.14]]),fechado([[.7,0,.14],[.7,.34,.14],[1,.34,.14],[1,0,.14]])],
 $:[.62,[[1,.78],[1,.94,.22],[0,.94,.22],[0,.52,.22],[1,.52,.22],[1,.06,.22],[0,.06,.22],[0,.22]],[[.5,-.1],[.5,1.1]]],
 '&':[.76,[[1,0],[.16,.76],[.16,1,.2],[.7,1,.2],[.7,.7,.2],[0,.36,.18],[0,0,.24],[.72,0,.24],[1,.42]]],
 '(':[.28,[[1,1.06],[.1,.76,.2],[.1,.24,.2],[1,-.06]]],')':[.28,[[0,1.06],[.9,.76,.2],[.9,.24,.2],[0,-.06]]],
 "'":[.14,[[.5,.8],[.5,1]]],'"':[.32,[[.1,.8],[.1,1]],[[.9,.8],[.9,1]]],'°':[.3,fechado([[0,.7,.13],[0,1,.13],[1,1,.13],[1,.7,.13]])],
 '×':[.48,[[0,.18],[1,.72]],[[0,.72],[1,.18]]],'*':[.4,[[.5,.62],[.5,1.02]],[[0,.72],[1,.93]],[[0,.93],[1,.72]]],'•':[.24,[[.3,.45],[.7,.45]]],
 '→':[.8,[[0,.46],[.94,.46]],[[.55,.8],[.98,.46],[.55,.12]]],'←':[.8,[[1,.46],[.06,.46]],[[.45,.8],[.02,.46],[.45,.12]]],
 '↑':[.6,[[.5,0],[.5,.94]],[[0,.56],[.5,.98],[1,.56]]],'↓':[.6,[[.5,1],[.5,.06]],[[0,.44],[.5,.02],[1,.44]]]
}
LETRAS['º']=LETRAS['ª']=LETRAS['°'];LETRAS['—']=LETRAS['–'];LETRAS['’']=LETRAS["'"];LETRAS['·']=LETRAS['•']
// Acentos sobem acima da altura das maiúsculas. Deslocamentos em altura de letra, com x a partir do centro.
const ACENTOS={'\u0301':[[-.06,1.13],[.12,1.3]],'\u0300':[[.06,1.13],[-.12,1.3]],'\u0302':[[-.17,1.13],[0,1.29],[.17,1.13]],
 '\u0303':[[-.2,1.15],[-.09,1.25],[.08,1.17],[.2,1.27]],'\u0327':[[.02,-.02],[.05,-.17],[-.1,-.23]]}
const TREMA=[[-.15,1.2],[-.14,1.2]],TREMA2=[[.14,1.2],[.15,1.2]]
export const suportaTexto=texto=>[...String(texto).toUpperCase().normalize('NFD')].every(c=>c===' '||c==='\n'||c==='\u0308'||Object.hasOwn(LETRAS,c)||Object.hasOwn(ACENTOS,c))

// Cantos com raio viram arcos curtos, em coordenadas já proporcionais.
function curva(pontos,mapa,passos){
 const n=pontos.length,ponta=pontos.fechado,v=pontos.map(([x,y])=>mapa(x,y)),out=[]
 for(let i=0;i<n;i++){
   const r=pontos[i][2],p=v[i]
   if(!r||(!ponta&&(i===0||i===n-1))){out.push(p);continue}
   const a=v[(i+n-1)%n],b=v[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1])
   const k=Math.min(r,la*.5,lb*.5),A=[p[0]+(a[0]-p[0])*k/la,p[1]+(a[1]-p[1])*k/la],B=[p[0]+(b[0]-p[0])*k/lb,p[1]+(b[1]-p[1])*k/lb]
   for(let j=0;j<=passos;j++){
     const t=j/passos,u=1-t,q=.55
     const c1=[A[0]+(p[0]-A[0])*q,A[1]+(p[1]-A[1])*q],c2=[B[0]+(p[0]-B[0])*q,B[1]+(p[1]-B[1])*q]
     out.push([0,1].map(e=>u*u*u*A[e]+3*u*u*t*c1[e]+3*u*t*t*c2[e]+t*t*t*B[e]))
   }
 }
 const limpo=out.filter((p,i)=>!i||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>1e-5)
 if(ponta&&Math.hypot(limpo[0][0]-limpo.at(-1)[0],limpo[0][1]-limpo.at(-1)[1])<1e-5)limpo.pop()
 return Object.assign(limpo,{fechado:ponta})
}
// Fita de espessura t em torno do traço. Junções abertas usam esquadria; as agudas recebem um disco.
function fita(tris,lados,p,t){
 const n=p.length,m=p.fechado?n:n-1,h=t/2
 const dir=i=>{const a=p[i%n],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 const junta=(i,d0,d1)=>{
   const c=d0[0]*d1[0]+d0[1]*d1[1]
   if(c<-.08)return null
   const nx=-(d0[1]+d1[1]),ny=d0[0]+d1[0],l=Math.hypot(nx,ny),k=h/(l/2)
   return [nx/l*k,ny/l*k]
 }
 for(let i=0;i<m;i++){
   const d=dir(i),a=p[i],b=p[(i+1)%n],reto=[-d[1]*h,d[0]*h]
   const temA=p.fechado||i>0,temB=p.fechado||i<m-1
   const ja=temA?junta(i,dir((i+m-1)%m),d):null,jb=temB?junta(i+1,d,dir((i+1)%m)):null
   const A=[a[0]-(temA?0:d[0]*h),a[1]-(temA?0:d[1]*h)],B=[b[0]+(temB?0:d[0]*h),b[1]+(temB?0:d[1]*h)]
   const oa=ja||reto,ob=jb||reto
   const q=[[A[0]-oa[0],A[1]-oa[1]],[B[0]-ob[0],B[1]-ob[1]],[B[0]+ob[0],B[1]+ob[1]],[A[0]+oa[0],A[1]+oa[1]]]
   // Num trecho mais curto que a esquadria a borda interna se cruza. A face continua coberta, só muda o sentido.
   for(const [u,v,w] of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){
     const area=(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0])
     if(Math.abs(area)>1e-9)tris.push(area>0?[u,v,w]:[u,w,v])
   }
   lados.push([q[0],q[1]],[q[2],q[3]])
   if(!temA)lados.push([q[3],q[0]])
   if(!temB)lados.push([q[1],q[2]])
   if(temB&&!jb)for(let k=0;k<8;k++){
     const u=k*Math.PI/4,w=(k+1)*Math.PI/4,e=[b[0]+Math.cos(u)*h,b[1]+Math.sin(u)*h],f=[b[0]+Math.cos(w)*h,b[1]+Math.sin(w)*h]
     tris.push([b,e,f]);lados.push([e,f])
   }
 }
}
const memoria=new Map()
function letra(c,peso,passos){
 const chave=c+'/'+peso+'/'+passos
 let g=memoria.get(chave)
 if(g)return g
 const [base,...marcas]=c.normalize('NFD'),[w,...tracos]=LETRAS[base]
 const largura=Math.max(w,peso),tris=[],lados=[]
 const mapa=(x,y)=>[peso/2+x*Math.max(0,largura-peso),peso/2+y*(1-peso)]
 for(const t of tracos)fita(tris,lados,curva(t,mapa,passos),peso)
 for(const m of marcas)for(const a of m==='\u0308'?[TREMA,TREMA2]:[ACENTOS[m]])fita(tris,lados,a.map(([x,y])=>[largura/2+x,y]),peso*.82)
 g={largura,tris,lados};memoria.set(chave,g)
 return g
}
export function medirTexto(texto,{peso=.17,espaco=.13}={}){
 const linhas=String(texto).toUpperCase().normalize('NFC').split('\n')
 const largura=Math.max(...linhas.map(l=>[...l].reduce((s,c)=>s+(c===' '?.34:letra(c,peso,3).largura)+espaco,-espaco)))
 return {linhas,largura,altura:linhas.length*1.42-.42}
}
// Posições (triângulos soltos) centradas em x e y, com a frente em +Z. relevo > 0 acrescenta as laterais.
export function textoVetorial(texto,{w,h,peso=.17,espaco=.13,relevo=0,passos=3,alinhar='centro'}){
 if(!suportaTexto(texto))throw Error('Caractere fora do alfabeto vetorial: '+texto)
 const {linhas,largura,altura}=medirTexto(texto,{peso,espaco})
 const acima=/[\u0300-\u0308]/.test(linhas[0].normalize('NFD'))?.42:0,abaixo=/[\u0327,Q$()/]/.test(linhas.at(-1).normalize('NFD'))?.32:0
 const alto=altura+acima+abaixo,k=Math.min(w/largura,h/alto),out=[]
 linhas.forEach((linha,n)=>{
   const l=medirTexto(linha,{peso,espaco}).largura
   let x=alinhar==='esquerda'?-w/2/k:-l/2
   const y0=abaixo-alto/2+altura-1-n*1.42
   for(const c of linha){
     if(c===' '){x+=.34+espaco;continue}
     const g=letra(c,peso,passos),v=(p,z)=>[(x+p[0])*k,(y0+p[1])*k,z]
     for(const [a,b,d] of g.tris)out.push(...v(a,relevo),...v(b,relevo),...v(d,relevo))
     if(relevo)for(const [a,b] of g.lados)out.push(...v(a,relevo),...v(a,0),...v(b,0),...v(a,relevo),...v(b,0),...v(b,relevo))
     x+=g.largura+espaco
   }
 })
 return out
}
export function geometriaTexto(texto,opcoes){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(textoVetorial(texto,opcoes),3))
 g.computeVertexNormals()
 g.name='letras:'+texto
 return g
}

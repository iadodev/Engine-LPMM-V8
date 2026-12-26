// V8: natureza em facetas. Medida, parâmetros e animação iguais aos dos modelos antigos.
import * as T from 'three'
import {pi,seed,studio} from '../mesh.js'
import {tom,tinta,brilho,tecelao} from './garden.js'
import {treeAsset} from './botany.js'

const tau=pi*2,cl=x=>Math.min(1,Math.max(0,x)),sm=x=>x*x*(3-2*x)
const mistura=(a,b,k)=>k>0?new T.Color(a).lerp(new T.Color(b),cl(k)).getHex():a
const quad=(t,c,a,b,d,e,dupla)=>t.tri(c,a,b,d,dupla).tri(c,a,d,e,dupla)
// Bloco de 12 triângulos (o t.caixa chanfrado custa 108: pesa em tijolo e tábua).
const bloco=(t,c,x,y,z,w,h,d,ry=0)=>t.em(x,y,z,()=>{
  const X=w/2,Y=h/2,Z=d/2
  quad(t,c,[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]);quad(t,c,[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z])
  quad(t,c,[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z]);quad(t,c,[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z])
  quad(t,c,[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z]);quad(t,c,[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z])
},0,ry)
// Camadas em volta de um centro, do meio para fora: [raio, y, cor da faixa que termina nele].
const camadas=(t,aneis,n,onda=()=>1,ez=1)=>{
  const p=(r,y,i)=>{const a=(i%n)*tau/n,q=r*onda(a);return [q*Math.cos(a),y,q*Math.sin(a)*ez]}
  for(let k=1;k<aneis.length;k++){const [r0,y0]=aneis[k-1],[r1,y1,c]=aneis[k]
    for(let i=0;i<n;i++){if(r0>0)t.tri(c,p(r0,y0,i),p(r0,y0,i+1),p(r1,y1,i));t.tri(c,p(r1,y1,i),p(r0,y0,i+1),p(r1,y1,i+1))}}
}
// Leira de terra ao longo de X: é o que faz o canteiro parecer sulcado.
const leira=(t,c,x0,x1,y,z,w,h)=>{
  quad(t,c,[x0,y,z+w],[x1,y,z+w],[x1,y+h,z],[x0,y+h,z]);quad(t,tom(c,.85),[x1,y,z-w],[x0,y,z-w],[x0,y+h,z],[x1,y+h,z])
  t.tri(c,[x1,y,z+w],[x1,y,z-w],[x1,y+h,z]).tri(c,[x0,y,z-w],[x0,y,z+w],[x0,y+h,z])
}
const ICO=new T.IcosahedronGeometry(1,1).attributes.position.array
// Tufo de nuvem: base achatada, topo claro e barriga sombreada.
const tufo=(t,x,y,z,r,base,cores,ry=.82)=>{
  for(let i=0;i<ICO.length;i+=9){
    const p=[0,3,6].map(k=>{const a=ICO[i+k],b=ICO[i+k+1],c=ICO[i+k+2],m=r*(1+.11*Math.sin(a*5.3+x*3)*Math.cos(c*4.7+b*3.1+z));return [x+a*m,Math.max(base,y+b*m*ry),z+c*m]})
    const n=(ICO[i+1]+ICO[i+4]+ICO[i+7])/3
    t.tri(cores[n>.45?0:n>-.25?1:2],...p)
  }
}
const nevoa=(c,k=.22)=>[brilho(c,k),brilho(tom(c,.93),k*.8),brilho(tom(c,.8),k*.6)]
const zigue=(t,c,x,y0,y1)=>{
  const h=(y0-y1)/4,pts=[[-.16,0],[.14,0],[-.02,-h*1.4],[.2,-h*1.35],[-.06,-h*2.5],[.1,-h*2.45],[-.26,-h*4],[-.08,-h*2.75],[-.24,-h*2.8],[-.04,-h*1.65],[-.26,-h*1.7]]
  t.em(x,y0,0,()=>t.placa(c,pts,.06))
}

// Uma planta de canteiro, na altura cheia; o crescimento é escala.
const PLANTAR={
  milho(t,f,v,r,leve){
    const h=1.55+.25*r(),g=r()*tau
    t.talo(v(0x6f9e3c),leve?[[0,0,0],[0,h,0]]:[[0,0,0],[.02,h*.5,0],[0,h,0]],.032,.018,leve?3:4)
    for(let k=0;k<(leve?3:5);k++)t.folha(v(k%2?0x7cb342:0x5f9a34),{y:.2+k*h*(leve?.26:.16),giro:g+k*2.5,l:.62-.04*k,w:.085,sobe:1,cai:1.8,n:leve?2:3,forma:'lamina',dobra:.45})
    for(let k=-1;k<2;k++)t.talo(v(0xd9bf6a),[[0,h,0],[k*.09,h+.19,(1-Math.abs(k))*.05]],.008,.004,3)
    f.em(Math.sin(g)*.05,h*.55,Math.cos(g)*.05,()=>{f.bola(v(0xf6cf4b),0,.1,.015,.048,.13,.048,{q:0});if(!leve){for(const m of [-1,1])f.folha(v(0x9dbb63),{y:-.03,giro:m*.9,l:.22,w:.075,sobe:1.35,cai:.5,n:2});f.talo(v(0xb5672f),[[0,.21,.015],[.03,.3,.05]],.006,.002,3)}},.18*Math.cos(g),0,-.18*Math.sin(g))
  },
  trigo(t,f,v,r,leve){
    for(let i=0;i<(leve?3:6);i++){
      const x=(r()-.5)*.3,z=(r()-.5)*.25,h=.8+.2*r(),p=[x*1.5,h,z*1.5]
      t.talo(v(0xcfae62),[[x,0,z],p],.008,.006,3)
      f.bola(v(i%2?0xe0b84a:0xebc75c),p[0],h+.08,p[2],.028,.095,.028,{q:0})
      if(!leve){t.folha(v(0xb9a94e),{x,y:.1,z,giro:r()*tau,l:.36,w:.028,sobe:1.3,cai:1,n:2,forma:'lamina'});f.talo(v(0xefd589),[[p[0],h+.14,p[2]],[p[0]*1.1,h+.3,p[2]*1.1]],.003,.001,3)}
    }
  },
  folha(t,f,v,r,leve){ // soja
    for(let i=0;i<(leve?6:11);i++){
      const a=i*2.4,y=.06+.038*i,q=.08+.06*r()
      t.folha(v(i%3?0x558b2f:0x74a83c),{x:Math.sin(a)*q,y,z:Math.cos(a)*q,giro:a,l:.2,w:.14,sobe:.6,cai:.9,n:2,forma:'coracao'})
    }
    t.talo(v(0x5e8a3c),[[0,0,0],[0,.48,0]],.016,.008,3)
    for(let i=0;i<(leve?2:5);i++){const a=i*1.9;f.bola(v(0xc9b458),Math.sin(a)*.1,.14+.05*i,Math.cos(a)*.1,.022,.055,.022,{q:0})}
  },
  tomate(t,f,v,r){
    bloco(t,0xb98a55,.075,.36,-.02,.026,.72,.026)
    t.talo(v(0x5e8a3c),[[0,0,0],[.04,.26,.02],[.02,.48,-.02],[.05,.68,0]],.02,.01,4)
    for(let k=0;k<6;k++){const a=k*2.4+r(),y=.1+k*.1,x=Math.sin(a)*.17,z=Math.cos(a)*.17
      t.talo(v(0x5e8a3c),[[.03,y,0],[x,y+.06,z]],.008,.005,3)
      for(const m of [-1,0,1])t.folha(v(m?0x3f8a45:0x55a03e),{x:x*.85,y:y+.05,z:z*.85,giro:a+m*1.15,l:.15,w:.085,sobe:.35,cai:.9,n:2})}
    for(let k=0;k<5;k++){const a=k*2.4+1.2,y=.18+k*.09,x=.03+Math.sin(a)*.15,z=Math.cos(a)*.15
      f.talo(v(0x5e8a3c),[[.03,y+.09,0],[x,y+.05,z]],.005,.005,3)
      f.bola(v(k===4?0xe98a2b:0xd9372b),x,y,z,.052,.047,.052)
      for(let j=0;j<3;j++)f.folha(v(0x4f8a3c),{x,y:y+.045,z,giro:j*2.1,l:.04,w:.018,sobe:.1,cai:.7,n:2})}
  },
  alface(t,f,v){
    for(let k=0;k<3;k++)for(let i=0;i<7-k;i++)t.folha(v([0x5fa03f,0x82ba4c,0xb4d672][k]),{y:.01+k*.022,giro:(i+k*.5)*tau/(7-k),l:.21-.035*k,w:.17-.025*k,sobe:.45+.42*k,cai:-.2-.15*k,n:3,forma:'larga',dobra:.4})
    t.bola(v(0xc6dd86),0,.085,0,.05,.055,.05)
  }
}
// plantacao e horta: cada pé é uma peça que cresce com a etapa; a espiga ou o fruto só aparece no fim.
function canteiro(m,p,{esp,chao,tipo}){
  const linhas=p.linhas,porLinha=p.porLinha,Lx=(porLinha-1)*esp,Lz=(linhas-1)*esp*1.4,leve=linhas*porLinha>40
  const v=c=>mistura(c,0xc9a83a,p.murcha),r=seed(41),pes=[]
  for(let i=0;i<linhas;i++)for(let j=0;j<porLinha;j++){
    const a=m.parte(-Lx/2+j*esp,chao,-Lz/2+i*esp*1.4),f=m.parte(0,0,0,a.g)
    a.g.rotation.y=(r()-.5)*(tipo==='tomate'?.5:tau)
    PLANTAR[tipo](a.t,f.t,v,r,leve)
    pes.push({g:a.g,f:f.g,atraso:((i+j)%3)*.04})
  }
  const setProgress=q=>{for(const {g,f,atraso} of pes){const k=cl(q-atraso);g.visible=k>.01;g.scale.setScalar(.15+.85*sm(k));f.visible=k>.7}}
  setProgress(p.progress)
  return {setProgress,Lx,Lz,r}
}

// Disco de nuvem com chuva: gotas e respingos são instâncias, montadas depois da fusão.
function chuva(r,p,W,H){
  const N=70,gota=new T.InstancedMesh(new T.OctahedronGeometry(1).scale(.022,.17,.022),new T.MeshBasicMaterial({color:'#a9dcf9'}),N)
  const respingo=new T.InstancedMesh(new T.RingGeometry(.6,1,8).rotateX(-pi/2),new T.MeshBasicMaterial({color:'#bfe6fb',transparent:true,opacity:.7,depthWrite:false}),N)
  r.add(gota,respingo);gota.visible=respingo.visible=p.chovendo;gota.frustumCulled=respingo.frustumCulled=false
  const M=new T.Matrix4(),acaso=(i,k)=>((Math.sin(i*k)*43758.5)%1+1)%1-.5
  return t=>{
    for(let i=0;i<N;i++){
      const f=((t*1.4+i/N*3)%1),x=acaso(i,12.98)*W*.9,z=acaso(i,78.23)*W*.4
      gota.setMatrixAt(i,M.makeTranslation(x,Math.max(.2,H*(1-f)-.2),z))
      const s=f>.88?.04+(f-.88)*1.4:1e-4
      respingo.setMatrixAt(i,M.makeScale(s,1,s).setPosition(x,.015,z))
    }
    gota.instanceMatrix.needsUpdate=respingo.instanceMatrix.needsUpdate=true
  }
}

// Contrato das árvores da botânica: o primeiro filho é o pivô que cresce com o estágio e balança ao vento.
function arvore(m,p,frutos){
  const k=p.escala??1,fase=(p.seed??p.variacao??0)*1.7
  const setProgress=e=>{const l=(.12+.88*e)*k;m.r.scale.set(l,(.08+.92*e)*k,l);for(const o of frutos)o.visible=e>=.85}
  setProgress(p.estagio??1)
  return {setProgress,...p.vento===false?{}:{update:t=>{m.r.rotation.z=Math.sin(t*1.4+fase)*.014;m.r.rotation.x=Math.cos(t*1.1+fase)*.009}}}
}

export const NATUREZA={
  lago(m,p){
    const R=p.raio,r=seed(7),t=m.t,onda=a=>1+.045*Math.sin(3*a+1)+.025*Math.sin(7*a)
    const agua=c=>tinta(c,.16,.08)
    camadas(t,[[0,.068],[R*.45,.068,agua(tom(p.cor,.78))],[R*.74,.067,agua(tom(p.cor,.9))],[R-.45,.066,agua(p.cor)],[R,.064,agua(mistura(p.cor,0xd9f2e4,.3))],
      [R+.22,.09,0xa8875a],[R+.62,.095,0xe6d3a1],[R+.76,.13,0x86b84e],[R+.98,.085,0x6c9c3f],[R+1.08,-.02,0x6e5234]],44,onda)
    const no=(a,d)=>[Math.cos(a)*(R*onda(a)+d),Math.sin(a)*(R*onda(a)+d)]
    const pedra=[0x8d8f91,0xa9a196,0x74777a,0xbdb3a0]
    for(let i=0;i<Math.round(R*7);i++){const a=r()*tau,d=.02+r()*.5,[x,z]=no(a,d),s=.07+r()*r()*.24
      t.bola(pedra[i%4],x,.08+s*.25,z,s,s*(.55+r()*.3),s*(.8+r()*.5),{q:0,rugas:.18,semente:i})}
    for(let i=0;i<Math.round(R*11);i++){const [x,z]=no(r()*tau,.72+r()*.3);for(let k=0;k<3;k++)t.folha(k?0x6fa63f:0x8fbf4c,{x,y:.09,z,giro:k*2.1+i,l:.16+r()*.12,w:.03,sobe:1.35,cai:.7,n:2,forma:'lamina'})}
    // Juncos e taboas: atrás e dos lados, para não tapar a água.
    const moitas=[2.5,3.5,4.5,5.6].map((a,i)=>{
      const [x,z]=no(a,.05),o=m.parte(x,.06,z),q=o.t
      for(let k=0;k<16;k++){const b=k*2.4,d=.3*Math.sqrt(k/16);q.folha(k%3?0x5f8f38:0x86ab42,{x:Math.sin(b)*d,z:Math.cos(b)*d,giro:b,l:.55+.45*r(),w:.06,sobe:1.45,cai:.25+.5*r(),n:3,forma:'lamina',dobra:.5})}
      for(let k=0;k<4;k++){const b=k*1.8+i,x=Math.sin(b)*.17,z=Math.cos(b)*.17,h=.7+.3*r()
        q.talo(0x8a9a48,[[x,0,z],[x*1.3,h,z*1.3]],.012,.01,3).talo(0x6e4526,[[x*1.3,h-.02,z*1.3],[x*1.36,h+.2,z*1.36]],.038,.038,6).talo(0xc9b06a,[[x*1.36,h+.2,z*1.36],[x*1.38,h+.28,z*1.38]],.008,.004,3)}
      return o.g
    })
    const regias=m.parte(0,0,0),q=regias.t
    ;[[.35,.62,.34],[.6,.7,.26],[.9,.55,.2],[2.1,.66,.3],[5.1,.6,.28],[4.9,.72,.2]].forEach(([a,d,s],i)=>q.em(Math.cos(a)*R*d,.078,Math.sin(a)*R*d,()=>{
      for(let k=1;k<13;k++){const b=.25+(k-1)*(tau-.5)/12,c=.25+k*(tau-.5)/12;q.tri(k%2?0x4f9a48:0x5dab50,[0,.012,0],[Math.cos(c)*s,0,Math.sin(c)*s],[Math.cos(b)*s,0,Math.sin(b)*s])}
      if(i===0||i===3)q.em(.06,.03,0,()=>q.flor(i?0xfdf6fa:0xf08cbb,{r:.17,w:.09,n:8,abre:.7,camadas:2,m:.04}))
    },0,i*1.9))
    // Sapo na segunda vitória-régia.
    q.em(Math.cos(.6)*R*.7,.09,Math.sin(.6)*R*.7,()=>{q.bola(0x6fb53a,0,.06,0,.11,.07,.13).bola(0xd6e58a,0,.035,.05,.08,.045,.09)
      for(const s of [-1,1]){q.bola(0x6fb53a,s*.055,.13,.07,.038).bola(0x20261c,s*.058,.14,.1,.017,.017,.012,{q:0}).bola(0x5a9a30,s*.11,.03,-.03,.05,.035,.09)}},0,-.6)
    const aneis=[0,1,2].map(()=>{const o=m.parte(0,.078,0);camadas(o.t,[[.95,0],[1,0,tinta('#d6f0ff',.3,0,.55)]],32);return o.g})
    return {update:s=>{
      aneis.forEach((a,i)=>{const f=(s*.25+i/3)%1;a.scale.set(.3+f*R*.7,1,.3+f*R*.7);a.visible=f<.9})
      moitas.forEach((g,i)=>{g.rotation.z=Math.sin(s*1.3+i*1.7)*.04})
      regias.g.position.y=Math.sin(s*1.6)*.006
    }}
  },
  plantacao(m,p){
    const tipo=p.tipo==='soja'?'folha':p.tipo in PLANTAR?p.tipo:'milho'
    const {setProgress,Lx,Lz,r}=canteiro(m,p,{esp:.8,chao:.11,tipo}),t=m.t,X=Lx/2+.6,Z=Lz/2+.7
    bloco(t,0x7a5a3a,0,.04,0,X*2,.08,Z*2)
    for(let i=0;i<p.linhas;i++){const z=-Lz/2+i*1.12;leira(t,0x8a6640,-X+.15,X-.15,.08,z,.3,.09)
      if(i<p.linhas-1)bloco(t,0x533a24,0,.082,z+.56,X*2-.3,.008,.2)}
    for(let i=0;i<60;i++){const s=.025+r()*.045;t.bola(i%2?0x6a4a2e:0x97724a,(r()-.5)*X*1.9,.09,(r()-.5)*Z*1.9,s,s*.6,s,{q:0,rugas:.2,semente:i})}
    for(let i=0;i<22;i++){const lado=i%2?1:-1,x=(r()-.5)*X*2,z=lado*(Z-.06);for(let k=0;k<3;k++)t.folha(0x6fa63f,{x,y:.07,z,giro:k*2.1+i,l:.18,w:.03,sobe:1.3,cai:.9,n:2,forma:'lamina'})}
    return {setProgress}
  },
  horta(m,p){
    const tipo=p.tipo==='tomate'?'tomate':p.tipo==='alface'?'alface':'folha'
    const {setProgress,Lx,Lz,r}=canteiro(m,p,{esp:.55,chao:.27,tipo}),t=m.t,X=Lx/2+.5,Z=Lz/2+.45
    // Mureta de tijolo com junta desencontrada.
    const tijolo=[0xc0503a,0xb04732,0xcc6448]
    for(const [ex,ez,comp,ry] of [[0,Z,X*2+.12,0],[0,-Z,X*2+.12,0],[X,0,Z*2-.12,pi/2],[-X,0,Z*2-.12,pi/2]]){
      t.em(ex,0,ez,()=>{for(let l=0;l<3;l++){const n=Math.round(comp/.3),w=comp/n
        for(let i=0;i<n+(l%2);i++){const a=Math.max(-comp/2,-comp/2+(i-(l%2)*.5)*w),b=Math.min(comp/2,-comp/2+(i+1-(l%2)*.5)*w);bloco(t,tijolo[(i+l*2)%3],(a+b)/2,.05+l*.1,0,b-a-.016,.088,.12)}
        bloco(t,0xd8cbb4,0,.1+l*.1,0,comp-.03,.014,.095)}},0,ry)}
    bloco(t,0x5d3f2a,0,.13,0,X*2-.1,.26,Z*2-.1)
    for(let i=0;i<p.linhas;i++)leira(t,0x6b4a30,-X+.1,X-.1,.26,-Lz/2+i*.77,.24,.06)
    for(let i=0;i<45;i++){const s=.014+r()*.03;t.bola(i%3?0x4a301f:0x7a5638,(r()-.5)*(X*2-.2),.27,(r()-.5)*(Z*2-.2),s,s*.6,s,{q:0,rugas:.2,semente:i})}
    // Plaquinha e pazinha.
    bloco(t,0x9b7443,X-.14,.36,Z-.14,.03,.2,.025);bloco(t,0xf0e2bd,X-.14,.48,Z-.14,.17,.11,.022);t.bola(tipo==='tomate'?0xd9372b:0x6faa3c,X-.14,.48,Z-.125,.032,.032,.01)
    t.em(-X+.3,.31,Z-.19,()=>{t.talo(0x9b6a3c,[[0,0,0],[.17,.02,0]],.022,.022,6).talo(0x9aa4ac,[[.17,.02,0],[.23,.015,0]],.01,.01,5);quad(t,0xaab4bc,[.22,.015,-.035],[.22,.015,.035],[.37,0,.015],[.37,0,-.015],1)},0,.25)
    return {setProgress}
  },
  nuvem(m,p){
    const o=m.parte(0,p.altura,0),t=o.t,c=nevoa(p.cor)
    for(const [x,y,z,r] of [[0,.05,0,1.12],[1.12,-.18,.05,.86],[-1.12,-.2,-.05,.88],[.45,.52,.1,.78],[-.55,.4,-.12,.72],[1.75,-.38,.1,.48],[-1.76,-.4,.05,.45],[.55,-.22,.65,.6],[-.5,-.28,.66,.55],[.2,-.2,-.68,.62],[-.9,-.3,-.5,.5]])tufo(t,x,y,z,r,-.68,c)
    const soltos=[[2.05,-.25,.15,.3],[-2,.02,-.1,.27],[1.05,.42,-.2,.42]].map(([x,y,z,r])=>{const q=m.parte(x,y,z,o.g);tufo(q.t,0,0,0,r,-.68-y,c);return q.g})
    return {update:s=>{o.g.position.x=Math.sin(s*.2)*.4;soltos.forEach((g,i)=>{const k=1+.09*Math.sin(s*.7+i*2);g.scale.set(k,k,k)})}}
  },
  nuvem_chuva(m,p){
    const W=p.largura,H=p.altura,o=m.parte(0,H,0),t=o.t,c=nevoa(p.chovendo?'#9aa4b2':'#ffffff',.14),base=-W*.13
    for(let i=0;i<7;i++){const x=(i-3)*W*.14;tufo(t,x,(i%2)*W*.07,(i%3-1)*W*.07,W*(.2+(i%3)*.035)*(i%6?1:.7),base,c)}
    for(const [x,y,z,r] of [[-.14,.17,0,.19],[.16,.15,-.04,.17],[0,-.04,.15,.16],[-.24,-.05,.11,.13],[.24,-.05,.11,.13],[.05,-.03,-.16,.17]])tufo(t,x*W,y*W,z*W,r*W,base,c)
    const raio=m.parte(0,0,0);zigue(raio.t,brilho('#fff59d',2.4),W*.1,H*.9,H*.08);raio.g.visible=false
    let cair
    return {inicio:()=>{cair=chuva(m.r,p,W,H)},update:s=>{cair(s);raio.g.visible=p.trovoada&&(s%2.3)<.12;o.g.position.y=H+Math.sin(s*.8)*.04}}
  },
  nuvem_tempestade(m,p){
    const o=m.parte(0,p.altura,0),t=o.t,c=nevoa('#546e7a',.16),claro=nevoa('#8a9ea8',.18),base=-1
    for(const [x,y,z,r] of [[0,-.15,0,1.45],[1.45,-.4,0,1.1],[-1.45,-.4,.05,1.1],[2.25,-.6,0,.65],[-2.25,-.62,0,.62],[.7,-.45,.8,.8],[-.75,-.5,.82,.75],[.2,-.4,-.85,.9],[.55,.65,0,.95],[-.65,.55,-.1,.9]])tufo(t,x,y,z,r,base,c)
    for(const [x,y,z,r] of [[0,1.05,0,.85],[.9,1.45,0,.6],[-.8,1.4,0,.62],[0,1.55,.1,.75],[1.75,1.55,0,.5],[-1.7,1.55,0,.48]])tufo(t,x,y,z,r,-9,claro,.62)
    const soltos=[[1.9,-.75,.45,.42],[-1.5,-.8,.6,.4]].map(([x,y,z,r])=>{const q=m.parte(x,y,z,o.g);tufo(q.t,0,0,0,r,base-y,c);return q.g})
    const raio=m.parte(0,0,0,o.g);zigue(raio.t,brilho('#fff59d',2.6),.3,-.9,-2.8)
    const clarao=m.parte(0,0,0,o.g);for(const [x,z,r] of [[.3,0,.55],[-.6,.5,.4],[1.2,.3,.36]])tufo(clarao.t,x,-.97,z,r,-1.08,nevoa('#cfe0ff',.9),.3)
    return {update:s=>{raio.g.visible=(s%2.6)<.12||((s+.3)%2.6)<.06;clarao.g.visible=raio.g.visible;soltos.forEach((g,i)=>{g.position.x=(i?-1.5:1.9)+Math.sin(s*.5+i*3)*.18})}}
  },
  // Mar da praia: beira em z=0, faixas do turquesa ao azul, cristas que vêm arrebentar.
  mar_praia(m,p){
    const t=m.t,r=seed(17),X=210,faixas=[[-26,4,p.raso,4],[4,10,p.claro,3],[10,22,p.medio,5],[22,44,p.fundo,5],[44,96,p.longe,5]]
    const agua=c=>tinta(c,.22,.06)
    const y=(x,z)=>z<=4?0:Math.min(.11,(z-4)*.004)*Math.sin(z*1.3+Math.sin(x*.09)*2.5)
    for(const [z0,z1,cor,n] of faixas)for(let j=0;j<n;j++)for(let i=0;i<30;i++){
      const a=z0+(z1-z0)*j/n,b=z0+(z1-z0)*(j+1)/n,x0=-X+i*14,x1=x0+14,c=agua(tom(cor,[1,1.035,.965][(i*2+j*3+(i*j%5))%3]))
      quad(t,c,[x0,y(x0,a),a],[x0,y(x0,b),b],[x1,y(x1,b),b],[x1,y(x1,a),a])
    }
    const lado=agua(tom(p.medio,.8))
    for(const [z0,z1] of faixas){quad(t,lado,[X,-.8,z1],[X,-.8,z0],[X,0,z0],[X,0,z1]);quad(t,lado,[-X,-.8,z0],[-X,-.8,z1],[-X,0,z1],[-X,0,z0])}
    for(let i=0;i<30;i++){const x0=-X+i*14,x1=x0+14;quad(t,lado,[x0,-.8,96],[x1,-.8,96],[x1,y(x1,96),96],[x0,y(x0,96),96]);quad(t,lado,[x1,-.8,-26],[x0,-.8,-26],[x0,0,-26],[x1,0,-26])}
    const espuma=brilho(p.espuma,.25),crista=agua(mistura(p.claro,0xffffff,.25))
    // Crista: rampa de água do lado do mar, lábio e espuma do lado da praia.
    const ondas=[0,1,2,3].map(i=>{const o=m.parte(0,0,0),q=o.t
      for(let k=0;k<52;k++){
        const x0=-X+k*X/26,x1=x0+X/26,d=x=>Math.sin(x*.11+i*2)*.5+Math.sin(x*.31+i)*.2,h=x=>.2+.09*Math.sin(x*.23+i*4)
        const pe=x=>[x,.01,d(x)+1.1],topo=x=>[x,h(x),d(x)],labio=x=>[x,h(x)*.55,d(x)-.2],frente=x=>[x,.012,d(x)-.28-.34*Math.abs(Math.sin(x*1.7+i))]
        quad(q,crista,pe(x0),pe(x1),topo(x1),topo(x0));quad(q,espuma,topo(x0),topo(x1),labio(x1),labio(x0));quad(q,espuma,labio(x0),labio(x1),frente(x1),frente(x0))
        if(Math.abs(x0)<60)for(let j=0;j<1;j++){const x=x0+r()*X/26,s=.09+r()*.13;q.bola(espuma,x,h(x)*(.6+r()*.5),d(x)-r()*.35,s,s*.7,s,{q:0})}
      }
      return o.g})
    // Renda de espuma na beira, que sobe e desce a areia.
    const beira=m.parte(0,0,0),b=beira.t,borda=x=>-.45-.4*Math.abs(Math.sin(x*.8))-.25*Math.sin(x*.23)
    for(let x=-70;x<70;x+=.9)quad(b,espuma,[x,.022,borda(x)],[x,.022,.25+.15*Math.sin(x*1.3)],[x+.9,.022,.25+.15*Math.sin((x+.9)*1.3)],[x+.9,.022,borda(x+.9)])
    for(let i=0;i<160;i++){const x=(r()-.5)*140,s=.05+r()*.11;b.bola(espuma,x,.02,borda(x)+r()*1.6,s,s*.3,s,{q:0})}
    const brilhos=[0,1].map(k=>{const o=m.parte(0,0,0)
      for(let i=0;i<110;i++){const x=(r()-.5)*(i<80?90:400),z=5+r()*r()*88,w=.35+r()*.9,h=y(x,z)+.03
        quad(o.t,brilho(mistura(p.claro,0xffffff,.5),.3),[x-w,h,z],[x,h,z+.09],[x+w,h,z],[x,h,z-.09])}
      return o.g})
    return {update:s=>{
      ondas.forEach((g,i)=>{const f=(s*.075+i/4)%1;g.position.set(Math.sin(i*3)*4,0,21-20*f);const a=Math.min(1,Math.sin(pi*f)*1.8);g.visible=a>.05;g.scale.set(1,Math.max(.05,a),1)})
      beira.g.position.z=Math.sin(s*1.15)*.6
      brilhos.forEach((g,k)=>{g.position.set(Math.sin(s*.4+k*3)*.8,Math.sin(s*1.3+k*pi)*.02,0)})
    }}
  },
  // Marolas para pôr sobre o "oceano": cristas em meia-lua, algumas com carneirinho.
  mar_ondas(m,p){
    const r=seed(23),espuma=brilho(p.espuma,.3)
    const grupos=Array.from({length:6},(_,k)=>{const o=m.parte(0,0,0),q=o.t
      for(let i=0;i<13;i++){
        const x=(r()-.5)*86,z=(r()-.5)*86,L=1.6+r()*3,h=.16+r()*.24,c=tinta(mistura(p.principal,i%2?0x7fd0ee:0x0c4f86,.18+r()*.2),.2,.08),branca=(i+k)%2===0
        q.em(x,0,z,()=>{
          const no=j=>{const u=j/6*2-1,f=1-u*u;return {x:u*L,h:h*f,w:1.1*f,z:-u*u*L*.28}}
          for(let j=0;j<6;j++){const a=no(j),b=no(j+1)
            quad(q,c,[a.x,0,a.z+a.w],[b.x,0,b.z+b.w],[b.x,b.h,b.z],[a.x,a.h,a.z])
            quad(q,tom(c.color,1.22),[a.x,a.h,a.z],[b.x,b.h,b.z],[b.x,0,b.z-b.w*.5],[a.x,0,a.z-a.w*.5])
            if(branca&&j>0&&j<5)quad(q,espuma,[a.x,a.h*.8+.012,a.z+a.w*.22],[b.x,b.h*.8+.012,b.z+b.w*.22],[b.x,b.h+.014,b.z],[a.x,a.h+.014,a.z])}
          if(branca)for(let j=0;j<5;j++){const s=.07+r()*.1;q.bola(espuma,(r()-.5)*L,h*.7,-.1-r()*.4,s,s*.55,s,{q:0})}
        },0,(r()-.5)*.5)
      }
      return o.g})
    return {update:s=>grupos.forEach((g,k)=>{const f=s*.9+k*1.05;g.position.set(Math.sin(f*.6)*.5,0,Math.sin(f*.45)*.9);g.scale.set(1,.55+.45*Math.sin(f),1)})}
  },
  recife_coral(m){
    const t=m.t,r=seed(8),onda=a=>1+.09*Math.sin(3*a+2)+.06*Math.sin(5*a)
    camadas(t,[[0,.34,0x8f8478],[.55,.36,0x8f8478],[1.05,.22,0xa4927c],[1.55,.1,0xd9c393],[2.05,.02,0xe6d3a1],[2.14,-.08,0xcdb684]],30,onda,.72)
    for(let i=0;i<24;i++){const a=r()*tau,d=.25+r()*1.45,s=.08+r()*.19;t.bola([0x7d7068,0x93807f,0x6f6a72,0xab9a8a][i%4],Math.cos(a)*d,.36-d*.19,Math.sin(a)*d*.72,s*1.3,s*.8,s,{q:0,rugas:.3,semente:i})}
    // Coral-cérebro com os sulcos que dão o nome.
    for(const [x,y,z,s,c] of [[-1.2,.34,.35,.42,0xf08a3c],[1.3,.28,-.45,.32,0xb8c94a]]){
      t.bola(c,x,y,z,s,s*.72,s*.92,{q:2,rugas:.05})
      for(let k=0;k<5;k++)t.talo(tom(c,.66),Array.from({length:15},(_,i)=>{const u=-1.15+i*2.3/14,v=(k-2)*.38+.11*Math.sin(i*1.9+k*2);return [x+s*1.05*Math.sin(u)*Math.cos(v),y+s*.76*Math.cos(u)*Math.cos(v),z+s*.97*Math.sin(v)]}),.016,.016,3)
    }
    // Coral-chifre: galhos que se bifurcam, ponta clara.
    const galho=(c,base,dir,l,g,nivel)=>{
      const f=base.map((v,i)=>v+dir[i]*l);t.talo(c,[base,f],g,g*.7,4)
      if(!nivel){t.bola(mistura(c,0xffffff,.55),...f,g*.85,g*.85,g*.85,{q:0});return}
      for(const k of [-1,1])galho(c,f,[dir[0]*.6+k*.45*(.5+r()),dir[1]*.75+.3,dir[2]*.6+k*(r()-.3)*.6],l*.78,g*.68,nivel-1)
    }
    for(const [x,z,c,l] of [[-.35,-.35,0xef4f63,.34],[.55,.2,0xff7fae,.3],[-.75,-.05,0xffc533,.24],[.9,-.2,0x8a5cd0,.26]])
      for(let k=0;k<3;k++){const a=k*2.1+x*4;galho(c,[x,.28,z],[Math.sin(a)*.35,.9,Math.cos(a)*.35],l,.055,2)}
    // Esponjas em tubo, abertas.
    for(const [x,z,h,R,c] of [[.25,.62,.55,.11,0x9b59c4],[.47,.68,.38,.085,0xb574d8],[.12,.78,.27,.07,0x8647ad],[-1.55,-.3,.42,.09,0xf2c230]]){
      t.torno(c,[[R*.7,0],[R,h*.55],[R*1.12,h]],{n:10,x,y:.16,z}).torno(tom(c,1.25),[[R*1.12,h],[R*.82,h]],{n:10,x,y:.16,z}).torno(tom(c,.45),[[R*.82,h],[R*.45,h*.3],[0,h*.3]],{n:10,x,y:.16,z})
    }
    // Leques (gorgônias), anêmona e peixes balançam na corrente.
    const leques=[[-.8,.55,0xe0453a,.62],[1.1,.42,0xf27b2a,.5],[.15,-.65,0xc2479f,.68]].map(([x,z,c,h],i)=>{const o=m.parte(x,.2,z,m.r,(i-1)*.5),q=o.t
      q.talo(c,[[0,0,0],[0,h*.3,0]],.035,.028,5)
      for(let k=-4;k<=4;k++){const a=k*.3,pt=u=>[Math.sin(a)*h*u,h*.25+Math.cos(a)*h*u*.85,Math.sin(u*5+k)*.02]
        q.talo(c,[[0,h*.25,0],pt(.4),pt(.72),pt(1)],.017,.006,4)
        for(const u of [.45,.7]){const b=pt(u);for(const s of [-1,1])q.talo(tom(c,1.15),[b,[b[0]+s*h*.13*Math.cos(a)+h*.08*Math.sin(a),b[1]-s*h*.13*Math.sin(a)+h*.08,b[2]]],.007,.003,3)}}
      return o.g})
    const anemonas=[[1.62,.22],[-.3,.78]].map(([x,z],k)=>{const base=.2
      t.talo(0xc56a8c,[[x,0,z],[x,base,z]],.13,.11,9)
      return Array.from({length:3},(_,j)=>{const o=m.parte(x,base,z),q=o.t
        for(let i=0;i<8;i++){const a=(i*3+j)*tau/24,d=.05+.04*j,c=Math.cos(a),s=Math.sin(a)
          q.talo(k?0x6fd6c0:0xff9fc0,[[c*d,0,s*d],[c*(d+.08),.13,s*(d+.08)],[c*(d+.15),.2+.03*(i%2),s*(d+.15)]],.022,.012,4)}
        return o.g})}).flat()
    const peixes=[[0xffa21f,0xffffff,.95,1.1],[0xf7d328,0x2b2f3a,1.05,1.5],[0x2f7fe0,0xf7d328,.85,1.75],[0xffa21f,0xffffff,.8,.6]].map(([c,c2,h,R],i)=>{const o=m.parte(0,h,0),q=o.t
      q.bola(c,0,0,0,.05,.08,.14);for(const z of [.045,-.045])q.bola(c2,0,0,z,.053,.076,.018,{q:0})
      q.tri(c,[0,0,-.12],[0,.085,-.23],[0,-.085,-.23],1).tri(c2,[0,.07,.05],[0,.14,-.05],[0,.065,-.08],1)
      for(const s of [-1,1])q.bola(0x15181f,s*.042,.02,.085,.016,.016,.016,{q:0})
      return {g:o.g,h,R,i}})
    for(const [x,z,c] of [[.7,.95,0xf26b2b],[-1.7,.25,0xd63c6b]])t.em(x,.1,z,()=>{for(let i=0;i<5;i++){const a=i*tau/5;t.talo(c,[[0,.035,0],[Math.cos(a)*.17,.015,Math.sin(a)*.17]],.04,.012,5)}},0,.4)
    return {update:s=>{
      leques.forEach((g,i)=>{g.rotation.z=Math.sin(s*1.4+i*2)*.09;g.rotation.x=Math.sin(s*.9+i)*.06})
      anemonas.forEach((g,i)=>{g.rotation.z=Math.sin(s*1.9+i*1.3)*.13;g.rotation.x=Math.cos(s*1.5+i)*.1})
      for(const {g,h,R,i} of peixes){const a=s*(i%2?.55:-.45)+i*1.7;g.position.set(Math.cos(a)*R,h+Math.sin(s*1.8+i)*.06,Math.sin(a)*R*.7);g.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a)*.7)+(i%2?0:pi)}
    }}
  },
  // Cata-vento de fazenda: torre treliçada, roda de pás, leme, bomba e cocho.
  cata_vento(m,p){
    const t=m.t,aco=0x9aa4ab,H=7.8,meia=y=>.82-.6*y/H,no=(i,y)=>[[1,1],[-1,1],[-1,-1],[1,-1]][i%4].map(s=>s*meia(y))
    const pt=(i,y)=>{const [x,z]=no(i,y);return [x,y,z]}
    for(let i=0;i<4;i++){
      const [x,z]=no(i,0);bloco(t,0xb9b3a6,x,.1,z,.3,.2,.3)
      t.talo(aco,[pt(i,.15),pt(i,H)],.05,.04,4)
      for(let k=0;k<5;k++){const a=.5+k*1.45,b=a+1.45;t.talo(0x7f8990,[pt(i,a),pt(i+1,a)],.022,.022,3).talo(0x7f8990,[pt(i,a),pt(i+1,Math.min(b,H-.1))],.012,.012,3).talo(0x7f8990,[pt(i+1,a),pt(i,Math.min(b,H-.1))],.012,.012,3)}
    }
    // Escada na face de trás, plataforma e caixa de engrenagem.
    for(const s of [-.17,.17])t.talo(0x6d757c,[[s,.2,-.93],[s,7.1,-.4]],.022,.022,4)
    for(let y=.5;y<7;y+=.34){const z=-.93+.53*(y-.2)/6.9;t.talo(0x6d757c,[[-.17,y,z],[.17,y,z]],.014,.014,3)}
    for(let i=-2;i<=2;i++)bloco(t,i%2?0x8a6238:0x9c7343,i*.22,7.3,0,.2,.06,1.15)
    bloco(t,0x66717a,0,7.95,.02,.34,.4,.52);t.talo(0x59636b,[[0,7.75,0],[0,7.95,0]],.14,.14,8).talo(0x59636b,[[0,8.15,.1],[0,8.15,.5]],.07,.07,8)
    // Leme vermelho com faixa branca, preso pela haste.
    t.talo(aco,[[0,8.15,0],[0,8.15,-1.1]],.035,.03,5).talo(aco,[[0,7.75,0],[0,8.1,-.8]],.02,.02,4)
    t.em(0,8.2,-1.3,()=>{t.placa(0xd8352c,[[-.55,-.06],[-.55,.1],[.6,.46],[.6,-.46]],.035)
      for(const s of [-1,1])quad(t,0xf4efe2,[.22,-.09,s*.02],[.52,-.09,s*.02],[.52,.09,s*.02],[.22,.09,s*.02],1)},0,pi/2)
    const roda=m.parte(0,8.15,.42),q=roda.t
    for(let i=0;i<16;i++)q.em(0,0,0,()=>{
      const c=i===0?0xd8352c:i%2?0xeef1f2:0xcbd3d8
      quad(q,c,[-.07,.45,-.03],[.07,.45,.03],[.18,1.68,.09],[-.18,1.68,-.07],1)
      q.talo(0x6d757c,[[0,.1,0],[0,.5,0]],.018,.018,3)
    },0,0,i*tau/16)
    for(const R of [.55,1.42])q.em(0,0,-.03,()=>q.anel(0x7f8990,R,.02,{n:32,m:3}),pi/2)
    q.talo(0x59636b,[[0,0,-.06],[0,0,.14]],.16,.16,12).talo(0xd8352c,[[0,0,.14],[0,0,.25]],.09,.02,8)
    // Haste da bomba sobe e desce dentro da torre até o cano.
    const haste=m.parte(0,0,0);haste.t.talo(0x5b656d,[[0,1,0],[0,7.7,0]],.025,.025,6).talo(0x3d464d,[[0,1,0],[0,1.35,0]],.045,.045,8)
    bloco(t,0xb9b3a6,0,.07,0,.7,.14,.7);t.talo(0x3f6f8f,[[0,.1,0],[0,.95,0]],.13,.12,10).talo(0x2f5670,[[0,.93,0],[0,1.03,0]],.16,.16,10).talo(0x3f6f8f,[[0,.75,0],[.45,.75,.35],[.72,.66,.55]],.06,.05,8)
    // Cocho redondo de chapa com água.
    t.torno(0x8d979e,[[.55,0],[.58,.45],[.63,.47]],{n:18,x:1.05,z:.8}).torno(0xb5bfc5,[[.63,.47],[.52,.47]],{n:18,x:1.05,z:.8}).torno(0x6d767d,[[.52,.47],[.5,.05]],{n:18,x:1.05,z:.8})
    t.torno(tinta('#5fb4dc',.15,.1),[[.53,.37],[0,.37]],{n:18,x:1.05,z:.8})
    for(const y of [.1,.3])t.em(1.05,y,.8,()=>t.anel(0x737d84,.585,.018,{n:24,m:3}))
    const jorro=m.parte(.72,.66,.55);jorro.t.talo(tinta('#bfe6fb',.15),[[0,0,0],[.09,-.07,.07],[.14,-.29,.1]],.028,.018,6)
    const marola=m.parte(.86,.376,.65);camadas(marola.t,[[.07,0],[.1,0,0xe3f5ff]],16)
    return {update:s=>{
      roda.g.rotation.z=-s*p.velocidade*tau*.3
      haste.g.position.y=Math.sin(s*p.velocidade*tau*.3)*.12
      const f=(s*1.6)%1;marola.g.scale.set(.6+f*1.4,1,.6+f*1.4);jorro.g.scale.set(1+.06*Math.sin(s*17),1,1+.06*Math.sin(s*17))
    }}
  },
  // Mangueira: raiz aparente, casca riscada, copa fechada e manga pendurada no talo comprido.
  mangueira(m,p){
    const o=m.parte(0,0,0),t=o.t,semente=Math.round(Math.abs(p.seed??p.variacao??0)),r=seed(61+semente*97),casca=0x6a4b38
    t.talo(casca,[[0,0,0],[0,.5,0],[-.04,1.3,0],[.03,2.1,.02]],.36,.24,9)
    for(let i=0;i<7;i++){const a=i*tau/7+r()*.4,l=.7+r()*.5;t.talo(i%2?casca:tom(casca,.86),[[Math.sin(a)*.22,.42,Math.cos(a)*.22],[Math.sin(a)*.45,.09,Math.cos(a)*.45],[Math.sin(a)*l,.04,Math.cos(a)*l]],.13,.015,5)}
    for(let i=0;i<22;i++){const a=i*2.4,y=.25+r()*1.6,q=.35-.05*y;t.talo(tom(casca,i%3?.68:1.25),[[Math.sin(a)*q,y,Math.cos(a)*q],[Math.sin(a+.12)*(q-.02),y+.2+r()*.25,Math.cos(a+.12)*(q-.02)]],.026,.012,3)}
    const copa=m.parte(0,0,0,o.g),c=copa.t,verdes=[0x2f7a46,0x266b3d,0x3b8a48],tufos=[]
    for(let i=0;i<12;i++){const a=i*2.39996+r()*.5,d=i<8?2.15+r()*.3:i<11?1.15:0,y=i<8?3.1+(i%3)*.38:i<11?4.1+(i%2)*.2:4.45;tufos.push([Math.sin(a)*d,y,Math.cos(a)*d])}
    tufos.forEach(([x,y,z],i)=>{
      if(i<9)t.talo(casca,[[0,1.7+.04*i,0],[x*.45,y-.75,z*.45],[x*.85,y-.3,z*.85]],.12,.035,5)
      // Miolo pequeno e folhas compridas por fora: copa de folha, não de bola.
      c.bola(verdes[i%3],x,y,z,.56,.38,.56,{rugas:.22,semente:i})
      for(let k=0;k<16;k++){const v=1-1.6*(k+.5)/16,h=Math.sqrt(1-v*v),b=k*2.39996+i;c.folha(mistura(verdes[(i+k)%3],k%4?0x1f5732:0x79b84a,.3),{x:x+Math.sin(b)*h*.72,y:y+v*.48,z:z+Math.cos(b)*h*.72,giro:b,l:.55,w:.2,sobe:v*.9,cai:.9,n:2})}
    })
    const fr=m.parte(0,0,0,o.g),f=fr.t,mangas=[]
    for(let i=0;i<18;i++){
      const a=i*2.39996,d=1.3+1.5*((i*.618)%1),y=2.15+.5*r(),x=Math.sin(a)*d,z=Math.cos(a)*d,cor=[0xf59c26,0xffb52e,0xd8c23a,0xf07f24][i%4]
      f.talo(0x6f8a3a,[[x*.93,y+.75,z*.93],[x,y+.42,z],[x,y+.14,z]],.014,.012,3)
      f.em(x,y,z,()=>{f.bola(cor,0,0,0,.115,.17,.1).bola(mistura(cor,0xd8362a,.65),.035,.035,.025,.092,.115,.082,{q:0}).bola(0x5c4a20,0,.165,0,.022,.018,.022,{q:0})},0,a,.3*Math.sin(i))
      f.folha(i%2?0x3d9048:0x57a44e,{x,y:y+.45,z,giro:a+1.4,l:.42,w:.13,sobe:-.3,cai:.8,n:2})
    }
    for(let i=0;i<5;i++){const a=i*1.9+1,d=.75+r()*.9;t.em(Math.sin(a)*d,.1,Math.cos(a)*d,()=>t.bola(i%2?0xf59c26:0xd8c23a,0,0,0,.17,.095,.105),0,a)}
    // Altura adulta igual à da botânica (ou a pedida em height); só se mede depois de montada.
    return {...arvore(m,p,[fr.g]),inicio:()=>{
      const antes=m.r.scale.clone();m.r.scale.setScalar(1);m.r.updateMatrixWorld(true)
      o.g.scale.setScalar((p.height??5.12)/new T.Box3().setFromObject(o.g,true).max.y);m.r.scale.copy(antes)
    }}
  },
  // Coqueiro: o da botânica, mais o cacho de cocos à vista, raízes e coco caído.
  coqueiro(m,p){
    // Peça solta: a fusão juntaria tronco e fruto e mataria o crescimento da botânica.
    const o=m.parte(0,0,-.25),s=studio(o.g,false)
    treeAsset(s,o.g,'coqueiro',{...p,escala:1,estagio:1,vento:false})
    const planta=o.g.children[0].children[0],cocos=planta.children[1]
    cocos.geometry.computeBoundingBox()
    const topo=cocos.geometry.boundingBox.getCenter(new T.Vector3()),extra=s.group(planta),pe=s.group(planta),f=tecelao(s,extra,'coco'),b=tecelao(s,pe,'coqueiro-pe')
      // Medidas em frações da altura adulta, como o resto da árvore.
      for(let i=0;i<9;i++){const a=i*tau/6+(i>5?.5:0),d=i>5?.03:.052,y=topo.y-(i>5?.055:.018)-.008*(i%2),x=topo.x+Math.sin(a)*d,z=topo.z+Math.cos(a)*d
        f.talo(0x9a8a2e,[[topo.x,topo.y+.035,topo.z],[x,y+.025,z]],.0045,.0035,4).bola([0x86a337,0xa8ab3a,0x6f8f30][i%3],x,y,z,.026,.033,.026).bola(0x8a6a30,x,y+.03,z,.012,.007,.012,{q:0})}
      for(let i=0;i<14;i++){const a=i*tau/14;b.talo(i%2?0x6f5538:0x8a6c49,[[Math.sin(a)*.022,.035,Math.cos(a)*.022],[Math.sin(a)*.04,.008,Math.cos(a)*.04],[Math.sin(a)*(.062+.012*(i%3)),.01,Math.cos(a)*(.062+.012*(i%3))]],.009,.0025,4)}
      for(const [a,d,c] of [[.7,.085,0x8a6a3a],[2.9,.11,0x86a337],[4.4,.072,0x9a7a45]])b.bola(c,Math.sin(a)*d,.022,Math.cos(a)*d,.024,.02,.028)
    f.fim();b.fim()
    return {solto:[o.g],...arvore(m,p,[cocos,extra])}
  }
}

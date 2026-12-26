// Medidor de quadro: vê o que a câmera vê, antes de gastar render e crítico.
// node tools/v8/enquadre.mjs projects/<nome> [--cenas 1,4] [--saida pasta] [--tudo]
// Desenha o mundo já montado num mapa pequeno de profundidade e mede, por cena, o assunto: cortado na borda, coberto por outra
// coisa, pequeno ou embaixo de rótulo, e se algo da cena age (câmera andando não conta). O assunto é `cena.assunto` (ids);
// sem ele, os `alvos` da câmera automática ou o maior no centro. `cena.perto:true` diz que a câmera fecha num detalhe de propósito: cortar o resto vira só aviso.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Matrix4,Vector3,Vector4,Frustum,Sphere,DoubleSide,BackSide} from 'three'

const L=90,A=160 // o quadro
const EX=3*L,EY=3*A // o quadro com uma volta inteira em redor, para saber o que ficou de fora
export const INSTANTES=[.02,.125,.375,.625,.875,.98] // os quatro do meio são os que o crítico vê
// Limites acertados com as notas do crítico em quatro filmes.
export const LIMITES={corte:.08,coberto:.25,pequeno:.33,rotulo:.12,legenda:.3,letreiro:.15,acao:.025}

export function criarMedidor(){
  const cenas=[]
  const MVP=new Matrix4(),W=new Matrix4(),M=new Matrix4(),VP=new Matrix4(),tronco=new Frustum(),bola=new Sphere()
  const planos=new WeakMap();let tel=new Float64Array(4096)
  const pontosDe=p=>{if(p.array.length===p.count*3&&!p.normalized)return p.array;let q=planos.get(p);if(!q){q=new Float32Array(p.count*3);for(let k=0;k<p.count;k++){q[k*3]=p.getX(k);q[k*3+1]=p.getY(k);q[k*3+2]=p.getZ(k)}planos.set(p,q)}return q}
  function quadro({cena,indice,f,camera,percorrer,elementos=[],largura,altura}){
    camera.updateMatrixWorld(true);VP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);tronco.setFromProjectionMatrix(VP)
    let fechado=false;const ids=[],donos=new Map(),nomes=['nada'],de=id=>{let k=nomes.indexOf(id,fechado?ids.length+1:0);if(k<0)k=nomes.push(id)-1;return k} // peça do cenário com o mesmo nome (outro cone na obra) não é o assunto
    for(const [id,e] of Object.entries(cena.ents??{})){const raiz=e.holder??e.ch?.root;if(raiz){donos.set(raiz,de(id));ids.push(id)}}
    for(const m of cena.def.v8?.set??[]){const o=cena.grp.getObjectByName(m.id??'');if(o&&!donos.has(o)){donos.set(o,de(m.id));ids.push(m.id)}}
    for(const w of cena.walkers8??[])if(w.holder&&!donos.has(w.holder)&&!ids.includes(w.holder.name)){donos.set(w.holder,de(w.holder.name));ids.push(w.holder.name)} // gente da cidade: Travessia, Torre...
    for(const ref of [].concat(cena.def.assunto??[],cena.def.camera?.alvos??[])){const [id,parte]=String(ref).split('.'),o=parte&&cena.grp.getObjectByName(id)?.getObjectByName(parte);if(o&&!ids.includes(ref)){donos.set(o,de(ref));ids.push(ref)}} // "modelo.parte" é assunto próprio
    fechado=true;const N=ids.length,z=new Float32Array(L*A).fill(Infinity),dono=new Uint16Array(L*A)
    const so=ids.map(()=>new Uint8Array(EX*EY))
    // Um triângulo em pixels do mapa grande: x, y e 1/w para a profundidade.
    const tri=(ax,ay,aw,bx,by,bw,cx,cy,cw,id,lado)=>{
      const sujeito=id>0&&id<=N,x0=Math.max(sujeito?0:L,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(sujeito?EX-1:2*L-1,Math.floor(Math.max(ax,bx,cx)-.5));if(x0>x1)return
      const y0=Math.max(sujeito?0:A,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(sujeito?EY-1:2*A-1,Math.floor(Math.max(ay,by,cy)-.5));if(y0>y1)return
      const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(!area||area*lado>0)return // face vista por trás não aparece
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const px=x+.5,py=y+.5,u=((bx-px)*(cy-py)-(by-py)*(cx-px))/area,w=((cx-px)*(ay-py)-(cy-py)*(ax-px))/area,q=1-u-w
        if(u<0||w<0||q<0)continue
        if(sujeito)so[id-1][y*EX+x]=1
        if(x<L||x>=2*L||y<A||y>=2*A)continue
        const k=(y-A)*L+x-L,d=1/(u*aw+w*bw+q*cw)
        if(d<z[k]){z[k]=d;dono[k]=id}
      }
    }
    const malha=(o,id)=>{
      const g=o.geometry,pos=g.attributes.position,ix=g.index?.array,mat=Array.isArray(o.material)?o.material[0]:o.material
      if(!pos||!mat||mat.visible===false||(mat.transparent&&mat.opacity<.6)||o.userData.ehContorno)return
      if(!g.boundingSphere)g.computeBoundingSphere()
      const n=ix?ix.length:pos.count,sujeito=id>0&&id<=N,near=camera.near
      const P=pontosDe(pos),Q=pos.count,foco=A/2*camera.projectionMatrix.elements[5]
      if(tel.length<Q*4)tel=new Float64Array(Q*4)
      for(let i=0,I=o.isInstancedMesh?o.count:1;i<I;i++){
        if(o.isInstancedMesh){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M)}else W.copy(o.matrixWorld)
        bola.copy(g.boundingSphere).applyMatrix4(W)
        if(!sujeito&&(!tronco.intersectsSphere(bola)||bola.radius*foco/Math.max(near,bola.center.distanceTo(camera.position)-bola.radius)<.8))continue // fora da vista ou menor que meio ponto
        MVP.multiplyMatrices(VP,W);const m=MVP.elements
        const lado=mat.side===DoubleSide?0:(mat.side===BackSide?-1:1)*Math.sign(W.determinant()) // na tela o y desce, então a face de frente tem área negativa
        for(let k=0;k<Q;k++){
          const x=P[k*3],y=P[k*3+1],q=P[k*3+2],w=m[3]*x+m[7]*y+m[11]*q+m[15];tel[k*4+3]=w
          tel[k*4]=((m[0]*x+m[4]*y+m[8]*q+m[12])/w+1)/2*L+L;tel[k*4+1]=(1-(m[1]*x+m[5]*y+m[9]*q+m[13])/w)/2*A+A;tel[k*4+2]=1/w
        }
        let a=0,b=0,d=0
        for(let t=0;t<n;t+=3){
          if(ix){a=ix[t];b=ix[t+1];d=ix[t+2]}else{a=t;b=t+1;d=t+2}
          const fa=tel[a*4+3]<near,fb=tel[b*4+3]<near,fd=tel[d*4+3]<near
          if(fa&&fb&&fd)continue
          if(!fa&&!fb&&!fd){tri(tel[a*4],tel[a*4+1],tel[a*4+2],tel[b*4],tel[b*4+1],tel[b*4+2],tel[d*4],tel[d*4+1],tel[d*4+2],id,lado);continue}
          // passa por trás da câmera: corta no plano da lente
          const v=[a,b,d].map(k=>new Vector4(P[k*3],P[k*3+1],P[k*3+2],1).applyMatrix4(MVP)),pol=[]
          for(let k=0;k<3;k++){const p=v[k],q=v[(k+1)%3];if(p.w>=near)pol.push(p.clone());if((p.w<near)!==(q.w<near))pol.push(p.clone().lerp(q,(near-p.w)/(q.w-p.w)))}
          const f=pol.map(p=>[(p.x/p.w+1)/2*L+L,(1-p.y/p.w)/2*A+A,1/p.w]);for(let k=1;k+1<f.length;k++)tri(...f[0],...f[k],...f[k+1],id,lado)
        }
      }
    }
    const rec=(o,id)=>{
      if(donos.has(o))id=donos.get(o)
      else if(!id&&(o.userData.pessoa8||o.userData.character))id=de('uma pessoa do fundo')
      if(o.isMesh)malha(o,id||de(nome(o)))
      for(const f of o.children)if(f.visible)rec(f,id)
    }
    percorrer(o=>rec(o,0))
    // onde está cada peça das coisas da cena, em frações da largura do quadro: mede a ação sem contar a câmera
    const pecas=new Map(),foco=camera.projectionMatrix.elements[0]/2
    for(const [raiz,k] of donos)raiz.traverseVisible(o=>{const p=new Vector3().setFromMatrixPosition(o.matrixWorld);if(tronco.containsPoint(p))pecas.set(o.uuid,{k,p,esc:foco/Math.max(camera.near,p.distanceTo(camera.position))})})
    const textos=elementos.filter(e=>(e.opacidade??1)>.5&&e.largura&&!['marca','progresso'].includes(e.papel)).map(e=>({papel:e.papel??'rótulo',x0:(e.x-e.largura/2)/largura*L,x1:(e.x+e.largura/2)/largura*L,y0:(e.y-e.altura/2)/altura*A,y1:(e.y+e.altura/2)/altura*A}))
    const partes=ids.map((id,i)=>{
      const m=so[i];let total=0,dentro=0,visto=0,centro=0,rotulo=0,legenda=0,x0=EX,x1=0,y0=EY,y1=0;const quem={}
      for(let y=0;y<EY;y++)for(let x=0;x<EX;x++)if(m[y*EX+x]){
        total++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y
        const X=x-L,Y=y-A;if(X<0||Y<0||X>=L||Y>=A)continue
        dentro++;const d=dono[Y*L+X];if(d===i+1)visto++;else quem[nomes[d]]=(quem[nomes[d]]??0)+1
        if(X>L*.15&&X<L*.85&&Y>A*.12&&Y<A*.65)centro++
        for(const t of textos)if(X>=t.x0&&X<=t.x1&&Y>=t.y0&&Y<=t.y1){if(t.papel==='legenda')legenda++;else rotulo++;break}
      }
      return {id,total,dentro,visto,centro,rotulo,legenda,quem,caixa:[x0-L,y0-A,x1-L+1,y1-A+1]}
    })
    ;(cenas[indice]??=[]).push({f,partes,pecas,...sobrepostos(elementos)})
  }
  return {quadro,cenas}
}
const nome=o=>{for(let p=o;p;p=p.parent)if(p.name&&!/^(lote|grupo|Scene|LPMM)/i.test(p.name))return p.name.startsWith('fundo:')?'cenário':p.name;return 'cenário'}

// Maior fração em que um letreiro (texto, etiqueta, balão) cobre outro; a linha e o ícone não contam.
export function sobrepostos(elementos){
  const l=elementos.filter(e=>e.forma==='imagem'&&['texto','etiqueta','balao'].includes(e.papel)&&(e.opacidade??1)>.5)
  let sobre=0,par
  for(const [i,a] of l.entries())for(const b of l.slice(i+1)){
    if(a.texto===b.texto)continue
    const eixo=(p,t)=>Math.max(0,Math.min(a[p]+a[t]/2,b[p]+b[t]/2)-Math.max(a[p]-a[t]/2,b[p]-b[t]/2))
    const k=eixo('x','largura')*eixo('y','altura')/Math.min(a.largura*a.altura,b.largura*b.altura)
    if(k>sobre){sobre=k;par=[a.texto,b.texto]}
  }
  return {sobre,par}
}
// Junta os quadros de uma cena num parecer.
export function parecer(def,quadros){
  const soma=(id,k)=>quadros.reduce((a,q)=>a+(q.partes.find(p=>p.id===id)?.[k]??0),0),ids=[...new Set(quadros.flatMap(q=>q.partes.map(p=>p.id)))]
  const atores=[...def.objetos??[],...def.personagens??[]].map(o=>o.id).filter(id=>soma(id,'centro')),maior=l=>l.toSorted((a,b)=>soma(b,'centro')-soma(a,'centro')).slice(0,1)
  const dito=def.assunto??(def.camera?.auto?def.camera.alvos:null),escolha=dito?[].concat(dito):maior(atores.length?atores:ids)
  for(const id of escolha)if(!ids.includes(id))throw Error('assunto ausente na cena: '+id+'. Há '+ids.join(', '))
  const porQuadro=quadros.map(q=>{
    const p=q.partes.filter(p=>escolha.includes(p.id)&&p.total),s=k=>p.reduce((a,x)=>a+x[k],0),quem={}
    if(!p.length)return {f:q.f,vazio:true}
    for(const x of p)for(const [n,k] of Object.entries(x.quem))if(!escolha.includes(n))quem[n]=(quem[n]??0)+k
    const cob=Object.values(quem).reduce((a,b)=>a+b,0),c=[0,1,2,3].map(k=>Math[k<2?'min':'max'](...p.map(x=>x.caixa[k])))
    const larg=(Math.min(c[2],L)-Math.max(c[0],0))/L,alt=(Math.min(c[3],A)-Math.max(c[1],0))/A
    const meia=(a,b,t)=>Math.max(t/2-a,b-t/2)/(t/2),pede=Math.max(meia(c[0],c[2],L),meia(c[1],c[3],A))
    return {f:q.f,pede,topo:Math.max(c[1],0)/A,base:Math.min(c[3],A)/A,corte:1-s('dentro')/s('total'),coberto:cob/Math.max(1,s('dentro')),quem:Object.entries(quem).sort((a,b)=>b[1]-a[1])[0]?.[0],tamanho:Math.max(0,larg,alt),rotulo:s('rotulo')/Math.max(1,s('dentro')),legenda:s('legenda')/Math.max(1,s('dentro'))}
  })
  const meio=quadros.filter(q=>q.f>.1&&q.f<.9)
  const acao=[]
  for(let i=1;i<meio.length;i++){
    const por={};for(const [u,b] of meio[i].pecas){const a=meio[i-1].pecas.get(u);if(a){const x=por[b.k]??=[0,0];x[0]+=a.p.distanceTo(b.p)*b.esc;x[1]++}}
    acao.push(Math.max(0,...Object.values(por).map(([d,q])=>d/q)))
  }
  const vivos=porQuadro.filter(q=>!q.vazio),pior=k=>vivos.reduce((a,q)=>q[k]>(a?.[k]??0)?q:a,null),faltas=[],em=q=>'aos '+Math.round(q.f*100)+'%'
  const c=pior('corte'),o=pior('coberto'),r=pior('rotulo'),l=pior('legenda'),grande=Math.max(0,...vivos.map(q=>q.tamanho)),pct=x=>Math.round(x*100)+'%'
  if(!vivos.length)faltas.push({tipo:'vazio',texto:'o assunto não aparece em nenhum quadro'})
  if(vivos.length&&escolha.length>1)for(const id of escolha){ // cada coisa citada precisa aparecer livre em algum momento
    const melhor=Math.max(0,...quadros.map(q=>{const p=q.partes.find(p=>p.id===id);return p?.total?p.visto/p.total:0}))
    if(melhor<.6)faltas.push({tipo:'escondido',texto:`"${id}" nunca aparece livre (no melhor momento, ${pct(melhor)} à vista): mude o giro da câmera ou o lugar`})
  }
  if(c?.corte>LIMITES.corte)faltas.push({tipo:'corte',texto:`${pct(c.corte)} do assunto fora do quadro ${em(c)}: multiplique a largura da câmera por ${(c.pede*1.08).toFixed(2)} nesse momento, ou recentre o alvo`,aviso:!!def.perto})
  if(o?.coberto>LIMITES.coberto)faltas.push({tipo:'coberto',texto:`${pct(o.coberto)} do assunto atrás de "${o.quem}" ${em(o)}: tire da frente ou mude o giro da câmera`,aviso:vivos.filter(q=>q.coberto>LIMITES.coberto).length<2}) // num instante só, é algo passando
  if(vivos.length&&grande<LIMITES.pequeno)faltas.push({tipo:'pequeno',texto:`assunto ocupa só ${pct(grande)} do quadro no melhor momento: multiplique a largura da câmera por ${(grande/.55).toFixed(2)}`})
  if(r?.rotulo>LIMITES.rotulo)faltas.push({tipo:'rotulo',texto:`rótulo em cima de ${pct(r.rotulo)} do assunto ${em(r)}: mude o y do texto, ou dx/dy da etiqueta`})
  if(l?.legenda>LIMITES.legenda)faltas.push({tipo:'legenda',texto:`legenda em cima de ${pct(l.legenda)} do assunto ${em(l)}: desça o alvo da câmera`})
  const parados=acao.flatMap((v,k)=>v<LIMITES.acao?[`${Math.round(meio[k].f*100)}% e ${Math.round(meio[k+1].f*100)}%`]:[])
  if(parados.length)faltas.push({tipo:'parada',aviso:parados.length<2,texto:`nada age entre ${parados.join(', nem entre ')} da cena (a câmera não conta): dê ali uma ação a alguém`})
  if(!dito)for(const x of faltas)x.aviso=true // sem assunto declarado é palpite
  const s=quadros.reduce((a,q)=>q.sobre>(a?.sobre??0)?q:a,null) // letreiro em letreiro é defeito com ou sem assunto
  if(s?.sobre>LIMITES.letreiro)faltas.push({tipo:'letreiros',texto:`"${s.par[0]}" em cima de "${s.par[1]}" (${pct(s.sobre)}) ${em(s)}: separe em altura (y do texto, ou dy da etiqueta)`})
  const n=x=>+x.toFixed(3)
  return {assunto:escolha,declarado:!!dito,corte:n(c?.corte??0),coberto:n(o?.coberto??0),tamanho:n(grande),topo:n(Math.min(1,...vivos.map(q=>q.topo))),base:n(Math.max(0,...vivos.map(q=>q.base))),rotulo:n(r?.rotulo??0),legenda:n(l?.legenda??0),acao:acao.map(n),faltas}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const op=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]},projeto=process.argv[2]
  if(!projeto||!fs.existsSync(projeto+'/storyboard.json'))throw Error('Uso: enquadre.mjs projects/<nome> [--cenas 1,4]')
  const board=JSON.parse(fs.readFileSync(projeto+'/storyboard.json','utf8')),pasta=op('saida','benchmarks/conclusao/enquadre/'+path.basename(projeto)),quais=op('cenas')?.split(',').map(n=>n-1)??board.cenas.map((_,i)=>i)
  fs.mkdirSync(pasta,{recursive:true})
  fs.writeFileSync(pasta+'/storyboard.json',JSON.stringify({...board,desempenho:{...board.desempenho,lotes:false},cenas:board.cenas.map(({inicio,fim,...c})=>c)}))
  if(fs.existsSync(projeto+'/palavras.json'))fs.copyFileSync(projeto+'/palavras.json',pasta+'/palavras.json');else fs.rmSync(pasta+'/palavras.json',{force:true})
  const r=spawnSync(process.execPath,['tools/exportar-cena.mjs',pasta,'--enquadre',pasta+'/medidas.json','--cena',quais.join()],{stdio:['ignore','ignore','pipe'],maxBuffer:1e8})
  if(r.status)throw Error(r.stderr.toString().slice(-1500))
  const medidas=JSON.parse(fs.readFileSync(pasta+'/medidas.json','utf8'));fs.writeFileSync(pasta+'/medidas.json',JSON.stringify(medidas,null,1))
  for(const m of medidas)if(m.faltas.length||process.argv.includes('--tudo')){console.log(`${m.faltas.some(f=>!f.aviso)?'✗':'✓'} cena ${m.cena} (${m.assunto.join(' e ')})`+(process.argv.includes('--tudo')?` corte ${m.corte} coberto ${m.coberto} tamanho ${m.tamanho} rótulo ${m.rotulo} legenda ${m.legenda} ação ${m.acao.join(' ')}`:''));for(const f of m.faltas)console.log('   '+(f.aviso?'aviso: ':'')+f.texto)}
  console.log(medidas.filter(m=>m.faltas.some(f=>!f.aviso)).length+' de '+medidas.length+' cenas com algo para resolver')
}

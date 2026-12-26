// Detector de travessias: acha pessoa com parede, móvel, carro ou outra pessoa passando por dentro do corpo.
// node tools/v8/travessias.mjs projects/<nome> [--cenas 1,4] [--fps 6] [--saida arquivo.json] [--folhagem]
// Mede no mundo já montado (o mesmo do vídeo): esqueleto contra os triângulos de tudo o que está visível.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Vector3,Box3,Triangle,Matrix4} from 'three'
import {SENTA} from '../../engine/caminhos.js'
const V=()=>new Vector3(),CEL=1
// Amostras do corpo: [osso a, osso b, fração, raio, parte]. Conta quando a superfície chega à metade do raio: roupa roçando não é travessia.
const OSSOS=[['hips','chest',0,.13,'tronco'],['hips','chest',.55,.13,'tronco'],['chest','neck',.35,.13,'tronco'],['neck','head',1.6,.15,'cabeça'],
  ...['L','R'].flatMap(k=>[['leg'+k,'shin'+k,.55,.06,'perna'],['shin'+k,'foot'+k,.2,.05,'perna'],['forearm'+k,'hand'+k,.4,.036,'braço'],['forearm'+k,'hand'+k,.9,.036,'braço']])]
function amostrasDe(p){
  if(p.ch){const j=p.ch.joints,m=n=>j[n].getWorldPosition(V()),k=p.ch.root.getWorldScale(V()).y
    return OSSOS.filter(o=>j[o[0]]&&j[o[1]]).map(([a,b,f,r,parte])=>({p:m(a).lerp(m(b),f),r:r*k,parte}))}
  const h=p.o.getWorldScale(V()).y
  return [[.45,.08],[.56,.09],[.68,.09],[.87,.1]].map(([y,r],i)=>({p:p.o.localToWorld(V().set(0,y,0)),r:r*h,parte:i===3?'cabeça':'tronco'}))
}
const grades=new WeakMap()
function grade(g){ // triângulos por célula do chão, no espaço da peça
  let q=grades.get(g);if(q)return q
  const pos=g.attributes.position,ix=g.index,n=(ix?ix.count:pos.count)/3,cel=new Map(),id=k=>ix?ix.getX(k):k
  if(!g.boundingBox)g.computeBoundingBox()
  const t=g.boundingBox.getSize(V()),lado=Math.max(CEL,Math.max(t.x,t.z)/200)
  for(let i=0;i<n;i++){
    const xs=[],zs=[];for(let k=0;k<3;k++){const v=id(i*3+k);xs.push(pos.getX(v));zs.push(pos.getZ(v))}
    const a=Math.floor(Math.min(...xs)/lado),b=Math.floor(Math.max(...xs)/lado),c=Math.floor(Math.min(...zs)/lado),d=Math.floor(Math.max(...zs)/lado)
    for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const k=x+','+z;(cel.get(k)??cel.set(k,[]).get(k)).push(i)}
  }
  grades.set(g,q={cel,lado,id,pos});return q
}
const nomeDe=o=>{const r=[];for(let p=o;p&&r.length<3;p=p.parent)if(p.name&&!/^(lote|grupo|Scene)$/i.test(p.name))r.push(p.name);if(/^(fundo:|LPMM|detalhes|vida$|$)/.test(r[0]??'')){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,m=[].concat(o.material)[0];r.unshift('#'+(m?.color?.getHexString?.()??'?')+' '+[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(v=>v.toFixed(1)).join('×')+(o.isInstancedMesh?' ×'+o.count:''))}return r.join(' < ')}
const VERDE=/folha|grama|capim|flor|arbusto|copa|mato|planta|leaf|arvore/i
export function criarDetector({folhagem=false}={}){
  const achados=new Map(),tri=new Triangle(),perto=V(),local=V(),inv=new Matrix4(),M=new Matrix4(),W=new Matrix4(),caixa=new Box3(),corpo=new Box3(),lim=new Box3()
  let vistos=0
  return {achados,get vistos(){return vistos},quadro({cena,indice,t,percorrer}){
    const gente=[],donos=new Map()
    for(const e of Object.values(cena.ents??{}))if(e.tipo==='personagem'&&e.ch&&e.holder?.visible!==false&&e.ch.root.visible)
      gente.push({nome:e.id??e.def.id,ch:e.ch,sentado:!!e.def.assento||(e.def.acoes??[]).some(a=>SENTA.test(a.clip??'')&&(a.de??-1/0)<=t&&t<(a.ate??1/0)),raiz:e.ch.root})
    const conhecidos=new Set(gente.map(g=>g.raiz)),malhas=[]
    const rec=(o,dono)=>{
      if(o.name==='favela_moradores')return // debruçados na janela, estendendo roupa e empinando pipa: encostar é a ação deles
      const f8=o.userData.pessoa8,ch=o.userData.character;if(!dono&&(f8||ch)&&!conhecidos.has(o)){dono={nome:ch?'figurante'+(o.userData.vida?' ('+o.userData.vida+')':' '+ch.name):f8.nome,ch,o,raiz:o,sentado:false};gente.push(dono)}
      if(conhecidos.has(o))dono=gente.find(g=>g.raiz===o)
      if(o.isMesh&&!dono&&(o.material?.visible!==false)&&o.geometry?.attributes?.position&&!o.userData.ehContorno)malhas.push(o)
      for(const f of o.children)if(f.visible)rec(f,dono)
    }
    percorrer(rec)
    vistos+=gente.length
    const marca=(p,parte,com,fundo,ponto)=>{
      const k=indice+'|'+p.nome+'|'+com+'|'+parte,a=achados.get(k)??achados.set(k,{cena:indice+1,pessoa:p.nome,parte,com,de:t,ate:t,quadros:0,fundo:0}).get(k)
      if(a.ate!==t||!a.quadros)a.quadros++;a.ate=t;if(fundo>a.fundo){a.fundo=+fundo.toFixed(3);a.onde=ponto.toArray().map(v=>+v.toFixed(2))}
    }
    for(const p of gente){
      if(p.ch&&!p.sentado){const j=p.ch.joints,y=n=>j[n].getWorldPosition(V()).y;p.sentado=y('hips')-(y('shinL')+y('shinR'))/2<.08*p.ch.root.getWorldScale(V()).y} // coxa deitada = sentado
      p.am=amostrasDe(p).filter(a=>!p.sentado||a.parte==='cabeça');corpo.makeEmpty();for(const a of p.am){lim.setFromCenterAndSize(a.p,local.setScalar(2*a.r));corpo.union(lim)}p.caixa=corpo.clone()
    }
    for(let i=0;i<gente.length;i++)for(let j=i+1;j<gente.length;j++){
      const a=gente[i].am.find(x=>x.parte==='tronco'),b=gente[j].am.find(x=>x.parte==='tronco');if(!a||!b)continue
      const d=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(Math.abs(a.p.y-b.p.y)<.8&&d<(a.r+b.r)*.8)marca(gente[i],'tronco','pessoa '+gente[j].nome,a.r+b.r-d,a.p)
    }
    for(const m of malhas){
      if(!folhagem&&(VERDE.test(nomeDe(m))||m.isInstancedMesh&&m.count>500))continue // tufo e flor do gramado vêm em lote sem nome
      const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox()
      for(let n=0,N=m.isInstancedMesh?m.count:1;n<N;n++){
        if(m.isInstancedMesh){m.getMatrixAt(n,M);W.multiplyMatrices(m.matrixWorld,M)}else W.copy(m.matrixWorld)
        caixa.copy(g.boundingBox).applyMatrix4(W);let q=null
        for(const p of gente){
          if(!caixa.intersectsBox(p.caixa))continue
          if(!q){q=grade(g);inv.copy(W).invert()}
          const esc=Math.cbrt(Math.abs(W.determinant()))||1
          for(const a of p.am){
            local.copy(a.p).applyMatrix4(inv);const r=a.r/esc,vez=new Set()
            for(let x=Math.floor((local.x-r)/q.lado);x<=Math.floor((local.x+r)/q.lado);x++)for(let z=Math.floor((local.z-r)/q.lado);z<=Math.floor((local.z+r)/q.lado);z++)for(const i of q.cel.get(x+','+z)??[]){
              if(vez.has(i))continue;vez.add(i)
              tri.a.fromBufferAttribute(q.pos,q.id(i*3));tri.b.fromBufferAttribute(q.pos,q.id(i*3+1));tri.c.fromBufferAttribute(q.pos,q.id(i*3+2))
              const d=tri.closestPointToPoint(local,perto).distanceTo(local)*esc
              if(d<a.r*.5)marca(p,a.parte,nomeDe(m),a.r-d,a.p)
            }
          }
        }
      }
    }
  }}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const op=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]},projeto=process.argv[2]
  if(!projeto||!fs.existsSync(projeto+'/storyboard.json'))throw Error('Uso: travessias.mjs projects/<nome> [--cenas 1,4] [--fps 6]')
  const board=JSON.parse(fs.readFileSync(projeto+'/storyboard.json','utf8')),pasta=op('saida','benchmarks/conclusao/travessias/'+path.basename(projeto)),quais=op('cenas')?.split(',').map(n=>+n-1)??board.cenas.map((_,i)=>i)
  fs.mkdirSync(pasta,{recursive:true})
  fs.writeFileSync(pasta+'/storyboard.json',JSON.stringify({...board,desempenho:{...board.desempenho,lotes:false},formato:{...board.formato,fps:+op('fps',6)},cenas:board.cenas.map(({inicio,fim,...c})=>{return {...c,...c.v8&&{v8:{...c.v8,optimize:false}},dur:c.dur??fim-inicio}})}))
  if(fs.existsSync(projeto+'/palavras.json'))fs.copyFileSync(projeto+'/palavras.json',pasta+'/palavras.json')
  const r=spawnSync(process.execPath,['tools/exportar-cena.mjs',pasta,'--travessias',pasta+'/achados.json','--cena',quais.join(),...process.argv.includes('--folhagem')?['--folhagem']:[]],{stdio:['ignore','ignore','pipe'],maxBuffer:1<<26})
  if(r.status)throw Error(r.stderr.toString().slice(-1500))
  const {achados,pessoas}=JSON.parse(fs.readFileSync(pasta+'/achados.json','utf8'));for(const a of achados){
    const quem=board.cenas[a.cena-1].personagens?.find(p=>p.id===a.pessoa)
    if(quem&&(quem.desviar===false||quem.movimentos?.some(m=>m.desviar===false)))a.deProposito=true // o filme desligou o desvio dele
  }
  fs.writeFileSync(pasta+'/achados.json',JSON.stringify({pessoas,achados},null,1))
  console.log(projeto,pessoas+' pessoas-quadro',achados.length+' travessias')
  for(const a of achados.slice(0,+op('lista',40)))console.log(`cena ${a.cena} ${a.pessoa} (${a.parte}) × ${a.com.slice(0,70)} · ${a.de.toFixed(1)}–${a.ate.toFixed(1)} s · ${(a.fundo*100).toFixed(0)} cm · em ${a.onde}`)
}

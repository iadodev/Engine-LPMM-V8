// Um corpo cinemático com colisão percorre todas as torres: rua, saguão, lances, corredor e apartamentos.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {group,studio} from '../../engine/v8/mesh.js'
import {tower} from '../../engine/v8/art/skyline.js'
import {andares,alturaTorre,percursoTorre} from '../../engine/v8/art/stories.js'
import {bake} from '../../engine/v8/physics.js'
import {descartar} from '../../engine/lotes.js'
const lotes=[[-32,-16],[-16,-16],[0,-16],[16,-16],[16,-32]]
const rel={torres:0,andares:0,amostras:0,maiorDesvio:0,colisores:0}
function torre(h,x,z,aberta){
  const g=group(),s=studio(g,false),walls=[]
  tower(s,g,h,x,z,(id,x,y,z,w,d,t)=>walls.push({id,p:[x,y+t/2,z],size:[w,t,d],fixed:true}),{aberta:()=>aberta})
  descartar(g)
  assert.equal(new Set(walls.map(w=>w.id)).size,walls.length,'colisor repetido')
  return walls
}
function andar(walls,pontos,vel=2.2,alto=1.72,raio=.26){
  const tempos=[0]
  for(let i=1;i<pontos.length;i++){
    // Trocas de direção caem nos passos da física; senão a interpolação corta a quina.
    const seg=Math.hypot(...pontos[i].map((v,k)=>v-pontos[i-1][k]))/vel
    tempos.push(tempos[i-1]+Math.max(3,Math.ceil(seg*60))/60)
  }
  const fim=tempos.at(-1)
  const path=t=>{
    let i=1;while(i<tempos.length-1&&tempos[i]<t)i++
    const u=Math.max(0,Math.min(1,(t-tempos[i-1])/(tempos[i]-tempos[i-1])))
    const p=pontos[i-1].map((v,k)=>v+(pontos[i][k]-v)*u)
    return [p[0],p[1]+alto/2+.012,p[2]]
  }
  const sim=bake([...walls,{id:'visita',p:path(0),path,mass:74,size:[raio*2,alto,raio*2]}],fim,{gravity:[0,0,0],hz:60})
  let desvio=0,onde
  for(let i=0;i<=fim*24;i++){
    const t=Math.min(fim,i/24),a=sim.sample('visita',t),b=path(t),d=Math.hypot(a.x-b[0],a.y-b[1],a.z-b[2])
    if(d>desvio){desvio=d;onde=b}
    rel.amostras++
  }
  return {desvio,onde,fim:sim.sample('visita',fim),eventos:sim.events.slice(0,3)}
}
for(const [i,[x,z]] of lotes.entries())for(const pedida of i===0?[8,10.5,14,22]:[8+i*3]){
  const h=alturaTorre(pedida)
  const walls=torre(h,x,z,true),pontos=percursoTorre(h),{n,rise}=andares(h)
  assert.ok(Math.abs(rise-2.8)<1e-9,'pé-direito '+rise)
  const r=andar(walls,pontos)
  assert.ok(r.desvio<.002,JSON.stringify({h,x,z,...r}))
  rel.torres++;rel.andares+=n;rel.colisores=Math.max(rel.colisores,walls.length);rel.maiorDesvio=Math.max(rel.maiorDesvio,r.desvio)
}
// Porta fechada segura a visita no corredor. A guarda segura quem anda para o vão.
const h=alturaTorre(14),{n,niveis}=andares(h),y=niveis[n]
const fechada=andar(torre(h,0,-16,false),[[-1.22,y,2],[1.2,y,2]])
assert.ok(fechada.fim.x<-.6,'porta fechada '+fechada.fim.x)
const queda=andar(torre(h,0,-16,true),[[-1.22,y,-.4],[-2.6,y,-.4]])
assert.ok(queda.fim.x>-1.9,'guarda '+queda.fim.x)
const janela=andar(torre(h,0,-16,true),[[1.2,y,2.6],[1.2,y,4.4]])
assert.ok(janela.fim.z<3.1,'fachada '+janela.fim.z)
for(const ruim of [0,-1,.4])assert.throws(()=>percursoTorre(h,ruim))
assert.throws(()=>andares(4))
fs.mkdirSync('benchmarks/aceite',{recursive:true})
fs.writeFileSync('benchmarks/aceite/torres.json',JSON.stringify(rel,null,2))
console.log(rel)

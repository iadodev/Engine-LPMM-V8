// Luz do modo cinema medida no quadro pronto (motor Rust): rosto aceso, assunto separado do fundo e cenário legível.
// node tools/v8/vez.mjs pesado node tests/v8/luz.mjs [--medir]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync as run} from 'node:child_process'
import * as THREE from 'three'
const CASOS=[['dia','limpo','parque'],['tarde','limpo','parque'],['noite','limpo','parque'],['dia','chuva','parque'],['dia','limpo','apartamento'],['noite','limpo','apartamento']]
const L=180,A=320,pos=[1.3,1.75,4.4],olha=[.15,1.05,0],fov=38,px=-.35
// "sem": a mesma cena com a pessoa atrás da câmera. A diferença entre os dois quadros é a silhueta dela.
const planos=CASOS.flatMap(([horario,clima,fundo])=>[[px,0,0],[px,0,40]].map((p,sem)=>({nome:[horario,clima,fundo,sem].join(' '),pos,olha,fov,
  ambiente:{horario,clima,fundo},personagens:[{id:'p',preset:'mulher',pos:p,rot:8,acoes:[{clip:'idle'}]}],objetos:[{id:'o',asset:'geladeira',pos:[.75,0,-.2],rot:-15}]})))
// Céu de chuva: a última linha da folha olha para o alto, onde só os riscos quebram o degradê.
for(const nome of ['ceu 0','ceu 1'])planos.push({nome,pos:[0,2,8],olha:[0,9,0],fov,ambiente:{horario:'dia',clima:'chuva',fundo:'campo',nuvens:false}})
const pasta=fs.mkdtempSync(path.join(os.tmpdir(),'luz-')).replaceAll('\\','/')
fs.writeFileSync(pasta+'/planos.mjs','export default '+JSON.stringify(planos))
run(process.execPath,['tools/v8/fotos.mjs',pasta+'/planos.mjs','--saida',pasta,'--largura',String(L),'--colunas','2'],{stdio:'pipe'})
const rgb=run('ffmpeg',['-v','error','-i',pasta+'/folha.png','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1<<28})
fs.rmSync(pasta,{recursive:true,force:true})

const cam=new THREE.PerspectiveCamera(fov,L/A,.1,100);cam.position.set(...pos);cam.lookAt(...olha);cam.updateMatrixWorld()
const caixa=(x0,x1,y0,y1)=>{const p=[[x0,y0],[x1,y1]].map(([x,y])=>new THREE.Vector3(x,y,0).project(cam))
  return [(p[0].x+1)/2*L,(p[1].x+1)/2*L,(1-p[1].y)/2*A,(1-p[0].y)/2*A].map(Math.round)}
const cabeca=caixa(px-.14,px+.14,1.38,1.68),corpo=caixa(px-.3,px+.3,.1,1.7),volta=caixa(px-.8,px+.8,.3,2.2)
const media=v=>v.reduce((a,b)=>a+b,0)/(v.length||1)
const medidas=CASOS.map((caso,c)=>{
  const em=(q,x,y)=>{const i=((c*A+y)*L*2+q*L+x)*3;return [rgb[i],rgb[i+1],rgb[i+2]]}
  const luma=([r,g,b])=>.2126*r+.7152*g+.0722*b
  const silhueta=(x,y)=>em(0,x,y).some((v,k)=>Math.abs(v-em(1,x,y)[k])>22)
  const pixels=([x0,x1,y0,y1],dentro)=>{const v=[];for(let y=Math.max(0,y0);y<Math.min(A,y1);y++)for(let x=Math.max(0,x0);x<Math.min(L,x1);x++)if(silhueta(x,y)===dentro)v.push(luma(em(0,x,y)));return v}
  const pele=pixels(cabeca,true).sort((a,b)=>b-a);assert(pele.length>40,'sem cabeça no quadro: '+caso.join(' '))
  const rosto=media(pele.slice(0,pele.length>>1)),assunto=media(pixels(corpo,true)),fundo=media(pixels(volta,false))
  const cores=[];for(let y=0;y<A;y+=3)for(let x=0;x<L;x+=3){const p=em(0,x,y),max=Math.max(...p);cores.push(max?(max-Math.min(...p))/max:0)}
  return {caso:caso.join(' '),rosto:Math.round(rosto),assunto:Math.round(assunto),fundo:Math.round(fundo),salto:+((rosto+13)/(fundo+13)).toFixed(2),cor:+media(cores).toFixed(2)}
})
console.table(medidas)
let bordas=0
for(let y=CASOS.length*A;y<(CASOS.length+1)*A;y++)for(let x=2;x<L;x++){const i=(y*L*2+x)*3;if(Math.abs(rgb[i]-rgb[i-6])>8)bordas++}
const riscos=+(bordas/(L*A)).toFixed(4);console.log({riscos})
if(!process.argv.includes('--medir')){
  for(const m of medidas){
    const noite=m.caso.startsWith('noite')
    assert(m.rosto>=(noite?95:105),'rosto apagado: '+m.caso+' '+m.rosto)
    assert(m.assunto>=(noite?55:75),'assunto apagado: '+m.caso+' '+m.assunto)
    assert(m.salto>=.72,'assunto some no fundo: '+m.caso+' '+m.salto)
    assert(m.cor>=.25,'cor sem vida: '+m.caso+' '+m.cor)
  }
  assert(riscos>.004,'chuva invisível: '+riscos)
  console.log({luz:'ok'})
}

import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {SCENERY,PRESETS,CLIPS} from '../../assets/index.js'
import {planeNear} from '../../engine/v8/depth.js'
import {catalog} from '../../engine/v8/catalog.js'
import {EFEITOS} from '../som/efeitos.mjs'
import {studio,group} from '../../engine/v8/mesh.js'
export function inspect(root){
  const errors=[],geos=new Set(),mats=new Set()
  let triangles=0,draws=0
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    const id=o.name||o.type+'#'+o.id
    if(!o.matrixWorld.elements.every(Number.isFinite))errors.push(id+' transformação inválida')
    if(!o.isMesh)return
    const g=o.geometry
    if(!g?.attributes.position?.count)errors.push(id+' sem vértices')
    else{
      if(!geos.has(g)){
        if(!g.attributes.position.array.every(Number.isFinite))errors.push(id+' vértice inválido')
        if(g.index?.array.some(i=>i>=g.attributes.position.count))errors.push(id+' índice corrompido')
        geos.add(g)
      }
      draws+=Array.isArray(o.material)?g.groups.length:1
      triangles+=((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1)
    }
    for(const m of [].concat(o.material)){
      if(!m?.isMaterial)errors.push(id+' sem material')
      else {mats.add(m);if(m.map&&!m.map.image)errors.push(id+' textura sem imagem')}
    }
  })
  return {errors,draws,triangles,geometries:geos.size,materials:mats.size}
}
export function diagnose(board){
  const errors=[]
  if(!Array.isArray(board?.cenas)||!board.cenas.length)return ['Storyboard sem cenas']
  const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
  const size=a=>vec(a)&&a.every(v=>v>0)
  let previous=0
  for(const [i,scene] of board.cenas.entries()){
    const start=scene.inicio??previous,end=scene.fim??start+scene.dur,prefix='Cena '+(i+1)+' '
    if(![start,end].every(Number.isFinite)||!(start>=previous&&end>start))errors.push(prefix+'intervalo inválido')
    try{planeNear(scene,board.versao)}catch(e){errors.push(prefix+e.message)}
    const ids=new Set()
    const time=t=>typeof t==='string'&&t.startsWith('+')?start+Number(t):t
    const add=id=>{
      if(!id||ids.has(id))errors.push(prefix+'ID ausente ou duplicado '+id)
      ids.add(id)
    }
    for(const item of [...scene.objetos||[],...scene.personagens||[]]){
      add(item.id)
      for(const [nome,chaves] of Object.entries(item.anim||{}))if(start>0&&Array.isArray(chaves)&&chaves.length&&chaves.every(k=>Array.isArray(k)&&time(k[0])<start))errors.push(prefix+'anim.'+nome+' de '+item.id+' acaba antes do plano: número é tempo do filme; escreva "+1.5" para segundos do plano')
      if(item.asset&&!Object.hasOwn(SCENERY,item.asset)&&!board.objetosNovos?.some(o=>o.id===item.asset))errors.push(prefix+'asset ausente '+item.asset)
      if(item.preset&&item.preset!=='pessoa'&&!Object.hasOwn(PRESETS,item.preset))errors.push(prefix+'personagem inexistente '+item.preset+' (npm run catalogo -- buscar '+item.preset.split('_')[0]+')')
      for(const {clip} of [...item.acoes||[],...item.movimentos||[]])if(clip&&!Object.hasOwn(CLIPS,clip))errors.push(prefix+'animação inexistente '+clip+' em '+item.id)
      if(item.corpo8?.size&&!size(item.corpo8.size))errors.push(prefix+'colisor inválido '+item.id)
      if(item.corpo8&&item.fisica)errors.push(prefix+'dois motores de física em '+item.id)
    }
    if(scene.v8?.pickup){
      const {actor,object,grip=.82,rise=1.86}=scene.v8.pickup
      if(!scene.personagens?.some(p=>p.id===actor)||!scene.objetos?.some(o=>o.id===object&&o.corpo8===false))
        errors.push(prefix+'coleta exige um personagem e objeto sem física independente')
      if(!(grip>.2&&rise>grip+.05&&rise<=end-start))errors.push(prefix+'intervalo da coleta inválido')
    }
    for(const w of scene.v8?.walls||[]){
      add(w.id)
      if(!vec(w.p)||!size(w.size)||!Number.isFinite(w.yaw??0))errors.push(prefix+'parede inválida '+w.id)
    }
    for(const o of scene.v8?.set||[]){
      if(o.id!==undefined)add(o.id)
      if(o.attach!=null){
        if(![...scene.objetos||[],...scene.personagens||[]].some(x=>x.id===o.attach))errors.push(prefix+'vínculo ausente '+o.attach)
        if(o.collider||o.solid)errors.push(prefix+'colisor independente em modelo vinculado '+o.id)
      }
      if(!vec(o.at??[0,0,0])||!Number.isFinite(o.angle??0)||!(Number.isFinite(o.scale??1)&&(o.scale??1)>0))errors.push(prefix+'transformação inválida '+o.model)
      if(o.collider&&!size(o.collider))errors.push(prefix+'colisor inválido '+o.model)
      if(!Object.hasOwn(catalog,o.model))errors.push(prefix+'modelo ausente '+o.model)
      if(o.solid&&!o.collider&&!['coupe','fleet','courtyardHome','tower','helicopter','turboprop','seaplane','coastHouse','fishingVillage','yacht'].includes(o.model))errors.push(prefix+'sem colisor '+o.model)
      if(o.model==='coupe'&&(o.collider||o.solid)&&o.door)errors.push(prefix+'CCD do cupê exige portas fechadas')
    }
    const tracked=scene.gancho8?.camera?.seguir8??scene.camera?.seguir8
    if(tracked!=null&&!(scene.v8?.set||[]).some(o=>o.id===tracked&&o.attach==null&&(['coupe','helicopter','turboprop'].includes(o.model)||(o.model==='yacht'&&(o.sailing||o.solid||o.collider))||(o.model==='seaplane'&&(o.flight||o.solid)))))errors.push(prefix+'alvo móvel V8 ausente '+tracked)
    for(const e of scene.sons||[]){
      const t=time(e.em??e.de??start),stop=time(e.ate??end)
      if(!Object.hasOwn(EFEITOS,e.som)||!(t>=start&&t<stop&&stop<=end)||!(Math.abs(e.pan??0)<=1))errors.push(prefix+'som inválido ou fora da cena '+e.som)
    }
    const ks=scene.camera?.chaves||[]
    for(const [j,k] of ks.entries()){
      const t=time(k.t)
      if(!(t>=start&&t<=end)||j&&!(t>time(ks[j-1].t)))errors.push(prefix+'keyframes fora de ordem ou intervalo')
    }
    previous=end
  }
  if(board.duracao!=null&&Math.abs(previous-board.duracao)>.001)errors.push('A duração diverge do fim da última cena')
  return errors
}
export function probe(file,duration){
 const data=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams','-show_format',file]))
 const video=data.streams.find(x=>x.codec_type==='video'),audio=data.streams.find(x=>x.codec_type==='audio')
 if(!video||!audio)throw Error('Trilha ausente no vídeo '+file)
 if(video.width!==1080||video.height!==1920||Math.abs(+video.duration-audio.duration)>.05||Math.abs(duration-video.duration)>.05)throw Error('Formato ou sincronismo incorreto '+file)
 return {video:video.codec_name,frames:+video.nb_frames,width:video.width,height:video.height,audio:audio.codec_name,channels:audio.channels,seconds:+video.duration,deltaSeconds:video.duration-audio.duration}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const path=process.argv[2]||'projects/cidade-v8'
 const sb=JSON.parse(fs.readFileSync(path+'/storyboard.json','utf8').replace(/^\uFEFF/,''))
 const errors=diagnose(sb)
 if(errors.length)throw Error(errors.join('\n'))
 execFileSync(process.execPath,['tools/validar.mjs',path,'--tudo'],{stdio:'inherit'})
 if(process.argv.includes('--video')){
   const dir=path+'/render/'
   const info=probe(dir+'video.mp4',sb.duracao??sb.cenas.reduce((n,o)=>n+o.dur,0))
   for(const f of ['capa.png','folha.jpg','legendas.srt'])if(!fs.statSync(dir+f).size)throw Error('Entrega vazia '+f)
   fs.writeFileSync(dir+'controle-v8.json',JSON.stringify(info,null,2));console.log(info)
 }
}

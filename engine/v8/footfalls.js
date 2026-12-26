// Compartilha os instantes de contato com a animação e o exportador de áudio.
export function footfalls(start,duration,steps){
 if(!Number.isFinite(start)||start<0||!Number.isFinite(duration)||duration<=0||!Number.isInteger(steps)||steps<2)
   throw Error('Cadência inválida')
 return Array.from({length:steps+1},(_,i)=>({at:start+duration*(i+1)/(steps+1),foot:i%2?'R':'L'}))
}
export function sceneFootsteps(scene,add){
 const c=scene.v8?.city
 const cues=(options,events)=>{
   if(options.audio===false)return
   const volume=options.stepVolume??.32
   if(!Number.isFinite(volume)||volume<0||volume>1)throw Error('Volume de passo deve estar entre zero e um')
   for(const event of events){
     const t=scene.inicio+event.at
     if(t<scene.fim)add('passo',t,volume,undefined,{pan:event.foot==='L'?-.084:.084})
   }
 }
 for(const asset of scene.v8?.set??[]){
   const o=asset.climb
   if(asset.model==='fishingVillage'&&o)cues(o,footfalls(o.start??0,o.duration??7,17))
 }
 if(c?.cinematic&&c.traffic&&c.crossing){
   const o=c.crossing
   const start=(o.request??.35)+crossingDelay,duration=o.walk??4.65
   cues(o,footfalls(start,duration,14))
   if(o.audio!==false&&o.signal!==false){
     for(let i=0;i<8;i++){
       const t=scene.inicio+start+i*duration*.12
       if(t<scene.fim)add('sinal_pedestre',t,.12)
     }
   }
 }
}
export const crossingDelay=2.28
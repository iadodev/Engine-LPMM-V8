import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
const root='benchmarks/integral/provas/',pkg=root+'cena.mmcena'
fs.mkdirSync(root,{recursive:true})
const board=JSON.parse(fs.readFileSync('benchmarks/producao/letreiros/storyboard.json'))
const base=board.cenas[0]
board.formato.fps=24
board.titulo='Interações na baía'
const floor={model:'gradeRoad',profile:{samples:[[-35,0],[35,0]]}}
const grove=[[-4.4,-2.4],[-4.3,2.6],[2.7,-4.5],[1.1,4.6]].map(([x,z],i)=>({model:'canopy',height:3.6+i*.44,variant:i,at:[x,0,z]}))
const verge=[-1,1].flatMap(k=>[-10,-5,1,6].map((z,i)=>({model:'canopy',height:5,variant:i+2,at:[k*6.5,-.47,z]})))
const deck={model:'porch'}
const profile={samples:[[-35,-.4],[-2,0],[0,0],[3,.33],[8,.33],[30,0]]}
const shot=(set,pos,olha,fov)=>({...base,nota:set[0].model,v8:{set,auto:false,walls:[]},sons:[],personagens:[],camera:{tipo:'chaves',antiParede:false,chaves:['+0','+2.5'].map((t,i)=>({t,pos:i?[pos[0]-.12,pos[1]-.06,pos[2]*.96]:pos,olha,fov}))}})
const side=(asset,doorSide=1)=>shot([{model:'fleet',asset,doorSide,doorAt:.25,closeAt:1.7,controls:[{time:0,brake:1}],solid:true},floor,...verge],[6.4*doorSide,2.85,5.5],[.15*doorSide,1,.11],70)
board.cenas=[
 shot([{model:'openDoor',preset:'turista_mochileira',overrides:{acessorios:[]}},deck,...grove],[1.93,1.55,-.94],[.12,.92,.13],65),
 shot([{model:'sitDown',preset:'jardineiro_homem'},{...deck,seat:true},...grove],[1.8,1.28,1.47],[0,.81,-.154],62),
 side('carro_sedan'),side('suv',-1),
 shot([{model:'fleet',asset:'picape',profile,controls:[{time:0,gas:1,steer:.08},{time:1.48,brake:1}]},{...floor,profile},...verge],[5.71,2.61,9.7],[0,1.2,3.6],74),
 shot([{model:'courtyardHome',open:true},deck,...grove],[2.65,2.31,6.14],[0,1.34,0],70),
 shot([{model:'courtyardHome',open:true}],[0,1.58,1.34],[0,.58,-.48],103)]
const cues=[
 [['metal',.55,.21],['porta',1.56,.39]],
 [['tecido',.47,.53],['tecido',1.7,.47]],
 ...Array.from({length:2},()=>[['metal',.25,.34],['porta',2.11,.58]]),
 [['motor',0,.24,2.5],['aceleracao',.1,.21],['frenagem',1.48,.2]],
 [['passaros',0,.2,2.5]],[['sala',0,.22,2.5]]]
for(const [i,c] of board.cenas.entries())c.sons=cues[i].map(([som,at,volume,end])=>({som,em:'+'+at,volume,...(end?{ate:'+'+end}:{})}))
fs.writeFileSync(root+'storyboard.json',JSON.stringify(board,null,2))
run(process.execPath,['tools/exportar-cena.mjs',root,'--binario','--saida',pkg],{stdio:'inherit'})
const args=board.cenas.flatMap((_,i)=>[0,32].map((f,j)=>i+':'+f+':'+root+'p'+(2*i+j)+'.bmp'))
run('rust/target/release/mundomodelado-render.exe',['desenhar-varios',pkg,'540','960',...args],{stdio:'inherit'})
run('ffmpeg',['-v','error','-y','-i',root+'p%d.bmp','-vf','scale=270:480,tile=4x4','-frames:v','1',root+'provas.jpg'])

if(process.argv.includes('--filme')){
 const {prepararAudio}=await import('../som/audio.mjs')
 const duracao=board.cenas.length*2.5
 const sons=cues.flatMap((list,i)=>list.map(([som,t,volume,d])=>({som,em:i*2.5+t,ate:i*2.5+(d??2.5),volume})))
 const sb={versao:8,titulo:board.titulo,duracao,audio:false,musica:{estilo:'curiosidade',semente:314,volume:.17},sons:{auto:false},cenas:[{inicio:0,fim:duracao,sons}]}
 const audio=await prepararAudio({pasta:root,sb,saidaDir:root})
 console.log(audio.resumo)
 run('rust/target/release/mundomodelado-render.exe',['video',pkg,root+'imagem.mp4','1080','1920','--encoder','libx264'],{stdio:'inherit'})
 run('ffmpeg',['-v','error','-y','-i',root+'imagem.mp4','-i',audio.arquivo,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',root+'video.mp4'])
 const info=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-of','json',root+'video.mp4']))
 const [v,a]=info.streams
 if(+v.nb_read_frames!==24*duracao||a.channels!==2||Math.abs(+v.duration- +a.duration)>1/24)throw Error('Falha de sincronismo nas provas')
 fs.writeFileSync(root+'controle.json',JSON.stringify(info,null,2))
 console.log(v.nb_read_frames,v.duration,a.duration)
}

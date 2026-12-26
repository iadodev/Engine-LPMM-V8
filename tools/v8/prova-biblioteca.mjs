import fs from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {shot,storyboard} from '../../engine/v8/director.js'
import {diagnose,probe} from './diagnostico.mjs'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
const base='benchmarks/biblioteca',preview=!process.argv.includes('--filme')
const dir=base+(process.argv.includes('--arvores')?'/bosque':'')+(preview?'/previa':'/filme')
fs.mkdirSync(dir,{recursive:true})
function take(name,pos,look,fov,dx,light='dia'){
 const clip=shot(2,name).lighting(light,'limpo','campo')
 const cam=k=>({pos:[pos[0]+dx*k,pos[1]+10,pos[2]-.055*k],olha:[look[0],look[1]+10,look[2]],fov})
 clip.trackLinear(cam(-1),cam(1))
 return clip
}
function gallery(art){
 const scene=take(art?'Copa, galhos e frutos':'Modelo anterior', [1.25,2.32,9.07],[0,2.138,0],52,.57)
 scene.model('banco','bancoRipado',[-.23,10,1.38],{angle:-12})
 for(const [id,x,z,h] of [['arvore_frutifera',0,0,4],['arvore_pinheiro',-3,-2.9,5.1],['palmeira',3,-3,6.4]]){
   scene.object(id,id,[x,10,z],{params:{arte8:art,height:h,seed:14}})
 }
 return scene
}
function shopping(art){
 const scene=take(art?'Rótulo, lacre e acabamento':'Embalagens anteriores',[.143,.42,1.83],[0,.205,-.073],47,.162,'tarde')
 scene.model('palco','bancadaMadeira',[0,10,0])
 for(const [id,x,y,z,k] of [['garrafa_suco',-.251,.048,-.089,1.51],['caixa_cereal',0,.137,-.36,1.55],['lata_refri',.223,.091,-.088,2.04],['caixa_leite',-.031,0,.112,1.34],['maca',.139,0,.222,1.72],['pera',-.186,0,.235,1.36]]){
  scene.object(id,id,[x,10+y,z],{params:{arte8:art,escala:k}})
 }
 return scene
}
const orchard=take('Praça do ipê',[1.23,1.63,6.65],[0,1.686,-.31],58,1.43,'dia').model('jardim','alameda',[0,10,0])
orchard.model('ipe','ipeDourado',[-1.89,10.01,-2.23],{height:4.21})
const shop=take('Da horta ao empório',[.63,1.442,4.08],[0,1.101,-.09],59,.536)
shop.model('prateleira','estanteEmporio',[0,10,0])
shop.model('horta','caixoteHorta',[-.47,10,.713],{angle:19,scale:1.71})
shop.model('frutas','caixoteHorta',[.55,10,.618],{angle:-15,scale:1.52})
const close=take('Florada',[.112,.286,1.136],[0,.16,-.027],48,.068,'tarde')
close.model('palco','bancadaMadeira',[0,10,0])
for(const [id,x,y,z,scale] of [['melFlorada',.036,0,.031,1.421],['cafeMoido',-.208,.048,-.037,1.46],['geleiaAmora',.188,.091,-.045,1.29],['laranja',-.153,0,.196,1.117],['limao',.127,0,.238,.857]]){
 close.model(id,id,[x,10+y,z],{scale})
}
const lane=take('Fim de tarde',[-.52,1.282,2.031],[-.04,1.551,-2.56],61,.671,'dia').model('jardim','alameda',[0,10,0])
const trees=process.argv.includes('--arvores')
function botanical(id,name,h,yaw,light='dia',close=false){
 const shotY=(close?.609:.481)*h
 const distance={ipe_amarelo:2.387,mangueira:2.554,coqueiro:2.21,salgueiro:2.237}[id]??2.063
 const orbit=shot(2,name).lighting(light,'limpo','campo')
 orbit.orbit([0,10+shotY,0],h*(close?1.322:distance),h*(close?-.069:.056),yaw-8,yaw+8,close?48:53)
 orbit.model('piso','pisoJardim',[0,10,0])
 orbit.object('arvore',id,[0,10,0],{params:{height:h,vento:true,variacao:3}})
 for(const [i,x] of [-7.54,-4.48,-1.234,2.06,5.79,8.31].entries()){
   orbit.object('bosque'+i,['carvalho','salgueiro','araucaria','cipreste','mangueira','eucalipto'][i],[x,10,-5.84-Math.sin(i)*1.16],{params:{height:3.34+Math.cos(i)*.781,variacao:i}})
 }
 return orbit
}
const treesOnly=[
 botanical('ipe_amarelo','Ipê-amarelo',4.62,-9),
 botanical('ipe_rosa','Pétalas',4.46,13,'dia',true),
 botanical('mangueira','Mangas maduras',4.09,-4,'tarde'),
 botanical('laranjeira','Pomar',4.08,-9,'dia',true),
 botanical('pinheiro','Pinheiro da serra',5.73,-9),
 botanical('coqueiro','Cocos e palmas',6.267,15,'tarde'),
 botanical('salgueiro','Folhas pendentes',4.52,-12),
 take('Alameda em flor',[.758,1.63,6.72],[0,1.918,-.31],58,1.52,'tarde').model('jardim','alameda',[0,10,0])
]
const shots=trees?treesOnly:[gallery(false),gallery(true),shopping(false),shopping(true),orchard,shop,close,lane]
const board=storyboard(trees?'Árvores do Brasil e do mundo':'Ofícios e sabores',...shots)
for(const [i,scene] of board.cenas.entries()){
 scene.camera.antiParede=false
 scene.vida=false;scene.detalhe=0;scene.v8.auto=false
 Object.assign(scene.ambiente,{nuvens:false,decoracao:false,sol:false,horizonte:false})
 if(!trees&&[0,1,5].includes(i)){
   const baseModel=i===5?'pisoEmporio':'pisoJardim'
   scene.v8.set.push({id:'piso',model:baseModel,at:[0,10,0]})
 }
}
Object.assign(board,{diretor:false,estudoTecnico:true,creditos:false,sons:{auto:false},musica:{estilo:'curiosidade',volume:.212}})
if(preview)board.formato.fps=4
const errors=diagnose(board)
if(errors.length)throw Error(errors.join('\n'))
fs.writeFileSync(dir+'/storyboard.json',JSON.stringify(board,null,2))
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const pack=dir+'/mostruario.mmcena'
run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',pack)
if(preview){
 run(rust,'desenhar-varios',pack,'432','768',...shots.map((_,i)=>i+':4:'+dir+'/f'+i+'.bmp'))
 run('ffmpeg','-v','error','-y','-i',dir+'/f%d.bmp','-vf','scale=288:512,tile=4x2','-frames:v','1',dir+'/painel.png')
}else{
 const audio=await prepararAudio({pasta:resolve(dir),sb:prepararStoryboard(board).sb,saidaDir:resolve(dir)})
 run(rust,'video',pack,dir+'/imagem.mp4','1080','1920','--encoder','libx264')
 run('ffmpeg','-v','error','-y','-i',dir+'/imagem.mp4','-i',audio.arquivo,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-movflags','+faststart','-t','16',dir+'/video.mp4')
 const info=probe(dir+'/video.mp4',16)
 if(info.frames!==384)throw Error('Contagem inválida '+info.frames)
 fs.writeFileSync(dir+'/controle.json',JSON.stringify(info,null,2))
 run('ffmpeg','-v','error','-y','-i',dir+'/video.mp4','-vf',"select='eq(mod(n,48),24)',scale=360:640,tile=4x2",'-frames:v','1',dir+'/painel.png')
 console.log(info)
}

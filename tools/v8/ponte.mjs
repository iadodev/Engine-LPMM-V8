import fs from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {prepararStoryboard} from '../../engine/padroes.js'
import {prepararAudio} from '../som/audio.mjs'
import {shot,storyboard} from '../../engine/v8/director.js'
import {probe,diagnose} from './diagnostico.mjs'

const root='benchmarks/referencias/22',dir=root+'/travessia'
const preview=process.argv.includes('--previa')
fs.mkdirSync(dir,{recursive:true})
const write=(name,o)=>fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(o,null,2))
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const project=shot(2,'Travessia')
 .model('suspensao','riverCrossing',[0,10,0])
 .lighting('dia','limpo','litoral')
 .keys([{t:0,pos:[-4.69,12.354,10.46],olha:[.014,9.782,.354],fov:48},
  {t:1,pos:[-5.24,12.238,10.16],olha:[.067,9.774,.354],fov:46},
  {t:2,pos:[-5.85,12.123,9.862],olha:[.12,9.775,.354],fov:45}])
 .sound('agua',0,.34)
 .build()
Object.assign(project,{vida:false,detalhe:0})
Object.assign(project.ambiente,{nuvens:false,sol:false,horizonte:false,decoracao:false})
project.camera.antiParede=false
const inset=structuredClone(project)
inset.camera={tipo:'travelling',easing:'linear',antiParede:false,fov:63,
 de:{pos:[3.003,10.503,-.234],olha:[-.388,10.245,.392]},
 para:{pos:[1.871,10.427,.064],olha:[-.388,10.239,.563]}}
inset.sons=[]
const sb=storyboard('Travessia',project,inset)
Object.assign(sb,{estudoTecnico:true,creditos:false,desempenho:{perfil:'alto'},sons:{auto:false},musica:false})
const errors=diagnose(sb)
if(errors.length)throw Error(errors.join('\n'))
write('storyboard',sb)
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const pkg=dir+'/ponte.mmcena'
run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',pkg)
if(preview){
 run(rust,'desenhar-varios',pkg,'360','640',...[0,24,47].map((f,i)=>'0:'+f+':'+dir+'/fase'+i+'.bmp'),'1:24:'+dir+'/inset.bmp')
 run('ffmpeg','-v','error','-y','-i',dir+'/fase%d.bmp','-vf','tile=3x1','-frames:v','1',dir+'/previa.png')
}else{
 const audio=await prepararAudio({pasta:resolve(dir),sb:prepararStoryboard(sb).sb,saidaDir:resolve(dir)})
 run(rust,'video',pkg,dir+'/imagem.mp4','1080','1920','--encoder','libx264')
 const clip=dir+'/video.mp4'
 run('ffmpeg','-v','error','-y','-i',dir+'/imagem.mp4','-i',audio.arquivo,'-filter_complex',
   '[0:v]split=2[primary][detail];[primary]trim=end_frame=48,setpts=PTS-STARTPTS[main];[detail]trim=start_frame=48,setpts=PTS-STARTPTS,crop=1080:438:0:740,drawbox=x=0:y=0:w=iw:h=8:color=white:t=fill[sub];[main][sub]overlay=x=W-w:y=H-h:shortest=1[out]',
   '-map','[out]','-map','1:a','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-c:a','aac','-t','2','-movflags','+faststart',clip)
 const info=probe(clip,2)
 if(info.frames!==48)throw Error('Quantidade de quadros inesperada')
 run('ffmpeg','-v','error','-y','-i',clip,'-vf',"select='eq(n,0)+eq(n,24)+eq(n,47)',scale=360:640",'-fps_mode','vfr','-start_number','0',dir+'/frame%d.png')
 run('ffmpeg','-v','error','-y','-i',root+'/referencia.jpg','-i',root+'/v8/render.png','-i',dir+'/frame1.png','-filter_complex','[0:v]scale=360:640[a];[1:v]scale=360:640[b];[a][b][2:v]hstack=inputs=3','-frames:v','1',dir+'/comparacao.png')
 run('ffmpeg','-v','error','-y','-i',dir+'/frame%d.png','-vf','tile=3x1','-frames:v','1',dir+'/movimento.png')
 write('controle',info)
 console.log(info)
}

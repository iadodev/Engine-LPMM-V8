import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {diagnose} from './diagnostico.mjs'

const folder='benchmarks/biblioteca/bosque/cidade'
fs.mkdirSync(folder,{recursive:true})
const source=JSON.parse(fs.readFileSync('benchmarks/cidade/cinema/storyboard.json','utf8'))
const board={...source,cenas:[1,3,5,15].map(i=>source.cenas[i]),formato:{...source.formato,fps:4}}
const errors=diagnose(board)
if(errors.length)throw Error(errors.join('\n'))
fs.writeFileSync(folder+'/storyboard.json',JSON.stringify(board,null,2))
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const pack=folder+'/ruas.mmcena'
run(process.execPath,'tools/exportar-cena.mjs',folder,'--binario','--saida',pack)
const rust=resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
run(rust,'desenhar-varios',pack,'540','960',...board.cenas.flatMap((_,i)=>[1,5,9].map((f,j)=>i+':'+f+':'+folder+'/c'+(i*3+j)+'.bmp')))
run('ffmpeg','-v','error','-y','-i',folder+'/c%d.bmp','-vf','scale=270:480,tile=3x4','-frames:v','1',folder+'/planos.png')
run('ffmpeg','-v','error','-y','-i',folder+'/c%d.bmp','-vf',"select='eq(mod(n,3),1)',scale=360:640,tile=4x1",'-frames:v','1',folder+'/painel.png')

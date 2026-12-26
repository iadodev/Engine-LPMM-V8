import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const path='projects/cidade-v8',folder='benchmarks/cidade'
fs.mkdirSync(folder,{recursive:true})
const raw=fs.readFileSync(path+'/storyboard.json'),board=JSON.parse(raw)
const subset={...board,formato:{...board.formato,fps:2}}
fs.writeFileSync(folder+'/storyboard.json',JSON.stringify(subset))
fs.copyFileSync(path+'/palavras.json',folder+'/palavras.json')
const pkg=folder+'/cidade.mmcena'
execFileSync(process.execPath,['tools/exportar-cena.mjs',folder,'--binario','--saida',pkg],{stdio:'inherit'})
execFileSync('rust/target/release/mundomodelado-render',['desenhar-varios',pkg,'360','640',...board.cenas.map((c,i)=>i+':'+Math.floor(c.dur)+':'+folder+'/p'+i+'.bmp')],{stdio:'inherit'})
execFileSync('ffmpeg',['-y','-v','error','-i',folder+'/p%d.bmp','-vf','scale=216:384,tile=4x3','-frames:v','1','-q:v','2',folder+'/folha.jpg'])

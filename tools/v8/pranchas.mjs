// Pranchas para a crítica visual: uma linha por cena, quadros em ordem, tirados do MP4 final.
// node tools/v8/pranchas.mjs projects/nome --saida pasta [--quadros 4] [--linhas 3]
import fs from 'node:fs'
import {execFileSync as run} from 'node:child_process'
const op=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]}
const projeto=process.argv[2],saida=op('saida'),n=+op('quadros',4),linhas=+op('linhas',3)
if(!projeto||!saida||!(n>0&&linhas>0))throw Error('Uso: pranchas.mjs projects/nome --saida pasta')
const {cenas}=JSON.parse(fs.readFileSync(projeto+'/storyboard.json','utf8')),video=projeto+'/render/video.mp4'
fs.mkdirSync(saida,{recursive:true})
let t=0;const tempos=cenas.map(c=>{const a=t;t+=c.dur;return Array.from({length:n},(_,k)=>a+c.dur*(k+.5)/n)})
const indice=[]
for(let i=0;i<cenas.length;i+=linhas){
  const grupo=tempos.slice(i,i+linhas),lista=grupo.flat(),nome='prancha-'+String(i/linhas+1).padStart(2,'0')+'.jpg'
  run('ffmpeg',['-v','error','-y',...lista.flatMap(s=>['-ss',s.toFixed(3),'-i',video]),'-filter_complex',
    lista.map((_,k)=>`[${k}:v]trim=end_frame=1,scale=270:480,setpts=PTS-STARTPTS[a${k}]`).join(';')+';'+lista.map((_,k)=>`[a${k}]`).join('')+
    `xstack=inputs=${lista.length}:layout=${lista.map((_,k)=>`${k%n*270}_${Math.floor(k/n)*480}`).join('|')}`,'-frames:v','1','-q:v','3',saida+'/'+nome])
  indice.push({arquivo:nome,linhas:grupo.map((q,k)=>({cena:i+k+1,legenda:cenas[i+k].nota,segundos:q.map(s=>+s.toFixed(2))}))})
}
fs.writeFileSync(saida+'/indice.json',JSON.stringify(indice,null,1));console.log(indice.length,'pranchas em',saida)

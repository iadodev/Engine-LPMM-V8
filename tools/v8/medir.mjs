// Mede montagem, desenhos, triângulos, tempo por quadro, RAM, memória da placa, áudio e exportação de um kit LPMM.
// node tools/v8/medir.mjs <rotulo> [--raiz ../outra-copia]   grava benchmarks/conclusao/medida-<rotulo>.json
// O mesmo storyboard roda nas duas cópias, com o mesmo executável, para a comparação valer.
import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
const aqui=process.cwd(),i=process.argv.indexOf('--raiz'),raiz=path.resolve(i<0?'.':process.argv[i+1]),rotulo=process.argv[2]
if(!rotulo||rotulo.startsWith('--'))throw Error('Informe um rótulo')
const pasta='benchmarks/conclusao/medida',dir=path.join(raiz,pasta),exe=path.join(aqui,'rust/target/release/mundomodelado-render.exe')
const biblioteca=['sobrado','predio_comercial','loja_padaria','vaca','cachorro','galinha','ipe_amarelo','girassol','cacto','rocha','bolo','hamburguer','martelo','furadeira','globo_terrestre','ponte_arco','loja_farmacia','casa_colonial','tubarao','coruja']
const cena=(v8,camera,extra={})=>({dur:2,nota:'medida',diretor:false,ambiente:{horario:'dia',clima:'limpo',fundo:'campo'},camera,v8,objetos:[],personagens:[],sons:[{som:'pop',em:'+0.4',volume:.5}],...extra})
const vai=(a,b,olha,fov=50)=>({tipo:'chaves',easing:'linear',chaves:[{t:'+0',pos:a,olha,fov},{t:'+2',pos:b,olha,fov}]})
const cidade={seed:8,cinematic:true,extended:true,traffic:true,interiors:true}
const gente=['pedreiro','medica','gari','barista','turista','policial','avo_trico','ciclista']
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(path.join(dir,'storyboard.json'),JSON.stringify({versao:8,titulo:'Medida',audio:false,creditos:false,contexto:false,formato:{largura:1080,altura:1920,fps:24},cenas:[
  cena({city:cidade},vai([34,16,46],[20,9,30],[0,5,0])),
  cena({auto:false},vai([2,7,17],[-2,5,14],[0,1.6,-2]),{objetos:biblioteca.map((asset,k)=>({id:'o'+k,asset,pos:[(k%5-2)*3.4,0,-Math.floor(k/5)*3.6],...(k%5===4?{escala:.9}:{})}))}),
  cena({auto:false,set:[{model:'fleet',id:'v',at:[-5,0,-4],angle:90,asset:'suv',solid:true,controls:[{time:0,gas:.6}]},{model:'coastHouse',at:[0,0,-9]}]},vai([4,2.2,8],[1,1.8,6],[0,1,0]),{personagens:gente.map((preset,k)=>({id:'p'+k,preset,pos:[(k%4-1.5)*1.3,0,k>3?-1.3:.4],acoes:[{clip:k%2?'talk':'wave'}]}))})
]}))
const sonda=`
import fs from 'node:fs'
import * as T from 'three'
import {performance} from 'node:perf_hooks'
import {construirCena,atualizarCena} from './engine/cena.js'
import {prepararStoryboard} from './engine/padroes.js'
import {inspect} from './tools/v8/diagnostico.mjs'
import {criarCameraEm} from './engine/camera.js'
const {sb}=prepararStoryboard(JSON.parse(fs.readFileSync(process.argv[1])),{}),out=[]
for(const def of sb.cenas){
  global.gc();const h0=process.memoryUsage().heapUsed,a=performance.now()
  const sc=construirCena(def,{fps:24,scene:new T.Scene(),versao:8,cenas:sb.cenas,visual:{},lotes:true,ambienteDe:()=>({}),fundoDe:()=>'campo',nivel:()=>0,noiteAtual:()=>false,cameraEm:criarCameraEm({aspecto:9/16})})
  atualizarCena(sc,def.inicio,[]);const montar=performance.now()-a,tempos=[]
  for(let k=0;k<96;k++){const b=performance.now();atualizarCena(sc,def.inicio+(k%48)/24,[]);tempos.push(performance.now()-b)}
  tempos.sort((x,y)=>x-y);const s=inspect(sc.grp);global.gc()
  out.push({montarMs:+montar.toFixed(0),quadroMedianoMs:+tempos[48].toFixed(2),quadroP95Ms:+tempos[91].toFixed(2),desenhos:s.draws,triangulos:s.triangles,geometrias:s.geometries,materiais:s.materials,erros:s.errors.length,heapMB:+((process.memoryUsage().heapUsed-h0)/1e6).toFixed(1)})
}
console.log('@@'+JSON.stringify(out))`
const q=spawnSync(process.execPath,['--expose-gc','--input-type=module','-e',sonda,path.join(pasta,'storyboard.json')],{cwd:raiz,encoding:'utf8',maxBuffer:1e8})
const linha=q.stdout.split('@@')[1];if(!linha)throw Error(q.stderr.slice(-1500))
const cenas=JSON.parse(linha)
// Amostra RAM e memória da placa só do renderizador e do ffmpeg/node filhos, a cada segundo.
const csv=path.join(dir,'amostras.csv')
const ps=spawn('powershell',['-NoProfile','-Command',`while($true){$p=Get-CimInstance Win32_Process -Filter "Name='mundomodelado-render.exe' or Name='node.exe' or Name='ffmpeg.exe'" | Where-Object {$_.CommandLine -like '*medida*'};$ids=@($p|% ProcessId);$g=0;if($ids.Count){try{(Get-Counter '\\GPU Process Memory(*)\\Total Committed' -ErrorAction Stop).CounterSamples|%{foreach($i in $ids){if($_.InstanceName -like "pid_$($i)_*"){$g+=$_.CookedValue}}}}catch{}};foreach($x in $p){"$($x.Name),$($x.WorkingSetSize),$g"}}`],{stdio:['ignore',fs.openSync(csv,'w'),'ignore']})
const t0=Date.now(),r=spawnSync(process.execPath,['tools/render-rust.mjs',pasta,'--sem-cache-pacote','--trabalhadores','1','--encoder','libx264'],{cwd:raiz,encoding:'utf8',maxBuffer:1e8,env:{...process.env,MM_RENDER_RUST:exe}})
const total=(Date.now()-t0)/1000;ps.kill()
if(r.status)throw Error((r.stdout+r.stderr).slice(-1800))
const pico={};for(const l of fs.readFileSync(csv,'utf8').split(/\r?\n/)){const [n,w,g]=l.split(',');if(!w)continue;pico[n]=Math.max(pico[n]||0,+w/1e6|0);pico.placaMB=Math.max(pico.placaMB||0,+g/1e6|0)}
const f=path.join(dir,'render/cache-rust/fases-final.json'),fases=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):null
const sonda2=spawnSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration,r_frame_rate,sample_rate','-of','json',path.join(dir,'render/video.mp4')],{encoding:'utf8'})
const vol=spawnSync('ffmpeg',['-hide_banner','-i',path.join(dir,'render/video.mp4'),'-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8'}).stderr
const saida={rotulo,raiz:path.basename(raiz),cenas,renderSegundos:+total.toFixed(1),picoMB:pico,fases,video:JSON.parse(sonda2.stdout||'{}').streams,bytes:fs.statSync(path.join(dir,'render/video.mp4')).size,lufs:+(vol.match(/I:\s+(-?[\d.]+) LUFS/g)?.at(-1).match(/-?[\d.]+/)[0]),picoAudio:+(vol.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1])}
fs.writeFileSync(path.join(aqui,'benchmarks/conclusao/medida-'+rotulo+'.json'),JSON.stringify(saida,null,1))
console.log(JSON.stringify(saida,null,1))

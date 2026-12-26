import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {medirFilme} from './medir-filme.mjs'
import {probe} from './diagnostico.mjs'
const dir='projects/entrega-no-farol',out='benchmarks/voo/filme',dest=dir+'/render'
const get=p=>JSON.parse(fs.readFileSync(p))
const sb=get(dir+'/storyboard.json')
const voice=get(dir+'/sintese.json')
const read=f=>fs.readFileSync(f)
const run=(bin,...args)=>execFileSync(bin,args,{stdio:'inherit'})
const ff=(...args)=>run('ffmpeg','-v','error','-y',...args)
fs.mkdirSync(dest,{recursive:true})
const video=out+'/entrega-no-farol.mp4'
const meta=probe(video,35)
assert.equal(meta.frames,840)
const temporal=medirFilme(video,voice.frases,meta.frames)
fs.writeFileSync(dest+'/temporal.json',JSON.stringify(temporal,null,2))
fs.copyFileSync(video,dest+'/video.mp4')
const clock=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
const srt=voice.frases.map(({inicio,fim,texto},k)=>[k+1,clock(inicio)+' --> '+clock(fim),texto].join('\n')).join('\n\n')
fs.writeFileSync(dest+'/legendas.srt',srt+'\n')
ff('-ss','25.94','-i',video,'-frames:v','1',dest+'/capa.png')
ff('-i',out+'/painel.png','-q:v','2',dest+'/folha.jpg')
const events=get(out+'/marcas.json'),sounds=get(out+'/sons.json')
for(const m of events)if(m.som)assert.ok(sounds.some(a=>a.som===m.som&&Math.abs(a.em-m.em)<1e-6),m.id)
for(const name of ['sons.json','marcas.json'])fs.copyFileSync(out+'/'+name,dest+'/'+name)
const saved=out+'/curta.mmcena',tmp='benchmarks/voo/reteste'
fs.mkdirSync(tmp,{recursive:true})
const pack=tmp+'/curta.mmcena'
run(process.execPath,'tools/exportar-cena.mjs',dir,'--binario','--saida',pack)
const sizes=[saved,pack].map(p=>fs.statSync(p).size)
const equal=read(saved).equals(read(pack))
const rust=path.resolve('rust/target/release/mundomodelado-render'+(process.platform==='win32'?'.exe':''))
const items=sb.cenas.map((c,i)=>[i,Math.floor((c.fim-c.inicio)*12)])
for(const [k,file] of [saved,pack].entries())run(rust,'desenhar-varios',file,'432','768',...items.map(([i,t])=>i+':'+t+':'+tmp+'/'+k+'-'+i+'.bmp'))
const frames=items.map(([i])=>read(tmp+'/0-'+i+'.bmp').equals(read(tmp+'/1-'+i+'.bmp')))
const info={meta,marcas:events.length,sons:sounds.length,frases:voice.frases.length,sizes,pacotesIdenticos:equal,quadrosIdenticos:frames}
console.log(info)
fs.writeFileSync(dest+'/controle-v8.json',JSON.stringify(info,null,2))
assert.ok(equal,'Divergência entre os pacotes de cena')
assert.ok(frames.every(Boolean),'Divergência entre as duas exportações')

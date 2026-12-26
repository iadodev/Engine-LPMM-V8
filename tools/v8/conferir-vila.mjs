import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {probe} from './diagnostico.mjs'
const file='projects/entrega-no-farol/',result=file+'render/',logs='benchmarks/vila/'
const get=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const film=probe(result+'video.mp4',35)
assert.equal(film.frames,840)
assert.equal(sha(result+'video.mp4'),sha('benchmarks/voo/filme/entrega-no-farol.mp4'))
const frames=get(result+'controle-v8.json')
assert.ok(frames.pacotesIdenticos&&frames.quadrosIdenticos.length===12&&frames.quadrosIdenticos.every(Boolean))
const temporal=get(result+'temporal.json')
assert.ok(!temporal.vazios.length&&!temporal.paresSucessivosIguais&&temporal.mix.length===13)
const manifest=get('benchmarks/voo/filme/curta.mmcena.manifesto.json')
assert.ok(manifest.cenas.length===12&&manifest.cenas.every(c=>c.cameraBase.near===.36))
const legacy=get('benchmarks/biblioteca/cobertura.json'),optics=get(logs+'materiais.json')
assert.ok(!legacy.unchanged.length&&!legacy.missing.length)
assert.ok(optics.length===24&&optics.every(x=>x.poses&&x.changed&&!x.legacy&&!x.cold&&!x.replay))
const physics=get('benchmarks/physics.json')
assert.ok(physics.length>=78&&physics.every(x=>x.ok))
const aerial=get('benchmarks/voo/colisoes.json')
assert.ok(aerial.details.length===6&&aerial.details.every(x=>x.primeiroContato&&x.folgaMinima>=-1e-5))
const houses=get(logs+'contatos.json')
assert.ok(houses.doors===48&&Math.abs(houses.clearance)<1e-5)
const d=get(logs+'profundidade.json')
const count=key=>d.results.reduce((sum,x)=>sum+x[key].incidents,0)
assert.ok(count('agora')<count('antes')&&d.results.every(x=>!x.agora.repeat))
const archive=get('benchmarks/entrega.json')
assert.equal(archive.studies,25)
assert.equal(archive.transcripts+archive.ocr,25)
const srt=fs.readFileSync(result+'legendas.srt','utf8')
assert.equal(srt.match(/ --> /g).length,13)
const files=Object.fromEntries(['storyboard.json','narracao.wav','palavras.json','render/video.mp4','render/capa.png','render/folha.jpg','render/legendas.srt','render/sons.json','render/marcas.json','render/controle-v8.json','render/temporal.json'].map(p=>[p,sha(file+p)]))
const info={project:'entrega-no-farol',film,files,tests:{doors:houses.doors,contactSamples:houses.samples,
 physics:physics.length,aircraft:aerial.details.length,library:legacy.matched,optics:optics.length,
 oldDepth:count('antes'),newDepth:count('agora'),referenceAudio:archive.transcripts,referenceCaptions:archive.ocr}}
fs.writeFileSync(logs+'entrega.json',JSON.stringify(info,null,2))
console.log(info.tests)

import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {gravarProjeto} from '../../tools/v8/projeto.mjs'
import {applyHooks,narrativeRole,analyzeTranscript,wordTime,medirGancho} from '../../engine/v8/narrative.js'
import {prepararStoryboard} from '../../engine/padroes.js'
import {shot,storyboard} from '../../engine/v8/director.js'
import {coffeeMotion} from '../../engine/v8/art/coffee.js'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const root='benchmarks/narrativa/',project='projects/cafe-no-teto/'
const board=read(project+'storyboard.json'),palavras=read(project+'palavras.json')
const clean=structuredClone(board)
const {sb}=prepararStoryboard(board,{palavras})
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b)
assert.deepEqual(board,clean)
assert.deepEqual(sb.marcasNarrativas,prepararStoryboard(board,{palavras}).sb.marcasNarrativas)
assert.equal(narrativeRole('Se você prender...'),'hipotese')
assert.equal(narrativeRole('Então você coloca…'),'tentativa')
assert.equal(narrativeRole('Mas…'),'obstaculo')
assert.equal(narrativeRole('Problema resolvido?'),'pergunta')
assert.equal(narrativeRole('Se você gostou'),'convite')
assert.equal(wordTime(palavras,'CAFE',{occurrence:2}),13.9)
assert.equal(wordTime(palavras,'o café',{from:11,to:15}),13.8)
assert.throws(()=>wordTime(palavras,'café',{from:5,to:10}),/ausente/)
assert.throws(()=>wordTime(palavras,'café',{occurrence:0}),/inválida/)
assert.throws(()=>analyzeTranscript([{inicio:1,fim:0,texto:'X'}]),/inválido/)
{ // o gesto traz a ferramenta; quem escolheu o que segurar manda
 const mao=(clip,m)=>shot(2,'x').actor('p','construtor',[0,0,0],clip,m).build().personagens[0].overrides?.held
 assert.deepEqual(mao('andar_celular'),{L:'none',R:'celular'})
 assert.deepEqual(mao('idle',{acoes:[{clip:'idle'},{clip:'dig'}]}),{L:'none',R:'shovel'})
 assert.deepEqual(mao('text',{overrides:{held:{R:'livro'}}}),{R:'livro'})
 assert.equal(mao('walk'),undefined)
}
{ // "+1" em contato conta do início da cena, em qualquer cena do filme
 const toque=()=>shot(6,'x').actor('p','mulher',[0,0,0],'idle').contact('tocar','p',{ponto:[.1,1.2,.45],de:'+1',ate:'+3'}).keys([{t:0,pos:[0,1,4],olha:[0,1,0]},{t:6,pos:[0,1,4],olha:[0,1,0]}])
 const {cenas}=prepararStoryboard(storyboard('Contato',toque(),toque())).sb
 for(const c of cenas)assert.deepEqual([c.v8.contacts[0].de,c.v8.contacts[0].ate],[1,3])
}
{ // regravar um filme gerado por código guarda a edição feita à mão
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'projeto-')),filme=storyboard('Filme',shot(2,'um dois')),versoes=()=>fs.existsSync(dir+'/versoes')?fs.readdirSync(dir+'/versoes'):[]
 gravarProjeto(dir,filme);gravarProjeto(dir,filme);assert.deepEqual(versoes(),[])
 fs.writeFileSync(dir+'/storyboard.json','{"editado":true}');gravarProjeto(dir,filme)
 assert.equal(versoes().length,1);assert.equal(fs.readFileSync(dir+'/versoes/'+versoes()[0],'utf8'),'{"editado":true}')
 assert.equal(read(dir+'/storyboard.json').titulo,'Filme');fs.rmSync(dir,{recursive:true})
}
const sample=shot(3,'Então você coloca uma mola').model('bancada','coffeeRig',[0,10,0],{modo:'install'})
const config={marcas:[{id:'mola',palavra:'mola',modelo:'bancada',som:'clique'}]}
const plan=storyboard('Teste',sample.hook(config))
config.marcas[0].palavra='outra'
const built=prepararStoryboard(plan,{palavras:[{palavra:'Mola!',inicio:1.2,fim:1.5}]}).sb
assert.equal(built.marcasNarrativas[0].papel,'tentativa')
near(built.cenas[0].v8.set[0].marcas.mola,1.2)
assert.throws(()=>sample.hook({marcas:[]}),/marca narrativa/)
const legacy={cenas:[{inicio:0,fim:2,camera:{tipo:'fixa'}}]}
const snapshot=structuredClone(legacy)
applyHooks(legacy,[])
assert.deepEqual(legacy,snapshot)
const scene={inicio:1,fim:3,v8:{set:[{id:'alvo'}]}}
const custom=marks=>({cenas:[{...structuredClone(scene),gancho8:{marcas:marks}}]})
for(const marks of [[{}],[{id:'a',segundos:3}],[{id:'a',segundos:1,modelo:'fora'}],[{id:'a',segundos:1,palavra:'roda'}],[{id:'a',segundos:0},{id:'a',segundos:1}],[{id:'constructor',segundos:0}]]){
  assert.throws(()=>applyHooks(custom(marks),palavras))
}
const abs=custom([{id:'exp',segundos:.68,texto:'Exemplo'}])
applyHooks(abs,[])
near(abs.marcasNarrativas[0].em,1.68)
assert.equal(abs.cenas[0].textos[0].de,'+0.68')
const changed=structuredClone(palavras)
changed.find(w=>w.inicio===3.62).inicio=3.74
const alt=prepararStoryboard(board,{palavras:changed}).sb.cenas[1]
near(alt.sons[0].em,3.74)
near(alt.camera.chaves[1].t,3.74)
near(alt.v8.set[0].marcas.cafe,3.74-alt.inicio)
const cues=sb.marcasNarrativas
assert.equal(cues.length,22)
for(const c of cues){
  const shot=sb.cenas[c.cena-1]
  near(shot.v8.set[0].marcas[c.id],c.em-shot.inicio)
  assert.ok(c.em>=shot.inicio&&c.em<shot.fim)
  if(c.som)assert.ok(shot.sons.some(s=>s.som===c.som&&s.em===c.em))
}
const rigid=coffeeMotion('rigid'),spring=coffeeMotion('spring'),damp=coffeeMotion('damped')
for(const fps of [15,24,30,60]){
  for(let i=0;i<fps*3;i++){
    const t=i/fps,r=rigid(t)
    near(r.body,r.wheel)
    near(spring(t).wheel,damp(t).wheel)
    assert.ok(r.wheel>=0&&r.wheel<.257)
  }
  const excursion=fn=>Math.max(...Array.from({length:fps},(_,i)=>Math.abs(fn(2+i/fps).body)))
  assert.ok(excursion(damp)<excursion(spring)*.1)
}
// Medidor de gancho: os 25 roteiros de treino passam sem falta grave e os roteiros ruins são pegos.
const graves=linhas=>medirGancho(linhas).faltas.filter(f=>!f.aviso).map(f=>f.texto)
for(const v of read('benchmarks/narrativa/corpus.json').filter(v=>v.origem==='Voz'))assert.deepEqual(graves(v.eventos),[],v.id)
const fala=(textos,passo=3)=>textos.map((texto,i)=>({inicio:i*passo,fim:(i+1)*passo,texto}))
const bom=['Se você fizer uma casa sem telhado, vai dormir na chuva.','Então você põe telha.','Mas o vento leva a telha.','Então você amarra na ripa.','Mas a água escorre na parede.','Então você põe a calha.','Essa é a calha.','É por isso que toda casa tem telhado.']
assert.deepEqual(graves(fala(bom)),[])
assert.ok(graves(fala(['Oi pessoal, tudo bem?',...bom])).length>=1,'saudação')
assert.ok(graves(fala(Array(8).fill('A casa tem telhado e parede.'))).length>=1,'sem virada')
assert.ok(graves(fala(bom,1.2)).length>=1,'fala corrida')
assert.ok(graves(fala([...bom.slice(0,1),...Array(12).fill('Mas a chuva entra pela sala toda.')],4)).length>=1,'conserto tarde')
// Gramática do gancho no diretor.
const g8=shot(5,'x').model('c','maca',[0,1,0]).fail(2,{texto:'CAIU'}).fast(.2,1.4).tag('MAÇÃ',[0,1,0],.2,1.5).tag('MAÇÃ','c',.2,1.5).build()
assert.deepEqual(g8.efeitos.map(e=>[e.tipo,e.de,e.ate]),[['tremor','+2','+2.35'],['rebobinar','+2.7','+5'],['acelerado','+0.2','+1.4']])
assert.deepEqual(g8.elementos.map(e=>e.icone??e.texto),['x','avancar','MAÇÃ','MAÇÃ'])
assert.equal(shot(3).fail(1,{volta:false}).build().efeitos.length,1)
for(const erra of [()=>shot(2).fail(1.5),()=>shot(2).effect('nada',0,1),()=>shot(2).element('nada',0,1),()=>shot(2).effect('tremor',1,3),()=>shot(2).tag('',[0,0,0],0,1),()=>shot(2).tag('A',[0,NaN,0],0,1)])assert.throws(erra)
if(process.argv.includes('--entrega')){
  const corpus=read(root+'corpus.json')
  assert.equal(corpus.length,25)
  assert.equal(corpus.filter(v=>v.origem==='Voz').length,16)
  for(const [index,item] of corpus.entries()){
    const id=String(index+1).padStart(2,'0')
    assert.equal(item.id,id)
    assert.ok(item.gancho&&item.progressao&&item.aplicacao&&item.eventos.length>0)
    const source=read('benchmarks/referencias/'+id+'/fonte.json')
    assert.equal(item.origem==='Voz',source.streams.some(v=>v.codec_type==='audio'))
    const srt=fs.readFileSync(root+id+'/transcricao.srt','utf8')
    assert.equal(srt.match(/ --> /g)?.length,item.eventos.length)
    let previous=0
    for(const e of item.eventos){
      assert.ok(e.inicio>=previous&&e.fim>e.inicio&&e.fim<=item.duracaoFonte+.1,id+' '+e.inicio)
      assert.ok(srt.includes(e.texto))
      previous=e.fim
    }
    if(item.origem==='Voz')assert.equal(item.eventos.length,read('benchmarks/referencias/'+id+'/fala.json').length)
  }
  const sounds=read(root+'filme/sons.json')
  assert.deepEqual(cues,read(root+'filme/marcas.json'))
  assert.deepEqual(cues.filter(e=>e.som).map(({em,som})=>[em,som]),sounds.map(({em,som})=>[em,som]))
  const info=read(root+'filme/controle.json')
  assert.deepEqual([info.width,info.height,info.frames,info.seconds,info.audio],[1080,1920,840,35,'aac'])
  console.log('Conferência de '+corpus.length+' textos, '+corpus.reduce((n,x)=>n+x.eventos.length,0)+' blocos e '+sounds.length+' sons OK')
}
console.log('Ganchos, repetição de palavras, correção de tempos, erros de entrada, legado, sincronismo e oscilação em 4 FPS OK')

# Dirigir uma cena pela fala

[Curta](../../benchmarks/narrativa/filme/cafe-no-teto.mp4) · [Roteiro](../../projects/cafe-no-teto/narracao.txt) · [Projeto](../../projects/cafe-no-teto/storyboard.json) · [Pesquisa](../../benchmarks/narrativa/README.md)

No filme, a xícara funciona como indicador da estabilidade. O espectador vê o café saltar antes de ouvir a explicação. A pergunta no meio volta à mesma xícara e o fecho recupera a tampa. As curvas de câmera, os sons e o modelo recebem os tempos do texto alinhado. O roteiro e os objetos são escolhas de direção.

## Uso

Em um storyboard V8, acrescente `gancho8` ao plano ou chame `shot(...).hook(opções)`. O exemplo usa a mesma API testada em `tests/v8/narrative.mjs`. Os tempos de `palavras.json` estão em segundos desde o início do vídeo.

```js
import {shot,storyboard} from './engine/v8/director.js'
import {prepararStoryboard} from './engine/padroes.js'

const plano = shot(3, 'Então você coloca uma mola')
  .model('bancada', 'coffeeRig', [0,10,0], {modo:'install'})
  .hook({
    camera: {
      de:   {pos:[-1,11.8,4], olha:[0,11.7,0]},
      para: {pos:[.5,11.8,3], olha:[0,11.7,0]},
      fov:46
    },
    marcas:[{id:'mola',palavra:'mola',modelo:'bancada',som:'clique',volume:.25}]
  })
const entrada = storyboard('A mola', plano)
const {sb} = prepararStoryboard(entrada, {
  palavras:[{palavra:'Mola!',inicio:1.2,fim:1.5}]
})
```

- `narrativeRole(texto)` sugere o papel pela abertura do texto. O campo opcional `papel` aceita hipotese, obstaculo, tentativa, pergunta, acao, explicacao, resultado ou convite. No plano, a inferência usa a nota.
- `analyzeTranscript(linhas)` recebe trechos com inicio, fim e texto. Retorna palavras, eventos por trecho, densidade de palavras e contagem de papéis. Pausas e limites do reconhecimento podem separar uma mesma frase.
- `wordTime(palavras, expressão, {from,to,occurrence})` localiza uma expressão na janela do plano. Ignora caixa, acentos e pontuação. A primeira ocorrência é 1. O fim é exclusivo.
- `applyHooks` atua na cópia criada por prepararStoryboard. Cada marca usa um id único no plano e uma palavra ou expressão. Use `ocorrencia` para repetições, `ajuste` para adiantar ou atrasar em segundos e `segundos` no lugar de palavra para um ponto manual local. Marcas inválidas ou ausentes geram erro. `texto`, `som`, `volume` e `modelo` são opcionais.
- A primeira marca orienta o ponto intermediário de câmera, limitado entre 8% e 92% da duração. Sem câmera no gancho, a câmera existente é preservada. O evento de som e o acionamento da animação mantêm o tempo exato da marca.
- Os modelos de `v8.set` recebem `marcas[id]` em segundos locais. Cada modelo precisa usar esse valor no seu movimento. `coffeeRig` demonstra os modos rigid, spill, install, spring, bounce, damper, oil, heat, damped, calm e lid. `coffeeMotion` calcula a altura da roda e o movimento vertical simplificado da carroceria em passos de 1/120 s. O líquido é animado de forma estilizada.
- `sb.marcasNarrativas` contém o tempo absoluto e o local para conferir o resultado. Ao editar a narração, atualize o alinhamento de palavras e os limites dos planos.

## Escrever um filme curto

```js
import {shot,movie} from '../../engine/v8/director.js'

const cena=shot(4,'Se a calçada é livre, por que ela tropeçou?',{assunto:['ana']})
  .lighting('dia','limpo','parque')
  .frame({alvo:'ana',largura:2.7,giro:24,subida:3},{largura:2.2,giro:12})
  .actor('ana','mulher',[-1.1,0,0],[['walk'],['tropecar',1.5,'scared'],['sit_floor',2.3,'surprised']],{giro:90})
  .move('ana',0,1.5,[.1,0,0],{desviar:false})

await movie(import.meta.url,'O cone',[cena /* , ... */])
```

- `frame`: câmera pela largura da ação, com o espaço da legenda. `alvo` é `[x,y,z]` ou o id de alguém (a câmera acompanha os movimentos escritos; `alto` muda a altura mirada). O que um quadro não diz repete o anterior. Na rua a lente já abre.
- `frame({assunto:'ana'})`, sem largura: a engine enquadra sozinha o plano inteiro (`giro`, `subida`, `fov`, `aproxima`).
- Atos em lista `[clipe, instante, expressão]`: cada um dura até o próximo. A pessoa já vem sem corpo físico e de mãos livres; o gesto de ferramenta traz a ferramenta.
- `move(id,de,ate,[x,y,z])`: segundos do plano; gente anda. `street()`: cidade sem trânsito, com o chão na calçada.
- `movie`: monta, diagnostica, grava `storyboard.json` e `palavras.json` na pasta do filme e imprime as faltas do roteiro.
- Nome errado de animação, expressão ou modelo vem com o mais parecido no erro.

## Medir a história

`medirGancho(linhas)` recebe `[{inicio,fim,texto}]` e devolve `medidas` (fala por segundo, primeira virada, primeiro conserto, maior trecho sem virada, peças com nome, ligações, bordão) e `faltas` (`{texto,aviso}`). Sem `aviso`, a falta é grave. Os limites graves saíram dos 25 roteiros de treino, que passam todos sem falta grave. Três avisos pedem mais que o mínimo: uma virada a cada 8 a 12 s, contraste nos primeiros 9 s e um fecho que volta à coisa do gancho (ou o "parabéns, você construiu"). O vocabulário é português: "mas", "só que", "então", "esse é o…". Ele lê conectores, não sentido: uma virada sem conector passa despercebida.

## Mostrar o gancho

`shot()` tem `fail`, `fast`, `tag`, `effect` e `element` ([API, seção 1](../../docs/API-V8.md#1-directorjs)). A ordem que os vídeos de treino repetem: gente agindo no primeiro quadro, desastre em 3 a 6 s, `fail` com a fita voltando, `fast` na montagem, `tag` com o nome depois que a peça trabalhou.

## Reproduzir

Na raiz do kit, `node tools/v8/cafe.mjs` gera o painel de prévia. `node tools/v8/cafe.mjs --filme` recria o storyboard do exemplo e exporta o MP4 com o renderizador Rust compilado e FFmpeg. Preserve suas alterações manuais em uma cópia do projeto antes de regenerar. A voz usada já está no projeto. `npm run ganchos:v8` recompila os relatórios e confere os trechos, marcas e sons com os arquivos da entrega. `node tests/v8/narrative.mjs` testa o mecanismo sem exigir a pasta de pesquisa.

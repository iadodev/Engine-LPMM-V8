# API da engine LPMM V8

Referência escrita a partir do código. Guias de uso: [engine/v8/README.md](../engine/v8/README.md) · [caderno V8](../V8.md) · [voo](../engine/v8/VOO.md) · [ganchos](../engine/v8/GANCHOS.md).

**Unidades:** metros, segundos, eixo Y para cima. Os exemplos são módulos ES executados da raiz do kit. "Limites" são os que o código valida (fora deles há erro); o que não tem limite citado não é validado.

Sumário: [1. director.js](#1-directorjs) · [2. Contatos e coleta](#2-contatos-e-coleta) · [3. Cidade e cena](#3-cidade-e-cena) · [4. Veículos e física](#4-veículos-e-física) · [5. Arte e catálogo](#5-arte-e-catálogo) · [6. Ferramentas](#6-ferramentas-toolsv8)

---

## 1. director.js

### Regra dos tempos

| Onde | Número | Texto `"+1.5"` |
|---|---|---|
| `aparece`, `some`, `movimentos[].de/ate`, `acoes[].de/ate`, `anim` (chaves), `viraPara[].em` | tempo **absoluto do filme** | relativo ao início da cena |
| `v8.contacts[].de/ate` | **já é local da cena** | relativo ao início da cena |
| `pickup` (`grip`, `rise`, `drop`), `controls[].time` de frota, `doorAt`, `closeAt` | **já é local da cena** | não use |
| `shot().sound/callout/keys/orbit` | você passa número **local**; o construtor grava `"+t"` | — |

Outros textos aceitos pelo conversor (`padroes.js`): `"-0.5"` (antes do fim), `"50%"`, `"inicio"`, `"fim"`.

Em `v8.contacts`, `de: 1` e `de: "+1"` dão o mesmo instante: 1 s depois do início da cena.

### shot(duration, caption = '', {assunto, perto})

Cria um plano. `duration` em s, maior que 0 e até 180. `caption` vira a `nota`; `assunto` (ids de quem a frase fala, que o `build()` confere) e `perto` (a câmera fecha num detalhe de propósito) são o que o medidor de quadro lê. O plano nasce com `diretor:false`. Todos os métodos abaixo devolvem o próprio construtor, menos `build()`.

IDs de `model`, `clone`, `object`, `actor` e `wall` precisam existir e ser únicos no plano.

| Método | O que faz | Parâmetros, padrões e limites |
|---|---|---|
| `city(settings)` | Liga a cidade | Padrões: `seed:8, cinematic:true, extended:true, traffic:true`. Ver [opções](#opções-da-cidade) |
| `model(id, model, at, settings)` | Peça do catálogo V8 | `model` deve estar no [catálogo](#catálogo). `at` [x,y,z]. `settings`: `angle` (graus em Y, 0), `scale` (1), `solid`, `collider` [l,a,p], `attach` (id de objeto/personagem), mais as opções do modelo |
| `clone(source, id, overrides)` | Cópia de um `model` já declarado | A origem precisa existir. `overrides` substitui campos, inclusive `model` e `at` |
| `object(id, asset, pos, settings)` | Objeto da biblioteca | `settings` segue o storyboard comum (`escala`, `params`, `movimentos`, `corpo8`...) |
| `sobre8:'id.parte'` (em `settings` de `object` e `actor`) | Vai junto com a peça que se move: gente na cabine (`'poco.cabine'`), na plataforma (`'palco.plataforma'`) ou no `'poco.contrapeso'` | Escreva `pos` como se a peça estivesse no lugar de fábrica (cabine com altura 0). Etiqueta presa à pessoa, ou a `'id.parte'` que se move, vai junto |
| `actor(id, preset, pos, clip, settings)` | Personagem | `clip` é um nome (`acoes:[{clip}]`; `settings.acoes` substitui) ou a lista de atos `[['walk'],['tropecar',1.5,'scared']]` (clipe, instante, expressão). Com a lista, a pessoa vem com `corpo8:false` e mãos livres; clipe ou expressão errados dão erro com o nome mais parecido. Gesto de ferramenta (`andar_celular`, `selfie`, `hammer`, `dig`…) já põe a ferramenta na mão; `overrides.held` manda mais. `estilo8`, `apoio8`, `prepararColeta8` passam por aqui |
| `move(id, de, ate, para, settings)` | Leva quem já está no plano até `para` entre `de` e `ate` | Gente ganha `clip:'walk'`; curva linear. `settings` soma ao movimento (`desviar:false`). Dois movimentos no mesmo instante dão erro |
| `street(settings)` | Rua pronta para gente andar | `city` sem trânsito, `v8.auto=false`, `v8.floor=.124` (na calçada, `pos` com y .244). `settings` aceita `floor` |
| `frame(q1, q2, …)` | Câmera pela largura da ação | Cada quadro `{alvo, largura, giro, subida, alto, fov, t}`; o que faltar repete o anterior. `alvo` é [x,y,z] ou um id (a câmera segue os `move`; pode ser declarado depois). O alvo fica a 40% da altura, acima da legenda. Um quadro só vira duas chaves iguais (câmera parada). Na cidade, `fov` 60. Um quadro só com `{assunto, giro, subida, fov, aproxima}`, sem `largura`, é o enquadramento automático do plano inteiro: `assunto` aceita id, lista, `'modelo'` ou `'modelo.parte'`; põe o assunto acima da legenda, acompanha quem anda e desvia de pessoa, objeto e modelo na frente (prédio e enfeite de fundo não entram no desvio: confira com `enquadre.mjs`). Em `keys`, `camera.seguir8` aceita `'modelo.parte'` que se move (`'poco.cabine'`) |
| `wall(id, p, size, yaw = 0)` | Caixa de colisão invisível | `p` é o **centro**, `size` as dimensões inteiras, `yaw` em **radianos** |
| `sound(som, t, volume = .5, pan = 0)` | Efeito sonoro | `t` local, de 0 até antes de `duration`. O nome do som só é conferido pelo diagnóstico. Lista: `tools/som/efeitos.mjs`; `corrente`, `vapor`, `engrenagem` e `serra` repetem até o fim do plano. Na V8 a música abaixa sob efeito importante (volume acima de .3) e muda com o clima dos sons (tensão, descoberta, vitória) |
| `callout(text, start, end, y = .68, style = 'titulo')` | Texto na tela | `end` maior que `start` e até `duration`; `y` de 0 a 0,9; estilos `titulo`, `dado`, `rodape`, `destaque`, `pergunta`, `erro`, `acerto`, `tempo` |
| `fail(t, {som, texto, pausa = .7, velocidade = 3, volta = true})` | Desastre em `t`: som, tremor, X, texto vermelho e a fita volta até o fim do plano | Precisa de `pausa`+0,4 s antes do fim. `volta:false` deixa o estrago na tela |
| `fast(start, end, velocidade = 3)` | A cena corre, com ▶▶ no alto | O relógio do filme não muda. No último plano o cartão "Seguir" cobre o ícone |
| `tag(text, at, start, end, {cor, dx = 0, dy = -.09})` | Etiqueta com linha-guia | `at`: ponto `[x,y,z]`, id de objeto ou pessoa, ou `'id.parte'` de uma [peça por dentro](#5-arte-e-catálogo) ou de objeto da biblioteca (`motor_4_tempos`, `descarga`); o validador acusa parte que não existe. `dx`/`dy` em fração do quadro. A `parte` é um ponto fixo: não acompanha peça com `attach` |
| `effect(tipo, start, end, options)` | Efeito do storyboard | `tela_dividida`, `lupa`, `janela`, `camera_lenta`, `congelar`, `holofote`, `confete`… nomes conferidos |
| `element(tipo, start, end, options)` | Elemento 2D do storyboard | `seta`, `icone`, `etiqueta`, `balao`, `contador`, `grafico`, `lista`, `cota`, `seta_curva`, `vinheta`, `divisoria` |
| `lighting(horario, clima = 'limpo', fundo = 'campo')` | Ambiente legado | Horários: `dia`, `tarde`, `nublado`, `amanhecer`, `noite`. Climas: `limpo`, `chuva`, `neve`, `neblina`, `tempestade`, `vento`. Não há validação aqui |
| `orbit(look, radius, dy, start, end, fov = 48)` | Câmera em arco | `radius` > 0; `dy` altura em relação a `look`; `start`/`end` em graus (0 = lado +Z). Uma chave a cada 36° no máximo, ao longo do plano todo |
| `trackLinear(from, to)` | Travelling linear | Cada um `{pos, olha, fov}`; `fov` entre 0 e 180 |
| `keys(frames)` | Câmera por chaves | Ao menos 2 `{t,pos,olha,fov}`, `t` de 0 a `duration`, crescente |
| `contact(tipo, ator, options)` | Contato de corpo inteiro | Só o `tipo` é conferido aqui. Ver [seção 2](#2-contatos-e-coleta) |
| `pickup(actor, object, grip = .82, rise = 1.86, options)` | Coleta de caixa | `grip` > 0,2; `rise` > `grip`+0,05 e até `duration`. **Uma por plano** (a última vale) |
| `hook(options)` | Marcas sincronizadas com a fala | Exige `options.marcas` não vazio. Ver abaixo |
| `build()` | Cópia isolada da definição | Use para ajustar campos sem método: `v8.floor`, `v8.auto`, `v8.optimize`, `v8.joints` |

**Limitações:** `lighting` não valida nomes. `model` exige `at` explícito no uso normal. Não há método para `v8.optimize/joints` (`street` cobre `floor` e `auto`).

**`hook`** (`narrative.js`): cada marca tem `id` (letras, números e `_`), e **ou** `palavra` (com `ocorrencia`, 1) **ou** `segundos` local; opcionais `ajuste` (0), `modelo` (grava `marcas[id]` no modelo), `som` (com `volume` .32, de 0 a 1) e `texto`. `options.camera` = `{de:{pos,olha}, para, fov:48, seguir8}` (`fov` de 8 a menos de 160), aplicada a partir da primeira marca. `options.papel` força o estilo da lente. Precisa das palavras alinhadas em `prepararStoryboard`.

### movie(import.meta.url, título, planos, extra)

Fecho de um `filme.mjs`: monta o `storyboard` (legenda de 3 palavras; `extra` substitui campos), valida com o diagnóstico (erro lança), grava `storyboard.json` e `palavras.json` na pasta do próprio arquivo (versão anterior vai para `versoes/`) e imprime as faltas de roteiro do `medirGancho`. Devolve `{doc, faltas}`.

```js
import {shot,movie} from '../../engine/v8/director.js' // projects/<nome>/filme.mjs
const p=shot(4,'Se você corre no escuro, não chega. Cai.',{assunto:['ana']})
  .lighting('tarde','limpo','parque')
  .actor('ana','mulher',[-1,0,0],[['walk'],['tropecar',1.5,'scared'],['sit_floor',2.4,'surprised']],{giro:90})
  .move('ana',0,1.5,[.2,0,0])
  .frame({alvo:'ana',largura:2.6,giro:20,subida:3},{largura:2.1,giro:12})
  .sound('impacto',1.5,.4)
await movie(import.meta.url,'Teste',[p])
```

### storyboard(title, ...scenes) e captions(board)

`storyboard` aceita construtores ou definições prontas e devolve `{versao:8, audio:false, contexto:false, visual:{cinema:true}, formato:1080×1920 a 24 fps, cenas}`.

`captions(board)` devolve palavras temporizadas (`{palavra, inicio, fim}`, em tempo de filme) dividindo a `nota` de cada cena pela sua duração, com 0,12 s de folga no começo e 0,2 s no fim. Serve para `palavras.json` em filme sem voz. Cenas precisam de `dur`. Não considera sílabas nem pontuação.

```js
import {shot,storyboard,captions} from './engine/v8/director.js'
const p=shot(4,'Onde a caixa vai parar?')
  .lighting('dia')
  .model('loja','shop',[0,0,-7],{name:'MERCADO'})
  .object('carga','caixa_madeira',[0,2,3],{corpo8:{dynamic:true,mass:5,v:[0,0,-4],mu:.25,bounce:.12}})
  .object('muro','barreira',[0,0,-1],{corpo8:{fixed:true,size:[2,1.09,.7]}})
  .actor('guia','construtor',[-1.6,0,-1],'point',{estilo8:{hair:'cachos'}})
  .object('cone','cone',[1.5,0,0],{aparece:'+1.5'})
  .callout('Olha a parede',0.5,2.5)
  .sound('toque',1.2)
  .orbit([0,1,0],7,2,12,42)
const doc=storyboard('A parada',p)
const palavras=captions(doc)
```

### Modo cinema

`storyboard()` já grava `visual:{cinema:true}`. Para o visual antigo, use `doc.visual.cinema=false`. Só vale na V8 e no motor Rust.

| O que faz | Onde |
|---|---|
| **Foco de lente:** quanto mais fechado o plano, mais o fundo desfoca. O foco fica no alvo da câmera (`olha`), com faixa nítida de 60% da largura do quadro para cada lado | `rust/src/pos.rs`, `lente_de_cinema` |
| **Sol de lado:** a 58° da câmera, no lado do rosto de quem está em `assunto`; se um prédio tapa, tenta o outro. Escolhido uma vez por cena; dentro de casa não muda | `engine/v8/cinema.js`, `solDeCinema` |
| **Contraluz:** luz pontual atrás e acima do assunto. Na sombra e à noite ela vira refletor na frente dele. O Rust acende quatro pontuais: esta e as três primeiras lâmpadas do cenário | `posicionarContraluz` |
| **Câmera viva:** respira até 2% do quadro e, com duas chaves, corta já em movimento. Com três ou mais, o ritmo é o seu | `embalo`, `respirar` |
| **Cor de filme:** sombra puxa para o azul, luz para o âmbar, bordas mais escuras; ar claro no horizonte | `pos.rs`, `fs_saida`; névoa em `exportar-cena.mjs` |

Plano baixo rende mais: `subida` de 2 a 7 graus mostra céu e prédio no lugar de chão vazio. Suba só para mostrar algo deitado no chão.

### Efeitos na V8

`fumaca`, `vapor`, `poeira`, `fogo`, `fagulha` e `agua` saem facetados sem mudar o storyboard. `poeira` com `ate` até `de`+1 é um impacto (nasce toda em `de`). `agua` respinga no destino. `fagulha` sem destino estoura e quica no chão. Quebrar (`deformar`) levanta poeira. Fluxo com `modo` mantém o visual antigo.

---

## 2. Contatos e coleta

### contact(tipo, ator, options)

Posa o corpo de um personagem sobre um ponto. Roda depois da pose, da física e das peças móveis. Vários por plano.

**Comuns:** `de` (0) e `ate` (duração da cena), locais, com 0 ≤ `de` < `ate` ≤ duração; `manter:true` não solta no fim (ignorado em `embarcar`). O ponto vem de `ponto`, `assento` ou `alvo` [x,y,z]. Com `objeto` (id de objeto/personagem ou nome de modelo do `set`) o ponto é local a ele, padrão [0,0,0]; com `parte:'nome'` é local à parte que gira (ex.: `'prancha'`) e a acompanha. Use `corpo8:false` no personagem.

Fora de `contact`: `assento:{objeto:'g',n:0}` no personagem senta nas pontas da gangorra; `tocar` com a pessoa andando inclina o tronco em vez de agachar; `pull` em movimento na V8 anda de costas sem patinar (use `vira:false`).

| Tipo | Opções próprias (padrão) | Limites e limitações |
|---|---|---|
| `sentar` | `ponto` = superfície do assento; `entrada` .9, `saida` .8, `piso` 0 | Quadril (assento + 0,055) acima de `piso`+0,06 e abaixo de 2. Mão com acessório não é reposicionada |
| `tocar` / `segurar` (mesma função) | `entrada` .45, `saida` .4, `raio` 0 (curvatura onde os dedos enrolam), `mao` `'R'`, `'L'` ou `'duas'` (automática), `normal` (da palma para o objeto; padrão: frente do personagem), `dedos` (para cima), `largura` 0 (separação com duas mãos), `sentado`, `agachar` (`false` desliga) | `raio` ≥ 0; a partir de 0,16 a mão trata como plano. Mão com acessório dá erro. Agacha quando o braço (0,49) não alcança; não anda até o alvo. `segurar` **não move o objeto** |
| `pisar` | `ponto` = sola; `pe` `'R'` (ou `'L'`), `entrada` .4, `saida` .4 | Só a perna; o quadril não sobe |
| `embarcar` | `veiculo` (id de um `fleet`), `lugar` (nome ou índice; padrão o motorista), `desde:'dentro'` (já sentado), `lado`, `recuo` 0, `degrau` 0, `esperar` (posiciona antes de `de`), `volante:false` | Personagem com `corpo8:false`. Porta aberta por `doorAt`, do mesmo lado (moto e bicicleta não têm porta). `ate`−`de` ≥ 1,6 s (2,4 s onde há estribo). Erro se não alcança o volante |
| `subir` | `ponto` = onde os pés terminam (degrau, calçada, palco; subindo ou descendo); `ate` padrão `de`+1,4 | Até 0,8 m à frente e 0,4 m de altura (× escala). Personagem parado, de frente, `corpo8:false`; fica lá até o fim do plano |
| `dar_mao` | `com` = outro personagem; `entrada` .7, `saida` .6 | Os dois com a mão direita livre, de frente, a uns 0,8 m |
| `entregar` | `para` = quem recebe, `objeto` = id com `corpo8:false` | Como `dar_mao`; o objeto fica na mão de quem dá até o meio de `de`..`ate` e depois na de quem recebe |

**Alcance:** se a mão ou o pé, com o contato completo, ficar a mais de 5 cm do ponto (medida na escala 1 do personagem), a cena para com erro. A mensagem traz o personagem, a distância e o instante.

```js
import {shot,storyboard} from './engine/v8/director.js'
const parado={corpo8:false,apoio8:false}
const maos=shot(5,'Sentar, tocar e pisar').lighting('dia')
  .object('banco','forma',[-1.5,0,0],{params:{tipo:'caixa',cor:'#88462e',tamanho:[.6,.45,.5]},corpo8:false})
  .actor('ana','homem',[-1.5,0,.45],'idle',parado)
  .contact('sentar','ana',{ponto:[-1.5,.45,0],de:.5,ate:4.5})
  .object('mesa','forma',[0,0,.36],{params:{tipo:'caixa',cor:'#324452',tamanho:[.5,.9,.2]},corpo8:false})
  .actor('bia','mulher',[0,0,0],'idle',parado)
  .contact('tocar','bia',{ponto:[0,.9,.3],normal:[0,-1,0],dedos:[0,0,1],mao:'R',de:1,ate:4})
  .object('degrau','forma',[1.5,0,.3],{params:{tipo:'caixa',cor:'#9b6743',tamanho:[.4,.2,.3]},corpo8:false})
  .actor('caio','homem',[1.5,0,0],'idle',parado)
  .contact('pisar','caio',{ponto:[1.5,.2,.3],pe:'R',de:1,ate:4})
  .orbit([0,.8,0],6,1,-10,10)
const cabine=shot(3.8,'Sobe na cabine')
  .model('caminhao','fleet',[0,0,0],{angle:90,asset:'caminhao_bau',solid:true,controls:[{time:0,brake:1}],doorAt:.1,closeAt:3,doorSide:1})
  .actor('nina','carteiro_mulher',[4.6,0,-3],'idle',{overrides:{held:{L:'none',R:'none'}},corpo8:false,desviar:false})
  .contact('embarcar','nina',{veiculo:'caminhao',de:.35,ate:2.9,esperar:true})
  .keys([{t:0,pos:[9,3,-6],olha:[2,1.4,-1],fov:46},{t:3.8,pos:[9,3,-5],olha:[2,1.4,-1],fov:43}])
const doc=storyboard('Contatos',maos,cabine)
```

### pickup(ator, objeto, pega, subida, opções)

Agacha, pega a caixa com as duas mãos e ergue. `pega` (`grip`, .82 s) é o instante da pegada e `subida` (`rise`, 1,86 s) o fim do levantamento.

| Opção | Padrão | O que faz e limites |
|---|---|---|
| (altura) | — | Vem de `pos` do objeto (centro da base): o corpo desce conforme a altura, do chão à estante. Base de −0,02 até 1,42 menos a altura da caixa |
| `carry` (transporte) | `true` se houver `drop` | Depois de erguer, as pernas voltam ao clip e o personagem pode andar com a carga (use `movimentos`) |
| `drop` (entrega) | sem entrega | Instante em que a caixa pousa: ≥ `rise`+1,2 e até a duração. Exige `to` |
| `to` | — | Ponto da base no espaço da cena [x,y,z] |
| `yaw` | 0 | Giro final da caixa em **graus** |

**Limites:** objeto com `corpo8:false`; duas mãos livres; dimensões divididas pela escala do ator menores que 0,58 (largura) × 0,45 (altura) × 0,46 (profundidade); caixa de frente e a menos de 0,78 m na horizontal. **Limitações:** calibrado para caixa de papelão; piso horizontal; não desvia a carga de obstáculos.

```js
import {shot,storyboard} from './engine/v8/director.js'
const entrega=shot(5,'Leva e entrega')
  .actor('nina','carteiro_mulher',[0,0,0],'idle',{overrides:{held:{L:'none',R:'none'}},corpo8:false,desviar:false,apoio8:false,
    movimentos:[{de:'+1.5',ate:'+2.3',para:[0,0,.9],clip:'walk',desviar:false}]})
  .object('caixa','caixa_papelao',[0,0,.42],{escala:.42,corpo8:false,desviar:false})
  .pickup('nina','caixa',.7,1.4,{drop:3.3,to:[0,0,1.4],yaw:0})
  .orbit([0,.8,.5],5,1,60,80)
const doc=storyboard('Entrega',entrega)
```

`prepararColeta8: segundos` no personagem faz o fim do plano convergir para a pose de espera (maior que 0 e até a duração).

---

## 3. Cidade e cena

### Opções da cidade

`shot().city(opções)` grava `v8.city`.

| Opção | Padrão | Observação |
|---|---|---|
| `seed` | 8 (158 em JSON sem seed) | Varia casas, alturas e cores |
| `cinematic` | `true` no construtor | `false` = traçado antigo |
| `extended` | `true` no construtor | Orla, túnel, viaduto e prédios extras |
| `traffic` | `true` no construtor | Carros e avião de fundo |
| `trafficPhase` | 0 | Desloca em metros o fluxo da avenida |
| `interiors` | igual a `cinematic` | Lojas, casas e torres por dentro |
| `doorDelay` / `doorDuration` | .45 / .65 s | Portas automáticas das lojas |
| `openHomes` | `true` | `true`, `false` ou lista de ids (`'-16_-16/andar1'`, `'morro-0-1'`) |
| `practicals` | nenhum | [Conjunto de luzes](#lightingjs). Só na cidade `cinematic` |
| `crossing` | nenhum | Exige `cinematic` e `traffic` |
| `towerClimb` / `hillClimb` | nenhum | Só na cidade `cinematic` |

**`crossing`** (pedestre na faixa, com semáforo e carros que freiam): `request` .35 (≥ 0), `x` 4.665 (só 4.665, 11.337, 20.66 ou 27.33), `walk` 4.65 s (≥ 3,2), `preset`, `scale` (1 a 1,3). A caminhada começa depois do pedido e de um atraso fixo do sinal. O plano calculado fica em `scene.crossing8`.

**`towerClimb`** (sobe ou desce um lance): `tower` (`'-32_-16'`, `'-16_-16'`, `'0_-16'`, `'16_-16'` ou `'16_-32'`), `floor` 0 (inteiro menor que o número de lances), `start` 0, `duration` 6, `preset`, `scale` (até 1,15), `down` `false`. Torre inexistente dá erro.

**`hillClimb`** (escadaria do morro, 54 degraus): `from` 0, `steps` 12 (≥ 2, `from`+`steps` ≤ 53), `start` 0, `duration` 6, `preset` `'carteiro_mulher'`, `scale` 1.08 (1 a 1,3), `side` 0 (até ±0,6), `cargo` `false` (leva uma caixa nas duas mãos).

**Limitações:** trânsito e pedestres são coreografados; a escada de `climb` é uma rota fixa, sem navegação livre.

### Interiores das torres (art/stories.js)

Cada andar tem 2,8 m, escada de 14 degraus, corredor, porta de 0,98 × 2,07 m e apartamento ou escritório (o estilo 0 é escritório). `alturaTorre(h)` arredonda para um número inteiro de andares (mínimo 2); `andares(h)` devolve `{n, rise, niveis}` e exige `h` ≥ 7,96; `percursoTorre(h, raio = .28)` devolve os pontos dos pés da calçada até os apartamentos (`raio` até 0,3). `elevador(s,p,y,andar)` é só desenho: não se move. Para uma torre isolada use o modelo `tower`.

### Janelas acesas à noite

Com `cinematic:true` e `ambiente.horario` exatamente `'noite'`, cerca de 6 em cada 10 vidraças em pé da cidade acendem (sempre as mesmas) e os postes brilham mais. Lista de horários (`['dia','noite']`) não acende. Não vale para modelos do `set`.

### Detalhe automático (superficies.js, ocupacao.js, art/rua.js, art/loja.js)

Nenhum destes itens precisa aparecer no storyboard. A engine é a vida real em low poly: o detalhe é objeto modelado em facetas, no lugar em que ele existe de verdade, e a textura só apoia.

| O que entra | Onde | Módulo |
|---|---|---|
| Entorno do mundo (cerca, árvore, caixote, placa, banco…) com `detalhe` de no mínimo 0,8, mesmo que o storyboard peça 0 | Toda cena V8 sem `v8.city` | `engine/padroes.js`, `engine/detalhes.js` |
| Textura de asfalto, concreto, grama, terra, areia, neve e reboco | Chão, pista, piso e parede grandes | `engine/superficies.js` |
| Bueiro, remendo, trinca, ralo, seta, meio-fio, folha seca, lixeira, hidrante, banco, floreira e parquímetro | Cidade `cinematic` | `engine/v8/art/rua.js` |
| Rodapé, relógio, câmera, extintor, ar-condicionado, cartaz, mercadoria, impressora, medidor de luz e capacho | Lojas da cidade `cinematic` | `engine/v8/art/loja.js` |
| Placas de setor, lambri, letreiro do caixa e pendentes | Lojas da cidade `cinematic` | `engine/v8/art/loja.js` |
| Muro de arrimo com dreno e hera, guarda-corpo, escadaria de azulejo e mirante do morro | Cidade `cinematic` | `engine/v8/art/arrimo.js` |
| Lateral das casas: janela, veneziana, calha e medidor | Moradias e mansão | `engine/v8/art/fachada.js` |
| Canteiro, frente de balcão e posto com bombas, totem e cobertura | Cidade `cinematic` | `engine/v8/art/comercio.js` |
| Assoalho, ladrilho, forro, rodapé e estofado | Torres, moradias e lojas | `engine/v8/art/acabamento.js` |
| Mar e rio em facetas, com cristas de espuma | Marina e costa | `engine/v8/art/mar.js` |
| Telha de cerâmica, capa por capa (`telhas`) | Casas da biblioteca e casas do fundo `bairro` a menos de 70 m, quando a cor é de cerâmica ou madeira | `assets/scenery/kit.js`, `assets/scenery/v72_casas.js`, `engine/cidade_real.js` |

### Objetos da biblioteca com forma própria (assets/scenery/v8_mundo.js)

O storyboard usa o mesmo nome e os mesmos parâmetros de antes (`{"tipo":"sofa","largura":2.4}`); a V8 troca o desenho sozinha, e as versões 1 a 7 continuam iguais.

| Módulo | O que tem |
|---|---|
| `engine/v8/art/cotidiano.js` | 43 objetos de casa, escola, laboratório, praça e jardim |
| `engine/v8/art/cenario.js` | 31 objetos de sala, obra, festa, hospital, garagem e o vagão de metrô com salão |
| `engine/v8/art/trabalho.js` | 18 objetos de mercado, hospital, fábrica e estofados |
| `engine/v8/art/viagem.js` | 11: trem, trem-bala, bonde, avião, helicóptero, submarino, robô, impressora 3D, drone, satélite, foguete |
| `engine/v8/art/mobilia.js` | 13 móveis: geladeira e guarda-roupa que abrem com coisas dentro, rack com TV, sofá de canto, beliche, berço, varal… |
| `engine/v8/art/canteiro.js` | 13: escavadeira com ciclo e pistões, retroescavadeira, trator de esteira, pá-carregadeira, barco, escorregador, fliperama, furadeira, estação espacial, dirigível, robô humanoide, telefone, máquina de costura. Escavadeira e bulldozer têm esteira que gira com a distância andada e lugar `piloto` para o operador; `escavadeira` aceita `base:'rodas'` e `braco:'recolhido'` |
| `engine/v8/art/energia.js` | 8: hidrelétrica com vertedouro, termelétrica e nuclear, vulcão com lava que escorre (`progress`), caverna, fonte termal, rio, veleiro, osciloscópio com onda |

Atenção: em `placa(cor, pontos, e)` o último número é a **espessura**, centrada em z = 0; para mudar o lugar use `t.em(x, y, z, …)`. Veículo que roda: `m.parte` da roda com `userData.wheelRadius`.

Para criar outro: `id(m, p)` recebe `m.t` (tecelão: `caixa`, `torno`, `talo`, `bola`, `disco`, `anel`, `placa`, `folha`, `tri`, `em`) e `m.parte(x, y, z)` (peça que se mexe). O retorno aceita `mexem`, `update(s)`, `setProgress(0..1)`, `inicio` e `rotulos`. Some o módulo em `PECAS` e rode `node tests/v8/remodelagem.mjs <id>`: medida, base, pivô, parâmetros, variantes e movimento precisam bater com o modelo antigo.

- **Ninguém atravessa nada.** Personagens e figurantes desviam de parede, móvel, máquina e tronco (`engine/caminhos.js`, `engine/vida.js`). `desviar:false` desliga isso no movimento em que a batida é de propósito. Degrau de cenário: rota com `y8` ou `pts8`.
- **O detalhe automático respeita o palco.** `ocupacao(cena)` marca, em quadrados de 50 cm, o espaço dos modelos do `set` e o trajeto dos veículos. `vegetar`, `plantar` e `criarDetalhes` consultam essa máscara antes de colocar uma peça.
- **`classificar(malha, matriz)`** escolhe a superfície por cor, tamanho e posição. Metal, luz, vidro, bicho, planta e pedra ficam lisos. Em `fundirEstatico`, `liso:true` desliga a textura do modelo.
- **Texturas:** 1024 px, ladrilho de 8 m, semente fixa, em tons de cinza multiplicados pela cor da peça. `pixels(tipo)` devolve os valores sem precisar de canvas.
- **A rua abre espaço para o vídeo.** Miudeza a menos de 90 cm de um modelo, objeto ou personagem da cena sai sozinha; o resto da rua não muda.
- **`rua(s, g, {seed, palco})`** dá sempre a mesma rua para a mesma `seed`. Os móveis ficam fora da pista, da faixa e do passo dos pedestres.
- **Versões antigas não mudam.** `definirVersaoCenario` só liga as superfícies a partir da versão 8.
- **Prova:** `tests/v8/detalhes.mjs`.

### scene.js: floor, auto, optimize e outros

Campos de `cena.v8` sem método no construtor (altere o resultado de `build()`):

| Campo | Padrão | Efeito |
|---|---|---|
| `floor` | 0 | Altura do piso físico (bloco de 2000 × 2000 m). `false` remove |
| `auto` | `true` | Cria colisores a partir dos objetos e cenários legados. `false` desliga |
| `optimize` | `true` | Funde malhas estáticas. `false` para comparar o desenho |
| `walls` | `[]` | Caixas fixas `{id,p,size,yaw}` |
| `joints` | `[]` | Molas do solver ([`bake`](#physicsjs)) |

**Colisores do `set`:** `solid:true` funciona sozinho em `coupe`, `fleet`, `courtyardHome`, `tower`, `helicopter`, `turboprop`, `seaplane`, `coastHouse`, `fishingVillage` e `yacht`. Nos demais use `collider:[largura,altura,profundidade]` (multiplicado por `scale`, base em `at`). Modelo com `attach` não aceita nenhum dos dois.

**Quem entra na física:** personagens sem `corpo8:false` e sem ação sentada (caixa 0,56 × altura, 75 kg) e objetos com `corpo8` (1 kg). `corpo8`: `dynamic`, `fixed`, `size`, `offset`, `yaw`, `mass`, `mu`, `bounce`, `v`, `impulses`, `force` (N), `kinematic`. Sem `dynamic`/`fixed`, o corpo segue o trajeto do storyboard. `corpo8` e `fisica` juntos dão erro. Se nada se mover, não há simulação.

**`estilo8`** no personagem: `hair` (`cachos`, `coque`, `moicano`), `color`, `beard`, `glasses`, `backpack`, `fingers`, `dock` (colete) e `body` (0,7 a 1,45). **`apoio8:false`** desliga a correção dos pés.

```js
import {shot,storyboard} from './engine/v8/director.js'
const rua=shot(8,'Atravessando').city({seed:314,crossing:{request:.2,x:11.337,walk:4.3,preset:'avo_trico',scale:1.05}})
  .lighting('noite')
  .keys([{t:0,pos:[19.8,4.7,8.6],olha:[11.2,.9,7.6],fov:50},{t:8,pos:[18.6,3.9,8.1],olha:[11.2,1,8],fov:46}]).build()
const torre=shot(6,'Subindo').city({seed:314,traffic:false,towerClimb:{tower:'16_-16',floor:1,preset:'executivo',duration:5.4}})
  .lighting('dia').keys([{t:0,pos:[14,4.6,-13],olha:[12.6,3.6,-17],fov:78},{t:6,pos:[14,4.9,-13],olha:[12.6,4.3,-17],fov:76}]).build()
const morro=shot(4.4,'Sem elevador').city({seed:314,traffic:false,hillClimb:{from:24,steps:10,start:.1,duration:4.2,cargo:true}})
  .lighting('tarde').keys([{t:0,pos:[-25.4,10.2,-35.4],olha:[-24,8.6,-31],fov:52},{t:4.4,pos:[-25.2,12.3,-38.6],olha:[-24,10.3,-34.2],fov:48}]).build()
morro.v8.floor=false
morro.v8.auto=false
const doc=storyboard('Cidade',rua,torre,morro)
```

---

## 4. Veículos e física

### Modelo `fleet` (fleet.js)

Veículo da biblioteca com rodas, suspensão e portas.

| Opção | Padrão | Limites |
|---|---|---|
| `asset` | `carro_sedan` | `carro_hatch`, `carro_sedan`, `esportivo`, `suv`, `picape`, `viatura`, `ambulancia`, `van_entrega`, `caminhao_bau`, `caminhao_cacamba`, `betoneira`, `onibus`, `bicicleta`, `moto`, `trator`, `rolo_compressor` |
| `controls` (trajeto) | acelera .8 e freia a 45% do plano | Lista `{time,gas,brake,steer}`; começa em `time:0`, crescente, até a duração; `gas`/`brake` 0 a 1; `steer` −0,9 a 0,9 rad. Cada chave vale até a próxima, e campo omitido vira 0 |
| `profile` | plano | `{samples:[[z,y],...], crossfall}` |
| `doorAt` / `closeAt` | sem porta | `doorAt` ≥ 0 e antes do fim; `closeAt` ≥ `doorAt`+0,71 e até o fim |
| `doorSide` | 1 | 1 ou −1 (ônibus usa sempre −1) |
| `doorMoving` | `false` | Sem ele, abrir com o veículo andando dá erro |
| `rear` | `true` | `false` devolve a curva das cenas feitas antes do giro pelo eixo traseiro |
| `solid` / `collider` | — | Entra na física |

**Portas em movimento:** com `solid`, a porta é uma parte do mesmo corpo e acompanha dobradiça, arfagem e rolagem; bater nela freia o conjunto. **Parado** (não andou nada) com `solid`, só sai do lugar se a cena tiver outro veículo em movimento ou um corpo de 300 kg ou mais; pessoas não o arrastam. Bicicleta e moto inclinam na curva e não têm porta.

**Limitações:** o trajeto é dirigido (modelo bicicleta); a colisão é uma caixa que só gira em Y, por isso o contato pode ocorrer um pouco antes da malha; não há deformação.

### Modelos `coupe` e `burst`, drive.js

`coupe`: `color` 0xe65929, `controls` (acelera e freia em 1,45 s), `duration` **5 s**, `door` 0 (ângulo em rad; abre em t = 2,7 s), `profile`, `rear` `false`. `solid` com `door` dá erro. A cena **não** repassa a duração do plano ao cupê: em planos maiores que 5 s informe `duration`.

`burst`: `atTime` .8, `color`, `radius` 1, `count` 20. Partículas visíveis por 0,58 s, sem colisão.

`drive(keys, duration, {base = 2.56, track = 1.806, power = 5.4, braking = 9, ground, rear = false})` devolve `t => {x,y,z,yaw,speed,distance,steer,pitch,roll,wheels}`. Integra a 120 Hz; `duration` até 180 s; `base` > 0; só anda para a frente.

**`rear`:** `true` faz o giro nascer no eixo traseiro, que não escorrega de lado. `false` mantém a trajetória das cenas antigas. `fleet` usa `true` e aceita `rear:false`.

```js
import {drive} from './engine/v8/drive.js'
const carro=drive([{time:0,gas:1},{time:2,brake:1},{time:3,gas:.3,steer:.3}],5,{rear:true})
console.log(carro(5).x.toFixed(2),carro(5).z.toFixed(2))
```

### suspension.js

- `roadHeight({samples = [[-12,0],[60,0]], crossfall = 0})` devolve `(x,z) => y`. Ao menos 2 seções com `z` crescente; `|crossfall|` ≤ 0,35.
- `suspension(path, duration, ground, {base 2.56, track 1.806, hz 120, stiffness 162, damping 21})`: quatro rodas. Valores > 0; `stiffness` ≤ 1200, `damping` ≤ 80, `hz` ≥ 100. Curso limitado a ±0,145 m.
- `gradeRoad(s, g, {profile, width = 7.6})` (modelo `gradeRoad`): pista com faixas e defensa. `width` ≥ 2; trecho até 2 km. Não cria colisor sozinho.

```js
import {roadHeight,suspension} from './engine/v8/suspension.js'
const chao=roadHeight({samples:[[0,0],[10,1]],crossfall:.02})
const pose=suspension(t=>({x:0,z:3*t,yaw:0,speed:3}),3,chao)
console.log(chao(0,5),pose(2).pitch.toFixed(3))
```

### physics.js

`bake(corpos, segundos, {hz = 120, substeps = 2, gravity = [0,-9.81,0], joints = []})` calcula tudo de uma vez e devolve `{sample(id,t) -> {x,y,z,dist}, events [{a,b,at,speed}], steps, hz, stalls}`.

| Corpo | Padrão | Limite |
|---|---|---|
| `id`, `p` (centro), `size` (inteiras) | obrigatórios | `size` > 0, id único |
| `mass` kg / `mu` / `bounce` | 1 / .48 / 0 | massa > 0, `mu` ≥ 0, `bounce` 0 a 1 |
| `yaw` rad, `v` m/s, `fixed` | 0, [0,0,0], `false` | |
| `yawAt(t)`, `path(t)` | — | Rotação e trajetória prescritas |
| `kinematic` | `false` | Exige `path`; sem `impulses`/`accelerate`; tem prioridade sobre impactos |
| `accelerate(t,corpo)` | — | Força em N |
| `impulses` | — | `[{at,value}]` em N·s, `at` de 0 a antes do fim |
| `parts` | — | **Corpo composto**: caixas com `offsetAt(t)` e `yawAt(t)`, um só corpo (portas) |
| `activeAt(t)` | — | Liga e desliga o colisor |

Junta: `{a,b,length,k = 600,damping = 18}`, mola amortecida. Relógio: `segundos` até 180; `hz` e `substeps` inteiros positivos com produto ≤ 2000.

**CCD:** fase ampla por caixas varridas em X e eixos separadores com velocidade relativa; avança até o primeiro impacto e resolve o restante. **Só translacional**: a rotação é prescrita (a caixa cresce para cobrir o giro do subpasso). Um evento é registrado acima de 0,65 m/s de aproximação.

**Limite de iterações e corpos travados:** depois de 120 iterações num subpasso (grupo prensado), os corpos em contato ficam parados até o fim dele e `stalls` guarda o instante, em segundos. Na cena, isso vira um aviso no terminal com o início da cena e o instante. Acima de 400 há erro "Contatos sem convergência".

**Limitações:** sem rotação livre, malha côncava, juntas rígidas ou tecido. Dois corpos `kinematic` ou fixos não se resolvem entre si.

```js
import {bake} from './engine/v8/physics.js'
const sim=bake([
  {id:'chao',p:[0,-.5,0],size:[20,1,20],fixed:true},
  {id:'caixa',p:[0,.5,0],size:[1,1,1],v:[6,0,0],mass:5,mu:.2},
  {id:'muro',p:[3,.5,0],size:[.2,1,2],fixed:true}
],2)
console.log(sim.sample('caixa',2),sim.events,sim.stalls)
```

---

## 5. Arte e catálogo

As funções de arte recebem `s` (de `studio(raiz)`, em `mesh.js`) e o grupo `g`. Depois de montar, `s.finish()` devolve `atualizar(t, progresso)`.

### rigging.js

| Modelo | Opções (padrão) | Uso e limitações |
|---|---|---|
| `elastico` | `topo` [0,10,0] (cena), `preso` [0,.62,-.16] (modelo) | `attach` no personagem. Não tem física |
| `eslinga` | `topo` 12, `altura` 1, `largura` .55, `profundidade` .42 | `attach` no objeto içado; cabo vertical até `topo` |
| `velame` | `abre` .8, `raio` 2.1, `altura` 3.5, `cores` | `attach` no personagem; não freia a queda |
| `raioCeu` | `instantes` [.5] (≥ 0), `altura` 9, `semente` 5 | Cada clarão dura 0,1 s; não ilumina a cena |
| `bolaFutebol` | `raio` .13, `centro` .13 | Mova por `attach` em um objeto |
| `penhasco` | `largura` 4, `altura` 6, `profundidade` 4 (todas > 0,4), `semente` 3, `cores`, `grama` `true` | Sem colisor próprio |

### factory.js, monuments.js e stories.js

- `factory(s,g,wall)`: fábrica 9 × 7 m com portão, esteira e caixas animadas; devolve `{passagem}` com pontos de visita. Como modelo do catálogo **não tem opções nem colisores** (os colisores só existem na cidade, lote `32_-32`).
- `liberty(s,g)` (monuments.js): estátua com pedestal, coroa, tocha e livro. Sem opções. Não confundir com `liberdade` (landmarks.js).
- stories.js: ver [interiores das torres](#interiores-das-torres-artstoriesjs).

```js
import {studio,group} from './engine/v8/mesh.js'
import {factory} from './engine/v8/art/factory.js'
import {liberty} from './engine/v8/art/monuments.js'
const raiz=group(),s=studio(raiz),paredes=[]
const {passagem}=factory(s,group(raiz),(...volume)=>paredes.push(volume))
liberty(s,group(raiz,12,0,0))
s.finish()(1,.5)
console.log(passagem.length,paredes.length)
```

### lighting.js

`lightSet(parent, preset)` cria `PointLight`s em **posições fixas da cidade** e as devolve. Sem `preset` devolve `[]`; nome desconhecido dá erro. Na cena use `city({practicals:'sala'})`.

| Conjunto | Luzes | Onde |
|---|---|---|
| `sala` | 3 | Sala da residência |
| `quarto` | 3 | Andar de cima da residência |
| `vitrine` | 3 | Vitrine |
| `loja` | 3 | Interior da loja |
| `mercado` | 3 | Mercado |
| `tunel` | 4 | Túnel |
| `morro` | 5 | Lâmpadas sobre a escadaria da comunidade |
| `portao` | 2 | Portão |

Um conjunto por plano. Não se ajustam intensidade nem posição por opção.

```js
import {lightSet} from './engine/v8/art/lighting.js'
const luzes=[]
lightSet({add:l=>luzes.push(l)},'morro')
console.log(luzes.map(l=>l.name))
```

### alphabet.js

Letras vetoriais (A–Z, 0–9, pontuação, setas e acentos) viram malha.

- `suportaTexto(texto)`: `true` se todos os caracteres existem. Maiúsculas são forçadas.
- `medirTexto(texto, {peso = .17, espaco = .13})`: `{linhas, largura, altura}` em altura de letra.
- `textoVetorial(texto, {w, h, peso, espaco, relevo = 0, passos = 3, alinhar = 'centro'})`: posições dos triângulos, ajustadas à caixa `w`×`h` (obrigatórias), frente em +Z; `alinhar:'esquerda'`.
- `geometriaTexto(texto, opcoes)`: `BufferGeometry` pronta.

**Limitações:** caractere fora do alfabeto dá erro; quebra de linha só com `\n`; não há minúsculas.

```js
import {suportaTexto,medirTexto,geometriaTexto} from './engine/v8/art/alphabet.js'
console.log(suportaTexto('Ação 100%'),medirTexto('FARMÁCIA').largura.toFixed(2),
  geometriaTexto('OLÁ\nV8',{w:4,h:2,relevo:.1}).attributes.position.count)
```

### Catálogo

`catalog` (catalog.js). Uso: `shot().model(id, nome, at, opções)`. "Sem opções" significa que a função não lê opções próprias.

```js
import {shot,storyboard} from './engine/v8/director.js'
const p=shot(3,'Mostruário').lighting('dia')
  .model('penha','penhasco',[0,0,-4],{altura:3})
  .model('ipe','ipeDourado',[-3,0,0],{height:4,seed:9,vento:true})
  .model('lata','lata_refri',[0,0,1],{scale:4})
  .model('van','fleet',[4,0,0],{asset:'van_entrega',controls:[{time:0,brake:1}]})
  .clone('lata','lata2',{at:[.6,0,1]})
  .orbit([0,1,0],12,4,-10,10)
const doc=storyboard('Catálogo',p)
```

**Cena, mecanismos e animação de corpo**

| Modelo | O que é (opções) |
|---|---|
| `elastico`, `eslinga`, `velame`, `raioCeu`, `bolaFutebol`, `penhasco` | [Ver rigging.js](#riggingjs) |
| `porch` | Varanda de madeira com vasos (`width` 6, `depth` 6, de 4 a 24; `seat`) |
| `tower` | Torre com interiores (`height` 16, de 8 a 40; `style` 0 a 3; `open`; `climb`; `solid`) |
| `factory` | Fábrica de embalagens com linha em movimento (sem opções) |
| `liberty` | Estátua "Dama da baía" (sem opções) |
| `openDoor` | Personagem abrindo porta de correr (`preset` `'pai'`, `overrides`) |
| `sitDown` | Personagem sentando em banco e levantando (`preset`, `overrides`, `fabric`) |
| `fleet` | [Veículo com rodagem](#modelo-fleet-fleetjs) |
| `coupe` | [Cupê com porta](#modelos-coupe-e-burst-drivejs) |
| `burst` | Partículas de impacto |
| `gradeRoad` | Pista com perfil e defensa |

**Construções e lugares**

| Modelo | O que é (opções) |
|---|---|
| `courtyardHome` | Casa mobiliada de um cômodo (`width` ≥ 2,76; `depth` ≥ 2,8; `height` ≥ 2,32; `color`, `variant`, `open`, `flat`, `solid`; `sobrado` põe o segundo andar, `cego` tira as janelas do lado encostado). Porta de 2,1 m: gente cabe em pé |
| `coastHouse` | Casa costeira (`variant`, `floors` 1 ou 2, `open`, `balconyOpen`, `interior`, `solid`) |
| `fishingVillage` | Vila de pescadores (`variant`, `interior`, `open`, `balconyOpen`, `climb`, `solid`) |
| `residence` | Residência com piscina e jardim da cidade |
| `shop` | Loja com letreiro (`name` `'MERCADO'`, `color`) |
| `riverCrossing` | Ponte suspensa, rio e barca (`span` 3.145, de 2 a 4) |
| `redeemer` | Cristo com pedestal detalhado (sem opções) |
| `cristo`, `eiffel`, `bigben`, `liberdade` | Marcos em versão simples (sem opções) |
| `mansion` | Mansão (sem opções) |
| `ocean` | Mar com arquipélago e veleiros (`width` 470) |
| `lighthouse` | Farol com luz girando (sem opções) |
| `pisoJardim` | Piso de jardim com vegetação e fundo (sem opções) |
| `pisoEmporio` | Piso e parede de empório com estantes (sem opções) |
| `alameda` | Praça com calçamento, árvores, bancos e fonte (sem opções) |

**Aeronaves e barcos** (trajetórias em [VOO.md](../engine/v8/VOO.md))

| Modelo | O que é (opções) |
|---|---|
| `helicopter` | Helicóptero (`flight`, `solid`, `flow`, `hoist`, `marcas`) |
| `turboprop` | Bimotor (`flight`, `cargo`, `gear`, `retract`, `solid`) |
| `seaplane` | Hidroavião (`speed`, `climb`, `bank` em rad; ou `flight`/`solid`; `airflow`) |
| `yacht` | Veleiro (`trim`; `sailing`, `solid` ou `collider` ligam a navegação; não aceita `attach` nesse modo) |

**Objetos**

| Modelo | O que é (opções) |
|---|---|
| `pizza` | Pizza na caixa com tampa e vapor (`marcas.pizza`, `marcas.quente`) |
| `pizzaDelivery` | Mesmo modelo que `pizza` |
| `coffeeRig` | Demonstração da xícara e suspensão (`modo` `'rigid'`; `marcas`) |
| `bancoRipado` | Banco de praça (sem opções) |
| `lampiaoPraca` | Lampião (sem opções) |
| `balizadorBollard` | Balizador de calçada (sem opções) |
| `caixoteHorta` | Caixote de horta (sem opções) |
| `estanteEmporio` | Estante de empório (sem opções) |
| `bancadaMadeira` | Bancada de madeira (sem opções) |
| `tabby` | Gato deitado que respira (`coat`) |
| `tampaBueiro` | Poço de visita com tampa solta DN 600 (`forma` `'redonda'`, `'quadrada'` ou `'gorducha'`, o triângulo de Reuleaux; `vao` `true`; `passos` `[{t,p,giro,tomba,rola,curva}]` com `curva` `'cai'` ou `'reta'`; `medidas` `[{ang,comp,cor,de,gira}]`, réguas animadas sobre a tampa) |
| `lamacal` | Lamaçal de `tamanho` [largura, comprimento] que afunda de verdade. `marcas` `[{x:[faixas],larg,z0,z1,de,ate,tipo:'esteira'\|'pneu',fundura}]` troca cada trecho de liso para marcado quando a máquina passa; `pegadas` `[{x,z,t,r,giro}]`; `atolos` `[{x,z,r,de,ate}]` (barro que sobe em volta do que afunda); `respingos` `[{x,z,t,n,forca,para}]`; `apoios` `[{x,z,w,l,cor,de}]` mostra a área que encosta no chão; `pocas` 5. A superfície fica a 0,16 m: quem pisa usa y perto disso, e `apoio8:false` |
| `pranchao` | Passarela de tábuas (`comp` 3,6, `larg` 0,62, `passos` `[{t,p,giro,tomba}]`) |
| `rollers` | Esteira de roletes (`speed` 3.033) |
| `shippingLabel` | Fita e etiqueta de encomenda (`tape`, `handles`) |

**Produtos** (`cor`, `detail` = `true`; medidas reais L × A × P em metros, use `scale` para ampliar)

| Modelo | O que é |
|---|---|
| `garrafa_agua` | Garrafa de água, 0,07 × 0,24 × 0,07 |
| `garrafa_suco` | Garrafa de suco, 0,08 × 0,275 × 0,08 |
| `azeite` | Azeite, 0,074 × 0,298 × 0,074 |
| `lata_refri` | Lata de refrigerante, 0,066 × 0,13 × 0,066 |
| `lata_conserva` | Lata de conserva, 0,08 × 0,11 × 0,08 |
| `cafeMoido` | Café moído, 0,116 × 0,217 × 0,067 |
| `caixa_leite` | Leite, 0,07 × 0,23 × 0,07 |
| `caixa_suco` | Suco em caixa, 0,06 × 0,15 × 0,04 |
| `caixa_cereal` | Cereal, 0,19 × 0,28 × 0,06 |
| `pacote_macarrao` | Macarrão, 0,10 × 0,25 × 0,04 |
| `saco_arroz` | Arroz, 0,22 × 0,32 × 0,10 |
| `pote_iogurte` | Iogurte, 0,07 × 0,084 × 0,07 |
| `geleiaAmora` | Geleia, 0,083 × 0,118 × 0,083 |
| `melFlorada` | Mel, 0,084 × 0,157 × 0,084 |
| `salMarinho` | Sal, 0,078 × 0,16 × 0,078 |
| `granola` | Granola, 0,129 × 0,201 × 0,076 |
| `chaVerde` | Chá verde, 0,11 × 0,135 × 0,065 |
| `farinhaMilho` | Farinha de milho, 0,129 × 0,19 × 0,071 |
| `molhoTomate` | Molho de tomate, 0,08 × 0,195 × 0,08 |
| `biscoitoCacau` | Biscoito, 0,158 × 0,211 × 0,064 |
| `aguaComGas` | Água com gás, 0,072 × 0,276 × 0,072 |
| `maca` | Maçã, 0,09 × 0,084 × 0,09 |
| `maca_verde` | Maçã verde, 0,09 × 0,084 × 0,09 |
| `pera` | Pera, 0,086 × 0,129 × 0,086 |
| `laranja` | Laranja, 0,09 × 0,09 × 0,09 |
| `limao` | Limão, 0,073 × 0,068 × 0,08 |
| `tomate` | Tomate, 0,09 × 0,077 × 0,09 |
| `manga` | Manga, 0,083 × 0,113 × 0,073 |

**Árvores** (`height` 4 m, `seed` 17, `leaf`, `trunk`, `fruit`, `layers` 4, `vento`)

| Modelo | O que é |
|---|---|
| `ipeDourado` | Ipê amarelo |
| `flamboyant` | Flamboyant |
| `quaresmeira` | Quaresmeira |
| `manacaDaSerra` | Manacá-da-serra |
| `mangueiraDeQuintal` | Mangueira |
| `pinheiroDaSerra` | Pinheiro |
| `coqueiroDaOrla` | Coqueiro |
| `canopy` | Copa simples (`height` 3, `variant` 0 a 3) |
| `palm` | Palmeira simples (`height` 5) |

**Peças por dentro** (`engine/v8/art/pecas.js` e `obras.js`; medidas L × A em metros)

São os mecanismos e as peças de obra que os 25 vídeos de treino mostram. A animação segue o plano inteiro, ou só o trecho entre `de` e `ate` (segundos), ou entre as marcas `liga` e `para` do gancho. `progresso` de 0 a 1 congela. Etiqueta na parte certa: `.tag('PINOS','fechadura.pinos',1,3)`, com o `id` que você deu à peça. O que fica enterrado está abaixo de y = 0: ponha a peça num corte do terreno ou num palco alto.

| Modelo | O que é (opções) | Medida | Partes com nome |
|---|---|---|---|
| `cilindro` | Cilindro de fechadura aberto: a chave entra, os pinos sobem até a linha de corte e a lingueta gira | 1,6 × 1,1 (ampliado) | pinos, chave, mola, lingueta, linha |
| `bomba_ar` | Bomba de encher pneu, de pé, com mangueira e ponteiro de pressão | 0,4 × 0,95 | cabo, cilindro, manometro |
| `condensador` | Fundo de geladeira: serpentina, grade e compressor; o gás corre do vermelho ao laranja | 0,64 × 1,45 | serpentina, compressor, grade |
| `compressor` | Compressor de geladeira ou ar-condicionado com casca transparente: motor, virabrequim e pistão | 1,3 × 1,25 (ampliado) | pistao, motor, entrada, saida |
| `quadro_dps` | Quadro de luz com disjuntores e protetor contra surto (DPS), que queima na metade do tempo e derruba a chave geral | 0,5 × 0,64 | disjuntores, dps, geral |
| `guincho` | Guincho de obra ou elevador: motor, tambor com cabo (`cabo` 3) e freio a disco que abre quando gira | 1,5 × 3,4 com o cabo | motor, tambor, freio, cabo |
| `limitador` | Limitador de velocidade do elevador: os pesos abrem com a pressa e a garra trava a roda | 0,95 × 1,1 | pesos, garra, cabo |
| `poco` | Poço de elevador em corte, tamanho real: hall, cabine com gente, contrapeso, freio e casa de máquinas. `andares` 4 (2 a 8), `rota` [[t, altura, jeito]] com jeito `'reto'`, `'cai'` ou `'freia'`, `cabos` 5 (1 a 8), `rompe` [t...] um instante por cabo, `trava` t em que o freio morde, `contrapeso:false`, `esquenta` t em que o motor fumega. Piso da cabine em y = 0,91 com altura 0; piso da casa de máquinas em 1,65 + 3 × andares | 7,4 × 16,3 (4 andares) | cabine, cabos, contrapeso, motor, limitador, cabinho, trilho |
| `otis` | A prova de Otis em 1854: plataforma com barris, corda, ajudante no alto e catracas que travam. `altura` 3,2 (1 a 4), `corta` 1,6: instante em que a corda é cortada | 16 × 7,8 | corda, garra |
| `vela` | Vela de ignição com faísca | 0,3 × 1,02 (ampliada) | ceramica, rosca, faisca |
| `bico_injetor` | Bico injetor borrifando combustível | 0,4 × 0,97 (ampliado) | corpo, ponta, jato |
| `radiador` | Radiador de carro com ventoinha; água quente em cima, fria embaixo | 0,8 × 0,65 | entrada, ventoinha, aletas |
| `magnetron` | Magnetron do micro-ondas com antena soltando ondas | 0,7 × 1,06 (ampliado) | antena, aletas, ima |
| `lampada_filamento` | Lâmpada incandescente: filamento que acende e gás argônio dentro | 0,58 × 1,05 (ampliada) | filamento, bulbo, argonio, rosca |
| `led_chip` | Chip de LED azul que recebe o fósforo amarelo e passa a dar luz branca | 1,1 × 0,2 (ampliado) | chip, fosforo, luz |
| `mosquetao` | Mosquetão que abre, recebe a corda e trava (`cor`) | 0,46 × 1,0 (ampliado) | gatilho, trava, corda |
| `para_raios` | Para-raios completo: captor, mastro, cabo de descida (`queda` 3) e haste enterrada; o raio desce na segunda metade | 1,1 × 2,4 acima do chão | ponta, descida, aterramento |
| `calha` | Calha de beiral com tubo de queda e água correndo (`comprimento` 3, `altura` 2,6) | 3 × 2,66 | calha, descida, suporte |
| `tesoura_telhado` | Telhado aberto: tesouras, terças, caibros, ripas e telhas (`vao` 5, `cor`) | 5,7 × 1,7 × 3,3 | tesoura, terca, ripa, telha |
| `guarda_corpo` | Guarda-corpo ou parapeito de barras (`largura` 3, `altura` 1,1, `cor`) | 3 × 1,1 | corrimao, vao |
| `armadura` | Pilar com ferros, estribos e fôrma; o concreto sobe dentro (`altura` 3, `lado` 0,36, `concreto`) | 0,86 × 3,35 | barra, estribo, concreto |
| `estacas` | Fundação em corte: estacas atravessam a terra fofa até a rocha e o bloco encaixa (`fundo` 5) | 3,6 × 1,75, mais `fundo` abaixo do chão | terra, rocha, estaca, bloco |
| `boca_de_lobo` | Rua em corte: guia, sarjeta, grade e galeria com a água da chuva | 3 × 0,2, mais 1,1 abaixo do chão | guia, sarjeta, grade, galeria |
| `comporta` | Comporta de barragem que sobe e solta o jato de água | 3,9 × 7,1 | chapa, fuso, jato |
| `moitao` | Gancho de grua com roldanas e trava (`cabo` 2) | 0,6 × 3,3 com o cabo | gancho, roldana, trava |
| `mochila_paraquedas` | Mochila de paraquedas que abre e solta o pilotinho (`cor`) | 0,36 × 0,65 | reserva, pilotinho, punho, automatico |
| `biruta` | Biruta de vento no mastro (`altura` 4, `vento` 0 a 1) | 2,3 × 4,15 | boca, mastro |
| `asa_delta` | Asa-delta com quilha, trapézio e cabos (`cores` [vela, borda]) | 9,4 × 2,4 | vela, trapezio, quilha |
| `trem_pouso` | Trem de pouso: a mola a óleo encolhe no toque e as rodas giram | 1,1 × 2,3 | amortecedor, roda, tesoura |
| `refletor_estadio` | Torre de refletores de estádio (`altura` 10, `aceso`) | 2,7 × 11 | lampadas, mastro |
| `gol` | Gol oficial com rede | 7,44 × 2,5 × 1,9 | trave, rede |
| `placar` | Placar de estádio (`casa`, `fora`, `nomes`, `tempo`, `altura` 5) | 4,3 × 6,2 | placar |
| `tuneladora` | Tuneladora (tatuzão) em corte: cabeça, esteira de entulho, pistões e anéis de concreto (`raio` 1,8, `cor`) | 3,7 × 3,7 × 6,5 | cabeca, escudo, aneis, esteira, pistoes |
| `porta_plataforma` | Portas de plataforma do metrô, que abrem e fecham (`largura` 4,4) | 4,8 × 2,64 | porta, vidro, faixa |
| `vidro_laminado` | Vidro em camadas que se juntam; o de cima trinca e o resto segura (`lado` 1,4) | 1,4 × 0,2 | vidro, pelicula, trinca |
| `pau_selfie` | Pau de selfie com celular (`comprimento` 0,8) | 0,15 × 0,9 | celular, punho |
| `gotejamento` | Canteiro com mangueira que pinga no pé de cada muda (`mudas` 4, `folha`) | 2,2 × 0,5 | mangueira, gota, raiz |
| `amortecedor_massa` | Bola gigante no alto do prédio que balança ao contrário e segura o vento | 4,3 × 4,45 | massa, cabo, pistao |
| `junta_dilatacao` | Junta de ponte com dentes de aço que abrem e fecham com o calor | 5 × 0,05, mais 1,4 abaixo do chão | dentes, apoio, asfalto |
| `lasanha` | Fatia de lasanha no prato | 0,27 × 0,09 | queijo, massa |

**Maquetes didáticas** (cenário próprio; a animação segue o progresso do plano. Com `edition:2` ou `3` usam a versão revista de `sets/`)

| Modelo | O que mostra |
|---|---|
| `fechadura` | Ferrolhos, chave e mola de uma fechadura |
| `ar` | Gelo num balde sobre banco |
| `microondas` | Prato giratório e ondas |
| `motor` | Pistão com combustão |
| `mirante` | Vidro temperado atingido na borda |
| `lampada` | Filamento de lâmpada |
| `geladeira` | Serpentina e compressor |
| `arrimo` | Armadura de muro de arrimo |
| `estufa` | Estufa com canteiros |
| `elevador` | Cabine subindo no prédio |
| `torre` | Estrutura em andares com guindaste |
| `telhado` | Sobreposição das telhas |
| `raio` | Raio no para-raios sob chuva |
| `barragem` | Pressão da água numa barragem |
| `encosta` | Casa apoiada no declive |
| `casa` | Paredes de tijolo com cinta de concreto |
| `grua` | Grua erguendo carga |
| `sacada` | Sacada com porta e piso ripado |
| `metro` | Cidade com vagões em pistas paralelas |
| `bungee` | Salto de bungee jump |
| `estadio` | Estádio com campo e torcida |
| `aviao` | Avião sobre rio |
| `paraquedas` | Descida de paraquedas (`gomas`; as edições 2 e 3 já usam gomos) |
| `ponte` | Ponte com barco passando |
| `rua` | Rua de casas com rolo compressor |

---

## 6. Ferramentas tools/v8

Rode da raiz do kit.

| Comando | Saída | Quando usar |
|---|---|---|
| `node tools/v8/testes.mjs [filtro...] [--midia] [--paralelo N]` (`npm run testes:v8`) | `benchmarks/testes.json` e logs em `benchmarks/logs/testes/`; código 1 se falhar | Depois de mudar a engine. Não para na primeira falha; `--midia` também confere filmes prontos |
| `node tools/v8/fotos.mjs planos.mjs [--saida pasta] [--largura 405] [--colunas 4]` | `folha.png` e `storyboard.json` em `benchmarks/conclusao/fotos/` | Ver enquadramentos sem renderizar o filme. Exige o renderizador Rust e FFmpeg |
| `node tools/v8/fotos.mjs --projeto projects/nome [--cenas 1,4] [--em .15,.5,.9]` | idem | Quadros de um storyboard pronto |
| `node tools/v8/enquadre.mjs projects/nome [--cenas 1,4] [--saida pasta]` | `medidas.json` e lista de defeitos | Antes de fotografar: assunto cortado, coberto, pequeno, sob rótulo ou legenda, cena parada. A cena declara `assunto:['id']` e, se fechar num detalhe, `perto:true` |
| `node tools/v8/travessias.mjs projects/nome [--fps 6]` | lista de quem atravessa o quê | Personagem dentro de objeto, com nome, centímetros e segundo |
| `node tools/v8/cintilacao.mjs [cidade\|modelos\|biblioteca] [--min 0.002] [--lista 40]` | `benchmarks/conclusao/cintilacao-<alvo>.json` e resumo no terminal | Achar faces coplanares que piscam. Ignora vidro e malhas com mais de 120 triângulos |
| `node tools/v8/medir.mjs <rotulo> [--raiz ../copia]` | `benchmarks/conclusao/medida-<rotulo>.json` | Comparar desempenho entre duas cópias. Renderiza um filme curto; usa Windows (PowerShell), Rust, FFmpeg |
| `node tools/v8/atlas.mjs [--ids=a,b] [--saida=pasta/] [--celula=160] [--retomar] [--folha=N] [--tempos]` | `folha-NN.png/.json`, `resultados.json`, `index.html` em `benchmarks/aceite/atlas/` (com `--ids`, em `benchmarks/conclusao/revisao/`) | Revisar a biblioteca em miniaturas. Abre um navegador e lê `benchmarks/biblioteca/objetos-v8.json` |
| `node tools/v8/encomenda.mjs` | `projects/encomenda-v8/storyboard.json` e `palavras.json` | Exemplo completo de filme; depois `node tools/video.mjs projects/encomenda-v8 --trabalhadores 1` |
| `node tools/v8/estudos.mjs` | `projects/estudos-v8/` com `storyboard.json`, `palavras.json` e `estudos.json` | Gerar os estudos; depois `node tools/video.mjs projects/estudos-v8 --trabalhadores 1` |
| `node tools/v8/pranchas.mjs projects/nome --saida pasta [--quadros 4] [--linhas 3]` | `prancha-NN.jpg` e `indice.json` | Crítica visual. Exige `render/video.mp4` pronto |
| `python tools/v8/revisar.py render N` | Amostras e painéis em `benchmarks/rodada-N/` | Preparar uma rodada de crítica. Não sobrescreve rodada com `critico.txt` |
| `python tools/v8/revisar.py publicar N` | Atualiza pareceres e comparações | Depois de gravar o parecer. `N` vai de 1 a `LPMM_TENTATIVAS` (padrão 3) |

`encomenda.mjs` e `estudos.mjs` guardam em `versoes/` o `storyboard.json` ou `palavras.json` anterior quando ele é diferente do novo.

`encomenda.mjs`, `estudos.mjs` e `atlas.mjs` sobrescrevem as próprias saídas.

# Interface de produção LPMM V8

**Referência completa (parâmetros, padrões, limites e exemplos):** [docs/API-V8.md](../../docs/API-V8.md)

Os exemplos usam módulos ES a partir da raiz do kit. Todas as medidas espaciais estão em metros. O eixo vertical é Y. Os tempos são segundos. A câmera, a simulação e a mixagem partem de um único storyboard. Veja também [o roteiro da cidade](../../tools/v8/demo.mjs) e [o exemplo gerado](../../projects/cidade-v8/storyboard.json).

[Aeronaves, controles e câmera de acompanhamento](VOO.md) · [Ganchos sincronizados com a voz](GANCHOS.md)

[Vila costeira, casas com colisão, profundidade de câmera e carga suspensa](../../benchmarks/vila/README.md)

## Montagem de um plano

```js
import { shot, storyboard } from './engine/v8/director.js'
import { writeFileSync, mkdirSync } from 'node:fs'

const p = shot(4, 'Onde a caixa vai parar?')
  .lighting('dia')
  .model('loja', 'shop', [0,0,-7], {name:'MERCADO'})
  .object('carga', 'caixa_madeira', [0,2,3], {
    corpo8:{dynamic:true,mass:5,v:[0,0,-4],mu:.25,bounce:.12}
  })
  .object('muro','barreira',[0,0,-1],{corpo8:{fixed:true,size:[2,1.09,.7]}})
  .actor('guia','construtor',[-1.6,0,-1],'point',{estilo8:{hair:'cachos'}})
  .orbit([0,1,0],7,2,12,42)

const doc = storyboard('A parada',p)
mkdirSync('projects/parada',{recursive:true})
writeFileSync('projects/parada/storyboard.json',JSON.stringify(doc,null,2))
```

A nota do plano identifica o assunto. Para exibir legendas temporizadas sem locução, grave as palavras em palavras.json como no projeto da cidade. Com áudio externo use os campos e comandos da V7. A validação editorial legacy pode pedir ganchos, legendas, duração ou mais detalhes para um plano curto.

### director.js

* `shot(dur, nota)` inicia um plano de até 180 s. Os métodos retornam o construtor. `build()` entrega uma cópia isolada. `storyboard(titulo, ...planos)` aceita construtores e definições prontas, monta o documento V8 em 1080 × 1920 a 24 fps, com contexto e locução desligados.
* `city({seed,traffic})` acrescenta Baía do Sol. `model(id,model,at,opcoes)` inclui uma peça do catálogo V8. `clone(origem,id,alteracoes)` cria uma instância independente. `angle` está em graus em torno de Y. `scale` é uniforme. `collider:[largura,altura,profundidade]` cria um volume a partir da base em at. Modelos didáticos têm pivôs de composição próprios. Confira o alinhamento antes de lhes dar colisão.
* `actor(id,preset,pos,clip,opcoes)` e `object(id,asset,pos,opcoes)` usam a biblioteca convencional. As opções preservam ações, movimentos, variantes, parâmetros e vínculos. Para objetos criados em peças, `params.baseNoChao:true` mede os vértices e alinha a base. O padrão conserva a origem do desenho, inclusive nas obras afundadas, asas e componentes suspensos.
* `wall(id,p,size,yaw)` cria uma caixa invisível pelo centro. Aqui yaw está em radianos. Para uma porta use dois batentes e confira a altura da verga. `lighting(horario,clima,fundo)` usa o ambiente legado. `sound(som,t,volume,pan)` registra tempo local, ganho e panorâmica. No documento raiz use `sons:{auto:false}` para reproduzir apenas as marcações manuais.
* `keys([{t,pos,olha,fov},...])` exige tempos locais crescentes. `orbit(alvo,raio,alturaRelativa,inicioGraus,fimGraus,fov)` gera chaves intermediárias a no máximo 36° por intervalo. Na V8, `interpolator(chaves)` de curves.js interpola a posição por cúbicas monótonas em cada eixo, usando os tempos reais de cada chave. O alvo e a lente usam a curva suave por trecho. `interpolacao:'arco'` preserva a trajetória por comprimento da V7. Para travelling, tracking e outros tipos, edite o campo camera em uma definição já montada.

## Execução e física

O carregador existente continua responsável por resolver tempos, criar a cena, atualizar poses e exportar o pacote. Em V8, `prepareStage(scene)` de scene.js adiciona modelos, atualizadores e volumes. `prepareMotion(scene,track)` executa depois do roteamento e antes de aplicar a primeira pose completa. Uma vez calculado, o caminho pode ser consultado em qualquer ordem. `style8(personagem,opcoes)` liga adereços aos ossos. Os três valores usados em hair são cachos, coque e moicano. Há color, glasses, backpack, fingers, beard e body de 0,7 a 1,45 para a largura do tórax. A roupa, o rosto e o restante do rig vêm do preset.

* `bake(corpos,segundos,{hz,substeps,gravity,joints})`, de physics.js, recebe caixas com id, centro p e size em dimensões completas. Aceita yaw fixo ou `yawAt(t)` em radianos contínuos no corpo móvel, v inicial, mass em kg, mu, bounce de 0 a 1, fixed, path(t), accelerate(t,corpo) e impulses com at e value em N·s. A função accelerate fornece força em N, dividida pela massa durante a integração. Cada junta usa {a,b,length,k,damping} para uma mola amortecida. O padrão guarda 120 amostras por segundo com dois subpassos. O retorno oferece `sample(id,t)` com x,y,z,dist, eventos {a,b,at,speed}, steps e hz. Os contatos do mesmo par em subpassos consecutivos geram uma única marca de impacto. Uma separação seguida de nova colisão permite nova marca.
* A fase ampla ordena caixas varridas em X e compara intervalos Y/Z. O teste com eixos separadores calcula a janela comum de contato pela velocidade relativa. A integração avança até o primeiro impacto, aplica impulsos normal e tangencial e resolve o restante do passo. Falha explicitamente após 256 iterações. Juntas rígidas, rotação livre, malha côncava, dedos e tecido ficam fora deste solver. O motor V6 continua disponível em fisica. Nunca use fisica e corpo8 no mesmo ator.
* `corpo8` em um objeto ativa o caminho dirigido. `dynamic:true` liga gravidade e velocidade inicial. `fixed:true` cria um obstáculo. size, offset do centro, yaw, mass, mu, bounce, impulses e force podem ser declarados no JSON. Personagens a pé participam por padrão. Ações sentadas e vínculos especiais requerem verificação. `corpo8:false` desativa a participação. `v8.floor` define o nível do piso ou false. `v8.auto:false` desativa a extração de obstáculos legados. `v8.walls` e `v8.joints` aceitam listas de caixas e juntas. Colisão de volumes não garante contato perfeito de cada extremidade durante um gesto.
* `drive(chaves,duracao,{base,ground})`, de drive.js, retorna estado consultável a 120 Hz. As chaves começam em time 0 com gas e brake de 0 a 1 e steer em radianos. A distância entre eixos padrão é 2,56 m. A função ground(x,z) informa a altura sob a suspensão. `coupe` aceita controls, duration, color e door. `solid:true` acopla o chassi à resposta física em retas e curvas com portas fechadas. O esterço define uma rotação prescrita. O OBB acompanha o ângulo do meio do passo e cresce pela distância máxima de giro dos cantos. A largura padrão sobe de 2,02 para 2,52 m quando há esterço para envolver as rodas. O contato pode ocorrer um pouco antes da superfície visual. Não há torção por impacto. O tráfego de fundo é coreografado. `burst` recebe atTime, color, radius e count para partículas de impacto.

## Modelagem, materiais e cidade

* `group(pai,x,y,z)` cria um nó local. `V(x,y,z)` cria um vetor Three.js. `seed(n)` retorna uma função pseudoaleatória repetível. `studio(raiz,otimizar)` compartilha materiais e malhas unitárias por cena. Formas usam nó pai e cor, com posição local. box recebe dimensões, cyl recebe raio, altura, lados e relação de raios, orb recebe semieixos e detalhe. bar liga dois pontos, arc liga uma sequência, arrow desenha uma seta. surface recebe grupo, chave de geometria, cor e vértices em triângulos. Use uma chave distinta por malha.
* `move(no,fn)` exclui o ramo móvel da fusão. A função recebe nó, tempo local e progresso de zero a um. `finish()` devolve o atualizador. Calcule transformações absolutas para que buscar um quadro seja repetível. `descartar(raiz)` em lotes.js libera o grafo quando não houver mais consumidores.
* tree, roof, home e wheel são componentes de mesh.js. river, compact, facade, deck e airliner em outdoors.js compõem água, automóveis, fachadas, ponte e avião. `district(studio,pai,{seed,traffic},paredes)` gera os lotes, a encosta, os marcos e as caixas de parte dos edifícios. A opção extended de city ativa coast.js com a continuação da orla, túnel, viaduto e novos prédios. A função coast recebe o estúdio, o grupo, a lista de paredes e uma semente numérica. shop aceita name e color. cristo, eiffel, bigben, liberdade e mansion estão em landmarks.js.
* Para criar um ativo, adicione uma função `(studio,grupo,opcoes)` a um dos mapas exportados em mechanisms, construction ou outdoors ou registre-a em catalog.js. Não instancie dependências de cena dentro do modelo. A suíte systems percorre o catálogo. O campo `v8.optimize:false` permite comparar o desenho sem fusão. A geometria do paraquedas da montagem em movimento usa a opção `gomas:true`.

## Catálogo V8

| Conjunto | Nomes |
|---|---|
| Mecanismos | fechadura, ar, microondas, motor, mirante, lampada, geladeira |
| Construção | arrimo, estufa, elevador, torre, telhado, raio, barragem, encosta, casa, grua, sacada |
| Exterior | metro, bungee, estadio, aviao, paraquedas, ponte, rua |
| Marcos e edificações | cristo, eiffel, bigben, liberdade, mansion, shop |
| Movimento e efeitos | coupe, burst |

Som procedural em tools/som/efeitos.mjs. O grupo producao acrescenta trovao, guincho, aceleracao, frenagem, colisao e rotor. `prepararAudio` mistura as marcações no relógio resolvido do storyboard. O comando de remix mantém uma cópia da primeira mixagem e compara o hash da trilha de vídeo antes de substituir o MP4.

## Verificação

Em tools/v8/diagnostico.mjs, `inspect(root)` percorre malhas, índices, atributos, transformações e materiais e conta triângulos e lotes estimados. `diagnose(board)` verifica referências, IDs, intervalos, volumes explícitos, chaves e eventos sonoros. `probe(arquivo,duracao)` usa FFprobe para conferir o formato vertical e a duração das faixas. As verificações complementam o validador e o inspetor existentes. Recursos externos, fidelidade visual e vazamentos de GPU ainda exigem análise específica.

## Complementos da candidata RC2

* `shot(...).callout(texto,inicio,fim,y,estilo)` agenda um texto sobre a imagem. O padrão usa estilo titulo e posição vertical 0,68. O intervalo é local ao plano e pode terminar no corte. Também há dado, rodape, destaque e pergunta. O mesmo campo textos alimenta o navegador e o binário.
* `model('estudo','fechadura',[0,10,0],{edition:2})` usa a maquete da RC2. Os 25 modelos de mecanismos, construção e exterior aceitam a segunda edição. Os originais permanecem como padrão. [Storyboard de referência](../../benchmarks/rodada-8/storyboard.json).
* Em sets/geometry.js, `lathe(s,g,nome,cor,perfil,lados,opacidade)` gira um perfil de pares [raio, altura] ao redor de Y. `section(s,g,perfil,espessura,cor)` extruda uma seção convexa de pontos XY anti-horários. `bloom(objeto,cor,intensidade)` clona o material antes de ajustar a emissão. `treeLine(s,g,inicio,fim,quantidade,altura,variante)` distribui árvores. `skyline(s,g,z,base,largura,quantidade)` gera prédios de fundo. `bench(s,g,x,y,z,largura)` monta uma bancada. `extra(s,g,x,y,z,altura,camisa,calca,pose)` usa uma figura de fundo articulada, com oscilação regulada por pose. Para primeiro plano use actor.
* `supportFeet(personagem,camadas,t)` mede os vértices dos dois pés e eleva o quadril somente quando uma pose aplicável desce além da base. Retorna quanto subiu em metros. A posição da raiz e o colisor permanecem constantes. A função preserva o trecho aéreo de saltos. As ações sentadas, a direção e os rigs inclinados usam suas próprias poses. `apoio8:false` desliga o ajuste. O método não resolve apoio em degraus nem contato individual de dedos.
* `city({seed:314,extended:true,interiors:true,doorDelay:.28,doorDuration:.73})` ativa interiores no shopping, mercado e farmácia. A câmera frontal aponta na direção de Z decrescente. Os centros das portas têm X igual a 0, 16 e 32, Z igual a 4,256. Use Y igual a 0,252 para o piso interno. A porta abre uma vez no tempo indicado e permanece aberta. `opening(t,delay,duration)` devolve uma fração suavizada de 0 a 1. `storefront(s,g,nome,cor,altura,config)` cria as vitrines e registra volumes em config.walls, com origem global config.origin e prefixo config.id. A integração exige eixos alinhados e escala unitária.
* No solver, `kinematic:true` exige path(t) e dá à trajetória prioridade sobre impulsos. Serve para folhas de porta comandadas. Estas podem deslocar corpos dinâmicos. A verificação usa a mesma trajetória para os limites de desenho e de colisão. Corpos cinemáticos não resolvem sobreposição entre si ou com outros volumes imóveis.
* Para incluir uma nova maquete, crie um construtor (studio, grupo, opções), registre-o em catalog.js e associe atualizações a studio.move. Cada atualização precisa derivar o estado inteiro do tempo, pois o usuário pode voltar a qualquer quadro. Não acumule rotações em cada chamada. Valide via inspect e confira a repetição de uma pose depois de buscar o começo e o fim.

## Cidade cinematográfica e objetos vinculados

A câmera `trackLinear({pos,olha,fov},{pos,olha,fov})` interpola posição, alvo e ângulo de visão com velocidade constante durante o plano. Use vetores de três números em metros e ângulo em graus. O voo da marina demonstra o uso com um objeto que se desloca em linha reta. A projeção de cada vértice nos 60 quadros é verificada em [cais.mjs](../../tests/v8/cais.mjs).

O exemplo [Entre o mar e a serra](../../tools/v8/cinema.mjs) gera [20 planos](../../benchmarks/cidade/cinema/storyboard.json) com o relógio local de cada cena em segundos. A pasta [art](art) reúne as peças. O resumo de verificações está no [relatório](../../benchmarks/cidade/cinema/LEIA-ME.md).

```js
const p = shot(2.5, 'Voo sobre a marina')
  .city({seed:314, interiors:true})
  .lighting('tarde')
  .model('correio','seaplane',[-9.75,13.573,63.551],{speed:15,climb:-.68,bank:-.097})
  .keys([
    {t:0,pos:[1.25,23,81.4],olha:[-9.75,12.64,63],fov:51},
    {t:2.5,pos:[35.75,20.84,81.3],olha:[27.75,11.478,63],fov:51}
  ])
  .sound('motor',0,.158)
```

* `city()` do construtor ativa cinematic, extended e traffic. Com cinematic ativo, interiors assume verdadeiro. Os JSON antigos sem cinematic conservam o traçado anterior. Para projetos novos de aspecto antigo use `city({cinematic:false,extended:false})`. A opção trafficPhase desloca em metros o início do fluxo na avenida. A duração real do plano limita a criação de passagens físicas.
* `model(id,modelo,at,{attach:'remessa'})` monta uma peça como filha do suporte do objeto ou personagem indicado. Posição, rotação e escala passam a ser locais. O colisor é o do pai. Para seguir uma mão, vincule o objeto a segura e prenda os adereços ao objeto. [Exemplo com etiqueta](../../tools/v8/cais.mjs). O diagnóstico recusa vínculo ausente e colisor independente.
* Os modelos independentes incluem `redeemer`, `residence`, `palm` com height, `canopy` com height e variant de 0 a 3, `yacht` com trim, `shippingLabel` com tape e `seaplane` com speed e climb em m/s e bank em radianos. As cores são inteiros RGB. A origem do hidroavião é o motor. O movimento percorre o eixo X local com subida em Y, inclinação e hélice. Posicione-o sobre água livre. A animação não calcula sustentação aerodinâmica.
* `city({practicals:'sala'})` adiciona luzes pontuais em coordenadas da cidade. Há também quarto, loja, vitrine, mercado, portao e tunel. O conjunto é escolhido pelo plano. `lightSet(parent,preset)` retorna as luzes criadas para que a prévia possa retirá-las ao trocar de ambiente.
* No navegador, [takes(scene,board)](../../preview/tomadas-v8.js) fornece set(vista), update(segundos) e dispose(). Reaproveita o bairro estático e recria só o elenco e adereços de onze pontos de observação. O tempo das ações é limitado ao plano. O tráfego do explorador usa o relógio geral, sem a defasagem por corte do filme. O enquadramento orbital é livre.

### Abaixar e levantar uma caixa

A ação `pickup(ator,objeto,pega,subida)` usa os dois braços, dobra o tronco e calcula os joelhos com o apoio dos pés no plano local. Os tempos em segundos marcam a pegada e o fim da subida. O padrão é 0,82 e 1,86 s. O personagem fica parado, voltado para a carga. A posição da caixa indica o centro da base. A pose foi calibrada para a caixa de papelão com escala 1 e frente +Z. Mãos desocupadas e o piso horizontal são premissas. Para um formato diferente, confira o alcance e os pontos de contato. Uma carga fora dos limites dimensionais é rejeitada.

```js
import {shot} from './engine/v8/director.js'
const cena=shot(2.5,'Coleta')
  .actor('operador','construtor',[0,0,0],'idle',{apoio8:false,estilo8:{dock:true}})
  .object('pacote','caixa_papelao',[0,0,.533],{corpo8:false})
  .model('fita','shippingLabel',[0,0,0],{attach:'pacote'})
  .pickup('operador','pacote',.82,1.86)
  .sound('toque',.82,.1)
  .build()
```

Em duas tomadas, simule a queda primeiro e use o repouso obtido como posição inicial da segunda. O campo `prepararColeta8` do personagem define quantos segundos do fim da primeira tomada serão usados para fazer a transição. O exemplo do cais usa 0,64 s. Durante o levantamento, a pose controla a caixa sem integração de um segundo corpo dinâmico. O diagnóstico confere as referências e a janela da ação. A conversão de tempos relativos dos efeitos nas cenas V8 conserva oito casas decimais. Os demais campos continuam com a precisão anterior.

### Construção e extensão de cenários

Nas funções de construção abaixo, s é o resultado de `studio(raiz)` e g é o grupo de destino. Em cada estúdio chame `finish()` depois de criar as peças e use a função retornada com tempo e progresso normalizado. Registre cada parte móvel com `s.move` antes de agrupar as malhas estáticas. Para formas livres use chaves exclusivas por geometria dentro do estúdio.

| Módulo | Funções e convenções |
|---|---|
| mesh e art/forms | `s.rounded(g,cor,x,y,z,w,h,d,raio)` cria caixas com borda arredondada. `loft(s,g,chave,cor,aneis,opcoes)` une contornos de mesmo tamanho com flip, cap e alpha. `sculpture(s,g,chave,cor,perfis,n,prega)` usa perfis de altura, semilargura, semiprofundidade e deslocamento Z. `lamp(objeto,cor,intensidade)` configura emissão visual. `canopy` e `palm` recebem s, g, x, y, z e altura. A copa também recebe variante. |
| art/skyline | `tower(s,g,h,x,z)` seleciona a fachada e a cobertura pela posição do lote. `plaza(s,g)` monta fonte, bancos e passeios. `shopTrim(s,g,nome,h,cor)` cria os acabamentos externos. |
| art/life e pets | `life(s,g)` distribui gaivotas e figurantes da cidade. `tabby(s,g,{coat})` cria um gato deitado com cauda, cabeça, olhos e respiração animados. Também disponível em model com a chave tabby. |
| art/cars | `sedan(s,g,cor,tipo)` monta um automóvel e retorna os eixos. 0 seleciona sedã, 1 perua e 2 esportivo. O movimento segue a pista. |
| art/loading e pickup | `rollers(s,g,{speed})` monta a esteira conforme conveyor em m e m/s. `uniform(s,juntas)` adiciona os detalhes do colete. `bindPickup(cena,config)` e `waitForPickup(cena,ator)` devolvem funções de tempo absoluto para o atualizador da cena. |
| art/roads | `roadY(x)` interpola o perfil. `lotY(x,z)` calcula a cota do lote. `vehiclePose(x,sentido)` devolve altura e inclinação pelos dois eixos. `streets(s,g)` desenha a malha viária. `tunnel(s,g,walls)` e `traffic(s,g,{tunnel,phase,walls,duration})` registram volumes. A função activeAt(t) de cada passagem desativa o colisor fora de seu intervalo. |
| art/terrain, corcovado e decor | `summit(s,g,r)` usa um gerador aleatório com semente para compor o mirante. `redeemer(s,g)` posiciona a escultura com o pedestal. `hillside(s,g,i,j,h)` detalha uma casa por índice, fileira e altura. `laundry(s,g)` distribui varais na encosta. |
| art/villa e decor | `residence(s,g,config)` recebe site com x, y, z, id e walls para integrar a casa ao bairro. `furnish(s,g)` monta a mobília local. O retângulo pool registra os limites, o nível e o fundo da piscina em coordenadas locais. |
| art/commerce e market | `boutique(s,g,lado,obstacle)` e `groceries(s,g,lado,obstacle)` instalam uma metade da loja por sinal de lado e registram seus volumes. `services(s,g,nome,acesso)` configura os estabelecimentos de serviço por nome. Veja interiors.js para a convenção de acesso. |
| art/marina, harbor e pier | `marina(s,g)` inclui o mar, coqueiros e veleiros em movimento. `harbor(s,g)` constrói píer, farol e praia. `pierEquipment(s,g)` monta as ferragens, boias, cabos e etiquetas. `cargoAt(i)`, cargoSize e deckHeight fornecem referências compartilhadas de posição, tamanho e altura. |
| tools/v8/cais | `parcelFlight(dur)` simula a saída da esteira, o piso e o engradado. `delivery(plano,relatorio)` registra o pacote, o obstáculo, a reação, a emissão e os sons. `collect(plano,relatorio)` usa a posição de repouso para iniciar a coleta. |
| tools/v8/media | `serveVideo(req,res,arquivo)` serve MP4 com HEAD e intervalos simples ou de sufixo. O servidor confere a raiz e os caminhos protegidos antes de chamar a função. |
| art/crossing | `riverCrossing(s,g,{span})` gera a ponte suspensa, o rio, as margens e a barca. O meio vão local aceita valores de 2 a 4 e usa 3,145 por padrão. Para exportar os dois ângulos da referência 22, execute `node tools/v8/ponte.mjs`. |

O comando `node tools/v8/abrir.mjs` inicia ou reutiliza o estúdio em 127.0.0.1, porta 5173. Use `--sem-navegador` para iniciar apenas o servidor.

## Árvores e biblioteca de objetos

As opções da [biblioteca 3D](http://127.0.0.1:5173/preview/biblioteca-v8.html) podem ser copiadas diretamente para o storyboard. A lista de modelos foi testada com 1.296 IDs únicos. A [ficha da revisão](../../benchmarks/biblioteca/LEIA-ME.md) distingue geometria nova, acabamento de material e modelos preservados.

```js
import {shot,storyboard} from './engine/v8/director.js'
const praca=shot(4,'Florada').lighting('dia')
  .model('jardim','pisoJardim',[0,0,0])
  .model('florida','ipeDourado',[-1,0,-1],{height:4.3,seed:9,vento:true})
  .object('pomar','laranjeira',[1.6,0,-2],{params:{estagio:1,variacao:2,vento:true}})
  .orbit([0,2,-1],10,.56,-12,12,57)
const projeto=storyboard('Praça',praca)
```

### Parâmetros de criação

- Use `height` em metros e `seed` para repetir a forma. `leaf`, `trunk` e `fruit` aceitam cores do Three.js. `fruit:null` desliga os frutos de pomar. `layers` controla a densidade de ramos das coníferas. O estilo de copa pertence à espécie.
- As espécies clássicas preservam `escala`, `variacao`, `estagio` e `vento`. O crescimento é controlado por `setProgress` dentro de 0 a 1. A segunda malha das espécies sazonais aparece em 0,85. `updateScenery` usa o tempo absoluto em segundos. `params.arte8:false` preserva o desenho antigo do objeto clássico. As espécies sem substituto usam o gerador anterior.
- No catálogo nativo, escolha `ipeDourado`, `flamboyant`, `quaresmeira`, `manacaDaSerra`, `mangueiraDeQuintal`, `pinheiroDaSerra` ou `coqueiroDaOrla`. A opção `vento:true` ativa o balanço da árvore inteira. Com a API direta, chame a função retornada por `s.finish()` a cada amostra de tempo.

### Referência dos módulos

| Módulo | Responsabilidade |
| --- | --- |
| `art/botany.js` | `plant(s,parent,opções)` monta a geometria normalizada e retorna o grupo com origem no solo. `treeAsset(s,g,id,p)` adapta IDs clássicos e devolve falso para tipos sem substituição. `streetTree(s,g,x,y,z,h,tom,espécie)` escolhe uma das 17 sementes por coordenada e acrescenta uma rotação. `forestGeometry(ctx,espécie,semente)` fornece a malha adulta em metros para instâncias de `plantar`. `treeIds` e `nursery` expõem os IDs antigos e as fábricas novas. |
| `art/grove.js` | `random` cria a sequência determinística. `offset` desloca por ângulo, raio e altura. `lerp` interpola posições e `dye` mistura pigmentos lineares. `CrownMesh` acumula vértices, cor e índices. `vertex` adiciona um vértice, `bridge` une anéis, `limb` cria o ramo afilado, `cluster` cria o volume facetado, `blade` dobra uma folha e `geometry` entrega a malha ou nulo se estiver vazia. |
| `art/broadleaf.js` e `art/evergreen.js` | `broadleaf` distribui ramos e folhas pelo perfil da espécie. `palmTree` gera palmas e cocos. Ambas escrevem a porção sazonal em uma malha distinta. `conifer` organiza os ramos em espiral. Adicione espécies em `speciesData` e o perfil em `habits`, `palms` ou `pines`. Registre também o ID clássico ou a fábrica em `nursery`. |
| `art/horizon.js` e `art/undergrowth.js` | `distantGrove` distribui instâncias num anel. `hillTrees` recebe posições e escalas nas encostas. `skylineTemplate` entrega a geometria para o anel tingido pela névoa. `undergrowth(g,plaza)` acrescenta folhas caídas, grama, flores e arbustos com o recuo da praça ou do jardim. |
| `art/pantry.js`, `art/signage.js`, `art/streets.js` | `product(s,g,id,opções)` monta o produto. `pantry` e `streetFurniture` registram produtos, mobiliário e ambientes. `printMark(s,parent,texto,cor,x,y,z,largura,altura)` reutiliza a textura de cada composição de texto no mesmo estúdio, com a fonte da engine e medição da largura. |
| `assets/scenery/finish8.js` | `finishScenery(raiz,id,categoria,modelo)` aplica perfis aos materiais compatíveis sem alterar o material original. A contagem de alterações fica em `raiz.userData.art8`. |

As geometrias de árvore são compartilhadas apenas dentro do estúdio ou contexto de plantio. Evite modificar diretamente os buffers compartilhados de uma instância. Use novos parâmetros ao gerar outra forma e descarte a raiz da cena com `descartar` ao concluir a sequência.

## Vila, escadas e travessia

Use um bloco por cena em storyboards de versão 8. [Exemplo dos dois planos e tempos de contato](../../benchmarks/producao/eventos.json). Unidades em metros e segundos.

```json
{"v8":{"set":[{"model":"fishingVillage","id":"porto","variant":0,"solid":true,"interior":true,"open":["mar1"],"balconyOpen":["mar1"],"climb":{"address":"mar1","preset":"turista_mochileira","duration":6.38,"start":0.24}}]}}
```

Em uma tomada de 7 s, a personagem sobe ao segundo piso. Para descer use `down: true`. As opções de abertura e interior aceitam booleanos ou listas de endereços. `scene.houses8.get("porto")` lista as casas geradas. A variante 0 tem mar0, mar1, mar2, mar4, alto1 e alto3. A variante 1 tem mar0, mar2, mar3, mar4, alto1, alto2 e alto3. Escolha um sobrado mobiliado para a escada. A escala corporal do percurso na escada vai de 1 a 1,15. A escala e a rotação da vila se aplicam também aos volumes sólidos.

```json
{"v8":{"city":{"cinematic":true,"traffic":true,"seed":314,"crossing":{"request":0.35,"x":11.337,"walk":4.65,"preset":"turista_mochileira"}}}}
```

Sugestão de duração de 10 s. A posição x aceita 4.665, 11.337, 20.66 ou 27.33. `request` marca o pedido local. A caminhada começa 2,28 s depois e dura `walk` segundos, com mínimo de 3,2. Deixe tempo para a retomada dos carros. `scene.crossing8` contém o plano calculado. O trânsito depende das rotas da avenida e do ciclo programado.

| Módulo | Interface e uso |
|---|---|
| art/village.js | `fishingVillage` constrói as casas. `villageWalls(id,at,yaw,scale,houses)` usa as mesmas posições na física. A porta aberta ou fechada é uma escolha na criação da cena. |
| gait.js | `stepsActor(s,g,options)` recebe o ponto de apoio por índice e resolve pernas e pés. `climbHouse(s,g,house,options)` cria a rota nos degraus. `crossStreet(s,stage,plan,options,walls)` acrescenta o ator e seu volume móvel. |
| art/crosswalk.js | `crossingPlan(duration,phase,options)` prepara velocidades e posições a 120 Hz. Reutilize o plano para obter amostras fora de ordem. |
| footfalls.js | `footfalls(start,duration,steps)` devolve os apoios alternados e o último contato. `sceneFootsteps(scene,add)` soma o início da cena ao tempo local. O áudio automático aceita `audio:false`, `stepVolume` de 0 a 1 e `signal:false` para silenciar o sinal da faixa. Configure esses parâmetros dentro de climb ou crossing. Quando sons.auto é falso a lista de sons é manual. |
| art/wildlife.js e art/fixtures.js | Use `makeScenery(id)` com versão 8 e `updateScenery(obj,t)` para avaliar a pose. A [folha](../../benchmarks/producao/modelos.png) mostra os dez identificadores. Libere a raiz com `descartar` ao encerrar. |

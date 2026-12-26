# Progresso da conclusão da LPMM V8

Fechado em 22/12/2026. Todo número abaixo vem de teste, medida ou crítica rodada nesta máquina, com o arquivo de prova ao lado.

## 0. Versão 8.1.0 · 23/12/2026

Fechou:
- [x] Objetos novos ou refeitos por família, gente, atuação, contatos, câmera automática, luz de noite, chuva e neve, efeitos, som, legenda, fundo e gramado (lista no `CHANGELOG.md`).
- [x] Suíte da V8 entre 04:25 e 04:49, com os consertos das 4h: 53 passaram de primeira e 3 reprovaram (duas de tamanho, uma da fila); os reprovados passaram depois do conserto. 36 testes foram repetidos com os 123 modelos ligados (`agentes/suite-0425.log`, `suite-l2.log`, `suite-l2b.log`, `suite-l2c.log`).
- [x] Modelos comparados com os antigos: toda a lista V8, 0 falha. Nos 123 novos, 0 piscada e 0 face do avesso.

Aberto:
- [x] `npm run check` às 04:39: 1 aviso, o cronômetro da física da V5 (212 ms contra 200) com outros testes rodando junto. Sozinho, três vezes: 65, 74 e 85 ms, passa.
- [ ] Filme do elevador: na cena 2 um figurante ao longe atravessa a cidade; na cena 4 a etiqueta cobre 30% da cabine; na cena 2 os cabos aparecem pouco.
- [ ] Nota 4 do crítico: não atingida. Filme do elevador: 3,5 no rascunho e 3,3 no final, com dois críticos diferentes (pranchas em `benchmarks/conclusao/elevador`). Fracos: enquadramento (2,9) e movimento (2,75).
- [ ] Tempo de render: 12 a 13 min para 50 s de filme, com outros trabalhos rodando junto. O ganho anotado é só de cerca de 2%.
- [x] Animais no modelo novo: ovelha, cabra, boi, touro, zebra, coelho, dálmata e três peixes. Andar e nadar vistos só nos testes, não em vídeo.
- [ ] 204 dos 1.233 objetos da biblioteca ainda fora da lista de modelos V8 (1.029 dentro). Alguns já são trocados por outro caminho, como as casas.

As seções 1 a 8 são o retrato de 22/12, antes da 8.1.

## 1. Resumo

- Suíte da V8: **29 de 29**, sem falhas e sem depender de vídeo externo (`benchmarks/logs/v8-final.log`).
- Versões antigas: **50 de 50** (`benchmarks/logs/legado/manha/resumo.txt`).
- Requisitos atendidos: **92,3%** com os pesos da seção 3 (era 76,6%; meta 95%).
- Nota visual do crítico independente: filme **3,65** e estudos **3,70** de 5. **A meta de 4 não foi atingida.**
- Biblioteca: **792** de 1.233 itens com modelo próprio (eram 94 no começo e 553 à meia-noite).

Como reproduzir, na raiz do kit:

```powershell
npm.cmd run testes:v8
node --expose-gc tools/v8/auditar-biblioteca.mjs 8
node tools/v8/atlas.mjs
node tools/v8/cintilacao.mjs cidade
npm.cmd run profundidade:v8
node tools/v8/encomenda.mjs
node tools/video.mjs projects/encomenda-v8 --trabalhadores 1
node tools/v8/pranchas.mjs projects/encomenda-v8 --saida benchmarks/conclusao/critica/encomenda-5
node tools/v8/estudos.mjs
node tools/video.mjs projects/estudos-v8 --trabalhadores 1
node tools/v8/medir.mjs depois
```

## 2. Requisitos

### 1. Testes, renders e compatibilidade

| Requisito | Situação | Prova |
|---|---|---|
| Testes de engine rodam sem mídia | feito | `benchmarks/logs/v8-final.log`: 29 ok, 0 falhas, 0 mídia ausente |
| Falha de código separada de mídia ausente | feito | `tools/v8/testes.mjs` (lista `midia`) |
| Renders necessários refeitos em Rust | feito | `projects/encomenda-v8/versoes/v4/`, `projects/estudos-v8/versoes/v4/`, `projects/tampa-redonda/render/` |
| Storyboards antigos e comandos preservados | feito | `benchmarks/logs/legado/manha/resumo.txt`: 50 de 50 |
| Legendas, capa, folha e MP4 1080×1920 | feito | mesmas pastas de versão |

### 2. Biblioteca de 1.233 itens

| Requisito | Situação | Prova |
|---|---|---|
| Auditoria de partida conferida (1.233 / 94 / 1.139) | feito | `benchmarks/conclusao/auditoria-antes/cobertura.json` |
| Restantes remodelados por famílias | parcial | `benchmarks/biblioteca/cobertura.json`: 792 com modelo próprio; 441 seguem com a forma antiga e materiais novos |
| Modelos remodelados testados (medida, base, pivô, parâmetros, variantes, animação, determinismo) | feito | `remodelagem:1/2` e `2/2` na suíte. É contrato geométrico, não aprovação visual |
| UV dos modelos novos verificada | feito | `tests/v8/remodelagem.mjs` |
| Colisores dos modelos novos verificados | feito | `tests/v8/remodelagem.mjs` |
| Atlas antes e depois | feito | `benchmarks/conclusao/atlas-antes/`, `atlas-depois/` e as folhas lado a lado `benchmarks/biblioteca/antes-e-depois.jpg`, `-2.jpg` e `-3.jpg` |
| Variações diferenciadas de modelos novos | feito | `benchmarks/biblioteca/cobertura.json` |

### 3. Interiores, cenário e câmera

| Requisito | Situação | Prova |
|---|---|---|
| Andares das torres acessíveis | feito | `tests/v8/torres.mjs`: 8 torres, 34 andares |
| Portas e escadas utilizáveis | feito | `tests/v8/torres.mjs`, `escada.mjs`, `moradias.mjs` |
| Móveis utilizáveis | feito | `tests/v8/assentos.mjs`; foto `benchmarks/conclusao/torres-sentados.png` |
| Casas distantes revisadas | feito | `engine/v8/art/fachada.js` e telhas de verdade em `assets/scenery/kit.js`, por foto |
| Árvores revisadas | feito | `tests/v8/biblioteca.mjs` e `benchmarks/biblioteca/LEIA-ME.md` |
| Produtos revisados | feito | folhas de antes e depois |
| Vitrines revisadas | feito | `engine/v8/art/loja.js`, por foto |
| Piscinas | feito | `tests/v8/cinema.mjs` |
| Cercas revisadas | feito | `engine/v8/art/arrimo.js`, por foto |
| Ladeiras revisadas | feito | `engine/v8/art/arrimo.js`, por foto |
| Túneis revisados | feito | `tests/v8/systems.mjs` e cena 8 do filme |
| Barcos | feito | `tests/v8/veleiro.mjs`, `frota-dinamica.mjs` |
| Cristo sem apoios nos braços | feito | `tests/v8/cinema.mjs` |
| Sem cintilação de texturas | parcial | `benchmarks/conclusao/cintilacao-cidade.json`: de 143 para 78 pares. Os visíveis (placas, letras, vigas) foram separados; restam juntas internas do túnel, fundos encostados no chão e peças de poucos milímetros. Nos modelos avulsos, de 2.214 para 134; restam faixas de céu quase da mesma cor |
| Letras vetoriais, sem pixelado | feito | `engine/v8/art/alphabet.js`, `tests/v8/biblioteca.mjs` |
| Câmera em movimento inspecionada | feito | `tests/v8/profundidade.mjs` no código final: câmera andando 1 mm por quadro, 3 pontos de vista, nenhuma oscilação repetida; `piscadas` limpo no filme |

### 4. Contato e interações

| Requisito | Situação | Prova |
|---|---|---|
| Mãos, dedos, pés e assentos em alturas e objetos diferentes | feito | `tests/v8/contatos.mjs`, `assentos.mjs` |
| Acessórios nos 201 personagens | feito | `tests/v8/contatos.mjs` |
| Interações no storyboard | feito | `engine/v8/director.js` (`contact`, `pickup`), `docs/API-V8.md` §2 |
| Interações em personagens livres | feito | `tests/v8/contatos.mjs`, personagens comuns do storyboard |
| Pega das caixas | feito | `tests/v8/contatos.mjs`: 10.050 pegas |
| Acesso aos veículos | feito | `tests/v8/contatos.mjs`: 16 veículos; porta do caminhão alargada em `engine/v8/fleet.js`, conferida por foto |

### 5. Frota e colisões

| Requisito | Situação | Prova |
|---|---|---|
| Curvas, rampas e frenagem | feito | `tests/v8/frota-dinamica.mjs`: 1.456 curvas, 1.296 rampas, 16 frenagens |
| Colisões laterais e rodas | feito | mesmo teste: 39 batidas |
| Portas em declive e em movimento | feito | mesmo teste: 1.614 amostras |
| Passageiros no impacto | feito | `tests/v8/contatos.mjs`, `benchmarks/physics.json` |
| Aeronaves e embarcações contra obstáculos | feito | `tests/v8/aircraft.mjs`, `frota-dinamica.mjs` |
| Malha real, CCD, vários FPS e saltos de tempo | feito | `tests/v8/frota-dinamica.mjs`, `frota-ccd.mjs` |
| Dez cenários de colisão | feito | `benchmarks/physics.json`: 13 cenários, 78/78 |

### 6. Medidas e qualidade técnica

| Requisito | Situação | Prova |
|---|---|---|
| RAM e VRAM antes e depois | feito | `benchmarks/conclusao/medida-antes.json`, `medida-depois.json` |
| Desenhos, triângulos e tempo de quadro | feito | mesmos arquivos |
| Áudio e exportação | feito | mesmos arquivos |
| Determinismo | feito | `tests/v8/remodelagem.mjs`, `frota-dinamica.mjs` |
| Materiais, sombras, luz, câmera, efeitos, trilha e sincronismo validados no resultado | parcial | luz 4,03 e 4,00 no crítico, `piscadas` limpo no filme, sincronismo em `tests/v8/narrative.mjs`; enquadramento e movimento seguem abaixo da meta |

### 7. Demonstração, estudos e crítica

| Requisito | Situação | Prova |
|---|---|---|
| Demonstração original da cidade, completa e aprovada | parcial | `projects/encomenda-v8/versoes/v4/video.mp4`: completa (17 cenas, 61,6 s), nota 3,65, abaixo da meta 4 |
| 25 estudos autorais avaliados | feito | `projects/estudos-v8/versoes/v4/video.mp4` e `benchmarks/conclusao/critica/estudos-4/notas.json` |
| Crítico independente, somente leitura | feito | Claude Haiku, esforço baixo; `benchmarks/conclusao/critica/` |
| Limite de tentativas configurável | feito | `tools/v8/revisar.py` (`LPMM_TENTATIVAS`), três rodadas usadas |
| Versões preservadas | feito | `projects/*/versoes/v1` a `v4` |
| Comparar, corrigir e renderizar de novo | feito | seção 4 |

### 8. Entrega e metas

| Requisito | Situação | Prova |
|---|---|---|
| Código e documentação das APIs | feito | `engine/v8/`, `docs/API-V8.md` |
| Resultados reproduzíveis | feito | comandos da seção 1 |
| Vídeos novos (demonstração e estudos) | feito | filme v4, estudos v4 e `projects/tampa-redonda` |
| Meta visual 4/5 | não feito | 3,65 e 3,70 |
| Meta de 95% dos requisitos | não feito | seção 3 |
| Critérios e pesos explícitos | feito | `tests/v8/dados/criterios-visuais.json` e seção 3 |
| Falas completas dos 9 vídeos sem áudio | depende de mídia externa | `benchmarks/referencias/README.md` |

## 3. Conta do percentual

O pedido exige pesos explícitos, mas não os define. Adotado: 12,5 para cada uma das oito prioridades. Feito vale 1, parcial 0,5, não feito 0. Item que depende de mídia externa fica fora da conta.

| Prioridade | Peso | Feito | Parcial | Não feito | Mídia | Atendimento |
|---|---:|---:|---:|---:|---:|---:|
| 1. Testes, renders e compatibilidade | 12,5 | 5 | 0 | 0 | 0 | 100,0% |
| 2. Biblioteca de 1.233 itens | 12,5 | 6 | 1 | 0 | 0 | 92,9% |
| 3. Interiores, cenário e câmera | 12,5 | 15 | 1 | 0 | 0 | 96,9% |
| 4. Contato e interações | 12,5 | 6 | 0 | 0 | 0 | 100,0% |
| 5. Frota e colisões | 12,5 | 7 | 0 | 0 | 0 | 100,0% |
| 6. Medidas e qualidade técnica | 12,5 | 4 | 1 | 0 | 0 | 90,0% |
| 7. Demonstração, estudos e crítica | 12,5 | 5 | 1 | 0 | 0 | 91,7% |
| 8. Entrega e metas | 12,5 | 4 | 0 | 2 | 1 | 66,7% |

Total ponderado: **92,3%**.

## 4. Notas do crítico

Escala e pesos em `tests/v8/dados/criterios-visuais.json`. O crítico vê quatro quadros por cena e oscila perto de 0,3 entre rodadas iguais: a subida de 3,56 para 3,65 pode ser só isso; a de 3,04 para 3,65, não.

| Obra e rodada | Média | Ideia | Enquadr. | Modelagem | Movimento | Luz | Legenda | Cenas na meta |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Filme 1 | 3,04 | 2,97 | 2,62 | 3,12 | 2,65 | 3,85 | 3,68 | 0/17 |
| Filme 2 (vídeo v3) | 3,56 | 3,71 | 3,35 | 3,68 | 3,00 | 3,97 | 3,82 | 0/17 |
| Filme 3 (vídeo v4) | 3,65 | 4,12 | 3,35 | 3,47 | 3,32 | 4,03 | 3,56 | 0/17 |
| Estudos 1 (vídeo v3) | 3,45 | 3,64 | 3,14 | 3,36 | 3,36 | 3,78 | 3,56 | 0/25 |
| Estudos 2 (vídeo v4) | 3,70 | 3,88 | 3,50 | 3,56 | 3,42 | 4,00 | 4,02 | 2/25 |
| Tampa redonda | 3,32 | 3,70 | 3,20 | 3,00 | 2,75 | 3,50 | 3,95 | 0/10 |

## 5. Medidas antes e depois

`medida-antes.json` (cópia `backup-LPMM-v8-antes-conclusao`) e `medida-depois.json` (código final), medidos em seguida, com o mesmo renderizador. Filme curto de 6 s com três cenas: cidade, objetos e rua com gente.

| Medida | Antes | Depois |
|---|---:|---:|
| Desenhos (cenas 1 / 2 / 3) | 2.113 / 116 / 468 | 2.407 / 98 / 477 |
| Triângulos (1 / 2 / 3) | 4.264.937 / 205.223 / 205.250 | 5.245.275 / 284.721 / 249.260 |
| Quadro mediano, ms (1 / 2 / 3) | 0,23 / 0,25 / 4,74 | 0,24 / 0,25 / 0,58 |
| Montagem, ms (1 / 2 / 3) | 3.688 / 4.367 / 956 | 6.595 / 5.438 / 1.366 |
| Render completo, s | 79,1 | 106,8 |
| Exportar / desenhar, s | 29,9 / 31,8 | 48,8 / 37,8 |
| RAM de pico do renderizador, MB | 1.461 | 1.690 |
| RAM de pico do node, MB | 1.231 | 1.507 |
| Memória de vídeo de pico, MB | 1.157 | 1.311 |
| MP4, bytes | 6.389.440 | 8.493.339 |
| Áudio, LUFS / pico dBTP | -13,8 / -1,8 | -13,8 / -1,8 |

O detalhe tem preço: o render deste filme curto ficou 35% mais lento. Perto de 7 s são as texturas de superfície, geradas uma vez por vídeo; o resto acompanha os triângulos a mais. A cena de rua com gente ficou mais leve por quadro.

## 6. Lacunas que dependem de mídia externa

Os vídeos 01, 04, 06, 12, 15, 17, 18, 20 e 24 não têm faixa de áudio: só há leitura parcial de legendas (`benchmarks/referencias/README.md`). Falas e tempos desses nove não podem ser validados sem as faixas completas.

## 7. O que a madrugada de 22/12 mudou na engine

- **Modelos com forma própria:** `engine/v8/art/` ganhou `cotidiano` (43), `cenario` (31), `trabalho` (18), `mobilia` (13), `canteiro` (13), `viagem` (11) e `energia` (8), além de `rua`, `loja`, `tampa`, `arrimo`, `fachada`, `comercio`, `mar` e `maquinas`.
- **Detalhe automático:** toda cena V8 fora da cidade ganha entorno próprio, sem atravessar o palco (`engine/v8/ocupacao.js`).
- **Telhado:** telhas facetadas de verdade em casa, sobrado, chalé e bairro.
- **Sombra:** o filtro que deixava manchas em parede lisa foi corrigido no renderizador Rust.
- **Legenda:** a 75% da altura e, sem locução, quatro palavras por vez.
- **Skills:** `lpmm` (criar vídeos e aprender a cada um) e `uso-claude` (ver o uso e pausar em 95%).

## 8. Falhas conhecidas e próxima ação

- Meta visual 4/5 não atingida. Pontos fracos: enquadramento (3,35 e 3,50) e movimento (3,32 e 3,42).
- 441 itens da biblioteca seguem com a forma antiga. Os mais pobres foram refeitos; a maior parte dos outros já tinha boa forma.
- Os modelos de `viagem`, `mobilia`, `canteiro` e `energia` entraram depois do filme v4 e dos estudos v4. Aparecem no próximo vídeo.
- `piscadas` acusa 53 s e 83 s nos estudos: são o clarão do raio e o tremor do choque, conferidos quadro a quadro.
- O crítico aponta defeitos que a foto em tamanho real nem sempre confirma. Conferir antes de corrigir.
- O entregador senta com a mochila nas costas e ela entra no encosto do banco do caminhão.
- O detalhe novo custa tempo: veja a seção 5.

**Próxima ação:** usar a skill `lpmm` num vídeo novo, com a ação maior no quadro e uma virada por cena, e tentar passar de 4.

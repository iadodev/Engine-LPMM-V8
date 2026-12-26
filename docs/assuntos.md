# Assuntos: o que funciona e com que peças contar

Tirado dos 25 vídeos de treino, lidos e vistos inteiros em 22/12/2026. Aqui ficam os padrões, nas nossas palavras. **Nunca copie frase, piada ou roteiro deles.** Fato que entrar no vídeo precisa de fonte em `ideia.md`: esta página serve para achar o caminho, não para citar.

## O que os 25 têm em comum

1. **Todo mundo já viu a coisa, ninguém viu por dentro.** Cinco são aparelhos de casa, dez são obras, seis são da cidade (rua, metrô, ponte, barragem, elevador, para-raios) e quatro são de movimento (motor, avião, paraquedas, bungee).
2. **Há um inimigo só, e ele aparece na tela:** água, gravidade, calor, vento, raio ou ladrão. Cada peça nova existe para segurar esse inimigo.
3. **A primeira tentativa é a mais ingênua possível:** barro empilhado, corda comum, porta sem tranca. Ela funciona por dois segundos e depois dá errado de um jeito engraçado.
4. **Cada conserto cria o problema seguinte.** Ninguém escolhe a ordem das peças: ela sai sozinha da corrente.
5. **O nome vem depois da função.** Primeiro a peça trabalha, depois a etiqueta diz como ela se chama.

Assunto que não serve: conceito sem objeto (juros, ansiedade), coisa sem inimigo visível, ou objeto que não dá para abrir.

## Os 25, em corrente

| Assunto | Inimigo | Corrente (cada → é um problema que o conserto anterior criou) | Na engine |
|---|---|---|---|
| Fechadura | ladrão | porta encosta → trinco → cartão abre → lingueta → chave simples é copiada → pinos | `cilindro`, `fechadura` |
| Micro-ondas | calor desigual | onda agita a água → vaza → grade de metal → pontos frios → prato que gira → porta aberta → travas | `magnetron`, `microondas`, `lasanha` |
| Geladeira | calor | gelo derrete → fluido que evapora → precisa apertar → compressor → precisa soltar o calor → serpentina → frio foge → isolamento e borracha → vira gelo → degelo | `condensador`, `compressor`, `geladeira` |
| Ar-condicionado | calor | gelo no balde → fluido → compressor → joga o calor fora → válvula → pinga água → dreno | `compressor`, `ar` |
| Lâmpada | o próprio calor | fio queima no ar → bulbo sem ar → metal evapora → gás → gasta em calor → LED azul → pó amarelo | `lampada_filamento`, `led_chip`, `lampada` |
| Muro de arrimo | terra e água | bloco tomba → ferro → escorrega → dente no chão → água empurra → furos e dreno → trinca → junta | `armadura`, `arrimo` |
| Casa | água e peso | parede afunda → fundação → umidade sobe → impermeabilização → vão da janela trinca → verga → chuva → telhado | `armadura`, `tesoura_telhado`, `casa` |
| Telhado | chuva e vento | laje empoça → inclina → telha escorrega → ripa e caibro → peso abre a parede → tesoura → encontro das águas → cumeeira → pé da parede molha → calha | `tesoura_telhado`, `calha`, `telhado` |
| Casa na encosta | morro que desce | corte desaba → pilotis → solo fraco → estaca → chuva → canaleta → barranco → grampo e concreto jogado | `estacas`, `guarda_corpo`, `encosta` |
| Sacada | gravidade | laje quebra na raiz → ferro em cima → alguém cai → guarda-corpo → empoça → caimento → escorre na parede → pingadeira | `guarda_corpo`, `armadura`, `sacada` |
| Arranha-céu | peso e vento | tijolo esmaga → pilar e viga → afunda → estacas → balança → bola pendurada → calor → fachada de vidro | `amortecedor_massa`, `estacas`, `torre` |
| Grua | gravidade | corda na mão → roldana → cansa → guincho → solta → freio → não alcança → lança → tomba → contrapeso → prédio cresce → gaiola que sobe | `guincho`, `moitao`, `grua` |
| Mirante de vidro | gravidade e medo | tábua tomba → contrapeso → vidro comum quebra → temperado → ainda cai → laminado → calor → junta | `vidro_laminado`, `guarda_corpo`, `mirante` |
| Estádio | chuva e sombra | lama → dreno → torcida no sol → cobertura em balanço → grama no escuro → lâmpadas → noite → refletores → saída lenta → túneis largos | `refletor_estadio`, `gol`, `placar`, `estadio` |
| Estufa | calor e praga | plástico esquenta → janela no teto → vento → travamento → sede → gotejo → praga → tela | `gotejamento`, `estufa` |
| Elevador | queda | corda arrebenta → vários cabos → motor sofre → contrapeso → balança → guias → corre demais → limitador e freio → porta abre no vazio → trava | `limitador`, `guincho`, `elevador` |
| Metrô | terra | vala fecha a rua → tatuzão → teto cai → anéis → fumaça → eletricidade no trilho → alguém cai → portas | `tuneladora`, `porta_plataforma`, `metro` |
| Ponte | gravidade e calor | tábua verga → pilar → rio leva → estaca → navio não passa → cabos → vento → treliça → calor → dentes de aço | `junta_dilatacao`, `estacas`, `ponte` |
| Barragem | água | terra vaza → concreto pesado → passa por baixo → cortina e drenos → enche → vertedouro → cava o pé → bacia → peixe preso → elevador de peixe | `comporta`, `barragem` |
| Rua | água e peso | barro atola → pedra → lama sobe → manta → poeira → asfalto → empoça → meio abaulado → alaga → guia, bueiro e galeria | `boca_de_lobo`, `rolo_compressor`, `rua` |
| Para-raios | raio | árvore atrai → haste no alto → queima a casa → cabo de descida → não some → haste na terra → TV queima → protetor no quadro | `para_raios`, `quadro_dps`, `raio` |
| Motor | explosão | explode solto → cilindro → só empurra → biela e virabrequim → fumaça fica → válvulas → fora de hora → comando → esquenta → radiador | `vela`, `bico_injetor`, `radiador`, `motor` |
| Avião | gravidade e ar | asa reta → perfil → falta força → motor → gira sozinho → cauda → pousa rápido → flaps → bate → trem de pouso → não para → freio aerodinâmico | `trem_pouso`, `biruta`, `aviao` |
| Paraquedas | queda | lençol → linhas → balança → furo no alto → não dirige → asa de células → abre forte → anel que desce → falha → reserva | `mochila_paraquedas`, `velame`, `biruta`, `paraquedas` |
| Bungee | tranco | corda dura → elástico → pé escapa → tornozeleira → uma falha basta → cadeirinha → fica pendurado → guincho | `mosquetao`, `guincho`, `elastico`, `bungee` |

## Temas da mesma família, com a peça já pronta

Cada um tem inimigo visível, erro engraçado e peça que abre. Pesquise os fatos antes.

| Pergunta do vídeo | Peça principal |
|---|---|
| Por que a chave errada entra e não gira? | `cilindro` |
| Por que o elevador não despenca quando o cabo falha? | `limitador` |
| Por que alguns prédios guardam uma bola gigante no alto? | `amortecedor_massa` |
| Por que a ponte tem dentes de ferro no asfalto? | `junta_dilatacao` |
| Como o tatuzão cava sem derrubar a rua? | `tuneladora` |
| Para onde vai a água da rua quando chove? | `boca_de_lobo` |
| O que o avião faz no segundo em que a roda toca o chão? | `trem_pouso` |
| Por que o LED branco nasce azul? | `led_chip` |
| Para que serve aquela biruta listrada? | `biruta` |
| Por que o vidro do mirante trinca e ninguém cai? | `vidro_laminado` |

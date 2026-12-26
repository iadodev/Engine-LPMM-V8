# Voo, colisões e câmera na LPMM V8

[Revisão da vila e do guincho](../../benchmarks/vila/README.md) · [Filme](../../projects/entrega-no-farol/render/video.mp4) · [Roteiro completo](../../projects/entrega-no-farol/storyboard.json) · [Exemplo de geração](../../tools/v8/farol.mjs) · [Biblioteca 3D](http://127.0.0.1:5173/preview/biblioteca-v8.html#helicopter)

## Plano com câmera de acompanhamento

O plano abaixo usa metros, segundos e radianos nos controles. A proa local aponta para +X. O campo `angle` do objeto segue a convenção do storyboard em graus. O helicóptero começa a subir e depois inclina o disco para avançar.

```js
import {shot,storyboard} from './engine/v8/director.js'
const take=shot(4,'O voo começa na vertical')
  .model('resgate','helicopter',[0,12,0],{
    solid:true,flight:{clearance:10,controls:[
      {time:0,collective:1.16},
      {time:1.6,collective:.97,cyclic:.17,yawRate:.16}
    ]}
  })
  .sound('rotor',0,.26).sound('rotor',1.87,.23)
  .build()
take.camera={tipo:'fixa',seguir8:'resgate',pos:[8,6,25],olha:[0,0,0],fov:51,antiParede:false}
const filme=storyboard('Voo',take)
```

`camera.seguir8` soma a posição mundial corrigida do veículo à posição e ao alvo da câmera. Os deslocamentos seguem os eixos do mundo. Também funciona com as chaves de `gancho8.camera` e o cupê. Evite aplicar outro modo de seguimento ao mesmo tempo. Para reproduzir o plano após um salto na timeline, o motor consulta a trajetória pré-calculada.

## Modelos e controles

- `seaplane` mantém o modo antigo com speed, climb e bank. O campo flight ou solid aciona a trajetória calculada. A opção airflow liga as setas à marca ar.
- `turboprop` usa dois motores. cargo escolhe entre janelas de passageiros e porta de carga. gear mantém as rodas expostas. retract indica o início da retração, em segundos. Sem ambas as opções o trem permanece recolhido.
- `helicopter` usa coletivo, comando cíclico, inclinação e guinada. flow aciona as setas na marca empurram. hoist aceita start, end e drop. A extensão é medida desde o guincho até a junção das cintas. As marcas baixar e cabo substituem início e fim. A caixa responde à gravidade e à extensão máxima do cabo. deck informa a altura do piso relativa ao helicóptero na pose inicial. wind aceita as acelerações em X e Z. [Exemplo e limites](../../benchmarks/vila/README.md).
- `lighthouse`, `ocean` e `pizzaDelivery` constroem o cenário, o arquipélago e a embalagem animada. As marcas pizza e quente comandam a abertura e o vapor. O objeto legado pizza continua disponível.
- `fixedWing` e `rotorcraft`, em aerodynamics.js, devolvem uma função de amostragem a 240 Hz. A primeira chave tem time igual a zero. Cada chave fornece um novo conjunto de comandos, com valores padrão para os omitidos. Para asa fixa há throttle de 0 a 1, alpha de −0,3 a 0,6 e bank de −1,2 a 1,2. Para helicóptero há collective de 0 a 1,65, cyclic de −0,47 a 0,47, bank de −0,63 a 0,63 e yawRate de −1,3 a 1,3 rad/s. O coletivo unitário mantém o voo pairado nivelado.
- `pilot`, em pilot.js, liga a trajetória à hierarquia visual. `aircraftPose` aplica a posição e a atitude. A duração do plano é fornecida por scene.js. Os modelos usam massa pontual, sustentação e arrasto aproximados. O movimento de queda sem vento é uma ilustração.

## Contatos e limites

`clearance` limita a descida em relação à origem do modelo. `solid:true` liga a trajetória ao solucionador de colisões do cenário. O centro é calculado separadamente do pivô da malha. O volume de proteção inclui uma margem para hélices e para as atitudes durante o plano. Uma caixa manual precisa envolver esse volume. O solucionador corrige a translação e mantém a atitude prescrita. Contatos podem ocorrer antes de chegar à malha. O modelo ainda não calcula deformação, torque de impacto, flutuação hidrodinâmica ou reação do peso da carga sobre a aeronave. As ilhas distantes são cenografia.

## Verificação

- `npm run farol:v8` gera a prévia. `npm run farol:v8 -- --filme` gera o vídeo vertical. O gerador sobrescreve o storyboard deste exemplo. Guarde adaptações em outro projeto.
- `node tools/v8/conferir-voo.mjs` prepara vídeo, SRT, capa e folha do projeto. Compara o pacote do filme com outra exportação e desenha um quadro no centro de cada plano para conferir a repetibilidade.
- `node tests/v8/aircraft.mjs` testa controles, colisões, distância da câmera, busca fora de ordem e amostras do curta. [Medições](../../benchmarks/voo/colisoes.json).
- `node tests/v8/aircraft-web.mjs` exercita o filtro de aeronaves, variantes e comando de animação da biblioteca no navegador local.

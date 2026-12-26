// V8 é a vida real: maior dimensão em metros dos objetos de mão e de mesa que nasciam com mais de 1,6 vez o tamanho.
import * as THREE from 'three';

export const TAMANHO_REAL = {
  // frutas, legumes e comida
  maca: .08, maca_verde: .08, laranja: .08, limao: .07, pera: .1, manga: .12, abacate: .12, coco: .2, cereja: .05, kiwi: .07, melao: .22,
  tomate: .07, cebola: .09, batata: .1, repolho: .22, alface: .25, pimentao: .11, beterraba: .12, ovo: .06, banana: .2, uva: .2, morango: .045,
  cenoura: .18, milho: .22, brocolis: .18, pepino: .22, berinjela: .22, bife: .18, frango_assado: .25, linguica: .18, hamburguer: .12,
  sanduiche: .15, sopa: .22, salada: .25, ovo_frito: .13, sorvete_casquinha: .18, pao_frances: .12, bolo: .25, rosquinha: .1, chocolate: .16,
  // bebidas e embalagens
  garrafa_agua: .26, lata_refri: .12, caixa_suco: .2, caixa_leite: .2, xicara_cafe: .1, copo_suco: .13, caixa_cereal: .26, lata_conserva: .11,
  pacote_biscoito: .22, pote_iogurte: .09, pacote_macarrao: .28, coco_aberto: .15,
  // louça e cozinha
  chaleira: .25, talheres: .22, jogo_copos: .25,
  // eletrônicos
  celular: .16, capinha_celular: .16, notebook: .36, camera: .14, relogio_inteligente: .25, chip: .05, multimetro: .18,
  // ferramentas, papelaria, higiene e remédios
  alicate: .2, chave_fenda: .22, chave_inglesa_obj: .25, parafusadeira: .25, trena: .2, chave_casa: .08, oculos_seguranca: .16,
  protetor_auricular: .2, capacete_seguranca: .3, livro: .25, papel_higienico: .14,
};

// escala 0,7 ou menos declarada pela cena já compensava o tamanho antigo (ver engine/cena.js); "tamanho" é medida pedida.
export function tamanhoReal(g, id, p, base, def) {
  if (!Object.hasOwn(TAMANHO_REAL, id) || p.tamanhoAntigo || p.tamanho !== base.tamanho) return;
  const caixa = new THREE.Box3().setFromObject(g, true), s = caixa.getSize(new THREE.Vector3());
  // escala pedida vale sobre o real (1 = real, como a biblioteca promete); sem pedido, o padrão é o próprio real
  const k = def.params?.escala && p.escala !== base.escala ? p.escala : 1;
  const f = TAMANHO_REAL[id] / (Math.max(s.x, s.y, s.z) / k);
  const r = new THREE.Group();
  r.scale.setScalar(f);
  r.position.y = -caixa.min.y * f;
  r.add(...g.children);
  g.add(r);
}

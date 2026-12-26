// Autoteste dos gestos da V7.4: em "guardar_no_bolso" a mão chega perto do quadril (do lado pedido) e em
// "proteger_cabeca" as duas mãos ficam na cabeça, com o corpo agachado e a sola no piso.
// Gesto curto na V7: a transição não come mais de 40% dele (nas versões antigas nada muda).
// Roda sozinho (node tests/v7/gestos74.mjs) ou por testarGestos74V7().
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { makePreset, playClip } from '../../assets/index.js';
import { suavizarTransicoes } from '../../engine/cena.js';

export function testarGestos74V7() {
  const falhas = []; const exige = (c, m) => { if (!c) falhas.push(m); };
  const em = (clip, t, params = {}) => {
    const ch = makePreset('mundinho'); playClip(ch, clip, t, { params, blink: false }); ch.root.updateMatrixWorld(true);
    const p = (j) => ch.joints[j].getWorldPosition(new THREE.Vector3());
    return { p, piso: new THREE.Box3().setFromObject(ch.root).min.y };
  };
  for (const [side, outra] of [['R', 'L'], ['L', 'R']]) {
    const { p } = em('guardar_no_bolso', 0.6, { side });
    const mao = p('hand' + side); const perna = p('leg' + side); const d = mao.distanceTo(perna);
    exige(d < 0.26 && mao.z > 0.12, `guardar_no_bolso ${side}: mão a ${d.toFixed(2)} m do quadril, ${mao.z.toFixed(2)} m à frente`);
    exige(Math.abs(p('forearm' + side).x) > Math.abs(mao.x) + 0.1, `guardar_no_bolso ${side}: cotovelo fechado, o gesto não se lê de frente`);
    exige(Math.abs(p('hand' + outra).x) > 0.1, `guardar_no_bolso ${side}: a outra mão atravessou o corpo`);
  }
  const pe = em('proteger_cabeca', 0).p('head').y; const { p, piso } = em('proteger_cabeca', 1);
  exige(p('head').y < pe - 0.2, `proteger_cabeca: quase não agacha (${(pe - p('head').y).toFixed(2)} m)`);
  exige(piso > -0.03 && piso < 0.03, `proteger_cabeca: sola a ${piso.toFixed(3)} m do piso`);
  for (const l of ['L', 'R']) exige(p('hand' + l).y > p('head').y, `proteger_cabeca: a mão ${l} não alcança a cabeça`);
  const fade = (versao, dura) => { const c = [[{ clip: 'guardar_no_bolso', start: 0, end: 1 }, { clip: 'guardar_no_bolso', start: 1, end: 1 + dura, params: { side: 'L' } }]]; suavizarTransicoes(c, versao); return c[0][1].fade; };
  exige(fade(7, 0.9) <= 0.361, `transição de ${fade(7, 0.9).toFixed(2)} s num gesto de 0,9 s`);
  exige(fade(7, 5) === fade(6, 5) && fade(6, 0.9) === fade(6, 5), 'a transição mudou em gesto longo ou em versão antiga');
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const falhas = testarGestos74V7();
  console.log(falhas.length ? `✗ ${falhas.join('\n✗ ')}` : '✓ gestos74');
  process.exit(falhas.length ? 1 : 0);
}

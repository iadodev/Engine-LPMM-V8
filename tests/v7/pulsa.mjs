// Autoteste: "anim.pulsa" como número ou { amp, freq } dá escala finita (o objeto não some).
// Roda sozinho (node tests/v7/pulsa.mjs, sai ≠ 0 se falhar) ou por testarPulsa().
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { construirCena, atualizarCena } from '../../engine/cena.js';

export function testarPulsa() {
  const falhas = [];
  for (const [pulsa, esperado] of [[0.05, (t) => 1 + 0.05 * Math.sin(t * 6)], [{ amp: 0.06, freq: 1.1 }, (t) => 1 + 0.06 * Math.sin(t * 1.1 * Math.PI * 2)]]) {
    const def = { inicio: 0, fim: 4, objetos: [{ id: 'cx', asset: 'caixa_madeira', pos: [0, 0, 0], anim: { pulsa } }] };
    const cena = construirCena(def, { scene: new THREE.Scene(), versao: 7, lotes: false, cameraEm: () => ({ pos: new THREE.Vector3(0, 3, 12), look: new THREE.Vector3(0, 1, 0), fov: 38 }) });
    for (const t of [0.3, 1.7]) {
      atualizarCena(cena, t, []);
      const s = cena.ents.cx.holder.scale.x;
      if (!(Math.abs(s - esperado(t)) < 1e-6)) falhas.push(`pulsa ${JSON.stringify(pulsa)} em t=${t}: escala ${s}, esperada ${esperado(t)}`);
    }
  }
  return falhas;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const f = testarPulsa();
  console.log(f.length ? `Falhou:\n- ${f.join('\n- ')}` : 'Pulsa: tudo certo');
  process.exit(f.length ? 1 : 0);
}

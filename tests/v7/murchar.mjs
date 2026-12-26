// Autoteste: "murchar" muda a cor de plantas com a cor nos vértices (pe_milho) e volta ao normal em 0.
// Roda sozinho (node tests/v7/murchar.mjs, sai ≠ 0 se falhar) ou por testarMurcharV7().
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { makeScenery } from '../../assets/index.js';
import { prepararDidaticos } from '../../engine/didaticos.js';

export function testarMurcharV7() {
  const falhas = [];
  const obj = makeScenery('pe_milho', {}); const holder = new THREE.Group(); holder.add(obj);
  const atualizar = prepararDidaticos({ def: { murchar: [[0, 0], [1, 1]] }, obj, holder, tamanho: [1, 2, 1] });
  const cores = () => { const l = []; obj.traverse((m) => { if (m.isMesh) for (const mt of [].concat(m.material)) if (mt.vertexColors) l.push(mt.color.clone()); }); return l; };
  atualizar(0); const viva = cores(); atualizar(1); const murcha = cores(); atualizar(0); const volta = cores();
  if (!viva.length) falhas.push('pe_milho não tem mais cor nos vértices');
  if (murcha.some((c, i) => !(c.g < viva[i].g * 0.6 && c.r > c.g))) falhas.push('a planta murcha continua verde');
  if (volta.some((c, i) => !c.equals(viva[i]))) falhas.push('a cor não volta ao normal');
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const falhas = testarMurcharV7();
  console.log(falhas.length ? `✗ ${falhas.join('\n✗ ')}` : '✓ murchar');
  process.exit(falhas.length ? 1 : 0);
}

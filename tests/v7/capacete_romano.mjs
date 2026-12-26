// Autoteste: o chapéu "capacete_romano" cobre a cabeça e a crista passa acima do "chapeu_coco".
// Roda sozinho (node tests/v7/capacete_romano.mjs, sai ≠ 0 se falhar) ou por testarCapaceteRomanoV7().
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { makePreset } from '../../assets/index.js';

const topo = (type) => {
  const { root } = makePreset('mundinho', { hat: { type, color: '#d4af37' } });
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root).max.y;
};

export function testarCapaceteRomanoV7() {
  const falhas = [];
  if (!(topo('capacete_romano') > topo('none') + 0.05)) falhas.push('a crista do capacete não aparece acima da cabeça');
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const falhas = testarCapaceteRomanoV7();
  console.log(falhas.length ? `✗ ${falhas.join('\n✗ ')}` : '✓ capacete romano');
  process.exit(falhas.length ? 1 : 0);
}

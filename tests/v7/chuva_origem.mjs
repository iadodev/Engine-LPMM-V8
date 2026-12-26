// Autoteste: fluxo de queda (chuva, confete) sem "area" cai em volta da "origem", não no centro do mundo.
// Roda sozinho (node tests/v7/chuva_origem.mjs, sai ≠ 0 se falhar) ou por testarChuvaOrigem().
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { construirCena, atualizarCena } from '../../engine/cena.js';

export function testarChuvaOrigem() {
  const def = { inicio: 0, fim: 4, fluxos: [{ material: 'chuva', origem: [3000, 12, -40], dispersao: 5, taxa: 80 }] };
  const scene = new THREE.Scene();
  const cena = construirCena(def, { scene, versao: 7, lotes: false, cameraEm: () => ({ pos: new THREE.Vector3(3000, 6, -20), look: new THREE.Vector3(3000, 1, -40), fov: 38 }) });
  atualizarCena(cena, 2, []);
  const M = new THREE.Matrix4(); const p = new THREE.Vector3(); let n = 0; let longe = 0;
  scene.traverse((o) => {
    if (!o.isInstancedMesh) return;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, M); p.setFromMatrixPosition(M);
      if (new THREE.Vector3().setFromMatrixScale(M).x < 1e-3) continue;
      n++; if (Math.abs(p.x - 3000) > 5.5 || Math.abs(p.z + 40) > 5.5 || p.y > 12.1) longe++;
    }
  });
  return [...(n ? [] : ['nenhuma gota desenhada']), ...(longe ? [`${longe} de ${n} gotas longe da origem`] : [])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const f = testarChuvaOrigem();
  console.log(f.length ? `Falhou:\n- ${f.join('\n- ')}` : 'Chuva na origem: tudo certo');
  process.exit(f.length ? 1 : 0);
}

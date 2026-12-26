// Superfícies da V8: grão, brita, pedrinhas, folhas, juntas e reboco nas áreas grandes de cor lisa.
// A textura só multiplica a cor da peça. Tudo tem semente fixa, então o vídeo sai igual a cada render.
import * as THREE from 'three';

export const METROS = 8; // lado do ladrilho
const N = 1024;
const sorteio = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

// valor 0..1 por pixel, com tudo dando a volta na borda para o ladrilho não mostrar emenda
function folha(semente) {
  const v = new Float32Array(N * N).fill(0.86); const r = sorteio(semente);
  const em = (x, y) => (((y % N) + N) % N) * N + (((x % N) + N) % N);
  const api = {
    r,
    grao(q) { for (let i = 0; i < v.length; i++) v[i] += (r() - 0.5) * q; },
    manchas(celulas, q) { // ruído suave: malha de valores interpolada
      const g = Array.from({ length: celulas * celulas }, () => r() - 0.5); const passo = N / celulas;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const cx = x / passo; const cy = y / passo; const i = Math.floor(cx); const j = Math.floor(cy);
        const a = cx - i; const b = cy - j; const u = a * a * (3 - 2 * a); const w = b * b * (3 - 2 * b);
        const p = (m, n) => g[(n % celulas) * celulas + (m % celulas)];
        v[y * N + x] += q * ((p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - w) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * w);
      }
    },
    pedra(x, y, raio, q) { // seixo torto com sombra embaixo
      const R = Math.ceil(raio * 1.4); const giro = r() * 6.283; const achata = 0.55 + r() * 0.4;
      for (const [dy, valor] of [[raio * 0.45, -Math.abs(q) * 0.9], [0, q]]) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const a = Math.atan2(j, i) - giro;
        if (Math.hypot(i, j / achata) <= raio * (1 + 0.1 * Math.sin(3 * a) + 0.08 * Math.sin(5 * a))) { const k = em(Math.round(x + i), Math.round(y + j + dy)); v[k] = 0.86 + valor; }
      }
    },
    risco(x, y, ang, comp, q, larg = 1) {
      for (let k = 0; k < comp; k++) for (let l = 0; l < larg; l++) v[em(Math.round(x + Math.cos(ang) * k - Math.sin(ang) * l), Math.round(y + Math.sin(ang) * k + Math.cos(ang) * l))] += q * (0.4 + 0.6 * k / comp);
    },
    trinca(x, y, passos, q) {
      let a = r() * 6.283;
      for (let k = 0; k < passos; k++) { a += (r() - 0.5) * 1.1; const c = 8 + r() * 12; api.risco(x, y, a, c, q, 2); x += Math.cos(a) * c; y += Math.sin(a) * c; }
    },
    junta(passo, q) { // rejunte escuro com a quina clara ao lado
      for (let p = 0; p < N; p += passo) for (let k = 0; k < N; k++) for (const [d, val] of [[0, -q], [1, -q], [2, -q * 0.6], [3, q * 0.35]]) { v[em(k, p + d)] += val; v[em(p + d, k)] += val; }
    },
    ondas(q) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) v[y * N + x] += q * Math.sin((y / N) * 6.283 * 22 + 2.2 * Math.sin((x / N) * 6.283 * 2) + 0.8 * Math.sin((x / N) * 6.283 * 5)); },
    fim: () => v,
  };
  return api;
}

const RECEITAS = {
  asfalto(f) {
    f.manchas(5, 0.1); f.manchas(24, 0.07); f.grao(0.2);
    for (let i = 0; i < 5200; i++) f.pedra(f.r() * N, f.r() * N, 1 + f.r() * 1.5, f.r() < 0.6 ? 0.13 : -0.2);
    for (let i = 0; i < 5; i++) f.trinca(f.r() * N, f.r() * N, 12, -0.22);
  },
  concreto(f) {
    f.manchas(6, 0.08); f.manchas(40, 0.05); f.grao(0.07);
    for (let i = 0; i < 420; i++) f.pedra(f.r() * N, f.r() * N, 0.8 + f.r(), -0.12);
    f.junta(N / 4, 0.24);
    for (let i = 0; i < 4; i++) f.trinca(f.r() * N, f.r() * N, 9, -0.16);
  },
  grama(f) {
    f.manchas(6, 0.1); f.manchas(30, 0.14); f.grao(0.05);
    for (let i = 0; i < 26000; i++) f.risco(f.r() * N, f.r() * N, -1.57 + (f.r() - 0.5) * 1.5, 5 + f.r() * 11, f.r() < 0.5 ? 0.12 : -0.15, f.r() < 0.3 ? 2 : 1);
  },
  terra(f) {
    f.manchas(5, 0.12); f.manchas(28, 0.14); f.grao(0.13);
    for (let i = 0; i < 2600; i++) f.pedra(f.r() * N, f.r() * N, 1.2 + f.r() ** 5 * 7, f.r() < 0.5 ? 0.1 : -0.17);
    for (let i = 0; i < 5; i++) f.trinca(f.r() * N, f.r() * N, 8, -0.14);
  },
  areia(f) {
    f.ondas(0.035); f.manchas(7, 0.07); f.grao(0.1);
    for (let i = 0; i < 260; i++) f.pedra(f.r() * N, f.r() * N, 1 + f.r() ** 3 * 4, f.r() < 0.6 ? 0.12 : -0.16);
  },
  neve(f) { f.manchas(5, 0.05); f.manchas(26, 0.05); f.grao(0.05); },
  reboco(f) {
    f.manchas(4, 0.03); f.manchas(60, 0.018); f.grao(0.035); // parede pintada: grão miúdo, sem cara de sujeira
    for (let i = 0; i < 700; i++) f.risco(f.r() * N, f.r() * N, f.r() * 6.283, 8 + f.r() * 22, (f.r() - 0.5) * 0.05, 2);
  },
};
export const TIPOS = Object.keys(RECEITAS);

// tom de cada pixel (0..255), sem canvas: é o que o teste confere
const cachePixels = new Map();
export function pixels(tipo) {
  if (!cachePixels.has(tipo)) {
    const f = folha(97 + TIPOS.indexOf(tipo) * 131); RECEITAS[tipo](f);
    cachePixels.set(tipo, Uint8ClampedArray.from(f.fim(), (x) => x * 255));
  }
  return cachePixels.get(tipo);
}

const telas = new Map(); const texturas = new Map();
// repete = ladrilhos por unidade de UV (padrão: UV em metros)
export function textura(tipo, repete = 1 / METROS) {
  const chave = `${tipo}|${repete}`;
  if (texturas.has(chave)) return texturas.get(chave);
  if (!telas.has(tipo)) {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'); const img = g.createImageData ? g.createImageData(N, N) : { data: new Uint8ClampedArray(N * N * 4), width: N, height: N };
    pixels(tipo).forEach((x, i) => { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = x; img.data[i * 4 + 3] = 255; });
    g.putImageData(img, 0, 0);
    telas.set(tipo, c); cachePixels.delete(tipo);
  }
  const t = new THREE.CanvasTexture(telas.get(tipo));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repete, repete);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texturas.set(chave, t);
  return t;
}

const DO_CHAO = { grama: 'grama', capim_seco: 'grama', terra: 'terra', plantacao: 'terra', areia: 'areia', fundo_mar: 'areia', lua: 'areia', neve: 'neve', concreto: 'concreto', asfalto: 'asfalto' };
export const tipoDoChao = (chao) => DO_CHAO[chao] || null;

let ligadas = false; // assets/scenery/kit.js (definirVersaoCenario) liga na V8
export const ligarSuperficies = (sim) => { ligadas = sim && typeof document !== 'undefined'; }; // sem canvas só se mede malha: não há onde desenhar a textura
const CAIXA = new THREE.Box3(); const TAM = new THREE.Vector3(); const HSL = {};
function deitada(cor, area) { // chão, laje, rua e quintal, pela cor
  cor.getHSL(HSL, THREE.SRGBColorSpace);
  const h = HSL.h * 360;
  if (HSL.s < 0.2) return HSL.l > 0.85 ? 'reboco' : HSL.l > 0.42 ? 'concreto' : area >= 12 ? 'asfalto' : null;
  if (h >= 62 && h < 165) return 'grama';
  if (h < 12 || h >= 62) return null; // água, telhado e tecido
  if (HSL.l > 0.85) return 'reboco';
  if (HSL.l >= 0.55) return h >= 34 ? 'areia' : null; // alaranjado claro é piso de madeira ou cerâmica, não praia
  return area >= 20 ? 'terra' : null; // marrom pequeno é madeira ou base de máquina
}
const aceita = (mt) => mt.isMeshStandardMaterial && !mt.transparent && !mt.map && !(mt.metalness > 0.3) && mt.roughness >= 0.5 && !mt.emissive?.getHex();
// Modelo da biblioteca só recebe superfície se for construção, rua ou terreno: máquina, planta e móvel ficam lisos.
const COM_SUPERFICIE = new Set(['casas', 'predios', 'ruas', 'natureza']);
export const temSuperficie = (raiz) => !raiz.userData.scenery || COM_SUPERFICIE.has(raiz.userData.scenery.category) || raiz.userData.scenery.id === 'forma'; // forma grande faz papel de chão e de parede
// que superfície combina com esta peça parada, já no espaço da raiz (M); null = continua lisa
export function classificar(o, M) {
  if (!ligadas || o.children.length || o.material.vertexColors || !aceita(o.material)) return null;
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
  const { x, y, z } = CAIXA.copy(o.geometry.boundingBox).applyMatrix4(M).getSize(TAM); const menor = Math.min(x, z);
  if (x * z >= 6 && menor >= 1.2 && y < 0.45 * menor) return deitada(o.material.color, x * z);
  return /Box|Plane|Extrude/.test(o.geometry.type) && y >= 1.6 && Math.max(x, z) >= 2 && y * Math.max(x, z) >= 4 ? 'reboco' : null; // só parede: nada de reboco em corpo curvo
}

// UV em metros pela face: o chão usa x e z, a parede usa a horizontal dela e a altura (M leva a peça ao espaço da raiz)
const V = new THREE.Vector3(); const Q = new THREE.Vector3(); const NM = new THREE.Matrix3();
export function mapear(geo, M = null) {
  const p = geo.attributes.position; const n = geo.attributes.normal; const uv = new Float32Array(p.count * 2);
  if (M) NM.getNormalMatrix(M);
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i); Q.fromBufferAttribute(n, i);
    if (M) { V.applyMatrix4(M); Q.applyMatrix3(NM); }
    const ax = Math.abs(Q.x); const ay = Math.abs(Q.y); const az = Math.abs(Q.z);
    const deitada = ay >= ax && ay >= az;
    uv[i * 2] = deitada || az >= ax ? V.x : V.z;
    uv[i * 2 + 1] = deitada ? -V.z : V.y;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// Cenário pronto (engine/mundos*.js, cidade_real.js): peças soltas e malhas já juntadas com cor por vértice.
const M4 = new THREE.Matrix4(); const INV = new THREE.Matrix4(); const comMapa = new Map();
function material(fonte, tipo) {
  const chave = `${fonte.uuid}|${tipo}`;
  if (!comMapa.has(chave)) { const m = fonte.clone(); m.map = textura(tipo); comMapa.set(chave, m); }
  return comMapa.get(chave);
}
const T = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; const COR = new THREE.Color(); const NT = new THREE.Vector3();
// separa da malha juntada os triângulos grandes de cada superfície; o resto fica como estava
function separar(o, M) {
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; const p = g.attributes.position; const partes = new Map();
  for (let i = 0; i < p.count; i += 3) {
    T.forEach((v, k) => v.fromBufferAttribute(p, i + k).applyMatrix4(M)); CAIXA.setFromPoints(T).getSize(TAM);
    NT.subVectors(T[1], T[0]).cross(T[2].sub(T[0])); const area = NT.length() / 2; NT.normalize(); // área do triângulo = meia placa
    let tipo = null;
    if (NT.y > 0.9 && area >= 3 && Math.min(TAM.x, TAM.z) >= 1.2) tipo = deitada(COR.fromBufferAttribute(g.attributes.color, i), area * 2);
    else if (Math.abs(NT.y) < 0.05 && area >= 2 && TAM.y >= 1.6) tipo = 'reboco';
    if (!partes.has(tipo)) partes.set(tipo, []);
    partes.get(tipo).push(i);
  }
  if (partes.size === 1 && partes.has(null)) return;
  for (const [tipo, tris] of partes) {
    const geo = new THREE.BufferGeometry();
    for (const [nome, a] of Object.entries(g.attributes)) {
      const arr = new a.array.constructor(tris.length * 3 * a.itemSize);
      tris.forEach((i, k) => arr.set(a.array.subarray(i * a.itemSize, (i + 3) * a.itemSize), k * 3 * a.itemSize));
      geo.setAttribute(nome, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
    }
    if (tipo) mapear(geo, M);
    const m = o.clone(); m.geometry = geo; if (tipo) m.material = material(o.material, tipo);
    m.name = `${o.name}${tipo ? `:${tipo}` : ''}`;
    o.parent.add(m);
  }
  o.parent.remove(o);
}
export function texturizar(raiz) {
  raiz.updateMatrixWorld(true); INV.copy(raiz.matrixWorld).invert();
  const malhas = [];
  const visitar = (o) => { if (!temSuperficie(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.map && !o.material.transparent && o.geometry?.attributes?.normal && !o.children.length) malhas.push(o); o.children.forEach(visitar); };
  visitar(raiz);
  for (const o of malhas) {
    M4.multiplyMatrices(INV, o.matrixWorld);
    if (o.material.vertexColors) { if (o.geometry.attributes.color && aceita(o.material)) separar(o, M4); continue; }
    const tipo = classificar(o, M4);
    if (!tipo) continue;
    o.geometry = mapear(o.geometry.clone(), M4); o.material = material(o.material, tipo);
  }
}

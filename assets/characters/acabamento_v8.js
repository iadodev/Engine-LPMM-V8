// Acabamento do personagem na V8 (c.v8): mão com dedos, barra, gola, bolso, punho, sola, mechas no cabelo e barba que
// emoldura a boca. Só acrescenta malhas nas juntas: esqueleto, nomes e alturas não mudam. Peça miúda é caixa de 12
// triângulos, porque há cena com 150 pessoas.
import * as THREE from 'three';
import { DIMS, headSurface } from './skeleton.js';
import { rbox, torus, caixa, mesh, compartilhar } from './helpers.js';

const H = DIMS.head;

// Tom mais escuro da mesma cor; no quase preto a sombra sumiria, então clareia.
export function sombra(cor, f = 0.68) {
  const c = new THREE.Color(cor);
  if (c.r + c.g + c.b < 0.12) c.lerp(new THREE.Color('#ffffff'), (1 - f) * 0.25);
  else c.multiplyScalar(f);
  return '#' + c.getHexString();
}

// Palma virada para o corpo, centro onde ficava a bola da mão (quem toca e segura mira ali).
export function mao(junta, cor, sx) {
  mesh(rbox(0.05, 0.07, 0.085, 0.018), cor, { pos: [0, -0.028, 0], parent: junta });
  const n = junta.children.length;
  for (let i = 0; i < 4; i++) {
    mesh(caixa(0.032, i === 0 || i === 3 ? 0.045 : 0.056, 0.018), cor,
      { pos: [-sx * 0.006, -0.082, (i - 1.5) * 0.021], rot: [0, 0, -sx * 0.18], parent: junta });
  }
  mesh(caixa(0.026, 0.056, 0.024), cor, { pos: [-sx * 0.012, -0.045, 0.05], rot: [-0.5, 0, 0], parent: junta });
  for (const d of junta.children.slice(n)) d.name = 'dedo'; // quem desenha os próprios dedos esconde estes
}

// Peças curvas deitadas na cabeça, em coordenadas de esfera de raio 1 (ângulo a partir do topo e a partir da frente).
const curvas = new Map();
const dir = (th, a, r = 1) => new THREE.Vector3(Math.sin(th) * Math.sin(a), Math.cos(th), Math.sin(th) * Math.cos(a)).multiplyScalar(r);

// Faixas entre linhas vizinhas de pontos, com toda face virada para fora.
function malha(chave, linhas) {
  let g = curvas.get(chave);
  if (g) return g;
  const p = [];
  const tri = (a, b, c) => {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.lengthSq() < 1e-12) return;
    for (const v of n.dot(a.clone().add(b).add(c)) < 0 ? [a, c, b] : [a, b, c]) p.push(v.x, v.y, v.z);
  };
  for (let i = 0; i + 1 < linhas.length; i++) for (let j = 0; j + 1 < linhas[i].length; j++) {
    const [a, b, c, d] = [linhas[i][j], linhas[i][j + 1], linhas[i + 1][j + 1], linhas[i + 1][j]];
    tri(a, b, c); tri(a, c, d);
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  curvas.set(chave, compartilhar(g));
  return g;
}

// Contorno do queixo: costeleta fina junto à orelha, alargando até o queixo, com a boca livre no meio.
export function barba(head, cor) {
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.scale.set(H.rx * 1.05, H.ry * 1.05, H.rz * 1.05);
  head.add(g);
  const linhas = [];
  for (let i = 0; i <= 14; i++) {
    const a = -1.45 + (2.9 * i) / 14;
    const u = Math.abs(a) / 1.45;
    const cima = 2.38 - 0.73 * u ** 1.6;
    const baixo = 2.9 - 0.85 * u ** 1.3;
    linhas.push([0, 1, 2, 3].map((j) => dir(cima + ((baixo - cima) * j) / 3, a)));
  }
  mesh(malha('barba', linhas), cor, { parent: g }).name = 'barba';
}

// Haste em dois trechos por fora da têmpora: reta, ela entrava na cabeça e aparecia em pedaços.
export function hastes(head, cor = '#222222') {
  for (const sx of [1, -1]) {
    mesh(caixa(0.012, 0.014, 0.117), cor, { pos: [sx * 0.192, 0.243, 0.145], rot: [0, Math.atan2(sx * 0.068, -0.09), 0], parent: head });
    mesh(caixa(0.012, 0.014, 0.107), cor, { pos: [sx * 0.24, 0.24, 0.05], rot: [0, Math.atan2(sx * 0.028, -0.1), 0], parent: head });
  }
}

// Mecha = cunha comprida e baixa, com as pontas afundadas no cabelo. [topo, giro] de saída e de chegada.
const RISCA = [[0.5, 0.55, 1.45, -0.1], [0.35, 0.25, 1.42, -0.65], [0.3, -0.2, 1.3, -1.15], [0.55, 0.75, 1.4, 1.1]];
const FRANJA = [-0.6, -0.2, 0.2, 0.6].map((a) => [0.45, a, 1.46, a + 0.16]);
const MEIO = [-1, 1].flatMap((s) => [[0.4, s * 0.06, 1.42, s * 0.8], [0.7, s * 0.1, 1.45, s * 0.38]]);
const PENTEADOS = { short: RISCA, side_part: RISCA, fringe: FRANJA, long: MEIO, bob: MEIO, ponytail: MEIO, bun: MEIO, braids: MEIO, pigtails: MEIO, top_knot: MEIO };
// Riscos nas pontas das placas lisas (parts.js / parts_v4.js): [x, y, z, largura, altura, fundo].
const PONTAS = {
  long: [...[-0.11, 0, 0.11].map((x) => [x, -0.06, -0.251, 0.01, 0.15, 0.006]), ...[-1, 1].flatMap((s) => [-0.08, 0.01].map((z) => [s * 0.266, 0.02, z, 0.006, 0.12, 0.01]))],
  bob: [...[-0.12, 0, 0.12].map((x) => [x, 0.09, -0.221, 0.01, 0.11, 0.006]), ...[-1, 1].flatMap((s) => [-0.1, 0].map((z) => [s * 0.276, 0.11, z, 0.006, 0.1, 0.01]))],
};

// Até 8% mais claro ou mais escuro, na cor como é escrita (sem puxar para o cinza).
const tom = (cor, f) => '#' + new THREE.Color(cor).getHexString().match(/../g).map((h) => Math.min(255, Math.round(parseInt(h, 16) * f)).toString(16).padStart(2, '0')).join('');

// Placa curva de cabelo presa na cabeça: n colunas entre os giros a0 e a1, com borda de cima e de baixo por coluna.
function placa(head, chave, cor, n, a0, a1, cima, baixo) {
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.scale.set(H.rx * 1.06, H.ry * 1.06, H.rz * 1.06);
  head.add(g);
  const linhas = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const [t0, t1] = [cima(i), baixo(i)];
    linhas.push([dir(t0, a, 0.97), dir((t0 + t1) / 2, a, 1.035), dir(t1, a, 1.005)]);
  }
  mesh(malha(chave, linhas), cor, { parent: g }).name = 'mecha';
}

export function mechas(head, estilo, cor, coberto) {
  // Franja e cabelo lateral do idoso: no lugar das barras retas, que sobravam fora da cabeça.
  if (estilo === 'sides') for (const s of [-1, 1]) placa(head, `lado:${s}`, cor, 6, s * 1.85, s * 3.14, () => 1.36, (i) => (i % 2 ? 1.93 : 2) - (i ? 0 : 0.15));
  if (estilo === 'fringe' && !coberto) placa(head, 'franja', cor, 10, -0.95, 0.95, () => 0.45, (i) => (i % 2 ? 0.86 : 0.99));
  // Debaixo de chapéu não há mecha: atravessaria a aba.
  if (coberto || !PENTEADOS[estilo]) return;
  const e = estilo === 'bob' ? 1.09 : 1.07;
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = -0.55; // mesma inclinação da casca do cabelo
  g.scale.set(H.rx * e, H.ry * e, H.rz * e);
  head.add(g);
  PENTEADOS[estilo].forEach(([t0, a0, t1, a1], n) => {
    const linhas = [];
    for (let i = 0; i <= 6; i++) {
      const s = i / 6;
      const th = t0 + (t1 - t0) * s;
      const a = a0 + (a1 - a0) * s ** 1.4;
      const cheio = Math.sin(Math.PI * s) ** 0.6 || 0;
      const meia = (0.13 * cheio) / Math.max(0.35, Math.sin(th));
      linhas.push([dir(th, a - meia, 0.965), dir(th, a, 0.965 + 0.07 * cheio), dir(th, a + meia, 0.965)]);
    }
    mesh(malha(`mecha:${t0}:${a0}:${t1}:${a1}`, linhas), tom(cor, n % 2 ? 0.92 : 1.08), { parent: g }).name = 'mecha';
  });
  for (const [x, y, z, w, h, d] of PONTAS[estilo] ?? []) mesh(caixa(w, h, d), tom(cor, 0.92), { pos: [x, y, z], parent: head }).name = 'mecha';
}

export function roupa(c, joints) {
  const w = c.build;
  const tipo = c.top.type || 'camiseta';
  const cor = c.top.color;
  const calca = c.bottom.color;
  const comprida = c.top.sleeves === 'long';
  const inteiro = tipo === 'vestido' || c.bottom.type === 'saia_longa';
  const cobre = (c.acessorios || []).some((a) => /colete|avental|bolsa_entrega/.test(a.tipo || a));
  const M = (junta, geo, tinta, pos, rot) => mesh(geo, tinta, { pos, rot, parent: joints[junta] });

  // enche o vinco entre o peito e a barriga
  if (!c.top.stripe) M('chest', caixa(0.352 * w, 0.075, 0.224), cor, [0, 0, 0]);
  if (tipo === 'camiseta' || tipo === 'moletom' || tipo === 'vestido') M('neck', torus(0.066, 0.017, Math.PI * 2, 4, 10), sombra(cor), [0, -0.002, 0], [Math.PI / 2, 0, 0]);
  if ((tipo === 'camiseta' || tipo === 'polo') && !c.top.stripe && !cobre) {
    M('chest', caixa(0.1 * w, 0.085, 0.012), sombra(cor, 0.84), [0.11 * w, 0.165, 0.128]);
    M('chest', caixa(0.106 * w, 0.016, 0.018), sombra(cor), [0.11 * w, 0.212, 0.128]);
  }
  if (!inteiro) M('spine', caixa(0.366 * w, 0.026, 0.236), sombra(cor), [0, -0.008, 0]);

  if (!inteiro && c.bottom.type !== 'skirt') {
    M('spine', caixa(0.352 * w, 0.034, 0.232), sombra(calca, 0.45), [0, -0.038, 0]);
    M('hips', caixa(0.052, 0.038, 0.014), '#d9b45a', [0, 0.032, 0.117]);
    M('hips', caixa(0.012, 0.065, 0.01), sombra(calca), [0, -0.012, 0.111]);
    for (const s of [-1, 1]) {
      M('hips', caixa(0.075, 0.013, 0.012), sombra(calca), [s * 0.108 * w, 0.003, 0.111], [0, 0, s * 0.62]);
      M('hips', caixa(0.085, 0.072, 0.012), sombra(calca, 0.82), [s * 0.08 * w, 0.005, -0.11]);
    }
  }

  for (const lado of ['L', 'R']) {
    if (tipo !== 'regata') {
      if (comprida) M('forearm' + lado, caixa(0.104 * w, 0.038, 0.104), sombra(cor), [0, -0.212, 0]);
      else M('arm' + lado, caixa(0.122 * w, 0.032, 0.122), sombra(cor), [0, -0.228, 0]);
    }
    if (inteiro) continue;
    if (c.bottom.type === 'pants') M('shin' + lado, caixa(0.128 * w, 0.038, 0.128), sombra(calca), [0, -0.248, 0]);
    else if (c.bottom.type === 'shorts') M('leg' + lado, caixa(0.152 * w, 0.034, 0.152), sombra(calca), [0, -0.262, 0]);
  }
}

// Sapato comum (sem `calcado`): sola e cadarço. A sola termina na mesma altura do chão.
export function sola(c, pe) {
  const w = c.build;
  const t = new THREE.Color(c.shoes);
  const cor = t.r + t.g + t.b < 0.12 ? '#55504c' : sombra(c.shoes, 0.5);
  mesh(caixa(0.148 * w, 0.026, 0.262), cor, { pos: [0, -0.087, 0.05], parent: pe });
  for (const z of [0.085, 0.12]) mesh(caixa(0.062 * w, 0.01, 0.014), '#ece8de', { pos: [0, 0.008, z], parent: pe });
}

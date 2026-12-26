// Atuação da V8 (só personagens com atua8 = true): gesto de uma vez recua antes de sair, passa do ponto e assenta;
// tronco, braços e mãos chegam em tempos diferentes; quem está parado respira e olha; os clips fracos têm
// versão melhor. Tudo é função de t. Pernas e quadril nunca recebem extra: o pé não sai do lugar.

import { HIP_HEIGHT } from '../characters/skeleton.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
const R = (x = 0, y = 0, z = 0) => [x, y, z];
// mola que morre: 0 no instante u = 0, passa do ponto e assenta
const mola = (u, freq = 14, amortece = 6) => (u > 0 ? Math.sin(u * freq) * Math.exp(-u * amortece) : 0);

// atraso (s) com que cada parte segue o tronco
export const ATRASO = { neck: 0.04, head: 0.05, armL: 0.04, armR: 0.04, forearmL: 0.09, forearmR: 0.09, handL: 0.13, handR: 0.13 };
export const ATRASO_MAX = 0.13;
const SUPERIOR = ['spine', 'chest', 'neck', 'head', 'armL', 'armR', 'forearmL', 'forearmR', 'handL', 'handR'];

// extra em fração do caminho (fim − início): recuo antes de sair, depois passa do ponto
const impulso = (t, dur) => (t < 0.35 * dur ? -0.16 * Math.sin((Math.PI * t) / (0.35 * dur)) : 0.17 * mola(t - 0.7 * dur, 13, 5));

// Gesto de uma vez só (clip sem laço): partes atrasadas em `pose`; recuo e passada do ponto em `extra` (graus),
// somado depois da mistura para a transição não apagar a antecipação.
export function gesto(amostra, nome, t, params, dur) {
  const pose = amostra(nome, t, params);
  const ini = amostra(nome, 0, params);
  const fim = amostra(nome, dur, params);
  const extra = {};
  for (const k of SUPERIOR) {
    if (!pose[k] && !fim[k]) continue;
    const tk = Math.max(0, t - (ATRASO[k] || 0));
    const v = (tk === t ? pose[k] : amostra(nome, tk, params)[k]) || [0, 0, 0];
    const e = impulso(tk, dur); const a = ini[k] || [0, 0, 0]; const b = fim[k] || [0, 0, 0];
    pose[k] = v;
    extra[k] = v.map((_, i) => Math.max(-12, Math.min(12, (b[i] - a[i]) * e)));
  }
  return { pose, extra };
}

// ---------- vida: respiração, peso e olhar por cima de qualquer pose ----------
const acaso = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
// para onde a pessoa olha: troca de alvo a cada 1,7 s e fica nele
function alvo(t, s) {
  const q = t / 1.7 + s; const n = Math.floor(q); const k = smooth((q - n) / 0.25);
  return [1, 2].map((e) => { const a = acaso((n - 1) * 2 + e); return (a + (acaso(n * 2 + e) - a) * k) * 2 - 1; });
}

export function vida(pose, t, seed = 0) {
  const s = seed * 7.13;
  const f = t * 1.9 + s;
  const r = Math.sin(f); const peso = Math.sin(t * 0.83 + s * 2);
  const soma = (k, x, y = 0, z = 0) => { const p = pose[k] || [0, 0, 0]; pose[k] = [p[0] + x, p[1] + y, p[2] + z]; };
  soma('spine', 0.6 * r, 0, 0.8 * peso);
  soma('chest', 1.8 * r, 1.2 * peso);
  // braço erguido num gesto fica firme: a mão que mostra não passeia
  for (const [L, lado] of [['L', 1], ['R', -1]]) {
    const firme = 1 - 0.7 * smooth((Math.abs(pose['arm' + L]?.[0] ?? 0) - 25) / 45);
    soma('arm' + L, 1.2 * firme * Math.sin(f - 0.7), 0, lado * 1.4 * firme * r);
    soma('forearm' + L, 2 * firme * Math.sin(f - 1.2));
  }
  if ((pose.face?.eyeOpen ?? 1) < 0.3) return pose; // de olhos fechados: só respira
  const olhos = alvo(t, s); const cabeca = alvo(t - 0.14, s); // os olhos chegam antes da cabeça
  soma('head', -1.2 * r + 3 * cabeca[1], 7 * cabeca[0], -2 * peso);
  if (!pose.face?.look) pose.face = { ...pose.face, look: [olhos[0] * 0.45, olhos[1] * 0.25] };
  return pose;
}

// ---------- versões V8 dos clips mais fracos: (pose antiga, fase, t) → pose nova ----------
// `propria`: o clip já traz antecipação e assentamento, então não passa por gesto()
export const ATUA8 = {
  // tropeça (braços no ar), despenca, bate no chão, amassa, quica e assenta
  fall(pose, ph, t) {
    const perde = smooth(t / 0.18); const cai = clamp01((t - 0.14) / 0.36) ** 2;
    const u = t - 0.5; const q = mola(u, 13, 7); const no_ar = perde * (1 - cai);
    return {
      legL: R(-30 * perde - 66 * cai - 22 * q, 0, 8 * cai), legR: R(-8 * perde - 84 * cai - 14 * q, 0, -8 * cai),
      shinL: R(15 * perde - 5 * cai), shinR: R(5 * perde + 20 * cai),
      spine: R(-14 * perde + 30 * q), chest: R(-6 * perde + 14 * q), head: R(-14 * perde + 24 * cai + 30 * q),
      armL: R(-125 * no_ar + 30 * cai, 0, 55 * no_ar + 30 * cai), armR: R(-105 * no_ar + 30 * cai, 0, -55 * no_ar - 30 * cai),
      forearmL: R(-20 - 30 * no_ar), forearmR: R(-20 - 45 * no_ar),
      hipsPos: R(0, (0.12 - HIP_HEIGHT) * cai + 0.14 * Math.max(0, q), -0.05 * cai),
      face: { ...pose.face, eyeOpen: u > 0 && u < 0.22 ? 1.25 - 1.1 * Math.sin((u / 0.22) * Math.PI) : 1.25 },
    };
  },
  // encolhe um instante, salta para trás com os braços, passa do ponto e vai se recompondo
  surprised(pose, ph, t) {
    const pre = Math.sin(Math.PI * clamp01(t / 0.14)); const k = smooth((t - 0.09) / 0.16); const k2 = smooth((t - 0.17) / 0.16);
    const m = mola(t - 0.25, 15, 6); const calma = smooth((t - 0.8) / 1.2);
    const a = k * (1 - 0.35 * calma) + 0.3 * m;
    return {
      spine: R(10 * pre - 10 * a), chest: R(6 * pre - 8 * a), head: R(14 * pre - 12 * a),
      armL: R(14 * pre - 55 * a, 0, 4 + 44 * a), armR: R(14 * pre - 55 * a, 0, -4 - 44 * a),
      forearmL: R(-6 - 55 * k2 - 18 * mola(t - 0.33, 15, 6)), forearmR: R(-6 - 55 * k2 - 18 * mola(t - 0.33, 15, 6)),
      handL: R(-25 * k2), handR: R(-25 * k2),
      legL: R(-16 * pre, 0, 3 * k), legR: R(-16 * pre, 0, -3 * k), shinL: R(30 * pre), shinR: R(30 * pre),
      face: { ...pose.face, eyeOpen: 1 + 0.25 * k, mouthOpen: 0.9 * k * (1 - 0.4 * calma), browRaise: k },
    };
  },
  // vira a cabeça de um susto para um lado, para, vira para o outro; peito ofegante e tremor sem padrão
  scared(pose, ph, t) {
    const olha = Math.tanh(3 * Math.sin(t * 2.2)); const v = Math.sin(t * 43) * 0.6 + Math.sin(t * 71 + 1.3) * 0.4;
    return {
      ...pose,
      head: R(6 + 2 * v, 26 * olha, 3 * v), chest: R(4 + 4 * Math.sin(t * 9), 8 * olha, 2 * v), spine: R(10 + 3 * olha * olha),
      armL: R(-80 - 9 * olha + 3 * v, 0, -20), armR: R(-80 + 9 * olha - 3 * v, 0, 20),
      face: { ...pose.face, look: [olha * 0.9, 0] },
    };
  },
  // os braços descem no agachamento e sobem atrasados no pulo; o antebraço chega por último
  cheer(pose, ph) {
    const no = (atraso) => Math.abs(Math.sin((ph - atraso) * Math.PI));
    const b = no(0.12); const c = no(0.22); const chao = 1 - no(0);
    return {
      ...pose,
      armL: R(-118 - 55 * b, 0, 14 + 14 * (1 - b)), armR: R(-118 - 55 * b, 0, -14 - 14 * (1 - b)),
      forearmL: R(-12 - 48 * (1 - c)), forearmR: R(-12 - 48 * (1 - c)),
      spine: R(10 * chao), head: R(-10 + 14 * (1 - b)),
    };
  },
  // joga o corpo para trás e se dobra de rir, sacudindo
  laugh(pose, ph, t) {
    const s = Math.sin(ph * TAU); const d = Math.sin(t * 2.6);
    return {
      ...pose,
      spine: R(-3 + 13 * d + 3 * s), chest: R(-3 + 7 * d + 3 * s), head: R(-14 - 6 * d + 5 * Math.sin(ph * TAU - 0.8)),
      forearmL: R(-90 + 8 * s, -20, 0), forearmR: R(-50 + 10 * Math.sin(ph * TAU - 1.2)),
    };
  },
  // ofegante de verdade: o tronco sobe e desce, a cabeça vai atrás
  maos_joelhos(pose, ph) {
    const s = Math.sin(ph * TAU); const atras = Math.sin(ph * TAU - 0.9);
    return { ...pose, spine: R(36 - 5 * s), chest: R(8 - 7 * s), head: R(-28 + 8 * atras), armL: R(-45 + 9 * s, 0, 4 + 3 * s), armR: R(-45 + 9 * s, 0, -4 - 3 * s) };
  },
  // o braço atravessa a testa de um lado ao outro, a cabeça acompanha ao contrário
  limpar_testa(pose, ph) {
    const s = Math.sin(ph * TAU); const atras = Math.sin(ph * TAU - 0.7);
    return { ...pose, armR: R(-112 - 4 * s, 0, 8 + 22 * s), forearmR: R(-112 + 10 * atras), handR: R(0, 25 * atras, 0), head: R(-6 + 3 * s, -10 * atras, 6 * atras), chest: R(-3 * s) };
  },
  cocar_cabeca(pose, ph) {
    const s = Math.sin(ph * TAU); const lento = Math.sin(ph * TAU - 1.2);
    return { ...pose, forearmR: R(-80 + 17 * s), handR: R(18 * Math.sin(ph * TAU - 0.6), 0, 0), head: R(5 * lento, 3 * lento, 10 + 3 * lento) };
  },
};
for (const n of ['fall', 'surprised']) ATUA8[n].propria = true;

// ---------- clips novos (histórias de erro e acerto) ----------
// quadros-chave [[instante, pose], ...]; junta ausente vale repouso
function quadros(t, lista) {
  let i = 1; while (i < lista.length - 1 && t > lista[i][0]) i++;
  const [t0, a] = lista[i - 1]; const [t1, b] = lista[i];
  const k = smooth((t - t0) / (t1 - t0));
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[key] || [0, 0, 0]; const vb = b[key] || [0, 0, 0]; out[key] = va.map((x, j) => x + (vb[j] - x) * k); }
  return out;
}
// os dois lados iguais, com z espelhado
const par = (perna, joelho, braco, ante, tronco, peito, cabeca) => ({
  legL: R(perna, 0, 5), legR: R(perna, 0, -5), shinL: R(joelho), shinR: R(joelho),
  armL: R(braco[0], braco[1], braco[2]), armR: R(braco[0], -braco[1], -braco[2]), forearmL: R(ante), forearmR: R(ante),
  spine: R(tronco), chest: R(peito), head: R(cabeca),
});

export function registrarClipsV8(CLIPS, U) {
  const { chao } = U;
  const add = (nome, def) => { CLIPS[nome] = { antes: CLIPS[nome], params: {}, loop: false, affects: ['torso', 'head', 'arms', 'legs', 'face'], v8: true, grupo: 'erro_e_acerto', propria: true, ...def }; };
  const EM_PE = par(0, 0, [0, 0, 4], -6, 0, 0, 0);

  add('proteger_cabeca', {
    description: 'Proteger a cabeça: olha para cima, se encolhe com os braços por cima, treme e depois espia para ver se acabou (algo caindo, estouro, obra). Uma vez só.',
    duration: 2.6,
    pose(ph, t) {
      const viu = par(-4, 8, [-10, 0, 14], -20, -8, -5, -28);
      const encolhido = par(-48, 82, [-148, -30, 30], -120, 26, 18, 24);
      const espia = par(-30, 52, [-120, -20, 40], -100, 14, 8, -14);
      const p = quadros(t, [[0, EM_PE], [0.18, viu], [0.42, encolhido], [1.45, encolhido], [2.05, espia], [2.6, espia]]);
      const treme = 3 * Math.sin(t * 37) * smooth((t - 0.42) / 0.2) * (1 - smooth((t - 1.35) / 0.3));
      const m = 16 * mola(t - 0.42, 14, 6);
      p.spine[0] += m; p.head[0] += m + treme; p.forearmL[0] += treme - m; p.forearmR[0] -= treme + m;
      const abre = smooth((t - 1.7) / 0.35);
      p.head[1] += 14 * Math.sin((t - 2) * 2.4) * abre; p.chest[0] += 2.5 * Math.sin(t * 6) * abre; // espia os lados, ofegante
      p.face = { eyeOpen: t < 0.3 ? 1.3 : 0.15 + 1.0 * abre, mouthOpen: 0.5 - 0.3 * abre, browRaise: 0.8, browTilt: -0.7, smile: -0.4, look: [0.6 * Math.sin((t - 2) * 3) * abre, 0.8] };
      return p;
    },
  });

  add('levantar_do_chao', {
    description: 'Levantar do chão depois de um tombo: de sentado (fim do "fall"), junta os pés, apoia as mãos, empurra e fica em pé com um balanço. Uma vez só; use logo depois de "fall" ou "escorregar".',
    duration: 1.9, grounded: false,
    pose(ph, t) {
      const sentado = { ...par(-94, 17, [30, 0, 30], -20, -14, -6, 10) };
      const junta = par(-112, 128, [24, 0, 26], -6, 24, 12, -16);
      const agachado = par(-76, 116, [-62, 0, 10], -24, 40, 14, -26);
      const passou = par(0, 0, [6, 0, 16], -14, -8, -5, -8);
      const p = quadros(t, [[0, sentado], [0.55, junta], [1.0, agachado], [1.5, passou], [1.9, EM_PE]]);
      const k = smooth((t - 0.55) / 0.45);
      p.hipsPos = R(0, (0.12 - HIP_HEIGHT) * (1 - k) + chao(p) * k, -0.05 * (1 - smooth(t / 1)));
      p.face = { eyeOpen: t < 0.5 ? 0.6 : 1, browTilt: -0.3, mouthOpen: 0.35 * (1 - smooth((t - 1.2) / 0.4)), smile: -0.3 + 0.6 * smooth((t - 1.3) / 0.4) };
      return p;
    },
  });
}

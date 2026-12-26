// makeCharacter(config): monta um personagem low-poly sobre o esqueleto único.
// Todos os personagens têm as MESMAS juntas (ver skeleton.js), então qualquer animação serve para qualquer um.
// Só mudam a "pele" (cores, roupa, cabelo, chapéu, rosto) e as proporções (height, build, headScale).

import * as THREE from 'three';
import { buildSkeleton, DIMS, headSurface } from './skeleton.js';
import { mat, rbox, sphere, cylinder, torus, ico, caixa, mesh } from './helpers.js';
import * as v8 from './acabamento_v8.js';
import { montarItem74 } from './itens74.js';
import { naMao } from '../scenery/produtos74.js';
import { addHair, addHat, addGlasses, addFacialHair, addHeld } from './parts.js';
import { vestirTopo, calcar, addAcessorios, HAT_NAO_COBRE } from './parts_v4.js';

export const DEFAULT_CONFIG = {
  name: 'pessoa',
  role: '',
  skin: '#e8b58a',
  height: 1,        // escala uniforme (adulto = 1, criança ≈ 0.65)
  build: 1,         // largura do corpo (0.85 magro ... 1.3 largo)
  headScale: 1,     // cabeça maior/menor
  top: { color: '#4a90d9', stripe: null, sleeves: 'short' },   // sleeves: short | long
  bottom: { color: '#3b4a6b', type: 'pants' },                 // type: pants | shorts | skirt
  shoes: '#4a3728',
  hair: { style: 'short', color: '#3b2a1e' },                  // ver HAIR_STYLES
  hat: { type: 'none', color: '#f5c518' },                     // ver HAT_TYPES
  face: { brow: '#2b1d14', mustache: false, beard: false, glasses: false, facialHairColor: '#2b1d14' },
  held: { R: 'none', L: 'none' },                              // ver HELD_ITEMS
  stoop: 0,         // graus de curvatura das costas em repouso (idosos ≈ 10)
  // V4 (opcionais): top.type, top.detail, top.tie, calcado, acessorios — ver parts_v4.js
  calcado: null,
  acessorios: [],
};

function merge(base, extra) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [k, v] of Object.entries(extra || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object') out[k] = merge(base[k], v);
    else out[k] = v;
  }
  return out;
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h % 1000) / 1000;
}

export const FACE_DEFAULT = { eyeOpen: 1, browRaise: 0, browTilt: 0, smile: 0, mouthOpen: 0, mouthWide: 1, look: [0, 0], browL: 0, browR: 0, eyeL: 1, eyeR: 1, mouthSide: 0, blush: 0, sweat: 0, tears: 0 };

// Constrói o rosto (olhos, sobrancelhas, nariz, boca) e devolve as peças móveis.
// Posições do rosto na cabeça redonda (x, y em coordenadas da junta "head").
const EYE_X = 0.1;
const EYE_Y = 0.24;
const BROW_Y = 0.315;
const MOUTH_Y = 0.09;

// Coloca um grupo deitado na superfície da cabeça (acompanha a curva) e guarda a posição base.
function placeOnHead(group, x, y, lift) {
  const s = headSurface(x, y, lift);
  group.position.set(...s.pos);
  group.rotation.order = 'YXZ';
  group.rotation.set(s.pitch, s.yaw, 0);
  group.userData.base = s.pos.slice();
}

// `acab`: null fora da V8; na V8, sobrancelha e boca maiores (lidas no celular) e boca à frente da barba.
function buildFace(head, skin, browColor, acab) {
  const rig = { eyes: [], brows: [], v8: !!acab };

  for (const sx of [1, -1]) {
    const eye = new THREE.Group();
    placeOnHead(eye, sx * EYE_X, EYE_Y, 0.004);
    head.add(eye);
    mesh(sphere(0.042), '#1d1a1a', { scale: [1, 1.25, 0.45], parent: eye });
    mesh(sphere(0.013), '#ffffff', { pos: [0.012 * sx, 0.018, 0.016], parent: eye });
    rig.eyes.push(eye);

    const brow = new THREE.Group();
    placeOnHead(brow, sx * EYE_X, BROW_Y, 0.006);
    head.add(brow);
    mesh(acab ? rbox(0.102, 0.034, 0.028, 0.013) : rbox(0.085, 0.022, 0.025, 0.01), browColor, { parent: brow });
    rig.brows.push(brow);

    mesh(sphere(0.045), skin, { pos: [sx * DIMS.head.rx * 0.98, DIMS.head.cy - 0.02, 0], scale: [0.6, 1, 0.8], parent: head });
  }
  const nose = headSurface(0, 0.17, 0.01);
  mesh(sphere(0.035), skin, { pos: nose.pos, scale: [1, 1, 0.9], parent: head });

  const mouth = new THREE.Group();
  placeOnHead(mouth, 0, MOUTH_Y, acab ? (acab.barba ? 0.022 : 0.009) : 0.004);
  head.add(mouth);
  const labio = acab ? '#6e2226' : '#3a1f1f';
  rig.mouthLine = mesh(acab ? rbox(0.098, 0.022, 0.018, 0.008) : rbox(0.08, 0.014, 0.014, 0.005), labio, { parent: mouth });
  rig.mouthArc = new THREE.Group();
  mesh(acab ? torus(0.058, 0.014, Math.PI, 4, 10) : torus(0.05, 0.009, Math.PI, 4, 10), labio, { parent: rig.mouthArc });
  mouth.add(rig.mouthArc);
  rig.mouthOpen = mesh(sphere(acab ? 0.056 : 0.045), '#4a1818', { scale: [1, 0.01, 0.4], parent: mouth });
  if (acab) { rig.dentes = mesh(caixa(0.062, 0.015, 0.008), '#f7f3ea', { pos: [0, 0, 0.022], parent: mouth }); rig.dentes.visible = false; rig.dentes.userData.naoFundir = true; }
  rig.mouth = mouth;
  // V4: bochechas coradas, gota de suor e lágrimas (invisíveis até uma expressão pedir)
  rig.blush = [1, -1].map((sx) => { const s = headSurface(sx * 0.145, 0.15, 0.004); const m = mesh(sphere(0.045, 8, 6), '#ff8a9a', { pos: s.pos, scale: [1, 0.55, 0.25], parent: head }); m.visible = false; m.userData.naoFundir = true; return m; });
  { const s = headSurface(-0.17, 0.34, 0.012); rig.sweat = mesh(sphere(0.028, 6, 5), '#9fd8ff', { pos: s.pos, scale: [0.8, 1.3, 0.6], parent: head }); rig.sweat.visible = false; rig.sweat.userData.naoFundir = true; }
  rig.tears = [1, -1].map((sx) => { const s = headSurface(sx * 0.1, 0.165, 0.008); const m = mesh(sphere(0.018, 6, 5), '#7fc8ff', { pos: s.pos, scale: [0.8, 1.8, 0.6], parent: head }); m.visible = false; m.userData.naoFundir = true; return m; });
  return rig;
}

// Aplica um estado de rosto: { eyeOpen, browRaise, browTilt, smile, mouthOpen, look:[x,y] }
export function applyFaceState(character, state = {}) {
  const f = { ...FACE_DEFAULT, ...state };
  const rig = character.faceRig;
  const eyeOpen = THREE.MathUtils.clamp(f.eyeOpen, 0, 1.3);
  rig.eyes.forEach((eye, i) => {
    eye.scale.set(1, Math.max(0.08, eyeOpen * (i === 0 ? f.eyeL ?? 1 : f.eyeR ?? 1)), 1);
    const base = eye.userData.base;
    eye.position.x = base[0] + f.look[0] * 0.015;
    eye.position.y = base[1] + f.look[1] * 0.015;
  });
  rig.brows.forEach((brow, i) => {
    const sx = i === 0 ? 1 : -1;
    brow.position.y = brow.userData.base[1] + (f.browRaise + (i === 0 ? f.browL || 0 : f.browR || 0)) * (rig.v8 ? rig.altoSobrancelha ?? 0.042 : 0.03);
    brow.rotation.z = sx * f.browTilt * THREE.MathUtils.degToRad(rig.v8 ? 30 : 24);
  });
  const open = THREE.MathUtils.clamp(f.mouthOpen, 0, 1);
  const smile = THREE.MathUtils.clamp(f.smile, -1, 1);
  rig.mouthOpen.scale.set((1 + Math.max(0, smile) * 0.35) * THREE.MathUtils.clamp(f.mouthWide ?? 1, 0.5, 1.5), Math.max(0.01, open * 0.9), 0.4);
  rig.mouthOpen.visible = open > 0.05;
  const curva = rig.v8 ? 0.18 : 0.25;
  rig.mouthLine.visible = open <= 0.05 && Math.abs(smile) < curva;
  rig.mouthArc.visible = open <= 0.05 && Math.abs(smile) >= curva;
  if (rig.dentes) { rig.dentes.visible = open > 0.25; rig.dentes.position.y = open * 0.03; rig.dentes.scale.x = rig.mouthOpen.scale.x; }
  rig.mouthArc.rotation.z = smile >= 0 ? Math.PI : 0;
  rig.mouthArc.scale.set(1, rig.v8 ? 0.6 * Math.abs(smile) + 0.12 : 0.45 * Math.abs(smile) + 0.05, 1);
  rig.mouthArc.position.y = smile >= 0 ? 0.01 : -0.015;
  if (rig.mouth) {
    const ms = f.mouthSide || 0;
    rig.mouth.position.x = rig.mouth.userData.base[0] + ms * 0.03;
    rig.mouth.rotation.z = ms * 0.18;
  }
  for (const b of rig.blush || []) { b.visible = (f.blush || 0) > 0.05; b.scale.set(1, 0.55, 0.25).multiplyScalar(0.6 + 0.4 * Math.min(1, f.blush || 0)); }
  if (rig.sweat) rig.sweat.visible = (f.sweat || 0) > 0.05;
  for (const l of rig.tears || []) l.visible = (f.tears || 0) > 0.05;
}

export function makeCharacter(userConfig = {}) {
  const c = merge(DEFAULT_CONFIG, userConfig);
  const { root, joints } = buildSkeleton();
  const w = c.build;
  const D = DIMS;
  const long = c.top.sleeves === 'long';
  const bottomColor = c.bottom.color;
  const vestido = c.top.type === 'vestido';
  const saiaLonga = c.bottom.type === 'saia_longa';
  const legsCovered = c.bottom.type === 'pants' && !vestido;
  const pernaNua = c.bottom.type === 'skirt' || vestido || saiaLonga;
  const corManga = c.top.type === 'regata' ? c.skin : c.top.color;

  // ---- tronco ----
  mesh(rbox(0.34 * w, 0.17, 0.22, 0.05), bottomColor, { pos: [0, 0.04, 0], parent: joints.hips });
  mesh(rbox(0.36 * w, 0.23, 0.23, 0.05), c.top.color, { pos: [0, 0.09, 0], parent: joints.spine });
  mesh(rbox(0.43 * w, 0.33, 0.26, 0.07), c.top.color, { pos: [0, 0.14, 0], parent: joints.chest });
  if (c.top.stripe) {
    mesh(rbox(0.445 * w, 0.045, 0.275, 0.012), c.top.stripe, { pos: [0, 0.2, 0], parent: joints.chest });
    mesh(rbox(0.445 * w, 0.045, 0.275, 0.012), c.top.stripe, { pos: [0, 0.07, 0], parent: joints.chest });
  }
  mesh(cylinder(0.05, 0.055, 0.1, 7), c.skin, { pos: [0, 0.03, 0], parent: joints.neck });

  // ---- braços ----
  for (const side of ['L', 'R']) {
    mesh(sphere(0.07 * Math.sqrt(w)), corManga, { pos: [0, 0, 0], parent: joints['arm' + side] });
    mesh(rbox(0.115 * w, 0.28, 0.115, 0.045), corManga, { pos: [0, -0.12, 0], parent: joints['arm' + side] });
    mesh(rbox(0.095 * w, 0.25, 0.095, 0.04), long ? c.top.color : c.skin, { pos: [0, -0.115, 0], parent: joints['forearm' + side] });
    if (c.v8) {
      const luva = (c.acessorios || []).find((a) => (a.tipo || a) === 'luvas');
      v8.mao(joints['hand' + side], luva ? luva.cor || '#fdd835' : c.skin, side === 'L' ? 1 : -1);
    } else mesh(sphere(0.055), c.skin, { pos: [0, -0.035, 0], parent: joints['hand' + side] });
  }

  // ---- pernas ----
  for (const side of ['L', 'R']) {
    mesh(rbox(0.145 * w, 0.32, 0.145, 0.05), pernaNua ? c.skin : bottomColor, { pos: [0, -0.14, 0], parent: joints['leg' + side] });
    mesh(rbox(0.12 * w, 0.3, 0.12, 0.04), legsCovered ? bottomColor : c.skin, { pos: [0, -0.13, 0], parent: joints['shin' + side] });
    if (!calcar(c, joints['foot' + side])) {
      mesh(rbox(0.14 * w, 0.11, 0.25, 0.045), c.shoes, { pos: [0, -0.045, 0.05], parent: joints['foot' + side] });
      if (c.v8) v8.sola(c, joints['foot' + side]);
    }
  }
  if (c.bottom.type === 'skirt' && !vestido) {
    mesh(cylinder(0.2 * w, 0.28 * w, 0.26, 9), bottomColor, { pos: [0, -0.07, 0], parent: joints.hips });
  }
  if (saiaLonga && !vestido) mesh(cylinder(0.2 * w, 0.33 * w, 0.56, 10), bottomColor, { pos: [0, -0.22, 0], parent: joints.hips });

  // ---- cabeça ----
  const head = new THREE.Group();
  head.name = 'headGroup';
  head.scale.setScalar(c.headScale);
  joints.head.add(head);
  mesh(ico(2), c.skin, { pos: [0, D.head.cy, 0], scale: [D.head.rx, D.head.ry, D.head.rz], parent: head });
  const faceRig = buildFace(head, c.skin, c.face.brow, c.v8 ? { barba: c.face.beard } : null);
  const chapeu = HAT_NAO_COBRE.includes(c.hat.type) ? 'none' : c.hat.type;
  addHair(head, c.hair.style, c.hair.color, chapeu, !!c.v8);
  if (c.v8) v8.mechas(head, c.hair.style, c.hair.color, chapeu && chapeu !== 'none');
  const antesDoChapeu = head.children.length;
  addHat(head, c.hat.type, c.hat.color);
  // V8: chapéu 2,5 cm acima e sobrancelha contida, para ela não furar a aba.
  if (c.v8 && chapeu && chapeu !== 'none' && chapeu !== 'astronauta') {
    for (const o of head.children.slice(antesDoChapeu)) o.position.y += 0.025;
    faceRig.altoSobrancelha = 0.024;
  }
  if (c.face.glasses) { addGlasses(head); if (c.v8) v8.hastes(head); }
  if (c.v8 && c.face.beard) { v8.barba(head, c.face.facialHairColor); addFacialHair(head, { mustache: true }, c.face.facialHairColor); }
  else addFacialHair(head, c.face, c.face.facialHairColor);

  const itens74 = [];
  for (const lado of ['R','L']) {
    const mao = joints['hand'+lado];
    const item = c.v74 && naMao(mao, c, lado);
    if (item) itens74.push(item);
    else if (!c.v74 || c.itensLeves || !montarItem74(mao,c.held[lado])) addHeld(mao, c.held[lado]);
  }
  vestirTopo(c, joints);
  if (c.v8) v8.roupa(c, joints);
  addAcessorios(c, joints, head);

  // ---- escala e repouso ----
  root.scale.setScalar(c.height);
  const rest = {};
  const stoop = THREE.MathUtils.degToRad(c.stoop);
  if (stoop) {
    rest.spine = [stoop * 0.5, 0, 0];
    rest.chest = [stoop * 0.6, 0, 0];
    rest.head = [-stoop * 0.7, 0, 0];
  }

  root.traverse((o) => { if (o.isMesh && !o.userData.semSombra) { o.castShadow = true; o.receiveShadow = true; } });

  const character = {
    name: c.name,
    config: c, itens74,
    root,
    joints,
    faceRig,
    rest,
    seed: hashSeed(c.name),
    heightScale: c.height,
  };
  root.name = `personagem:${c.name}`;
  root.userData.character = character;
  applyFaceState(character, FACE_DEFAULT);
  return character;
}

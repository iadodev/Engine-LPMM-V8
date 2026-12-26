// Placa com texto desenhado em canvas (lousa, telas, letreiros). No Node (testes) vira uma placa lisa.
import * as THREE from 'three';
import { versaoDoCenario } from './kit.js';
import { geometriaTexto, suportaTexto } from '../../engine/v8/art/alphabet.js';

// V8: letras em malha, sem textura. O fundo, quando pedido, é uma chapa logo atrás.
function placaVetorial(texto, w, h, cor, fundo, emissivo) {
  const tinta = new THREE.Color(cor);
  const mat = emissivo ? new THREE.MeshBasicMaterial({ color: tinta, toneMapped: false })
    : new THREE.MeshStandardMaterial({ color: tinta, emissive: tinta, emissiveIntensity: 0.22, roughness: 0.6 });
  const m = new THREE.Mesh(geometriaTexto(texto, { w: w * 0.92, h: h * (/\n/.test(texto) ? 0.86 : 0.7) }), mat);
  if (fundo) {
    const chapa = new THREE.Mesh(new THREE.PlaneGeometry(w, h), emissivo ? new THREE.MeshBasicMaterial({ color: fundo }) : new THREE.MeshStandardMaterial({ color: fundo, roughness: 0.6 }));
    chapa.position.z = -Math.min(0.004, h * 0.02);
    m.add(chapa);
  }
  return m;
}

export function placaTexto(parent, texto, w, h, { cor = '#ffffff', fundo = null, fonte = '900 {s}px "Arial Black", Impact, sans-serif', emissivo = false, ajustar = false, resolucao = 512, pos = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  if (versaoDoCenario() === 8 && String(texto ?? '').trim() && suportaTexto(texto)) {
    const m = placaVetorial(String(texto), w, h, cor, fundo, emissivo);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = false;
    parent.add(m);
    return m;
  }
  let mat;
  if (typeof document === 'undefined' || !texto) {
    mat = new THREE.MeshBasicMaterial({ color: fundo || '#333333' });
    if (!fundo) mat.visible = false;
  } else {
    const c = document.createElement('canvas');
    const R = resolucao;
    c.width = R;
    c.height = Math.max(64, Math.round((R * h) / w));
    const g = c.getContext('2d');
    if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height); }
    const linhas = String(texto).split('\n');
    const s = Math.min(c.height / (linhas.length * 1.25), (R * 0.9) / Math.max(...linhas.map((l) => l.length * 0.62), 1));
    g.font = fonte.replace('{s}', s);
    g.fillStyle = cor;
    if (ajustar) {
      const largura = Math.max(...linhas.map(l=>g.measureText(l).width));
      if (largura > R * .958) g.font = fonte.replace('{s}', s * R * .958 / largura);
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    linhas.forEach((l, i) => g.fillText(l, R / 2, c.height / 2 + (i - (linhas.length - 1) / 2) * s * 1.2));
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !fundo, toneMapped: !emissivo });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = false;
  parent.add(m);
  return m;
}

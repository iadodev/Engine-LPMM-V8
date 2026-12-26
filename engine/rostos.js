// V8: etiqueta, rótulo, carimbo e título não caem em cima de rosto. Conta pura, igual no DOM (sobreposicao.js) e na camada 2D do Rust.
// A posição sai de três instantes do intervalo (câmera e trajeto daquele instante), uma vez por elemento, e fica parada.
const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
// caixas: [centro x, centro y, largura, altura]
const cruzam = (a, b) => Math.max(0, (a[2] + b[2]) / 2 - Math.abs(a[0] - b[0])) > 0 && Math.max(0, (a[3] + b[3]) / 2 - Math.abs(a[1] - b[1])) > 0;
const coberto = (a, c) => {
  const eixo = (i) => Math.max(0, Math.min(a[i] + a[i + 2] / 2, c[i] + c.r) - Math.max(a[i] - a[i + 2] / 2, c[i] - c.r));
  return (eixo(0) * eixo(1)) / (4 * c.r * c.r || 1);
};

export function criarDesvio({ W, H, sb, camera, ponto3d }) {
  const u = H / 1920;
  const cache = new WeakMap();
  const postos = new WeakMap(); // cena -> textos já movidos, para um não ir para cima do outro
  const legY = sb.legendas?.posicaoY ?? 0.68;
  const legenda = sb.legendas?.ativo === false ? null : [W / 2, (legY + 0.025) * H, W, 0.12 * H];

  function visao(cam) {
    const f = unit(menos(cam.alvo, cam.posicao));
    const d = unit(cruz(f, [0, 1, 0]));
    const c = cruz(d, f);
    const k = H / 2 / Math.tan((cam.fov * Math.PI) / 360);
    return (p) => {
      const v = menos([p.x, p.y, p.z], cam.posicao);
      const z = escalar(v, f);
      return z > 0.1 ? [W / 2 + (escalar(v, d) / z) * k, H / 2 - (escalar(v, c) / z) * k, k / z] : null;
    };
  }

  // base(projetar, t) -> centro onde o elemento ficaria; devolve o novo centro ou null (nada muda)
  return function desviar(chave, cena, de, ate, largura, altura, base) {
    if (cache.has(chave)) return cache.get(chave);
    const gente = Object.values(cena.ents || {}).filter((e) => e.tipo === 'personagem');
    if (!gente.length) return null;
    const vistas = [0.2, 0.5, 0.8].map((q) => {
      const t = de + (ate - de) * q;
      const proj = visao(camera(cena, t));
      const caixa = [...base(proj, t), largura, altura];
      const cabecas = [];
      for (const e of gente) {
        // shortcut: altura da cabeça pela pose em pé ou sentada; deitado/agachado pede a junta posada no instante.
        const p = proj(ponto3d(cena, { ancora: e.id, alturaRel: /sent/i.test(JSON.stringify(e.def || {})) ? 0.68 : 0.87 }, t));
        if (p) cabecas.push(Object.assign([p[0], p[1]], { r: 0.2 * (e.escala || 1) * p[2] }));
      }
      return { caixa, cabecas };
    });
    let lugar = null;
    const tapa = (caixa, cabecas) => cabecas.some((c) => coberto(caixa, c) > 0.15);
    if (vistas.some((v) => tapa(v.caixa, v.cabecas))) {
      const outros = (postos.get(cena) || []).filter((o) => o.de < ate && de < o.ate);
      const meiaL = largura / 2; const meiaA = altura / 2;
      const x0 = Math.max(0.04 * W + meiaL, Math.min(0.96 * W - meiaL, vistas[1].caixa[0]));
      const y0 = vistas[1].caixa[1];
      busca: for (let i = 0; i <= 80; i++) {
        const s = i * 24 * u;
        for (const [x, y] of [[x0, y0 - s], [x0, y0 + s], [x0 - s, y0], [x0 + s, y0]]) {
          const caixa = [x, y, largura, altura];
          if (x - meiaL < 0.039 * W || x + meiaL > 0.961 * W || y - meiaA < 0.06 * H || y + meiaA > 0.88 * H) continue;
          if ((legenda && cruzam(caixa, legenda)) || outros.some((o) => cruzam(caixa, o.caixa)) || vistas.some((v) => tapa(caixa, v.cabecas))) continue;
          lugar = [x, y];
          if (!postos.has(cena)) postos.set(cena, []);
          postos.get(cena).push({ de, ate, caixa });
          break busca;
        }
      }
    }
    cache.set(chave, lugar);
    return lugar;
  };
}

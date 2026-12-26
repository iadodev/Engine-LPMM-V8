// Mixagem V8: a música acompanha o clima do filme e abre espaço para o efeito que importa.
import { SR } from './sintetizador.mjs';
import { LOOPS } from './efeitos.mjs';

// ---------- clima: tirado dos sons que o filme já tem (e da batida da cena) ----------
const CLIMAS = {
  desastre: /^(cabo|impacto|explosao|boom|colisao|trovao|erro|falha|plateia_susto)$/,
  descoberta: /^(descoberta|uau)$/,
  vitoria: /^(acerto|sucesso|conclusao|vitoria|aplausos|plateia_alivio)$/,
};
const BATIDA = { erro: 'desastre', tensao: 'desastre', acerto: 'vitoria', final: 'vitoria' };

export function trechosDeClima(cenas, cues) {
  const marcos = cenas.filter((c) => BATIDA[c.batida]).map((c) => ({ de: c.inicio, clima: BATIDA[c.batida] }));
  for (const q of cues) {
    const clima = Object.keys(CLIMAS).find((k) => CLIMAS[k].test(q.som));
    // baque baixinho (objeto içado que pousa, 0,3) não é desastre
    if (clima && (clima === 'desastre' ? q.vol > 0.3 : q.vol >= 0.25)) marcos.push({ de: q.em, clima });
  }
  marcos.sort((a, b) => a.de - b.de);
  const trechos = [];
  marcos.forEach((m, i) => {
    const cena = cenas.find((c) => m.de >= c.inicio && m.de < c.fim);
    const ate = Math.min(marcos[i + 1]?.de ?? Infinity, Math.max(cena?.fim ?? 0, m.de + 1.5));
    const antes = trechos.at(-1);
    if (antes && antes.clima === m.clima && m.de <= antes.ate + 0.05) antes.ate = Math.max(antes.ate, ate);
    else if (ate > m.de) trechos.push({ de: m.de, ate, clima: m.clima });
  });
  // menos de 1 s de outra música soa como falha
  return trechos.filter((t) => t.ate - t.de >= 1);
}

// estilo de cada clima; o segundo vale quando o filme já usa o primeiro
const ESTILO = { desastre: ['tenso', 'misterio'], descoberta: ['curiosidade', 'tecnologia'], vitoria: ['alegre', 'aventura'] };
const rms = (a, b, i0 = 0, i1 = a.length) => {
  let q = 0;
  const de = Math.max(0, i0), ate = Math.min(a.length, i1);
  for (let i = de; i < ate; i++) q += a[i] * a[i] + b[i] * b[i];
  return Math.sqrt(q / Math.max(1, 2 * (ate - de)));
};

// Troca (com cruzamento de 0,25 s) a música base pela do clima em cada trecho. `gerar(estilo)` devolve {L, R} no mesmo andamento.
export function vestirClima(m, trechos, base, gerar) {
  const cache = {};
  const volume = rms(m.L, m.R);
  const rampa = 0.25 * SR;
  for (const t of trechos) {
    const estilo = ESTILO[t.clima][ESTILO[t.clima][0] === base ? 1 : 0];
    const alt = (cache[estilo] ||= (() => { const x = gerar(estilo); return { ...x, k: volume / (rms(x.L, x.R) || 1) }; })());
    const de = t.de * SR, ate = t.ate * SR;
    for (let i = Math.max(0, Math.floor(de - rampa / 2)); i < Math.min(m.L.length, alt.L.length, ate + rampa / 2); i++) {
      const w = Math.min(1, (i - de) / rampa + 0.5, (ate - i) / rampa + 0.5);
      if (w <= 0) continue;
      m.L[i] += (alt.L[i] * alt.k - m.L[i]) * w;
      m.R[i] += (alt.R[i] * alt.k - m.R[i]) * w;
    }
  }
}

// ---------- abrir espaço para o efeito ----------
const FUNDO = /^(passo|tique|tecido|digitacao|sinal_pedestre)/;
export const importante = (c) => !LOOPS.has(c.som) && !FUNDO.test(c.som) && c.vol >= 0.2;

// Na janela de 100 ms mais forte de cada efeito, a música fica pelo menos `margem` dB abaixo dele (até -10 dB de corte).
// Devolve a medida de antes e depois, em dB (efeito menos música).
export function abaixarPorEfeitos(ML, MR, EL, ER, cues, { margem = 3, piso = 0.3 } = {}) {
  const ganho = new Float32Array(ML.length).fill(1);
  const jan = SR / 10, subida = 0.08 * SR, descida = 0.35 * SR;
  const medidas = [];
  for (const c of cues.filter(importante)) {
    const i0 = Math.round(c.em * SR);
    let onde = i0, efeito = 0;
    for (let i = i0; i < i0 + 0.8 * SR && i < ML.length; i += jan / 2) {
      const x = rms(EL, ER, i, i + jan);
      if (x > efeito) { efeito = x; onde = i; }
    }
    const musica = rms(ML, MR, onde, onde + jan);
    if (!efeito || !musica) continue;
    const alvo = Math.max(piso, Math.min(1, efeito / (musica * 10 ** (margem / 20))));
    const antes = 20 * Math.log10(efeito / musica);
    medidas.push({ som: c.som, em: c.em, antes: +antes.toFixed(1), depois: +(antes - 20 * Math.log10(alvo)).toFixed(1) });
    if (alvo >= 1) continue;
    // efeito comprido (plateia, aplausos): a música fica baixa enquanto ele estiver a menos de 6 dB do próprio máximo
    let ultimo = onde;
    while (ultimo + jan / 2 < i0 + 2 * SR && rms(EL, ER, ultimo + jan / 2, ultimo + 1.5 * jan) > efeito / 2) ultimo += jan / 2;
    const fim = ultimo + jan + 0.2 * SR;
    for (let i = Math.max(0, Math.floor(i0 - subida)); i < Math.min(ML.length, fim + descida); i++) {
      const w = Math.max(0, Math.min(1, (i - i0) / subida + 1, (fim - i) / descida + 1));
      ganho[i] = Math.min(ganho[i], 1 - (1 - alvo) * w);
    }
  }
  for (let i = 0; i < ML.length; i++) { ML[i] *= ganho[i]; MR[i] *= ganho[i]; }
  return medidas;
}

// Autoteste: em assento baixo, a sola de quem está sentado para no piso (antes a canela ficava a 90° e o pé afundava).
// Do assento padrão (0,34 m) para cima nada muda. Roda sozinho (node tests/v7/pernas_sentado.mjs) ou por testarPernasSentadoV7().
import { pathToFileURL } from 'node:url';
import { sampleClip } from '../../assets/animations/animator.js';
import { CLIPS, legReach } from '../../assets/animations/clips.js';
import { HIP_HEIGHT } from '../../assets/characters/skeleton.js';

export function testarPernasSentadoV7() {
  const falhas = [];
  const sentar = Object.keys(CLIPS).filter((c) => CLIPS[c].params?.seatHeight && CLIPS[c].grounded === false);
  if (!sentar.includes('sit')) falhas.push('clip "sit" não encontrado');
  for (const c of sentar) for (const h of [0.12, 0.2, 0.3]) for (const t of [0.3, 1, 2.2]) {
    const pose = sampleClip(c, t, { seatHeight: h });
    const sola = HIP_HEIGHT + (pose.hipsPos?.[1] ?? 0) - Math.max(legReach(pose, 'L').y, legReach(pose, 'R').y);
    if (sola < -0.002) falhas.push(`${c} com assento de ${h} m (t=${t}): pé ${(-sola * 100).toFixed(1)} cm abaixo do piso`);
  }
  const padrao = sampleClip('sit', 1, { seatHeight: 0.34 });
  if (padrao.shinL[0] !== 90 || padrao.shinR[0] !== 90) falhas.push('o assento padrão mudou de pose');
  return falhas;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const falhas = testarPernasSentadoV7();
  console.log(falhas.length ? `✗ ${falhas.join('\n✗ ')}` : '✓ pernas_sentado');
  process.exit(falhas.length ? 1 : 0);
}

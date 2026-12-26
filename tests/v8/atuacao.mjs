// Atuação da V8: sem salto entre quadros, nunca parado mais de 1 s, antecipação e assentamento, V7 idêntica.
// node tools/v8/vez.mjs leve node tests/v8/atuacao.mjs
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {makePreset, animate, sampleClip, CLIPS} from '../../assets/index.js'
import {overlayPose} from '../../assets/animations/animator.js'

const ch = makePreset('homem')
ch.seed = 0
const v8 = (on) => { ch.atua8 = on }
const graus = (a, b) => {
  let m = 0
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'face' || k === 'hipsPos') continue
    const x = a[k] || [0, 0, 0], y = b[k] || [0, 0, 0]
    for (let i = 0; i < 3; i++) m = Math.max(m, Math.abs(x[i] - y[i]))
  }
  return m
}
// congelado = menor movimento (graus) visto em qualquer janela de 1 s
const vivo = (l, de, ate) => {
  let menor = Infinity
  for (let a = de; a + 1 <= ate; a += .25) {
    const p0 = animate(ch, l, a)
    let m = 0
    for (let t = a; t <= a + 1; t += 1 / 30) m = Math.max(m, graus(p0, animate(ch, l, t)))
    menor = Math.min(menor, m)
  }
  return menor
}

const FRACOS = ['idle', 'facepalm', 'fall', 'look_up', 'look_down', 'surprised', 'point', 'apontar_frente', 'shrug', 'present',
  'sit', 'scared', 'cheer', 'laugh', 'limpar_testa', 'cocar_cabeca', 'maos_joelhos', 'wave', 'walk', 'proteger_cabeca', 'levantar_do_chao']
const antes = [], depois = []
for (const n of FRACOS) {
  // entra depois de um buraco e sai para andar: cobre começo, troca e fim
  const l = [[{clip: 'idle', start: 0, end: .8}, {clip: n, start: 1, end: 5}, {clip: 'walk', start: 5, end: 6, fade: .25}]]
  v8(false); antes.push(vivo(l, 1.5, 5))
  v8(true); depois.push(vivo(l, 1.5, 5))
  // salto: mais de 7° em 1/600 s (o joelho da marcha, por si, chega a 6,1°)
  let ant = animate(ch, l, 0)
  for (let i = 1; i <= 3800; i++) {
    const p = animate(ch, l, i / 600)
    assert.ok(graus(ant, p) < 7, `${n}: salto de ${graus(ant, p).toFixed(1)}° em t=${(i / 600).toFixed(3)}`)
    ant = p
  }
  // só depende de t
  const a = animate(ch, l, 2.345); animate(ch, l, 5.5); animate(ch, l, .1)
  assert.deepEqual(animate(ch, l, 2.345), a, n + ': pose depende da ordem dos quadros')
}
assert.ok(Math.min(...depois) >= 1.5, 'congelado por 1 s: ' + FRACOS.map((n, i) => n + ' ' + depois[i].toFixed(1)).filter((_, i) => depois[i] < 1.5))

// antecipação e assentamento num gesto de uma vez só
const gesto = (n, t) => animate(ch, [[{clip: n, start: 0}]], t)
v8(true)
assert.ok(gesto('facepalm', .08).armR[0] > 3, 'facepalm sem recuo antes de subir')
assert.ok(gesto('facepalm', .5).armR[0] < -105, 'facepalm não passa do ponto')
assert.ok(Math.abs(gesto('facepalm', 2).armR[0] + 100) < 4, 'facepalm não assenta')

// pernas e quadril não mudam com a vida: o pé continua onde o contato espera
for (const n of ['walk', 'idle']) for (const t of [.3, 1.7]) {
  v8(false); const a = gesto(n, t)
  v8(true); const b = gesto(n, t)
  for (const k of ['legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'hips', 'hipsPos']) assert.deepEqual(b[k], a[k], n + ' mexeu em ' + k)
}

// no chão: a sola (medida na malha) nunca passa de 1 cm para dentro, no clip inteiro e na troca para o seguinte
v8(true)
let fundo = 0, onde = ''
const sola = () => {
  ch.root.updateWorldMatrix(true, true)
  return Math.min(...['footL', 'footR'].map((n) => new Box3().setFromObject(ch.joints[n], true).min.y))
}
for (const n of ['fall', 'escorregar', 'levantar_do_chao', 'proteger_cabeca', 'surprised', 'cair_de_costas', 'ser_lancado', 'soterrado', 'sit_floor', 'lie_down', 'kneel', 'crouch', 'sit']) {
  const l = [[{clip: n, start: 0, end: 3}, {clip: 'levantar_do_chao', start: 3, end: 5}]]
  for (let t = 0; t <= 5; t += 1 / 30) {
    animate(ch, l, t)
    const y = sola()
    if (y < fundo) { fundo = y; onde = n + ' t=' + t.toFixed(2) }
  }
}
assert.ok(fundo >= -.01, `pé ${(-fundo * 100).toFixed(1)} cm dentro do chão em ${onde}`)

// sem atua8 (V7 e anteriores): a pose é só o clip original por cima do idle, sem vida, atraso nem versão nova
v8(false)
for (const n of Object.keys(CLIPS)) for (const t of [.5, 2.6])
  assert.deepEqual(animate(ch, [[{clip: n, start: 0}]], t), overlayPose(sampleClip('idle', t), sampleClip(n, t)), n + ': V7 mudou')

const duros = (v) => v.filter((x) => x < 1.5).length
console.log(`atuação ok: ${FRACOS.length} clips; quase congelados (< 1,5° em 1 s) V7 ${duros(antes)} -> V8 ${duros(depois)}; pior janela V7 ${Math.min(...antes).toFixed(2)}° -> V8 ${Math.min(...depois).toFixed(2)}°`)

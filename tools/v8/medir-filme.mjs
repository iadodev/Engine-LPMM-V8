// Verificação do MP4 decodificado. As medições de som incluem a mixagem completa.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

export function medirFilme(video,frases,frames){
  function decode(...args){
    return execFileSync('ffmpeg',['-v','error','-xerror','-i',video,...args,'-'],{maxBuffer:48*1024*1024})
  }
  const rate=16000
  const raw=decode('-map','0:a:0','-ac','1','-ar',String(rate),'-f','f32le')
  const pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
  let last=0
  const mix=frases.map(({inicio,fim},i)=>{
    assert.ok(inicio>=last&&fim>inicio&&fim*rate<=pcm.length,'Tempo inválido na frase '+(i+1))
    last=fim
    const v=pcm.subarray(Math.floor(inicio*rate),Math.round(fim*rate))
    const rms=10*Math.log10(v.reduce((sum,s)=>sum+s*s,0)/v.length)
    assert.ok(Number.isFinite(rms)&&rms>-60,'Mixagem silenciosa na frase '+(i+1))
    return {inicio,fim,rmsDbFS:+rms.toFixed(2)}
  })
  const pixels=decode('-map','0:v:0','-vf','scale=108:192:flags=area','-pix_fmt','gray','-fps_mode','passthrough','-f','rawvideo')
  const size=108*192
  assert.equal(pixels.length,frames*size)
  let iguais=0,maiorSerie=1,serie=1
  const vazios=[]
  for(let i=0;i<frames;i++){
    const frame=pixels.subarray(size*i,size*(i+1))
    if(frame.every(x=>x<8)||frame.every(x=>x>247))vazios.push(i)
    if(i&&frame.equals(pixels.subarray(size*(i-1),size*i))){
      iguais++
      maiorSerie=Math.max(maiorSerie,++serie)
    }else serie=1
  }
  assert.deepEqual(vazios,[],'Quadros totalmente pretos ou brancos')
  return {frames,amostra:'108x192 luma',vazios,paresSucessivosIguais:iguais,maiorSerie,mix}
}

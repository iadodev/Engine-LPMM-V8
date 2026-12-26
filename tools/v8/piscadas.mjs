// Acha quadros isolados estragados num MP4: diferentes dos dois vizinhos, que se parecem entre si.
// Clarão (véu branco sobre o mesmo desenho) e sacudida (o mesmo desenho alguns pixels ao lado) não são defeito.
// node tools/v8/piscadas.mjs video.mp4 [outro.mp4...]     sai com código 1 se achar algum
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
export const L=54,A=96
const N=L*A,BLOCO=6,ALCANCE=3
const dif=(x,y)=>{let s=0;for(let k=0;k<N;k++)s+=Math.abs(x[k]-y[k]);return s/N}

// Quadro liso (preto, branco) não tem desenho para reconhecer: nunca conta como clarão.
function liso(x){let m=0,d=0;for(let k=0;k<N;k++)m+=x[k];m/=N;for(let k=0;k<N;k++)d+=Math.abs(x[k]-m);return d/N<8}
// claro = base + k·(255 − base): o que sobra depois de tirar o véu.
function sobraVeu(claro,base){
  let ab=0,bb=0
  for(let k=0;k<N;k++){const b=255-base[k];ab+=(claro[k]-base[k])*b;bb+=b*b}
  const v=Math.min(.8,Math.max(0,ab/(bb||1)));let s=0
  for(let k=0;k<N;k++)s+=Math.abs(claro[k]-base[k]-v*(255-base[k]))
  return s/N
}
// Cada bloco de x é procurado em y a até ALCANCE pixels.
function sobraMovimento(x,y){
  let total=0
  for(let by=0;by<A;by+=BLOCO)for(let bx=0;bx<L;bx+=BLOCO){
    let melhor=Infinity
    for(let dy=-ALCANCE;dy<=ALCANCE;dy++)for(let dx=-ALCANCE;dx<=ALCANCE;dx++){
      let s=0
      for(let j=by;j<by+BLOCO&&s<melhor;j++){const v=Math.min(A-1,Math.max(0,j+dy))*L
        for(let i=bx;i<bx+BLOCO;i++)s+=Math.abs(x[j*L+i]-y[v+Math.min(L-1,Math.max(0,i+dx))])}
      if(s<melhor)melhor=s
    }
    total+=melhor
  }
  return total/N
}

// b: quadros cinza L×A em sequência. Devolve [{i,tipo}] com tipo 'piscada', 'clarao' ou 'movimento'.
export function analisar(b){
  const q=i=>b.subarray(i*N,(i+1)*N),n=b.length/N,achados=[]
  for(let i=1;i<n-1;i++){
    const x=q(i),antes=q(i-1),depois=q(i+1),m=Math.min(dif(x,antes),dif(x,depois))
    if(!(m>4&&m>2.2*dif(antes,depois)))continue
    const clarao=!liso(x)&&[antes,depois].some(v=>!liso(v)&&Math.min(sobraVeu(x,v),sobraVeu(v,x))<6)
    // Nos dois sentidos: objeto que some é achado no fundo, mas não é achado o que havia antes dele.
    const sobra=()=>Math.max(Math.min(sobraMovimento(x,antes),sobraMovimento(x,depois)),Math.min(sobraMovimento(antes,x),sobraMovimento(depois,x)))
    // Medido nos estudos: sacudida deixa de 0,50 a 0,57 da diferença; defeito de verdade, de 0,73 a 1.
    achados.push({i,tipo:clarao?'clarao':sobra()<.65*m?'movimento':'piscada'})
  }
  return achados
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error('Uso: piscadas.mjs video.mp4')
  for(const arquivo of process.argv.slice(2)){
    const r=spawnSync('ffmpeg',['-v','error','-i',arquivo,'-an','-vf',`scale=${L}:${A}:flags=area,format=gray`,'-f','rawvideo','-'],{maxBuffer:2**30})
    const b=r.stdout,n=b.length/N,[p,q]=spawnSync('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=r_frame_rate','-of','csv=p=0',arquivo]).stdout.toString().split('/').map(parseFloat),fps=p/q
    if(r.status||!(fps>0)||!Number.isInteger(n)||n<3)throw Error('Vídeo ilegível: '+arquivo+' '+r.stderr)
    const achados=analisar(b),em=t=>achados.filter(a=>a.tipo===t).map(a=>(a.i/fps).toFixed(2)+'s').join(', ')
    const ruins=em('piscada'),ignorados=['clarao','movimento'].filter(em).map(t=>t+' em '+em(t)).join('; ')
    console.log(arquivo,n+' quadros',ruins?'PISCADAS em '+ruins:'sem piscadas',ignorados&&'(ignorado: '+ignorados+')')
    if(ruins)process.exitCode=1
  }
}

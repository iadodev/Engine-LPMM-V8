// Comparação comum aos dois cortes, sem depender do ambiente Python dos estudos históricos.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../../benchmarks/referencias/22/',import.meta.url))
const width=90,height=160
function pixels(file) {
  const data=execFileSync('ffmpeg',['-v','error','-i',base+file,'-vf','scale=90:160:flags=bicubic','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
  if(data.length!==width*height*3)throw Error('Tamanho de imagem inválido em '+file)
  return data
}
const round=x=>Number(x.toFixed(4))
function difference(a,b){
  let sum=0
  for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i])
  return round(sum/a.length)
}
function signature(data){
  const y=Float64Array.from({length:width*height},(_,i)=>.2126*data[i*3]+.7152*data[i*3+1]+.0722*data[i*3+2])
  let sum=0,mass=0,cx=0,cy=0
  for(let i=0;i<y.length;i++){
    const x=i%width,row=Math.floor(i/width)
    const l=x?1:0,r=x<width-1?1:0,u=row?1:0,d=row<height-1?1:0
    const dx=(y[i+r]-y[i-l])/(r+l),dy=(y[i+d*width]-y[i-u*width])/(d+u)
    const weight=Math.hypot(dx,dy)
    sum+=y[i];mass+=weight;cx+=x*weight;cy+=row*weight
  }
  if(mass===0)throw Error('Quadro sem bordas')
  return [sum/y.length,cx/mass/width,cy/mass/height]
}
const reference=pixels('referencia.jpg'),[lum,x,y]=signature(reference)
function compare(file){
  const image=pixels(file),[current,a,b]=signature(image)
  return {arquivo:file,erro_rgb:difference(image,reference),desvio_luz:round(current-lum),desvio_centro_de_bordas:round(Math.hypot(a-x,b-y))}
}
const report={metodo:'FFmpeg bicúbico, RGB24 a 90 × 160. A mesma redução foi aplicada às três imagens. A série histórica usou Pillow.',anterior:compare('v8/render.png'),atual:compare('travessia/frame1.png'),mudanca_extremos:difference(pixels('travessia/frame0.png'),pixels('travessia/frame2.png'))}
fs.writeFileSync(base+'travessia/metricas.json',JSON.stringify(report,null,2)+'\n')
console.log(report)

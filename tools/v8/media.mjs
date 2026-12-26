import fs from 'node:fs'
import {pipeline} from 'node:stream'
// Um trecho por requisição. Leituras independentes para busca e para o filme inteiro.
export function serveVideo(req,res,file){
  fs.stat(file,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404).end('not found');return}
    const size=stat.size,requested=req.method==='GET'&&req.headers.range
    const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'no-store'}
    const match=typeof requested==='string'&&/^bytes=(\d*)-(\d*)$/.exec(requested)
    let from=0,to=size-1,status=200
    if(match&&(match[1]||match[2])){
      if(!match[1])from=Math.max(0,size-Number(match[2]))
      else{
        from=Number(match[1])
        if(match[2])to=Math.min(to,Number(match[2]))
      }
      if(from>=size||from>to){
        res.writeHead(416,{...headers,'Content-Range':'bytes */'+size}).end()
        return
      }
      headers['Content-Range']='bytes '+from+'-'+to+'/'+size
      status=206
    }
    res.writeHead(status,{...headers,'Content-Length':to-from+1})
    if(!size||req.method==='HEAD'){res.end();return}
    pipeline(fs.createReadStream(file,{start:from,end:to}),res,e=>{
      if(e&&e.code!=='ERR_STREAM_PREMATURE_CLOSE'&&e.code!=='ECONNRESET')console.error('Falha lendo o vídeo',file,e)
    })
  })
}

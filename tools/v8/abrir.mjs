import { startServer } from '../serve.mjs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../../', import.meta.url)))
delete process.env.ESTUDIO_REDE
const port=5173
const base='http://127.0.0.1:'+port
const cinema=base+'/benchmarks/cidade/cinema/index.html'
let owner
try {
  owner=await startServer(port)
} catch(error) {
  if(error.code!=='EADDRINUSE') throw error
}
try {
  const response=await fetch(cinema,{signal:AbortSignal.timeout(8000),redirect:'error'})
  if(!response.ok||!(await response.text()).includes('Entre o mar e a serra')) throw Error('Confira se outro aplicativo ocupa a porta '+port)
  console.log('LPMM V8 8.0.0\nEstudio  '+base+'/\nFilme    '+cinema+'\nCidade   '+base+'/preview/cidade-v8.html')
  if(owner)console.log('Para encerrar o servidor, feche esta janela ou use Ctrl+C.')
  if(!process.argv.includes('--sem-navegador') && process.platform==='win32'){
    spawn('explorer.exe',[base+'/'],{stdio:'ignore',windowsHide:true}).on('error',e=>console.error(e.message)).unref()
  }
} catch(error) {
  owner?.server.close()
  throw error
}

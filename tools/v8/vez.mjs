// Fila do computador: vários agentes, 8 GB de memória. Espera a vez, roda o comando e devolve a vaga.
// node tools/v8/vez.mjs pesado|leve node tests/v8/pecas.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn} from 'node:child_process'
const VAGAS={pesado:1,leve:2},[tipo,...cmd]=process.argv.slice(2),VENCE=30000
if(!VAGAS[tipo]||!cmd.length)throw Error('Uso: vez.mjs pesado|leve <comando>')
const pasta=process.env.LPMM_VEZ??path.join(os.tmpdir(),'lpmm-vez');fs.mkdirSync(pasta,{recursive:true})
const pausa=ms=>new Promise(r=>setTimeout(r,ms))
// shortcut: dois agentes podem tomar juntos uma vaga vencida; se faltar memória por isso, trocar por um servidor de fila.
const tomar=()=>{for(let i=0;i<VAGAS[tipo];i++){
  const f=path.join(pasta,tipo+i)
  try{if(Date.now()-fs.statSync(f).mtimeMs>VENCE)fs.unlinkSync(f)}catch{}
  try{fs.writeFileSync(f,process.pid+' '+cmd.join(' '),{flag:'wx'});return f}catch{}
}}
let vaga,avisou=false
while(os.freemem()<5e8||!(vaga=tomar())){if(!avisou){avisou=true;console.error('esperando a vez ('+tipo+')')}await pausa(700+Math.random()*600)}
const bate=setInterval(()=>{try{fs.utimesSync(vaga,new Date(),new Date())}catch{}},5000)
const solta=()=>{clearInterval(bate);try{fs.unlinkSync(vaga)}catch{}}
const p=spawn(cmd[0]==='node'?process.execPath:cmd[0],cmd.slice(1),{stdio:'inherit'})
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>p.kill())
p.on('error',e=>{solta();console.error(e.message);process.exit(1)})
p.on('close',c=>{solta();process.exit(c??1)})

// A fila nunca passa do número de vagas, devolve a vaga e repassa o código de saída.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn} from 'node:child_process'
const pasta=fs.mkdtempSync(path.join(os.tmpdir(),'vez-')),log=path.join(pasta,'log'),env={...process.env,LPMM_VEZ:path.join(pasta,'fila')}
const roda=(tipo,js)=>new Promise(r=>spawn(process.execPath,['tools/v8/vez.mjs',tipo,'node','-e',js,log],{env,stdio:'ignore'}).on('close',r))
const passo="const f=require('fs'),l=process.argv[1];f.appendFileSync(l,'+');setTimeout(()=>f.appendFileSync(l,'-'),250)"
for(const [tipo,max] of [['pesado',1],['leve',2]]){
  fs.writeFileSync(log,'');assert.deepEqual(await Promise.all([1,2,3,4].map(()=>roda(tipo,passo))),[0,0,0,0])
  let n=0,pico=0;for(const c of fs.readFileSync(log,'utf8')){n+=c==='+'?1:-1;pico=Math.max(pico,n)}
  assert.equal(n,0);assert.ok(pico<=max,tipo+' com '+pico+' ao mesmo tempo')
}
assert.equal(await roda('leve','process.exit(3)'),3);assert.deepEqual(fs.readdirSync(env.LPMM_VEZ),[])
fs.rmSync(pasta,{recursive:true});console.log('fila do computador OK')

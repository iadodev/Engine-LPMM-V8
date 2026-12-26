// Média ponderada de um parecer. notas.json: {avaliador,data,obra,cenas:[{cena,ideia,enquadramento,modelagem,movimento,luz,legenda,defeito}]}
// node tools/v8/notas.mjs benchmarks/conclusao/critica/<rodada>
import fs from 'node:fs'
const pasta=process.argv[2],{criterios,meta}=JSON.parse(fs.readFileSync('tests/v8/dados/criterios-visuais.json','utf8'))
const parecer=JSON.parse(fs.readFileSync(pasta+'/notas.json','utf8')),soma=criterios.reduce((a,c)=>a+c.peso,0)
for(const c of parecer.cenas){
  for(const {id} of criterios)if(!(c[id]>=0&&c[id]<=5))throw Error('Nota ausente: cena '+c.cena+' '+id)
  c.nota=+(criterios.reduce((a,k)=>a+k.peso*c[k.id],0)/soma).toFixed(2)
}
const media=f=>+(parecer.cenas.reduce((a,c)=>a+f(c),0)/parecer.cenas.length).toFixed(2)
parecer.media=media(c=>c.nota);parecer.porCriterio=Object.fromEntries(criterios.map(k=>[k.id,media(c=>c[k.id])]))
parecer.naMeta=parecer.cenas.filter(c=>c.nota>=meta).length
fs.writeFileSync(pasta+'/notas.json',JSON.stringify(parecer,null,1))
console.log(parecer.media+'/5',parecer.naMeta+'/'+parecer.cenas.length+' na meta',JSON.stringify(parecer.porCriterio),'\n'+parecer.cenas.map(c=>c.cena+':'+c.nota).join(' '))

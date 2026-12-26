import {analisarArgs} from '../../tools/render-rust.mjs';
import {corpos74,vertices74} from '../../engine/orcamento74.js';
import {conferirObjetoNovo,montarObjetoNovo} from '../../assets/scenery/objetos_novos.js';
import {gerarModulo} from '../../tools/biblioteca.mjs';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import * as T from 'three';
export function testarLimites74V7(){
 const f=[];
 const cli=analisarArgs(['projeto','--perfil','alto','--qualidade','alta']);
 if(cli.perfil!=='alto'||cli.qualidade!=='alta')f.push('opções Rust');
 if(corpos74(5)<=64||corpos74(180)>=64||vertices74(2,30,1)<=vertices74(3,30,2))f.push('orçamento');
 const d={id:'vaso_teste',pecas:[
 {forma:'perfil',pontos:[[.1,0],[.3,.5],[.2,.7]]},
 {forma:'extrusao',pontos:[[0,0],[.1,0],[.05,.8]],profundidade:.05,espelhar:'x'},
 {forma:'tela',tam:[.2,.4],tela:'loja'},
 ...Array.from({length:81},(_,i)=>({forma:'chanfro',tam:[.3,.15,.15],pos:[0,i,0]}))]};
 f.push(...conferirObjetoNovo(d));
 const g=new T.Group();montarObjetoNovo(g,d,{});
 g.userData.update(.75);
 if(!g.getObjectByName('display')||new T.Box3().setFromObject(g).isEmpty())f.push('formas');
 if(!conferirObjetoNovo({...d,pecas:[{forma:'perfil',pontos:[[1,1]],lados:2000}]}).length)f.push('perfil inválido');
 // repetir não tem teto fixo: o que limita é o custo da malha
 const faixa=n=>({id:'faixa_teste',pecas:[{forma:'caixa',tam:[.05,.01,.3],repetir:{n,passo:[.4,0,0]}}]});
 if(conferirObjetoNovo(faixa(300)).length)f.push('300 repetições baratas recusadas');
 if(!conferirObjetoNovo(faixa(5000)).length||!conferirObjetoNovo(faixa(1.5)).length||!conferirObjetoNovo(faixa(0)).length)f.push('repetição cara ou inválida passou');
 const fg=new T.Group();montarObjetoNovo(fg,faixa(300),{});
 if(Math.abs(new T.Box3().setFromObject(fg).max.x-119.625)>.01||fg.children.length!==1)f.push('300 repetições: tamanho ou malha única');
 // objeto inválido na pasta não pode estragar o módulo que já funciona
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bib-'));
 try{
  const alvo=path.join(dir,'modulo.js');fs.writeFileSync(alvo,'anterior');fs.writeFileSync(path.join(dir,'ruim.json'),JSON.stringify(faixa(0)));
  let recusou=false;try{gerarModulo(dir,alvo)}catch{recusou=true}
  if(!recusou||fs.readFileSync(alvo,'utf8')!=='anterior')f.push('biblioteca gravou objeto inválido');
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 return f;
}

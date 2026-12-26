import {tom,tinta} from './garden.js'

// Só a prefeitura: casas e prédios já são trocados na V8 por assets/scenery/v72_casas.js.
const pedra=0xd9d2c4,branco=0xf6f3ea,vidro=tinta(0x6fa8cc,.2,.35),madeira=0x6b4128,latao=0xd8a93a,escuro=0x2b3036,telha=0xa9523a

export const L2_PREDIOS={
 prefeitura({t,parte},p){
  const cor=p.principal,F=1.5,piso=.6,topo=5.1
  // escadaria de três degraus e patamar
  for(let i=0;i<3;i++)t.caixa(tom(0xd9d2c4,.9+i*.05),0,.1+i*.2,2.55-i*.14,8.4-i*.2,.2,2.7-i*.3,.02)
  // corpo, rodapé, cunhais, cimalha e platibanda
  t.caixa(cor,0,(piso+topo)/2,-.75,8,topo-piso,4.5,.03).caixa(pedra,0,.35,-.75,8.14,.7,4.64,.03)
  t.caixa(branco,0,topo+.1,-.75,8.45,.22,4.95,.05).caixa(cor,0,topo+.45,-.75,8.1,.5,4.6,.02).caixa(branco,0,topo+.74,-.75,8.25,.1,4.75,.02)
  for(const x of [-3.96,3.96])for(const z of [F,-3])for(let y=.85;y<topo;y+=.36)t.caixa(branco,x,y,z,y%.72<.36?.34:.26,.3,y%.72<.36?.26:.34,.02)
  // janela alta: vão, vidro, caixilho, peitoril e verga
  const janela=(x,y,z,ry)=>t.em(x,y,z,()=>{
   t.caixa(branco,0,0,.03,1.04,1.84,.06,.01).caixa(vidro,0,0,.065,.86,1.66,.02,0)
   t.caixa(branco,0,0,.085,.05,1.66,.02,0);for(const h of [-.35,.35])t.caixa(branco,0,h,.085,.86,.045,.02,0)
   t.caixa(pedra,0,-.98,.1,1.2,.1,.2,.02).caixa(branco,0,1.02,.07,1.2,.14,.12,.02).placa(branco,[[-.6,1.09],[.6,1.09],[0,1.36]],.1)
  },0,ry)
  for(const x of [-3.15,-2.05,2.05,3.15])janela(x,2.3,F,0)
  for(const z of [.2,-1.7])for(const s of [-1,1])janela(s*4,2.3,z,s*Math.PI/2)
  for(const x of [-2.6,0,2.6])janela(x,2.3,-3,Math.PI)
  // porta dupla de 2,1 m com bandeira de vidro
  t.caixa(pedra,0,piso+1.25,F+.03,1.78,2.56,.08,.01).caixa(vidro,0,piso+2.31,F+.08,1.5,.3,.03,0)
  for(const s of [-1,1]){
   t.caixa(madeira,s*.375,piso+1.05,F+.09,.73,2.1,.07,.012)
   for(const [y,h] of [[.5,.66],[1.5,.9]])t.caixa(tom(0x6b4128,1.25),s*.375,piso+y,F+.13,.5,h,.025,.01)
   t.bola(latao,s*.09,piso+1.05,F+.16,.04)
  }
  // pórtico: quatro colunas com base, fuste e capitel
  for(const x of [-1.55,-1,1,1.55]){
   t.caixa(pedra,x,piso+.08,2.7,.42,.16,.42,.02).disco(branco,x,piso+.16,2.7,.17,.08,12)
   t.torno(branco,[[.15,0],[.155,1.2],[.125,3.3]],{n:12,gomos:12,amp:.09,x,y:piso+.24,z:2.7})
   t.disco(branco,x,piso+3.54,2.7,.125,.12,12,.18).caixa(branco,x,piso+3.74,2.7,.4,.16,.4,.02)
  }
  // entablamento, frontão triangular com telhado e relógio
  const e=piso+4.02
  t.caixa(branco,0,e,2.2,3.7,.4,1.45,.03).caixa(pedra,0,e+.24,2.22,3.9,.1,1.55,.02)
  t.em(0,0,2.83,()=>t.placa(cor,[[-1.8,e+.29],[1.8,e+.29],[0,e+1.55]],.14))
  for(const s of [-1,1])t.caixa(telha,s*.96,e+.98,2.22,2.28,.12,1.65,.02,0,0,-s*.61).caixa(branco,s*.93,e+.9,2.92,2.2,.11,.08,.01,0,0,-s*.61)
  t.em(0,e+.78,2.93,()=>{
   t.disco(latao,0,0,0,.43,.04,24).disco(branco,0,.03,0,.37,.025,24)
   for(let i=0;i<12;i++){const a=i*Math.PI/6;t.caixa(escuro,Math.sin(a)*.3,.06,Math.cos(a)*.3,.03,.012,i%3?.05:.09,0,0,a)}
   t.caixa(escuro,-.07,.068,-.04,.035,.012,.21,0,0,1.05).caixa(escuro,.08,.075,-.09,.025,.012,.31,0,0,-.73).disco(latao,0,.06,0,.035,.03,10)
  },Math.PI/2)
  // lampiões ao lado da porta
  for(const s of [-1,1])t.caixa(escuro,s*1.12,piso+1.9,F+.1,.1,.06,.2,0).caixa(tinta(0xffe0a8,.5),s*1.12,piso+1.74,F+.2,.15,.24,.15,.02).caixa(escuro,s*1.12,piso+1.9,F+.2,.21,.05,.21,.01)
  // mastro e bandeira que balança
  t.disco(pedra,3.4,.6,2.5,.24,.18,12).talo(0xc7cfd4,[[3.4,.7,2.5],[3.4,6.6,2.5]],.05,.035,8).bola(latao,3.4,6.66,2.5,.08)
  const b=parte(3.44,6.05,2.5)
  b.t.caixa(0x2e8b45,.66,0,0,1.3,.86,.03,0).placa(0xf2c230,[[.1,0],[.66,.34],[1.22,0],[.66,-.34]],.05)
  b.t.em(.66,0,.028,()=>b.t.disco(0x22407a,0,0,0,.2,.012,18),Math.PI/2).em(.66,0,-.028,()=>b.t.disco(0x22407a,0,0,0,.2,.012,18),-Math.PI/2)
  return {update:s=>{b.g.rotation.y=Math.sin(s*2.1)*.22-.15}}
 }
}

// Modo cinema da V8 (storyboard.visual.cinema, ligado por storyboard() em director.js): sol de lado e câmera viva.
// O foco e a cor de filme ficam no Rust (rust/src/pos.rs, "cinema").
// shortcut: o motor JS (--motor js) só tem a câmera (sem luz, foco e cor), levar para palco.js se ele voltar a ser usado na V8.
import * as THREE from 'three'
import {vistaDaJanela} from '../composicao74.js'
const G=Math.PI/180
// Azimute do sol para a cena: de lado em relação à câmera, para as facetas ganharem volume, e só se ele alcança o
// assunto. Começa pelo lado para onde a pessoa olha: rosto na luz, nuca na sombra. null = todos os lados tapados.
export function solDeCinema(raiz,{pos,look},elevacao=1,pessoa){
  const base=Math.atan2(pos.x-look.x,pos.z-look.z),olhar=pessoa&&new THREE.Vector3(0,0,1).transformDirection(pessoa.matrixWorld)
  const lado=Math.sin((olhar?Math.atan2(olhar.x,olhar.z):Math.atan2(.5,.8))-base)<0?-1:1,solidos=[]
  raiz.traverseVisible(o=>{if(o.isMesh&&o.castShadow)solidos.push(o)})
  for(const g of [58,-58,38,-38,80,-80]){
    const az=base+lado*g*G,dir=rumo(az,elevacao).normalize() // 18 m: além disso nada entra no mapa de sombra
    const h=new THREE.Raycaster(look.clone().addScaledVector(dir,1.2),dir,0,18).intersectObjects(solidos,false)[0]
    if(!h)return az
  }
  return null
}
const rumo=(az,elevacao)=>new THREE.Vector3(Math.sin(az)*.943,.8*elevacao,Math.cos(az)*.943)
export function posicionarSol(sun,look,area,elevacao,az){
  sun.target.position.copy(look)
  sun.position.copy(look).add((az==null?new THREE.Vector3(.5,1.1*elevacao,.8):rumo(az,elevacao)).multiplyScalar(area))
}
// Sol quente e forte, céu frio e fraco: é a diferença entre os dois que dá volume ao rosto e peso à sombra
export function luzDeCinema({sun,hemi}){sun.color.multiply(new THREE.Color('#fff0d6'));sun.intensity*=1.75;hemi.color.set('#dfeaff');hemi.intensity=Math.max(.42,hemi.intensity*.45)}
// Contraluz: atrás e acima do assunto, do lado oposto ao sol. Recorta a silhueta e acende o lugar da ação.
// Assunto na sombra ou à noite (refletor): a mesma luz passa para a frente dele, de lado, e o rosto aparece.
// Sempre a primeira luz da cena: o Rust acende só quatro pontuais, e o assunto vale mais que a quarta lâmpada.
export const contraluz=()=>new THREE.PointLight('#ffe6bd',0,0,2)
export function posicionarContraluz(luz,scene,{pos,look,fov},aspecto,az,{forca=1,refletor=false}={}){
  const largura=2*pos.distanceTo(look)*Math.tan(fov*G/2)*aspecto,base=Math.atan2(pos.x-look.x,pos.z-look.z)
  const lado=az!=null&&Math.sin(az-base)>0?-1:1,a=refletor?base-lado:base+Math.PI-lado*.7
  luz.position.set(look.x+Math.sin(a)*largura*1.1,look.y+largura*(refletor?.9:1.5),look.z+Math.cos(a)*largura*1.1)
  luz.color.set('#ffe6bd');luz.intensity=forca*(refletor?2.6:1.2)*largura*largura;luz.distance=largura*5
  scene.add(luz);scene.children.unshift(scene.children.pop())
}
// O corte pega a câmera já andando: parar e arrancar em cada plano é o que dá cara de robô
export const embalo=u=>{const k=Math.max(0,Math.min(1,u));return .65*k+.35*k*k*(3-2*k)}
// Respiração de operador: ondas lentas, proporcionais à distância, cerca de 1% do quadro
export function respirar(r,t,fase){
  const d=r.pos.distanceTo(r.look),o=(a,b)=>Math.sin(t*a+fase)*.65+Math.sin(t*b+fase*1.7)*.35
  r.look.x+=o(.83,1.91)*d*.0022;r.look.y+=o(1.07,2.23)*d*.0016
  r.pos.x+=o(.61,1.37)*d*.0018;r.pos.y+=o(.71,1.63)*d*.0012
}
// Noite que se lê no celular: fora, luar azul claro (o padrão deixava pessoa e fundo na mesma massa escura); dentro,
// penumbra azul e o abajur quente em volta do assunto. k = quanto é noite (0 a 1). Valores absolutos: repetir a cada quadro não acumula.
const NOITE_FORA={ceu:'#a9c0ff',chao:'#59607a',hemi:1,sol:'#b4c6ff',forcaSol:.9,ambiente:.12,exposicao:.88}
const NOITE_DENTRO={ceu:'#8fa6ee',chao:'#453f5c',hemi:.42,sol:'#ffc894',forcaSol:.45,ambiente:.1,exposicao:.88}
const COR=new THREE.Color()
// Luzes do teto e forro do cômodo (engine/fundos.js, comodo) apagam à noite; reconhecidos pela cor.
function apagarTeto(cena,k){
  cena?.traverse(o=>{
    if(o.isPointLight&&o.color.getHexString()==='fff1d0')o.intensity=(o.userData.dia??=o.intensity)*(1-.8*k)
    const m=o.isMesh&&o.material
    if(m?.emissive?.getHexString()==='efe9dd')m.emissiveIntensity=(m.userData.dia??=m.emissiveIntensity)*(1-.85*k)
  })
}
export function noiteDeCinema({sun,hemi,contra},k,interno,{intensidadeAmbiente,exposicao}){
  vistaDaJanela(k)
  if(interno)apagarTeto(sun.parent,k)
  // Dentro, o contraluz vira o abajur: passa para a frente do assunto, baixo, quente e de alcance curto
  if(k&&interno&&contra){
    const p=contra.position,c=sun.target.position
    p.set(p.x+(c.x*2-2*p.x)*k,p.y+(c.y-p.y)*.4*k,p.z+(c.z*2-2*p.z)*k)
    contra.color.lerp(COR.set('#ffc890'),k);contra.intensity*=1+4.5*k;contra.distance*=1-.3*k
  }
  if(!k)return {intensidadeAmbiente,exposicao}
  const a=interno?NOITE_DENTRO:NOITE_FORA,mix=(de,para)=>de+(para-de)*k
  hemi.color.lerp(COR.set(a.ceu),k);hemi.groundColor.lerp(COR.set(a.chao),k);hemi.intensity=mix(hemi.intensity,a.hemi)
  sun.color.lerp(COR.set(a.sol),k);sun.intensity=mix(sun.intensity,a.forcaSol)
  return {intensidadeAmbiente:mix(intensidadeAmbiente,a.ambiente),exposicao:mix(exposicao,a.exposicao)}
}

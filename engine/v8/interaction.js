import {Vector3} from 'three'
import {group} from './mesh.js'
import {rigFrame} from './pickup.js'
import {makePreset} from '../../assets/characters/presets.js'
import {fundirPersonagem} from '../lotes.js'

const V=(...p)=>new Vector3(...p)
function ease(t,a,b){
 const k=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return k*k*(3-2*k)
}
function actor(g,{preset='pai',overrides={}}){
 const ch=makePreset(preset,{...overrides,held:{L:'none',R:'none'}})
 const stage=group(g)
 stage.scale.setScalar(ch.root.scale.y)
 ch.root.scale.setScalar(1)
 stage.add(ch.root)
 fundirPersonagem(ch)
 return {ch,stage}
}
const oak=0x834332,metal=0x253044,brass=0xe7a737
export function openDoor(s,g,opts={}){
 const {stage,ch}=actor(g,opts),j=ch.joints
 const slab=group(stage,0,0,.45)
 const {box}=s
 for(const side of [-1,1]){
   box(stage,0xe8d6b3,.305+side*1.293,1.12,.57,1.8,2.24,.14)
   box(stage,oak,.305+side*.395,1.035,.49,.046,2.07,.056)
   box(slab,oak,.305+side*.339,1,0,.087,2,.057)
 }
 box(stage,metal,.573,2.056,.442,1.563,.057,.053)
 box(stage,0xe8d6b3,.305,2.157,.57,.8,.2,.135)
 for(const x of [.043,.566]){
   box(slab,metal,x,1.961,0,.037,.156,.065)
   s.cyl(slab,brass,x,2.04,-.042,.038,.026,12).rotation.x=Math.PI/2
 }
 for(const y of [.074,.96,1.94])box(slab,oak,.305,y,0,.608,.12,.058)
 for(let i=0;i<7;i++)box(slab,i%2?0xb7653d:0xc27850,.05+i*.085,.514,0,.083,.77,.037)
 box(slab,0x669fba,.305,1.45,0,.599,.86,.024,.5)
 for(const x of [.205,.405])box(slab,oak,x,1.45,0,.022,.861,.046)
 for(const y of [1.32,1.61])box(slab,oak,.305,y,0,.593,.023,.046)
 const fingers=[]
 const skin=ch.config.acessorios?.includes('luvas')?0xffdb5a:ch.config.skin
 for(let i=0;i<4;i++){
   const base=group(j.handL,.029,-.008-i*.016,.026)
   s.bar(base,skin,[0,0,0],[0,0,.046],.009)
   const tip=group(base,0,0,.046)
   s.bar(tip,skin,[0,0,0],[-.038,0,0],.009)
   fingers.push({base,tip})
 }
 const handle=group(slab,-.024,1.09,-.125)
 s.cyl(handle,brass,0,0,0,.018,.258,12)
 for(const y of [-.12,.12])box(handle,metal,0,y,.056,.038,.035,.109)
 s.move(stage,(_,t)=>{
   const move=ease(t,.59,1.8),reach=ease(t,.03,.53)*(1-ease(t,1.89,2.47))
   slab.position.x=.548*move
   const {point,chain}=rigFrame(ch.root)
   const wrist=point(handle).add(V(0,.03,-.05))
   const rest=point(j.armL).add(V(.036,-.475,.091))
   chain(j.armL,j.forearmL,j.handL,rest.lerp(wrist,reach),V(1,-.6,-.6))
   for(const {base,tip} of fingers){
     base.rotation.x=1.03*(1-reach)
     tip.rotation.y=1.12*(1-reach)
   }
   j.head.rotation.y=.38*move*reach
   j.head.rotation.x=.11*reach
 })
 return {ch,stage,handle,slab}
}
export function sitDown(s,g,opts={}){
 const {stage,ch}=actor(g,opts),j=ch.joints
 const cloth=opts.fabric??0x167981
 for(const side of [-1,1]){
   for(const z of [-.134,-.509])s.box(stage,oak,side*.229,.134,z,.044,.268,.046)
   s.box(stage,oak,side*.229,.51,-.526,.042,.581,.04)
   s.box(stage,oak,side*.229,.181,-.321,.024,.04,.377)
 }
 s.box(stage,oak,0,.23,-.321,.522,.047,.469)
 const seat=s.rounded(stage,cloth,0,.279,-.321,.527,.062,.471,.023)
 s.rounded(stage,cloth,0,.661,-.511,.52,.254,.066,.035)
 for(const x of [-.131,0,.131])s.orb(stage,brass,x,.67,-.476,.013)
 s.move(stage,(_,t)=>{
   const q=ease(t,.11,1.07)*(1-ease(t,1.64,2.49)),lean=Math.sin(Math.PI*q)
   j.hips.position.set(0,.68-.3*q,-.3*q)
   j.spine.rotation.x=.37*lean+.056*q
   j.head.rotation.x=-.175*lean
   const {chain}=rigFrame(ch.root)
   for(const [suffix,d] of [['L',1],['R',-1]]){
     chain(j['leg'+suffix],j['shin'+suffix],j['foot'+suffix],V(.1*d,.1,0),V(0,0,1))
     j['arm'+suffix].rotation.set(-.33*q-.37*lean,0,d*(.08+.16*lean-.15*q))
     j['forearm'+suffix].rotation.x=-.14-.92*q
   }
 })
 return {stage,ch,seat}
}

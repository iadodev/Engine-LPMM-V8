import {assoalho,ladrilho,forro,rodapes,estofado} from './acabamento.js'
import {frenteBalcao} from './comercio.js'
import {empena} from './fachada.js'
import {group,roof} from '../mesh.js'
import {lamp} from './forms.js'
const trim=0xfff0d3,wood=0x88462e,iron=0x324452,brass=0xe8a445
const cloth=[0x247e79,0xc45335,0x41577c,0xc29138]
function solids(s,g,id,wall){
 return (part,c,x,y,z,w,h,d,visible=true)=>{
   wall?.(id+'/'+part,x,y-h/2,z,w,d,h)
   if(visible)return s.box(g,c,x,y,z,w,h,d)
 }
}
export function room(s,g,solid,w,d,h,variant,quadro=true){
 const x=w/2-.449,z=-d/2+.52,col=cloth[variant%4]
 const {box,cyl,orb}=s
 // Divã, encosto, almofada, pés e uma manta.
 solid('diva',wood,-x,.337,0,.664,.136,1.95)
 for(const a of [-1,1])for(const b of [-1,1])box(g,wood,-x+.24*a,.14,b*.82,.07,.28,.07)
 estofado(s,g,col,-x,.475,0,1.93)
 s.rounded(g,trim,-x-.03,.69,-.6,.16,.36,.38,.06).rotation.z=.42
 for(let k=0;k<4;k++)box(g,k%2?trim:brass,-x+.05,.557,.39+k*.08,.585,.011,.076)
 solid('encosto',col,-x,.472,0,.675,.91,1.95,false)
 solid('cozinha',wood,x,.44,-.291,.598,.86,d-.97)
 box(g,trim,x,.892,-.291,.664,.057,d-.932)
 for(let i=0;i<3;i++){
   const at=-.291+(i-1)*(d-.97)/3
   box(g,col,x-.312,.465,at,.033,.733,(d-.97)/3-.02)
   box(g,brass,x-.343,.707,at,.05,.024,.165)
 }
 box(g,iron,x,.93,z+.205,.406,.02,.393)
 box(g,0x86b6c5,x,.942,z+.205,.315,.01,.345)
 s.arc(g,iron,[[x+.21,.93,z+.21],[x+.21,1.21,z+.21],[x+.047,1.21,z+.21],[x+.047,1.154,z+.21]],.019)
 for(let j=0;j<2;j++){
   cyl(g,j?brass:col,x-.075+.146*j,1.021,.346,.058,.195,9)
   cyl(g,wood,x-.075+.146*j,1.125,.346,.063,.028,9)
 }
 box(g,wood,x+.047,1.592,-.452,.439,.047,1.284)
 for(let j=0;j<5;j++)cyl(g,j%2?trim:col,x,1.709,-.94+j*.222,.075,.187,10)
 // Parede do fundo e luz pendente.
 if(quadro){
   box(g,wood,0,1.413,-d/2+.124,.791,.714,.051)
   box(g,trim,0,1.413,-d/2+.154,.694,.617,.015)
   box(g,col,0,1.325,-d/2+.167,.602,.342,.014)
   orb(g,brass,.112,1.542,-d/2+.181,.1,.1,.013,1)
 }
 cyl(g,iron,0,h-.16,-.19,.012,.32,6)
 cyl(g,col,0,h-.348,-.19,.188,.155,10,.41)
 lamp(orb(g,0xffdfa3,0,h-.413,-.19,.083),0xffe29e,.93)
 box(g,col,0,.0115,-.03,.746,.011,1.474)
 for(let j=-1;j<=1;j++)box(g,trim,0,.019,j*.598-.03,.725,.006,.059)
}
// O puxadinho de cima: tijolo aparente com pilar e cinta de concreto, ou reboco pintado; porta, janela e sacada com grade.
export const ALTURA_ANDAR=2.55
function andar(s,g,solid,{w,d,y,variant,color,id,sorte}){
 const h=ALTURA_ANDAR,side=w/2,front=d/2-.055,cru=(sorte+variant)%3===0,cor=cru?0xb4633f:color,mold=cru?0x9c9489:trim
 const lado=variant%2?1:-1,px=lado*w*.2,jx=-lado*w*.24,g2=group(g,0,y,0)
 solid('andar',cor,0,y+h/2,0,w,h,d)
 if(cru){
   for(let j=1;j<h/.2;j++)s.box(g2,0x97502f,0,j*.2,front+.057,w-.1,.022,.008) // fiadas
   for(const a of [-1,1])s.box(g2,mold,a*(side-.09),h/2,front+.05,.2,h-.01,.05)
 }else s.box(g2,escurecido(cor),0,.16,front+.058,w-.008,.32,.012)
 s.box(g2,mold,0,h-.094,front+.05,w+.03,.18,.06)
 s.box(g2,wood,px,1.035,front+.065,.84,2.07,.05);s.box(g2,trim,px,2.1,front+.075,1,.09,.08)
 for(const a of [-1,1])s.box(g2,trim,px+a*.46,1.05,front+.075,.08,2.1,.08)
 for(const k of [-1,1])for(const u of [.55,1.45])s.box(g2,variant%2?0x27736d:0xbb663a,px+k*.19,u,front+.095,.3,.72,.02)
 s.box(g2,trim,jx,1.42,front+.062,1.06,1.06,.05);s.box(g2,0x72b5cf,jx,1.42,front+.09,.92,.92,.02)
 for(const [a,b,c,e] of [[0,0,.05,.94],[0,0,.94,.04]])s.box(g2,trim,jx+a,1.42+b,front+.105,c,e,.02)
 s.box(g2,trim,jx,.86,front+.12,1.16,.07,.18)
 // Sacada: laje, duas mãos-francesas, grade e um varal com roupa.
 s.box(g2,mold,0,-.03,front+.36,w-.1,.13,.68)
 for(const a of [-1,1])s.bar(g2,iron,[a*(side-.35),-.5,front+.06],[a*(side-.35),-.09,front+.62],.022)
 for(const u of [.52,.98])s.bar(g2,iron,[-side+.08,u,front+.67],[side-.08,u,front+.67],.02)
 for(const a of [-1,1])s.bar(g2,iron,[a*(side-.08),.98,front+.06],[a*(side-.08),.98,front+.67],.02)
 for(let k=0,n=Math.round(w/.24);k<=n;k++)s.bar(g2,iron,[-side+.08+(w-.16)*k/n,.03,front+.67],[-side+.08+(w-.16)*k/n,.98,front+.67],.011)
 for(let k=0;k<3;k++)s.box(g2,cloth[(variant+k)%4],jx-.36+k*.36,.72,front+.7,.27,.46+.08*(k%2),.03)
 roof(s,g2,0,h,0,w+.27,d+.27,.5,variant%2?0x814431:0xa54b32)
}
const escurecido=c=>[16,8,0].reduce((n,b)=>n|Math.round((c>>b&255)*.72)<<b,0)
export function courtyardHome(s,g,{width:w=2.78,depth:d=2.87,height:h=2.61,color=0xc06b49,variant=0,open=false,flat=false,sobrado=false,cego=[],id='casa',wall}={}){
 if(![w,d,h].every(Number.isFinite)||w<2.76||d<2.8||h<2.32||!Number.isInteger(variant)||variant<0)throw Error('Dimensões ou variante inválida na casa '+id)
 const solid=solids(s,g,id,wall),front=d/2-.055,side=w/2,half=.49,lintel=2.07
 const sorte=variant+[...id].reduce((n,c)=>n+c.charCodeAt(0),0),tras=group(g,0,0,-d/2);tras.rotation.y=Math.PI
 empena(s,tras,{nome:'empena/'+id+'tras',w:w-.02,h,indice:sorte+3,cor:color})
 solid('piso',0xcca57c,0,-.041,0,w,.082,d)
 assoalho(s,g,0,.003,0,w-.2,d-.2,variant%2?'madeira':'clara');rodapes(s,g,0,0,0,w-.22,d-.22,h);forro(s,g,0,h,0,w-.2,d-.2)
 solid('fundos',color,0,h/2,-front,w,h,.11)
 solid('laje',trim,0,h+.053,0,w+.15,.106,d+.15)
 if(sobrado)andar(s,g,solid,{w,d,y:h+.106,variant,color,id,sorte})
 else if(!flat)roof(s,g,0,h+.101,0,w+.27,d+.27,.446,variant%2?0x814431:0xa54b32)
 for(const a of [-1,1]){
   solid('lado'+a,color,a*(side-.055),h/2,0,.11,h,d-.22)
   const parede=group(g,a*side,0,0);parede.rotation.y=a*Math.PI/2
   if(!cego.includes(a))empena(s,parede,{nome:'empena/'+id+a,w:d-.24,h,indice:sorte+(a>0?1:0),cor:color})
   const span=side-half,mid=a*(side+half)/2,glass=span-.302
   solid('janela'+a,color,mid,h/2,front,span,h,.11,false)
   for(const [y,b] of [[.434,.868],[(h+1.823)/2,h-1.823]])s.box(g,color,mid,y,front,span,b,.11)
   for(const k of [-1,1])s.box(g,color,mid+k*(span-.151)/2,1.3455,front,.151,.955,.11)
   s.box(g,0x72b5cf,mid,1.3455,front,glass,.955,.022,.31)
   for(const k of [-1,0,1])s.box(g,trim,mid+k*glass/2,1.3455,front+.024,.042,.968,.075)
   for(const y of [.887,1.81])s.box(g,trim,mid,y,front+.034,glass+.099,.062,.151)
   s.box(g,trim,a*.49,1.033,front+.064,.058,2.066,.042)
 }
 solid('verga',color,0,(h+lintel)/2,front,.98,h-lintel,.11)
 s.box(g,iron,0,2.138,front+.11,2.164,.051,.073)
 const leaf=group(g,open?.997:0,0,front+.162)
 leaf.name=id+'/folha'
 s.box(leaf,wood,0,1.028,0,.985,2.056,.054)
 for(let i=0;i<6;i++)s.box(leaf,variant%2?0x27736d:0xbb663a,0,.199+i*.331,.033,.922,.301,.021)
 s.bar(leaf,brass,[-.367,.86,.087],[-.367,1.159,.087],.024)
 for(const y of [.86,1.159])s.bar(leaf,brass,[-.367,y,.041],[-.367,y,.087],.022)
 if(!open)solid('porta',wood,0,1.028,front+.162,.985,2.056,.055,false)
 room(s,g,solid,w,d,h,variant)
 return {leaf}
}
export function lobby(s,p,wall,c){
 const solid=solids(s,p,'hall',wall)
 solid('piso',0x8f7f63,0,-.032,0,6.5,.064,6.7)
 ladrilho(s,p,0,.003,0,6.3,6.5,'azul',.54);rodapes(s,p,0,0,0,6.23,6.43,2.36,'edt')
 solid('fundos',c,0,1.18,-3.284,6.5,2.36,.132)
 for(const a of [-1,1]){
   solid('lado'+a,c,a*3.184,1.18,0,.132,2.36,6.44)
   solid('vidro'+a,c,a*2.124,1.18,3.28,2.252,2.36,.14,false)
   s.box(p,0x74a5aa,a*2.124,1.04,3.28,2.252,2.08,.062,.43)
   for(const x of [1,2.13,3.19])s.box(p,iron,a*x,1.071,3.287,.084,2.142,.144)
 }
 // A escada de stories.js ocupa o lado esquerdo. Sofá, recepção e correio ficam à direita.
 solid('poltrona1',0x267979,2.52,.246,.72,.87,.49,2.25)
 s.box(p,0x275c64,2.876,.69,.72,.207,.451,2.236)
 s.box(p,0x9b6743,1.7,1.28,-3.19,1.7,1.16,.096)
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   s.box(p,(i+j)%3?0x8c9ca5:0xa9b5bb,1.7+(i-2)*.32,.88+j*.265,-3.128,.3,.245,.03)
   s.box(p,brass,1.7+(i-2)*.32+.1,.88+j*.265,-3.11,.025,.025,.012)
 }
 solid('lintel',trim,0,2.22,3.26,6.49,.28,.18)
 solid('recepcao',wood,.65,.51,-.926,2.765,1.02,.658)
 s.box(p,trim,.65,1.043,-.926,2.86,.057,.749)
 frenteBalcao(s,group(p,.65,0,-.593),'recepcao',2.72,1,c)
 s.box(p,iron,1.08,1.294,-.966,.63,.446,.097)
 s.box(p,brass,-.15,1.218,-.879,.399,.292,.066)
 for(const x of [-1.2,.4,2])lamp(s.cyl(p,trim,x,2.4,0,.24,.044,12),0xffdda1,.8)
}

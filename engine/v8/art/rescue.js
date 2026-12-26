import {Vector3} from 'three'
import {anchor,attachment,suspendedLoad} from '../sling.js'
import {group,pi} from '../mesh.js'
import {loft,lamp} from './forms.js'
import {hull} from './flight.js'
import {section} from '../sets/geometry.js'
import {pilot} from '../pilot.js'
import {fundirEstatico} from '../../lotes.js'

const ink=0x192d43,rubber=0x16202b,metal=0x9ab6be,orange=0xfc591e,blue=0x00798d
const gold=0xffba23,white=0xfff3d6,glass=0x265571,light=0x87cdd9
const ramp=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function beacon(s,g,x,y,z,c,r=.068){
  lamp(s.orb(g,c,x,y,z,r,r,r,1),c,1.3)
}
function blades(s,g,n,len,width){
  for(let i=0;i<n;i++){
    const b=group(g)
    b.rotation.y=i*2*pi/n
    const root=len*.116
    s.bar(b,metal,[0,0,0],[root,0,0],width*.29)
    s.box(b,ink,len*.506,.008,0,len*.81,width*.18,width).rotation.x=.103
    s.box(b,gold,len*.952,0,0,len*.084,width*.193,width)
    s.box(b,white,len*.858,.002,0,len*.03,width*.228,width*1.035)
    s.cyl(b,rubber,root,.006,0,width*.49,width*.354,9)
  }
  s.cyl(g,ink,0,.02,0,width*.8,width*.56,16)
  s.cyl(g,metal,0,width*.43,0,width*.39,width*.36,12)
}
function cabin(s,g){
  hull(s,g,'cabine',orange,[[-2.21,.228,.28,.283],[-1.61,.156,.639,.74],[-.81,.029,.921,.955],[.71,-.006,.953,.979],[1.43,-.141,.738,.877],[2.19,-.29,.441,.604],[2.46,-.347,.218,.281]])
  hull(s,g,'queixo',ink,[[-1.82,-.233,.153,.45],[-.94,-.639,.29,.82],[.86,-.685,.276,.851],[2.21,-.512,.17,.535]])
  hull(s,g,'canopia',glass,[[.11,.346,.485,.962],[.92,.331,.617,.964],[1.38,.219,.634,.89],[2.11,.001,.378,.643],[2.445,-.192,.128,.31]])
  hull(s,g,'turbina',white,[[-1.613,.665,.235,.352],[-1.235,.812,.419,.601],[.154,.876,.371,.634],[.745,.87,.192,.491]])
  s.arc(g,ink,[[.8,.976,0],[1.399,.877,0],[2.16,.388,0],[2.473,-.081,0]],.044)
  s.cyl(g,ink,0,1.203,0,.474,.166,12,.75)
  s.cyl(g,metal,0,1.442,0,.113,.423,12)
  for(const a of [-1,1]){
    const z=a*.969
    s.rounded(g,white,-.56,.004,z,.99,1.29,.08,.026)
    s.rounded(g,glass,-.56,.254,z*1.049,.846,.61,.052,.025)
    s.box(g,blue,-.56,-.298,z*1.051,.994,.241,.042)
    s.rounded(g,ink,-.89,-.097,z*1.056,.169,.046,.047,.013)
    s.box(g,metal,-.56,.71,z*.942,1.21,.046,.062)
    s.rounded(g,ink,.512,.202,z,1.054,.858,.09,.043)
    s.rounded(g,glass,.521,.206,z*1.052,.901,.738,.054,.027)
    s.bar(g,light,[.264,-.062,z*1.082],[.634,.494,z*1.082],.026)
    s.bar(g,ink,[.989,.681,z*.878],[1.321,-.232,z*.929],.052)
    s.arc(g,white,[[1.148,.79,.641*a],[1.477,.765,.534*a],[2.157,.297,.49*a],[2.361,-.086,.374*a]],.037)
    for(let i=0;i<6;i++)s.box(g,ink,-1.27+i*.126,.869,a*.585,.043,.246,.089).rotation.z=-.231
    s.cyl(g,metal,-1.531,.84,a*.48,.193,.685,12).rotation.z=pi/2
    s.cyl(g,rubber,-1.879,.84,a*.48,.144,.029,12).rotation.z=pi/2
    s.arc(g,ink,[[-1.69,-1.411,a*.979],[1.47,-1.411,a*.979],[1.74,-1.339,a*.979],[1.9,-1.193,a*.979]],.072,10)
    for(const x of [-1.042,.913]){
      s.bar(g,metal,[x,-1.407,a*.979],[x,-.687,a*.479],.067)
      s.box(g,ink,x,-1.461,a*.979,.459,.059,.184)
    }
    s.rounded(g,metal,-.16,-1.136,a*.991,1.461,.063,.278,.019)
    beacon(s,g,.069,.768,a*.792,a===1?0x53ff9f:0xff3827)
  }
  s.orb(g,ink,1.84,-.722,.007,.211,.225,.223,1)
  beacon(s,g,1.999,-.789,.004,0xffe493,.13)
  s.bar(g,ink,[1.12,-.691,.45],[1.36,-1.18,.455],.022)
}
function boom(s,g){
  hull(s,g,'cauda',orange,[[-5.881,.898,.139,.136],[-4.78,.727,.17,.16],[-1.67,.265,.345,.388]])
  section(s,g,[[-5.98,.38],[-5.63,.32],[-5.008,.756],[-5.557,2.123],[-5.87,2.151]],.156,blue)
  for(const a of [-1,1]){
    s.box(g,white,-5.617,1.773,a*.082,.41,.13,.019)
    s.box(g,ink,-4.53,.741,a*.658,.542,.086,1.155).rotation.y=a*.169
    s.box(g,orange,-4.616,.805,a*1.222,.422,.271,.085)
    s.bar(g,white,[-5.69,.91,a*.141],[-1.806,.286,a*.377],.038)
    for(let i=0;i<3;i++)s.box(g,blue,-3.638+i*.21,.53-i*.029,a*.208,.101,.38,.071).rotation.z=.252
  }
  beacon(s,g,-5.72,2.167,0,0xff2818)
}
function flow(s,g,mark){
  for(let i=0;i<12;i++){
    const k=group(g)
    const a=i*pi/6
    s.arrow(k,0xffe447,[0,.881,0],[0,-.829,0],.128)
    s.move(k,(o,t)=>{
      const f=((t*.92+i*.287)%1+1)%1,r=2.397+f*.487
      o.position.set(Math.cos(a)*r,1.42-f*5.54,Math.sin(a)*r)
      o.scale.setScalar(.001+ramp((t-mark)*3)*Math.sin(pi*f))
    })
  }
}
function hoist(s,g,m,{drop=4,start=.5,end=2.25,deck,wind,obstacles},driver,duration){
  start=m.baixar??start;end=m.cabo??end
  if(!(end>start&&drop>=.5&&drop<=60&&Number.isFinite(drop)))throw Error('Curso do guincho inválido')
  const winch=group(g,...anchor)
  s.bar(winch,ink,[0,0,0],[0,.149,-.805],.076)
  s.cyl(winch,ink,0,0,0,.153,.329).rotation.z=pi/2
  const line=group(g.parent),box=group(g.parent)
  box.name='Encomenda suspensa';line.name='Cabo do guincho'
  s.cyl(line,ink,0,-.5,0,.022,1,8)
  for(const a of [-1,1])for(const b of [-1,1])s.bar(box,ink,[0,0,0],[a*.381,-.512,b*.381],.018)
  s.orb(box,gold,0,-.044,0,.079,.119,.083)
  s.rounded(box,orange,0,-.633,0,.852,.256,.852,.044)
  s.rounded(box,white,0,-.562,0,.864,.065,.864,.025)
  for(const a of [-1,1])s.box(box,ink,a*.269,-.63,0,.051,.267,.868)
  let track
  const down=new Vector3(0,-1,0)
  // Construir na primeira amostra permite usar a trajetória após o CCD.
  s.move(line,(o,t)=>{
    track??=suspendedLoad(driver.sample,duration,{start,end,drop,deck,wind,obstacles})
    const p=track(t),b=attachment(driver.sample(t))
    const delta=new Vector3(p.x,p.y,p.z).sub(b)
    o.position.copy(b)
    o.scale.y=delta.length()
    if(o.scale.y>1e-6)o.quaternion.setFromUnitVectors(down,delta.normalize())
  })
  s.move(box,(o,t)=>{const p=track(t);o.position.set(p.x,p.y,p.z)})
}
export function helicopter(s,g,o={}){
  const frame=group(g),body=group(frame)
  frame.name='Helicóptero · atitude'
  cabin(s,body);boom(s,body);fundirEstatico(body,{liso:true})
  const driver=pilot(s,frame,o,[6.56,2.297,5.02],'rotor')
  const rotor=group(frame,0,1.691,0),tail=group(frame,-5.666,1.047,.253)
  rotor.name='Rotor principal';tail.name='Rotor de cauda'
  blades(s,rotor,4,4.94,.235);blades(s,tail,3,.828,.089)
  s.move(rotor,(b,t)=>b.rotation.y=driver.sample(t).rotor)
  s.move(tail,(b,t)=>b.rotation.set(pi/2,-driver.sample(t).rotor*4.81,0))
  if(o.flow)flow(s,frame,o.marcas?.empurram??0)
  if(o.hoist)hoist(s,frame,o.marcas??{},o.hoist,driver,o.duration??o.flight?.duration??5)
  return driver
}

// Família bimotora. Variantes regionais compartilham asa, naceles e trem.
export function turboprop(s,g,o={}){
  const cargo=o.cargo===true,paint=cargo?orange:blue
  const frame=group(g),body=group(frame)
  frame.name='Bimotor · atitude'
  const driver=pilot(s,frame,{...o,flight:{mass:4580,area:34,engineThrust:9300,airspeed:56,...o.flight}},[8.34,3.97,8.91],'twin')
  hull(s,body,'bimotor',white,[[-7.87,.68,.238,.187],[-5.363,.251,.717,.779],[-3.68,0,1.046,1.081],[3.79,0,1.046,1.081],[4.78,-.064,.983,.985],[5.89,-.091,.615,.72],[6.64,-.243,.351,.414],[6.94,-.294,.094,.113]])
  hull(s,body,'para-brisa',glass,[[4.04,.477,.458,.999],[4.867,.437,.498,.874],[5.991,.064,.277,.673]])
  section(s,body,[[-8.036,.616],[-5.259,.516],[-6.81,3.818],[-7.723,3.818]],.201,paint)
  s.bar(body,ink,[4.83,.962,0],[6.025,.339,0],.079)
  for(const a of [-1,1]){
    s.box(body,gold,-7.215,3.259,a*.116,.912,.26,.05)
    for(let k=0;k<3;k++)s.box(body,paint,-.096,-.28+k*.13,a*1.087,8.15,.124,.064)
    if(cargo){
      s.rounded(body,paint,-2.618,.328,a*1.061,2.124,1.218,.101,.029)
      s.box(body,white,-2.618,.318,a*1.119,1.973,1.047,.056)
      for(let k=0;k<4;k++)s.box(body,metal,-2.617,.564-.137*k,a*1.158,1.811,.043,.041)
    }
    for(let i=cargo?6:0;i<12;i++)s.rounded(body,glass,-3.361+i*.598,.332,a*1.038,.313,.4,.104,.048)
    s.bar(body,white,[4.842,.721,a*.814],[5.629,-.003,a*.81],.053)
    const wing=group(body,.321,.927,0)
    const profiles=[[0,0,0,1.54],[6.72,-.414,.367,.92],[8.227,-.693,.503,.66],[8.78,-.724,.848,.471]]
    loft(s,wing,'asa'+a,white,profiles.map(([z,x,y,w])=>[[-1,0],[.136,-.162],[.868,-.111],[1,.024],[.773,.162],[.17,.251]].map(([u,v])=>[x+u*w,y+v,a*z])),{flip:a<0})
    s.box(wing,paint,-.716,.733,a*8.537,1.189,.126,.669).rotation.x=-a*.562
    s.box(body,paint,-6.293,1.352,a*1.662,1.714,.134,3.32).rotation.y=-a*.241
    beacon(s,wing,-.72,.875,a*8.81,a===1?0x2fff6a:0xff2921)
    const pod=group(body,.335,.58,a*3.11)
    hull(s,pod,'motor',paint,[[-1.548,.23,.18,.2],[-.64,.059,.53,.523],[1.586,0,.558,.542],[1.896,0,.38,.362]])
    s.cyl(pod,ink,1.926,0,0,.359,.152,16).rotation.z=pi/2
    const prop=group(frame,2.419,.58,a*3.11)
    blades(s,prop,4,1.632,.152)
    s.move(prop,(b,t)=>b.rotation.set(driver.sample(t).rotor,0,pi/2))
    s.cyl(pod,gold,2.233,0,0,.219,.354,14,.05).rotation.z=-pi/2
  }
  for(const [x,z] of [[5.019,0],[-.842,3.11],[-.842,-3.11]]){
    const gear=group(frame,x,z?.41:-.589,z)
    const L=z?2.38:1.381
    s.cyl(gear,metal,0,-L/2,0,.074,L,10)
    s.bar(gear,ink,[.464,-.11,0],[0,-L*.883,0],.064)
    for(const j of [-1,1]){
      s.cyl(gear,rubber,0,-L,.166*j,.333,.237,16).rotation.x=pi/2
      s.cyl(gear,metal,0,-L,.29*j,.176,.031,12).rotation.x=pi/2
    }
    if(o.gear===true)continue
    s.move(gear,(b,t)=>b.rotation.z=-1.61*(o.retract!=null?ramp((t-o.retract)/1.89):1))
  }
  fundirEstatico(body,{liso:true})
  return driver
}

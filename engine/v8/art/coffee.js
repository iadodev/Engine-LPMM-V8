import {group,pi,seed} from '../mesh.js'
import {lathe,section} from '../sets/geometry.js'
import {fixedTrack} from '../dynamics.js'

const navy=0x172b41, dark=0x102034, silver=0xbcd5dc, milk=0xfff2cf, rubber=0x192235
const red=0xef4324, sky=0x8ddade, gold=0xffb020, teal=0x00838f, brown=0x582513
const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const wave=x=>Math.abs(x)<.68?.128*(1+Math.cos(x*pi/.68)):0
// Restrição roda/pista conservando o raio de contato ao transpor a lombada.
function height(x){
  if(Math.abs(x)>1.26)return 0
  let h=0
  for(let j=-28;j<=28;j++){
    const dx=j*.02
    h=Math.max(h,wave(x+dx)+Math.sqrt(.57**2-dx*dx)-.57)
  }
  return h
}
export function coffeeMotion(mode,hit=1){
  const input=t=>height(2.55*(t-hit))
  const track=fixedTrack(6,{v:0,y:0},({v,y},t,dt)=>{
    const c=mode==='damped'?13:.93
    v+=dt*((input(t)-y)*62-v*c)
    return {v,y:y+dt*v}
  })
  return t=>({wheel:input(t),body:mode==='rigid'?input(t):track(t).y})
}
function city(s,g){
  const r=seed(203)
  s.box(g,0x86cada,0,4,-15,60,22,.12)
  for(let j=-10;j<=10;j++){
    let h=3.5+r()*4.5,x=j*1.67
    s.box(g,[0x78abae,0x649397,0xafd2c7,0x91bbbe][Math.floor(r()*4)],x,h/2-2,-12,1.63,h,1.2)
    for(let k=0;k<4;k++)s.box(g,0xb7d9cb,x,h-2.36-k*.55,-11.37,1.12,.18,.04)
    for(let k=0;k<3;k++)s.orb(g,[0x429579,0x609943,0x91bc54][k],x+r()*.56,r()+.36+k*.39,-6+r(),1.3,.97,1,0)
  }
}
function wheel(s,g){
  const tire=group(g)
  tire.rotation.x=pi/2
  lathe(s,tire,'pneu',rubber,[[.35,-.185],[.49,-.185],[.56,-.132],[.564,.128],[.51,.188],[.37,.188],[.35,.155],[.35,-.185]],36)
  lathe(s,tire,'aro',silver,[[.29,-.15],[.379,-.15],[.388,.191],[.35,.202],[.335,.14],[.29,.14]],36)
  for(const [y,r,c] of [[.074,.344,navy],[.096,.274,0x78919c],[.174,.121,navy],[.22,.076,gold]])s.cyl(tire,c,0,y,0,r,.05,24)
  for(let j=0;j<36;j++){
    const arm=group(g)
    arm.rotation.z=j*pi/18
    s.box(arm,0x293447,0,.56,0,.081,.02,.253).rotation.y=.22
    s.box(arm,0x435064,0,.46,.189,.014,.067,.009)
    if(j%6)continue
    s.rounded(arm,milk,.014,.213,.16,.076,.28,.077,.013).rotation.z=-.18
    s.cyl(arm,silver,0,.095,.21,.012,.019,6).rotation.x=pi/2
  }
}
function bench(s,g){
  s.rounded(g,gold,0,2.33,0,4.38,.37,1.15,.105)
  s.rounded(g,navy,0,2.535,0,4.12,.09,1.17,.04)
  s.rounded(g,teal,0,2.351,.58,4.16,.133,.02,.01)
  for(let i=-3;i<=3;i++)s.cyl(g,milk,i*.42,2.35,.61,.029,.026,6).rotation.x=pi/2
  for(const x of [-1.42,1.42]){
    s.bar(g,navy,[x,2.45,-.15],[x*.79,3.82,-.15],.12)
    s.bar(g,gold,[x,2.45,-.024],[x*.79,3.82,-.024],.065)
  }
  s.rounded(g,gold,0,3.882,0,3.37,.18,1.19,.086)
  s.rounded(g,0x774824,0,3.788,0,3.16,.083,1.05,.039)
  s.rounded(g,0xffc539,0,3.798,.536,3.16,.08,.034,.013)
  s.rounded(g,0x436674,-.88,2.709,-.04,.67,.184,.88,.089)
  s.rounded(g,0x365563,-1.125,3.021,-.04,.19,.65,.86,.084).rotation.z=.18
  s.rounded(g,navy,-1.195,3.46,-.04,.22,.27,.54,.073)
  s.rounded(g,navy,.83,2.796,-.06,.59,.425,.87,.07)
  s.bar(g,silver,[.86,2.936,0],[.53,3.083,0],.055)
  s.bar(g,rubber,[.43,2.905,0],[.64,3.302,0],.042)
  s.rounded(g,0x325062,0,2.609,.045,.73,.097,.69,.044)
  s.cyl(g,rubber,0,2.648,.065,.24,.059,32)
}
function cup(s,g,mode,m){
  const mug=group(g,0,2.67,.065)
  lathe(s,mug,'caneca',milk,[[0,0],[.139,0],[.171,.037],[.194,.334],[.187,.349],[.17,.349],[.154,.051],[0,.051]],32)
  lathe(s,mug,'faixa',teal,[[.174,.055],[.19,.268]],32)
  lathe(s,mug,'friso',gold,[[.191,.278],[.193,.293]],32)
  s.arc(mug,milk,Array.from({length:18},(_,i)=>[.17+.122*Math.sin(i*pi/17),.184-.099*Math.cos(i*pi/17),0]),.026,8)
  // Dois olhos e um sorriso em relevo, o emblema recorrente da xícara.
  for(const x of [-1,1])s.orb(mug,milk,x*.053,.194,.177,.013,.025,.01,1)
  s.arc(mug,milk,Array.from({length:10},(_,i)=>[.053*Math.cos(pi*i/9),.141-.029*Math.sin(pi*i/9),.185-.008*Math.cos(pi*i/9)**2]),.007)
  const liquid=group(mug,0,.308,0)
  s.cyl(liquid,brown,0,-.039,0,.162,.078,36)
  for(let i=0;i<21;i++){
    const a=i*2.4,r=.102+.044*Math.cos(i*1.9)
    s.orb(liquid,0xd59056,r*Math.cos(a),0,r*Math.sin(a),.011,.004,.018)
  }
  const pop=mode==='spill',bouncing=mode==='bounce'
  s.move(liquid,(o,t)=>{
    o.position.y=pop?.308-.135*ramp((t-m.cafe)/.2):.308
    o.rotation.z=Math.sin(t*11)*(bouncing?.29:.038)
  })
  if(pop||bouncing){
    const rand=seed(372)
    for(let j=0;j<44;j++){
      const a=j*2.4,r=.13*rand(),h=.029+rand()*.093,delay=rand()*.405
      const part=group(mug,r*Math.cos(a),.3,r*Math.sin(a))
      s.orb(part,j%6?brown:0xb66224,0,0,0,.007+.015*rand(),.029,.014,1)
      if(j%4===0)s.orb(part,0xffab53,-.004,.011,.012,.004,.011,.003,1)
      s.move(part,(o,t)=>{
        const u=(t-(m.cafe??0)-delay)/(pop?m.teto-m.cafe-delay:.68)
        const f=pop?Math.max(0,Math.min(1,u)):((u%1)+1)%1
        const size=pop?ramp(u*12):.49*Math.sin(pi*f)
        o.position.y=.303+(pop?.764*f*(1.24-.24*f):h*4*f*(1-f))
        o.position.x=r*Math.cos(a)*(pop?1+f*1.87:1)
        const smear=ramp((f-.938)/.062)
        o.scale.set(size*(1+smear*2.1),.001+size*(pop?(1-smear)*(2.76-f*1.9)+.34*smear:.78),size)
      })
    }
  }
  if(pop||bouncing)for(let i=0;i<5;i++){
    const a=i*2*pi/5
    const jet=group(mug,.077*Math.cos(a),.246,.077*Math.sin(a))
    const len=.023+i*.003
    lathe(s,jet,'jato',i===2?0x8a3715:brown,[[.056,0],[.045,.42],[len,.72],[.023,.92],[.01,1],[0,1.01]],12)
    s.move(jet,(o,t)=>{
      const u=(t-m.cafe-i*.047)/.691
      o.scale.y=.001+(pop?.512*ramp(u/.6)*(1-ramp((u-.59)/.41)):.072+.069*Math.sin(9*t+i))
      o.rotation.z=(pop?1.1:.46)*Math.cos(a)*.173
    })
  }
  if(mode==='lid'){
    const lid=group(mug)
    s.cyl(lid,red,0,0,0,.208,.05,36)
    s.cyl(lid,0xff7044,0,.03,0,.185,.049,32,.908)
    s.rounded(lid,navy,0,.055,.125,.086,.014,.035,.006)
    s.move(lid,(o,t)=>{
      const u=ramp((t-m.tampa+.3)/.55),k=ramp((t-m.teste+.42)/.42)
      o.position.set(-.79*(1-u),.349+.324*(1-k)+.11*Math.sin(u*pi),0)
      o.rotation.z=.6*(1-u)+.05*Math.sin(t*6)*(1-k)
    })
  }
}

function roadway(s,g,hit){
  const road=group(g)
  s.box(g,0x415065,0,-.091,0,46,.18,9)
  for(let i=-9;i<=9;i++)s.box(road,milk,i*2,.003,1.19,1.32,.007,.131)
  s.box(g,0xe3c482,0,.042,-1.64,30,.13,1)
  for(let i=-5;i<=5;i++){
    const x=i*2.94
    s.box(road,0xa6bdad,x,.12,-1.5,2.895,.22,.5)
    s.cyl(road,0x337783,x,.563,-2,.06,.95)
  }
  for(let i=-16;i<16;i++){
    const a=i*.0425,b=a+.0425
    section(s,road,[[a,-.02],[b,-.02],[b,wave(b)],[a,wave(a)]],2.28,i%10< -5||i%10>=5?navy:gold)
  }
  s.move(road,(o,t)=>o.position.x=(hit-t)*2.55)
}
function suspension(s,g,mode,m){
  const hit=m.lombada??(m.sobe!=null?m.sobe+(m.encolhe!=null?.38:.14):8)
  const at=coffeeMotion(mode,hit)
  const axle=group(g,0,.57,0),car=group(g)
  const rim=group(axle,0,0,.29)
  wheel(s,rim)
  s.move(rim,(o,t)=>o.rotation.z=-2.55*t/.57)
  s.move(axle,(o,t)=>o.position.y=.57+at(t).wheel)
  s.move(car,(o,t)=>o.position.y=at(t).body)
  s.box(axle,navy,0,.303,-.02,.31,.55,.22)
  s.rounded(axle,silver,0,.61,0,.57,.105,.41)
  s.cyl(car,navy,0,2.098,0,.257,.149,20)
  for(const z of [-.19,.19])s.bar(car,silver,[-.67,2.135,z],[-.25,2.036,z],.043)
  if(mode==='rigid'){
    s.rounded(axle,red,0,1.103,0,.255,.971,.147)
    for(let i=0;i<4;i++)s.cyl(axle,milk,0,.79+.214*i,.086,.05,.039,6).rotation.x=pi/2
  }else{
    const spring=group(axle,0,.656,0)
    s.arc(spring,red,Array.from({length:101},(_,i)=>[.194*Math.cos(i*pi/8),i/100,.194*Math.sin(i*pi/8)]),.035,7)
    s.move(spring,(o,t)=>{
      const y=2.034-.57-.656+at(t).body-at(t).wheel
      o.scale.set(1,y,1)
      o.position.x=mode==='install'?-1.55*(1-ramp((t-m.mola+.45)/.53)):0
    })
    if(['damped','damper'].includes(mode)){
      const b=group(axle),rod=group(car)
      s.cyl(b,teal,0,.89,0,.118,.451,18)
      for(const y of [.73,1.11])s.cyl(b,gold,0,y,0,.129,.046,18)
      s.cyl(rod,silver,0,1.717,0,.061,.708,14)
      for(const obj of [b,rod])s.move(obj,(o,t)=>o.position.x=mode==='damper'?1.52*(1-ramp((t-m.amortecedor+.537)/.62)):0)
    }
  }
  if(m.quicando!=null||m.acomoda!=null){
    const trace=group(g,0,2.344,.62)
    for(let i=0;i<12;i++)s.box(trace,0xfff1aa,(i-5.5)*.25,0,0,.154,.019,.018)
    s.move(trace,(o,t)=>o.scale.x=.001+ramp((t-hit+.12)/.31))
  }
  bench(s,car)
  cup(s,car,'idle',m)
  roadway(s,g,hit)
}
function cutaway(s,g,mode,m){
  const hot=mode==='heat'
  s.box(g,0x123549,0,1.8,-1,11,10,.1)
  for(let i=-14;i<=14;i++){
    s.box(g,0x215469,i*.24,1.8,-.93,.008,10,.01)
    s.box(g,0x215469,0,1.8+i*.24,-.928,11,.008,.011)
  }
  const piston=group(g)
  s.rounded(g,0x005b81,0,1.83,-.19,.94,2.41,.28)
  s.box(g,0x0b8bab,0,1.86,-.032,.74,2.18,.031)
  for(const j of [-1,1]){
    s.box(g,silver,.408*j,1.82,.01,.085,2.24,.18)
    for(let i=-9;i<=9;i++)s.box(g,navy,j*.422,1.82+i*.112,.111,i%4?.034:.06,.012,.018)
    s.rounded(piston,navy,j*.299,0,.06,.128,.183,.137,.01)
    s.box(piston,red,j*.342,0,.142,.031,.098,.032)
    if(hot)for(let k=0;k<3;k++){
      const air=group(g,j*(.525+.078*k),1.32,0)
      s.arc(air,k%2?gold:0xff542a,Array.from({length:16},(_,i)=>[.024*Math.sin(i*.57),i*.055,0]),.017)
      s.move(air,(o,t)=>{o.position.y=1.32+.075*Math.sin(t*5+k);o.scale.y=.001+ramp((t-m.calor+.68)/.76)})
    }
  }
  s.rounded(piston,silver,0,.97,.063,.141,1.97,.159)
  s.rounded(piston,navy,0,0,.061,.324,.218,.188,.032)
  s.rounded(piston,gold,0,.004,.162,.267,.144,.048,.018)
  for(let i=0;i<3;i++)s.cyl(piston,navy,(i-1)*.082,.004,.19,.022,.013,6).rotation.x=pi/2
  for(const y of [.67,2.95])s.rounded(g,teal,0,y,.057,1.015,.193,.423,.05)
  for(const y of [.75,2.85])s.box(g,gold,0,y,.28,.963,.042,.021)
  const phase=t=>(t+(hot?3.16:-(m.pistao??0)))*2.67
  s.move(piston,(o,t)=>o.position.y=1.81-.505*Math.sin(phase(t)))
  for(const j of [-1,1])for(let i=0;i<6;i++){
    const stream=group(piston,.201*j,0,.112)
    s.arrow(stream,hot?gold:milk,[0,-.074,0],[0,.079,0],.014)
    s.orb(stream,hot?0xff7536:0xffd840,0,-.054,.015,.018,.035,.018,1)
    s.move(stream,(o,t)=>{
      const q=phase(t),u=(i/6+1+.58*Math.sin(q))%1
      o.position.y=(u-.5)*1.03
      o.position.x=j*(.199+.073*Math.sin(u*2*pi)**2*ramp((Math.abs(u-.5)-.108)/.14))
      o.rotation.z=Math.cos(q)>0?0:pi
      o.scale.setScalar(.001+ramp((t-(m.oleo??0)+.22)/.26)*Math.sqrt(Math.sin(u*pi)))
    })
  }
}
export function coffeeRig(s,g,{modo='rigid',marcas={}}={}){
  const m={cafe:.22,teto:1.17,mola:1.24,amortecedor:1.1,calor:2.58,tampa:.4,teste:2.96,...marcas}
  if(['oil','heat'].includes(modo))return cutaway(s,g,modo,m)
  const landscape=group(g)
  city(s,landscape)
  s.move(landscape,(o,t)=>o.position.x=2-1.36*t)
  if(['spill','bounce','calm','lid'].includes(modo)){
    const cabin=group(g)
    bench(s,cabin)
    cup(s,cabin,modo,m)
    s.move(cabin,(o,t)=>{
      const f=modo==='bounce'?.089:modo==='spill'?.064*Math.exp(-t*3):.004
      o.position.y=f*Math.sin(t*8)
    })
  }else suspension(s,g,modo,m)
}

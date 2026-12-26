import {group,pi,seed,tree,home,wheel} from '../mesh.js'
import {deck,airliner,facade,outside} from '../outdoors.js'
import {extra,treeLine} from './geometry.js'
const navy=0x212331,yellow=0xdba31b,white=0xe5decf,road=0x25262b,green=0x76a339
export function metro(s,g,{edition}={}){
  const fine=edition===3
  const {box}=s,r=seed(811)
  box(g,road,0,-1.501,-23,8,.1,82)
  for(let k=-2;k<=2;k++){
    const row=group(g,k*1.22,-1.45,0)
    const sign=k<0?1:-1
    for(let i=-3;i<36;i++){
      const car=group(row,0,0,4.5-i*1.89+r()*.094)
      car.rotation.y=k<0?0:pi
      car.scale.set(.952+.054*r(),.863+.346*r(),.911+.122*r())
      car.position.x=.067*(r()-.5)
      if(i%6===0){
        box(car,0x444951,0,.713,-.08,.67,.045,.69)
        for(const a of [-1,1])box(car,0x17191e,.32*a,.748,-.08,.025,.052,.8)
      }
      if(i%5===3)box(car,0x17191e,0,.448,-.73,.778,.075,.187)
      const c=[0x682120,0x8e9190,0x142052,0x1e453b,0x464550,0x733d26,0x2a3354][Math.floor(r()*7)]
      box(car,c,0,.264,0,.863,.341,1.69)
      if(fine){
        for(const side of [-1,1]){
          box(car,0x374654,0,.541,side*.471-.075,.753,.301,.041).rotation.x=-side*.54
          box(car,c,side*.376,.546,.402,.034,.344,.037).rotation.x=-.54
          box(car,0xc8c8ba,0,.249,side*.862,.214,.058,.013)
          box(car,c,side*.461,.501,.277,.102,.061,.08)
        }
        box(car,0x343741,0,.201,-.869,.787,.047,.027)
        if(i%7===0)box(car,0x32313c,0,.71,-.087,.607,.037,.487)
      }
      box(car,0x1f2934,0,.523,-.078,.762,.304,1.03)
      box(car,c,0,.688,-.107,.77,.064,.823)
      box(car,0x2d3136,0,.189,.844,.511,.116,.035)
      for(const a of [-1,1]){
        box(car,0xd7d5ab,.314*a,.351,.857,.156,.075,.037)
        box(car,0xf04530,.311*a,.37,-.856,.135,.074,.033)
        box(car,c,.387*a,.528,0,.033,.273,.066)
        for(const z of [-.51,.51])s.cyl(car,0x191823,.403*a,.144,z,.149,.115,9).rotation.z=pi/2
      }
    }
    s.move(row,(o,t,u)=>o.position.z=sign*u*(.14+.067*k))
    if(k<2)for(let i=-40;i<=8;i++)box(g,k===-1?0xdba22b:white,(k+.5)*1.22,-1.438,i*1.45,.033,.016,k===-1?1.46:.57)
  }
  for(const k of [-1,1]){
    box(g,0xa6998c,3.775*k,-1.386,-24,1.451,.18,83)
    for(let i=-4;i<14;i++){
      const x=6.341*k,z=-4.47*i
      const building=group(g,x,-1.31,z);building.rotation.y=-k*pi/2
      const tint=[0x69675f,0x968572,0x566376,0x928c83][(i+4)%4]
      const ht=9.32+8*r()
      if(i%3===0)facade(s,building,0,0,0,4.45,ht,3.57,tint)
      else{
        box(building,tint,0,ht/2,0,4.451,ht,3.57)
        for(let j=0;j<Math.floor(ht/.89)-1;j++){
          for(let n=-2;n<=2;n++)box(building,(n+i+j)%4?0x3f5864:0x9caaa6,n*.826,1.44+j*.89,1.799,.554,.514,.041)
          if(i%3===1)box(building,0x92938e,0,1.12+j*.89,1.833,4.44,.051,.23)
        }
      }
      box(building,0x3a4046,0,.552,1.852,4.09,1.064,.091)
      for(let j=-3;j<=3;j++)box(building,0xb9b4a6,j*.633,.604,1.918,.059,1.197,.066)
      box(building,[0x2d6574,0x755476,0xb18736][(i+6)%3],0,1.184,2.073,4.11,.21,.59)
      const pole=group(g,3.246*k,-1.31,z+.8)
      s.cyl(pole,navy,0,1.02,0,.026,2.11)
      box(pole,navy,-.169*k,2.065,0,.364,.053,.083)
      box(pole,white,-.332*k,2.034,0,.161,.025,.085)
    }
    treeLine(s,g,[3.65*k,-1.31,6],[3.65*k,-1.31,-52],20,fine?1.72:2.27,k+2)
  }
  box(g,fine?0xa2b7c6:0x50647e,0,4,-59,20,30,.41)
}
export function bungee(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,bar}=s,r=seed(7)
  box(g,fine?0x497e9b:0x548fa5,2.16,-3.594,-20,6.75,.311,69)
  for(const k of [-1,1]){
    for(let i=-13;i<53;i++){
      const bend=fine?.43*Math.sin(i*.283)+.26*Math.cos(i*.442):.657*Math.sin(i*.269)
      box(g,green,2.16+bend+k*9.42,-3.392,-i,13,.43,fine?1.02:1.177).rotation.y=fine?0:-.206*Math.cos(i*.25)
    }
    if(fine)for(let i=0;i<36;i++){
      const z=2.73-r()*27,x=2.16+k*(3.28+r()*1.84)
      if(i%3===0)tree(s,g,x,-3.191,z,.73+r()*1.39)
      else s.orb(g,i%2?0x78755f:0x537339,x,-3.19,z,.14+r()*.29,.12+r()*.23,.28)
      const xx=1.07+r()*2.83
      bar(g,0x75a4ab,[xx,-3.428,z],[xx+.02,-3.428,z+.31],.008,4)
    }
    for(let i=0;i<6;i++)treeLine(s,g,[2.16+k*(3.81+i*.65),-3.19,-r()*3],[2.16+k*(3.21+i*.75),-3.19,-26],19,fine?1.54:2.14,i+6)
    for(let i=0;i<9;i++)s.orb(g,i%2?0x699337:0x648758,2+k*(7.7+r()*2),-3,-6-i*4,5.19,1.41+r()*5.11,5.68,1)
  }
  for(let j=0;j<12;j++)s.orb(g,0x708986,-32+j*5,-2,-34,6,3+r()*6,5)
  const t=group(g,-1.47,-3.17,0),iron=0x2e3032
  for(const a of [-.415,.415])for(const b of [-.415,.415]){
    s.cyl(t,iron,a,3.43,b,.034,6.86,8)
    box(t,0x9e9987,a,.064,b,.159,.121,.161)
    for(let i=0;i<8;i++){
      const y=i*.851
      bar(t,iron,[a,y,b],[a,y+.851,-b],.013)
      bar(t,iron,[a,y,b],[-a,y+.851,b],.014)
      bar(t,iron,[a,y,b],[-a,y,b],.012)
    }
  }
  box(t,0x4a4440,.327,6.91,0,1.50,.123,1.1)
  for(let i=-2;i<6;i++)bar(t,0xb4aa8c,[i*.201,6.91,.52],[i*.201,7.16,.52],.011)
  box(t,0x988665,.327,7.152,.52,1.69,.019,.022)
  extra(s,t,.612,6.978,.05,.308,0xf9bc34)
  const cord=s.cyl(t,0x342727,1.11,4,0,.012,4)
  const diver=extra(s,t,1.1,0,0,polish?.654:fine?.56:.48,fine?0x9a532c:0xb6231c)
  if(polish){
    s.box(diver,0x392f38,0,.446,0,.282,.086,.236)
    for(const side of [-1,1]){
      s.bar(diver,0xf4c02e,[0,.44,.116],[.087*side,.742,.12],.024)
      s.bar(diver,0xffa52b,[0,0,0],[side*.071,.068,0],.023)
    }
  }
  diver.rotation.z=pi
  s.move(cord,(o,t,u)=>{o.scale.y=polish?2.46+3.556*Math.sin(pi*u*.72)**2:4.321+1.757*Math.sin(pi*u);o.position.y=6.929-o.scale.y/2})
  s.move(diver,o=>o.position.y=6.929-cord.scale.y)
  for(let i=0;i<6;i++)s.orb(g,0x83816d,-.956-r()*.33,-3.15,2.74*r()-1,.18,.129,.177)
}
export function aviao(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,cyl}=s
  box(g,0x2c8d99,0,-3.97,-15,92,.344,66)
  box(g,0x7ca25e,0,-3.981,-36,137,.372,38)
  for(let k=0;k<19;k++)for(let j=0;j<4;j++)
    box(g,[0xb6a766,0x98a049,0x8d9e5e,0xaf8e4b][(k+j)%4],k*4-36,-3.726,-17-j*4,3.961,.21,3.965)
  s.orb(g,0x476922,-7.44,-3.52,-10.54,5.31,5.576,4)
  for(let i=0;i<58;i++){
    const f=i/57
    box(g,((44+21*f)<<16)+((116+64*f)<<8)+Math.floor(182+53*f),0,11.5-i*.43,-44,166,.437,.14)
  }
  for(let i=0;i<26;i++)for(let j=0;j<7;j++){
    const crop=[0x849650,0xb6af72,0x98aa5a,0xa58643][(i+3*j)%4]
    box(g,crop,(i-12)*4,-3.548,-15-j*4,3.986,.08,3.984)
  }
  const jet=group(g)
  jet.scale.set(1.04,1.056,fine?.823:.884)
  airliner(s,jet)
  for(const o of jet.children)if(o.scale.z===3.17){o.scale.x=.827;o.rotation.y*=1.19}
  box(jet,0x0f1019,-1.98,-.02,.468,.274,.546,.074)
  for(let k=-1;k<=1;k++)box(jet,0x2a3542,-3.33+.157*k,.141,.368,.137,.123,.061)
  cyl(jet,0x25252e,-.01,-.425,1.54,.317,.37,28).rotation.z=pi/2
  cyl(jet,0x28282c,-.738,-.428,1.54,.271,.019,28).rotation.z=pi/2
  const fan=group(jet,-.758,-.427,1.54)
  for(let i=0;i<14;i++){
    const blade=group(fan);blade.rotation.x=i*pi/7
    box(blade,0x595952,0,.132,0,.023,.241,.027)
  }
  s.move(fan,(o,t)=>o.rotation.x=t*14)
  for(const [x,r,c,w] of [[-.747,.33,0x585964,.071],[-.56,.333,0x8b8b8a,.312],[-.031,.285,0x3a3c40,.518],[.25,.201,0x2e2d2b,.109]]){
    cyl(jet,c,x,-.45,1.54,r,w,22).rotation.z=pi/2
  }
  if(fine){
    for(const side of [-1,1]){
      box(jet,0x888c98,.68,-.04,side*1.952,.093,.081,2.654).rotation.y=side*.392
      box(jet,0x383943,-.59,-.202,side*1.53,.42,.335,.132)
      cyl(jet,0xb7bdc3,-.744,-.431,side*1.54,.334,.066,32).rotation.z=pi/2
    }
    for(let k=0;k<5;k++){
      s.orb(g,k%2?0x50803f:0x557b35,-8.44-k*2.18,-3.79,-10.42-k*.45,5.81,6.18+.87*k,4,1)
      box(g,0x69b5bf,k-2,-3.788,-5-k*1.41,4.35,.014,.024)
    }
  }
  if(polish){
    for(let i=0;i<7;i++)s.orb(g,i%2?0x527d47:0x638339,-7.91-i*.97,-3.68,-6.42-i*.94,3.98,5.6+i*.32,3.21,1)
    for(const side of [-1,1]){
      const wing=group(jet,.26,-.059,1.69*side)
      wing.rotation.y=.44*side*1.19
      box(wing,0x9a9faa,0,0,0,.803,.018,3.148)
      box(wing,0xca3c3a,0,.003,side*1.539,.749,.028,.071)
      for(const z of [-1,-.45,.13,.71,1.302])box(wing,0x626771,.209,.014,z,.361,.013,.022)
    }
  }
  jet.traverse(o=>{o.castShadow=false})
  s.move(jet,(o,t,u)=>{o.position.x=.464-.948*u;o.rotation.z=.089;o.rotation.x=polish?.012-.042*u:fine?.135-.041*u:.058-.103*u})
}
export function estadio(s,g){
  const {box}=s
  for(let i=-10;i<=10;i++)box(g,i%2?0x2c802e:0x3c8733,i*.91,-.07,0,.91,.139,8)
  for(const a of [-1,1]){
    box(g,white,0,.012,a*3.9,16,.018,.034)
    box(g,0x553524,0,.016,a*4,16,.03,.157)
    for(let j=0;j<6;j++){
      box(g,0x473784,0,.19*j,a*(4.21+.258*j),15,.197,.317)
      for(let i=-22;i<16;i++){
        const body=group(g,i*.267,.19*j+.174,a*(4.21+.258*j))
        s.cyl(body,(i*3+j*13)%5?0xc5921b:0x4a288e,0,.016,0,.088,.222,7)
        s.orb(body,0x7b4d32,0,.203,0,.08)
      }
    }
    box(g,0xc7c6cd,0,1.74,a*5.78,15,.067,2.67)
    for(let i=-7;i<=7;i++){
      box(g,0x4a4082,i,1.78,a*5.77,.049,.062,2.64)
      s.bar(g,0x655f74,[i,1.74,a*4.46],[i,2.42,a*7.11],.014)
    }
  }
  box(g,white,0,.013,0,.039,.022,7.81)
  s.arc(g,white,Array.from({length:65},(_,i)=>[1.16*Math.cos(i*pi/32),.017,1.16*Math.sin(i*pi/32)]),.019)
  for(let i=0;i<16;i++){
    const x=Math.sin(i*4.36+.17)*2.39,z=((i*7)%16)*.36-3.51
    const p=extra(s,g,x,0,z,.651,i%2?0xb58314:0x4f2f7c,i%2?0x252333:0xe5dfc9,.67)
    p.rotation.y=i%2?pi/2:-pi/2
    s.move(p,(o,t,u)=>o.position.x=x+.74*(u-.5)*(i%2?1:-1))
  }
  const ball=s.orb(g,white,0,.066,0,.061,.06,.062,1)
  s.move(ball,(o,t,u)=>o.position.x=u*1.3-.65)
}
export function ponte(s,g){
  const {box}=s,r=seed(614)
  box(g,0x295d80,0,-1.606,0,12,.44,35)
  for(let i=0;i<105;i++)box(g,0x396f8b,(r()-.5)*8,-1.38,(r()-.46)*13,.022,.006,r()*.71+.12)
  for(let i=-4;i<=4;i++){
    s.orb(g,white,i*2.441,3.18+r(),-6.86,.53,.43,.56,1)
    s.orb(g,0x7fa943,2.84*i,-.88,-10.7,4.46,1.876+r()*.881,2.96,2)
  }
  for(const k of [-1,1]){
    box(g,green,k*8.653,-1.392,0,9.44,.91,35)
    box(g,0x957656,k*5.366,-.74,0,2.15,.33,35)
    for(let i=0;i<6;i++)s.orb(g,0x77a147,k*(6+i*1.5),-.7,-6,4,1.1+r()*2.143,3.94,2)
    treeLine(s,g,[k*4.84,-.634,-3],[k*10,1,-5],13,1.25)
    for(let i=0;i<28;i++)s.orb(g,0x7e7767,k*(4.3+r()*1.53),-.91,r()*7,.31,.315,.27)
  }
  const structure=group(g)
  structure.scale.set(1.76,.93,1.13);deck(s,structure)
  const boat=group(g,0,-1.21,1.94)
  boat.rotation.y=-.255
  box(boat,0x86301f,0,0,0,3.26,.391,1.114)
  box(boat,0x25222a,0,.184,0,3.321,.101,1.137)
  box(boat,white,-1.211,.386,0,.584,.341,.881)
  for(let i=-2;i<=2;i++)s.cyl(boat,0x211e21,i*.598,.042,.561,.077,.087).rotation.x=pi/2
  s.orb(boat,0xb09557,.35,.258,0,1.039,.345,.474,2)
  s.move(boat,(o,t,u)=>o.position.x=-1.814+1.55*u)
  extra(s,g,-.56,.089,.63,.341,yellow)
}
export function rua(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,cyl}=s,r=seed(299)
  box(g,0x926645,0,-1.602,0,23,.18,34)
  box(g,0x1c191f,0,-1.442,0,7,.113,31)
  for(let k=0;k<1900;k++)box(g,k%2?0x443941:0x40353b,(r()-.5)*6.9,-1.382,-1.6+r()*12,.024,.005,.023)
  for(const x of [-5.77,5.77])for(let i=0;i<6;i++){
    const h=group(g,x,-1.46,4-i*3.48)
    h.rotation.y=x<0?pi/2:-pi/2
    const height=i%3===1?3.7:2.85
    home(s,h,0,0,0,3.22,height,2.7,[0xc2c8aa,0xc1a987,0x99b8ae,0xc3b6ae][i%4])
    for(let k=-8;k<=8;k++)box(h,0x873825,k*.21,height+.334-Math.abs(k)*.038,1.556,.049,.049,.058)
    box(h,0x957354,-.98,height*.74,1.441,.852,.073,.271)
    if(i%2===0)tree(s,h,1.268,0,1.58,1.456)
    box(h,white,0,.35,1.799,3.26,.741,.113)
    for(let j=-6;j<=6;j++)box(h,dark,j*.233,.89,1.798,.031,.42,.044)
  }
  const roller=group(g,-.63,-1.371,0)
  box(roller,yellow,0,.732,-.17,2.09,.916,2.42)
  box(roller,dark,0,1.218,-.16,1.36,.118,1.54)
  box(roller,yellow,0,2.718,-.26,1.558,.09,1.46)
  box(roller,dark,0,1.523,-.622,.587,.63,.18)
  for(const a of [-1,1]){
    cyl(roller,yellow,a*.671,1.967,.248,.039,1.493)
    cyl(roller,yellow,a*.671,1.967,-.82,.046,1.493)
    box(roller,yellow,a*1.861,.54,1.21,.171,.52,1.64)
    box(roller,dark,a*.698,1.731,.356,.16,.241,.13)
    const w=wheel(s,roller,a*.971,.526,-.936,.526)
    s.move(w,(o,t,u)=>o.rotation.x=u*1.56/.526)
  }
  const steering=group(roller,0,1.339,.243)
  steering.rotation.x=.31
  cyl(steering,dark,0,.171,0,.034,.433,9)
  s.arc(steering,dark,Array.from({length:19},(_,i)=>[.167*Math.sin(i*pi/9),.39,.167*Math.cos(i*pi/9)]),.021)
  if(fine){
    for(const side of [-1,1]){
      cyl(roller,0x37383b,side*1.915,.475,1.664,.275,.131,20).rotation.z=pi/2
      cyl(roller,0xe0aa29,side*1.989,.475,1.664,.154,.033,16).rotation.z=pi/2
      for(let j=0;j<6;j++){
        const a=pi*j/3
        cyl(roller,dark,side*2.013,.475+.1*Math.cos(a),1.664+.1*Math.sin(a),.017,.024,6).rotation.z=pi/2
      }
      box(roller,0xffefbc,side*.76,.891,1.045,.24,.14,.038)
      for(let i=0;i<6;i++)box(roller,dark,side*1.054,.71,-.74+.114*i,.026,.38,.041)
    }
    box(roller,yellow,0,.982,1.63,3.59,.058,.075)
    for(let i=0;i<(polish?0:36);i++){
      const puff=s.orb(g,0xada6a2,0,0,0,.07,.04,.08,1,.083)
      const x=r()*3.25-2.27,offset=r()
      s.move(puff,(o,t,u)=>{const q=(offset+t*1.37)%1;o.position.set(x,-1.33+q*.34,1.56*u+.81+q*.46);o.scale.setScalar(.024+.093*Math.sin(q*pi))})
    }
  }
  const drum=cyl(roller,fine?0x434954:0x565759,0,.475,1.664,.475,3.793,fine?64:42)
  drum.rotation.order='XYZ'
  drum.rotation.z=pi/2
  s.move(drum,(o,t,u)=>o.rotation.x=u*1.56/.475)
  s.move(roller,(o,t,u)=>o.position.z=1.56*u-1.24)
}
const dark=0x292323

import {group,pi,seed,home,tree} from '../mesh.js'
import {crane} from '../construction.js'
import {extra,treeLine,skyline} from './geometry.js'
const tan=0xa68b6b,slab=0x9c958a,wood=0x773923,mortar=0xa09a90,steel=0x686866,white=0xe9e7d6
export function arrimo(s,g,{edition,polish=false}={}){
  const fine=edition===3
  const {box,bar}=s,r=seed(9)
  box(g,0x745944,0,-2.32,0,16,1.28,14)
  box(g,fine?0x755039:0x906848,0,.19,-1.24,8.28,3.86,1.85)
  for(let i=0;i<266;i++){
    const h=r()*.043+.01
    s.orb(g,i%2?0x58351e:0x986242,r()*8-4,r()*3.71-1.55,-.302,h,h*.8,.016)
  }
  box(g,0xb49a60,0,2.12,-1.23,8.28,.044,1.85)
  box(g,0x7298a4,.39,3.2,-2.1,6.53,2.1,2.19)
  box(g,0x466775,.39,2.32,-1.02,6.56,.44,.12)
  box(g,0x1a4774,-1.15,3.35,-.995,1.03,1.18,.08)
  box(g,slab,-1.46,-1.664,.67,3.49,.128,2.43)
  const iron=group(g,-.79,0,0)
  if(fine){
    if(polish){
      box(g,0x715544,2.66,-1.652,1.28,2.28,.048,2.86)
      box(g,0x5e4536,-.58,-1.644,1.228,4.19,.051,2.624)
      box(g,0x90887e,-1.72,-1.58,1.23,1.91,.055,2.29)
      for(const z of [0,2.04])bar(g,0x927357,[1.512,-1.622,z],[1.512,-1.234,z],.015)
    }else box(g,0x806352,1.6,-1.665,1.28,3.11,.04,2.862)
    for(const side of [0,.14]){
      for(let j=0;j<17;j++){
        const x=j*.25-2
        bar(iron,0x55382a,[x,-1.23+side,0],[x,-1.23+side,2.04],.017)
        if(j%4===0)s.arc(iron,0x503023,[[x,-1.51,2.04],[x,-1.23+side,2.04],[x,-1.23+side,0],[x,-1.51,0]],.017)
      }
      for(let j=0;j<=10;j++)bar(iron,0x412524,[-2,-1.193+side,j*.203],[2,-1.193+side,j*.203],.015)
    }
    for(let i=0;i<17;i+=4)for(let j=0;j<17;j+=4){
      const x=i*.25-2,y=j*.221-1.454
      bar(iron,0x8e6955,[x-.034,y-.033,.053],[x+.034,y+.033,.053],.009)
    }
  }
  for(let i=-2;i<=2;i++)box(g,0x886754,i*.915,-1.674,2.64,.909,.052,2.039)
  for(let i=0;i<17;i++){
    const x=i*.25-2
    s.arc(iron,0x321b19,[[x,2.13,0],[x,-1.38,0],[x,-1.51,.09],[x,-1.51,2.04]],.024)
    bar(iron,0x542519,[-2.015,i* .221-1.454,.03],[2.045,i* .221-1.454,.03],.018)
    if(i<11)bar(iron,0x4f2118,[-2,-1.471,.203*i],[2,-1.471,.203*i],.021)
  }
  s.move(iron,(o,t,u)=>o.position.y=(polish?.103:.076)+(polish?.355:.18)*(1-u))
}
export function estufa(s,g,{edition}={}){
  const fine=edition===3
  const {box,bar}=s,r=seed(7265)
  box(g,0xc2ab91,0,-1.46,1,fine?5:12,.21,11)
  box(g,0x91b84f,0,-1.55,-2.2,21,.14,40)
  for(let i=-4;i<=4;i++){
    tree(s,g,i*2.11,-1.51,-6-r()*2,2.5+r()*1.45)
    s.orb(g,0x759a38,i*5,-1.25,-13,5,3+3*r(),4,1)
  }
  treeLine(s,g,[5,-1.53,3],[5,-1.53,-9],5,3.13)
  for(let i=-2;i<=2;i++){
    const h=1.5+r()*1.43
    s.orb(g,0x74994b,11,-1.3,i*4,5,h,6,1)
    for(let j=-2;j<=2;j++)s.orb(g,white,10+j*.61,3.99-.19*Math.abs(j),i*5.7,.972,.619,.713,1)
  }
  box(g,0x77c4ff,15,5,0,.2,15,48)
  for(let i=-3;i<=3;i+=1.5)s.arc(g,0x979ca5,[[-2,-1.33,i],[-2,.71,i],[0,1.82,i],[2,.71,i],[2,-1.33,i]],fine?.018:.024)
  for(const x of [-2,0,2])bar(g,steel,[x,x?.71:1.82,-3],[x,x?.71:1.82,3],.022)
  if(fine){
    for(const z of [-3,-1.5,0,1.5,3]){
      bar(g,0xb7b9b1,[-2,.71,z],[2,.71,z],.015)
      for(const side of [-1,1]){
        bar(g,0x85878c,[0,.71,z],[side*1.06,1.225,z],.013)
        box(g,steel,side*2,-1.31,z,.125,.088,.125)
      }
    }
    for(const side of [-1,1])bar(g,steel,[side*1.06,1.23,-3],[side*1.06,1.23,3],.017)
    home(s,g,6.4,-1.49,-6.6,4.2,2.85,3.2,0xe2b27a)
  }
  for(const x of [-1.46,-.49,.49,1.46]){
    box(g,fine?0x84613d:0x603714,x,-1.29,0,.53,.14,fine?5.08:5.65)
    for(let j=0;j<(fine?13:16);j++){
      const z=j*(fine?.39:.355)-(fine?2.34:2.65),y=-1.19+r()*.047
      for(let k=0;k<5;k++){
        const a=k*2.39,h=s.orb(g,k%2?0x2f7a24:0x508426,x+.085*Math.cos(a),y,z+.082*Math.sin(a),.087,.067,.062,1)
        h.rotation.y=a
      }
      if(x===1.46){
        bar(g,0x488223,[x,y,z],[x,y+.76,z],.012)
        for(let k=0;k<6;k++){
          const dx=.112*(k%2?1:-1)
          s.orb(g,0x428629,x+dx*.7,y+.12*k,z,.12,.05,.098)
          if(r()<.54)s.orb(g,0xc0251c,x+dx,y+.12*k-.05,z,.055,.05,.056,1)
        }
      }
    }
  }
  for(const a of [-1,1]){
    bar(g,steel,[a*2,-1.34,-3],[a*2,.71,3],.016)
    bar(g,steel,[a*2,.71,-3],[a*2,-1.34,3],.016)
    bar(g,steel,[a*2,-1.34,3],[-a*2,.71,3],.016)
  }
}
export function elevador(s,g,{edition}={}){
  const fine=edition===3
  const {box,bar}=s
  box(g,0xb7a994,0,0,-1.26,5.64,10,.16)
  for(const side of [-1,1])box(g,slab,side*2.79,0,-.22,.123,9.2,2.21)
  for(let i=-3;i<=3;i++){
    const y=i*1.48,a=i%2?-1:1
    if(fine){
      for(const [x,w] of [[-1.745,2.2],[1.42,2.85]])box(g,0x948b7f,x,y,-.18,w,.12,2.12)
      if(i<3){
        box(g,0x373638,-.326,y+.74,-.967,.583,1.48,.027)
        box(g,0x4e3d32,.48,y+.783,-1.144,.079,.139,.062)
        s.orb(g,0xd9c781,.48,y+.785,-1.107,.021)
        box(g,0x653529,.924,y+1.3,-1.127,.67,.067,.127)
      }
    }else box(g,0xb1aba1,0,y,-.18,5.69,.155,2.12)
    if(i===3)break
    box(g,0x46231a,.924,y+.677,-1.126,.573,1.22,.113)
    s.orb(g,0xd39b37,.741,y+.64,-1.05,.029,.03,.033)
    box(g,0x665f59,0,y+.74,-.55,.096,1.46,1.38)
    box(g,0x635c53,-.637,y+.741,-.56,.063,1.46,1.31)
    box(g,0x756e61,-.329,y+.74,-1.04,.565,1.41,.098)
    box(g,0x483728,.924,y+.099,-.99,.657,.031,.338)
    for(let j=0;j<13;j++){
      const x=-1.89+a*(j-6)*.147,t=y+j*.114+.08
      box(g,0x894229,x,t,.463,.154,.114,.85)
      if(j%2===0)bar(g,0x432219,[x,t,.912],[x,t+.48,.912],.019)
    }
    bar(g,0x432219,[-1.89-.9*a,y+.56,.919],[-1.89+.91*a,y+1.97,.919],.029)
    box(g,0x803e2e,-2.225,y+.743,-.54,1.15,1.41,.22)
    if(i===1){
      box(g,0x38734c,1.44,y+.21,-1,2.64,.29,.21)
      box(g,0x46231a,1.79,y+.91,-.996,.42,.34,.088)
      box(g,0xbac6bb,1.79,y+.91,-.91,.35,.27,.09)
      extra(s,g,1.25,y+.083,-.66,.48,0xeeb139)
    }
  }
  const car=group(g,-.651,0,-.53)
  for(const x of [-.625,-.042])bar(g,0x6a6462,[x,-4.34,.098],[x,4.35,.098],.019)
  // A cabine começa sob o piso do corte e entra no vão durante a subida.
  box(car,0x535764,.34,0,.296,.544,1.27,.844,.42)
  box(car,0x706864,.34,.021,.738,.465,1.17,.044,.66)
  box(car,0xc2bca9,.34,-.58,.79,.507,.052,.076)
  box(car,0xe1d4a6,.34,.558,.79,.483,.061,.061)
  box(car,0x3c3936,.34,0,.766,.017,1.08,.018)
  if(fine){
    for(const side of [-1,1]){
      box(car,0x92836c,.34+side*.127,0,.815,.233,1.105,.012)
      bar(g,0x29272a,[-.32+side*.077,-4.25,-.044],[-.32+side*.077,4.41,-.044],.011)
    }
    box(car,0xe9d4a0,.34,.506,.827,.43,.049,.022)
  }
  s.move(car,(o,t,u)=>o.position.y=fine?-3.7+4.44*(u-Math.sin(2*pi*u)/(2*pi)):-4.77+4.85*u)
}
function skeleton(s,g,w,h,n,d=3.68,shine=false){
  const story=h/n
  for(let i=0;i<=n;i++){
    const floor=i*story
    s.box(g,slab,0,floor,0,w+.24,.166,d+.16)
    if(i){
      const beam=group(g)
      for(const z of [-d/2,d/2])s.box(beam,0xefd67e,0,floor-.152,z,w,.149,.18)
      for(const x of [-w/2,w/2])s.box(beam,0xefd67e,x,floor-.152,0,.17,.149,d)
      s.move(beam,(o,t,u)=>o.visible=shine&&u>.18&&u<.78)
    }
  }
  for(const x of [-w/2,0,w/2])for(const z of [-d/2,0,d/2])s.box(g,0x827c71,x,h/2,z,.225,h,.226)
}
export function torre(s,g,{edition}={}){
  if(edition===3){
    for(let y=-.64;y<2.77;y+=1.68)for(const side of [-1,1]){
      for(let k=-2;k<=2;k++)s.box(g,0x8b8278,k*.987,y-.23,side*1.84,.075,.11,.18)
      s.box(g,0xb1a895,side*2.31,y-.17,0,.215,.236,3.72)
    }
    for(const x of [-2.31,0,2.31])for(const z of [-1.84,0,1.84])s.box(g,slab,x,-2.17,z,.38,.32,.38)
  }
  s.box(g,0x806749,0,-2.54,0,45,.32,30)
  s.box(g,0xb2a898,0,-2.384,4.33,38,.046,1.66)
  s.box(g,0x949698,0,-2.385,7.12,37,.044,3.94)
  skeleton(s,group(g,0,-2.32,0),4.62,5.04,3,3.68,true)
  const c=group(g,4.42,-2.39,-2.34)
  c.scale.setScalar(.99);crane(s,c)
  for(const [x,z] of [[-4.2,-7],[3.3,-10]])home(s,g,x,-2.37,z,4.55,2.85,3.4,0xb49056)
}
export function grua(s,g,{edition}={}){
  const fine=edition===3
  const {box}=s
  box(g,0xad9c83,0,-4.17,0,35,.27,31)
  const site=group(g)
  site.rotation.y=.1
  box(site,0xb4966d,0,-4,0,9.4,.07,8.11)
  for(const k of [-1,1]){
    box(site,white,0,-3.57,k*4.03,9.38,.81,.08)
    box(site,white,k*4.64,-3.57,0,.067,.8,8.1)
    box(site,0x1b5287,0,-3.91,k*4.08,9.42,.13,.07)
    box(site,0x1b5287,k*4.69,-3.91,0,.08,.13,8.11)
  }
  const tower=group(site,-1.86,-3.92,1.22)
  tower.scale.set(.794,.926,.793);tower.rotation.y=fine?-.83:-.4;crane(s,tower,{payload:0x6a6973,rigged:fine})
  box(site,0x302426,-1.86,-3.91,1.22,1.45,.16,1.36)
  box(site,slab,-1.86,-3.814,1.22,1.34,.11,1.23)
  const building=group(site,1.17,-3.92,-.78)
  building.scale.setScalar(1.052)
  skeleton(s,building,3.14,4.65,5,2.44)
  for(let i=0;i<2;i++)for(const z of [-1.23,1.23]){
    box(building,0xa24b31,0,i*.93+.46,z,3.04,.81,.135)
    for(const x of [-.85,.85])box(building,0x1f232a,x,i*.93+.51,z*1.061,.93,.41,.04)
  }
  for(const z of [-1.4,1.4])for(const x of [1.71,2.18])s.cyl(building,steel,x,2.46,z,.034,4.92,7)
  for(let i=0;i<6;i++){
    const y=i*.888,v=i%2?1:-1
    s.bar(building,steel,[2.18,y,-1.4*v],[2.18,y+.888,1.4*v],.025)
    box(building,steel,1.95,y,0,.6,.052,2.81)
  }
  for(const x of [-1.17,.16,1.37])extra(s,building,x,4.75,1,.49,0xe5aa12)
  extra(s,site,2.78,-3.97,1.93,.61,0xf3b518)
  const blocks=group(g)
  if(fine){
    blocks.scale.y=.62
    blocks.position.y=-1.52
    for(let k=0;k<5;k++)tree(s,g,-6+k*2.7,-4,-5,1.11+.11*k)
    for(const side of [-1,1])for(let level=0;level<2;level++){
      for(let j=1;j<8;j++)box(building,0x763624,0,level*.93+j*.103,side*1.301,3.035,.011,.012)
      for(let j=0;j<=5;j++)box(building,0x605954,1.942,level*1.5+j*.228,side*1.401,.48,.028,.032)
    }
  }
  skyline(s,blocks,-6.5,-4,39,14)
  skyline(s,blocks,-12,-4,61,14)
  box(g,0x78ade6,0,4,-14,60,24,.1)
  for(const x of [-3.02,-2.58,-2.14])s.cyl(site,0x1f4781,x,-3.749,.54,.176,.422,14)
  const left=group(blocks,-7,0,0);left.rotation.y=pi/2;skyline(s,left,0,-4,28,9)
}
export function casa(s,g){
  const {box}=s
  box(g,0x826d5e,0,-1.57,0,16,.21,14)
  box(g,0x84936f,0,-1.724,0,38,.51,32)
  const r=seed(382)
  for(let k=0;k<4;k++){
    const wall=group(g);wall.rotation.y=k*pi/2
    box(wall,0x271910,0,-.26,1.8,3.62,2.47,.125)
    box(wall,0x221b18,0,-1.43,1.8,3.74,.153,.245)
    for(let j=0;j<25;j++)for(let i=-9;i<=9;i++){
      const x=i*.179+(j%2)*.06
      box(wall,r()<.5?0x844328:0x73351d,x,j*.095-1.31,1.8,.171,.083,.159)
    }
    box(wall,mortar,1.8,-.214,1.8,.188,2.57,.194)
    box(wall,mortar,0,1.06,1.8,3.82,.126,.21)
    const accent=group(wall,1.8,-.16,1.8)
    box(accent,0xf3cc53,0,0,0,.195,2.44,.202)
    s.move(accent,(o,t,u)=>o.visible=u>.86)
  }
  home(s,g,-5.38,-1.47,-1.28,4,2.85,3,0x5598ad)
  box(g,0x497389,-4,.063,-1.28,.189,2.99,2.5)
  box(g,0x6a291e,-4,1.62,-1.28,.202,.12,2.6)
  tree(s,g,-4.5,-1.47,-2.28,3.43,0x245228)
  box(g,slab,-1.11,-.48,-2.49,9.21,1.93,.204)
  for(let i=-4;i<=3;i++)box(g,slab,i,-.37,-2.49,.24,2.19,.25)
}

import {group,pi,seed} from '../mesh.js'

// Perfil de revolução com normais contínuas na longitude. O perfil é [raio,altura].
export function lathe(s,g,name,c,profile,n=32,alpha=1){
  const xyz=[]
  for(let i=0;i<n;i++)for(let j=0;j<profile.length-1;j++){
    function at(k,m){
      const [r,y]=profile[m],a=k*2*pi/n
      return [r*Math.cos(a),y,r*Math.sin(a)]
    }
    const a=at(i,j),b=at(i+1,j),d=at(i,j+1),e=at(i+1,j+1)
    xyz.push(...a,...d,...b,...b,...d,...e)
  }
  return s.surface(g,'lathe:'+name+':'+n+':'+JSON.stringify(profile),c,xyz,alpha)
}
// Seção poligonal convexa fechada, pontos anti-horários no plano de frente.
export function section(s,g,profile,depth,c){
  const xyz=[],p=(i,z)=>[...profile[i],z*depth*.5]
  for(let k=1;k<profile.length-1;k++)xyz.push(...p(0,1),...p(k,1),...p(k+1,1),...p(0,-1),...p(k+1,-1),...p(k,-1))
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length
    xyz.push(...p(i,1),...p(i,-1),...p(j,1),...p(j,1),...p(i,-1),...p(j,-1))
  }
  return s.surface(g,'cut:'+JSON.stringify(profile)+'/'+depth,c,xyz)
}
export function bloom(o,color,power){
  o.material=o.material.clone()
  o.material.emissive.setHex(color)
  o.material.emissiveIntensity=power
  o.castShadow=false
  return o
}
export function treeLine(s,g,start,end,count,size,variant=0){
  const r=seed(820+variant)
  for(let i=0;i<count;i++){
    const p=start.map((v,j)=>v+(end[j]-v)*i/Math.max(1,count-1))
    const h=size*(.67+.62*r()),[x,y,z]=p
    s.cyl(g,0x553620,x,y+.38*h,z,.044*h,.76*h,7,.6)
    for(let j=0;j<3;j++){
      const hue=[0x275625,0x428435,0x416831,0x327034][Math.floor(r()*4)]
      s.orb(g,hue,x+(j-1)*h*.074,y+h*(.72+.09*r()),z+.1*h*(r()-.5),h*.18,h*.23,h*.17,1)
    }
  }
}
export function skyline(s,g,z,base,width=32,n=10){
  const r=seed(785)
  for(let i=0;i<n;i++){
    const w=width/n,x=(i-(n-1)*.5)*w,rows=3+Math.floor(8*r()),t=group(g,x,base,z-r()*1.7)
    const h=rows*w*.25
    s.box(t,[0xcac1b2,0xa6b1bb,0xd2c894,0xc9ac96][i%4],0,h/2,0,w*.98,h,w*.67)
    s.box(t,0xe8e3dc,0,h,0,w,.06,w*.69)
    s.box(t,0xacadb0,-w*.22,h+.18,0,w*.24,.4,w*.32)
    for(let j=0;j<rows;j++){
      const y=(.53+j)*w*.25
      for(let k=-2;k<=2;k++)s.box(t,j%3?0x5b7482:0x90a8ac,k*w*.19,y,w*.338,w*.119,w*.13,.04)
      s.box(t,0xe3ddd4,0,y-.1*w,w*.339,w,.034,.15)
    }
  }
}
export function bench(s,g,x,y,z,w=3){
  s.box(g,0x995933,x,y,z,w,.14,1.58)
  for(const a of [-1,1])for(const b of [-1,1])s.box(g,0x613722,x+a*w*.46,y-.91,z+b*.69,.13,1.85,.13)
}
// Silhueta articulada para figurantes vistos de longe. O ator em primeiro plano usa o rig completo.
export function extra(s,g,x,y,z,h,shirt,pants=0x203263,pose=0){
  const p=group(g,x,y,z),skin=0xbc7945
  p.scale.setScalar(h);p.userData.pessoa8={nome:'figurante'}
  s.orb(p,skin,0,.862,0,.122,.14,.118,1)
  s.orb(p,0x302323,0,.932,-.026,.133,.092,.124)
  s.cyl(p,shirt,0,.565,0,.124,.351,8,1.19)
  for(const a of [-1,1]){
    const shoulder=group(p,a*.146,.704,0),thigh=group(p,a*.066,.42,0)
    shoulder.rotation.x=pose*a
    thigh.rotation.x=-pose*a
    s.cyl(shoulder,shirt,0,-.064,0,.058,.136,7)
    s.cyl(shoulder,skin,0,-.215,.021,.039,.201,7)
    s.orb(shoulder,skin,0,-.32,.027,.044,.055,.05)
    s.cyl(thigh,pants,0,-.178,0,.052,.37,7)
    s.box(thigh,0x211d2a,0,-.389,.031,.11,.071,.19)
    if(pose)s.move(thigh,(o,t)=>o.rotation.x=-pose*a*Math.sin(8*t+x))
    if(pose)s.move(shoulder,(o,t)=>o.rotation.x=pose*a*Math.sin(8*t+x))
  }
  return p
}

import {loft} from './forms.js'
import {group,pi} from '../mesh.js'
const red=0xed3e44, jade=0x218345, leaf=0x70a733
// Setor circular no plano XY. As três faixas têm bordas coincidentes e faces independentes.
function slice(s,g){
  const half=.756,segments=16,point=(r,a,z)=>[Math.sin(a)*r,.15-Math.cos(a)*r,z]
  function band(name,c,lo,hi){
    const vertices=[]
    function quad(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
    for(let i=0;i<segments;i++){
      const a=half*(2*i/segments-1),b=half*(2*(i+1)/segments-1)
      for(const k of [-1,1]){
        const z=k*.015,A=k===1?a:b,B=k===1?b:a
        const u=point(lo,A,z),v=point(hi,A,z),w=point(hi,B,z)
        if(lo)quad(u,v,w,point(lo,B,z))
        else vertices.push(...u,...v,...w)
      }
      if(hi===.15)quad(point(hi,a,-.015),point(hi,b,-.015),point(hi,b,.015),point(hi,a,.015))
    }
    for(const k of [-1,1]){
      const a=k*half
      quad(point(lo,a,-k*.015),point(hi,a,-k*.015),point(hi,a,k*.015),point(lo,a,k*.015))
    }
    s.surface(g,name,c,vertices)
  }
  band('polpa',red,0,.127);band('entrecasca',0xe1efae,.127,.137);band('casca',jade,.137,.15)
  for(const k of [-1,1])for(let i=-3;i<=3;i++){
    const a=i*.195
    s.orb(g,0x482526,...point(i%2?.098:.076,a,k*.015),.0034,.0066,.0019,1).rotation.z=a
  }
}
function berry(s,g){
  const rows=[[.0002,.002],[.006,.009],[.017,.0168],[.024,.018],[.032,.014],[.035,.004]]
  const n=12,vertices=[]
  function p([y,r],a){return [r*Math.cos(a),y,r*Math.sin(a)]}
  for(let i=0;i<n;i++)for(let j=0;j<rows.length-1;j++){
    const a=i*2*pi/n,b=(i+1)*2*pi/n,l=rows[j],h=rows[j+1]
    vertices.push(...p(l,a),...p(h,a),...p(h,b),...p(l,a),...p(h,b),...p(l,b))
    if(j>0&&j<4&&(i+j)%2===0)s.orb(g,0xffdb70,...p([(l[0]+h[0])/2,(l[1]+h[1])*.49],(a+b)/2),.00086,.00138,.00086)
  }
  s.surface(g,'morango',0xe72937,vertices)
  s.cyl(g,red,0,.00021,0,.002,.00042,12)
  for(let i=0;i<7;i++){
    const a=i*2*pi/7
    s.orb(g,i%2?jade:leaf,.007*Math.sin(a),.034,.007*Math.cos(a),.004,.0019,.01).rotation.set(.255,a,0,'YXZ')
  }
  s.bar(g,jade,[0,.033,0],[.003,.043,.001],.0017)
}
function corn(s,g){
  const cob=group(g,0,.025,0)
  s.cyl(cob,0xf9c432,0,0,0,.02,.15,12,.8).rotation.x=pi/2
  for(let i=0;i<15;i++)for(let j=0;j<12;j++){
    const a=pi*j/6,r=.019-i*.000245
    s.orb(cob,[0xffc21e,0xffde47,0xfca72a][(i*7+j*5)%3],Math.cos(a)*r,Math.sin(a)*r,i*.01-.07,.0059,.0059,.0058)
  }
  for(const k of [-1,1]){
    const vertices=[]
    for(let i=0;i<8;i++){
      const row=j=>[0,1,2].map(n=>[k*(.009+.039*(j/8)**1.6+(n===1?.005:0)),(-.011+(n-1)*.019)*Math.sin(.2+2.9*j/8),-.08+.016*j])
      const a=row(i),b=row(i+1)
      for(let n=0;n<2;n++)for(const f of [[a[n],a[n+1],b[n]],[b[n],a[n+1],b[n+1]]])vertices.push(...f.flat(),...f.reverse().flat())
    }
    s.surface(cob,'palha'+k,k===1?leaf:jade,vertices)
  }
  s.cyl(cob,0xbbcf64,0,0,-.082,.011,.02,8).rotation.x=pi/2
}
function banana(s,g,{cacho=false}={}){
  const n=cacho?5:1
  for(let k=0;k<n;k++){
    const r=group(g,0,0,(k-(n-1)/2)*.037)
    const rings=Array.from({length:15},(_,i)=>{
      const f=(i-7)/7,radius=.018-.012*f**6
      return Array.from({length:8},(_,j)=>{
        const a=j*pi/4
        return [.093*f,.018+.041*f*f+radius*Math.cos(a),radius*Math.sin(a)]
      })
    })
    loft(s,r,'banana',k%2?0xfbc426:0xffd843,rings)
    s.bar(r,0x947431,[-.092,.059,0],[-.102,.067,0],.0055)
    s.bar(r,0x87a33a,[.092,.059,0],[.101,.077,0],.0063)
    s.bar(r,0x68472c,[.101,.077,0],[.103,.081,0],.0063)
  }
}
function croissant(s,g){
  const rings=Array.from({length:25},(_,j)=>{
    const t=(j-12)/12,a=t*1.856,r=(.004+.023*(1-t*t))*(j%3===0?.877:1)
    return Array.from({length:10},(_,i)=>{
      const b=i*pi/5,radius=.052+r*Math.sin(b)
      return [Math.sin(a)*radius,.026+r*Math.cos(b),.018-Math.cos(a)*radius]
    })
  })
  loft(s,g,'massa folhada',0xe79842,rings,{flip:true})
}
export const produce=Object.freeze({banana,croissant,melancia_fatia:slice,morango:berry,milho:corn})
import {PointLight} from 'three'
import {lotY} from './roads.js'
// Luzes associadas ao plano para não acender centenas de lâmpadas fora de campo.
// Cada fonte usa posição mundial, cor, intensidade e alcance em metros.
const floor=lotY(-16,0),warm=0xffbd74,sky=0xa6e1ff
const setups={
 sala:[[-16,floor+1.867,-3.466,warm,2.74,2.837],[-14.008,floor+1.438,-.801,0xffc780,1.482,2.693],[-16.137,floor+1.49,.17,sky,2.838,3.666]],
 quarto:[[-15.163,floor+4.057,-3.448,warm,1.923,2.721],[-12.29,floor+4.067,-3.442,warm,1.926,2.731],[-13.606,floor+4.876,-.505,sky,3.496,3.725]],
 vitrine:[[2.399,2.604,3.412,0xffd088,1.178,2.192],[3.854,2.605,3.394,0xffdcaf,1.379,2.192],[3.337,1.952,.713,0xffd8aa,2.38,3.089]],
 loja:[[3.237,2.276,.334,0xffd69c,1.83,3.098],[2.022,2.264,-2.295,0xffe5bf,1.251,2.951],[-.137,2.592,2.512,sky,2.386,4.386]],
 mercado:[[19.044,3.201,.95,0xffdfa4,3.071,3.268],[20.022,2.122,-.994,sky,.872,2.118],[16.298,3.147,1.877,0xfff8dc,2.838,4.186]],
 tunel:[[-47,9.543,-5.79,warm,6,6],[-47,9.543,-13.45,warm,8,7],[-47,9.543,-21.7,warm,8,7],[-47,9.543,-30.43,warm,7,6]],
 // Lâmpadas penduradas sobre a escadaria da comunidade; a última ilumina de frente quem está no topo.
 morro:[[-24,8.6,-20.6,warm,34,13],[-24,11.5,-28.6,warm,34,13],[-24,14.4,-36.6,warm,34,13],[-30.6,10.6,-25,0xffcf8e,26,12],[-17.4,10.6,-25,0xffcf8e,26,12],[-23.2,15.1,-46.6,0xffe0b0,130,10]],
 portao:[[-19.36,floor+2.304,2.35,warm,2.009,3.87],[-17.657,floor+1.878,5.851,0xffdd90,.47,1.4]]
}
export function lightSet(parent,preset){
 if(!preset)return []
 if(!Object.hasOwn(setups,preset))throw Error('Iluminação local desconhecida '+preset)
 return setups[preset].map(([x,y,z,c,intensity,range],i)=>{
   const lamp=new PointLight(c,intensity,range,2)
   lamp.name=preset+'-'+i
   lamp.position.set(x,y,z)
   parent.add(lamp)
   return lamp
 })
}

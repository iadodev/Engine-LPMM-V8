// Mobiliário sem colisores adicionais no percurso da porta.
export function domestic(s,g,upper,variant){
 const cream=0xffedcb,wood=0x864f34,ink=0x244455
 const accent=[0x21928b,0xe7a140,0xb25039,0x436589][variant%4]
 const {box,cyl,bar,orb}=s
 for(const a of [-1,1]){
   // Rodapés interrompidos no vão de passagem.
   box(g,wood,2.705*a,.061,0,.029,.122,4.44)
   box(g,wood,1.635*a,.061,2.205,2.15,.122,.027)
   box(g,wood,2*a,1.51,2.281,.046,1.31,.072)
   box(g,wood,2*a,1.51,2.28,1.14,.045,.07)
   box(g,cream,2*a,2.341,2.149,1.56,.068,.081)
   for(const b of [-1,1])for(let i=0;i<3;i++){
     box(g,i===1?cream:accent,2*a+b*(.51+i*.081),1.496,2.126+i%2*.025,.082,1.666,.085)
   }
   for(const z of [-.552,-.433,.433,.552])box(g,cream,a*.854,.032,.4+z,.184,.005,.054)
 }
 for(const a of [-1,1])box(g,cream,0,.032,.4+a*.712,2.098,.006,.042)
 // Fruteira e louça sobre a mesa.
 const table=s.group(g)
 if(upper){table.position.set(2.941,-.152,2.061);table.rotation.y=Math.PI/2}
 cyl(table,cream,1.255,.986,-1.02,.182,.045,12,1.28)
 for(let i=0;i<5;i++){
   const a=i*2.513
   orb(table,[0xd4472a,0xf5ab39,0x80a741][(variant+i)%3],1.255+Math.cos(a)*.119,1.081,-1.02+Math.sin(a)*.119,.073,.078,.074,1)
 }
 box(table,cream,1.541,.973,-.554,.489,.018,.275)
 box(table,accent,1.541,.984,-.575,.439,.005,.021)
 cyl(table,ink,1.722,1.065,-.529,.064,.162,9,1.13)
 // Pendente com canopla, fio, cúpula e difusor.
 const x=upper?1.946:1.572,z=upper?.57:-.794
 cyl(g,ink,x,upper?2.842:3.011,z,.108,.096)
 bar(g,ink,[x,upper?2.846:3.011,z],[x,2.214,z],.012)
 cyl(g,accent,x,2.174,z,.272,.21,12,.32)
 cyl(g,0xffdf91,x,2.061,z,.241,.027)
 if(!upper){
   box(g,wood,0,.061,-2.203,5.39,.121,.031)
   for(let i=0;i<5;i++)box(g,i%2?accent:wood,2.564,.924+i*.317,-1.973,.273,.054,.438)
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(g,[ink,cream,accent][(i+j)%3],2.547,1.05+i*.317,-2.11+j*.136,.246,.197,.112)
 }
}
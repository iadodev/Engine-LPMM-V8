import fs from 'node:fs'
import {captions} from '../../engine/v8/director.js'
// Grava storyboard e legendas de um filme escrito por código. Arquivo já existente e diferente (edição à mão ou versão anterior) vai para versoes/.
export function gravarProjeto(dir,board){
  const agora=new Date().toISOString().slice(0,23).replace(/\D/g,'')
  for(const [nome,novo] of [['storyboard',JSON.stringify(board,null,1)],['palavras',JSON.stringify(captions(board))]]){
    const arquivo=`${dir}/${nome}.json`
    if(fs.existsSync(arquivo)&&fs.readFileSync(arquivo,'utf8')!==novo){
      fs.mkdirSync(dir+'/versoes',{recursive:true})
      fs.copyFileSync(arquivo,`${dir}/versoes/${nome}-${agora}.json`,fs.constants.COPYFILE_EXCL)
    }
    fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(arquivo,novo)
  }
}
// Enquadramento pela largura da ação: o quadro vertical mostra 16/9 dessa largura na altura.
export function camera({alvo,largura,giro=0,subida=8,fov=38}){
  const g=giro*Math.PI/180,s=subida*Math.PI/180,d=largura/2/(Math.tan(fov*Math.PI/360)*9/16)
  return {pos:[alvo[0]+d*Math.sin(g)*Math.cos(s),alvo[1]+d*Math.sin(s),alvo[2]+d*Math.cos(g)*Math.cos(s)].map(v=>+v.toFixed(3)),olha:alvo,fov}
}

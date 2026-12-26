// Modo cinema: o sol escolhe um lado livre, a câmera corta em movimento sem fugir do quadro, e quem não pediu não muda.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {solDeCinema,posicionarSol,posicionarContraluz,contraluz,embalo,respirar} from '../../engine/v8/cinema.js'
import {criarCameraEm} from '../../engine/camera.js'
import {storyboard,shot} from '../../engine/v8/director.js'
const v=(...p)=>new THREE.Vector3(...p),cam={pos:v(0,1,8),look:v(0,1,0),fov:38}
const parede=(x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(5,30,5),new THREE.MeshBasicMaterial());m.castShadow=true;m.position.set(x,0,z);m.updateMatrixWorld();return m}
const raiz=new THREE.Group(),livre=solDeCinema(raiz,cam)
assert(Math.abs(Math.abs(livre)-58*Math.PI/180)<1e-9,'sem obstáculo, sol a 58 graus da câmera')
const pessoa=new THREE.Object3D()
for(const g of [90,-90]){pessoa.rotation.y=g*Math.PI/180;pessoa.updateMatrixWorld();assert.equal(Math.sign(solDeCinema(raiz,cam,1,pessoa)),Math.sign(g),'sol do lado do rosto')}
raiz.add(parede(Math.sin(livre)*8,Math.cos(livre)*8))
assert.equal(Math.sign(solDeCinema(raiz,cam)),-Math.sign(livre),'prédio de um lado: vai para o outro')
for(let a=0;a<360;a+=20)raiz.add(parede(Math.sin(a*Math.PI/180)*8,Math.cos(a*Math.PI/180)*8))
assert.equal(solDeCinema(raiz,cam),null,'cercado: fica o sol de sempre')
const sun=new THREE.DirectionalLight();posicionarSol(sun,cam.look,20,1,undefined)
assert.deepEqual(sun.position.toArray(),[10,23,16],'sem cinema, a posição antiga')
const luz=contraluz(),cena=new THREE.Scene();posicionarContraluz(luz,cena,cam,9/16,livre)
assert(luz.position.z<0&&luz.position.y>cam.look.y&&cena.children[0]===luz,'contraluz atrás, acima e na frente da fila de luzes')
posicionarContraluz(luz,cena,cam,9/16,null,{refletor:true});assert(luz.position.z>0,'na sombra, vira refletor na frente')
assert.equal(embalo(0),0);assert.equal(embalo(1),1)
for(let u=0;u<1;u+=.05)assert(embalo(u+.05)>embalo(u))
assert(embalo(.02)>.01,'começa andando')
const largura=2*8*Math.tan(19*Math.PI/180)*9/16
for(let t=0;t<30;t+=.1){const r={pos:cam.pos.clone(),look:cam.look.clone()};respirar(r,t,3);assert(r.look.distanceTo(cam.look)<largura*.02,'a respiração passa de 2% do quadro')}
const camera={tipo:'chaves',chaves:[{t:0,pos:[0,1,8],olha:[0,1,0],fov:38},{t:4,pos:[2,1,8],olha:[0,1,0],fov:38}]}
const em=(versao,cinema,t)=>criarCameraEm({aspecto:9/16,cenaAnterior:()=>null})({def:{camera,inicio:0,fim:4},ctx:{versao,visual:{cinema}},ents:{}},t).pos.x
assert.equal(em(8,undefined,.4),em(8,false,.4));assert.equal(em(7,true,.4),em(7,false,.4),'V7 ignora o modo')
assert(em(8,true,.4)>em(8,false,.4)*2,'no cinema o corte já pega a câmera andando')
assert.equal(storyboard('Prova',shot(2,'Oi').lighting('dia','limpo','parque').keys(camera.chaves.map((c,i)=>({...c,t:i*2})))).visual.cinema,true)
console.log({cinema:'ok'})

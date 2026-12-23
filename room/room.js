import {fairyLights} from './decor.js?v=20261223-1';
import {createFire} from './fire.js?v=20261223-1';
import {visibility} from '../shared/visibility.js?v=20261223-1';
import * as T from '../vendor/three.module.min.js';
import {detail,batchGlows,ball,box,cylinder,group,glow,light,line,mat,mesh,paint,random,shadow,star,gold,batch,cloth} from '../shared/art.js?v=20261223-1';
import {tree,garland} from './christmas.js?v=20261223-1';

// World units are decimetres.
export const room={
  width:36,depth:32,start:[0,5],tree:[5.6,-7.7],
};

const oak=mat(0xbd815c);
const trim=0x663223, ivory=0xffe2ac;
const red=mat(0xb01e28,cloth), green=mat(0x11615b,cloth);
const wallPaper=paint(256,256,c=>{
  c.fillStyle='#38706a'; c.fillRect(0,0,256,256);
  c.strokeStyle='#bd9c5e70';c.lineWidth=2;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=i*128,y=j*128;
    c.beginPath();c.moveTo(x,y-128);c.lineTo(x+128,y);c.lineTo(x,y+128);c.lineTo(x-128,y);c.closePath();c.stroke();
    if((i+j)%2===0)for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      c.beginPath();c.ellipse(x+Math.sin(a)*17,y+Math.cos(a)*17,5,14,-a,0,2*Math.PI);c.stroke();
    }
  }
});
wallPaper.wrapS=wallPaper.wrapT=T.RepeatWrapping;
wallPaper.repeat.set(12,7);
const paper=mat(0xffffff,wallPaper);

function landscape(){
  return paint(1024,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#0b1747');g.addColorStop(.69,'#659de0');g.addColorStop(1,'#daeeff');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#fff9d8';c.beginPath();c.arc(735,210,91,0,7);c.fill();
    for(let i=0;i<45;i++){
      const x=random()*w,y=880+random()*140,s=90+random()*470;
      c.fillStyle=i<20?'#345688':'#132d53';
      for(let j=0;j<7;j++){
        const a=s*(.11+j*.025),b=y-s+j*s*.13;
        c.beginPath();c.moveTo(x,b);c.lineTo(x-a,b+s*.3);c.lineTo(x+a,b+s*.3);c.fill();
      }
    }
    for(let i=0;i<800;i++){
      c.fillStyle='rgba(233,250,255,'+random()+')';
      c.beginPath();c.arc(random()*w,random()*h,random()*4,0,7);c.fill();
    }
  });
}

function windowFrame(p,x){
  const g=group(p,x,9,.24);
  mesh(g,new T.MeshBasicMaterial({map:landscape()}),new T.PlaneGeometry(10,10));
  for(let i=-1;i<=1;i++){
    box(g,ivory,i*5,0,.12,.24,10.5,.27);
    box(g,ivory,0,i*5,.12,10.5,.24,.27);
  }
  box(g,ivory,0,-5.24,.25,11.9,.38,1.3);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      cylinder(g,red,s*(4.62+i*.42),-.8,.46,.32,.39,12.6);
    }
    cylinder(g,gold,s*5.45,-2,.47,1.22,1.22,.21);
  }
  garland(g,0,5.2,.95,11);
}

function fireplace(parent,flames){
  const p=group(parent,-3,0,-14.4);
  shadow(p,0,0,1.3,17,6);
  box(p,ivory,0,3.8,0,10.5,7.6,2.4);
  box(p,0x2e1412,0,3.2,1.23,7,5.8,.14);
  for(let i=0;i<8;i++){
    for(let j=0;j<5;j++){
      box(p,(i+j)%2?0x582219:0x451812,(j-2)*1.36,1+i*.66,1.31,1.31,.61,.09,.04);
    }
  }
  for(const s of [-1,1]){
    box(p,ivory,s*4.3,3.5,1.36,1.56,6,.45);
    for(let j=-2;j<=2;j++)box(p,0xe3b980,s*4.3+j*.26,3.5,1.59,.096,5.6,.09);
    for(const y of [.72,6.42])box(p,ivory,s*4.3,y,1.42,1.91,.51,.75);
  }
  for(let i=0;i<4;i++) box(p,i===3?trim:ivory,0,6.83+i*.28,0,10.6+i*.44,.29,3.49+i*.28);
  box(p,trim,0,.29,1,11.5,.56,4.1,.11);
  for(let j=0;j<5;j++){
    const log=cylinder(p,0x36180c,0,.83+j*.16,2,.32,.32,4.6);
    log.rotation.z=Math.PI/2+.24*Math.sin(j*4);
    log.rotation.y=.36*Math.cos(j*2);
  }
  flames.push(createFire(p));
  garland(p,0,8,2.34,11.2);
  for(let i=-1;i<=1;i++){
    const sock=group(p,i*2.88,7.34,2.3);
    sock.rotation.z=-.25;
    cylinder(sock,i===0?green:red,0,-.87,0,.49,.43,1.68);
    ball(sock,i===0?green:red,-.28,-1.62,0,.74,.46,.48);
    cylinder(sock,ivory,0,-.16,0,.55,.55,.45);
    star(sock,gold,0,-.86,.46,.24);
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(4+i*.67),h=1+random();
      cylinder(p,ivory,x,8+h/2,1,.26,.26,h);
      ball(p,light(0xffedac),x,8.2+h,1,.1,.23,.1);
      glow(p,x,8.2+h,1,1.5);
    }
  }
  box(p,gold,0,11.44,-.89,6.96,6.5,.43);
  mesh(p,new T.MeshBasicMaterial({map:landscape()}),new T.PlaneGeometry(6.41,6),0,11.44,-.64);
}

function chair(parent){
  const p=group(parent,-11,0,-3);
  p.userData.cover='local';
  p.rotation.y=.47;
  shadow(p,0,0,0,12,10,.94);
  for(const x of [-2.7,2.7])for(const z of [-2.3,2.3]){
    cylinder(p,trim,x,.83,z,.39,.24,1.66);
    shadow(p,x,0,z,2,2);
  }
  box(p,red,0,2,0,7.4,1.45,6.6,.69);
  box(p,red,0,5,-2.61,7.5,7,1.8,.86).rotation.x=-.14;
  box(p,red,0,3,.43,5.58,1.4,5.5,.68);
  for(const s of [-1,1]){
    box(p,red,3.16*s,3.49,.14,1.75,3.6,6.44,.86);
    cylinder(p,red,3.18*s,5.04,.21,.94,.94,6.39).rotation.x=Math.PI/2;
    ball(p,red,3.18*s,5.04,3.4,.94,.94,.29);
    ball(p,gold,3.18*s,5.04,3.65,.16);
  }
  const pillow=group(p,.45,5,-.4);
  pillow.rotation.set(-.34,.08,-.24);
  box(pillow,green,0,0,0,3.26,3.24,1.25,.62);
  star(pillow,gold,0,0,.64,.98);
}

function furniture(p,solid){
  chair(p);
  solid(-11,-3,7.36,6.6,8.45);
  const bed=group(p,12.5,0,10.95);
  bed.userData.cover='local';
  shadow(bed,0,0,0,17,16,.96);
  box(bed,oak,0,2.65,0,10.6,.74,9.3,.24);
  for(const x of [-4.84,4.84])for(const z of [-4.1,4.1])box(bed,oak,x,1.25,z,.55,2.5,.55);
  box(bed,ivory,0,3.48,0,10.8,1.6,9.5,.71);
  box(bed,green,0,4,-1.27,11.24,1.19,7.45,.56);
  box(bed,oak,0,5,4.61,10.86,9.58,.42,.18);
  for(const x of [-2.58,2.58])box(bed,ivory,x,4.94,3,4.88,1.55,3,.76);
  for(const z of [-3.9,-3.47,1.58])box(bed,0xffb84f,0,4,z,11.26,1.21,.2);
  solid(12.5,11,11.2,10,5);
  for(let i=0;i<2;i++){
    const book=group(p,-12,.67*i,6);
    book.userData.cover='platform';
    book.rotation.y=i?.18:-.08;
    box(book,ivory,0,.32,0,4.23,.54,3.3);
    for(const y of [.05,.62])box(book,i?green:red,0,y,0,4.44,.1,3.53,.04);
    box(book,i?green:red,-2.12,.335,0,.22,.67,3.54,.1);
  }
  shadow(p,-12,0,6,7,6);
  solid(-12,6,4.4,3.5,1.34);
  const shelf=group(p,-12,0,14.4);
  shelf.userData.cover='local';
  shelf.rotation.y=Math.PI;
  for(let i=0;i<4;i++){
    box(shelf,oak,0,i*3.13+.28,0,10,.48,3);
    if(i===3) break;
    for(let j=0;j<14;j++){
      const h=1.42+random()*1.14;
      const x=(j-6.5)*.61;
      box(shelf,[red,green,trim,0x294267][Math.floor(random()*4)],x,.53+h/2+i*3.13,0,.58,h,2.45);
      box(shelf,gold,x,.99+i*3.13,1.24,.52,.082,.05);
    }
  }
  for(const x of [-4.7,4.7])box(shelf,oak,x,4.9,0,.47,9.6,3);
  solid(-12,14.4,10,3,10);
  const door=group(p,-.6,0,15.77);
  door.rotation.y=Math.PI;
  box(door,trim,0,9,0,9,18,.4);
  for(const x of [-2,2])for(const y of [4.6,13])box(door,oak,x,y,.25,3.5,7.41,.2,.08);
  ball(door,gold,3.8,8,.53,.42);
  garland(door,0,9.83,.77,9);
  star(door,gold,0,7.68,.5,1.25);
  for(let i=0;i<7;i++){
    const x=[-6,-4.7,-5.4,6,5,-15,14][i],z=[9,9,9,5.6,6.8,2,-3][i],y=i===2?1.26:0;
    const block=group(p,x,y,z);
    block.userData.cover='platform';
    block.rotation.y=i*.43;
    box(block,[red,green,0xe49830][i%3],0,.63,0,1.26,1.26,1.26,.11);
    star(block,ivory,0,.63,.64,.34);
    shadow(block,0,0,0,2.4,2.4);
    solid(x,z,1.26,1.26,y+1.26);
  }
}

export function buildRoom(scene,[wood,rugMap]){
  oak.map=wood;
  const p=group(scene), obstacles=[], flames=[];
  const solid=(x,z,w,d,h)=>obstacles.push({x,z,w:w/2,d:d/2,h});
  box(p,ivory,0,23,0,36,.4,32);
  const planks=oak.map.clone();
  planks.repeat.set(1.8,1.6);
  const floor=mat(0xffffff,planks,.14);
  mesh(p,floor,new T.PlaneGeometry(36,32)).rotation.x=-Math.PI/2;
  const rug=mesh(p,mat(0xffffff,rugMap,.003),new T.CircleGeometry(5.3,96),0,.017,3.7);
  rug.rotation.x=-Math.PI/2;
  for(let i=0;i<4;i++){
    const side=i%2, w=side?32:36;
    const wall=group(p);
    wall.rotation.y=i*Math.PI/2;
    const panel=group(wall,0,0,side?-18:-16);
    box(panel,paper,0,12,-.1,w,24,.2);
    box(panel,oak,0,2,0,w,4,.2);
    for(let j=-w/2;j<=w/2;j+=2)box(panel,trim,j,2,.13,.14,4,.12);
    for(const h of [.3,4.05])box(panel,trim,0,h,.18,w,.46,.37);
    box(panel,gold,0,4.36,.18,w,.08,.28);
    if(i===1)fairyLights(panel,w);
    if(i===0||i===3)windowFrame(panel,i?-.5:9.5);
  }
  fireplace(p,flames);
  solid(-3,-14,11.5,4.2,8);
  const fir=tree(p,...room.tree,false);
  fir.userData.cover='foliage';
  fir.scale.y=.91;
  solid(...room.tree,5,5,10);
  furniture(p,solid);
  solid(-8,5,3.3,3.2,2.66);
  solid(-5.7,1.75,3.5,3.6,4);
  const cover=visibility(p);
  batchGlows(p,cover);
  for(const item of p.children){
    if(item.isGroup && item.position.length()>0){
      item.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
    }
  }
  batch(p,cover);
  p.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true});
  const point=(color,x,y,z,power,range)=>{
    const l=new T.PointLight(color,power,range,1.65);
    l.position.set(x,y,z);
    scene.add(l);
    return l;
  };
  scene.add(new T.HemisphereLight(0xffedff,0xd19a89,[1.34,.81,.66][detail]));
  const key=new T.DirectionalLight(0xffebc6,.49);
  key.position.set(-5,9,4);
  scene.add(key);
  const ceiling=new T.SpotLight(0xffecc9,350,48,1.03,.62,1.7);
  ceiling.position.set(-5,20,6);
  ceiling.castShadow=detail>0;
  ceiling.shadow.mapSize.setScalar(detail===2?1024:512);
  ceiling.shadow.bias=-.0002;
  ceiling.shadow.normalBias=.036;
  ceiling.shadow.camera.near=7;
  ceiling.shadow.camera.far=40;
  ceiling.shadow.radius=3;
  if(detail)scene.add(ceiling);
  const fire=point(0xff882d,-3,2.74,-10.51,45,17);
  if(detail)point(0xffb243,4,4,-4.6,34,13);
  if(detail===2)point(0x83baff,14,7,0,68,22);
  if(detail===2)point(0xffb267,-10,7,9,55,18);

  return {obstacles,cover,animate(t){
    fire.intensity=46+Math.sin(t*11)*4+Math.sin(t*19)*3;
    flames.forEach(update=>update(t));
  }};
}

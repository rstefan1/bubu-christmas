import {ball,box,cylinder,group,glow,light,paint,shadow,gold} from '../shared/art.js?v=20261223-4';
import {print} from './scene.js?v=20261223-4';
import {snow} from './winter.js?v=20261223-4';

const iron=0x203046;
const lamp=light(0xffedac);

export function sign(p,text,x,y,z,w,h,color='#15536b'){
  const map=paint(768,192,c=>{
    c.fillStyle=color;c.fillRect(0,0,768,192);
    c.strokeStyle='#ffda8c';c.lineWidth=7;c.strokeRect(9,9,750,174);
    c.fillStyle='#ffefc3';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 92px Georgia, serif';c.fillText(text,384,100,695);
  });
  box(p,iron,x,y,z,w+.14,h+.14,.26);
  print(p,map,x,y,z+.14,w,h);
}

export function clock(p,x,y,z,r){
  const face=group(p,x,y,z);
  for(const [color,size,d] of [[iron,1,0],[gold,.91,.15],[lamp,.84,.27]]){
    cylinder(face,color,0,0,d,r*size,r*size,.25,32).rotation.x=Math.PI/2;
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(face,iron,Math.sin(a)*r*.69,Math.cos(a)*r*.69,.42,.055*r,.16*r,.05).rotation.z=-a;
  }
  for(const [angle,len] of [[1.02,.47],[-1.02,.62]]){
    const hand=group(face,0,0,.49);
    hand.rotation.z=angle;
    box(hand,iron,0,r*len/2,0,r*.08,r*len,.05);
  }
  ball(face,iron,0,0,.55,r*.08);
}

export function lampPost(p,solid,x,z){
  const post=group(p,x,0,z);
  post.userData.cover='local';
  cylinder(post,iron,0,4.2,0,.13,.23,8.4);
  cylinder(post,iron,0,.74,0,.29,.62,1.48);
  cylinder(post,gold,0,8.28,0,.69,.36,.33);
  cylinder(post,lamp,0,9.23,0,.89,.61,1.65,6);
  cylinder(post,iron,0,10.36,0,.12,1.19,.67,6);
  cylinder(post,snow,0,10.51,0,.15,1.16,.65,6);
  glow(post,0,9.23,.54,4.8,0xffb03d,.8);
  solid(x,z,.94,.94,11);
}

export function bench(p,solid,x,z,color,angle=0){
  const seat=group(p,x,0,z);
  seat.userData.cover='local';
  seat.rotation.y=angle;
  for(const s of [-1,1]){
    for(const t of [-1,1])box(seat,iron,3.8*s,1.83,t, .36,3.66,.35);
    box(seat,iron,3.8*s,5.1,-1,.3,3.4,.4);
  }
  for(let i=-1;i<=1;i++)box(seat,color,0,3.67,i,9.6,.32,.94,.09);
  for(let i=0;i<2;i++)box(seat,color,0,5.27+i,-1,9.6,.91,.28,.08);
  box(seat,snow,0,6.83,-1,9.7,.28,.55,.13);
  shadow(seat,0,0,0,14,6,.45);
  solid(x,z,9.6,3,7);
}

export function windows(p,x,y,z,w,h){
  box(p,iron,x,y,z,w+.42,h+.42,.21);
  box(p,lamp,x,y,z+.12,w,h,.14);
  box(p,iron,x,y,z+.22,.15,h,.15);
  box(p,iron,x,y+h*.13,z+.22,w,.15,.15);
  box(p,snow,x,y-h/2,z+.32,w+.65,.32,.71,.12);
}

import * as T from '../vendor/three.module.min.js';
import {ball,batch,box,cylinder,group,glow,gold,light,line,mat,mesh,shadow,star} from '../shared/art.js';
import {presents,platform} from './scene.js';
import {winter,snow,bark} from './winter.js';
import {lampPost,sign} from './town.js';

export const room={
  width:64,depth:56,start:[0,16],tree:[5.5,-8.5],maps:['oak'],outside:true,
  fog:0x815977,density:.013,jumpTip:'Sari pe lada cu jucării!',
  presents:presents([
    [-2.6,9,'lângă carusel'],[-22,-12,'la turta dulce'],
    [2,-17,'la globuri'],[24,-4,'pe lada cu jucării',1.38],
    [16,17,'la căsuța cu ceai'],[-21,18,'la cozonaci']
  ])
};
const red=0xc11f32,green=0x12675b,cream=0xffebbd;
const small=new T.SphereGeometry(1,6,4);
const bulb=light(0xffed9b);

function booth(p,solid,x,z,wood,title,color,kind,reverse=false){
  const g=group(p,x,0,z);
  if(reverse)g.rotation.y=Math.PI;
  solid(x,z,12.6,6.4,12);
  box(g,wood,0,5,-2.8,12,10,.42);
  box(g,wood,0,2.38,0,12,4.76,6);
  for(const s of [-1,1]){
    box(g,bark,s*5.7,5.12,2.63,.43,10.24,.42);
    box(g,snow,0,10.63,s*2.15,13,.42,5.56,.16).rotation.x=s*.57;
    box(g,bark,0,10.26,s*2.15,13,.41,5.6).rotation.x=s*.57;
  }
  box(g,color,0,2.43,3.08,11.91,3.7,.21);
  box(g,cream,0,4.83,0,12.6,.32,6.64);
  for(let i=-5;i<=5;i++){
    ball(g,i%2?color:cream,i*1.12,8.86,3.58,.59,.79,.26);
    ball(g,bulb,i*1.12,8.85,3.87,.095,.095,.095,small);
    if(i%2)glow(g,i*1.12,8.85,3.92,.99);
  }
  sign(g,title,0,10.45,3.7,10,2.5,color===red?'#8f1722':'#065244');
  for(let i=-3;i<=3;i++){
    const u=i*1.47;
    if(kind===0){
      star(g,0xbd5e1c,u,5.83,2,.75);
      star(g,cream,u,5.83,2.13,.46);
    }else if(kind===1){
      ball(g,i%2?red:gold,u,6.31,1.65,.62);
      cylinder(g,gold,u,7.53,1.65,.036,.036,1.41,5);
    }else if(kind===2){
      cylinder(g,red,u,5.63,2,.55,.4,1.28);
      cylinder(g,cream,u,6.28,2,.6,.6,.14);
    }else if(kind===4){
      box(g,i%2?green:0xe6a43b,u,5.63,2,1.3,1.3,1.3,.09);
      star(g,cream,u,5.63,2.7,.37);
    }else{
      ball(g,0xdf8838,u,5.37,2,.69,.45,.72);
    }
    if(i%2===0)star(g,gold,u,2.42,3.24,.63);
  }
  glow(g,0,7.6,1,9,0xffb438,.41);
  shadow(g,0,0,0,19,10,.5);
}

function carousel(scene,p,solid){
  const x=-10.6,z=-9.5;
  const g=group(p,x,0,z);
  g.scale.setScalar(.85);
  solid(x,z,11.3,11.3,12);
  shadow(g,0,0,0,19,19);
  cylinder(g,red,0,.65,0,6.74,6.91,1.3,36);
  cylinder(g,gold,0,1.34,0,6.87,6.87,.23,36);
  cylinder(g,red,0,5.53,0,1.6,1.6,8.2);
  cylinder(g,red,0,9.75,0,7,7,1.47,36);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    mesh(g,i%2?cream:red,new T.CylinderGeometry(.13,7.13,3.41,3,1,true,a,Math.PI/10),0,12.16,0);
    const edge=group(g);
    edge.rotation.y=a;
    for(const y of [.64,9.76]){
      ball(edge,bulb,0,y,7.03,.16,.16,.16,small);
      glow(edge,0,y,7.19,1.37,0xff9832,.83);
    }
    if(i%2===0)star(edge,gold,0,9.78,7.09,.57);
  }
  star(g,bulb,0,14.61,0,.91);
  glow(g,0,14.55,.19,3.72);
  // Keep the rotating part separate from the static scene batch.
  const ride=group(scene,x,0,z);
  ride.scale.setScalar(.85);
  for(let i=0;i<6;i++){
    const axis=group(ride);
    axis.rotation.y=i*Math.PI/3;
    const horse=group(axis,0,3.77+(i%2)*.82,4.56);
    cylinder(axis,gold,0,5.23,4.56,.096,.096,7.59,8);
    ball(horse,cream,0,0,0,1.49,.72,.56);
    ball(horse,cream,1.13,.87,0,.54,1.06,.46).rotation.z=-.42;
    ball(horse,cream,1.69,1.53,0,.82,.42,.43).rotation.z=-.33;
    cylinder(horse,cream,1.21,2.09,0,0,.23,.69,6);
    ball(horse,i%2?green:red,-.12,.53,0,.78,.34,.62);
    for(const s of [-1,1]){
      ball(horse,bark,1.61,1.7,.41*s,.097);
      for(const t of [-1,1])box(horse,cream,t*1.07,-.82,s*.31,.31,1.43,.34).rotation.z=t*.49;
    }
    line(horse,bark,[[-1,0,0],[-1.72,.05,0],[-2.12,-.79,0]],.22);
  }
  batch(ride);
  return t=>ride.rotation.y=t*.27;
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=winter(scene,room,true);
  const wood=mat(0xe4ac78,map);
  booth(p,solid,-21,-22,wood,'Turtă dulce',red,0);
  booth(p,solid,0,-23,wood,'Globuri',green,1);
  booth(p,solid,21,-22,wood,'Jucării',red,4);
  booth(p,solid,18,23,wood,'Ceai cald',red,2,true);
  booth(p,solid,-19,23,wood,'Cozonaci',green,3,true);
  platform(p,solid,24,-4,4.91,3.31,green);
  for(const z of [-14,12]){
    for(const x of [-27,27])lampPost(p,solid,x,z);
    const lights=[];
    for(let i=-27;i<=27;i++){
      const y=9.6+2.7*Math.cos(i*Math.PI/54)-2.5*Math.abs(Math.sin(i*Math.PI/27));
      lights.push([i,y,z]);
      ball(p,bulb,i,y-.14,z,.104,.17,.104,small);
      if(i%2===0)glow(p,i,y-.14,z,.97);
    }
    line(p,bark,lights,.035,65);
  }
  const rotate=carousel(scene,p,solid);
  const level=finish();
  return {obstacles:level.obstacles,animate(t){level.animate(t);rotate(t)}};
}

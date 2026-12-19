import {ball,box,cylinder,group,line,mat,shadow,gold,light} from '../shared/art.js';
import {garland} from '../room/christmas.js';
import {stage,tiledFloor,walls,windowPane,platform,presents} from './scene.js';

export const room={
  width:46,depth:42,cameraCeiling:6.9,start:[0,9],tree:[8,-7.2],maps:['oak'],
  fog:0xc68968,density:.013,jumpTip:'Sari pe cutia cu biscuiți!',
  presents:presents([
    [-2.4,2,'lângă mărul roșu'],[-18,-11,'lângă frigider'],
    [18,-10,'pe cutia cu biscuiți',1.38],[12,16,'la masa de bucătărie'],
    [-17,16,'în spatele scaunului'],[-1,-13,'în fața cuptorului']
  ])
};

const green=0x488878,trim=0x285652,cream=0xffebc9,red=0xcd3532,iron=0x222536;
const steel=mat(0xb7c7cf,null,.49);

function cabinet(p,x,y,w,h,d){
  box(p,trim,x,y,0,w,h,d);
  box(p,green,x,y,d/2,w-.14,h-.13,.26,.1);
  box(p,trim,x,y,d/2+.14,w-.89,h-.91,.07);
  box(p,green,x,y,d/2+.195,w-1.11,h-1.12,.07);
  box(p,gold,x,y+h*.34,d/2+.31,w*.42,.16,.28,.07);
}

function apple(p,x,y,z,s=1){
  const fruit=group(p,x,y,z);
  fruit.scale.setScalar(s);
  for(const a of [-1,1])ball(fruit,red,a*.27,.73,0,.62,.75,.72);
  cylinder(fruit,0x552815,0,1.58,0,.05,.083,.55,7).rotation.z=.15;
  ball(fruit,0x62a235,.27,1.64,0,.35,.095,.15).rotation.z=.42;
}

function cup(p,x,y,z,color){
  cylinder(p,color,x,y+.77,z,.81,.62,1.54);
  cylinder(p,0x5b2217,x,y+1.55,z,.71,.71,.02);
  line(p,color,[[x+.68,y+1.28,z],[x+1.22,y+1.33,z],[x+1.25,y+.66,z],[x+.6,y+.37,z]],.124);
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=stage(scene,room);
  const wood=mat(0xffdaae,map);
  tiledFloor(p,room,'#fce5b5','#bd654b','#e2c59d',3);
  const [front,left,back,right]=walls(p,room,cream,green,trim);
  windowPane(front,9,13.63,10,8);
  windowPane(right,0,10,15,12);
  windowPane(back,-10,11,11,9);
  garland(front,9,17.92,1,11);
  const counter=group(p,2,0,-18);
  for(const x of [-12,0,6,12,18]){
    cabinet(counter,x,4.27,5.98,7.88,5.72);
    if(x===6||x===12)continue;
    cabinet(counter,x,16.9,5.98,6.32,3.54);
  }
  solid(2,-18,42,6.15,9);
  box(counter,cream,3,8.52,0,35.9,.61,6.22,.19);
  box(counter,trim,3,.43,0,36,.86,5.4);
  const oven=group(counter,-6,0,0);
  // The door pivots at the lower lip. Leave an actual cavity behind it.
  for(const s of [-1,1])box(oven,steel,s*2.72,4.36,0,.46,7.92,6);
  box(oven,iron,0,3.8,-1,5.1,5.8,1.5);
  box(oven,steel,0,.82,0,5.9,.88,6);
  box(oven,steel,0,7.42,0,5.9,1.8,6);
  box(oven,iron,0,1.28,1,5.05,.08,4);
  for(const y of [2.4,3.72,5.08])
    for(let i=0;i<8;i++)box(oven,steel,0,y,.11+i*.39,4.99,.062,.07);
  for(const x of [-2,-1,1,2])cylinder(oven,iron,x,7.41,3.13,.32,.32,.45).rotation.x=Math.PI/2;
  for(const x of [-1.4,1.4])cylinder(oven,iron,x,8.91,.54,1.19,1.19,.15);
  cylinder(oven,red,1.4,9.95,.54,1.41,1.26,2);
  cylinder(oven,steel,1.4,11,.54,1.22,1.5,.23);
  ball(oven,iron,1.4,11.31,.54,.32);
  box(oven,steel,0,17,-1,3.4,6,3);
  box(oven,steel,0,14,0,6,1,5);
  box(oven,light(0xffea9e),0,13.48,1,5.8,.09,2);
  const fridge=group(p,-18.48,0,-17.5);
  box(fridge,red,0,9.5,0,8.24,18.86,6.5,.58);
  for(const [y,h] of [[4.08,7.75],[13.46,10.77]]){
    box(fridge,red,0,y,3.25,8.32,h,.83,.39);
    box(fridge,steel,2.98,y,3.87,.34,h*.51,.51,.15);
  }
  for(const [i,m] of [green,0xffcf4b,0x368de3].entries()){
    box(fridge,cream,-1.42+i,10.4+i*2,3.71,2.21,1.75,.066).rotation.z=i*.31-.41;
    ball(fridge,m,-1.42+i,10.95+i*2,3.8,.27,.27,.14);
  }
  solid(-18.5,-17.5,8.5,7.7,19);
  box(counter,steel,7,8.85,0,5.82,.13,3.8,.06);
  box(counter,iron,7,8.93,0,5.18,.06,3.17);
  line(counter,steel,[[7,8.9,-2],[7,11.9,-2],[7,12.4,0],[7,11.3,.46]],.16);
  for(let i=0;i<3;i++){
    cylinder(counter,0xe29b45,13+i*2,10,0,.79,.79,2.4);
    cylinder(counter,red,13+i*2,11.22,0,.88,.88,.26);
  }
  cup(counter,-11,8.84,1,green);
  const table=group(p,-13.6,0,1.76);
  box(table,wood,0,7.4,0,13,.85,9,.33);
  for(const x of [-5.4,5.4])for(const z of [-3.61,3.61]){
    cylinder(table,wood,x,3.51,z,.53,.42,7);
    solid(x-13.6,z+1.76,1,1,7.5);
  }
  shadow(table,0,0,0,19,14,.49);
  cup(table,3.5,7.85,1,red);
  for(let i=0;i<3;i++)apple(table,i*1.6-3,7.83,0);
  for(const [x,z] of [[-13,11],[14,11]]){
    cylinder(p,green,x,4.13,z,2.55,2.55,.61);
    for(const s of [-1,1])for(const t of [-1,1])
      cylinder(p,wood,x+s*1.45,2,z+t*1.43,.2,.26,4);
    shadow(p,x,0,z,8,8);
    solid(x,z,4.8,4.8,4.46);
  }
  apple(p,-4.57,0,1.76,1.1);
  shadow(p,-4.57,0,1.76,3.4,2.7);
  solid(-4.57,1.76,1.5,1.5,1.4);
  platform(p,solid,18,-10,4.48,3.28,red);
  for(let i=0;i<3;i++)ball(p,0xffcb71,16.84+i*1.17,.71,-8.34,.38,.38,.05);
  for(const x of [-10,2,14]){
    box(left,wood,x,10,.5,9,.31,1.7);
    for(let i=0;i<4;i++)cup(left,x-3+i*1.96,10.16,.65,i%2?red:green);
  }
  return finish();
}

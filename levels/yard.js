import {ball,box,cylinder,group,glow,light,line,mat,shadow} from '../shared/art.js';
import {garland} from '../room/christmas.js';
import {presents} from './scene.js';
import {winter,fir,sled,bark,snow} from './winter.js';

export const room={
  width:52,depth:48,start:[0,8],tree:[6.5,-8.6],maps:['oak'],outside:true,
  fog:0xb8a9c5,density:.013,jumpTip:'Sari pe sanie!',
  presents:presents([
    [-2.7,1,'la omul de zăpadă'],[-19,-10,'lângă prispă'],
    [15,-19,'lângă gardul din spate'],[18,6,'pe sanie',1.43],
    [-17,16,'după fântână'],[2,20,'la poarta curții']
  ])
};

function cottage(p,solid,wood){
  const house=group(p,-7,0,-19);
  solid(-7,-19,26,10,19);
  box(house,wood,0,6.16,0,25.9,12.32,9);
  box(house,0x646276,0,.92,0,26,1.84,9.33);
  for(const s of [-1,1]){
    const x=7.65*s;
    box(house,bark,x,6.38,4.59,6.11,6.42,.4);
    box(house,light(0xffc15e),x,6.38,4.86,5.63,5.9,.13);
    for(const a of [-1,0,1]){
      box(house,bark,x+a*2.88,6.36,5,.25,6.5,.27);
      box(house,bark,x,6.36+a*2.95,5,6.07,.26,.27);
    }
    for(const a of [-1,1])box(house,0x1b716c,x+a*3.93,6.4,4.76,1.65,6.24,.4);
    box(house,snow,x,3,5.12,6.89,.43,.98,.2);
    glow(house,x,6.44,5.36,11,0xff963a,.51);
    box(house,snow,0,14.05,s*3.35,29,.97,8.52,.38).rotation.x=s*.51;
    box(house,bark,0,13.43,s*3.35,28.7,.52,8.52).rotation.x=s*.51;
  }
  box(house,bark,0,4.9,4.67,6.3,9.8,.51);
  for(let i=-3;i<=3;i++)box(house,0x226762,i*.78,4.79,4.99,.74,9.32,.16);
  ball(house,0xffb636,2,4.88,5.23,.29);
  box(house,bark,8,15.87,0,2.13,7.53,2.1);
  box(house,snow,8,19.86,0,2.71,.69,2.68,.31);
  garland(house,0,11.3,6.66,26);
  for(let i=0;i<3;i++){
    box(house,wood,0,1.24-i*.4,5.6+i*.92,7,.54,1.13);
    solid(-7,-13.4+i*.92,7,1.13,1.51-i*.4);
  }
}

function snowman(p,solid){
  const g=group(p,-7.3,0,-3.7);
  g.rotation.y=.39;
  solid(-7.3,-3.7,4.04,4.04,7);
  shadow(g,0,0,0,8,6,.47);
  ball(g,snow,0,1.79,0,2.19,2.04,2.19);
  ball(g,snow,0,4.43,0,1.76);
  ball(g,snow,0,6.8,0,1.43);
  const black=0x202335, scarf=0xd51d32;
  cylinder(g,black,0,7.94,0,1.77,1.77,.25);
  cylinder(g,black,0,8.86,0,1.06,1.18,1.8);
  cylinder(g,scarf,0,8.34,0,1.19,1.2,.43);
  cylinder(g,scarf,0,5.79,0,1.31,1.45,.62);
  box(g,scarf,.83,4.92,1.48,.67,2.26,.28,.13).rotation.z=.28;
  for(const s of [-1,1]){
    ball(g,black,.55*s,7.14,1.28,.177);
    line(g,bark,[[s*1.22,4.55,0],[s*2.36,5.15,0],[s*3.43,5.97,0]],.12);
    line(g,bark,[[s*2.76,5.44,0],[s*2.85,6.35,0]],.088);
  }
  for(let i=-2;i<=2;i++)ball(g,black,i*.28,6.24+i*i*.053,1.29,.087);
  for(const y of [3.7,4.44,5.11])ball(g,black,0,y,1.71,.17);
  cylinder(g,0xff7214,0,6.83,1.92,.025,.286,1.24).rotation.x=Math.PI/2;
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=winter(scene,room,false);
  const wood=mat(0xe4b781,map);
  cottage(p,solid,wood);
  snowman(p,solid);
  sled(p,solid,18,6);
  for(let i=0;i<4;i++){
    const side=group(p);
    side.rotation.y=i*Math.PI/2;
    const w=i%2?24:26,z=i%2?-26:-24;
    for(let j=-w;j<w;j+=1.3){
      const h=i===2&&Math.abs(j)<5 ? 7 : 4.62;
      box(side,wood,j,h/2,z,1.14,h,.48);
      box(side,snow,j,h,z,1.26,.39,.61);
    }
    for(const y of [1,3.8])box(side,bark,0,y,z+.23,w*2,.36,.33);
  }
  const well=group(p,-16,0,10);
  solid(-16,10,6.9,6.9,8);
  cylinder(well,0x73778b,0,1.55,0,3.37,3.37,3.1,14);
  cylinder(well,snow,0,3.12,0,3.55,3.55,.47);
  cylinder(well,0x233145,0,3.38,0,2.66,2.66,.08);
  for(const s of [-1,1]){
    box(well,bark,s*2.88,5.48,0,.48,5.2,.53);
    box(well,snow,s*2,8.58,0,5.14,.65,7.84,.22).rotation.z=-s*.55;
    box(well,wood,s*2,8.16,0,5.14,.33,7.8).rotation.z=-s*.55;
  }
  cylinder(well,wood,0,6.23,0,.49,.49,7).rotation.z=Math.PI/2;
  for(const [x,z,h] of [[-21,0,16],[20,-10,20],[13,17,14],[-9,19,12]])
    fir(p,x,z,h,solid);
  return finish();
}

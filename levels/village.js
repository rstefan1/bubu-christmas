import {ball,box,cylinder,group,glow,light,star,gold} from '../shared/art.js?v=20261223-5';
import {winter,fir,snow,bark} from './winter.js?v=20261223-5';
import {sign,lampPost,windows} from './town.js?v=20261223-5';
import {garland} from '../room/christmas.js?v=20261223-5';

export const room={
  width:78,depth:88,start:[-3,33],tree:[11,18],outside:true,maps:[],
  density:.008,fog:0x455b91
};
export const chimneyHeight=15.6;
export const chimneys=[[-7,4],[7,-13],[-5,-31]];

function cottage(p,solid,x,z,color,label){
  const g=group(p,x,0,z);
  solid(x,z,12,9,13);
  box(g,color,0,4,0,12,8,9);
  for(const s of [-1,1]){
    windows(g,s*3.76,4.23,4.54,2.52,3.37);
    for(let i=0;i<8;i++)box(g,bark,s*5.82,.52+i,4.55,.61,.92,.6);
    box(g,bark,s*3.3,9.12,0,7.53,.61,10.6).rotation.z=-s*.474;
    box(g,snow,s*3.34,9.58,0,7.76,.58,10.91,.16).rotation.z=-s*.474;
  }
  for(let i=0;i<8;i++)box(g,color,0,8+i*.38,0,12-1.47*i,.43,9);
  box(g,0x134445,0,2.84,4.6,3.27,5.68,.41);
  ball(g,gold,.99,2.76,4.88,.18);
  star(g,light(0xffcd6c),0,4.32,4.93,.74);
  // A recessed opening, with room for a parcel to disappear below the rim.
  const chimney=group(g,0,chimneyHeight,0);
  box(chimney,0x221926,0,-2.14,0,2.24,.16,2.24);
  for(let i=0;i<4;i++){
    const wall=group(chimney);
    wall.rotation.y=i*Math.PI/2;
    box(wall,0x8c362a,0,-2.68,1.23,2.8,5.08,.38);
    for(let row=0;row<8;row++){
      const y=-.85-row*.52;
      box(wall,0xa8785e,0,y,1.423,2.81,.035,.025);
      box(wall,0xa8785e,row%2?.54:-.54,y+.26,1.423,.04,.5,.025);
    }
    box(wall,bark,0,-.52,1.39,3.32,.37,.57);
    box(wall,snow,0,-.17,1.39,3.4,.34,.64,.105);
  }
  if(label){
    sign(g,label,0,7.37,4.94,10.3,1.8,'#a92832');
    garland(g,0,8.48,5,12);
  }
}

export function buildRoom(scene){
  const {p,solid,finish}=winter(scene,room,true);
  cottage(p,solid,23,11,0x953731,'ATELIERUL MOȘULUI');
  cottage(p,solid,-23,10,0x2c695e,'GRAJDUL RENILOR');
  chimneys.forEach(([x,z],i)=>cottage(p,solid,x,z,[0xbc4633,0x215779,0x33746b][i]));
  for(const s of [-1,1]){
    for(const z of [-32,-13,1,25,38])fir(p,33*s,z,16+z%5,solid);
    for(const z of [-23,-7,31])lampPost(p,solid,s*13,z);
    for(const z of [-34,-18,0])fir(p,23*s,z,18,solid);
  }
  const fence=group(p);
  fence.userData.cover='local';
  for(let i=0;i<9;i++){
    box(fence,bark,-27+i*1.52,1,30,.31,2,.28);
    box(fence,snow,-27+i*1.52,2,30,.42,.23,.42);
  }
  for(const y of [.65,1.41])box(fence,bark,-21,y,30,12.6,.24,.31);
  return finish();
}

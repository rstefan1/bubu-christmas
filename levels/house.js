import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,glow,gold,mat,paint,shadow} from '../shared/art.js';
import {stage,walls,windowPane,floor,presents} from './scene.js';
import {createFire} from '../room/fire.js';

export const room={
  width:82,depth:34,start:[-24,6],tree:[-17.8,-7.7],maps:['oak'],
  fog:0x99512e,density:.013,cameraCeiling:6.44,
  jumpTip:'Sari pe lavița joasă!',
  presents:presents([
    [-26.6,-.6,'pe covorul țesut'],[-37,11,'lângă pat'],
    [0,-11,'în tindă, la ușă'],[1,12,'în tindă, la cuier'],
    [32,-10,'pe lavița joasă',1.45],[36,11,'lângă lada de zestre']
  ]),
  waypoint(pos,x){
    const direction=Math.sign(x-pos.x);
    for(const door of direction>0?[-7,7]:[7,-7]){
      if(direction*(x-door)>0 && direction*(pos.x-door)<.58){
        return [door+direction*2,1.5,door*direction<0?'Treci prin tindă':'Intră în cealaltă cameră'];
      }
    }
  }
};
const plaster=0xffebc6,beam=0x542717,blue=0x25697b,red=0xad192b;

function weave(){
  const map=paint(512,512,c=>{
    c.fillStyle='#a91a24';c.fillRect(0,0,512,512);
    for(const y of [8,45,75,156,188,198,256,314,324,356,437,467,504]){
      c.fillStyle=y%2?'#251f22':'#f6dab0';
      c.fillRect(0,y-3,512,6);
    }
    function diamond(x,y,r,color){
      c.fillStyle=color;
      for(let j=-r;j<=r;j++){
        const span=r-Math.abs(j);
        c.fillRect(x-span*6-3,y+j*6-3,span*12+6,6);
      }
    }
    for(let i=0;i<8;i++){
      for(const y of [114,256,398]){
        diamond(i*64+32,y,5,'#201e27');
        diamond(i*64+32,y,3,'#ffecb3');
        diamond(i*64+32,y,1,'#297878');
      }
    }
    for(let x=0;x<512;x+=4){
      c.fillStyle='#2e040523';c.fillRect(x,0,1,512);c.fillRect(0,x,512,1);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(2,2);
  return mat(0xffffff,map,.002);
}

function stove(p,solid){
  const g=group(p,-30,0,-13.5);
  solid(-30,-13.5,8,7,14);
  box(g,0x522917,0,6.6,0,7.77,13.2,5.6);
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const x=(i-2)*1.58,y=.88+j*1.6;
    box(g,0x518174,x,y,2.77,1.53,1.54,.34,.12);
    box(g,0x2d554a,x,y,2.97,.83,.83,.1).rotation.z=Math.PI/4;
    ball(g,0x75a58a,x,y,3.04,.22,.22,.063);
  }
  for(const y of [.34,6.57,13.12])box(g,0x224f4a,0,y,.19,8.48,.46,6.23,.19);
  cylinder(g,0x2e2527,0,18,0,.91,.91,10);
  box(g,0x26191a,0,2.89,3.21,5.1,4.23,.41,.13);
  const fire=group(g,0,.11,2);
  fire.scale.set(.84,.9,.72);
  for(let i=-3;i<=3;i++)box(g,0x271f1a,i*.62,2.87,3.97,.129,4.12,.17);
  for(const y of [1.01,4.9])box(g,0x19191b,0,y,3.96,5.06,.24,.17);
  glow(g,0,2.6,4.13,7.4,0xff882f,.45);
  return createFire(fire);
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=stage(scene,room);
  const wood=mat(0xe4ac76,map),textile=weave();
  const boards=map.clone();
  boards.repeat.set(4.4,1.85);
  floor(p,mat(0xf1c298,boards),0,0,82,34);
  const [front,left,back,right]=walls(p,room,plaster,0xc58a5d,beam);
  for(const x of [-36,-24,-12,0,12,24,36])box(p,beam,x,22.72,0,.74,1.03,34);
  for(const panel of [front,back]){
    for(const x of [-40,-7,7,40])box(panel,beam,x,11,.33,.84,22,.58);
    for(const x of [-24,24]){
      box(panel,wood,x,4.65,.21,33,.52,.52);
      if(panel===front && x<0){
        box(panel,textile,-32.58,7.56,.19,13.8,4.96,.14);
        box(panel,textile,-12,7.56,.19,6,4.96,.14);
      }else box(panel,textile,x,7.56,.19,30,4.96,.14);
    }
  }
  for(const panel of [left,right])for(const x of [-8,8])windowPane(panel,x,10,7.35,9,blue);
  for(const x of [-7,7]){
    // The aligned doorways leave a continuous passage across the hall.
    for(const [z,d] of [[-9.5,15],[11,12]]){
      box(p,plaster,x,11.5,z,.6,23,d);
      box(p,beam,x,.47,z,.76,.93,d);
      box(p,textile,x,6.93,z,.66,4.63,d-.45);
      box(p,beam,x,4.58,z,.74,.36,d);
      solid(x,z,.8,d,23);
    }
    for(const z of [-2,5])box(p,beam,x,8.13,z,1.15,16.3,.52);
    box(p,beam,x,16.4,1.5,1.14,.76,8.1);
    box(p,plaster,x,20,1.5,.6,6.72,7.28);
    floor(p,textile,x,1.5,5.7,5.92,.012);
  }
  for(const panel of [front,back]){
    box(panel,beam,0,8.71,.16,9,17.42,.39);
    for(let i=-3;i<=3;i++)box(panel,blue,i*1.1,8.5,.43,1.03,16.28,.25);
    for(const y of [2,14])box(panel,beam,0,y,.64,8,.7,.21);
    ball(panel,gold,-3,7.5,.86,.37);
  }
  box(back,beam,0,10.8,.89,11,.59,.56);
  for(let i=-2;i<=2;i++){
    cylinder(back,beam,i*2,10.82,1.37,.19,.19,1.1).rotation.x=Math.PI/2;
    box(back,i%2?textile:blue,i*2,8.1,1.2,1.42,5.49,.33,.16);
  }
  floor(p,textile,0,0,5.23,26,.017);
  floor(p,textile,-24,2.5,11.24,15,.017);
  floor(p,textile,24,0,17,14,.017);
  const flicker=stove(p,solid);
  windowPane(front,-20.4,9.3,8.5,8.4,blue);
  for(const x of [-25.24,-15.58])box(front,textile,x,9.27,.85,1.46,10,.17);
  const bed=group(p,-37,0,-.8);
  solid(-37,-.8,7.5,16.4,5.7);
  box(bed,wood,0,1.86,0,7.4,3.38,16);
  box(bed,plaster,0,3.77,0,7.51,1.25,15.95,.58);
  box(bed,textile,0,4,.9,7.69,1.32,12.76,.36);
  for(const z of [-7.88,7.88])box(bed,wood,0,3.62,z,7.84,7.13,.53);
  box(bed,plaster,0,5.11,-6.11,5.99,1.64,3.21,.79);
  const table=group(p,23,0,0);
  box(table,wood,0,7.04,0,12,.64,7);
  box(table,textile,0,7.42,0,3.32,.16,7.07);
  shadow(table,0,0,0,17,11,.43);
  for(const x of [-5,5])for(const z of [-2.64,2.64]){
    cylinder(table,beam,x,3.43,z,.4,.32,6.86);
    solid(23+x,z,.84,.84,7.35);
  }
  const clay=0xb84a2a;
  for(let i=-2;i<=2;i++){
    const x=22+i*3.59;
    cylinder(front,plaster,x,12,1.02,1.53,1.08,.46).rotation.x=Math.PI/2;
    cylinder(front,blue,x,12,1.29,1,1,.1).rotation.x=Math.PI/2;
    box(front,plaster,x,12,1.36,1.09,1.09,.1).rotation.z=Math.PI/4;
    ball(front,red,x,12,1.47,.31,.31,.12);
  }
  for(let i=0;i<5;i++){
    ball(table,i%2?blue:clay,i*2-4,8.46,0,.83,1.19,.83);
    cylinder(table,plaster,i*2-4,9.47,0,.52,.4,.65);
  }
  for(const x of [18,32]){
    box(p,wood,x,1.17,-10,8.5,.56,3.33);
    for(const s of [-1,1])box(p,beam,x+s*3.6,.52,-10,.54,1.04,3);
    solid(x,-10,8.5,3.33,1.45);
  }
  box(p,blue,28,2.16,13.8,12,4.32,4.95,.23);
  box(p,wood,28,4.58,13.8,12.54,.59,5.22,.19);
  for(let i=0;i<5;i++)box(p,textile,23.5+i*2.26,2,11.29,1.84,3.44,.14);
  solid(28,13.8,12.5,5.23,4.88);
  return finish(flicker);
}

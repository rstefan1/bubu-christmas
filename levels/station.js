import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,glow,gold,light,line,mat,shadow,detail,batch} from '../shared/art.js';
import {presents} from './scene.js';
import {winter,snow,fir} from './winter.js';
import {bench,clock,lampPost,sign,windows} from './town.js';

export const room={
  width:64,depth:50,start:[0,12],tilt:-.047,tree:[-6,-6.8],maps:['oak'],outside:true,
  fog:0x8492b9,density:.011,jumpTip:'Sari pe valiză!',
  presents:presents([
    [-2.4,5,'lângă bagaje'],[-24,-8,'lângă locomotivă'],
    [0,-11,'la ceasul de pe peron'],[23,-8,'în dreptul vagonului'],
    [19,14,'pe valiza albastră',1.42],[-21,18,'la casa de bilete']
  ])
};
const black=0x1d2434, red=0xb62226,green=0x136259,blue=0x224b86;

function locomotive(p){
  const g=group(p,-10,0,-18);
  box(g,black,0,3.8,0,25,1.21,6.54);
  box(g,red,0,4.4,0,25.44,.52,6.8);
  box(g,green,-8.4,7.88,0,7,7.59,6.42);
  box(g,black,-8.4,11.67,0,7.82,.48,7.49,.18);
  box(g,snow,-8.4,12,0,7.99,.34,7.55,.16);
  windows(g,-8.4,9.12,3.28,4.46,3.38);
  sign(p,'BUBU',-1.58,5.91,-14.66,4.52,1.38,'#9b1823');
  cylinder(g,black,2,7.14,0,2.88,2.88,14.4,32).rotation.z=Math.PI/2;
  for(let i=0;i<5;i++){
    cylinder(g,i===4?red:gold,-3.18+i*3.1,7.14,0,2.94,2.94,.28,32).rotation.z=Math.PI/2;
  }
  cylinder(g,black,7.35,11.68,0,1.61,.91,4.17);
  cylinder(g,gold,7.35,13.69,0,1.7,1.7,.37);
  cylinder(g,green,1.42,10.36,0,1.26,1.26,1.73);
  ball(g,gold,1.42,11.22,0,1.26,.66,1.26);
  cylinder(g,black,9.48,7.14,0,2.64,2.64,.52).rotation.z=Math.PI/2;
  const lamp=light(0xffe399);
  for(const s of [-1,1]){
    ball(g,lamp,11.74,5.21,2.78*s,.49);
    glow(g,11.99,5.21,3.09*s,3.78,0xffba39,.78);
  }
  for(const x of [-10.3,-5.61,-1,3.61,8.22]){
    const wheel=group(g,x,2.47,3.38);
    for(const [color,r,d] of [[black,2.27,0],[red,2,.19],[black,1.67,.33],[gold,.41,.58]]){
      cylinder(wheel,color,0,0,d,r,r,.28).rotation.x=Math.PI/2;
    }
    for(let i=0;i<6;i++)box(wheel,red,0,0,.49,.21,3.54,.12).rotation.z=i*Math.PI/6;
  }
  box(g,0xb6b8bf,-1,1.93,4.18,19.1,.37,.22);
  for(const x of [-10.3,-5.61,-1,3.61,8.22])ball(g,black,x,1.93,4.36,.25);
  g.scale.x=-1;
  for(const [i,color] of [red,green,blue].entries()){
    const car=group(p,8+i*9.5,0,-18);
    box(car,color,0,6.52,0,9.12,8.56,6.55);
    box(car,0xf2bc59,0,5.53,0,9.16,.48,6.65);
    box(car,snow,0,11,0,9.38,.68,7.25,.33);
    for(const s of [-1,1]){
      windows(car,s*2.08,8,3.33,2.86,3.1);
      cylinder(car,black,s*2.08,1.69,3.11,1.43,1.43,.67).rotation.x=Math.PI/2;
    }
  }
}

function suitcase(p,solid,x,z,color){
  box(p,color,x,.71,z,4.69,1.42,3.15,.22);
  for(const s of [-1,1]){
    box(p,0x864524,x+1.57*s,.71,z,.28,1.46,3.18,.06);
    box(p,gold,x+1.57*s,.81,z+1.64,.35,.36,.15);
  }
  line(p,black,[[x-.71,.78,z+1.56],[x-.58,.81,z+2],[x+.58,.81,z+2],[x+.71,.78,z+1.56]],.096);
  shadow(p,x,0,z,7,5,.45);
  solid(x,z,4.69,3.15,1.42);
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=winter(scene,room,false);
  const wood=mat(0xc3966f,map);
  const train=group(scene);
  locomotive(train);
  batch(train);
  // Keep the entire search on the platform side of the tracks.
  solid(0,-19.05,64,11.91,19);
  for(let x=-32;x<32;x+=1.55)box(p,wood,x,.1,-18,.83,.21,10);
  for(const z of [-21.26,-14.73])box(p,black,0,.29,z,65,.4,.36);
  box(p,0xe29d25,0,.014,-12.49,64,.019,.32);
  for(const x of [-27,27]){
    fir(p,x,-25,19);
    lampPost(p,solid,x,0);
    lampPost(p,solid,x,19);
  }
  for(const x of [-22,-8])box(p,black,x,8.06,-24,.42,16.1,.42);
  sign(p,'GARA DE MUNTE',-15,16.11,-24,17.4,4.06,'#122c60');
  cylinder(p,black,1,6.25,-11.72,.17,.32,12.5);
  clock(p,1,10.92,-11.35,1.85);
  solid(1,-11.72,.63,.63,13);
  bench(p,solid,-18,2,green);
  bench(p,solid,19,2,green);
  suitcase(p,solid,19,14,blue);
  suitcase(p,solid,-7,4,0x9b4427);
  const station=group(p,0,0,22.72);
  station.rotation.y=Math.PI;
  box(station,0xe3aa64,0,8,0,34,16,5.47);
  solid(0,22.72,34,5.47,16);
  for(const s of [-1,1]){
    windows(station,s*10,6.71,2.81,8,6);
    sign(station,s===1?'BILETE':'INFORMAȚII',s*10,11.24,2.95,9,2.1);
    box(station,green,1.76*s,5.7,2.79,3.38,11.4,.4);
    ball(station,gold,.52*s,5.09,3.07,.2);
  }
  box(station,green,0,14.57,5,39,.63,12);
  box(station,snow,0,15.03,5,39.12,.51,12.18);
  for(const x of [-16,-6,6,16]){
    cylinder(station,green,x,7.19,10,.31,.43,14.4);
    solid(-x,12.72,.78,.78,15);
  }
  const steam=[];
  for(let i=0;i<[4,7,10][detail];i++){
    const material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});
    steam.push(ball(train,material,-17.35,14,-18,1));
  }
  const level=finish();
  return {train,obstacles:level.obstacles,animate(t){
    level.animate(t);
    steam.forEach((cloud,i)=>{
      const f=(t*.21+i/steam.length)%1;
      cloud.position.set(-17.35+f*f*10,14.11+f*10,-18);
      cloud.scale.setScalar(.81+f*2.83);
      cloud.material.opacity=.53*(1-f);
    });
  }};
}

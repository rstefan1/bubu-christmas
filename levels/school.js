import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,line,mat,mesh,paint,shadow} from '../shared/art.js';
import {presents,platform,floor} from './scene.js';
import {winter,fir,snow} from './winter.js';
import {clock,bench,windows,sign} from './town.js';

export const room={
  width:60,depth:54,start:[0,13],tilt:-.05,tree:[6.5,-8.7],maps:[],outside:true,
  fog:0x91b3c9,density:.011,jumpTip:'Sari pe podium!',
  presents:presents([
    [-2.7,6,'lângă mingea de baschet'],[-22,-12,'lângă banca albastră'],
    [0,-15,'la intrarea în școală'],[23,-8,'pe podium',1.38],
    [0,22,'în poarta de fotbal'],[-21,20,'lângă omul de zăpadă']
  ])
};
const red=0xc42c29, blue=0x155084,cream=0xffebc8;

function school(p,solid){
  const g=group(p,0,0,-23);
  box(g,0xbb5c42,0,10.5,0,52,21,7.21);
  solid(0,-23,52,7.21,21);
  for(const x of [-23,-17,-11,11,17,23]){
    for(const y of [6.24,15.46])windows(g,x,y,3.83,4.35,5.86);
  }
  for(const y of [1.32,10.92,20.45])box(g,cream,0,y,3.82,52.4,.51,.66);
  box(g,snow,0,21.34,0,53,.81,8.35);
  box(g,cream,0,11.65,3.92,15.1,23.3,1.8);
  box(g,blue,0,5.64,4.94,9.69,11.27,.39);
  for(const s of [-1,1]){
    windows(g,s*2.35,7.27,5.17,4.09,5.65);
    box(g,cream,s*.76,3.72,5.36,.18,2.1,.22);
    box(g,red,s*6.19,5.82,5.16,.94,11.62,.92);
  }
  solid(0,-18.48,15.1,2.1,23);
  for(let i=0;i<2;i++){
    box(g,0xa09889,0,.91-i*.55,6.03+i*1.1,11.4,.65,1.29);
    solid(0,-16.97+i*1.1,11.4,1.29,1.235-i*.55);
  }
  sign(g,'ȘCOALA',0,13.3,5.03,13.52,3.77,'#17417e');
  clock(g,0,18.86,5.13,2.61);
  box(g,snow,0,23.53,4.12,15.72,.66,2.64);
}

function hoop(p,solid){
  const g=group(p,-9,-.01,-6);
  box(g,blue,0,5.28,0,.51,10.56,.54);
  box(g,blue,0,1.43,0,1.52,2.86,1.56,.18);
  solid(-9,-6,1.55,1.56,12);
  box(g,cream,0,10,0,7.31,4.62,.28);
  for(const s of [-1,1]){
    box(g,red,s*1.4,9.47,.16,.17,1.93,.11);
    box(g,red,0,9.47+s*.94,.16,2.91,.17,.11);
  }
  mesh(g,red,new T.TorusGeometry(1.19,.101,6,24),0,8.51,1.41).rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    for(const s of [-1,1]){
      const b=a+s*.74;
      line(g,snow,[[1.19*Math.sin(a),8.52,1.41+1.19*Math.cos(a)],[.77*Math.sin(b),6.63,1.41+.77*Math.cos(b)]],.039,3);
    }
  }
  const orange=0xff721d;
  ball(p,orange,-5.24,1.21,5.52,1.21);
  for(let i=0;i<3;i++){
    mesh(p,0x331d1b,new T.TorusGeometry(1.21,.04,5,32),-5.24,1.21,5.52).rotation.y=i*Math.PI/3;
  }
  mesh(p,0x331d1b,new T.TorusGeometry(1.21,.04,5,32),-5.24,1.21,5.52).rotation.x=Math.PI/2;
  shadow(p,-5.24,0,5.52,4.8,4.8);
  solid(-5.24,5.52,2.23,2.23,2.42);
}

function goal(p,solid){
  for(const x of [-8,8]){
    box(p,snow,x,4.85,20,.43,9.7,.43);
    box(p,snow,x,4.85,24,.35,9.7,.35);
    solid(x,22,.5,4.4,9.8);
    for(let i=0;i<5;i++)box(p,red,x,1+i*2,20,.45,1,.45);
    for(let y=0;y<=10;y++)box(p,blue,x,y,22,.044,.044,4);
  }
  box(p,snow,0,9.76,20,16.5,.38,.43);
  for(let i=-8;i<=8;i++)box(p,blue,i,4.87,24,.041,9.74,.04);
  for(let y=0;y<=10;y++)box(p,blue,0,y,24,16,.041,.04);
  solid(0,24,16,.25,10);
}

export function buildRoom(scene){
  const {p,solid,finish}=winter(scene,room,false);
  school(p,solid);
  hoop(p,solid);
  goal(p,solid);
  const court=paint(768,768,c=>{
    c.fillStyle='#387f85';c.fillRect(0,0,768,768);
    c.fillStyle='#b4523a';c.fillRect(36,36,696,234);
    c.strokeStyle='#fffbec';c.lineWidth=7;
    c.strokeRect(36,36,696,696);c.strokeRect(269,36,230,200);
    c.beginPath();c.arc(384,236,115,0,2*Math.PI);c.stroke();
    c.beginPath();c.arc(384,732,142,Math.PI,2*Math.PI);c.stroke();
    c.beginPath();c.arc(384,65,300,0,Math.PI);c.stroke();
  });
  floor(p,mat(0xffffff,court),-9,3.6,18,24,.012);
  bench(p,solid,-21,-7,blue);
  bench(p,solid,21,15,red,Math.PI);
  for(let i=0;i<3;i++)platform(p,solid,19+i*4,-8,3.96,3.22,[red,blue,0xd18c19][i],[.96,1.38,.67][i]);
  for(const [x,z] of [[-26,3],[25,4],[12,21],[-12,23]])fir(p,x,z,13,solid);
  const man=group(p,-19,0,19);
  solid(-19,19,3.56,3.56,6.1);
  ball(man,snow,0,1.54,0,1.91);
  ball(man,snow,0,4.34,0,1.34);
  cylinder(man,red,0,3.31,0,1.33,1.26,.51);
  cylinder(man,blue,0,5.65,0,1.06,1.43,1.04);
  ball(man,red,0,6.38,0,.47);
  for(const s of [-1,1])ball(man,0x181725,s*.54,4.7,-1.21,.134);
  cylinder(man,0xff8822,0,4.27,-1.74,0,.27,1.04).rotation.x=-Math.PI/2;
  for(let i=0;i<3;i++){
    const fence=group(p);
    fence.rotation.y=(i+1)*Math.PI/2;
    const w=i===1?30:27,z=i===1?-27:-30;
    for(let j=-w;j<=w;j++)box(fence,blue,j,2.5,z,.12,5,.13);
    for(const y of [.57,4.32])box(fence,blue,0,y,z,w*2,.24,.21);
  }
  return finish();
}

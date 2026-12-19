import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,light,line,mat,mesh,paint,shadow} from '../shared/art.js';
import {garland} from '../room/christmas.js';
import {stage,print,walls,windowPane,tiledFloor,platform,presents} from './scene.js';

export const room={
  width:58,depth:56,start:[0,16],tree:[7.4,-10],maps:['oak'],
  fog:0x587dab,density:.011,cameraCeiling:6.42,
  jumpTip:'Sari pe cutia cu cabluri!',
  presents:presents([
    [-2.7,9,'pe culoarul central'],[-24,-17,'lângă ferestre'],
    [-3,-23,'în spatele catedrei'],[23,1,'sub calculatoare'],
    [15,24,'după ultimul scaun'],[-18,14,'pe cutia cu cabluri',1.38]
  ])
};

const ink=0x172739,steel=0x8293a5,blue=0x145eac;
const screenPlane=new T.PlaneGeometry(4.99,2.7);
const indicator=light(0x71fff9);

function display(board){
  return paint(1024,512,c=>{
    const g=c.createLinearGradient(0,0,1024,512);
    g.addColorStop(0,board?'#0c294d':'#221b69');
    g.addColorStop(1,board?'#106c77':'#137cbb');
    c.fillStyle=g;c.fillRect(0,0,1024,512);
    c.strokeStyle='#c2fbff2b';
    for(let i=0;i<1024;i+=44){
      c.strokeRect(i,0,1,512);c.strokeRect(0,i,1024,1);
    }
    if(board){
      c.fillStyle='#ffcb59';c.font='bold 43px sans-serif';
      c.fillText('01    /    INFORMATICĂ',55,87);
      c.fillStyle='white';c.font='bold 77px sans-serif';
      c.fillText('Felicitarea lui Bubu',53,192);
      c.font='bold 40px monospace';
      c.fillStyle='#6bffdf';c.fillText('Un șoricel magic',194,287);
      c.fillStyle='#ffffff';c.fillText('  a scăpat printre',194,354);
      c.fillText('  calculatoare!',194,418);
    }else{
      c.fillStyle='#94eaff';c.font='bold 122px monospace';c.fillText('</>',81,239);
      for(let i=0;i<5;i++){
        c.fillStyle=['#ffd580','#d6ffff','#76fcdd'][i%3];
        c.fillRect(82+(i%2)*34,293+i*30,124+i*53,11);
      }
    }
    const s=board?14:21;
    const sprite=['000011000110000','000010000010000','000001111100000','000011111110000','000122212221000','001322111223100','013322212223310','013333313333310','013311313113310','013311313113310','001333313333100','000133313331000','000011111110000'];
    sprite.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v==='0')return;
      c.fillStyle=['','#121728','#fff3bf','#ff4241'][v];
      c.fillRect(808+(i-7)*s,309+(j-6)*s,s,s);
    }));
  });
}

function station(p,solid,x,z,wood,screen,teacher=false){
  const desk=group(p,x,0,z), w=teacher?14:9;
  shadow(desk,0,0,0,w*1.6,8,.42);
  box(desk,wood,0,6.96,0,w,.44,5.6,.1);
  box(desk,teacher?blue:ink,0,6.59,0,w-.1,.28,5.46);
  for(const s of [-1,1]){
    const dx=s*(w/2-.55);
    for(const z of [-1.94,1.94])box(desk,steel,dx,3.3,z,.4,6.6,.4);
    box(desk,ink,dx,.22,0,.63,.44,4.67);
    solid(x+dx,z,.62,4.65,7);
  }
  if(teacher){
    box(desk,blue,0,4.02,2.1,w-1,4.74,.22);
    solid(x,z+2.1,w-1,.25,6.4);
    for(let i=0;i<3;i++)box(desk,0xffc25a,-4+i*.6,4.1,2.27,.25,2,.1).rotation.z=-.42;
  }
  const pc=group(desk,teacher?-4.3:0,7.2,-.77);
  if(teacher)pc.rotation.y=Math.PI;
  box(pc,ink,0,.1,0,2.68,.17,1.36);
  box(pc,steel,0,1.1,0,.43,2.1,.38);
  box(pc,ink,0,2.68,0,5.3,3.1,.26,.1);
  mesh(pc,screen,screenPlane,0,2.75,.142);
  box(pc,indicator,2.34,1.24,.15,.13,.04,.03);
  box(pc,ink,0,.1,2.43,3.91,.16,1.34,.07);
  for(let i=0;i<4;i++)box(pc,steel,0,.195,2+i*.26,3.55,.026,.13);
  ball(pc,ink,2.88,.17,2.36,.33,.23,.49);
  if(!teacher){
    box(desk,ink,2.68,2.05,0,1.85,4.1,3.78,.09);
    solid(x+2.68,z,1.85,3.78,4.1);
    for(let i=0;i<4;i++)box(desk,steel,2.68,3.8-i*.23,1.9,1.41,.054,.04);
    box(desk,indicator,2.68,2.24,1.918,.21,.21,.04);
    line(desk,ink,[[.5,6.55,-2.36],[1.2,3.8,-2.56],[2.46,2.5,-1.77]],.061);
    const chair=group(desk,-.58,0,4.25);
    for(const s of [-1,1])for(const t of [-1,1])
      cylinder(chair,ink,s*1.53,2.08,t*1.45,.12,.17,4.16,7);
    box(chair,blue,0,4.23,0,3.94,.52,3.88,.23);
    for(const s of [-1,1])box(chair,ink,s*1.54,5.46,1.71,.21,2.4,.21);
    box(chair,blue,0,6.68,1.82,3.96,2.26,.46,.22);
    solid(x-.58,z+4.25,3.9,3.85,7.6);
  }
}

export function buildRoom(scene,[map]){
  const {p,solid,finish}=stage(scene,room);
  const wood=mat(0xffdaae,map);
  tiledFloor(p,room,'#8badc5','#a4bdce','#7494ad',3);
  const [front,left,back,right]=walls(p,room,0xd4e7ef,0x297487,0x0e4662);
  for(const x of [-18,-5,8,21])windowPane(left,x,10,9,10);
  box(front,ink,-3,13.4,.48,23.4,11.86,.62,.22);
  const board=print(front,display(true),-3,13.4,.815,22.58,11.23);
  garland(front,-3,19.5,.87,23);
  for(const x of [-22,17]){
    box(front,blue,x,5,.9,6.5,10,1.8);
    for(let i=0;i<3;i++){
      box(front,0x3997b1,x+(i-1)*2.1,5,1.89,2,9.6,.12);
      box(front,steel,x+(i-1)*2.1+.44,5,2,.2,1.7,.1);
    }
    solid(x,-27,6.5,2,10);
  }
  const screen=new T.MeshBasicMaterial({map:display(false)});

  station(p,solid,-7,-18,wood,screen,true);
  for(const z of [-8,2,18])for(const x of [-22,-12.5,12.5,22])station(p,solid,x,z,wood,screen);
  platform(p,solid,-18,14,4,2.7,blue);
  for(let i=0;i<3;i++)box(p,ink,-19+i, .69,15.36,.52,.33,.07);
  for(const panel of [back,right]){
    for(let i=-2;i<=2;i++){
      box(panel,ink,i*9,11,.17,6.62,4.34,.3);
      mesh(panel,screen,screenPlane,i*9,11,.36).scale.set(1.25,1.44,1);
    }
  }
  return {...finish(),screen,board:board.material};
}

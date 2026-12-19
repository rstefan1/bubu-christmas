import {ball,box,cylinder,group,line,gold,batch,light} from '../shared/art.js';
import {task,world} from './core.js';
import {red,cream,green,blue,wood,prop,arc,hoop,followBack,fireworks} from './toys.js';

export function create(c){
  const tasks=[],targets=[];
  const snowball=ball(c.p,0xfffcfa,0,0,0,.36);
  const throws=[[11,8],[17,9],[23,8]];
  let throwing=-1;
  throws.forEach(([x,z],i)=>{
    const g=prop(c.p,[x,0]);
    targets.push(g);
    cylinder(g,wood,0,1.4,0,.12,.17,2.8);
    for(let k=0;k<4;k++)cylinder(g,k%2?cream:[red,green,blue][i],0,3.3,k*.11,1.48-k*.36,1.48-k*.36,.16).rotation.x=Math.PI/2;
    hoop(c.p,[x,z],1.45,0xf9b636);
    tasks.push(task([x,z],'Intră în cercul '+(i+1),'Aruncă bulgărele','❄️',{act(){
      throwing=i;
      const start=c.pos.clone();start.y=1.38;
      c.animate(1.3,t=>{
        arc(snowball,start,world([x,0,3.3]),Math.min(1,t*1.6),2);
        g.rotation.x=-Math.max(0,t-.65)*4.46;
      },()=>{throwing=-1;c.burst()});
    }}));
  });
  const wheel=prop(c.p,[20,-14,1]);
  hoop(wheel,[0,0],.78,gold).rotation.x=Math.PI/2;
  for(let i=0;i<6;i++)box(wheel,gold,0,0,0,.24,1.97,.2).rotation.z=i*Math.PI/6;
  batch(wheel);
  const balloon=prop(c.p,[-21,-19,11]);
  ball(balloon,red,0,2,0,1.1,1.47,1.1);
  line(balloon,cream,[[0,.61,0],[.4,-.54,0],[0,-1.7,0]],.04);
  const secret=task([-21,-17],'Privește deasupra căsuței','Eliberează balonul','🎈',{
    badge:'Balonul roșu',act(){c.animate(3,t=>balloon.position.y=11+t*16)}
  });
  let riding=false,angle=0;
  const lights=fireworks(c.p);
  tasks.push(task([20,-14],'Caută rotița aurie','Ia rotița','⚙️'),
    task([-10.6,-2],'Repară caruselul','Montează rotița','⚙️',{range:3}),
    task([-10.6,-2],'Alege un căluț','Urcă în carusel','🎠',{range:3,
      options:['Șa roșie','Șa verde'],question:'Pe ce căluț te plimbi?',
      act(i){
        riding=true;
        c.animate(7,t=>{
          angle=t*2*Math.PI;
          const a=angle+i*Math.PI/3;
          c.pos.set(-10.6+3.89*Math.sin(a)-.45*Math.cos(a),3.85+.7*i,-9.5+3.89*Math.cos(a)+.45*Math.sin(a));
          c.player.rotation.y=a+Math.PI/2;
        },()=>{riding=false;c.place(-10.6,-2)});
      }
    }));
  return {tasks,names:['Țintele de la târg','Caruselul'],ends:[3,6],secret,
    update(){
      c.level.ride.rotation.y=riding?angle:c.step===6?c.time*.32:0;
      snowball.visible=throwing>=0;
      targets.forEach((g,i)=>{if(throwing!==i)g.rotation.x=c.step>i?-1.56:0});
      if(c.step===4)followBack(wheel,c.player);
      else if(c.step>4){wheel.position.set(-10.6,.68,-3.48);wheel.rotation.z=c.time}
      else wheel.rotation.y=c.time;
      balloon.visible=!c.save.secret;
      lights(c.step===6&&c.busy?c.time:null);
    },
    view(){
      if(riding)return [[c.pos.x+5*Math.sin(angle+.5),6,c.pos.z+5*Math.cos(angle+.5)],c.pos.toArray(),true];
      if(throwing>=0)return [[c.pos.x,4,c.pos.z+5],[c.pos.x,2,0]];
      if(c.busy&&c.step===6)return [[0,5,21],[0,12,-10]];
      if(c.busy)return [[-19,10,-4],[-21,16,-19]];
    }
  };
}

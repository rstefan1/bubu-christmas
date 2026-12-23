import {ball,box,cylinder,group,line,gold,batch,light} from '../shared/art.js?v=20261223-5';
import {task,world} from './core.js?v=20261223-5';
import {red,cream,green,blue,wood,prop,arc,hoop,followBack,fireworks} from './toys.js?v=20261223-5';

export function create(c){
  const tasks=[],targets=[];
  const snowball=ball(c.p,0xfffcfa,0,0,0,.36);
  const throws=[[11,8],[17,9],[23,8]];
  let throwing=-1;
  throws.forEach(([x,z],i)=>{
    const g=c.block(prop(c.p,[x,0]),.86,undefined,()=>c.step<=i);
    targets.push(g);
    cylinder(g,wood,0,1.4,0,.12,.17,2.8);
    for(let k=0;k<4;k++)cylinder(g,k%2?cream:[red,green,blue][i],0,3.3,k*.11,1.48-k*.36,1.48-k*.36,.16).rotation.x=Math.PI/2;
    hoop(c.p,[x,z],1.45,0xf9b636);
    tasks.push(task([x,z],'Intră în cercul '+(i+1),'Aruncă bulgărele','❄️',{aim:true,act(_,miss){
      throwing=i;
      const start=c.pos.clone();start.y=1.38;
      const target=world([x+miss*2.7,0,3.3]);
      c.animate(miss?1.08:1.3,t=>{
        // On a miss, continue the parabola past the target to the snow.
        arc(snowball,start,target,miss?t*1.33:Math.min(1,t*1.6),2);
        if(!miss)g.rotation.x=-Math.max(0,t-.65)*4.46;
      },()=>{throwing=-1;if(!miss)c.burst()});
    }}));
  });
  const wheel=prop(c.p,[20,-14,1]);
  hoop(wheel,[0,0],.78,gold).rotation.x=Math.PI/2;
  for(let i=0;i<6;i++)box(wheel,gold,0,0,0,.24,1.97,.2).rotation.z=i*Math.PI/6;
  batch(wheel);
  c.keepVisible(wheel);
  c.block(wheel,.72,undefined,()=>c.step<8);
  const table=c.block(group(c.p,0,0,19),3,1.15);
  table.userData.cover='platform';
  const anchor=[-23,-11];
  const balloon=prop(c.p,anchor);
  cylinder(balloon,wood,0,.32,0,.11,.14,.7);
  cylinder(balloon,gold,0,.6,0,.14,.14,.12);
  line(balloon,cream,[[0,.54,0],[.09,1.35,.12],[.42,2.25,0]],.045);
  cylinder(balloon,red,.42,2.28,0,.06,.17,.22);
  ball(balloon,red,.42,3.75,0,1.1,1.47,1.1);
  batch(balloon);
  c.keepVisible(balloon);
  c.block(balloon,.16);
  const gate=task(anchor,'Găsește balonul de la turta dulce','Zboară cu balonul','★');
  const stalls=[[-21,-16],[0,-17],[21,-16],[18,16],[-19,16]];
  const shoppingStart=tasks.length;
  const recipe=[3,0,4];
  for(const [i,n] of recipe.entries()){
    const item=['ceai cald','turtă dulce','cozonac'][i];
    tasks.push(task(stalls[n],'Caută la tarabe '+item,'Ridică bunătățile','🎁',{
      hideMarker:true,sites:stalls,guideAt:[0,0],range:4.2,tip:'Citește firmele căsuțelor.',
      act(j){
        if(n!==j){c.say('Încearcă altă tarabă. Caută '+item+'!',2);return false}
        c.burst();
      }
    }));
  }
  const delivery=tasks.length;
  tasks.push(task([0,17],'Du tava la masa de sărbătoare','Așază tava','🎁'));
  box(table,wood,0,1.41,0,6,.26,2.31);
  for(const x of [-2.46,2.46])box(table,green,x,.66,0,.32,1.35,2);
  let riding=false,angle=0;
  const lights=fireworks(c.p);
  tasks.push(task([20,-14],'Caută rotița aurie','Ia rotița','⚙️'),
    task([-10.6,-2],'Repară caruselul','Montează rotița','⚙️',{range:3}),
    task([-10.6,-2],'Alege un căluț','Urcă în carusel','🎠',{range:3,
      field:'saddle',view:[[-10.6,5.1,1],[-10.6,3.8,-5.62],6.9,5.5],
      options:['Șa roșie','Șa verde'],question:'Pe ce căluț te plimbi?',
      act(i){
        riding=true;
        c.animate(7,t=>{
          angle=t*2*Math.PI-i*Math.PI/3;
          const a=angle+i*Math.PI/3;
          c.pos.set(-10.6+3.89*Math.sin(a)-.45*Math.cos(a),3.91+.7*i,-9.5+3.89*Math.cos(a)+.45*Math.sin(a));
          c.player.rotation.y=a+Math.PI/2;
        },()=>{riding=false;c.place(-10.6,-2)});
      }
    }));
  return {tasks,names:['Țintele de la târg','Masa de sărbători','Caruselul'],ends:[3,7,10],gate,
    update(){
      c.level.ride.rotation.y=c.choosing?-(c.data.saddle||0)*Math.PI/3:riding?angle:c.step===10?c.time*.32:0;
      const {tray,items,steam}=c.level.serving;
      tray.visible=c.step>=shoppingStart;
      items.forEach((item,i)=>item.visible=c.step>shoppingStart+i);
      steam.rotation.y=.4*Math.sin(c.time*2);
      steam.scale.y=1+.14*Math.sin(c.time*3);
      if(c.step>delivery){
        tray.position.set(0,1.54,19);
        tray.rotation.y=0;
      }else if(tray.visible){
        tray.position.set(0,1.11,-.59).applyQuaternion(c.player.quaternion).add(c.pos);
        tray.rotation.y=c.player.rotation.y;
      }
      snowball.visible=throwing>=0;
      targets.forEach((g,i)=>{if(throwing!==i)g.rotation.x=c.step>i?-1.56:0});
      if(c.step===8)followBack(wheel,c.player,2.9);
      else if(c.step>8){wheel.position.set(-10.6,.68,-3.48);wheel.rotation.z=c.time}
      else wheel.rotation.y=c.time;
      lights(c.step===10&&c.busy?c.time:null);
    },
    view(){
      if(riding)return [[c.pos.x+5*Math.sin(angle+.5),6,c.pos.z+5*Math.cos(angle+.5)],c.pos.toArray(),true];
      if(throwing>=0)return [[c.pos.x,4,c.pos.z+5],[c.pos.x,2,0]];
      if(c.busy&&c.step===10)return [[0,5,21],[0,12,-10]];
      if(c.busy)return [[-19,10,-4],[-21,16,-19]];
    }
  };
}

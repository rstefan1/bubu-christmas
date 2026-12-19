import * as T from '../vendor/three.module.min.js';
import {box,ball,line,gold,group,glow,light,star,cylinder} from '../shared/art.js';
import {task} from './core.js?v=20261219-3';
import {prop,blue,green,ink,cream,red,wood,bellModel,hoop,followBack} from './toys.js?v=20261219-3';

export function create(c){
  const at=[-24,0],notes=[523,659,784],order=[0,2,1];
  const labels=['1 • roșu','2 • verde','3 • albastru'];
  const bells=[red,green,blue].map((color,i)=>{
    const g=bellModel(c.p,[-27+i*3,0],color);
    for(let j=0;j<=i;j++)ball(g,cream,(j-i*.5)*.24,.57,.6,.095);
    return glow(g,0,.7,.5,3.8,color,.95);
  });
  const view=[[-24,3.8,9],[-24,1,0]];
  let cue=-1,last=-1,until=0;
  const tasks=[task(at,'Ascultă clopoțeii','Arată-mi ordinea','🔔',{act(){
    c.animate(3,t=>{
      const i=Math.min(2,Math.floor(t*3));
      if(i!==last){last=i;cue=order[i];c.bell(notes[cue]);c.say(labels[cue],.95)}
    },()=>cue=-1);
  }})];
  const sites=[[-27,0],[-24,0],[-21,0]];
  order.forEach((note,i)=>tasks.push(task(sites[note],'Repetă melodia pe clopoței ('+(i+1)+'/3)','Sună clopoțelul','🔔',{
    sites,range:1.55,hideMarker:true,guideAt:at,tip:'Mergi la clopoțelul luminat.',
    act(n){
      if(n!==note){
        c.say('Ascultă și privește încă o dată.',1.4);
        replay=c.time;return false;
      }
      replay=-10;cue=note;until=c.time+.42;c.bell(notes[note]);
    }
  })));
  let replay=-10;
  const key=prop(c.p,[31,-4,1]);
  hoop(key,[0,0],.46,gold).rotation.x=Math.PI/2;
  box(key,gold,.99,0,0,1.26,.2,.17);
  for(const x of [1.24,1.53])box(key,gold,x,-.18,0,.17,.48,.18);
  const trail=group(c.p);
  for(let i=0;i<19;i++){
    const x=-19+i*2.7;
    star(trail,light(0xffda73),x,.56,1.4-Math.max(0,x-14)*.3,.24);
  }
  tasks.push(task([0,1.4],'Urmează steluțele prin tindă','Traversează tinda','✨',{auto:true,range:3.6}),
    task([31,-4],'Găsește cheia din camera mare','Ia cheia','🔑'));
  const lid=group(c.p,28,4.32,16.3);
  box(lid,wood,0,.26,-2.5,12.54,.59,5.22,.19);
  box(lid,gold,0,0,-5.24,1.35,1.11,.16);
  const jewels=group(c.p,28,4.34,13.8);
  for(let i=-3;i<=3;i++){
    ball(jewels,gold,i*1.52,0,0,1.1,.6,1.17);
    glow(jewels,i*1.52,.68,0,4);
  }
  const lamp=new T.PointLight(0xffba57,0,28);
  jewels.add(lamp);lamp.position.y=3;
  tasks.push(task([28,9.5],'Caută lada bunicilor','Deschide lada','🔑',{act(){c.animate(2,t=>lid.rotation.x=1.28*t)}}));
  const windows=[ [33,4],[0,-9],[-26,11] ];
  const lanterns=windows.map(([x,z],i)=>{
    const g=prop(c.p,[x,z]);
    box(g,wood,0,.17,0,1.42,.34,1.42);
    cylinder(g,cream,0,.81,0,.32,.37,1.22);
    for(const s of [-1,1])box(g,wood,s*.61,.95,0,.092,1.9,.26);
    cylinder(g,red,0,2.16,0,.18,1.17,.73,4).rotation.y=.785;
    const flame=group(g,0,1.48,0);
    ball(flame,light(0xffcd6b),0,0,0,.16,.28,.16);
    glow(flame,0,0,.12,3);
    const bulb=new T.PointLight(0xff9632,12,8);flame.add(bulb);
    tasks.push(task([x,z],['Aprinde felinarul din camera mare','Du lumina prin tindă','Luminează camera bunicilor'][i],
      'Aprinde felinarul','🕯',{act(){c.burst()}}));
    return flame;
  });
  const clock=prop(c.p,[-31,-8]);
  box(clock,wood,0,2,0,2.61,4,1.42);
  for(const s of [-1,1])box(clock,red,.81*s,4.24,0,2.1,.21,1.78).rotation.z=-s*.51;
  cylinder(clock,cream,0,2.1,.74,1,1,.1).rotation.x=Math.PI/2;
  line(clock,ink,[[0,2.93,.84],[0,2.1,.84],[.56,2.32,.84]],.055);
  const bird=group(clock,0,3.62,.4);
  ball(bird,blue,0,0,0,.41);
  ball(bird,gold,0,-.08,.41,.13,.11,.21);
  for(const s of [-1,1])ball(bird,ink,.17*s,.12,.35,.06);
  const secret=task([-31,-8],'Cheamă cucul din ceas','Cheamă cucul','🐦',{
    badge:'Cucul din ceas',act(){
      c.bell(880,659,880,659);
      c.animate(2,t=>bird.position.z=.42+1.24*Math.abs(Math.sin(t*6.28)));
    }
  });
  return {tasks,names:['Clopoțeii colindători','Cheia fermecată','Lumina de Ajun'],ends:[4,7,10],secret,
    update(){
      if(c.step>0&&c.time>until)cue=-1;
      const repeat=c.time-replay;
      if(c.step>0&&c.step<4&&repeat<2.4){
        const note=order[Math.floor(repeat/.8)];
        if(last!==note){last=note;c.bell(notes[note])}
        cue=note;
      }
      bells.forEach((g,i)=>g.visible=cue===i||c.step>0&&c.step<4&&(c.assisted||c.age>11)&&order[c.step-1]===i);
      lanterns.forEach((g,i)=>g.visible=c.step>=8+i);
      key.visible=c.step>=4&&c.step<7;
      if(c.step===6)followBack(key,c.player);
      else key.rotation.y=c.time;
      trail.visible=c.step===4||c.step===5;
      jewels.visible=c.step>=7;
      if(jewels.visible){lamp.intensity=92;if(!c.busy)lid.rotation.x=1.28}
    },
    finish(){c.bell(659,659,659,659,659,659,659,784,523,587,659)},

    view:()=>c.busy&&c.step===0?view:c.busy&&c.step===6?[[26,8,2],[28,4,14]]:null
  };
}

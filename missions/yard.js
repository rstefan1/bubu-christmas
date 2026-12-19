import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,batch,line,light,star,shadow} from '../shared/art.js';
import {sled,snow} from '../levels/winter.js';
import {task} from './core.js?v=20261219-3';
import {red,blue,ink,wood,green,prop} from './toys.js?v=20261219-3';

export function create(c){
  const center=[-7,-3.5],man=prop(c.p,center),tasks=[];
  const base=shadow(c.p,-7,0,-3.5,7,7,.81);
  const balls=[],sizes=[1.93,1.52,1.14];
  const previous=c.pos.clone();
  let rolled=0;
  for(const [i,at] of [[-2,4],[7,1],[-14,-6]].entries()){
    const g=ball(c.p,snow,at[0],.58,at[1],.58);
    balls.push(g);
    tasks.push(task(at,'Bulgărele '+(i+1)+' din 3','Începe să rostogolești','❄️',{act(){rolled=0}}),
      task(center,'Rostogolește-l spre omul de zăpadă','Așază bulgărele','⛄',{range:3.7,reach:3.2,act(){c.burst()}}));
  }
  const face=group(man),hat=group(man),scarf=group(man);
  for(const s of [-1,1]){
    ball(face,ink,s*.43,6.43,1,.11);
    line(face,wood,[[s*1.1,4,0],[s*2.35,4.76,0],[s*2.8,5.6,0]],.085);
  }
  for(let j=-2;j<=2;j++)ball(face,ink,j*.19,5.9+j*j*.037,1.06,.062);
  const nose=cylinder(face,0xff7214,0,6.16,1.54,.02,.22,1.17);
  nose.rotation.x=Math.PI/2;
  const band=cylinder(scarf,red,0,5.33,0,1.06,1.18,.5);
  const tail=box(scarf,red,.58,4.69,1.38,.54,1.66,.19,.09);
  tail.rotation.z=.31;
  const brim=cylinder(hat,ink,0,7.11,0,1.48,1.48,.21);
  const crown=cylinder(hat,ink,0,7.93,0,.79,1,1.54);
  for(const g of [band,tail,brim,crown])g.material=g.material.clone();
  const view=[[-7,5,8],[-7,4.6,-3.5]];
  for(const [key,text,options] of [
    ['nose','Alege morcovul',['Mic','Lung']],
    ['scarf','Alege fularul',['Roșu','Verde','Albastru']],
    ['hat','Alege pălăria',['Neagră','Albastră','Roșie']]
  ])tasks.push(task(center,'Îmbracă omul de zăpadă',text,'⛄',{range:3.7,reach:3.2,question:text,options,view,
    act(i){
      c.data[key]=i;
      if(key==='hat')c.animate(3,t=>man.rotation.z=.16*Math.sin(t*19));
    }
  }));
  const shovel=prop(c.p,[-12,10]);
  box(shovel,red,0,.58,0,1.35,1.02,.16,.08);
  cylinder(shovel,wood,0,1.73,0,.077,.08,1.62);
  box(shovel,green,0,2.6,0,.69,.19,.15);
  tasks.push(task([-12,10],'Caută lopata de lângă fântână','Ia lopata','❄'));
  const snowdrifts=[[-1,11],[4,15],[9,18]].map(([x,z],i)=>{
    const snowbank=group(c.p,x,0,z);
    for(const s of [-1,0,1])ball(snowbank,snow,s*.81,.18,s*.22,1.35,1.57-.4*Math.abs(s),1.26);
    tasks.push(task([x,z],'Deschide drumul spre sanie • '+(i+1)+'/3','Dă zăpada la o parte','❄',{
      range:3,act(){c.animate(1.6,t=>{
        shovel.position.set(x,1,1.43+z);
        shovel.rotation.x=-1.24+.56*Math.sin(16*t);
        snowbank.scale.y=1-t;
      },c.burst)}
    }));
    return snowbank;
  });
  const ride=group(c.p);
  sled(ride,()=>{},0,0);
  batch(ride);ride.rotation.y=Math.PI/2;
  const gates=[1.9,-1.8,1.9,-1.8].map((x,i)=>{
    const z=12-i*5;
    for(const s of [-1,1]){
      const pole=prop(c.p,[16+x+2*s,z]);
      cylinder(pole,wood,0,1,0,.052,.061,2.4);
      box(pole,s>0?blue:red,.39*s,1.95,0,.8,.54,.06);
    }
    const token=group(c.p,16+x,1.2,z);
    star(token,light(0xffc336),0,0,0,.55);
    return token;
  });
  let driving=false,points=0;
  tasks.push(task([16,17],'Apropie-te de sanie','Pornește sania','🛷',{range:4.6,reach:4.15,act(){
    driving=true;
    c.say('Stânga și dreapta • Prinde steluțele!',3);
    c.animate(8,(f,axis,dt)=>{
      const z=17-23*(.5*f+.5*f*f);
      ride.position.z=z;
      ride.position.x=T.MathUtils.clamp(ride.position.x+axis.x*dt*5,13,19);
      c.pos.copy(ride.position);c.pos.y+=1.46;c.player.rotation.y=Math.PI;
      gates.forEach(g=>{
        if(g.visible&&Math.abs(g.position.z-z)<.8&&Math.abs(g.position.x-c.pos.x)<1.55){
          g.visible=false;points++;c.bell(880,1109);c.burst();
        }
      });
    },()=>{driving=false;c.place(13,-6)});
  }}));
  const angel=prop(c.p,[-4,15]);
  for(const s of [-1,1]){
    ball(angel,0xa6c2dd,.74*s,.02,0,.93,.06,.65);
    ball(angel,0xa6c2dd,.41*s,.02,.87,.61,.06,.72);
  }
  ball(angel,0xa6c2dd,0,.03,-.83,.5,.06,.52);
  const secret=task([-4,15],'Fă un îngeraș în zăpada de lângă poartă','Fă un îngeraș','❄️',{
    badge:'Aripi de zăpadă',act(){
      c.place(-4,15);
      c.animate(1.7,t=>{c.player.rotation.x=-1.52*Math.sin(Math.PI*t);angel.scale.x=.8+.23*Math.cos(17*t)});
    }
  });
  let level,baseCollider;
  return {tasks,names:['Omul de zăpadă','Drum prin zăpadă','La săniuș'],ends:[9,13,14],secret,
    update(){
      if(level!==c.level){
        level=c.level;
        baseCollider={x:-7,z:-3.5,w:1.55,d:1.55,h:0};
        level.obstacles.push(baseCollider);
        level.obstacles.push({x:16,z:17,w:1.35,d:3.2,h:1.46});
      }
      balls.forEach((g,i)=>{
        if(c.step>i*2+1){
          if(g.parent!==man)man.add(g);
          g.position.set(0,[1.84,4.09,6.17][i],0);g.scale.setScalar(sizes[i]);
        }else if(c.step===i*2+1){
          rolled+=c.pos.distanceTo(previous);
          const r=Math.min(sizes[i],.58+rolled*.2);
          g.scale.setScalar(r);
          g.position.set(0,0,r+.87).applyQuaternion(c.player.quaternion).add(c.pos);
          g.position.y=r;g.rotation.x=rolled;
        }
      });
      previous.copy(c.pos);
      shovel.visible=c.step>=9&&c.step<13;
      if(c.step>9&&!c.busy){
        shovel.rotation.x=0;shovel.position.copy(c.pos);shovel.position.x+=1;
      }
      snowdrifts.forEach((g,i)=>g.visible=c.step<=10+i);
      base.visible=c.step>=2;
      if(base.visible&&!baseCollider.h){
        if(Math.abs(c.pos.x+7)<2.12&&Math.abs(c.pos.z+3.5)<2.12)c.place(-7,-.55);
        baseCollider.h=6;
      }
      face.visible=c.step>=6;nose.visible=c.step>=7;
      nose.scale.y=c.data.nose?1.33:.74;
      scarf.visible=c.step>=8;hat.visible=c.step>=9||c.step===8&&c.busy;
      band.material.color.setHex([red,green,blue][c.data.scarf||0]);
      tail.material.color.copy(band.material.color);
      brim.material.color.setHex([ink,blue,red][c.data.hat||0]);
      crown.material.color.copy(brim.material.color);
      if(!driving)ride.position.set(16,.025,17);
      angel.visible=c.save.secret||c.busy&&c.pos.x===-4;
    },
    view:()=>driving?[[c.pos.x, c.pos.y+3.4,c.pos.z+6],[c.pos.x,c.pos.y-.38,c.pos.z-3],true]:
      c.busy&&c.step===8?view:null,
    finish(){c.say('Bravo! Ai prins '+points+' din 4 steluțe!',3)}
  };
}

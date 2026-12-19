import {ball,box,cylinder,group,glow,light,batch} from '../shared/art.js';
import {task} from './core.js?v=20261219-3';
import {animal,prop,ink,wood,cream,northernLights} from './toys.js?v=20261219-3';

export function create(c){
  const bunny=animal(c.p,[-13,14],'rabbit');
  bunny.scale.setScalar(.72);
  const parents=[-1,1].map(s=>animal(c.p,[s*1.6,22],'rabbit'));
  const paw=group(c.p);
  for(let i=0;i<30;i++){
    const t=i/29;
    const x=-6.6-6.4*t,z=6+t*8+Math.sin(t*7)+(i%2?.28:-.28);
    ball(paw,0x7394bc,x,.061,z,.22,.038,.15);
  }
  batch(paw);
  const tasks=[
    task([-9.8,10],'Urmează urmele de lăbuțe','Pe urmele iepurașului','🐾',{auto:true,range:3.3}),
    task([-13,14],'Găsește iepurașul','Mângâie iepurașul','🐰',{act(){c.burst()}}),
    task([0,21],'Condu-l la părinți','Reunește familia','🐇',{range:3.4})
  ];
  const stream=group(c.p);
  for(const s of [-1,1])for(let i=0;i<9;i++){
    ball(stream,0xeaf6ff,s*(5.72+.24*Math.sin(i*3)),.12,5.4+i*1.38,.71,.29,1.51);
    ball(stream,0xeaf6ff,-5+i*1.26,.08,11+s*6.28,1.28,.25,.49);
  }
  box(stream,0x3175b7,0,.048,11,11,.07,12.4);
  for(let i=0;i<17;i++)box(stream,0x70baed,Math.sin(i*37)*4,.091,5.4+i*.69,1.9,.012,.09);
  const rocks=[[0,15,.74],[-1,11,1.14],[.5,7,.81]];
  for(const [i,at] of rocks.entries()){
    cylinder(stream,0x597293,at[0],at[2]/2,at[1],1.45,1.59,at[2]);
    cylinder(stream,0xe3f4ff,at[0],at[2],at[1],1.38,1.43,.08);
    tasks.push(task(at,'Sari pe piatra '+(i+1)+' din 3','Sari pe piatră','⬆️',{
      tip:'Sari spre steluță!',auto:true,range:1.9,help(){c.place(...at)}
    }));
  }
  batch(stream);
  const wisps=[[-6,2],[-13,-5],[-10,-11],[-3,-16],[4,-13]];
  const lights=wisps.map(([x,z],i)=>{
    const g=group(c.p,x,1.4,z);
    ball(g,light(0x61ffd7),0,0,0,.22);
    glow(g,0,0,.11,3.86,0x68ffcf);
    tasks.push(task([x,z],'Urmează licuriciul printre brazi','Atinge lumina','✨',{
      auto:true,range:2.26,hideMarker:true
    }));
    return g;
  });
  tasks.push(task([0,-4],'Caută singurul brad împodobit','Cheamă prietenii','🎄',{range:3}));
  const owl=prop(c.p,[24,-8,1.42]);
  ball(owl,wood,0,1.14,0,.86,1.12,.8);
  for(const s of [-1,1]){
    ball(owl,cream,s*.39,1.38,.68,.44);
    ball(owl,ink,s*.39,1.44,1,.195);
    cylinder(owl,wood,s*.49,2.1,0,0,.32,.72);
  }
  ball(owl,0xffad33,0,1,.98,.12,.19,.15);
  const shine=glow(owl,0,1,1.14,4);
  const secret=task([24,-8],'Trezește bufnița de pe buturugă','Trezește bufnița','🦉',{
    range:3.75,reach:3.2,badge:'Raza bufniței',act(){
      c.bell(392,294,392,294);
      c.animate(1.7,t=>owl.rotation.y=.85*Math.sin(t*12));
    }
  });
  const sky=northernLights(c.p);
  let level,falls=0;
  return {tasks,names:['Iepurașul rătăcit','Pârâul înghețat','Dansul licuricilor'],ends:[3,6,12],secret,
    update(dt){
      if(level!==c.level){
        level=c.level;
        for(const [x,z,h] of rocks)level.obstacles.push({x,z,w:1.24,d:1.24,h});
      }
      const {x,z,y}=c.pos;
      if(c.step>=3&&c.step<6&&c.grounded){
        if(y<.3&&Math.abs(x)<5.5&&Math.abs(z-11)<6.2){
          falls++;
          if(falls>=2){c.place(...rocks[c.step-3]);c.say('Bubu te ajută!')}
          else{c.place(...(rocks[c.step-4]||[0,18]));c.say('Mai încearcă o săritură!')}
        }
      }
      lights.forEach((g,i)=>{
        const lit=c.step>6+i;
        g.visible=lit||c.step===6+i;
        if(lit){
          const a=c.time+i*1.257;
          g.position.set(Math.sin(a)*3.3,4+Math.sin(2*a)*1.5,-8+3.3*Math.cos(a));
        }else g.position.y=1.41+.36*Math.sin(4*c.time);
      });
      shine.visible=c.save.secret||c.busy&&c.step<12;
      paw.visible=c.step<2;
      if(c.step===2){
        bunny.position.x+=(x+1-bunny.position.x)*dt*3;
        bunny.position.z+=(z+1-bunny.position.z)*dt*3;
        bunny.rotation.y=Math.atan2(x-bunny.position.x,z-bunny.position.z);
        bunny.position.y=.12+.41*Math.abs(Math.sin(c.time*6));
      }else if(c.step>=3){
        const z=c.step===12?-4.6:22;
        bunny.position.set(0,.08,z+.63);bunny.rotation.y=0;
        parents.forEach(g=>g.position.z=z);
      }
      sky.visible=c.step===12;sky.rotation.y=.18*Math.sin(c.time*.7);
    },
    view:()=>c.busy&&c.step===12?[[0,3,12],[0,8,-9]]:null
  };
}

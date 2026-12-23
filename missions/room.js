import * as T from '../vendor/three.module.min.js';
import {group,mesh,batch,cylinder,box,glow,light,mat,star,cloth} from '../shared/art.js?v=20261223-5';
import {present} from '../room/christmas.js?v=20261223-5';
import {task} from './core.js?v=20261223-5';
import {animal,blue,green,railway,red,prop,followBack} from './toys.js?v=20261223-5';

export function create(c){
  const {p,player,room}=c;
  const [x,z]=room.tree;
  const gifts=[],tasks=[];
  for(const [i,[u,v,clue]] of [[-2.64,-.8,'pe covor'],[12,-12,'la fereastră'],[2,13,'lângă ușă']].entries()){
    gifts.push(present(p,[red,green,blue][i]));
    c.block(gifts[i],.67,.67,()=>c.step!==2*i+1);
    tasks.push(task([u,v],'Caută cadoul '+clue,'Ia cadoul','🎁'),
      task([x,z],'Du cadoul la brad','Lasă cadoul','🎁',{range:4.88}));
  }
  const toy=animal(p,[8.25,8],'bear');
  toy.userData.cover='subject';
  c.block(toy,.76);
  toy.rotation.y=-1.52;
  const gate=task([6.7,8],'Mergi la ursulețul de sub pat','Ajută ursulețul','★');
  const plush=mat(0xbd4248,cloth);
  const steps=group(p);
  steps.userData.cover='platform';
  box(steps,blue,-8,4.0/3,5,3.3,2.66,3.2,.12);
  box(steps,0xf1ad47,-8,2.4,5,3.4,.2,3.3);
  box(steps,plush,-5.7,2,1.75,3.5,4,3.6,.59);
  const top=prop(p,[-5.7,1.75,4.81]);
  star(top,light(0xffe691),0,0,0,.73);
  glow(top,0,0,.16,2.7);
  for(const [at,text] of [
    [[-12,6,1.34],'Sari pe cărți'],[[-8,5,2.66],'Sari pe cutia albastră']
  ])tasks.push(task(at,text,text,'⬆️',{auto:true,tip:text,range:1.95}));
  tasks.push(task([-5.7,1.75,4],'Urcă pe perna roșie','Ia steaua','⭐',{tip:'Sari pe perna roșie!'}),
    task([x,z],'Întoarce-te la brad','Pune steaua în vârf','⭐',{range:4.88}));
  const cars=[0,1,2].map(i=>railway(p,[0,0],i));
  const rail=group(p,x,.105,z);
  for(const r of [3.79,4.71])mesh(rail,0x705048,new T.TorusGeometry(r,.052,6,56)).rotation.x=Math.PI/2;
  for(let i=0;i<36;i++){
    const tie=group(rail);
    tie.rotation.y=i*Math.PI/18;
    box(tie,0x673420,0,-.046,4.25,.25,.082,1.31);
  }
  batch(rail);
  const battery=group(p,-14,.45,10);
  battery.name='Train battery';
  c.keepVisible(top,...gifts,...cars);
  c.keepVisible(battery);
  c.block(battery,.97,.4,()=>c.step!==11);
  cars.forEach(car=>c.block(car,1.04));
  cylinder(battery,blue,0,0,0,.39,.39,1.65).rotation.z=Math.PI/2;
  cylinder(battery,0xffa231,.7,0,0,.4,.4,.42).rotation.z=Math.PI/2;
  cylinder(battery,0xdddddd,.94,0,0,.19,.19,.12).rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    box(battery,0xffffff,.48,0,s*.39,.32,.067,.041);
    box(battery,0xffffff,.48,0,s*.39,.066,.32,.041);
  }
  tasks.push(task([-14,10],'Trenulețul nu pornește. Caută bateria!','Ia bateria','🔋'),
    task([x,z+4.25],'Găsește locomotiva','Pune bateria','🚂'),
    task([x+4.25,z],'Cuplăm vagonul albastru','Leagă vagonul','🚃',{act(){c.bell(330,523)}}),
    task([x-4.25,z],'Leagă ultimul vagon','Închide cupla','🚃',{act(){c.bell(440,659)}}),
    task([x,z+4.25],'Totul e gata de plecare!','Pornește trenul','🚂'));
  let launch=0;
  const shine=new T.PointLight(0xffb042,0,12);
  p.add(shine);shine.position.set(x,5,z+2);
  return {tasks,names:['Cadourile pierdute','Steaua buclucașă','Micul mecanic'],ends:[6,10,15],gate,
    update(){
      for(let i=0;i<3;i++){
        const g=gifts[i];
        if(c.step===i*2+1){g.scale.setScalar(.66);followBack(g,player,1.65)}
        else{
          g.scale.setScalar(1);
          if(c.step>i*2)g.position.set(x+(i-1)*1.44,.04,z+2.6);
          else g.position.set(tasks[i*2].at[0],.04,tasks[i*2].at[1]);
        }
      }
      if(c.save.finalCleared)toy.position.set(5.53,.03,6.45);
      top.visible=c.step>=6;
      if(c.step>=10)top.position.set(x,9.5,z);
      if(c.step===9)followBack(top,player,1.88);
      const done=c.step>=10;
      cars.forEach(g=>g.visible=done);
      rail.visible=done;
      battery.visible=done&&c.step<12;
      if(c.step===11){
        followBack(battery,player,2.22);
        battery.rotation.y=c.yaw;
      }
      shine.intensity=done?33:0;
      if(done){
        cars.forEach((g,i)=>{
          const a=(c.step===15?-(c.time-launch)*.91:0)+(i&&c.step<12+i?(i===1?1:-1)*Math.PI/2:.424*i);
          g.position.set(x+4.25*Math.sin(a),.13,z+4.25*Math.cos(a));
          g.rotation.y=a+Math.PI/2;
        });
      }
    },
    finish(){launch=c.time;c.bell(784,784,1047)},
    view:()=>c.step===15&&c.busy?[[x-7,5,z+14],[x,4,z]]:null
  };
}

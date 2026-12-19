import * as T from '../vendor/three.module.min.js';
import {box,glow,group,light,mat,star,cloth} from '../shared/art.js';
import {present} from '../room/christmas.js';
import {task} from './core.js';
import {animal,blue,green,railway,red,prop,followBack,hoop} from './toys.js';

export function create(c){
  const {p,player,room}=c;
  const [x,z]=room.tree;
  const gifts=[],tasks=[];
  for(const [i,[u,v,clue]] of [[-2.64,-.8,'pe covor'],[12,-12,'la fereastră'],[2,13,'lângă ușă']].entries()){
    gifts.push(present(p,[red,green,blue][i]));
    tasks.push(task([u,v],'Caută cadoul '+clue,'Ia cadoul','🎁'),
      task([x,z],'Du cadoul la brad','Lasă cadoul','🎁',{range:4.88,reach:3.85}));
  }
  const toy=animal(p,[8.25,8],'bear');
  toy.rotation.y=-1.52;
  const secret=task([6.7,8],'Privește sub pat','Salută ursulețul','🧸',{
    badge:'Prietenul de sub pat',act:()=>{c.animate(1,t=>{toy.position.x=8.25-2.5*t;toy.position.y=Math.sin(t*Math.PI)})}
  });
  const plush=mat(0xbd4248,cloth);
  box(p,blue,-8,4.0/3,5,3.3,2.66,3.2,.12);
  box(p,0xf1ad47,-8,2.4,5,3.4,.2,3.3);
  box(p,plush,-5.7,2,1.75,3.5,4,3.6,.59);
  const top=prop(p,[-5.7,1.75,4.81]);
  star(top,light(0xffe691),0,0,0,.73);
  glow(top,0,0,.16,2.7);
  for(const [at,text] of [
    [[-12,6,1.34],'Sari pe cărți'],[[-8,5,2.66],'Sari pe cutia albastră']
  ])tasks.push(task(at,text,text,'⬆️',{auto:true,tip:text,range:1.95}));
  tasks.push(task([-5.7,1.75,4],'Urcă pe perna roșie','Ia steaua','⭐',{tip:'Sari pe perna roșie!'}),
    task([x,z],'Întoarce-te la brad','Pune steaua în vârf','⭐',{range:4.88,reach:3.85}));
  const train=railway(p,[0,0]);
  const rail=hoop(p,[x,z],4.37,0x765033);
  const shine=new T.PointLight(0xffb042,0,12);
  p.add(shine);shine.position.set(x,5,z+2);
  return {tasks,names:['Cadourile pierdute','Steaua buclucașă'],ends:[6,10],secret,
    update(){
      for(let i=0;i<3;i++){
        const g=gifts[i];
        if(c.step===i*2+1){g.scale.setScalar(.66);followBack(g,player,1.12)}
        else{
          g.scale.setScalar(1);
          if(c.step>i*2)g.position.set(x+(i-1)*1.44,.04,z+2.6);
          else g.position.set(tasks[i*2].at[0],.04,tasks[i*2].at[1]);
        }
      }
      top.visible=c.step>=6;
      if(c.step>=10)top.position.set(x,9.5,z);
      if(c.step===9)followBack(top,player,1.88);
      const done=c.step>=10;
      train.visible=rail.visible=done;
      shine.intensity=done?33:0;
      if(done){
        const a=-c.time*.82;
        train.position.set(x+4.37*Math.sin(a),.12,z+4.37*Math.cos(a));
        train.rotation.y=a+Math.PI/2;
      }
    },
    view:()=>c.step===10&&c.busy?[[x-7,5,z+14],[x,4,z]]:null
  };
}

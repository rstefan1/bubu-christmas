import {box,ball,cylinder,group,gold,star,light,paint} from '../shared/art.js';
import {task,world} from './core.js';
import {red,blue,ink,green,prop,arc,hoop,bellModel} from './toys.js';
import {print} from '../levels/scene.js';

export function create(c){
  const tasks=[],balls=[];
  let shot=-1;
  for(const [i,at] of [[-4,10],[4,12],[-12,5],[-6,4]].entries()){
    const basket=i>=2;
    const g=prop(c.p,at);
    balls.push(g);
    ball(g,basket?0xff6915:0xfff8de,0,.68,0,.67);
    for(let n=0;n<3;n++){
      if(basket)hoop(g,[0,0,.65],.62,ink).rotation.z=n*Math.PI/3;
      else for(const s of [-1,1]){
        const pivot=group(g,0,.68,0);
        pivot.rotation.y=n*Math.PI/3;
        ball(pivot,ink,0,0,.63*s,.19,.19,.055);
      }
    }
    const target=world(basket?[-9,-4.59,7.3]:[i?5:-5,23,1.3]);
    tasks.push(task(at,basket?'Aruncă la coș '+(i-1)+'/2':'Dă un gol '+(i+1)+'/2',
      basket?'Aruncă la coș':'Șutează',basket?'🏀':'⚽',{act(){
        shot=i;
        c.animate(1.65,t=>{
          arc(g,world(at),target,t,basket?5.8:1.6);
          g.rotation.y=9*t;
        },()=>{shot=-1;c.say(basket?'Coș!':'Gooool!',1);c.burst()});
      }}));
  }
  for(const [i,at] of [[2,5],[9,9],[14,4],[19,0]].entries()){
    const g=prop(c.p,at);
    for(const s of [-1,1]){
      cylinder(g,0xff6821,s*2,.68,0,.09,.57,1.36);
      cylinder(g,0xfff8de,s*2,.7,0,.27,.39,.3);
    }
    if(i===1||i===3)hoop(g,[0,0,1.8],1.88,blue).rotation.x=Math.PI/2;
    tasks.push(task(at,i%2?'Treci prin cerc':'Treci printre conuri','Mai departe!','🏃',{auto:true,range:1.82}));
  }
  const stages=[[19,-5,.9],[18,-9,1.69],[16,-13,2.34]];
  const obstacles=[];
  for(const [i,[x,z,h]] of stages.entries()){
    if(i===0){
      box(c.p,blue,x,.21,z,3.8,.47,4.2).rotation.x=.22;
      for(let j=0;j<20;j++)obstacles.push({x,z:z+2-j*.2,w:1.9,d:.1,h:.045*j});
    }else{
      box(c.p,i===1?green:red,x,h/2,z,3.8,h,3.5,.16);
      obstacles.push({x,z,w:1.9,d:1.75,h});
    }
    const text=['Urcă rampa','Sari pe cutia verde','Sari pe podium'][i];
    tasks.push(task([x,z,h],text,text,'🏆',{auto:true,range:1.88,help(){c.place(x,z)}}));
  }
  const medal=group(c.p,16,5,-13);
  star(medal,gold,0,0,0,1.03);
  const banner=print(c.p,paint(768,128,g=>{
    g.fillStyle='#174583';g.fillRect(0,0,768,128);
    g.font='bold 70px sans-serif';g.textAlign='center';g.fillStyle='#ffe29f';
    g.fillText('Vacanță frumoasă!',384,89);
  }),16,7.5,-15,12,2);
  const bell=bellModel(c.p,[-11,-16],gold);
  const secret=task([-11,-16],'Caută clopoțelul școlii','Sună de vacanță','🔔',{
    badge:'Clopoțelul vacanței',act(){c.bell(880,659,880,659);c.animate(1,t=>bell.rotation.z=.45*Math.sin(t*19))}
  });
  let level;
  return {tasks,names:['Goluri și coșuri','Cursa de vacanță'],ends:[4,tasks.length],secret,
    update(){
      if(level!==c.level){level=c.level;level.obstacles.push(...obstacles)}
      balls.forEach((g,i)=>g.visible=c.step<=i);
      banner.visible=c.step===tasks.length;
      medal.rotation.y=c.time;
    },
    finish(){c.say('Vacanță frumoasă!',4)},
    view:()=>shot<0?c.busy&&c.step===tasks.length?[[16,6,0],[16,5,-14]]:null:
      shot<2?[[0,5,4],[0,2,20]]:[[-6,5,14],[-9,6,-3]]
  };
}

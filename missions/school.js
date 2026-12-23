import {box,ball,cylinder,group,gold,star,light,paint} from '../shared/art.js?v=20261223-1';
import {task,world} from './core.js?v=20261223-1';
import {red,blue,ink,green,prop,arc,hoop,bellModel} from './toys.js?v=20261223-1';
import {print} from '../levels/scene.js?v=20261223-1';

export function create(c){
  const tasks=[],balls=[];
  let shot=-1;
  for(const [i,at] of [[-4,10],[4,12],[-12,5],[-6,4]].entries()){
    const basket=i>=2;
    const g=prop(c.p,at);
    balls.push(g);c.block(g,.67);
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
      basket?'Aruncă la coș':'Șutează',basket?'🏀':'⚽',{aim:true,act(_,miss){
        shot=i;
        const start=g.position.clone();
        // The football camera faces +Z, so screen right is -X.
        const end=miss?world(basket?[-9+miss*3.4,-4.59]:[-miss*11.5,21]):target;
        const height=basket?(miss?9:5.8):1.6;
        c.animate(1.65,t=>{
          arc(g,start,end,t,height);
          g.rotation.y=9*t;
        },()=>{
          shot=-1;
          if(miss){
            g.position.copy(start);
            g.rotation.y=0;
            return;
          }
          c.say(basket?'Coș!':'Gooool!',1);c.burst();
        });
      }}));
  }
  // The torch changes hands at each relay gate.
  const torch=prop(c.p,[-19,7]);
  c.keepVisible(torch,...balls);
  c.block(torch,.39,undefined,()=>c.step===4);
  cylinder(torch,blue,0,.81,0,.13,.09,1.56);
  cylinder(torch,gold,0,1.55,0,.39,.11,.44);
  const flame=ball(torch,light(0xff9b16),0,1.99,0,.26,.42,.25);
  tasks.push(task([-19,7],'Caută torța lângă teren','Ridică torța','🔥'));
  const flags=[[-21,0],[-15,-10],[-3,-11],[10,-3]].map(([x,z],i)=>{
    const g=group(c.p,x,0,z);
    c.keepVisible(g);
    for(const s of [-1,1]){
      c.block(group(c.p,x+2.4*s,0,z),.07);
      cylinder(g,blue,2.4*s,2,0,.07,.07,4);
      box(g,i%2?red:green,2.95*s,3.54,0,1.2,.84,.09);
    }
    const lights=group(g);
    for(let n=-2;n<=2;n++)star(lights,light(0xffe98a),n,3.6,0,.32);
    tasks.push(task([x,z],'Treci cu torța printre steaguri • '+(i+1)+'/4','Treci printre steaguri','🔥',{auto:true,range:2.33}));
    return lights;
  });
  for(const [i,at] of [[2,5],[9,9],[14,4],[19,0]].entries()){
    const g=prop(c.p,at);
    c.keepVisible(g);
    for(const s of [-1,1]){
      c.block(group(c.p,at[0]+s*2,0,at[1]),.57);
      cylinder(g,0xff6821,s*2,.68,0,.09,.57,1.36);
      cylinder(g,0xfff8de,s*2,.7,0,.27,.39,.3);
    }
    if(i===1||i===3)hoop(g,[0,0,1.8],1.88,blue).rotation.x=Math.PI/2;
    tasks.push(task(at,i%2?'Treci prin cerc':'Treci printre conuri','Mai departe!','🏃',{auto:true,range:1.82}));
  }
  const stages=[[19,-5,.9],[18,-9,1.69],[16,-13,2.34]];
  const steps=group(c.p);
  steps.userData.cover='platform';
  const obstacles=[];
  for(const [i,[x,z,h]] of stages.entries()){
    if(i===0){
      box(steps,blue,x,.21,z,3.8,.47,4.2).rotation.x=.22;
      for(let j=0;j<20;j++)obstacles.push({x,z:z+2-j*.2,w:1.9,d:.1,h:.045*j});
    }else{
      box(steps,i===1?green:red,x,h/2,z,3.8,h,3.5,.16);
      obstacles.push({x,z,w:1.9,d:1.75,h});
    }
    const text=['Urcă rampa','Sari pe cutia verde','Sari pe podium'][i];
    tasks.push(task([x,z,h],text,text,'🏆',{auto:true,range:1.88}));
  }
  const medal=group(c.p,16,5,-13);
  star(medal,gold,0,0,0,1.03);
  const banner=print(c.p,paint(768,128,g=>{
    g.fillStyle='#174583';g.fillRect(0,0,768,128);
    g.font='bold 70px sans-serif';g.textAlign='center';g.fillStyle='#ffe29f';
    g.fillText('Vacanță frumoasă!',384,89);
  }),16,7.5,-15,12,2);
  const bell=bellModel(c.p,[-11,-16],gold);
  c.keepVisible(bell);
  c.block(bell,.79);
  const gate=task([-11,-16],'Mergi la clopoțelul școlii','Deschide patinoarul','★');
  let level;
  return {tasks,names:['Goluri și coșuri','Ștafeta cu torța','Cursa de vacanță'],ends:[4,9,tasks.length],gate,
    update(){
      if(level!==c.level){level=c.level;level.obstacles.push(...obstacles)}
      balls.forEach((g,i)=>g.visible=c.step<=i);
      torch.visible=c.step>=4&&c.step<9;
      if(c.step>4){
        torch.position.set(.84,0,.07).applyQuaternion(c.player.quaternion).add(c.pos);
        flame.scale.y=.39+.09*Math.sin(c.time*9);
      }
      flags.forEach((g,i)=>g.visible=c.step>5+i);
      banner.visible=c.step===tasks.length;
      medal.rotation.y=c.time;
    },
    finish(){c.say('Vacanță frumoasă!',4)},
    view:()=>shot<0?c.busy&&c.step===tasks.length?[[16,6,0],[16,5,-14]]:null:
      shot<2?[[0,5,4],[0,2,20]]:[[-6,5,14],[-9,6,-3]]
  };
}

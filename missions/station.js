import {ball,box,cylinder,group,gold,light,star,glow} from '../shared/art.js';
import {task} from './core.js';
import {red,green,ink,blue,prop,followBack,railway} from './toys.js';

export function create(c){
  const tasks=[],bags=[],signs=[];
  const labels=['⭐ roșu','● verde','◆ albastru'];
  const white=light(0xffefd2);
  function symbol(parent,i){
    if(i===0)star(parent,white,0,0,0,.39);
    if(i===1)ball(parent,white,0,0,0,.29,.29,.08);
    if(i===2)box(parent,white,0,0,0,.5,.5,.13).rotation.z=.785;
  }
  for(const [j,i] of [1,0,2].entries()){
    const color=[red,green,blue][i];
    const at=[[3,7],[-18,9],[14,6]][j];
    const bag=prop(c.p,at);
    bags.push(bag);
    box(bag,ink,0,1.21,0,.64,.41,.26,.08);
    box(bag,color,0,.6,0,1.66,1.18,.79,.14);
    symbol(group(bag,0,.62,.41),i);
    const sign=prop(c.p,[8+i*9.5,-14.39,4.05],3);
    symbol(sign,i);
    signs.push(sign);
    tasks.push(task(at,'Găsește valiza '+labels[i],'Ia valiza','🧳'),
      task([16,-10],'Du valiza la tren','Alege vagonul','🚃',{range:5,question:'Unde punem valiza? '+labels[i],
        options:labels,view:[[17,7,10],[17,4,-15]],act(n){
          if(n!==i&&!c.assisted){c.say('Uită-te la semnul de pe valiză!',2);return false}
          c.burst();
        }
      }));
  }
  const signal=prop(c.p,[-14,-11]);
  cylinder(signal,ink,0,3,0,.14,.21,6);
  box(signal,ink,0,6,0,1.5,3.34,.83,.21);
  const lamps=[0xff3112,0x24ff89].map((color,i)=>{
    const g=group(signal,0,6.71-i*1.47,.5);
    ball(g,light(color),0,0,0,.55);
    glow(g,0,0,.41,3,color);return g;
  });
  const lever=group(signal,0,.4,.46);
  cylinder(lever,gold,0,.87,0,.09,.1,1.77);
  ball(lever,red,0,1.72,0,.34);
  tasks.push(task([-14,-10],'Mergi la macaz','Trage maneta','🚦',{
    act(){c.animate(1,t=>lever.rotation.z=1-2*t)}
  }),task([-19,-10],'Dă semnalul de plecare','Fluieră','🚂'));
  const mini=railway(c.p,[-21,14]);
  const secret=task([-21,14],'Găsește trenulețul','Pornește trenulețul','🚂',{
    badge:'Micul mecanic',act(){c.bell(1047,880);c.animate(2,t=>mini.position.z=14-7*t)}
  });
  let leaving=false;
  return {tasks,names:['Bagajele colorate','Trenul de munte'],ends:[6,8],secret,duration:6,
    update(){
      bags.forEach((g,j)=>{
        g.visible=c.step<=2*j+1;
        if(c.step===2*j+1)followBack(g,c.player);
        signs[j].position.x=c.level.train.position.x+8+[1,0,2][j]*9.5;
      });
      lamps[0].visible=c.step<7;lamps[1].visible=c.step>=7;
      if(!c.busy)lever.rotation.z=c.step>=7?-1:1;
      if(c.step===8&&!leaving)c.level.train.position.x=-73;
    },
    finish(){leaving=true;c.bell(1047,1047,784,784)},
    finale(t){c.level.train.position.x=-73*t*t;if(t===1)leaving=false},
    view:()=>leaving?[[-19,7,11],[-8,6,-18]]:c.step===6&&c.busy?[[-14,4,-2],[-14,4,-11]]:null
  };
}

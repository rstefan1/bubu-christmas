import {ball,cylinder,box,gold,group,glow} from '../shared/art.js';
import {animal,prop,arc,blue,cream,cookie,followBack,red,green} from './toys.js';
import {task,world} from './core.js';

export function create(c){
  const bowl=[-4,-10],tasks=[],foods=[];
  const dish=prop(c.p,bowl);
  cylinder(dish,blue,0,.56,0,1.28,.72,1.08);
  cylinder(dish,cream,0,1.09,0,1.29,1.29,.1);
  const dough=ball(dish,0xffb54d,0,1.08,0,1,.45,1);
  for(const [i,[at,name,icon]] of [
    [[-10,6],'făina','🌾'],[[14,2],'ouăle','🥚'],[[-17,-10],'zahărul','🍬']
  ].entries()){
    const food=prop(c.p,at);
    foods.push(food);
    if(i===1){
      box(food,green,0,.26,0,1.54,.48,1);
      for(const s of [-1,0,1])ball(food,cream,s*.49,.66,0,.24,.39,.27);
    }else{
      box(food,i?red:cream,0,.75,0,1.23,1.5,.92,.16);
      box(food,i?cream:blue,0,.78,0,1.26,.59,.94);
      if(i)for(let j=0;j<3;j++)box(food,0xffffff,(j-1)*.34,1.61,0,.3,.3,.31);
      else for(let j=-1;j<2;j++)ball(food,gold,j*.21,.78,.49,.09,.22,.06);
    }
    tasks.push(task(at,icon+' Caută '+name,'Ia '+name,icon),
      task(bowl,'🥣 Pune '+name+' în bol','Amestecă','🥣',{act(){
        const start=food.position.clone();
        c.animate(.76,t=>arc(food,start,world(bowl,.91),t,1.34));
      }}));
  }
  const cat=animal(c.p,[-14,1],'cat'),milk=prop(c.p,[-14,2]);
  cylinder(milk,red,0,.14,0,.5,.38,.28);
  cylinder(milk,cream,0,.29,0,.47,.47,.04);
  const secret=task([-14,1],'Privește sub masă','Dă-i lapte pisicii','🐱',{
    badge:'Prietenul pisicii',act(){
      c.animate(1.3,t=>cat.rotation.x=.37*Math.sin(t*Math.PI));
    }
  });
  const view=[[-4,3.8,-4],[-4,2.2,-11],true];
  for(const [key,text,options] of [
    ['shape','Alege forma',['Stea','Cerc','Inimă']],
    ['glaze','Alege glazura',['Vanilie','Zmeură','Mentă']],
    ['candy','Presară bomboane',['Curcubeu','Ciocolată','Perle aurii']]
  ])tasks.push(task(bowl,'Înapoi la bol',text,'🍪',{view,options,question:text,act(i){c.data[key]=i}}));
  tasks.push(task([-4,-13],'Mergi la cuptor','Coace turta dulce','🔥'));
  const tray=group(c.p,-4,2.25,-11.8);
  box(tray,0x614045,0,0,-.34,7,2.73,.19,.15);
  const steam=glow(tray,0,0,.54,4);
  let cookies=[],previous=-1;
  return {tasks,names:['Rețeta bunicii','Turta dulce'],ends:[6,10],secret,
    update(dt){
      foods.forEach((g,i)=>{
        g.visible=c.step<=2*i+1;
        if(c.step===2*i+1&&!c.busy)followBack(g,c.player);
      });
      if(c.save.secret){
        milk.visible=false;
        const dx=c.pos.x+1.4-cat.position.x,dz=c.pos.z-cat.position.z;
        cat.rotation.y=Math.atan2(dx,dz);
        cat.position.x+=dx*dt*3;cat.position.z+=dz*dt*3;
        cat.position.y=.03+Math.min(.24,Math.hypot(dx,dz)*.12)*Math.abs(Math.sin(c.time*9));
      }
      dough.scale.y=.12+c.step*.06;
      tray.visible=c.step>=6;
      if(tray.visible&&previous!==c.step){
        previous=c.step;
        for(const g of cookies)g.removeFromParent();
        const {shape=0,glaze=0,candy}=c.data;
        cookies=[-1,0,1].map(i=>cookie(tray,[i*2.15,0],shape,[cream,0xff739b,0x73ddbc][glaze],
          [[red,green,blue],[0x522414],[gold]][candy]));
      }
      steam.visible=c.step===10;
    },
    finish(){c.bell(1047,1047)},
    finale(t){tray.position.z=-14.9+Math.min(1,t*2)*3.2;tray.rotation.z=.06*Math.sin(13*t)},
    view:()=>c.busy&&c.step===10?view:null
  };
}

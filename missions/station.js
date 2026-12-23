import {ball,box,cylinder,group,gold,light,star,glow} from '../shared/art.js?v=20261223-1';
import {task} from './core.js?v=20261223-1';
import {red,green,ink,blue,prop,followBack,railway} from './toys.js?v=20261223-1';

export function create(c){
  const tasks=[],bags=[],signs=[];
  const sites=[[8,-11.8],[17.5,-11.8],[27,-11.8]];
  const bays=[];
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
    c.block(bag,.99,.53,()=>c.step<=2*j);
    bags.push(bag);
    box(bag,ink,0,1.21,0,.64,.41,.26,.08);
    box(bag,color,0,.6,0,1.66,1.18,.79,.14);
    symbol(group(bag,0,.62,.41),i);
    const sign=prop(c.p,[8+i*9.5,-14.39,4.05],3);
    symbol(sign,i);
    signs.push(sign);
    const bay=prop(c.p,sites[i]);
    box(bay,color,0,.065,0,4,.09,1.98);
    symbol(group(bay,0,1.39,-1.23),i);
    bays.push(bay);
    const delivery=task(sites[i],'Caută pe tren semnul valizei','Încarcă valiza','🧳',{
      sites,guideAt:[17,-12],range:2.86,hideMarker:true,tip:'Compară semnul de pe valiză cu semnele de pe tren.',
      act(n){
        if(n!==i){
          c.say(c.assisted?'Urmărește steluța de la vagon.':'Încearcă alt vagon. Uită-te la forme!',2.3);
          return false;
        }
        const start=bag.position.clone();
        c.animate(1.2,t=>{
          bag.position.set(start.x+(sites[i][0]-start.x)*t,start.y+3.3*t+Math.sin(t*3.14),start.z+(-15-start.z)*t);
        },c.burst);
      }
    });
    tasks.push(task(at,'Găsește valiza '+(j+1)+' din 3','Ia valiza','🧳',{act(){
      c.turn(0);c.say('Potrivește semnul valizei cu cel de pe vagon.',3);
    }}),delivery);
  }
  const coupling=prop(c.p,[-9,-1]);
  cylinder(coupling,gold,0,.47,0,.43,.43,1.8).rotation.z=Math.PI/2;
  for(const s of [-1,1])cylinder(coupling,ink,s*.74,.47,0,.52,.52,.23).rotation.z=Math.PI/2;
  const joints=[ [3.25,-11.9],[12.75,-11.9],[22.25,-11.9] ];
  const connectors=joints.map(([x])=>{
    const g=group(c.p,x,2.1,-14.5);
    box(g,ink,0,0,0,2.35,.49,.42);
    ball(g,gold,0,0,.33,.31);
    return g;
  });
  const loose=glow(connectors[1],0,.44,.47,2.5);
  tasks.push(task([-9,-1],'Găsește piesa de legătură','Ia cupla','⚙'),
    task(joints[1],'Repară legătura care scânteiază','Fixează cupla','⚙',{
      sites:joints,guideAt:[14,-11],range:2.45,hideMarker:true,act(i){
        if(i!==1){c.say('Aici vagoanele sunt deja legate.');return false}
        c.bell(220,330);c.burst();
      }
    }));
  const signal=prop(c.p,[-14,-11]);
  signal.userData.cover='subject';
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
  const toyTrain=railway(c.p,[-21,14]);
  toyTrain.userData.cover='subject';
  c.block(group(c.p,-21,0,15.72),.56,2.52);
  c.block(signal,.54);
  c.keepVisible(coupling,...bags,...signs,...bays,...connectors);
  c.block(coupling,.65,undefined,()=>c.step===6);
  const gate=task([-21,14],'Caută trenulețul de lângă gară','Condu trenulețul','★');
  let leaving=false;
  return {tasks,names:['Bagajele colorate','Vagoanele desprinse','Trenul de munte'],ends:[6,8,10],gate,duration:6,
    update(){
      bags.forEach((g,j)=>{
        g.visible=c.step<=2*j+1;
        if(c.step===2*j+1&&!c.busy){
          followBack(g,c.player,1.66);g.rotation.y=c.yaw;g.scale.setScalar(.78);
        }
        signs[j].position.x=c.level.train.position.x+8+[1,0,2][j]*9.5;
      });
      if(c.step===10&&!leaving)c.level.train.position.x=-73;
      bays.forEach(g=>g.visible=c.step<6);
      coupling.visible=c.step<8;
      if(c.step===7)followBack(coupling,c.player);
      loose.visible=c.step<8;
      connectors.forEach((g,i)=>{
        g.position.x=joints[i][0]+c.level.train.position.x;
        g.rotation.z=i===1&&c.step<8?-.68:0;
      });
      lamps[0].visible=c.step<9;lamps[1].visible=c.step>=9;
      if(!c.busy)lever.rotation.z=c.step>=9?-1:1;

    },
    finish(){leaving=true;c.bell(1047,1047,784,784)},
    finale(t){c.level.train.position.x=-73*t*t;if(t===1)leaving=false},
    view:()=>leaving?[[-24,10,2.5],[-15,4.25,-18],true]:c.step===8&&c.busy?[[-14,4,-2],[-14,4,-11]]:null
  };
}

import {followFriend} from '../shared/companions.js?v=20261219-6';
import * as T from '../vendor/three.module.min.js';
import {ball,cylinder,box,gold,group,shadow,paint,batch,mesh} from '../shared/art.js?v=20261223-3';
import {print} from '../levels/scene.js?v=20261223-3';
import {animal,prop,arc,blue,cream,cookie,followBack,red,green,wood,ink} from './toys.js?v=20261223-3';
import {task,world} from './core.js?v=20261223-3';

function ingredient(p,at,i,name){
  const g=prop(p,at);
  if(i===1){
    box(g,green,0,.23,0,2.1,.42,1.39,.12);
    for(const s of [-1,0,1])for(const z of [-.32,.32])
      ball(g,cream,s*.64,.62,z,.305,.47,.3);
  }else{
    box(g,i?red:cream,0,.92,0,1.63,1.84,.96,.16);
    box(g,i?cream:blue,0,1.82,0,1.57,.14,.42,.065);
    if(i)for(let j=0;j<3;j++)box(g,0xffffff,(j-1)*.39,.22,.79,.37,.38,.38,.04);
    else for(let j=-1;j<2;j++)ball(g,gold,j*.24,1.37,.5,.1,.24,.06).rotation.z=j*.41;
  }
  print(g,paint(256,96,ctx=>{
    ctx.fillStyle=i===0?'#174e95':'#8c2239';ctx.fillRect(0,0,256,96);
    ctx.font='bold 59px sans-serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(name,128,69);
  }),0,i===1?.26:.84,i===1?.71:.51,1.52,.52);
  batch(g);
  return g;
}

export function create(c){
  const table=[3,3],at=[3,5.55,1.35],oven=[-4,-10.65],tasks=[],foods=[];
  const bench=prop(c.p,table);
  bench.userData.cover='platform';
  box(bench,wood,0,1.19,0,8.6,.25,6.6,.12);
  for(const x of [-3.9,3.9])for(const z of [-2.9,2.9])box(bench,wood,x,.56,z,.26,1.12,.26);
  shadow(bench,0,0,0,12,10);
  const dish=prop(c.p,[3,3,1.32]);
  dish.userData.cover='subject';
  c.block(dish,1.28,undefined,()=>dish.visible);
  const profile=[[0,0],[.66,0],[.86,.13],[1.14,.52],[1.28,1.08],[1.16,1.08],
    [1.035,.59],[.8,.22],[.56,.14],[0,.14]];
  mesh(dish,blue,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),36));
  mesh(dish,cream,new T.TorusGeometry(1.225,.077,10,40),0,1.085,0).rotation.x=Math.PI/2;
  const dough=ball(dish,0xffb54d,0,.41,0,1,.19,1);
  dough.material=dough.material.clone();
  const spoon=group(dish,0,1.1,0);
  cylinder(spoon,wood,.52,.79,0,.077,.092,2).rotation.z=-.37;
  const prepView=[[3,7.8,6.5],[3,1.63,3],5.3,3.1];
  const bowl={range:3.26,tip:'Sari pe masă, lângă bol!',onTable:true};
  for(const [i,[where,name,icon]] of [
    [[-10,7],'făină','🌾'],[[14,2],'ouă','🥚'],[[-17,-10],'zahăr','🍬']
  ].entries()){
    const food=ingredient(c.p,where,i,name);
    foods.push(food);
    c.block(food,i===1?1.03:.81,.56,()=>c.step<=i*2);
    tasks.push(task(where,'Caută '+name,'Ia '+name,icon),
      task([3,3,1.35],'Sari pe masă și pune '+name+' în bol','Adaugă '+name,'🥣',{...bowl,act(){
        const start=food.position.clone();
        c.animate(1.14,t=>{
          arc(food,start,world([3,3,2.47]),t,1.84);
          food.rotation.z=2*t;food.scale.setScalar(.61-.51*t);
        });
      }}));
  }
  tasks.push(task([3,3,1.35],'Amestecă ingredientele','Frământă aluatul','🥣',{...bowl,act(){
    c.animate(2,t=>{spoon.rotation.y=16*t;dough.scale.y=.57+.12*Math.sin(t*23)});
  }}));
  const cat=animal(c.p,[-14,1],'cat'),milk=prop(c.p,[-14,2]);
  c.block(cat,1.12,undefined,()=>!c.save.finalCleared);
  c.block(milk,.5);
  cylinder(milk,red,0,.14,0,.5,.38,.28);
  cylinder(milk,cream,0,.29,0,.47,.47,.04);
  const gate=task([-14,1],'Mergi la pisicuța de sub masă','Joacă-te cu pisica','★');
  const tray=group(c.p);
  c.keepVisible(tray,milk,...foods);
  cat.userData.cover='subject';
  c.block(tray,2.19,1.09,()=>c.step<=10||c.step===14);
  box(tray,0x514352,0,0,0,4.38,.13,2.18,.06);
  for(const s of [-1,1]){
    box(tray,ink,2.16*s,.093,0,.068,.15,2.22);
    box(tray,ink,0,.093,s*1.07,4.38,.15,.062);
  }
  const pastry=group(tray,0,.11,0);
  pastry.rotation.x=-Math.PI/2;
  for(const [key,text,options] of [
    ['shape','Alege forma',['Stea','Cerc','Inimă']],
    ['glaze','Alege glazura',['Vanilie','Zmeură','Mentă']],
    ['candy','Presară bomboane',['Curcubeu','Ciocolată','Perle aurii']]
  ])tasks.push(task(at,'Lucrează la măsuță',text,'🍪',{field:key,view:prepView,options,question:text,act(i){c.data[key]=i}}));

  const door=group(c.p,-4,1.29,-14.94);
  door.userData.cover='local';
  for(const s of [-1,1]){
    box(door,ink,2.49*s,2.6,0,.35,5.22,.25);
    box(door,ink,0,2.6+s*2.24,0,5.32,.77,.25);
  }
  const glass=box(door,new T.MeshBasicMaterial({color:0x301717,transparent:true,opacity:.38}),0,2.56,0,4.72,3.8,.08);
  glass.userData.coverGlass=true;
  box(door,0xe3e6ee,0,4.79,.31,4.81,.25,.43,.115);
  const heat=new T.PointLight(0xff7c1d,0,6);
  c.p.add(heat);heat.position.set(-4,4.83,-16);
  const view=[[-1.4,6.3,-7],[-4,3.26,-14.81],true];
  const baked=world([-4,-16.46,3.84]);
  const served=world([3,3,1.45]);
  const carried=()=>c.pos.clone().add(new T.Vector3(0,1.82,0));
  let baking=false;
  function transfer(out){
    baking=true;
    const hand=carried();
    c.animate(3.2,t=>{
      door.rotation.x=1.54*Math.min(1,t*4,(1-t)*4);
      const f=T.MathUtils.clamp((t-.25)*2,0,1);
      const v=out?1-f:f;
      tray.scale.setScalar(.54+.46*Math.min(1,v*3));
      tray.position.lerpVectors(hand,baked,v);
      tray.position.y=hand.y+(baked.y-hand.y)*Math.min(1,v*2);
      heat.intensity=8+v*17;
    },()=>{baking=false;c.bell(880,1047)});
  }
  tasks.push(task(at,'Ridică tava de la măsuță','Ia tava','🍪'),
    task(oven,'Du tava la cuptor','Pune tava în cuptor','🔥',{act(){transfer(false)}}),
    task(oven,'Biscuiții sunt gata!','Scoate tava','🍪',{act(){transfer(true)}}),
    task(at,'Du biscuiții la măsuță','Servește biscuiții','🍪'));
  let previous=-1,level;
  return {tasks,names:['Aluatul','Biscuiții mei','La cuptor'],ends:[7,10,14],gate,
    update(dt){
      if(level!==c.level){
        level=c.level;
        level.obstacles.push({x:3,z:3,w:4.3,d:3.3,h:1.35});
      }
      foods.forEach((g,i)=>{
        g.visible=c.step<=2*i+1;
        if(c.step===2*i+1&&!c.busy){
          followBack(g,c.player,1.55);
          g.scale.setScalar(.61);
        }
      });
      if(c.save.finalCleared){
        milk.visible=false;
        followFriend(c,cat,dt,2.38,1.23,2.13);
      }
      dish.visible=c.step<7;
      const amount=Math.min(3,Math.floor(c.step/2));
      dough.visible=amount>0;
      dough.position.y=[0,.37,.73,.996][amount];
      dough.scale.x=dough.scale.z=[0,.865,1.053,1.145][amount];
      if(c.step<6||!c.busy)dough.scale.y=.158;
      dough.material.color.setHex([cream,0xfff6e1,0xf5bd50,0xffdb94][amount]);
      tray.visible=!dish.visible;
      if(!baking){
        const holding=c.step===11||c.step===13;
        tray.position.copy(holding?carried():c.step===12?baked:served);
        tray.scale.setScalar(holding?.54:1);
        heat.intensity=c.step===12?26:0;
      }
      const design=[c.data.shape,c.data.glaze,c.data.candy].join('/');
      if(tray.visible&&previous!==design){
        previous=design;
        pastry.traverse(o=>o.geometry?.dispose());
        pastry.clear();
        const {shape=0,glaze=0,candy}=c.data;
        for(const i of [-1,0,1]){
          cookie(pastry,[i*1.38,0],shape,[cream,0xff739b,0x73ddbc][glaze],
            [[red,green,blue],[0x522414],[gold]][candy]).scale.setScalar(.56);
        }
      }
    },
    view:()=>baking?view:c.busy&&[1,3,5,6].includes(c.step)?
      [[3,8.35,6.5],[3,2.14,3.54]]:c.busy&&c.step===14?prepView:null
  };
}

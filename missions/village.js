import {northernLights} from '../shared/aurora.js?v=20261223-1';
import {followFriend,separate} from '../shared/companions.js?v=20261219-6';
import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,gold,group,glow,star,light,shadow} from '../shared/art.js?v=20261223-1';
import {chimneys,chimneyHeight} from '../levels/village.js?v=20261223-1';
import {present} from '../room/christmas.js?v=20261223-1';
import {task,world} from './core.js?v=20261223-1';
import {prop,red,green,blue,wood,cream,ink,arc,followBack,fireworks} from './toys.js?v=20261223-1';
import {helper,reindeer,sleigh} from './north.js?v=20261223-1';

function piece(p,i,color){
  if(i===0)cylinder(p,color,0,0,0,.51,.51,.27).rotation.x=Math.PI/2;
  if(i===1)box(p,color,0,0,0,.88,.88,.24,.04);
  if(i===2)cylinder(p,color,0,0,0,.71,.71,.25,3).rotation.x=Math.PI/2;
}

export function create(c){
  const tasks=[],deer=[],carrots=[],parts=[],gifts=[],benches=[];
  const ride=sleigh(c.p,[0,20]);
  ride.name='Delivery sleigh';
  ride.userData.cover='subject';
  const slots=[-1.11,0,1.11].map(x=>new T.Vector3(x,1.68,1.41));
  const ground=shadow(c.p,0,0,20,7.8,9,.75);
  const santa=c.block(helper(c.p,[5,23],true),1.29);
  santa.userData.cover='subject';
  santa.rotation.y=-.7;
  c.block(ride,2.1,3.2,()=>!airborne);
  for(const [i,at] of [[-18,19],[-26,24]].entries()){
    const food=[-10-i*7,27];
    const carrot=prop(c.p,food);
    cylinder(carrot,0xff6821,0,.69,0,.34,.01,1.42);
    for(const s of [-1,0,1])ball(carrot,green,.14*s,1.59,0,.11,.44,.12).rotation.z=-s*.52;
    carrots.push(carrot);
    const g=reindeer(c.p,at);
    g.userData.cover='subject';
    deer.push(g);
    c.block(g,.95,1.97,()=>c.step<2+2*i||c.step>=5&&!airborne);
    c.block(carrot,.4,undefined,()=>c.step<=2*i);
    tasks.push(task(food,'Caută un morcov pentru renul '+(i+1),'Ia morcovul','🥕'),
      task(at,'Oferă morcovul renului flămând','Hrănește renul','🥕',{range:3,
        act(){c.animate(1,t=>g.rotation.x=.4*Math.sin(t*Math.PI))}
      }));
  }
  tasks.push(task([0,24],'Condu renii la sanie','Înhamă renii','🦌',{range:3,act(){c.burst()}}));
  const sites=[[15,22],[22,22],[29,22]];
  for(const [i,[x,z]] of sites.entries()){
    const bench=prop(c.p,[x,z-2.6]);
    bench.userData.cover='subject';
    box(bench,wood,0,.77,0,4,.28,2.1);
    for(const s of [-1,1])box(bench,red,s*1.52,.38,0,.31,.76,1.9);
    const elf=c.block(helper(c.p,[x+1.33,z-4.1]),.72);
    elf.userData.cover='subject';
    c.block(bench,2,1.05);
    const toy=group(bench,0,.98,0);
    if(i===0){
      box(toy,red,0,.77,0,3.15,.88,1.55,.16);
      box(toy,blue,0,1.52,0,1.69,.75,1.24,.15);
      piece(group(toy,-.91,.54,.79),0,ink);
    }else if(i===1){
      box(toy,green,0,1,0,1.81,1.89,1.35,.17);
      box(toy,blue,0,2.54,0,1.62,1.14,1.36,.19);
      for(const s of [-1,1])ball(toy,cream,s*.39,2.6,.68,.17);
    }else{
      box(toy,0xeb993c,0,.33,0,2.64,.52,1.41,.2);
      cylinder(toy,wood,0,1.39,0,.07,.07,2.17);
    }
    const socket=group(toy,...[[.91,.54,.79],[0,1,.76],[.55,1.59,.18]][i]);
    piece(socket,i,ink);
    const cap=group(socket,0,0,.12);
    piece(cap,i,gold);
    benches.push({toy,cap});
    const gift=present(c.p,[blue,red,green][i]);
    gift.name='Parcel '+i;
    gifts.push(gift);
  }
  for(const [j,i] of [2,0,1].entries()){
    const at=[[11,30],[27,33],[19,28]][j];
    const part=prop(c.p,[...at,1]);
    piece(part,i,gold);
    parts.push(part);c.block(part,.56,undefined,()=>c.step<=5+2*j);
    tasks.push(task(at,'Găsește piesa aurie din atelier','Ia piesa','🧩'),
      task(sites[i],'Potrivește piesa cu forma lipsă de pe o jucărie','Montează piesa','🧩',{
        sites,guideAt:sites[1],range:2.65,hideMarker:true,
        act(n){
          if(i!==n){c.say('Privește locul întunecat de pe jucărie.');return false}
          const {toy,cap}=benches[i];cap.visible=true;
          const start=world([sites[i][0],19.4,1]);
          c.animate(3,t=>{
            toy.rotation.y=t*6.28;
            toy.scale.setScalar(Math.max(0,1-t*2.35));
            gifts[i].visible=t>.37;
            const end=ride.position.clone().add(slots[i]);
            const f=Math.max(0,(t-.4)/.6);
            const above=end.clone();above.y+=2.35;
            if(f<.78)arc(gifts[i],start,above,f/.78,5);
            else gifts[i].position.lerpVectors(above,end,(f-.78)/.22);
          },c.burst);
        }
      }));
  }
  const sky=northernLights(c.p),sparks=fireworks(c.p);
  const houses=chimneys.map(([x,z])=>{
    const beacon=group(c.p,x,chimneyHeight+1.82,z);
    star(beacon,light(0xffdb64),0,0,0,.96);
    glow(beacon,0,0,.24,4.2);
    const rim=group(c.p,x,chimneyHeight+.02,z);
    for(const s of [-1,1]){
      box(rim,light(0xffbf4f),1.1*s,0,0,.094,.035,2.29);
      box(rim,light(0xffbf4f),0,0,s*1.1,2.29,.035,.094);
    }
    const shine=group(c.p,x,4.42,z+4.91);
    for(const s of [-1,1]){
      box(shine,light(0xffca61),s*3.76,0,0,2.36,3.1,.12);
      glow(shine,s*3.76,0,.22,7);
    }
    return {beacon,shine,rim};
  });
  const targets=chimneys.map(([x,z])=>[x+4.8,z+5.9]);
  let airborne=false,side=0,flyingTo=0,dropping=false,approach=0;
  const cruise=(i,t,axis,dt)=>{
    airborne=true;flyingTo=i;
    const [x,z]=i?targets[i-1]:[0,20];
    const [tx,tz]=targets[i];
    side=T.MathUtils.clamp(side+axis.x*dt*6,-4,4);
    const ease=t*t*(3-2*t);
    approach=i?1-Math.sin(Math.PI*t)**2:ease;
    ride.position.set(x+(tx-x)*ease+side*Math.sin(t*Math.PI),
      20.25*(i?1:Math.min(1,t*2.3))+.36*Math.sin(10*t)*Math.sin(Math.PI*t),z+(tz-z)*ease);
    c.player.rotation.y=Math.PI;
  };
  tasks.push(task([0,24],'Întoarce-te la sania Moșului','Pornește în zbor','🛷',{range:4,act(){
    c.say('Stânga și dreapta • Zboară spre stea!',3);
    c.animate(7,(t,axis,dt)=>cruise(0,t,axis,dt));
  }}));
  chimneys.forEach((at,i)=>tasks.push(task(targets[i],'Coșul luminos '+(i+1)+'/3','Lasă cadoul în coș','🎁',{
    range:5,hideMarker:true,act(){
      dropping=true;
      // Lift straight up from the cargo bay, clear the rail, then fall
      // vertically into the chimney. Other parcels stay fixed to the sleigh.
      const gift=gifts[i];
      c.p.attach(gift);
      const start=gift.position.clone(),up=start.clone();
      up.y+=2.48;
      const above=world([...at,chimneyHeight+3.16]);
      const inside=world([...at,chimneyHeight-1.55]);
      c.animate(i===2?2.5:8.5,(t,axis,dt)=>{
        const f=t*(i===2?1:8.5/2.5);
        if(f<.24)gift.position.lerpVectors(start,up,Math.sin(f/.24*Math.PI/2));
        else if(f<.76)arc(gift,up,above,(f-.24)/.52,1.66);
        else gift.position.lerpVectors(above,inside,Math.min(1,(f-.76)/.24)**1.4);
        if(f>=1){
          if(dropping){c.bell(784,1047);dropping=false}
          gifts[i].visible=false;
          if(i<2)cruise(i+1,(f-1)*2.5/6,axis,dt);
        }
      },()=>{
        if(i===2){airborne=false;c.place(0,24);ride.position.set(0,.03,20)}
      });
    }
  })));
  c.keepVisible(...parts,...carrots,...gifts);
  const loaded=[1,2,0];
  return {tasks,names:['Renii Moșului','Atelierul de jucării','Zborul de Ajun'],ends:[5,11,15],duration:6,
    update(dt){
      ground.visible=!airborne;
      if(c.step>=12&&c.step<15&&!airborne)cruise(c.step-12,1,{x:0},0);
      if(airborne){
        c.pos.copy(ride.position);c.pos.y+=1.09;c.pos.z-=.78;
      }
      deer.forEach((g,i)=>{
        const food=carrots[i];
        food.visible=c.step<=1+2*i;
        if(c.step===1+2*i)followBack(food,c.player);
        if(c.step>=5){
          g.position.copy(ride.position);
          g.position.z-=5.9;g.position.x+=i?1.44:-1.44;g.rotation.y=Math.PI;
        }else if(c.step>=2+2*i){
          followFriend(c,g,dt,i?2.16:-2.16,3.54,2.76);
          separate(g.position,deer[1-i].position,2.46);
          separate(g.position,c.pos,2.76);
        }
      });
      parts.forEach((part,j)=>{
        part.visible=c.step<=5+2*j||c.step===6+2*j&&!c.busy;
        if(c.step===6+2*j){followBack(part,c.player,1.57);part.rotation.y=c.yaw}
      });
      benches.forEach(({toy,cap},i)=>{
        const mounted=6+2*loaded[i];
        toy.visible=c.step<=mounted;
        if(!c.busy)cap.visible=false;
        if(!(c.step===mounted&&c.busy)&&!(c.step===12+i&&c.busy)){
          gifts[i].visible=c.step>mounted&&c.step<=12+i;
          if(gifts[i].visible&&gifts[i].parent!==ride){
            ride.add(gifts[i]);
            gifts[i].position.copy(slots[i]);
          }
        }
        houses[i].rim.visible=airborne&&flyingTo===i;
        houses[i].beacon.visible=houses[i].rim.visible&&!dropping;
        houses[i].beacon.rotation.y=c.time;
        houses[i].shine.visible=c.step>12+i||airborne&&flyingTo>i;
      });
      sky(c.step===15||airborne,c.time);
      sparks(c.step===15&&c.busy?c.time:null);
    },
    view(){
      if(airborne){
        const {x,y,z}=ride.position;
        return [[x-4.3*approach,y+6.6+3*approach,z+10.2],
          [x-2.28*approach,y+.1-1.04*approach,z-3.1]];
      }
      if(c.busy&&c.step===15)return [[3,7,33],[0,14,-3]];
      if(c.busy&&c.step>=6)return [[20,9,36],[16,2,17]];
    },
    driving:()=>airborne
  };
}

import {northernLights} from '../shared/aurora.js?v=20261223-3';
import * as T from '../vendor/three.module.min.js';
import {followFriend,separate} from '../shared/companions.js?v=20261219-6';
import {ball,box,cylinder,group,glow,light,batch,line} from '../shared/art.js?v=20261223-3';
import {task} from './core.js?v=20261223-3';
import {present} from '../room/christmas.js?v=20261223-3';
import {animal,followBack,blue,green,red} from './toys.js?v=20261223-3';

function firefly(parent,x,z,index){
  const g=group(parent,x,1.43,z);
  g.userData.cover='keep';
  const dark=0x241925,amber=0xda6220;
  const lamp=light(0xe4ff6b);
  const membrane=new T.MeshPhongMaterial({
    color:0xd9f8ff,transparent:true,opacity:.58,depthWrite:false,shininess:62
  });
  const thorax=group(g);
  ball(thorax,dark,0,0,-.076,.125,.11,.289);
  ball(thorax,amber,0,.014,.134,.143,.117,.127);
  ball(thorax,dark,0,.014,.255,.111,.092,.096);
  ball(thorax,lamp,0,-.018,-.302,.122,.115,.165);
  for(const s of [-1,1]){
    ball(thorax,dark,s*.083,.051,.292,.049);
    ball(thorax,0xf5ebca,s*.094,.071,.326,.012);
    line(thorax,dark,[[s*.048,.077,.276],[s*.079,.164,.391],[s*.159,.186,.48]],.012,8);
    ball(thorax,amber,s*.159,.186,.48,.019);
    for(let i=0;i<3;i++){
      const dz=.132-i*.133;
      line(thorax,dark,[[s*.074,-.05,dz],[s*.178,-.096,dz],[s*.228,-.21,dz*1.83]],.014,6);
    }
    const cover=group(thorax,s*.082,.089,.092);
    cover.rotation.set(.43,-s*.54,0);
    ball(cover,dark,0,0,-.179,.081,.033,.23);
    ball(cover,amber,s*.056,.013,-.179,.012,.014,.157);
  }
  batch(thorax);
  const wings=[-1,1].map(s=>{
    const hinge=group(g,s*.081,.064,.034);
    const wing=ball(hinge,membrane,s*.286,0,-.092,.349,.017,.127);
    wing.rotation.y=s*.34;
    line(hinge,0xace2ce,[[0,0,0],[s*.289,.011,.033],[s*.605,0,-.146]],.009,8);
    return hinge;
  });
  const halo=glow(g,0,-.018,-.35,2.4,0xcaff44,.73);
  let departed=null,origin;
  return (time,active,found)=>{
    g.visible=active||found;
    if(!g.visible)return;
    const t=time+index*1.257;
    const pulse=.5+.5*Math.sin(3.54*t+.65*Math.sin(2*t));
    halo.material.opacity=.34+.59*pulse;
    halo.scale.setScalar(1.7+pulse*1.32);
    lamp.color.setRGB(.48+.48*pulse,.63+.37*pulse,.035+.22*pulse);
    const beat=.22+.84*Math.sin(36*t);
    wings[0].rotation.z=-beat;wings[1].rotation.z=beat;
    g.rotation.x=-.38+.14*Math.sin(3*t);
    g.rotation.z=.21*Math.sin(2.4*t);
    if(active){
      g.position.set(x+.46*Math.sin(t*1.46),1.46+.33*Math.sin(t*2.94),z+.34*Math.cos(t*2));
      g.rotation.y=1.19+.57*Math.sin(t*1.72);
    }else{
      if(departed===null){departed=time;origin=g.position.clone()}
      const f=Math.min(1,(time-departed)/1.84),ease=f*f*(3-2*f);
      g.position.set(4.05*Math.sin(t),4.4+Math.sin(2*t)*1.48,-8+4.05*Math.cos(t));
      g.position.lerp(origin,1-ease);
      g.position.y+=Math.sin(Math.PI*f)*2.1;
      g.rotation.y=t+Math.PI/2;
    }
  };
}

export function create(c){
  const bunny=animal(c.p,[-13,14],'rabbit');
  bunny.scale.setScalar(.72);
  const parents=[-1,1].map(s=>animal(c.p,[s*1.6,22],'rabbit'));
  for(const rabbit of [bunny,...parents])rabbit.userData.cover='subject';
  c.block(bunny,.88,undefined,()=>c.step!==2);
  parents.forEach(g=>c.block(g,1.16));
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
    const rock=group(c.p);
    rock.userData.cover='platform';
    cylinder(rock,0x597293,at[0],at[2]/2,at[1],1.45,1.59,at[2]);
    cylinder(rock,0xe3f4ff,at[0],at[2],at[1],1.38,1.43,.08);
    tasks.push(task(at,'Sari pe piatra '+(i+1)+' din 3','Sari pe piatră','⬆️',{
      tip:'Sari spre steluță!',auto:true,range:1.9
    }));
  }
  batch(stream);
  const wisps=[[-6,2],[-13,-5],[-10,-11],[-3,-16],[4,-13]];
  const lights=wisps.map(([x,z],i)=>{
    tasks.push(task([x,z],'Urmează licuriciul printre brazi','Atinge lumina','✨',{
      auto:true,range:1.75,hideMarker:true
    }));
    return firefly(c.p,x,z,i);
  });
  const gathering=[0,-1];
  // Older saves can resume inside the family before the owl mission.
  const saved=c.save.position;
  if(c.save.step===tasks.length+1&&Array.isArray(saved)&&Math.hypot(saved[0],saved[2]+4)<=3){
    c.save.position=[gathering[0],0,gathering[1]];
  }
  tasks.push(task([0,-4],'Caută singurul brad împodobit','Cheamă prietenii','🎄',{
    range:3,
    act(){
      c.place(...gathering);
      c.player.rotation.y=Math.PI;
    }
  }));
  const owl=animal(c.p,c.room.owl,'owl');
  owl.position.y=1.44;
  owl.userData.cover='subject';
  const shine=glow(owl,0,1,1.14,4);
  const finalStart=tasks.length;
  const friends=[
    [c.room.rabbit,'iepurașul din pădure'],
    [c.room.fox,'vulpe'],
    [c.room.owl,'bufnița de pe buturugă']
  ];
  const served=c.data.served??=[];
  const deliveries=[red,green,blue].map((color,i)=>{
    const pickup=[(i-1)*1.65,-4.25];
    const carrying=tasks.length+1;
    const gift=present(c.p,color);
    c.keepVisible(gift);
    c.block(gift,.64,.64,()=>c.step!==carrying);
    let recipient;
    const offer=task([], 'Du cadoul la un animăluț','Oferă cadoul','🎁',{
      range:3.85,lift:3.8,act(){served[i]=recipient}
    });
    tasks.push(task(pickup,'Ia cadoul '+(i+1)+'/3 de sub brad','Ia cadoul','🎁'),offer);
    return ()=>{
      gift.visible=c.step>=finalStart&&!(c.step===finalStart&&c.busy);
      if(c.step===carrying){
        // Keep a stable suggestion, but accept any unserved friend Bubu visits.
        const nearby=friends.findIndex(([[x,z]],j)=>!served.includes(j)&&Math.hypot(c.pos.x-x,c.pos.z-z)<offer.range);
        recipient=nearby>=0?nearby:friends.findIndex((_,j)=>!served.includes(j));
        offer.at=friends[recipient][0];
        offer.text='Du cadoul la '+friends[recipient][1];
        gift.scale.setScalar(.68);
        followBack(gift,c.player,1.7);
      }else{
        gift.scale.setScalar(1);
        gift.rotation.y=0;
        if(c.step<carrying)gift.position.set(pickup[0],.04,pickup[1]);
        else{
          const [[x,z]]=friends[served[i]??i];
          gift.position.set(x-Math.sign(x)*2.7,.04,z);
        }
      }
    };
  });
  // The retired separate scene ended at step 13 without an active objective.
  if(c.save.finalCleared&&c.save.step===finalStart+1&&!c.save.objective)c.save.step=tasks.length;
  const sky=northernLights(c.p);
  let level,falls=0;
  return {tasks,names:['Iepurașul rătăcit','Pârâul înghețat','Dansul licuricilor','Daruri în poiană'],
    ends:[3,6,finalStart,tasks.length],finalStart,
    replay(){served.length=0;c.place(...gathering)},
    update(dt){
      if(level!==c.level){
        level=c.level;
        for(const [x,z,h] of rocks)level.obstacles.push({x,z,w:1.24,d:1.24,h});
      }
      const gatheringFriends=c.step===finalStart&&c.busy;
      for(const updateGift of deliveries)updateGift();
      const {x,z,y}=c.pos;
      if(c.step>=3&&c.step<6&&c.grounded){
        if(y<.3&&Math.abs(x)<5.5&&Math.abs(z-11)<6.2){
          falls++;
          if(falls>=2){c.place(...rocks[c.step-3]);c.say('Bubu te ajută!')}
          else{c.place(...(rocks[c.step-4]||[0,18]));c.say('Mai încearcă o săritură!')}
        }
      }
      lights.forEach((fly,i)=>fly(c.time,c.step===6+i,c.step>6+i));
      shine.visible=c.save.finalCleared||c.busy&&c.step<finalStart;
      paw.visible=c.step<2;
      if(c.step===2){
        followFriend(c,bunny,dt,1.6,1.6,1.77);
      }else if(c.step>=3){
        const z=gatheringFriends?-4.6:22;
        bunny.position.set(gatheringFriends?-1.15:0,.08,z+.63);bunny.rotation.y=0;
        parents.forEach((g,i)=>{
          const dx=gatheringFriends?(i?2.16:-2.7):(i?1.8:-1.8);
          g.position.set(dx,.03,z);
          separate(g.position,c.pos,1.84);
        });
        separate(bunny.position,c.pos,1.57);
      }
      sky(c.step>=finalStart,c.time);
    },
    view:()=>c.busy&&c.step===finalStart?[[0,3.8,11.4],[0,7.36,-8],true]:null
  };
}

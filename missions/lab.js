import {box,ball,line,paint,glow} from '../shared/art.js';
import {prop,blue,ink,cream} from './toys.js';
import {task} from './core.js';

function postcard({scene=0,sky=0,trim=0}){
  return paint(1024,512,g=>{
    g.fillStyle=['#11366b','#432664','#04574e'][sky];
    g.fillRect(0,0,1024,512);
    for(let i=0;i<75;i++){
      g.fillStyle='#fffded';
      g.beginPath();g.arc(i*103%1024,i*i*47%512,i%4+1,0,7);g.fill();
    }
    g.textAlign='center';
    g.font='bold 65px sans-serif';g.fillStyle='#ffe2a1';
    g.fillText('Crăciun fericit!',512,99);
    for(const x of [180,512,844]){
      g.font='205px sans-serif';
      g.fillText(x===512?['🎄','☃️','⭐'][scene]:['🎁','❄️','🔔'][trim],x,357);
    }
    g.font='italic 46px serif';g.fillStyle='white';g.fillText('Cu drag, Bubu',512,474);
  });
}

export function create(c){
  const at=[-3,10],mouse=prop(c.p,at);
  ball(mouse,cream,0,.37,0,.67,.41,.88);
  box(mouse,ink,0,.74,.3,.16,.17,.44,.05);
  line(mouse,ink,[[0,.15,-.68],[.5,.15,-1.3],[0,.09,-2]],.06);
  glow(mouse,0,.6,-.6,1.3,0x68dfff);
  const drawer=prop(c.p,[-16,11]);
  box(drawer,blue,0,.8,0,2.4,1.6,1.6);
  box(drawer,cream,0,.97,.85,2.1,.98,.18);
  box(drawer,ink,0,1,1,.7,.13,.18);
  const disk=prop(drawer,[0,0,1]);
  box(disk,ink,0,.66,0,1.47,1.35,.17);
  box(disk,cream,0,.43,.09,1,.66,.03);
  box(disk,0xabccee,0,1.12,.09,.8,.44,.04);
  const secret=task([-16,11],'Caută în sertarul albastru','Deschide sertarul','💾',{
    badge:'Discheta fermecată',act(){c.animate(1,t=>disk.position.y=1+1.6*t)}
  });
  const view=[[-3,13,-8],[-3,13,-27],true];
  const tasks=[task(at,'Prinde mouse-ul când se oprește','Prinde mouse-ul','🖱️',{range:2.7,
    act(){c.burst();c.bell(1047,1319)}
  })];
  const cards=[];
  for(const [key,text,options] of [
    ['scene','Alege desenul',['🎄 Brad','☃️ Om de zăpadă','⭐ Stea']],
    ['sky','Alege cerul',['Albastru','Mov','Verde']],
    ['trim','Adaugă podoabe',['🎁 Cadouri','❄ Fulgi','🔔 Clopoței']]
  ])tasks.push(task([-3,-13.6],'Mergi la catedră',text,'🎨',{question:text,options,view,
    act(i){c.data[key]=i;cards.push(postcard(c.data))}
  }));
  const path=[[-3,10],[4,10],[4,0],[-4,0],[-4,-11],[-16,-12],[-17,-2],[-17,9]];
  let index=0,wait=1.6;
  return {tasks,names:['Mouse-ul fermecat','Felicitarea'],ends:[1,4],secret,
    update(dt){
      disk.visible=c.save.secret||c.busy;
      mouse.visible=c.step===0;
      if(mouse.visible){
        wait-=dt;
        if(!c.assisted&&c.age<19&&wait<=0){
          const [x,z]=path[index],dx=x-at[0],dz=z-at[1],d=Math.hypot(dx,dz);
          if(d<.32){index=(index+1)%path.length;wait=2.1}
          else{
            mouse.rotation.y=Math.atan2(dx,dz);
            at[0]+=dx*dt*4/d;at[1]+=dz*dt*4/d;
          }
        }
        mouse.position.set(at[0],.07+.065*Math.sin(c.time*6),at[1]);
      }else{
        if(!cards.length)cards.push(postcard(c.data));
        c.level.board.map=cards.at(-1);
        if(c.step===4)c.level.screen.map=c.level.board.map;
      }
    },
    view:()=>c.busy&&c.step===4&&c.age===0?[[0,11,15],[0,11,-14]]:null
  };
}

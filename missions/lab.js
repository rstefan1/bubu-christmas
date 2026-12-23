import * as T from '../vendor/three.module.min.js';
import {mesh,mat,shadow,batch,cylinder,box,ball,line,paint,glow,group,star,light} from '../shared/art.js?v=20261223-4';
import {prop,blue,ink,cream} from './toys.js?v=20261223-4';
import {task} from './core.js?v=20261223-4';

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
    function circle(x,y,r,color){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    function star(x,y,r){
      g.fillStyle='#ffcb55';g.beginPath();
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,d=j%2?r*.41:r;
        g.lineTo(x+d*Math.sin(a),y-d*Math.cos(a));
      }
      g.fill();
    }
    if(scene===0){
      g.fillStyle='#964632';g.fillRect(491,329,42,62);
      for(let i=2;i>=0;i--){
        const r=73+i*25,y=134+i*57;
        g.fillStyle=['#56c990','#229d76','#0c7752'][i];
        g.beginPath();g.moveTo(512,y);g.lineTo(512-r,y+115);g.lineTo(512+r,y+115);g.fill();
        for(const s of [-1,1])circle(512+s*r*.47,y+89,12,s>0?'#ffd678':'#d52938');
      }
      star(512,149,31);
    }else if(scene===1){
      circle(512,310,88,'#e1f4ff');circle(512,194,61,'white');
      for(const s of [-1,1])circle(512+22*s,185,7,'#162340');
      circle(512,207,11,'#ff8521');
      g.fillStyle='#d93238';g.fillRect(445,234,134,25);
      g.fillStyle='#161e2d';g.fillRect(443,139,138,13);g.fillRect(466,100,92,42);
    }else star(512,255,140);
    for(const x of [193,831]){
      if(trim===0){
        g.fillStyle='#d73236';g.fillRect(x-76,202,152,146);
        g.fillStyle='#fecb58';g.fillRect(x-12,202,24,146);g.fillRect(x-76,231,152,26);
        for(const s of [-1,1])circle(x+23*s,185,24,'#fecb58');
      }else if(trim===1){
        g.save();g.translate(x,267);g.fillStyle='white';
        for(let i=0;i<6;i++){
          g.rotate(Math.PI/3);g.fillRect(-6,0,12,95);g.fillRect(-24,60,48,9);
        }
        g.restore();
      }else{
        circle(x,332,22,'#ffa240');circle(x,179,17,'#ffe493');
        circle(x,246,61,'#ffcc42');g.fillStyle='#ffcc42';
        g.fillRect(x-61,244,122,75);g.fillRect(x-77,308,154,21);
      }
    }
    g.font='italic 46px serif';g.fillStyle='white';g.fillText('Cu drag, Bubu',512,474);
  });
}

function computerMouse(mouse){
  const shell=mat(0xeaf0ff,null,.31),black=mat(0x161b2c,null,.14),led=light(0x3deaff);
  // A rounded palm rest that slopes down towards two independent buttons.
  function shellPart(from,to,side,material){
    const geometry=new T.PlaneGeometry(1,1,16,16);
    const points=geometry.attributes.position;
    for(let i=0;i<points.count;i++){
      const z=from+(to-from)*(.5-points.getY(i));
      const a=(points.getX(i)+.5)*Math.PI/2;
      const r=Math.pow(Math.max(.001,1-z**4),.38);
      points.setXYZ(i,side*(.018+r*(.79+.065*z)*Math.sin(a)),
        .24+r*(.54+.185*z)*Math.cos(a),z*1.24);
    }
    geometry.computeVertexNormals();
    material.side=T.DoubleSide;
    mesh(mouse,material,geometry);
  }
  for(const s of [-1,1]){
    shellPart(-1,-.04,s,shell);
    shellPart(-.012,1,s,shell);
  }
  for(const [material,y,h,size] of [[black,.111,.19,.99],[led,.223,.036,1]]){
    const base=cylinder(mouse,material,0,y,0,1,.97,h,48);
    const points=base.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
      const z=points.getZ(i);
      points.setXYZ(i,points.getX(i)*(.81+.065*z)*size*Math.pow(1+z*z,.46),points.getY(i),z*1.24);
    }
    base.geometry.computeVertexNormals();
  }
  box(mouse,black,0,.68,-.46,.24,.14,.67,.07);
  cylinder(mouse,black,0,.736,-.47,.208,.208,.165,24).rotation.z=Math.PI/2;
  for(let i=-5;i<=5;i++){
    const a=i*.26;
    box(mouse,0x596378,0,.736+.208*Math.cos(a),-.47+.208*Math.sin(a),.154,.02,.031).rotation.x=a;
  }
  box(mouse,led,0,.764,.51,.28,.041,.087).rotation.x=.24;
  line(mouse,black,[[0,.17,-1],[0,.12,-1.62],[.55,.07,-2.16],[.73,.075,-2.72],[.48,.08,-3.18]],.044,30);
  const usb=group(mouse,.45,.09,-3.21);
  usb.rotation.y=.55;
  box(usb,black,0,0,0,.31,.173,.4,.05);
  box(usb,0xc0c9d2,0,0,-.31,.24,.107,.24);
  batch(mouse);
  shadow(mouse,0,0,0,3.8,5,.64);
}

function keycap(p,at,count){
  const g=prop(p,at);
  g.userData.cover='platform';
  const lamp=light(0x67efff);
  box(g,ink,0,.14,0,3.16,.28,3.16,.13);
  box(g,lamp,0,.3,0,3.06,.12,3.06,.06);
  box(g,blue,0,.45,0,2.91,.37,2.91,.18);
  const face=paint(256,256,ctx=>{
    ctx.fillStyle='#153868';ctx.fillRect(0,0,256,256);
    ctx.strokeStyle='#91ceff';ctx.lineWidth=7;ctx.strokeRect(4,4,248,248);
    ctx.fillStyle='#fff5cf';ctx.font='bold 160px sans-serif';ctx.textAlign='center';
    ctx.fillText(String(count),128,182);
  });
  mesh(g,new T.MeshBasicMaterial({map:face}),new T.PlaneGeometry(2.57,2.57),0,.64,0).rotation.x=-Math.PI/2;
  return {g,lamp};
}

export function create(c){
  const at=[-5,11],mouse=prop(c.p,at);
  computerMouse(mouse);
  c.keepVisible(mouse);
  c.block(mouse,.91);
  glow(mouse,0,.6,-.6,1.3,0x68dfff);
  const drawer=c.block(prop(c.p,[-16,11]),1.2,.83);
  drawer.userData.cover='subject';
  box(drawer,blue,0,.8,0,2.4,1.6,1.6);
  box(drawer,cream,0,.97,.85,2.1,.98,.18);
  box(drawer,ink,0,1,1,.7,.13,.18);
  box(drawer,ink,0,2.64,0,3.54,2.22,.47,.12);
  box(drawer,light(0x288eab),0,2.64,.25,3.17,1.88,.07);
  star(drawer,light(0xffe691),0,2.64,.33,.74);
  const gate=task([-16,11],'Caută monitorul magic','Intră în calculator','★');
  const view=[[-3,13.4,-8],[-3,13.4,-27],24,12.4,1];
  const tasks=[task(at,'Urmărește mouse-ul și prinde-l cu E','Prinde mouse-ul','🖱️',{range:1.95,
    act(){c.burst();c.bell(1047,1319)}
  })];
  const pads=[[-3,-9],[3,-4],[-3,3],[-5,10]];
  const buttons=pads.map((at,i)=>keycap(c.p,at,i+1));
  const wire=group(c.p);
  for(let i=1;i<pads.length;i++){
    const [x,z]=pads[i-1],[u,v]=pads[i];
    line(wire,ink,[[x,.12,z],[(x+u)/2,.12,(z+v)/2],[u,.12,v]],.074);
  }
  let level;
  let card,design;
  for(const [key,text,options] of [
    ['scene','Alege desenul',['Brad','Om de zăpadă','Stea']],
    ['sky','Alege cerul',['Albastru','Mov','Verde']],
    ['trim','Adaugă podoabe',['Cadouri','Fulgi','Clopoței']]
  ])tasks.push(task([-3,-13.6],'Mergi la catedră',text,'🎨',{field:key,question:text,options,view,
    act(i){c.data[key]=i}
  }));
  // Previous saves placed the keys before the three postcard choices.
  if(c.save.objective.startsWith('Sari pe tasta '))c.save.step=1;
  else if(c.save.objective==='Mergi la catedră'&&c.save.step>=5)c.save.step-=4;
  pads.forEach((at,i)=>{
    const count=i+1;
    const left=()=>count-(c.step===4+i?c.data.presses||0:0);
    tasks.push(task([...at,.67],'Sari pe tasta '+count,'Sari pe tastă','⬆',{
      range:2.16,
      instruction:()=> 'Tasta '+count+' · '+(left()===1?'mai sari o dată':'mai sari de '+left()+' ori'),
      onLand(){
        c.burst();
        if(left()<=1){delete c.data.presses;return true}
        c.data.presses=(c.data.presses||0)+1;
        c.checkpoint();
        c.bell(523+110*c.data.presses);
        return false;
      }
    }));
  });
  const path=[[5,11],[5,1],[-5,1],[-5,-10],[2,-10],[2,-3],[-5,-3],[-5,11]];
  let index=0,wait=0;
  return {tasks,names:['Mouse-ul fermecat','Felicitarea','Tastele uriașe'],ends:[1,4,8],gate,
    update(dt){
      if(c.step>=4&&level!==c.level){
        level=c.level;
        for(const [x,z] of pads)level.obstacles.push({x,z,w:1.58,d:1.58,h:.67});
      }
      wire.visible=c.step>=4;
      buttons.forEach(({g,lamp},i)=>{
        g.visible=c.step>=4;
        lamp.color.setHex(c.step>4+i?0x49ff94:c.step===4+i?0xffcc34:0x6292be);
      });
      mouse.visible=c.step===0;
      if(mouse.visible){
        wait-=dt;
        if(!c.assisted&&c.age<32&&wait<=0){
          const [x,z]=path[index],dx=x-at[0],dz=z-at[1],d=Math.hypot(dx,dz);
          if(d<.32){index=(index+1)%path.length;wait=index%2?0:c.age<18?.95:1.9}
          else{
            mouse.rotation.y=Math.atan2(-dx,-dz);
            const stride=Math.min(1,dt*(c.age<18?5.55:3.85)/d);
            const x1=at[0]+dx*stride,z1=at[1]+dz*stride;
            if(Math.hypot(x1-c.pos.x,z1-c.pos.z)>1.65){
              at[0]=x1;at[1]=z1;
            }else{
              index=(index+1)%path.length;
              wait=.94;
            }
          }
        }
        mouse.position.set(at[0],.025,at[1]);
      }else{
        const next=[c.data.scene,c.data.sky,c.data.trim].join('/');
        if(design!==next){
          card?.dispose();
          card=postcard(c.data);
          design=next;
        }
        c.level.board.map=card;
        if(c.step===8)c.level.screen.map=c.level.board.map;
      }
    },
    view:()=>c.busy&&c.step===8?[[0,11,15],[0,11,-14]]:null
  };
}

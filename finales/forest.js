import {group,ball,cylinder,box,shadow,batch} from '../shared/art.js';
import {ink,cream,wood} from '../missions/toys.js?v=20261219-4';
import {fir} from '../levels/winter.js';
import {winter,walk,distance,trail} from './world.js';

export const title='Fotograful pădurii';
function wildlife(p,i,x,z){
  const g=group(p,x,0,z);
  const bird=i===0,fox=i===1;
  const fur=bird?0x8e5732:fox?0xe56425:0xb77343;
  shadow(g,0,0,0,4,4);
  if(bird){
    cylinder(g,wood,0,.56,0,.86,1.14,1.15);
    ball(g,fur,0,1.98,0,.77,1,.6);
    ball(g,cream,0,1.86,.34,.57,.59,.33);
    for(const s of [-1,1])ball(g,fur,s*.61,1.94,.04,.32,.71,.44);
  }else{
    ball(g,fur,0,1.27,0,.75,.66,1.2);
    for(const s of [-1,1])for(const t of [-1,1]){
      cylinder(g,fur,s*.36,.6,.67*t,.19,.12,1.19);
      ball(g,ink,s*.36,.12,.67*t,.16,.13,.21);
      if(!fox)ball(g,cream,s*.53,1.7,t*.28,.14);
    }
    if(fox){
      ball(g,fur,1.05,1.24,-.64,1,.44,.47).rotation.z=.62;
      ball(g,cream,1.76,1.75,-.64,.42,.3,.38);
    }
  }
  const head=group(g,0,bird?2.56:fox?2.1:2.55,bird?0:.78);
  ball(head,fur,0,0,0,.88,.81,.76);
  for(const s of [-1,1]){
    if(fox||bird)cylinder(head,fur,s*.57,.73,0,.01,.36,.78,4);
    else ball(head,fur,s*.79,.58,0,.28,.62,.18).rotation.z=-s*.85;
    ball(head,cream,s*.35,bird?.04:-.32,.56,bird?.47:.41,.4,.32);
    ball(head,ink,s*.35,.073,bird?.83:.726,bird?.21:.12);
    ball(head,0xffffff,s*.35+.032,.125,bird?1.026:.825,.04);
  }
  ball(head,bird?0xffab29:ink,0,-.22,.91,.16,bird?.24:.12,.19);
  batch(g);
  return g;
}

export function create(c){
  winter(c,22);
  const {scene,fixed,pos,camera}=c;
  for(const x of [-14,-5,4,14])for(const z of [-14,12])fir(fixed,x,z,8);
  const spots=[[-8,2],[8,-6],[-4,-9]],names=['bufnița','vulpița','căprioara'];
  const animals=spots.map(([x,z],i)=>wildlife(scene,i,x,z));
  const frame=document.querySelector('#viewfinder');
  let slow=false,index=0,snap=0,ready=false,focus=0;
  pos.set(3,.03,8.5);
  function photo(){
    if(snap>0)return;
    if(!ready){c.say('Apropie-te încet până apare cadrul auriu.');return}
    focus=1;c.capture(names[index]);
    snap=2;c.bell(1400,523);c.say('Ai fotografiat '+names[index]+'!',1.8);
    c.score(index+1,animals.length);
  }
  return {
    label:'Fotografiază',
    get tip(){
      if(ready)return 'Apasă E pentru fotografie!';
      return (slow||c.easy?'Mergi încet spre ':'Caută ')+names[index]+(slow||c.easy?'.':c.touch?'. Apasă ↑ pentru pași mici.':'. Spațiu pentru pași mici.');
    },
    hint:'Urmează steluța. Bubu merge acum în vârful picioarelor.',
    jump(){slow=!slow;c.say(slow?'Pași mici':'Pas normal',1)},
    action:photo,
    update(dt,axis){
      if(snap>0){
        snap=Math.max(0,snap-dt);
        if(!snap){
          frame.hidden=true;index++;ready=slow=false;focus=0;
          if(index===animals.length)c.win();
        }
        return;
      }
      c.score(index,animals.length);
      const g=animals[index],p=g.position;
      const d=distance(pos,p.x,p.z);
      const gentle=slow||c.easy;
      if(d<6&&!gentle&&Math.hypot(axis.x,axis.z)>.4&&!ready){
        c.say('S-a speriat! Mergem cu pași mici.',2.4);
        slow=true;
        const a=Math.atan2(p.x-pos.x,p.z-pos.z);
        p.x+=1.2*Math.sin(a);p.z+=1.2*Math.cos(a);
      }
      if(!ready)walk(c,axis,dt,gentle?1.92:4.65,14,13);
      g.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
      g.position.y=.045+.055*Math.sin(c.time*3);
      if(gentle&&d<4.2)ready=true;
      focus=Math.min(1,focus+dt*1.6*Number(ready));
      frame.hidden=!ready;
      c.hero.visible=!ready;
      if(!ready){
        c.mark(p.x,4.4,p.z);
        if(c.easy||d>8)trail(c,pos.x,pos.z,p.x,p.z,1.2);
      }
    },
    view(){
      const g=animals[Math.min(index,2)];
      const {x,z}=g.position;
      const d=distance(pos,x,z);
      const t=focus;
      c.view((x+pos.x)*.5,.89,(z+pos.z)*.5,Math.max(14,d+6),Math.max(14,d+7),.97);
      if(t>0){
        const radius=Math.max(6.7,5.7/camera.aspect);
        camera.position.x+=(x+(pos.x-x)*radius/d-camera.position.x)*t;
        camera.position.z+=(z+(pos.z-z)*radius/d-camera.position.z)*t;
        camera.position.y+=(2.3-camera.position.y)*t;
        camera.lookAt(x,1.81,z);
      }
    }
  };
}

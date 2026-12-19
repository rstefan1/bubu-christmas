import {separate} from '../shared/companions.js?v=20261219-6';
import {wildlife} from '../shared/animals.js?v=20261219-6';
import {fir} from '../levels/winter.js?v=20261219-6';
import {winter,walk,distance,trail} from './world.js?v=20261219-6';

export const title='Fotograful pădurii';
export function create(c){
  winter(c,22);
  const {scene,fixed,pos,camera}=c;
  for(const x of [-14,-5,4,14])for(const z of [-14,12])fir(fixed,x,z,8);
  const spots=[[-8,2],[8,-6],[-4,-9]],names=['bufnița','vulpița','căprioara'];
  const animals=spots.map(([x,z],i)=>wildlife(scene,['owl','fox','deer'][i],x,z,[1.34,1.29,1.03][i]));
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
      for(const animal of animals)separate(pos,animal.position,2.69);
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
      c.track(g.position,.97);
      if(t>0){
        const radius=Math.max(index===1?6.35:5.7,4.7/camera.aspect);
        camera.position.x+=(x+(pos.x-x)*radius/d-camera.position.x)*t;
        camera.position.z+=(z+(pos.z-z)*radius/d-camera.position.z)*t;
        camera.position.y+=(2.3-camera.position.y)*t;
        const offset=index===1?.49:0;
        camera.lookAt(x+offset*(pos.z-z)/d,1.81,z-offset*(pos.x-x)/d);
      }
    }
  };
}

import * as T from '../vendor/three.module.min.js';
import {box,ball,group,light,cylinder,star,glow} from '../shared/art.js?v=20261219-6';
import {railway,red,green,ink,wood} from '../missions/toys.js?v=20261219-6';
import {sign,clamp} from './world.js?v=20261219-6';
import {fir,snow} from '../levels/winter.js?v=20261219-6';

export const title='Micul mecanic';
const length=22;
const branches=[1,-1,-1,1,-1,1];
function track(k,f,side){
  const t=clamp((f-.07)/.86,0,1);
  return new T.Vector3(side*4.6*Math.sin(Math.PI*t)**2,.18,-(k+f)*length);
}

export function create(c){
  const {scene,fixed,pos}=c;
  scene.background.setHex(0xb7d8f3);
  scene.fog=new T.FogExp2(0xbfd9f8,.018);
  box(fixed,snow,0,-.2,-65,120,.4,216);
  const lamp=light(0xffd457);
  const route=branches.map((side,k)=>{
    for(const s of [-1,1]){
      for(let n=0;n<35;n++){
        const a=track(k,n/35,s),b=track(k,(n+1)/35,s);
        const tie=group(fixed,(a.x+b.x)/2,0,(a.z+b.z)/2);
        tie.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
        box(tie,wood,0,.07,0,1.77,.14,.23);
        for(const r of [-.49,.49])box(tie,ink,r,.16,0,.115,.12,a.distanceTo(b)+.08);
      }
      for(let i=0;i<3;i++)fir(fixed,s*(9+Math.sin(k+i)), -k*length-i*7,6+i*2);
      const barrier=group(fixed,s*4.58,0,-k*length-11);
      if(s!==side){
        box(barrier,red,0,1.12,0,3.11,.48,.21);
        for(let i=-1;i<=1;i++)box(barrier,snow,i,1.12,.12,.43,.48,.08).rotation.z=.51;
        for(const r of [-1,1])cylinder(barrier,wood,r,.55,0,.09,.09,1.1);
      }
    }
    const token=group(scene,side*4.6,1.76,-k*length-11);
    star(token,lamp,0,0,0,.91);
    glow(token,0,0,.23,4);
    return token;
  });
  const end=-branches.length*length;
  box(fixed,green,0,2.95,end-5,14,5.9,5);
  box(fixed,snow,0,6,end-5,15,.53,6);
  sign(fixed,'GARA ASCUNSĂ',0,4.3,end-2.42,12,2.38);
  for(const s of [-1,1])box(fixed,lamp,s*4,1.6,end-2.43,2.12,2.48,.26);
  const cars=[0,1,2].map(i=>railway(scene,[0,0],i));
  for(const car of cars)car.scale.setScalar(1.16);
  for(const x of [-.49,.49])box(fixed,ink,x,.16,4,.115,.12,8);
  for(let i=0;i<13;i++)box(fixed,wood,0,.07,i*.63,1.77,.14,.23);
  function point(offset){
    const t=f-offset/length;
    if(t>=0)return track(k,t,side);
    return k?track(k-1,t+1,branches[k-1]):track(0,t,0);
  }
  const lever=group(scene);
  cylinder(lever,ink,0,.74,0,.11,.14,1.42);
  ball(lever,red,0,1.66,0,.27);
  const pointer=group(scene);
  box(pointer,lamp,0,0,0,2.74,.17,.23);
  for(const s of [-1,1])box(pointer,lamp,1.11,0,s*.31,.89,.16,.19).rotation.y=s*.78;
  let k=0,side=0,f=0,backing=false,running=false,wrong=0;
  return {
    floor:false,label:'Schimbă macazul',
    get tip(){
      if(backing)return 'Linie închisă. Revenim la macaz!';
      if(!c.touch){
        if(running)return 'Ține apăsat ↑ sau W ca să conduci trenul.';
        if(side)return 'Ține apăsat ↑ sau W ca să pleci. E schimbă macazul.';
        return 'Alege linia cu ← / → sau A / D, apoi ține apăsat ↑ sau W.';
      }
      if(running)return 'Ține înainte ca să conduci trenul.';
      return side?'Înainte pentru plecare. E schimbă macazul.':'Alege linia liberă cu stânga sau dreapta.';
    },
    hint:'Mergi spre steaua aurie, apoi ține înainte.',
    action(){if(!running&&!backing){side=side===1?-1:1;c.bell(392)}},
    update(dt,axis){
      c.score(k,branches.length);
      if(!running&&!backing){
        if(Math.abs(axis.x)>.42)side=Math.sign(axis.x);
        if((c.easy||wrong>=2)&&side!==branches[k])side=branches[k];
        if(side&&axis.z<-.45){running=true;c.bell(659,784)}
      }
      if(backing){
        f=Math.max(0,f-dt*.42);
        if(!f){side=0;backing=false}
      }else if(running){
        f+=dt*.225*Math.max(0,-axis.z);
        if(f>.33&&side!==branches[k]){
          running=false;backing=true;wrong++;c.bell(294,247);
        }else if(f>.48)route[k].visible=false;
        if(f>=1){
          k++;c.score(k,branches.length);
          f=0;side=0;running=false;wrong=0;
          if(k===branches.length){c.win();return}
        }
      }
      cars.forEach((car,i)=>{
        const a=point(i*2.08),b=point(i*2.08-.2);
        car.position.copy(a);car.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
      });
      pos.copy(cars[0].position);pos.y+=1.36;c.hero.rotation.y=cars[0].rotation.y+Math.PI;
      lever.position.set(-1.85,.03,-k*length-2.4);lever.rotation.z=-side*.64;
      pointer.visible=!!side&&!running&&!backing;
      pointer.position.set(side*1.97,.45,-k*length-4.9);
      pointer.rotation.y=side>0?0:Math.PI;
      lever.visible=!running&&!backing;
      route[k].rotation.y=.52*Math.sin(3*c.time);
    },
    view(){
      const camera=c.camera;
      camera.position.set(pos.x*.48,camera.aspect<1?12:7,pos.z+(camera.aspect<1?9:7));
      camera.lookAt(pos.x*.33,1.42,pos.z-4.1);
    },
    finale(){c.mark(0,4,end)}
  };
}

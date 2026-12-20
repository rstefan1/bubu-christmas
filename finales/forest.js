import {tree,present} from '../room/christmas.js?v=20261219-6';
import {fir} from '../levels/winter.js?v=20261219-6';
import {red,blue,green} from '../missions/toys.js?v=20261219-6';
import {group,shadow} from '../shared/art.js?v=20261219-6';
import {wildlife} from '../shared/animals.js?v=20261219-6';
import {visibility} from '../shared/visibility.js?v=20261220-4';
import {separate} from '../shared/companions.js?v=20261219-6';
import {winter,walk,distance,clamp} from './world.js?v=20261219-6';

export const title='Daruri în poiană';

export function create(c){
  winter(c,21);
  const {scene,pos,camera}=c;
  const woods=group(scene);
  const pine=tree(woods,0,-6.7);
  pine.scale.setScalar(.84);
  for(const s of [-1,1]){
    for(const [x,z,h] of [[6,-11,11],[10,-7,8],[12,-2,9],[13,4,7],[9,11,9],[4,14,10]]){
      fir(woods,s*x,z,h);
    }
  }
  for(const item of woods.children)item.userData.cover='foliage';
  const cover=visibility(woods);
  const friends=[
    ['rabbit','iepuraș',-6,0],['fox','vulpe',6,0],['owl','bufniță',3,7]
  ].map(([type,name,x,z])=>{
    const friend=wildlife(scene,type,x,z,1.16);
    friend.rotation.y=Math.atan2(-x,-z);
    friend.name=name;
    return friend;
  });
  const gifts=[red,green,blue].map((color,i)=>{
    const gift=present(scene,color);
    gift.position.set((i-1)*1.6,.03,i===1?-3.65:-4);
    gift.scale.setScalar(1.22);
    gift.userData.shadow=shadow(gift,0,0,0,2.4,2.4);
    return gift;
  });
  const props=[...friends,...gifts];
  for(const friend of friends)friend.userData.cover='subject';
  for(const gift of gifts)gift.userData.cover='local';
  const waiting=new Set(gifts),recipients=new Set(friends);
  let held=null,yaw=0,tilt=0;
  pos.set(0,.03,2.5);
  c.hero.rotation.y=Math.PI;
  const near=o=>distance(pos,o.position.x,o.position.z);
  const target=()=>[...(held?recipients:waiting)].sort((a,b)=>near(a)-near(b))[0];
  const inReach=o=>near(o)<(held?2.65:2.4);
  return {
    label:'Ia sau oferă cadoul',
    get tip(){
      if(c.done)return 'Toți prietenii au primit cadouri!';
      const next=target();
      if(inReach(next))return held?'E · Oferă cadoul':'E · Ia cadoul';
      const dx=next.position.x-pos.x,dz=next.position.z-pos.z;
      const side=dx*Math.cos(yaw)-dz*Math.sin(yaw);
      const ahead=-dx*Math.sin(yaw)-dz*Math.cos(yaw);
      const arrow=ahead>Math.abs(side)?'↑':-ahead>Math.abs(side)?'↓':side>0?'→':'←';
      return arrow+(held?' Du cadoul la '+next.name+'.':' Ia un cadou de sub brad.');
    },
    hint:'Ia un cadou cu E și oferă-l unui animăluț cu E. Trage pe ecran ca să privești în jur.',
    look(dx,dy){yaw+=dx;tilt=clamp(tilt+dy,-.46,1.35)},
    action(){
      const next=target();
      if(!inReach(next))return;
      if(!held){
        held=next;
        waiting.delete(held);
        held.userData.shadow.visible=false;
        held.scale.setScalar(.78);
        c.bell(523,659);
        return;
      }
      recipients.delete(next);
      held.userData.shadow.visible=true;
      held.scale.setScalar(1);
      const {x,z}=next.position;
      held.position.set(x+(z?1.55:0),.03,z+(z?0:1.55));
      held=null;
      c.score(friends.length-recipients.size,friends.length);
      if(!recipients.size)c.win();
    },
    update(dt,axis){
      const sin=Math.sin(yaw),cos=Math.cos(yaw);
      walk(c,{x:axis.x*cos+axis.z*sin,z:axis.z*cos-axis.x*sin},dt,5.6,8.5,9);
      pos.z=Math.max(-2.6,pos.z);
      for(const prop of props)if(prop!==held)separate(pos,prop.position,1.4);
      if(held){
        held.position.copy(pos);
        held.position.y+=1.87;
      }
      const next=target();
      c.mark(next.position.x,held?3.2:1.95,next.position.z);
      c.score(friends.length-recipients.size,friends.length);
    },
    view(){
      c.orbit(camera,pos,yaw,tilt);
      cover.update(camera,pos,props,c.canvas);
    }
  };
}

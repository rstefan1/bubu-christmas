import {tree,present} from '../room/christmas.js?v=20261219-6';
import {fir} from '../levels/winter.js?v=20261219-6';
import {red,blue,green,hoop} from '../missions/toys.js?v=20261219-6';
import {gold,shadow,batchGlows} from '../shared/art.js?v=20261219-6';
import {separate} from '../shared/companions.js?v=20261219-6';
import {winter,walk,distance,trail} from './world.js?v=20261219-6';

export const title='Daruri în poiană';

export function create(c){
  winter(c,21);
  const {scene,fixed,pos}=c;
  tree(fixed,0,-6.7).scale.setScalar(.84);
  batchGlows(fixed);
  for(const s of [-1,1]){
    for(const [x,z,h] of [[6,-11,11],[10,-7,8],[12,-2,9],[13,4,7]])fir(fixed,s*x,z,h);
  }
  const circle=hoop(scene,[0,-2],1.65,gold);
  const gifts=[[-6,0,red],[0,6,green],[6,0,blue]].map(([x,z,color])=>{
    const gift=present(scene,color);
    gift.position.set(x,.03,z);
    gift.scale.setScalar(1.38);
    gift.userData.shadow=shadow(gift,0,0,0,2.4,2.4);
    return gift;
  });
  const waiting=new Set(gifts);
  let held=null,delivered=0;
  pos.set(0,.03,2.5);
  const near=gift=>distance(pos,gift.position.x,gift.position.z);
  const nearest=()=>[...waiting].sort((a,b)=>near(a)-near(b))[0];
  const atTree=()=>distance(pos,0,-2)<=1.8;
  const inReach=()=>held?atTree():near(nearest())<2.35;
  return {
    label:'Ia sau așază cadoul',
    get tip(){
      if(c.done)return 'Toate cadourile sunt sub brad!';
      if(held)return atTree()?'E · Lasă cadoul sub brad':'Du cadoul în cercul auriu.';
      return inReach()?'E · Ia cadoul':'Apropie-te de un cadou.';
    },
    hint:'Ia câte un cadou cu E și lasă-l la brad tot cu E.',
    action(){
      if(!inReach())return;
      if(!held){
        held=nearest();
        waiting.delete(held);
        held.userData.shadow.visible=false;
        held.scale.setScalar(.78);
        c.bell(523,659);
        return;
      }
      const x=(delivered-1)*1.6;
      held.userData.shadow.visible=true;
      held.scale.setScalar(1.28);
      held.position.set(x,.03,-4.23-Math.abs(x)*.2);
      held=null;
      delivered++;
      c.score(delivered,gifts.length);
      if(!waiting.size){circle.visible=false;c.win()}
    },
    update(dt,axis){
      walk(c,axis,dt,5.6,8.5,8);
      pos.z=Math.max(-2.6,pos.z);
      for(const gift of waiting)separate(pos,gift.position,1.48);
      circle.visible=!!held;
      if(held){
        held.position.copy(pos);
        held.position.y+=1.87;
        c.mark(0,1.2,-2);
      }else{
        const {x,z}=nearest().position;
        if(c.easy&&!inReach())trail(c,pos.x,pos.z,x,z,1.8);
        else c.mark(x,2.35,z);
      }
      c.score(delivered,gifts.length);
    },
    view(){c.view(0,2,-1.5,19,24,.74)},
    finale(){c.mark(0,8.76,-6.4)}
  };
}

import {concert} from '../shared/carols.js?v=20261219-6';
import {box,ball,group,glow,light,star,gold} from '../shared/art.js?v=20261223-1';
import {bellModel,red,green,blue,cream,wood,hoop} from '../missions/toys.js?v=20261223-1';
import {interior,sign} from './world.js?v=20261223-1';
import {helper} from '../missions/north.js?v=20261223-1';

export const musical=true;
export const title='Colindătorii';
export function create(c){
  interior(c);
  const {scene,fixed,pos}=c;
  box(fixed,wood,0,.4,-4.88,14,.8,4);
  for(const s of [-1,1]){
    helper(fixed,[s*4,-5,.82]).scale.setScalar(1.05);
    for(let i=0;i<5;i++){
      const origin=group(fixed,s*6.66,0,-1.7+i);
      star(origin,gold,0,1.3,0,.41);
    }
  }
  helper(fixed,[0,-5,.82],true);
  const bells=[red,green,blue].map((color,i)=>{
    const x=(i-1)*3.72;
    const g=bellModel(scene,[x,-.4],color);
    g.scale.setScalar(1.42);
    const spot=glow(scene,x,1.5,.36,5,0xffcb50,.9);
    hoop(fixed,[x,2.4,.05],1.53,color);
    sign(fixed,String(i+1),x,.038,2.4,1.92,1.78,'#204569',true);
    return {g,x,spot};
  });
  const beat=hoop(scene,[0,3,.1],1.74,light(0xffc948));
  const lead=group(scene);
  star(lead,light(0xffe274),0,0,0,.55);
  const lane=[0,1,0,1,2,1,2,0];
  const colors=['roșu','verde','albastru'];
  pos.set(-3.72,.035,2.42);
  let index=0,ring=-1,strike=-5,until=0,concertAt=-1;
  const near=()=>Math.abs(pos.x-bells[lane[index]].x)<(c.easy?2.16:1.55);
  return {
    get tip(){
      if(concertAt>=0)return 'Ascultă colindul tău!';
      if(c.time<until)return 'Bravo! Ascultă fragmentul.';
      const i=lane[index];
      return near()?'Apasă E ca să cânți fragmentul '+(index+1)+'.':
        'Mergi spre '+(pos.x<bells[i].x?'dreapta':'stânga')+' la cercul '+(i+1)+' ('+colors[i]+').';
    },
    hint:'Urmează steaua. Stai pe număr și apasă E o dată.',
    label:'Cântă fragmentul',
    get note(){return '„'+concert.title+'”'},
    action(){
      if(concertAt>=0||c.time<until)return;
      if(!near()){c.say('Apropie-te de cercul cu stea!',1.15);return}
      ring=lane[index];strike=c.time;
      c.perform(index);
      until=c.time+concert.starts[index+1]-concert.starts[index];
      c.say('',0);
      index++;c.score(index,lane.length);
    },
    update(dt,axis){
      c.hero.rotation.y=Math.PI;
      c.score(index,lane.length);
      const playing=c.time<until;
      if(!playing&&index===lane.length){
        if(concertAt<0){concertAt=c.time;c.perform()}
        const elapsed=c.time-concertAt;
        if(elapsed>=concert.duration+.45){c.win();return}
        const bar=concert.starts.findIndex(t=>t>elapsed)-1;
        if(bar>=0){ring=lane[bar];strike=concertAt+concert.starts[bar]}
      }else if(!playing)pos.x=Math.max(-4.3,Math.min(4.3,pos.x+axis.x*dt*6.8));
      const i=playing||concertAt>=0?ring:lane[index],x=bells[i].x;
      bells.forEach(({g,spot},j)=>{
        spot.visible=i===j;
        g.rotation.z=ring===j?Math.sin((c.time-strike)*16)*.42*Math.exp(-(c.time-strike)*2):0;
      });
      lead.position.set(x,3.12+.19*Math.sin(c.time*6),-.38);
      beat.position.set(x,.12,2.4);
      beat.scale.setScalar(.91+.06*Math.sin(c.time*5));
    },
    view(){c.view(0,1.36,-.23,12.5,12,.74)},
    finale(f){for(const {g,spot} of bells){spot.visible=true;g.rotation.z=Math.sin(f*19)*.36}}
  };
}

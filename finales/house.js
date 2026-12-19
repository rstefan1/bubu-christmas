import {box,ball,group,glow,light,star,gold} from '../shared/art.js';
import {bellModel,red,green,blue,cream,wood,hoop} from '../missions/toys.js?v=20261219-4';
import {interior,sign,walk} from './world.js';
import {helper} from '../missions/north.js?v=20261219-4';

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
  const melody=[659,659,659,659,659,659,659,784,523,587,659,698,698,698,698,698,659,659,659,659,587,587,659,587,784];
  const lane=melody.map(hz=>hz<659?0:hz>659?2:1);
  pos.set(-3.72,.035,2.42);
  let index=0,phase=0,ring=-1,strike=-5;
  return {
    tip:'Mergi la cercul luminat. Apasă E când inelele se întâlnesc.',
    hint:'Mișcă-te stânga sau dreapta și caută steluța.',
    label:'Sună clopoțelul',
    get note(){return phase>=1?'Acum! Apasă E.':''},
    action(){
      const i=lane[index],bell=bells[i];
      if(Math.abs(pos.x-bell.x)>(c.easy?2.36:1.75)){
        c.say('Mută-te spre '+(pos.x<bell.x?'dreapta.':'stânga.'),1.25);
        return;
      }
      if(phase<.67&&!c.easy){c.say('Așteaptă să se apropie inelele!',.55);return}
      ring=i;strike=c.time;
      c.bell(melody[index]);
      c.say('',0);
      phase=0;
      index++;c.score(index,melody.length);
      if(index===melody.length){beat.visible=lead.visible=false;c.win()}
    },
    update(dt,axis){
      pos.x=Math.max(-4.3,Math.min(4.3,pos.x+axis.x*dt*6.8));
      c.hero.rotation.y=Math.PI;
      c.score(index,melody.length);
      const i=lane[index],x=bells[i].x;
      const duration=lane[index-1]===i?.72:1.48;
      phase=Math.min(1,phase+dt/duration);
      bells.forEach(({g,spot},j)=>{
        spot.visible=i===j;
        g.rotation.z=ring===j?Math.sin((c.time-strike)*21)*.51*Math.exp(-(c.time-strike)*4):0;
      });
      lead.position.set(x,3.12+.19*Math.sin(c.time*6),-.38);
      beat.position.set(x,.12,2.4);
      beat.scale.setScalar(1.56-.68*phase);
      if(phase===1)beat.position.y+=.13*Math.abs(Math.sin(c.time*6));
    },
    view(){c.view(0,1,-1.18,15.2,14.7,.74)},
    finale(f){for(const {g,spot} of bells){spot.visible=true;g.rotation.z=Math.sin(f*19)*.36}}
  };
}

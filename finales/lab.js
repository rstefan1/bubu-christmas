import {box,group,light,star,glow} from '../shared/art.js?v=20261219-6';
import {sign,clamp} from './world.js?v=20261219-6';

export const title='În calculator';
export function create(c){
  const {scene,fixed,pos}=c;
  scene.background.setHex(0x16143e);
  const neon=light(0x53e7f7),purple=light(0xae78ff),gold=light(0xffcc48);
  for(let i=-12;i<=12;i++){
    box(fixed,purple,i*2,-4,-20,.038,.06,110);
    box(fixed,neon,0,-4,i*3-19,64,.04,.044);
    for(const s of [-1,1]){
      const h=3+Math.sin(i*12)*3;
      box(fixed,0x423484,s*(9+Math.cos(i)),h/2-4,i*3-19,2,h,2);
      box(fixed,purple,s*(9+Math.cos(i)),h-4,i*3-19,2,.15,2);
    }
  }
  const route=[0,0,-1.7,-3.3,-1.4,.6,2.7,1,-1.2,-3,-1,1.2,3,1,0];
  const keys=route.map((x,i)=>{
    const y=.48*Math.sin(i*1.4),z=-i*3.85;
    box(fixed,0x1b366d,x,y-.56,z,3.12,.88,2.88,.18);
    box(fixed,i%2?purple:neon,x,y-.17,z,3.16,.14,2.94);
    box(fixed,0x224688,x,y-.08,z,3.05,.16,2.81,.08);
    sign(fixed,i===0?'START':String(i),x,y+.016,z,2.55,1.45,'#1b3970',true);
    return {x,y,z};
  });
  const end=keys[keys.length-1];
  star(fixed,gold,0,end.y+1.6,end.z,.89);
  glow(scene,0,end.y+1.6,end.z,4);
  const screen=group(scene,0,2.72,-2.1);
  box(screen,0x202c44,0,0,0,10,5.9,.45,.22);
  box(screen,neon,0,0,.24,9.23,5.17,.08);
  sign(screen,'BUBU',0,0,.32,7.7,2.4);
  let index=0,flight=0,flying=false,startX=0,drift=0,misses=0;
  const intro=1.65;
  return {
    floor:false,
    get tip(){return c.time<intro?'Intră prin monitor!':'Sari cu '+(c.touch?'↑':'Spațiu')+'. În aer, ține stânga sau dreapta.'},
    hint:'Bubu sare înainte. Îndreaptă-te spre steluță!',
    jump(){
      if(flying||c.time<intro)return;
      flying=true;flight=0;drift=0;startX=pos.x;c.bell(493);
    },
    update(dt,axis){
      c.score(index,keys.length-1);
      screen.visible=c.time<intro;
      if(screen.visible){screen.position.z=-2.1+10*Math.pow(c.time/intro,3);return}
      const a=keys[index],b=keys[index+1];
      c.hero.rotation.y=Math.PI;
      if(index+1<keys.length-1)c.mark(b.x,b.y+1.15,b.z);
      if(!flying){
        pos.x=clamp(pos.x+axis.x*dt*2.8,a.x-1.09,a.x+1.09);
        return;
      }
      flight=Math.min(1,flight+dt/1.05);
      drift=clamp(drift+axis.x*dt*3.37,-3.45,3.45);
      const assisted=c.easy||misses>=2;
      const aim=assisted?1:.24;
      pos.set(startX+(b.x-startX)*flight*aim+drift*(1-aim),
        a.y+(b.y-a.y)*flight+8.9*flight*(1-flight),a.z+(b.z-a.z)*flight);
      if(flight===1){
        flying=false;
        if(Math.abs(pos.x-b.x)<=1.53){
          index++;misses=0;c.score(index,keys.length-1);
          pos.x=b.x;
          if(index===keys.length-1)c.win();
        }else{
          misses++;
          pos.set(a.x,a.y,a.z);
          c.say(misses>=2?'Sari din nou. Te ajută Bubu!':'În aer, mergi spre '+(b.x>a.x?'dreapta!':'stânga!'));
        }
      }
    },
    view(){
      c.view(pos.x*.82,pos.y*.45+.29,pos.z-2.21,7.9,10.3,.77);
    }
  };
}
